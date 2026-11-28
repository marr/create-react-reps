import { createChatClientOptions, fetchServerSentEvents } from "@tanstack/ai-react";

const THREAD_ID = "phmt-inline-v0";

const usePiDurableHost = import.meta.env.VITE_USE_PI_HOST === "1";

/** Dev: Vite mock plugin, or proxied Pi host when `VITE_USE_PI_HOST=1`. */
export const chatApiPath = usePiDurableHost ? "/api/chat" : "/api/chat";

export const chatBackendLabel = usePiDurableHost
  ? "Pi Durable (faux model) via pi-host"
  : "Vite mock SSE";

export const chatClientOptions = createChatClientOptions({
  connection: fetchServerSentEvents(chatApiPath),
  threadId: THREAD_ID,
});

export { THREAD_ID, usePiDurableHost };