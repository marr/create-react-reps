/** Mock assistant body: prose lines + json-render inline JSONL patches (same shape as template chat mock). */
export function buildMockInlineResponse(userText: string): string {
  const label = userText.trim().slice(0, 48) || "untitled_04";

  const lines = [
    `Here is a small SPEC-01-style panel for your request.`,
    "",
    '{"op":"add","path":"/root","value":"card-1"}',
    JSON.stringify({
      op: "add",
      path: "/elements/card-1",
      value: {
        type: "Card",
        props: {
          title: "Project",
          description: "Levels, pan and sends (stub)",
        },
        children: ["copy-1", "table-1", "field-1", "btn-1"],
      },
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/copy-1",
      value: {
        type: "Text",
        props: { body: `Prompt: ${userText.trim() || "(empty)"}` },
        children: [],
      },
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/table-1",
      value: {
        type: "Table",
        props: {
          columns: ["Track", "Pan", "Send A"],
          rows: [
            ["Drums", "C", "0"],
            ["Bass", "L3", "-6"],
          ],
          caption: "Mixer snapshot",
        },
        children: [],
      },
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/field-1",
      value: {
        type: "TextField",
        props: {
          label: "Project name",
          value: label,
          placeholder: "untitled_04",
        },
        children: [],
      },
    }),
    JSON.stringify({
      op: "add",
      path: "/elements/btn-1",
      value: {
        type: "Button",
        props: { label: "Save", variant: "default" },
        children: [],
      },
    }),
  ];

  return `${lines.join("\n")}\n`;
}