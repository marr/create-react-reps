import { describe, expect, it } from "vite-plus/test";

import { isRenderableChatSpec } from "@/chat/chat-spec";

describe("isRenderableChatSpec", () => {
  it("rejects root-only partial specs", () => {
    expect(
      isRenderableChatSpec({
        root: "card-1",
        elements: {},
      }),
    ).toBe(false);
  });

  it("accepts specs when the root element exists", () => {
    expect(
      isRenderableChatSpec({
        root: "card-1",
        elements: {
          "card-1": {
            type: "Card",
            props: { title: "T", description: null },
            children: [],
          },
        },
      }),
    ).toBe(true);
  });
});