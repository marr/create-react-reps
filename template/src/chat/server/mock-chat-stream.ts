import {
  EventType,
  type ModelMessage,
  type StreamChunk,
} from "@tanstack/ai";

import { buildMockInlineResponse } from "../mock-inline-response.ts";

function textFromMessage(message: ModelMessage | undefined): string {
  if (!message) return "";
  if (typeof message.content === "string") return message.content;
  if (Array.isArray(message.content)) {
    return message.content
      .filter((part) => part.type === "text")
      .map((part) => ("content" in part ? String(part.content) : ""))
      .join("");
  }
  return "";
}

export async function* createMockChatStream({
  threadId,
  runId,
  messages,
}: {
  threadId: string;
  runId: string;
  messages: ModelMessage[];
}): AsyncGenerator<StreamChunk> {
  const user = [...messages].reverse().find((m) => m.role === "user");
  const userText = textFromMessage(user);
  const messageId = `msg-${runId}`;
  const now = () => Date.now();

  yield {
    type: EventType.RUN_STARTED,
    threadId,
    runId,
    timestamp: now(),
  };

  yield {
    type: EventType.TEXT_MESSAGE_START,
    messageId,
    role: "assistant",
    timestamp: now(),
  };

  const body = buildMockInlineResponse(userText);
  const step = 28;
  for (let i = 0; i < body.length; i += step) {
    yield {
      type: EventType.TEXT_MESSAGE_CONTENT,
      messageId,
      delta: body.slice(i, i + step),
      timestamp: now(),
    };
    await new Promise((resolve) => setTimeout(resolve, 20));
  }

  yield {
    type: EventType.TEXT_MESSAGE_END,
    messageId,
    timestamp: now(),
  };

  yield {
    type: EventType.RUN_FINISHED,
    threadId,
    runId,
    timestamp: now(),
  };
}