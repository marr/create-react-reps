import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import {
  chatParamsFromRequestBody,
  convertMessagesToModelMessages,
  toServerSentEventsResponse,
} from "@tanstack/ai";

import { agUiSseStreamFromText } from "./ag-ui-sse-stream.js";
import {
  assistantTextFromEntries,
  openSpikeHarness,
  type SpikeHarness,
} from "./open-harness.js";

const context = BACKGROUND_CONTEXT;
const PORT = Number(process.env.PI_HOST_PORT ?? 5190);

let spike: SpikeHarness | undefined;

async function getSpike(): Promise<SpikeHarness> {
  if (!spike) spike = await openSpikeHarness();
  return spike;
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw.trim()) return {};
  return JSON.parse(raw) as unknown;
}

function userTextFromAgUi(messages: ReturnType<typeof convertMessagesToModelMessages>): string {
  const user = [...messages].reverse().find((m) => m.role === "user");
  if (!user) return "";
  if (typeof user.content === "string") return user.content;
  if (Array.isArray(user.content)) {
    return user.content
      .filter((part) => part.type === "text")
      .map((part) => ("content" in part ? String(part.content) : ""))
      .join("");
  }
  return "";
}

async function handleChatPost(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  try {
    const body = await readJsonBody(req);
    const params = await chatParamsFromRequestBody(body);
    const threadId = params.threadId ?? "phmt-pi-inline";
    const runId = params.runId ?? crypto.randomUUID();
    const userText = userTextFromAgUi(convertMessagesToModelMessages(params.messages));

    const { root, queueInlineReply } = await getSpike();
    queueInlineReply(userText);

    const submission = await root.submit(
      {
        type: "input",
        content: userText || "(empty)",
        requestId: runId,
      },
      context,
    );
    const settled = await submission.wait(context);

    if (settled.status !== "done" || settled.type !== "input") {
      res.statusCode = 502;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ error: "Pi submission did not complete", settled }));
      return;
    }

    const watch = await root.watch(context);
    const assistantText =
      assistantTextFromEntries(watch.value.entries) ?? "";
    watch.stop();

    const stream = agUiSseStreamFromText({
      threadId,
      runId,
      body: assistantText,
    });
    const response = toServerSentEventsResponse(stream);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    if (response.body) {
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    }
    res.end();
  } catch (error) {
    if (error instanceof Response) {
      res.statusCode = error.status;
      res.end(await error.text());
      return;
    }
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(
      JSON.stringify({
        error: error instanceof Error ? error.message : "pi-host error",
      }),
    );
  }
}

async function handleWatchGet(res: ServerResponse): Promise<void> {
  const { root } = await getSpike();
  const watch = await root.watch(context);
  res.writeHead(200, {
    "content-type": "text/event-stream",
    "cache-control": "no-cache",
    connection: "keep-alive",
  });
  res.write(
    `data: ${JSON.stringify({ type: "pi.watch.value", entries: watch.value.entries.length })}\n\n`,
  );
  watch.stop();
  res.end();
}

const server = createServer((req, res) => {
  const url = req.url?.split("?")[0];
  if (req.method === "GET" && url === "/health") {
    void getSpike()
      .then((spike) => {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            ok: true,
            backend: "pi-durable",
            inference: spike.inferenceMode,
          }),
        );
      })
      .catch((error) => {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            ok: false,
            error: error instanceof Error ? error.message : "pi-host error",
          }),
        );
      });
    return;
  }
  if (req.method === "GET" && url === "/api/pi/watch") {
    void handleWatchGet(res);
    return;
  }
  if (req.method === "POST" && url === "/api/chat") {
    void handleChatPost(req, res);
    return;
  }
  res.writeHead(404);
  res.end();
});

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(
    `pi-host (Pi Durable UE-2) listening on http://127.0.0.1:${PORT}\n`,
  );
});