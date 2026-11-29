import type { CSSProperties } from "react";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";

const triggerStyle: CSSProperties = {
  alignItems: "center",
  border: "1px solid var(--chat-select-border, #ccc)",
  borderRadius: "0.5rem",
  display: "flex",
  fontSize: "0.875rem",
  gap: "0.375rem",
  height: "2.25rem",
  justifyContent: "space-between",
  padding: "0 0.75rem",
  width: "100%",
};

const contentStyle: CSSProperties = {
  background: "var(--chat-select-popup-bg, #fff)",
  border: "1px solid var(--chat-select-border, #ccc)",
  borderRadius: "0.5rem",
  boxShadow: "0 4px 12px rgb(0 0 0 / 0.12)",
  color: "var(--chat-select-popup-text, #000)",
  marginTop: "0.25rem",
  maxHeight: "16rem",
  overflow: "auto",
  padding: "0.25rem",
  zIndex: 50,
};

const itemStyle: CSSProperties = {
  borderRadius: "0.375rem",
  color: "var(--chat-select-item-text, #000)",
  cursor: "default",
  fontSize: "0.875rem",
  padding: "0.375rem 0.5rem",
};

const fieldStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  fontSize: "0.875rem",
  gap: "0.375rem",
};

export type ChatUiSelectProps = {
  label: string;
  value: string | null;
  options: Array<{ value: string; label: string }>;
};

export function ChatUiSelect({ label, value, options }: ChatUiSelectProps) {
  const fallback = options[0]?.value ?? null;
  const [selected, setSelected] = useState<string | null>(value ?? fallback);

  return (
    <div style={fieldStyle}>
      <Select
        items={options}
        value={selected}
        onValueChange={(next) => {
          if (typeof next === "string") setSelected(next);
          /* json-render state + emit wired when catalog actions land */
        }}
      >
        <SelectLabel>{label}</SelectLabel>
        <SelectTrigger style={triggerStyle}>
          <SelectValue placeholder="Choose…" />
        </SelectTrigger>
        <SelectContent style={contentStyle}>
          {options.map((opt) => (
            <SelectItem key={opt.value} style={itemStyle} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}