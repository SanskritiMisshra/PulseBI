import {
  resolveBjorkPalette as baseResolve,
  type BjorkPalette as BasePalette,
  type BjorkTone,
} from "../bjork-scatter-brush-utils/components-bjork-ui-_core-palette";

export type { BjorkTone };

export interface BjorkPalette extends BasePalette {
  error: string;
}

export function resolveBjorkPalette(
  theme: "light" | "dark",
  tone: BjorkTone | undefined,
  cssAccent: string,
): BjorkPalette {
  const base = baseResolve(theme, tone, cssAccent);
  return {
    ...base,
    error: theme === "dark" ? "#fb7185" : "#dc2626",
  };
}
