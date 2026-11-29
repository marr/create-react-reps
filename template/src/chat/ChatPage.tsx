import { createChatHook } from "@tanstack/ai-react/ui";
import { MessageSquare } from "lucide-react";
import { Link } from "react-router";

import {
  chatBackendLabel,
  chatClientOptions,
  THREAD_ID,
} from "@/chat/chat-connection";
import { ChatErrorBoundary } from "@/chat/ChatErrorBoundary";
import {
  InlineAssistantBody,
  textFromTanStackParts,
} from "@/chat/InlineAssistantBody";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function ThinkingIndicator() {
  return (
    <div
      className="flex items-center gap-2 text-sm text-muted-foreground"
      data-testid="chat-thinking"
      role="status"
    >
      <span className="flex gap-1" aria-hidden="true">
        <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-current" />
      </span>
      Thinking…
    </div>
  );
}

const { useAppChat, useChatContext } = createChatHook({
  options: chatClientOptions,
  components: {
    layout: ({ Messages, Input }) => {
      const chat = useChatContext();
      const last = chat.messages[chat.messages.length - 1];
      const waiting = chat.isLoading && last?.role === "user";
      return (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
          <Messages />
          {waiting ? <ThinkingIndicator /> : null}
          <Input />
        </div>
      );
    },
    message: function ChatMessage({ message, Parts }) {
      const chat = useChatContext();
      const isLast =
        chat.messages[chat.messages.length - 1]?.id === message.id;
      const streaming =
        chat.isLoading && isLast && message.role === "assistant";

      if (message.role === "user") {
        const text = textFromTanStackParts(message.parts);
        return (
          <article className="flex justify-end" data-role="user">
            <div className="max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
              {text || <Parts />}
            </div>
          </article>
        );
      }

      const text = textFromTanStackParts(message.parts);
      return (
        <article className="flex justify-start" data-role="assistant">
          <Card className="w-full max-w-full">
            <CardContent className="pt-4">
              <ChatErrorBoundary>
                <InlineAssistantBody streamText={text} streaming={streaming} />
              </ChatErrorBoundary>
              {!text && streaming ? <ThinkingIndicator /> : null}
              {!text ? <Parts /> : null}
            </CardContent>
          </Card>
        </article>
      );
    },
    input: function ChatInput() {
      const chat = useChatContext();
      return (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const field = event.currentTarget.elements.namedItem("message");
            if (!(field instanceof HTMLInputElement)) return;
            const value = field.value.trim();
            if (!value) return;
            field.value = "";
            void chat.sendMessage(value);
          }}
        >
          <input
            className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
            name="message"
            placeholder="Ask for inline UI (mock stream)…"
          />
          <Button type="submit">Send</Button>
        </form>
      );
    },
  },
  partsComponents: {
    text: () => null,
    fallback: () => null,
  },
});

function ChatChrome() {
  const chat = useAppChat({ threadId: THREAD_ID });

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 p-4">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-semibold">
              <MessageSquare className="size-5" />
              Inline chat (TanStack)
            </h1>
            <p className="text-sm text-muted-foreground">
              {chatBackendLabel} · json-render inline · Flexoki skin
            </p>
          </div>
          <Button render={<Link to="/" />} size="sm" variant="outline">
            Reps home
          </Button>
        </div>
      </header>

      <Card className="mx-auto mt-4 max-w-2xl border-0 bg-transparent shadow-none">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="text-base">v0 spike</CardTitle>
          <CardDescription>
            Transport: <code>@tanstack/ai-react</code> +{" "}
            <code>fetchServerSentEvents</code>. UI:{" "}
            <code>@json-render/react</code> inline compiler. Phase 2: Pi
            Durable <code>watch()</code> replaces the Vite mock route.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <chat.AppChat />
        </CardContent>
      </Card>
    </div>
  );
}

export default function ChatPage() {
  return <ChatChrome />;
}