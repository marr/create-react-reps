import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import {
  fauxAssistantMessage,
  fauxProvider,
  fauxText,
  createModels,
} from "@earendil-works/pi-ai";
import {
  AssistantEntry,
  createRegistry,
  Harness,
  MemoryStorage,
  UserEntry,
} from "@earendil-works/pi-durable";

import { buildMockInlineResponse } from "./mock-inline-response.js";

const context = BACKGROUND_CONTEXT;

export type SpikeHarness = {
  harness: Harness;
  root: Awaited<ReturnType<Harness["root"]>>;
  queueInlineReply: (userText: string) => void;
};

export async function openSpikeHarness(): Promise<SpikeHarness> {
  const faux = fauxProvider({ provider: "phmt-inline-faux" });
  const models = createModels();
  models.setProvider(faux.provider);

  const registry = createRegistry();
  const harness = await Harness.open(
    new MemoryStorage(),
    { models, registry, identity: { attribution: null } },
    context,
  );

  const root = await harness.root(context, {
    agent: {
      model: { provider: "phmt-inline-faux", modelId: faux.getModel().id },
    },
  });

  harness.resume();

  return {
    harness,
    root,
    queueInlineReply(userText: string) {
      const body = buildMockInlineResponse(userText);
      faux.setResponses([
        fauxAssistantMessage([fauxText(body)]),
      ]);
    },
  };
}

export function assistantTextFromEntries(
  entries: Array<{ kind: string; model?: unknown }>,
): string | undefined {
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.kind !== AssistantEntry.kind) continue;
    const model = entry.model as Array<{ content?: Array<{ type?: string; text?: string }> }> | undefined;
    const message = model?.[0];
    if (!message?.content) continue;
    const text = message.content
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("");
    if (text) return text;
  }
  return undefined;
}

export function lastUserText(
  entries: Array<{ kind: string; model?: unknown }>,
): string | undefined {
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.kind !== UserEntry.kind) continue;
    const model = entry.model as Array<{ content?: string }> | undefined;
    const content = model?.[0]?.content;
    if (typeof content === "string" && content.trim()) return content;
  }
  return undefined;
}