import { defineRegistry, JSONUIProvider, Renderer } from "@json-render/react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isRenderableChatSpec } from "@/chat/chat-spec";
import { chatCatalog } from "@/chat/catalog";

type ButtonVariant = "default" | "secondary" | "outline" | null;

const { registry } = defineRegistry(chatCatalog, {
  components: {
    Card: ({ props, children }) => {
      const { title, description } = props as {
        title: string;
        description: string | null;
      };
      return (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </CardHeader>
          <CardContent className="flex flex-col gap-3">{children}</CardContent>
        </Card>
      );
    },
    Text: ({ props }) => {
      const { body } = props as { body: string };
      return (
        <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
      );
    },
    TextField: ({ props }) => {
      const { label, value, placeholder } = props as {
        label: string;
        value: string | null;
        placeholder: string | null;
      };
      return (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">{label}</span>
          <input
            className="h-9 rounded-lg border border-input bg-background px-3"
            defaultValue={value ?? ""}
            placeholder={placeholder ?? undefined}
            type="text"
          />
        </label>
      );
    },
    Button: ({ props, emit }) => {
      const { label, variant } = props as {
        label: string;
        variant: ButtonVariant;
      };
      return (
        <Button
          type="button"
          variant={variant ?? "default"}
          onClick={() => {
            void emit("press");
          }}
        >
          {label}
        </Button>
      );
    },
    Select: ({ props }) => {
      const { label, value, options } = props as {
        label: string;
        value: string | null;
        options: Array<{ value: string; label: string }>;
      };
      return (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">{label}</span>
          <select
            className="h-9 rounded-lg border border-input bg-background px-3"
            defaultValue={value ?? options[0]?.value ?? ""}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      );
    },
  },
});

export { registry };

export function ChatSpecRenderer({
  spec,
  loading,
}: {
  spec: Parameters<typeof Renderer>[0]["spec"];
  loading?: boolean;
}) {
  if (!isRenderableChatSpec(spec)) return null;
  return (
    <JSONUIProvider registry={registry}>
      <Renderer loading={loading} registry={registry} spec={spec} />
    </JSONUIProvider>
  );
}