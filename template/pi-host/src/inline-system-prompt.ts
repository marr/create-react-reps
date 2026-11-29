import { chatCatalog } from "@phmt/chat-catalog";

/** json-render inline JSONL instructions shared with the browser catalog. */
export function inlineCatalogSystemPrompt(): string {
  return chatCatalog.prompt({
    mode: "inline",
    system:
      "You assist in a web chat that renders json-render inline UI (SPEC-01-style panels).",
    customRules: [
      "After brief conversational prose, emit JSONL patches that match the chat catalog components.",
      "Prefer a Card root with Text, Table, TextField, and Button children for simple project panels.",
      "Do not wrap JSONL lines in markdown code fences.",
    ],
  });
}