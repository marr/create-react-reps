import { BACKGROUND_CONTEXT } from "@earendil-works/chord/context";

import {
  assistantTextFromEntries,
  openSpikeHarness,
} from "./open-harness.js";

const context = BACKGROUND_CONTEXT;

async function main(): Promise<void> {
  const { harness, root, queueInlineReply } = await openSpikeHarness();
  const userText = process.argv[2] ?? "build a project panel";

  queueInlineReply(userText);

  const submission = await root.submit(
    { type: "input", content: userText, requestId: `ue2-${Date.now()}` },
    context,
  );
  const settled = await submission.wait(context);

  if (settled.status !== "done" || settled.type !== "input") {
    console.error("Submission failed:", settled);
    process.exit(1);
  }

  const watch = await root.watch(context);
  const view = watch.value;
  const assistantText = assistantTextFromEntries(view.entries);
  if (!assistantText?.includes("/elements/card-1")) {
    console.error("Assistant inline JSONL missing from Pi transcript");
    process.exit(1);
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        userText,
        entryCount: view.entries.length,
        assistantPreview: assistantText.slice(0, 120),
      },
      null,
      2,
    ),
  );

  watch.stop();
  await harness.close(context);
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});