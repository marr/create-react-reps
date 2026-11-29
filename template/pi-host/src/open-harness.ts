import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";
import {
  fauxAssistantMessage,
  fauxText,
} from "@earendil-works/pi-ai";
import {
  AssistantEntry,
  createRegistry,
  Harness,
  MemoryStorage,
  UserEntry,
} from "@earendil-works/pi-durable";

import { inlineCatalogSystemPrompt } from "./inline-system-prompt.js";
import { buildMockInlineResponse } from "./mock-inline-response.js";
import {
  type InferenceMode,
  resolvePiHostInference,
} from "./model-config.js";

const context = BACKGROUND_CONTEXT;

export type SpikeHarness = {
  harness: Harness;
  root: Awaited<ReturnType<Harness["root"]>>;
  inferenceMode: InferenceMode;
  queueInlineReply: (userText: string) => void;
};

export async function openSpikeHarness(): Promise<SpikeHarness> {
  const inference = await resolvePiHostInference();

  const registry = createRegistry();
  const harness = await Harness.open(
    new MemoryStorage(),
    { models: inference.models, registry, identity: { attribution: null } },
    context,
  );

  const root = await harness.root(context, {
    agent: {
      model: inference.modelRef,
      instructions: inlineCatalogSystemPrompt(),
    },
  });

  harness.resume();

  return {
    harness,
    root,
    inferenceMode: inference.mode,
    queueInlineReply(userText: string) {
      if (inference.mode !== "faux" || !inference.faux) return;
      const body = buildMockInlineResponse(userText);
      inference.faux.setResponses([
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