import {
  createMixedStreamParser,
  createSpecStreamCompiler,
  type Spec,
} from "@json-render/core";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { EMPTY_CHAT_SPEC_COMPILER_SEED, isRenderableChatSpec } from "./chat-spec.ts";
import { createStubChatRegistry } from "./registry.tsx";

const INLINE_FIXTURE = `Here is a quick demo.
{"op":"add","path":"/root","value":"card-1"}
{"op":"add","path":"/elements/card-1","value":{"type":"Card","props":{"title":"UE-4","description":null},"children":["text-1","table-1"]}}
{"op":"add","path":"/elements/text-1","value":{"type":"Text","props":{"body":"Compiled from inline JSONL."},"children":[]}}
{"op":"add","path":"/elements/table-1","value":{"type":"Table","props":{"columns":["Channel","Level"],"rows":[["L","-12"],["R","-12"]],"caption":null},"children":[]}}
`;

describe("chat-catalog fixture renderer", () => {
  it("compiles inline JSONL and renders card title from the catalog registry", () => {
    const compiler = createSpecStreamCompiler<Spec>(EMPTY_CHAT_SPEC_COMPILER_SEED);
    const patches: unknown[] = [];

    const parser = createMixedStreamParser({
      onText: () => {},
      onPatch: (patch) => {
        patches.push(patch);
        compiler.push(`${JSON.stringify(patch)}\n`);
      },
    });
    parser.push(INLINE_FIXTURE);
    parser.flush();

    const spec = compiler.getResult() as Spec;
    expect(isRenderableChatSpec(spec)).toBe(true);
    expect(patches.length).toBeGreaterThan(0);

    const { ChatSpecRenderer } = createStubChatRegistry();
    render(<ChatSpecRenderer spec={spec} />);

    expect(screen.getByRole("heading", { name: "UE-4" })).toBeTruthy();
    expect(screen.getByText("Compiled from inline JSONL.")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Channel" })).toBeTruthy();
    expect(screen.getAllByRole("cell", { name: "-12" })).toHaveLength(2);
  });

  it("renders UI SDK Select from inline JSONL", () => {
    const fixture = `Pick one.
{"op":"add","path":"/root","value":"select-1"}
{"op":"add","path":"/elements/select-1","value":{"type":"Select","props":{"label":"Output","value":"l","options":[{"value":"l","label":"L"},{"value":"r","label":"R"}]},"children":[]}}
`;

    const compiler = createSpecStreamCompiler<Spec>(EMPTY_CHAT_SPEC_COMPILER_SEED);
    const parser = createMixedStreamParser({
      onText: () => {},
      onPatch: (patch) => {
        compiler.push(`${JSON.stringify(patch)}\n`);
      },
    });
    parser.push(fixture);
    parser.flush();

    const spec = compiler.getResult() as Spec;
    const { ChatSpecRenderer } = createStubChatRegistry();
    render(<ChatSpecRenderer spec={spec} />);

    const combobox = screen.getByRole("combobox", { name: "Output" });
    expect(combobox.textContent).toContain("L");
  });
});