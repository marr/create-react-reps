import type { IncomingMessage, ServerResponse } from "node:http";

import type { Plugin } from "vite";

import { handleChatRequest } from "./server/handle-chat-request.ts";

async function readBody(req: IncomingMessage): Promise<Uint8Array | undefined> {
  if (req.method !== "POST" && req.method !== "PUT" && req.method !== "PATCH") {
    return undefined;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export function chatApiPlugin(): Plugin {
  return {
    name: "phmt-chat-api",
    configureServer(server) {
      server.middlewares.use(
        (req: IncomingMessage, res: ServerResponse, next) => {
          const url = req.url?.split("?")[0];
          if (url !== "/api/chat" || req.method !== "POST") {
            next();
            return;
          }

          void (async () => {
            try {
              const body = await readBody(req);
              const host = req.headers.host ?? "127.0.0.1";
              const headerRecord: Record<string, string> = {};
              for (const [key, value] of Object.entries(req.headers)) {
                if (typeof value === "string") headerRecord[key] = value;
                else if (Array.isArray(value)) headerRecord[key] = value.join(", ");
              }
              const request = new Request(`http://${host}/api/chat`, {
                method: "POST",
                headers: headerRecord,
                body: body ? Buffer.from(body) : null,
              });
              const response = await handleChatRequest(request);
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
                error.headers.forEach((value, key) => {
                  res.setHeader(key, value);
                });
                const body = await error.text();
                res.end(body);
                return;
              }
              res.statusCode = 500;
              res.setHeader("content-type", "application/json");
              res.end(
                JSON.stringify({
                  error:
                    error instanceof Error ? error.message : "chat route error",
                }),
              );
            }
          })();
        },
      );
    },
  };
}