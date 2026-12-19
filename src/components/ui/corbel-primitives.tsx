import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ArrowUp, Check, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CALM, EXPO, IN_OUT } from "@/lib/motion";

export function PulseLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4.5 3.5h15v4.2h-4.6v4.4h-4.4v4.4H6.6v4h-2.1z" fill="currentColor" />
      <circle cx="17.5" cy="17.5" r="2.7" fill="var(--accent)" />
    </svg>
  );
}

/** Animated tabular counter (counts once on first mount / value change). */
export function Count({
  value,
  format,
  duration = 1.0,
  delay = 0,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const ctrl = animate(mv, value, { duration, delay, ease: [0.33, 1, 0.68, 1] });
    return () => ctrl.stop();
  }, [value, duration, delay, reduce, mv]);
  return <motion.span className={className}>{text}</motion.span>;
}

/** Accessible Radix tooltip info icon for KPI / chart attribution. */
export function InfoDot({ text, label = "Source info" }: { text: string; label?: string }) {
  return (
    <Tooltip.Provider delayDuration={180}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label={`${label}: ${text}`}
            className="cb-faint inline-flex h-5 w-5 items-center justify-center rounded-full transition-colors hover:text-[var(--cb-text)]"
          >
            <Info size={13.5} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={6}
            className="cb-float z-[120] max-w-[260px] rounded-xl px-3 py-2 text-xs leading-relaxed text-[var(--cb-text)]"
          >
            {text}
            <Tooltip.Arrow className="fill-[var(--cb-float)]" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

/** Equal-column sliding segmented control (Corbel). */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  small = false,
  tabs = false,
  counts,
  className,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
  tabs?: boolean;
  counts?: Partial<Record<T, number>>;
  className?: string;
}) {
  const i = Math.max(
    0,
    items.findIndex((x) => x.id === value),
  );
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (i + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length;
    const next = items[n];
    if (!next) return;
    onChange(next.id);
    const btn = e.currentTarget.querySelectorAll("button")[n];
    btn?.focus();
  };

  return (
    <div
      role={tabs ? "tablist" : "group"}
      aria-label={label}
      onKeyDown={onKey}
      className={cn(
        "cb-well relative inline-grid auto-cols-fr grid-flow-col rounded-full p-[3px]",
        className,
      )}
    >
      <span
        className="pointer-events-none absolute inset-y-[3px] left-[3px]"
        style={{ width: `calc((100% - 6px) / ${Math.max(1, items.length)})` }}
        aria-hidden="true"
      >
        <motion.span
          className="block h-full rounded-full bg-[var(--cb-glass-3)] shadow-sm"
          initial={false}
          animate={{ x: `${i * 100}%` }}
          transition={{ duration: 0.42, ease: EXPO }}
        />
      </span>
      {items.map((it) => {
        const on = it.id === value;
        const n = counts?.[it.id];
        return (
          <button
            key={it.id}
            type="button"
            role={tabs ? "tab" : undefined}
            aria-selected={tabs ? on : undefined}
            aria-pressed={tabs ? undefined : on}
            tabIndex={tabs && !on ? -1 : 0}
            onClick={() => onChange(it.id)}
            className={cn(
              "relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold transition-colors",
              small ? "h-7 px-3 text-xs" : "h-8 px-3.5 text-[12.5px]",
              on ? "text-[var(--cb-text)]" : "cb-muted hover:text-[var(--cb-text)]",
            )}
          >
            {it.label}
            {n !== undefined && (
              <span
                className={cn(
                  "min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-[18px]",
                  on ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "cb-well cb-faint",
                )}
              >
                {n}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Corbel dual-layer stretching clip-path PillTabs. */
export interface PillItem<T extends string> {
  id: T;
  label: string;
  dotColor?: string;
  count?: number | string;
  trail?: ReactNode;
  attrs?: ButtonHTMLAttributes<HTMLButtonElement>;
  current?: boolean;
  sr?: string;
}

export function PillTabs<T extends string>({
  items,
  value,
  onSelect,
  label,
  variant = "ink",
  className,
}: {
  items: PillItem<T>[];
  value: T | null;
  onSelect: (v: T) => void;
  label: string;
  variant?: "ink" | "glass";
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const t = useMotionValue(0);
  const b = useMotionValue(0);
  const op = useMotionValue(0);
  const clip = useTransform([l, r, t, b], ([a, c, d, e]) => `inset(${d}px ${c}px ${e}px ${a}px round 999px)`);
  const prev = useRef<[number, number] | null>(null);
  const reduce = useReducedMotion();

  const place = useCallback(
    (animated: boolean) => {
      const box = track.current;
      if (!box) return;
      const el = value ? box.querySelector<HTMLElement>(`[data-tab="${value}"]`) : null;
      if (!el || !el.offsetWidth) {
        animate(op, 0, { duration: 0.18 });
        prev.current = null;
        return;
      }
      const W = box.scrollWidth;
      const H = box.offsetHeight;
      const L0 = el.offsetLeft;
      const R0 = W - (el.offsetLeft + el.offsetWidth);
      t.set(el.offsetTop);
      b.set(H - (el.offsetTop + el.offsetHeight));
      const p = prev.current;
      prev.current = [L0, R0];
      if (!animated || reduce || !p) {
        l.set(L0);
        r.set(R0);
        animate(op, 1, { duration: p || !animated ? 0 : 0.2 });
        return;
      }
      animate(op, 1, { duration: 0.18 });
      const right = L0 > p[0];
      animate(l, L0, { duration: right ? 0.45 : 0.3, ease: right ? IN_OUT : CALM });
      animate(r, R0, { duration: right ? 0.3 : 0.45, ease: right ? CALM : IN_OUT });
    },
    [value, reduce, l, r, t, b, op],
  );

  useLayoutEffect(() => {
    place(true);
  }, [place, items.length]);

  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(box);
    return () => ro.disconnect();
  }, [place]);

  const ink = variant === "ink";

  const renderRow = (copy: boolean) =>
    items.map((it) => {
      const on = it.id === value;
      const inner = (
        <>
          {it.dotColor && (
            <span
              className="h-2 w-2 flex-none rounded-full"
              style={{ background: it.dotColor }}
              aria-hidden="true"
            />
          )}
          {it.label}
          {it.count !== undefined && (
            <span
              className={cn(
                "min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-4",
                copy ? (ink ? "bg-black/15" : "cb-well") : "cb-well",
              )}
            >
              {it.count}
            </span>
          )}
          {it.trail}
          {!copy && it.sr ? <span className="sr-only">{it.sr}</span> : null}
        </>
      );
      const cls = cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold",
        ink ? "px-3.5 py-2 text-[13px]" : "px-3.5 py-1.5 text-[13px]",
      );
      return copy ? (
        <span key={it.id} className={cls}>
          {inner}
        </span>
      ) : (
        <button
          key={it.id}
          type="button"
          data-tab={it.id}
          aria-current={(it.current ?? on) ? "page" : undefined}
          {...it.attrs}
          onClick={() => onSelect(it.id)}
          className={cn(
            cls,
            "relative z-[1] transition-colors",
            ink
              ? on
                ? ""
                : "text-[var(--cb-muted)] hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              : on
                ? ""
                : "cb-muted hover:text-[var(--cb-text)]",
          )}
        >
          {inner}
        </button>
      );
    });

  return (
    <nav
      aria-label={label}
      className={cn(
        "cb-noscroll min-w-0 max-w-full overflow-x-auto rounded-full border border-[var(--cb-line)]",
        ink
          ? "bg-[var(--cb-glass)] shadow-sm backdrop-blur-md"
          : "bg-[var(--cb-glass)] shadow-[var(--cb-shadow)] backdrop-blur-md",
        className,
      )}
    >
      <div ref={track} className="relative flex w-max gap-0.5 p-1">
        {renderRow(false)}
        <motion.span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-[2] flex gap-0.5 p-1",
            ink
              ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
              : "bg-[var(--accent)] text-[#0b0f17]",
          )}
          style={{ clipPath: clip, opacity: op }}
        >
          {renderRow(true)}
        </motion.span>
      </div>
    </nav>
  );
}

/** Corbel animated per-word mask title (focusable h1 for route-change a11y). */
export function RiseTitle({
  text,
  className,
  headingRef,
}: {
  text: string;
  className?: string;
  headingRef?: React.RefObject<HTMLHeadingElement>;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  let idx = 0;

  if (reduce) {
    return (
      <h1
        ref={headingRef}
        tabIndex={-1}
        className={cn(
          "font-display text-[26px] font-bold leading-[1.08] tracking-[-0.025em] outline-none focus:outline-none focus-visible:outline-none sm:text-[32px]",
          className,
        )}
      >
        {text}
      </h1>
    );
  }

  return (
    <h1
      ref={headingRef}
      tabIndex={-1}
      aria-label={text}
      className={cn(
        "font-display text-[26px] font-bold leading-[1.08] tracking-[-0.025em] outline-none focus:outline-none focus-visible:outline-none sm:text-[32px]",
        className,
      )}
    >
      {words.map((w, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top">
            {[...w].map((c, ci) => {
              const d = Math.min(idx++ * 0.014, 0.32);
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.55, ease: EXPO, delay: d }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

/** Staggered card entrance (Corbel Land). */
export function Land({
  i = 0,
  className = "",
  children,
  as = "section",
  label,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
  as?: "section" | "div" | "article";
  label?: string;
}) {
  const reduce = useReducedMotion();
  const Comp = as === "section" ? motion.section : as === "article" ? motion.article : motion.div;
  return (
    <Comp
      aria-label={label}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: EXPO, delay: reduce ? 0 : Math.min(i * 0.05, 0.25) }}
    >
      {children}
    </Comp>
  );
}

/** Corbel floating rounded side sheet drawer. */
export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      back.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            className="absolute inset-0 bg-black/45 backdrop-blur-[5px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : "Panel"}
            className="cb-float absolute bottom-3 right-3 top-3 flex w-[min(460px,calc(100vw-24px))] flex-col overflow-hidden rounded-[26px] max-sm:inset-0 max-sm:w-full max-sm:rounded-none"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ duration: 0.42, ease: EXPO }}
          >
            <div className="flex items-start gap-2.5 border-b border-[var(--cb-line)] px-5 py-4">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-bold tracking-[-0.02em]">{title}</h2>
                {subtitle && <p className="cb-faint mt-0.5 text-xs">{subtitle}</p>}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="cb-muted grid h-9 w-9 flex-none place-items-center rounded-full transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="cb-scroll flex-1 overflow-y-auto p-5">{children}</div>
            {footer && (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--cb-line)] px-5 py-3.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Corbel solid tinted KPI card with optional micro-visual & source tooltip. */
export function KpiTile({
  i = 0,
  tone = "pane",
  label,
  value,
  numericValue,
  format,
  hint,
  source,
  actionLabel,
  onAction,
  visual,
}: {
  i?: number;
  tone?: "sky" | "mint" | "lemon" | "coral" | "pane";
  label: string;
  value: string;
  numericValue?: number;
  format?: (n: number) => string;
  hint?: string;
  source?: string;
  actionLabel?: string;
  onAction?: () => void;
  visual?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const toneClass = tone === "pane" ? "cb-pane" : `cb-tile cb-${tone}`;
  return (
    <motion.article
      className={cn(toneClass, "flex min-w-0 flex-col justify-between gap-2.5 p-4 sm:p-5")}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: CALM, delay: reduce ? 0 : 0.06 + i * 0.05 }}
      whileHover={reduce ? undefined : { y: -2 }}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="cb-muted text-xs font-semibold uppercase tracking-[0.04em]">{label}</h3>
        {source && <InfoDot text={source} label={`Source for ${label}`} />}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display truncate text-[24px] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[27px]">
            {numericValue !== undefined && format ? (
              <Count value={numericValue} format={format} duration={0.95} />
            ) : (
              value
            )}
          </p>
          {hint && <p className="cb-muted mt-1 text-xs leading-snug">{hint}</p>}
        </div>
        {visual && (
          <div className="hidden flex-none sm:flex" aria-hidden="true">
            {visual}
          </div>
        )}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="cb-muted mt-1 inline-flex w-full items-center gap-1 border-t border-dashed border-[var(--cb-line-2)] pt-2 text-left text-xs font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:text-[var(--cb-text)] hover:decoration-current"
        >
          {actionLabel}
        </button>
      )}
    </motion.article>
  );
}

export function MiniBars({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <span className="flex h-10 items-end gap-1">
      {values.map((v, idx) => (
        <span
          key={idx}
          className="cb-well relative h-full w-2.5 overflow-hidden rounded-[4px]"
        >
          <span
            className="absolute inset-x-0 bottom-0 rounded-[4px]"
            style={{
              height: `${Math.max(12, Math.round((v / max) * 100))}%`,
              background: idx === values.length - 1 ? "var(--accent)" : "var(--cb-c2)",
            }}
          />
        </span>
      ))}
    </span>
  );
}

export function MiniRing({ share, label }: { share: number; label: string }) {
  const clamped = Math.max(0, Math.min(1, share));
  return (
    <span className="relative inline-grid h-11 w-11 place-items-center">
      <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
        <circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--cb-well)" />
        <motion.circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--accent)"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped }}
          transition={{ duration: 0.9, ease: IN_OUT }}
        />
      </svg>
      <b className="absolute text-[10px] font-bold">{label}</b>
    </span>
  );
}

const TICKS = 25;
const GAUGE_ARC = "M28 122 A92 92 0 0 1 212 122";
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 6 === 0 ? 113 : 109;
  return {
    x1: 120 + r1 * Math.cos(a),
    y1: 122 - r1 * Math.sin(a),
    x2: 120 + r2 * Math.cos(a),
    y2: 122 - r2 * Math.sin(a),
  };
});

/** Corbel semi-circular Gauge adapted for real model metrics (e.g. R² / CV R²). */
export function MetricGauge({
  value,
  max = 1,
  displayText,
  caption,
  deltaLabel,
  ariaLabel,
}: {
  value: number;
  max?: number;
  displayText: string;
  caption: string;
  deltaLabel?: string;
  ariaLabel: string;
}) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const pctVal = Math.max(0, Math.min(100, (value / max) * 100));
  const v = useMotionValue(reduce ? pctVal : 0);

  useEffect(() => {
    if (reduce) {
      v.set(pctVal);
      return;
    }
    const c = animate(v, pctVal, { duration: 1.2, ease: IN_OUT });
    return () => c.stop();
  }, [pctVal, reduce, v]);

  const len = useTransform(v, (x) => x / 100);
  const kx = useTransform(v, (x) => 120 + 92 * Math.cos(Math.PI - (x / 100) * Math.PI));
  const ky = useTransform(v, (x) => 122 - 92 * Math.sin(Math.PI - (x / 100) * Math.PI));
  const [lit, setLit] = useState(-1);
  useMotionValueEvent(v, "change", (x) => {
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });

  return (
    <div className="relative mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 240 136" className="block h-auto w-full overflow-visible" role="img" aria-label={ariaLabel}>
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--accent)" stopOpacity={0.65} />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <g>
          {TICK_LINES.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="var(--accent)"
              strokeWidth={2}
              strokeLinecap="round"
              style={{ opacity: i <= lit ? 0.9 : 0.18, transition: "opacity .2s" }}
            />
          ))}
        </g>
        <path d={GAUGE_ARC} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={15} strokeLinecap="round" />
        <motion.path d={GAUGE_ARC} fill="none" stroke={`url(#${id}g)`} strokeWidth={15} strokeLinecap="round" style={{ pathLength: len }} />
        <motion.circle r={9} cx={kx} cy={ky} fill="#0b0f17" stroke="var(--accent)" strokeWidth={3} />
        <motion.circle r={3.5} cx={kx} cy={ky} fill="var(--accent)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5 text-center">
        <p className="flex items-center gap-1.5">
          <b className="font-display text-[30px] font-bold leading-none tracking-[-0.03em]">
            {displayText}
          </b>
          {deltaLabel && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
              <ArrowUp size={11} aria-hidden="true" />
              {deltaLabel}
            </span>
          )}
        </p>
        <small className="text-xs opacity-75">{caption}</small>
      </div>
    </div>
  );
}

/** Corbel smooth toggle switch. */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 flex-none items-center rounded-full p-[3px] transition-colors",
        checked ? "bg-[var(--accent)]" : "bg-[var(--cb-line-2)]",
      )}
    >
      <motion.span
        aria-hidden="true"
        className={cn("block h-[18px] w-[18px] rounded-full shadow-sm", checked ? "bg-[#0b0f17]" : "bg-white")}
        initial={false}
        animate={{ x: checked ? 20 : 0 }}
        transition={{ duration: 0.28, ease: CALM }}
      />
    </button>
  );
}

/** Toast notification stack (Corbel pill toasts). */
export interface ToastMessage {
  id: number;
  text: string;
}

export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div
      className="no-print pointer-events-none fixed inset-x-3 bottom-[86px] z-[110] grid justify-items-center gap-2 lg:bottom-5"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            className="pointer-events-auto flex max-w-[min(420px,calc(100vw-32px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2 pl-2.5 pr-4 text-[13px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ duration: 0.35, ease: CALM }}
          >
            <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[var(--accent)] text-[#0b0f17]">
              <Check size={13} strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
