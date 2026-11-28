import type { Spec } from "@json-render/core";
import {
  createMixedStreamParser,
  createSpecStreamCompiler,
} from "@json-render/core";
import { useEffect, useState } from "react";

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

    const compiler = createSpecStreamCompiler<Spec>();
    let accumulatedProse = "";

    const parser = createMixedStreamParser({
      onText: (line) => {
        accumulatedProse += line;
        setProse(accumulatedProse);
      },
      onPatch: (patch) => {
        const line = `${JSON.stringify(patch)}\n`;
        const { result } = compiler.push(line);
        if (result && typeof result === "object" && "root" in result) {
          setSpec(result);
        }
      },
    });

    parser.push(streamText);
    parser.flush();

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