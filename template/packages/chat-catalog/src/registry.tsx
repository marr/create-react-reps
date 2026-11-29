import type { ComponentProps, ReactNode } from "react";

import { defineRegistry, JSONUIProvider, Renderer } from "@json-render/react";

import { chatCatalog } from "./catalog.ts";
import { isRenderableChatSpec } from "./chat-spec.ts";

type ButtonVariant = "default" | "secondary" | "outline" | null;

export type ChatRegistrySurfaces = {
  Button: (props: {
    type?: "button";
    variant?: ButtonVariant | undefined;
    onClick?: () => void;
    children: ReactNode;
  }) => ReactNode;
  Card: (props: { children: ReactNode }) => ReactNode;
  CardHeader: (props: { children: ReactNode }) => ReactNode;
  CardTitle: (props: { children: ReactNode }) => ReactNode;
  CardDescription: (props: { children: ReactNode }) => ReactNode;
  CardContent: (props: { children: ReactNode; className?: string }) => ReactNode;
};

export function createChatRegistry(surfaces: ChatRegistrySurfaces) {
  const {
    Button: ButtonSurface,
    Card: CardSurface,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } = surfaces;

  const { registry } = defineRegistry(chatCatalog, {
    components: {
      Card: ({ props, children }) => {
        const { title, description } = props as {
          title: string;
          description: string | null;
        };
        return (
          <CardSurface>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              {description ? <CardDescription>{description}</CardDescription> : null}
            </CardHeader>
            <CardContent className="flex flex-col gap-3">{children}</CardContent>
          </CardSurface>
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
          <ButtonSurface
            type="button"
            variant={variant ?? "default"}
            onClick={() => {
              void emit("press");
            }}
          >
            {label}
          </ButtonSurface>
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
      Table: ({ props }) => {
        const { columns, rows, caption } = props as {
          columns: string[];
          rows: string[][];
          caption: string | null;
        };
        return (
          <div className="overflow-x-auto rounded-lg border border-input">
            <table className="w-full text-sm">
              {caption ? (
                <caption className="px-3 py-2 text-left text-muted-foreground">
                  {caption}
                </caption>
              ) : null}
              <thead>
                <tr className="border-b bg-muted/40">
                  {columns.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="px-3 py-2 text-left font-medium"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-input/60 last:border-0">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-3 py-2 align-top">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      },
    },
  });

  function ChatSpecRenderer({
    spec,
    loading,
  }: {
    spec: ComponentProps<typeof Renderer>["spec"];
    loading?: boolean;
  }) {
    if (!isRenderableChatSpec(spec)) return null;
    return (
      <JSONUIProvider registry={registry}>
        <Renderer loading={loading} registry={registry} spec={spec} />
      </JSONUIProvider>
    );
  }

  return { registry, ChatSpecRenderer };
}

/** Minimal surfaces for package tests and Storybook-style fixtures. */
export function createStubChatRegistry() {
  const Shell = ({ children, className }: { children: ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  );
  return createChatRegistry({
    Button: ({ children, onClick, type }) => (
      <button type={type ?? "button"} onClick={onClick}>
        {children}
      </button>
    ),
    Card: Shell,
    CardHeader: Shell,
    CardTitle: ({ children }) => <h3>{children}</h3>,
    CardDescription: ({ children }) => <p>{children}</p>,
    CardContent: Shell,
  });
}