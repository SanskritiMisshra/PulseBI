import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
} from "react";
import { useReducedMotion } from "motion/react";
import { useUiStore } from "@/store/ui";
import { resolveBjorkPalette, type BjorkTone } from "./components-bjork-ui-_core-palette";
import { cn } from "./lib-utils";

export const chartFocusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bjork-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bjork-bg)]";

export function useChartTheme(tone?: BjorkTone) {
  const theme = useUiStore((s) => s.theme);
  const palette = useUiStore((s) => s.palette);
  const reducedMotionOverride = useUiStore((s) => s.reducedMotionOverride);
  const prefersReduced = useReducedMotion();
  const reduce = Boolean(prefersReduced || reducedMotionOverride);

  const cssAccent = useMemo(() => {
    if (typeof window === "undefined") return "#2a6f9a";
    const styles = getComputedStyle(document.documentElement);
    const acc = styles.getPropertyValue("--accent").trim();
    const pri = styles.getPropertyValue("--cb-primary").trim();
    return acc || pri || "#2a6f9a";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, palette]);

  const pal = useMemo(() => resolveBjorkPalette(theme, tone, cssAccent), [theme, tone, cssAccent]);

  const vars = useMemo(
    () =>
      ({
        "--bjork-bg": pal.stage,
        "--bjork-chart-bg": pal.stage,
        "--bjork-stage": pal.stage,
        "--bjork-text": pal.text,
        "--bjork-text-medium": pal.text,
        "--bjork-text-soft": pal.textSoft,
        "--bjork-text-faint": pal.textFaint,
        "--bjork-hair": pal.hair,
        "--bjork-border": theme === "dark" ? "rgba(255,255,255,0.16)" : "rgba(20,32,42,0.16)",
        "--bjork-surface-hover": theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(20,32,42,0.06)",
        "--bjork-accent": pal.accent,
        "--bjork-accent-ink": pal.accentInk,
        "--bjork-accent-fill": pal.accent,
        "--bjork-accent-foreground": theme === "dark" ? "#0b0f17" : "#ffffff",
      }) as CSSProperties,
    [pal, theme],
  );

  return { pal, reduce, vars };
}

export function LabelPool({
  count,
  pool,
  className,
}: {
  count: number;
  pool: MutableRefObject<(HTMLSpanElement | null)[]>;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            pool.current[i] = el;
          }}
          style={{ display: "none" }}
          className={cn(
            "absolute left-0 top-0 whitespace-nowrap font-mono text-[10px] leading-none text-[color:var(--bjork-text-faint)]",
            className,
          )}
        />
      ))}
    </div>
  );
}

export interface TooltipRow {
  key: string;
  label: string;
  value: string;
  color?: string;
  strong?: boolean;
}

export interface TooltipContent {
  key: string;
  title?: string;
  rows: TooltipRow[];
}

export interface TooltipHandle {
  el: HTMLDivElement | null;
  size: { w: number; h: number };
  set: (content: TooltipContent | null) => void;
}

export function placeTooltip(
  hx: number,
  hy: number,
  tw: number,
  th: number,
  w: number,
  h: number,
  gap = 14,
): { x: number; y: number } {
  const x = hx + gap + tw > w - 6 ? Math.max(6, hx - gap - tw) : hx + gap;
  const y = Math.max(6, Math.min(h - th - 6, hy - th / 2));
  return { x: Math.round(x), y: Math.round(y) };
}

export const HoverTooltip = forwardRef<TooltipHandle, { onMeasure?: () => void }>(
  function HoverTooltip({ onMeasure }, ref) {
    const elRef = useRef<HTMLDivElement>(null);
    const sizeRef = useRef({ w: 160, h: 74 });
    const [content, setContent] = useState<TooltipContent | null>(null);

    useLayoutEffect(() => {
      if (!content || !elRef.current) return;
      const r = elRef.current.getBoundingClientRect();
      sizeRef.current = { w: r.width || 160, h: r.height || 74 };
      onMeasure?.();
    }, [content, onMeasure]);

    useImperativeHandle(ref, () => ({
      get el() {
        return elRef.current;
      },
      get size() {
        return sizeRef.current;
      },
      set: (next) => setContent(next),
    }));

    if (!content) return null;

    return (
      <div
        ref={elRef}
        aria-hidden="true"
        className="cb-float pointer-events-none absolute left-0 top-0 z-30 min-w-[152px] rounded-xl px-3 py-2 text-[11px] text-[var(--cb-text)]"
      >
        {content.title && (
          <div className="mb-1 border-b border-[var(--cb-line)] pb-1 font-display text-xs font-bold">
            {content.title}
          </div>
        )}
        <div className="grid gap-0.5 font-mono">
          {content.rows.map((r) => (
            <div key={r.key} className="flex items-center justify-between gap-3">
              <span className="cb-faint flex items-center gap-1.5">
                {r.color && (
                  <span
                    className="h-2 w-2 flex-none rounded-full"
                    style={{ background: r.color }}
                  />
                )}
                {r.label}
              </span>
              <span className={r.strong === false ? "font-medium" : "font-semibold"}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  },
);

export function ChartTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface AnnouncerHandle {
  say: (msg: string) => void;
}

export const ChartAnnouncer = forwardRef<AnnouncerHandle>(function ChartAnnouncer(_, ref) {
  const [text, setText] = useState("");
  useImperativeHandle(ref, () => ({
    say: (msg: string) => setText(msg),
  }));
  return (
    <div role="status" aria-live="polite" className="sr-only">
      {text}
    </div>
  );
});
