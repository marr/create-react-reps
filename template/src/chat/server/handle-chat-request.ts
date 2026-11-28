import {
  chatParamsFromRequest,
  convertMessagesToModelMessages,
  toServerSentEventsResponse,
} from "@tanstack/ai";

import { createMockChatStream } from "./mock-chat-stream.ts";

export async function handleChatRequest(request: Request): Promise<Response> {
  const params = await chatParamsFromRequest(request);
  const threadId = params.threadId ?? "phmt-inline-demo";
  const runId = params.runId ?? crypto.randomUUID();
  const messages = convertMessagesToModelMessages(params.messages);

  const stream = createMockChatStream({
    threadId,
    runId,
    messages,
  });

  return toServerSentEventsResponse(stream);
}