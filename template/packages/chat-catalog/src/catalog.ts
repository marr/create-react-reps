import { defineCatalog } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { z } from "zod";

/**
 * Stub catalog — names aligned with SPEC-01 / UI SDK vocabulary.
 * Select is rendered with @ui-sdk/react; other types still use app shadcn surfaces.
 */
export const chatCatalog = defineCatalog(schema, {
  components: {
    Card: {
      props: z.object({
        title: z.string(),
        description: z.string().nullable(),
      }),
      slots: ["default"],
      description: "Grouped panel (SPEC-01 card)",
    },
    Text: {
      props: z.object({
        body: z.string(),
      }),
      description: "Static copy line",
    },
    TextField: {
      props: z.object({
        label: z.string(),
        value: z.string().nullable(),
        placeholder: z.string().nullable(),
      }),
      description: "Labeled text input (SPEC-01 text-field)",
    },
    Button: {
      props: z.object({
        label: z.string(),
        variant: z.enum(["default", "secondary", "outline"]).nullable(),
      }),
      description: "Primary action control",
    },
    Select: {
      props: z.object({
        label: z.string(),
        value: z.string().nullable(),
        options: z.array(
          z.object({ value: z.string(), label: z.string() }),
        ),
      }),
      description: "Single-choice control (SPEC-01 select)",
    },
    Table: {
      props: z.object({
        columns: z.array(z.string()),
        rows: z.array(z.array(z.string())),
        caption: z.string().nullable(),
      }),
      description:
        "Data table — columns: header labels; rows: 2D array of cell strings",
    },
  },
  actions: {},
});