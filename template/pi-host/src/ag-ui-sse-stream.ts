import { EventType, type StreamChunk } from "@tanstack/ai";

export async function* agUiSseStreamFromText({
  threadId,
  runId,
  body,
  chunkSize = 28,
  delayMs = 20,
}: {
  threadId: string;
  runId: string;
  body: string;
  chunkSize?: number;
  delayMs?: number;
}): AsyncGenerator<StreamChunk> {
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

  for (let i = 0; i < body.length; i += chunkSize) {
    yield {
      type: EventType.TEXT_MESSAGE_CONTENT,
      messageId,
      delta: body.slice(i, i + chunkSize),
      timestamp: now(),
    };
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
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