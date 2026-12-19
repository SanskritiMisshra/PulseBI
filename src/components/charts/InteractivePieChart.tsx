import { useId, useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Segmented } from "@/components/ui/corbel-primitives";
import { EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface PieDatum {
  id: string;
  label: string;
  /** Numeric share or count used to compute slice angle */
  value: number;
  /** Formatted share string, e.g. "60.3 %" */
  pctLabel: string;
  /** Optional secondary figure, e.g. "6,026 lines" or "≈ 4,800 lines" */
  subValue?: string;
  /** Optional short explanatory note shown when hovered/pinned */
  detail?: string;
  /** Optional tag badge, e.g. "Loss-maker", "70–80% tail", "Top volume" */
  badge?: string;
  /** Visual emphasis tone for badges / highlights */
  badgeTone?: "danger" | "warn" | "good" | "neutral";
  /** Explicit fill colour (hex or CSS variable) */
  color: string;
  /** When spotlight mode is active, slices with highlight=true stand out & pop slightly */
  highlight?: boolean;
}

export interface InteractivePieChartProps {
  /** Compact card preview (inside Gallery) vs full interactive stage (Story / Lightbox) */
  mode: "card" | "stage";
  /** Accessible chart title */
  ariaLabel: string;
  /** Slices to render */
  data: PieDatum[];
  /** Center KPI shown when no slice is hovered/pinned in donut mode */
  centerTop: string;
  centerLabel: string;
  /** Optional sub-caption in center */
  centerSub?: string;
  /** Default geometry */
  defaultVariant?: "donut" | "pie";
  /** When true, slices without `highlight: true` dim and highlighted slices pull slightly outward */
  spotlightActive?: boolean;
  /** Optional custom controls bar rendered above the chart in stage mode */
  controls?: ReactNode;
  /** Optional footer / audit note rendered below the chart in stage mode */
  footerNote?: ReactNode;
  /** Format displayed when hovering/pinning */
  totalCaption?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArcSlice(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  // Handle full-circle edge case (single 100% slice)
  const sweep = Math.min(359.99, Math.max(0.2, endAngle - startAngle));
  const safeEnd = startAngle + sweep;
  const largeArc = sweep > 180 ? 1 : 0;

  const p1 = polarToCartesian(cx, cy, outerR, safeEnd);
  const p2 = polarToCartesian(cx, cy, outerR, startAngle);

  if (innerR <= 0.5) {
    return [
      `M ${cx} ${cy}`,
      `L ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  }

  const p3 = polarToCartesian(cx, cy, innerR, startAngle);
  const p4 = polarToCartesian(cx, cy, innerR, safeEnd);

  return [
    `M ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `L ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

interface ComputedSlice {
  datum: PieDatum;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  fraction: number;
}

export function InteractivePieChart({
  mode,
  ariaLabel,
  data,
  centerTop,
  centerLabel,
  centerSub,
  defaultVariant = "donut",
  spotlightActive = false,
  controls,
  footerNote,
}: InteractivePieChartProps) {
  const uid = useId();
  const [variant, setVariant] = useState<"donut" | "pie">(defaultVariant);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const isCard = mode === "card";
  const effectiveVariant = isCard ? "donut" : variant;

  const slices = useMemo<ComputedSlice[]>(() => {
    const total = data.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;
    let cursor = 0;
    return data.map((datum) => {
      const fraction = Math.max(0, datum.value) / total;
      const sweep = fraction * 360;
      const startAngle = cursor;
      const endAngle = cursor + sweep;
      cursor = endAngle;
      return {
        datum,
        startAngle,
        endAngle,
        midAngle: startAngle + sweep / 2,
        fraction,
      };
    });
  }, [data]);

  // Clear pinned slice if filtered out
  const validPinned = pinnedId && data.some((d) => d.id === pinnedId) ? pinnedId : null;
  const activeId = hoveredId ?? validPinned;
  const activeSlice = slices.find((s) => s.datum.id === activeId) ?? null;

  const size = isCard ? 200 : 284;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = isCard ? 80 : 112;
  const innerR = effectiveVariant === "donut" ? (isCard ? 50 : 68) : 0;

  const togglePin = (id: string) => {
    if (isCard) return;
    setPinnedId((cur) => (cur === id ? null : id));
  };

  /* ── Compact Card Mode (Gallery Grid) ─────────────────────────────── */
  if (isCard) {
    const topLegend = data.slice(0, 4);
    const remaining = data.length - topLegend.length;

    return (
      <div
        className="relative flex aspect-[16/10] w-full items-center justify-between gap-3 overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-4 py-3"
        onMouseLeave={() => setHoveredId(null)}
      >
        {/* Interactive Mini Donut */}
        <div className="relative flex flex-none items-center justify-center">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="h-[138px] w-[138px] overflow-visible sm:h-[146px] sm:w-[146px]"
            role="img"
            aria-label={ariaLabel}
          >
            {slices.map((s) => {
              const isActive = activeId === s.datum.id;
              const isDimmed =
                (activeId !== null && !isActive) ||
                (spotlightActive && !s.datum.highlight && activeId === null);
              const popDist = isActive ? 5.5 : spotlightActive && s.datum.highlight ? 3.5 : 0;
              const rad = ((s.midAngle - 90) * Math.PI) / 180;
              const dx = Math.cos(rad) * popDist;
              const dy = Math.sin(rad) * popDist;
              const pathD = describeArcSlice(cx, cy, outerR, innerR, s.startAngle, s.endAngle);

              return (
                <motion.path
                  key={s.datum.id}
                  d={pathD}
                  fill={s.datum.color}
                  stroke="var(--cb-surface)"
                  strokeWidth={slices.length > 8 ? 1.2 : 2.2}
                  animate={{ x: dx, y: dy, opacity: isDimmed ? 0.34 : 1 }}
                  transition={{ duration: 0.28, ease: EXPO }}
                  className="cursor-pointer outline-none"
                  onMouseEnter={() => setHoveredId(s.datum.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredId((cur) => (cur === s.datum.id ? null : s.datum.id));
                  }}
                />
              );
            })}
          </svg>

          {/* Center live readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <span className="font-display text-[17px] font-bold leading-none tracking-[-0.02em] text-[var(--cb-text)]">
              {activeSlice ? activeSlice.datum.pctLabel : centerTop}
            </span>
            <span className="cb-faint mt-1 max-w-[82px] truncate text-[10px] font-semibold leading-tight">
              {activeSlice ? activeSlice.datum.label : centerLabel}
            </span>
          </div>
        </div>

        {/* Interactive Right Mini-Legend */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {topLegend.map((item) => {
            const on = activeId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] transition-colors",
                  on ? "bg-[var(--cb-well)] font-semibold" : "opacity-90",
                )}
              >
                <span
                  className="h-2.5 w-2.5 flex-none rounded-full"
                  style={{ background: item.color }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <span className="font-mono text-[10.5px] font-bold">{item.pctLabel}</span>
              </div>
            );
          })}
          {remaining > 0 && (
            <span className="cb-faint px-2 text-[10.5px] font-medium">
              +{remaining} more slices · hover to inspect
            </span>
          )}
        </div>
      </div>
    );
  }

  /* ── Full Interactive Stage Mode (Story & Lightbox) ───────────────── */
  const badgeClasses = (tone?: PieDatum["badgeTone"]) => {
    if (tone === "danger") return "bg-[var(--cb-down-soft)] text-[var(--cb-down)]";
    if (tone === "warn") return "bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]";
    if (tone === "good") return "bg-[var(--cb-up-soft)] text-[var(--cb-up)]";
    return "cb-well cb-muted";
  };

  return (
    <div className="flex w-full flex-col gap-4 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      {/* Top Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-2">{controls}</div>
        <Segmented<"donut" | "pie">
          small
          label="Chart shape"
          value={variant}
          onChange={setVariant}
          items={[
            { id: "donut", label: "Donut" },
            { id: "pie", label: "Pie" },
          ]}
        />
      </div>

      {/* Main Two-Column Interactive Area: SVG Chart + Interactive Legend Table */}
      <div className="grid items-center gap-5 md:grid-cols-[minmax(250px,1fr)_minmax(240px,1.15fr)]">
        {/* Left: Interactive SVG Donut / Pie */}
        <div
          className="relative flex flex-col items-center justify-center py-2"
          onMouseLeave={() => setHoveredId(null)}
        >
          <div className="relative">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="h-[250px] w-[250px] overflow-visible sm:h-[284px] sm:w-[284px]"
              role="img"
              aria-label={ariaLabel}
              aria-describedby={`${uid}-live`}
            >
              {slices.map((s) => {
                const isActive = activeId === s.datum.id;
                const isPinned = validPinned === s.datum.id;
                const isSpotlighted = spotlightActive && Boolean(s.datum.highlight);
                const isDimmed =
                  (activeId !== null && !isActive) ||
                  (spotlightActive && !s.datum.highlight && activeId === null);

                const popDist = isActive ? 10 : isSpotlighted ? 7 : 0;
                const rad = ((s.midAngle - 90) * Math.PI) / 180;
                const dx = Math.cos(rad) * popDist;
                const dy = Math.sin(rad) * popDist;
                const pathD = describeArcSlice(cx, cy, outerR, innerR, s.startAngle, s.endAngle);

                // Outer label on large slices in Pie mode
                const showInlinePct = effectiveVariant === "pie" && s.fraction >= 0.085;
                const labelPos = polarToCartesian(cx, cy, outerR * 0.64, s.midAngle);

                return (
                  <g key={s.datum.id}>
                    <motion.path
                      d={pathD}
                      fill={s.datum.color}
                      stroke="var(--cb-surface)"
                      strokeWidth={slices.length > 10 ? 1.5 : 2.5}
                      animate={{
                        x: dx,
                        y: dy,
                        opacity: isDimmed ? 0.28 : 1,
                        scale: isActive ? 1.02 : 1,
                      }}
                      transition={{ duration: 0.32, ease: EXPO }}
                      style={{
                        transformOrigin: `${cx}px ${cy}px`,
                        filter: isPinned
                          ? "drop-shadow(0 8px 18px rgba(0,0,0,0.28))"
                          : isActive
                            ? "drop-shadow(0 6px 14px rgba(0,0,0,0.22))"
                            : undefined,
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isPinned}
                      aria-label={`${s.datum.label}: ${s.datum.pctLabel}${s.datum.subValue ? ` (${s.datum.subValue})` : ""}`}
                      className="cursor-pointer outline-none focus-visible:stroke-[var(--cb-text)] focus-visible:stroke-[3px]"
                      onMouseEnter={() => setHoveredId(s.datum.id)}
                      onFocus={() => setHoveredId(s.datum.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => togglePin(s.datum.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          togglePin(s.datum.id);
                        }
                      }}
                    />
                    {showInlinePct && (
                      <motion.text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        animate={{ x: dx, y: dy, opacity: isDimmed ? 0.3 : 1 }}
                        transition={{ duration: 0.32, ease: EXPO }}
                        className="pointer-events-none select-none fill-white text-[11px] font-bold"
                        style={{ textShadow: "0 1px 3px rgba(0,0,0,0.45)" }}
                      >
                        {s.datum.pctLabel}
                      </motion.text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Donut Center Live Readout */}
            {effectiveVariant === "donut" && (
              <div
                id={`${uid}-live`}
                aria-live="polite"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center"
              >
                <span className="font-display text-[26px] font-bold leading-none tracking-[-0.03em] text-[var(--cb-text)]">
                  {activeSlice ? activeSlice.datum.pctLabel : centerTop}
                </span>
                <span className="cb-muted mt-1.5 max-w-[126px] truncate text-xs font-semibold">
                  {activeSlice ? activeSlice.datum.label : centerLabel}
                </span>
                <span className="cb-faint mt-0.5 text-[11px]">
                  {activeSlice
                    ? activeSlice.datum.subValue ?? (validPinned ? "Pinned · click to unpin" : "Click to pin")
                    : centerSub ?? "Hover or click a slice"}
                </span>
              </div>
            )}
          </div>

          {/* Active Slice Floating Detail Pill (always visible in Pie mode or when hovering/pinning) */}
          <div className="mt-3 min-h-[54px] w-full max-w-[340px]">
            {activeSlice ? (
              <motion.div
                key={activeSlice.datum.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EXPO }}
                className="flex items-start gap-2.5 rounded-2xl border border-[var(--cb-line-2)] bg-[var(--cb-glass-2)] px-3.5 py-2.5 text-xs"
              >
                <span
                  className="mt-1 h-2.5 w-2.5 flex-none rounded-full"
                  style={{ background: activeSlice.datum.color }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <b className="font-display text-sm">{activeSlice.datum.label}</b>
                    <span className="font-mono font-bold text-[var(--accent)]">
                      {activeSlice.datum.pctLabel}
                    </span>
                    {activeSlice.datum.subValue && (
                      <span className="cb-faint font-mono text-[11px]">
                        · {activeSlice.datum.subValue}
                      </span>
                    )}
                    {activeSlice.datum.badge && (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold",
                          badgeClasses(activeSlice.datum.badgeTone),
                        )}
                      >
                        {activeSlice.datum.badge}
                      </span>
                    )}
                  </div>
                  {activeSlice.datum.detail && (
                    <p className="cb-muted mt-0.5 leading-snug">{activeSlice.datum.detail}</p>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="cb-faint flex h-[54px] items-center justify-center rounded-2xl border border-dashed border-[var(--cb-line-2)] px-3 text-center text-xs">
                Hover any slice or row to inspect exact figures · click to pin
              </div>
            )}
          </div>
        </div>

        {/* Right: Interactive Click-to-Pin Breakdown Legend */}
        <div className="cb-scroll max-h-[340px] overflow-y-auto pr-1">
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {slices.map((s) => {
              const isActive = activeId === s.datum.id;
              const isPinned = validPinned === s.datum.id;
              const isDimmed =
                (activeId !== null && !isActive) ||
                (spotlightActive && !s.datum.highlight && activeId === null);

              return (
                <li key={s.datum.id}>
                  <button
                    type="button"
                    aria-pressed={isPinned}
                    onMouseEnter={() => setHoveredId(s.datum.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => togglePin(s.datum.id)}
                    className={cn(
                      "flex w-full flex-col gap-1 rounded-xl border px-3 py-2 text-left text-xs transition-all",
                      isPinned
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : isActive
                          ? "border-[var(--cb-line-2)] bg-[var(--cb-well)]"
                          : "border-transparent hover:bg-[var(--cb-well)]",
                      isDimmed && "opacity-45",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 flex-none rounded-full"
                          style={{ background: s.datum.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate font-semibold">{s.datum.label}</span>
                      </span>
                      <span className="flex-none font-mono font-bold">{s.datum.pctLabel}</span>
                    </div>
                    {(s.datum.badge || s.datum.subValue) && (
                      <div className="flex flex-wrap items-center gap-1.5 pl-4">
                        {s.datum.badge && (
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                              badgeClasses(s.datum.badgeTone),
                            )}
                          >
                            {s.datum.badge}
                          </span>
                        )}
                        {s.datum.subValue && (
                          <span className="cb-faint font-mono text-[10.5px]">{s.datum.subValue}</span>
                        )}
                      </div>
                    )}
                    {/* Proportional micro-bar */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(2, s.fraction * 100)}%`,
                          background: s.datum.color,
                        }}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {footerNote && (
        <div className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px]">{footerNote}</div>
      )}
    </div>
  );
}
