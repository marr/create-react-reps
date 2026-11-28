import type { Spec } from "@json-render/core";
import {
  createMixedStreamParser,
  createSpecStreamCompiler,
} from "@json-render/core";
import { useEffect, useState } from "react";

import {
  EMPTY_CHAT_SPEC_COMPILER_SEED,
  isRenderableChatSpec,
} from "@/chat/chat-spec";
import { ChatSpecRenderer } from "@/chat/registry";

export function InlineAssistantBody({
  streamText,
  streaming,
}: {
  streamText: string;
  streaming?: boolean;
}) {
  const [prose, setProse] = useState("");
  const [spec, setSpec] = useState<Spec | null>(null);

  useEffect(() => {
    if (!streamText) {
      setProse("");
      setSpec(null);
      return;
    }

    const compiler = createSpecStreamCompiler<Spec>(
      EMPTY_CHAT_SPEC_COMPILER_SEED,
    );
    let accumulatedProse = "";
    let latestSpec: Spec | null = null;

    const parser = createMixedStreamParser({
      onText: (line) => {
        accumulatedProse += line;
        setProse(accumulatedProse);
      },
      onPatch: (patch) => {
        const line = `${JSON.stringify(patch)}\n`;
        const { result } = compiler.push(line);
        if (isRenderableChatSpec(result as Spec)) {
          latestSpec = result as Spec;
          setSpec(latestSpec);
        }
      },
    });

    parser.push(streamText);
    parser.flush();

    const finalResult = compiler.getResult() as Spec;
    if (isRenderableChatSpec(finalResult)) {
      setSpec(finalResult);
    }

    setProse(accumulatedProse);
  }, [streamText]);

  return (
    <div className="flex flex-col gap-3">
      {prose ? (
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{prose}</p>
      ) : null}
      <ChatSpecRenderer loading={streaming} spec={spec} />
    </div>
  );
}

export function textFromTanStackParts(
  parts: Array<{ type: string; content?: unknown; text?: string }>,
): string {
  return parts
    .filter((part) => part.type === "text")
    .map((part) => {
      if (typeof part.content === "string") return part.content;
      if (typeof part.text === "string") return part.text;
      return "";
    })
    .join("");
}