export type BjorkTone = "accent" | "amber" | "cyan" | "violet" | "emerald" | "coral" | "mono";

export interface BjorkPalette {
  stage: string;
  text: string;
  textSoft: string;
  textFaint: string;
  hair: string;
  accent: string;
  accentInk: string;
}

export function resolveBjorkPalette(
  theme: "light" | "dark",
  tone: BjorkTone | undefined,
  cssAccent: string,
): BjorkPalette {
  const dark = theme === "dark";

  const toneAccent: Record<BjorkTone, { light: string; dark: string; inkLight: string; inkDark: string }> = {
    accent: { light: cssAccent, dark: cssAccent, inkLight: cssAccent, inkDark: cssAccent },
    amber: { light: "#d97706", dark: "#f59e0b", inkLight: "#b45309", inkDark: "#fbbf24" },
    cyan: { light: "#0891b2", dark: "#06b6d4", inkLight: "#0e7490", inkDark: "#22d3ee" },
    violet: { light: "#7c3aed", dark: "#8b5cf6", inkLight: "#6d28d9", inkDark: "#a78bfa" },
    emerald: { light: "#059669", dark: "#10b981", inkLight: "#047857", inkDark: "#34d399" },
    coral: { light: "#dc2626", dark: "#f43f5e", inkLight: "#b91c1c", inkDark: "#fb7185" },
    mono: { light: "#14202a", dark: "#e8eef1", inkLight: "#14202a", inkDark: "#ffffff" },
  };

  const pick = toneAccent[tone ?? "accent"];

  return {
    stage: dark ? "#141d24" : "#fbfcfd",
    text: dark ? "#e8eef1" : "#14202a",
    textSoft: dark ? "#a7b3bb" : "#4c5a65",
    textFaint: dark ? "#7c8a94" : "#6c7a86",
    hair: dark ? "rgba(255,255,255,0.09)" : "rgba(20,32,42,0.09)",
    accent: dark ? pick.dark : pick.light,
    accentInk: dark ? pick.inkDark : pick.inkLight,
  };
}
