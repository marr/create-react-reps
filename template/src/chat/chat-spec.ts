import type { Spec } from "@json-render/core";

/** json-render `Renderer` calls `useElementSignatures` before its null guards. */
export function isRenderableChatSpec(spec: Spec | null | undefined): spec is Spec {
  if (!spec?.root) return false;
  if (!spec.elements || typeof spec.elements !== "object") return false;
  return spec.root in spec.elements;
}

export const EMPTY_CHAT_SPEC_COMPILER_SEED: Partial<Spec> = {
  elements: {},
};