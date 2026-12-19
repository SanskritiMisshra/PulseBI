import { useId, useMemo, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ArrowLeft, ChevronRight, ZoomIn } from "lucide-react";
import { SALES_CATEGORY_MIX, SALES_SUNBURST_NODES, type SalesSunburstNode } from "@/data/numbers";
import { Segmented } from "@/components/ui/corbel-primitives";
import { EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

type CategoryName = SalesSunburstNode["category"];
type SizeMetric = "sales" | "orders";

const CATEGORY_ORDER: CategoryName[] = ["Technology", "Furniture", "Office Supplies"];

const CATEGORY_PALETTE: Record<
  CategoryName,
  { inner: string; outerShades: string[]; softBg: string; text: string }
> = {
  Technology: {
    inner: "#5b6cf9",
    outerShades: ["#7a88fb", "#8f9bfc", "#a4aefb", "#6c7bf5"],
    softBg: "rgba(91,108,249,0.14)",
    text: "#7a88fb",
  },
  Furniture: {
    inner: "#0ea882",
    outerShades: ["#2cc49d", "#45d1ad", "#61dcbb", "#1eb58e"],
    softBg: "rgba(14,168,130,0.14)",
    text: "#2cc49d",
  },
  "Office Supplies": {
    inner: "#e95b40",
    outerShades: [
      "#f17a62",
      "#f38b75",
      "#f59b88",
      "#ee6d54",
      "#e56046",
      "#f7aa9a",
      "#f08069",
      "#f59884",
      "#f8b4a6",
    ],
    softBg: "rgba(233,91,64,0.14)",
    text: "#f17a62",
  },
};

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = Math.min(359.98, Math.max(0.25, endAngle - startAngle));
  const safeEnd = startAngle + sweep;
  const largeArc = sweep > 180 ? 1 : 0;

  const p1 = polar(cx, cy, outerR, safeEnd);
  const p2 = polar(cx, cy, outerR, startAngle);
  const p3 = polar(cx, cy, innerR, startAngle);
  const p4 = polar(cx, cy, innerR, safeEnd);

  return [
    `M ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `L ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function fmtSalesK(k: number): string {
  if (k >= 1000) return `≈ $${(k / 1000).toFixed(2)}M`;
  return `≈ $${k >= 10 ? Math.round(k) : k.toFixed(1)}k`;
}

function fmtProfitK(k: number): string {
  const sign = k < 0 ? "−" : "+";
  const abs = Math.abs(k);
  return `≈ ${sign}$${abs >= 10 ? abs.toFixed(1) : abs.toFixed(1)}k`;
}

interface InnerArc {
  id: CategoryName;
  category: CategoryName;
  value: number;
  salesK: number;
  profitK: number;
  orderLines: number;
  orderSharePct: number;
  shareOfCurrent: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  color: string;
}

interface OuterArc {
  id: string;
  node: SalesSunburstNode;
  value: number;
  shareOfCurrent: number;
  shareOfParent: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  color: string;
}

export function SalesSunburstChart({ mode }: { mode: "card" | "stage" }) {
  const uid = useId();
  const isCard = mode === "card";

  const [metric, setMetric] = useState<SizeMetric>("sales");
  const [zoomCategory, setZoomCategory] = useState<CategoryName | null>(null);
  const [spotlightLoss, setSpotlightLoss] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);

  const effectiveMetric: SizeMetric = isCard ? "sales" : metric;
  const effectiveZoom: CategoryName | null = isCard ? null : zoomCategory;

  const { innerArcs, outerArcs, grandTotalSalesK, grandTotalProfitK, currentTotalValue } = useMemo(() => {
    const orderCountMap = new Map<string, { count: number; share: number }>();
    for (const c of SALES_CATEGORY_MIX) {
      orderCountMap.set(c.category, { count: c.count, share: c.share });
    }

    const activeCategories = effectiveZoom ? [effectiveZoom] : CATEGORY_ORDER;

    // Group & sort sub-categories descending by the active metric inside each category
    const grouped = activeCategories.map((cat) => {
      const children = SALES_SUNBURST_NODES.filter((n) => n.category === cat)
        .slice()
        .sort((a, b) =>
          effectiveMetric === "sales"
            ? b.approxSalesK - a.approxSalesK
            : b.orderSharePct - a.orderSharePct,
        );
      const salesK = children.reduce((s, n) => s + n.approxSalesK, 0);
      const profitK = children.reduce((s, n) => s + n.approxProfitK, 0);
      const orderInfo = orderCountMap.get(cat) ?? { count: 0, share: 0 };
      const value =
        effectiveMetric === "sales"
          ? salesK
          : children.reduce((s, n) => s + n.orderSharePct, 0);
      return { cat, children, salesK, profitK, orderInfo, value };
    });

    const totalVal = grouped.reduce((s, g) => s + g.value, 0) || 1;
    const allSalesK = SALES_SUNBURST_NODES.reduce((s, n) => s + n.approxSalesK, 0);
    const allProfitK = SALES_SUNBURST_NODES.reduce((s, n) => s + n.approxProfitK, 0);

    const inner: InnerArc[] = [];
    const outer: OuterArc[] = [];

    let cursor = 0;
    for (const g of grouped) {
      const catSweep = (g.value / totalVal) * 360;
      const catStart = cursor;
      const catEnd = cursor + catSweep;
      const pal = CATEGORY_PALETTE[g.cat];

      inner.push({
        id: g.cat,
        category: g.cat,
        value: g.value,
        salesK: g.salesK,
        profitK: g.profitK,
        orderLines: g.orderInfo.count,
        orderSharePct: g.orderInfo.share,
        shareOfCurrent: g.value / totalVal,
        startAngle: catStart,
        endAngle: catEnd,
        midAngle: catStart + catSweep / 2,
        color: pal.inner,
      });

      let subCursor = catStart;
      g.children.forEach((node, idx) => {
        const nodeVal = effectiveMetric === "sales" ? node.approxSalesK : node.orderSharePct;
        const subSweep = (nodeVal / totalVal) * 360;
        const subStart = subCursor;
        const subEnd = subCursor + subSweep;
        subCursor = subEnd;

        outer.push({
          id: `sub:${node.subCategory}`,
          node,
          value: nodeVal,
          shareOfCurrent: nodeVal / totalVal,
          shareOfParent: nodeVal / (g.value || 1),
          startAngle: subStart,
          endAngle: subEnd,
          midAngle: subStart + subSweep / 2,
          color:
            spotlightLoss && node.lossMaker
              ? "#e15249"
              : (pal.outerShades[idx % pal.outerShades.length] ?? pal.inner),
        });
      });

      cursor = catEnd;
    }

    return {
      innerArcs: inner,
      outerArcs: outer,
      grandTotalSalesK: allSalesK,
      grandTotalProfitK: allProfitK,
      currentTotalValue: totalVal,
    };
  }, [effectiveMetric, effectiveZoom, spotlightLoss]);

  // Resolve active hover / pinned target (either "cat:Technology" or "sub:Phones")
  const activeKey = hoveredKey ?? pinnedKey;
  const activeInner = activeKey?.startsWith("cat:")
    ? innerArcs.find((a) => `cat:${a.category}` === activeKey) ?? null
    : null;
  const activeOuter = activeKey?.startsWith("sub:")
    ? outerArcs.find((a) => a.id === activeKey) ?? null
    : null;

  const zoomedInner = effectiveZoom ? innerArcs[0] ?? null : null;

  const handleCategoryClick = (cat: CategoryName) => {
    if (isCard) return;
    setPinnedKey(null);
    setHoveredKey(null);
    setZoomCategory((cur) => (cur === cat ? null : cat));
  };

  const handleSubClick = (subId: string) => {
    if (isCard) {
      setHoveredKey((cur) => (cur === subId ? null : subId));
      return;
    }
    setPinnedKey((cur) => (cur === subId ? null : subId));
  };

  /* ── Compact Card Mode (Gallery Grid) ─────────────────────────────── */
  if (isCard) {
    const size = 200;
    const cx = size / 2;
    const cy = size / 2;

    return (
      <div
        className="relative flex aspect-[16/10] w-full items-center justify-between gap-3 overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-4 py-3"
        onMouseLeave={() => setHoveredKey(null)}
      >
        <div className="relative flex flex-none items-center justify-center">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="h-[146px] w-[146px] overflow-visible sm:h-[152px] sm:w-[152px]"
            role="img"
            aria-label="Interactive two-ring sunburst of Sales by Category and Sub-Category"
          >
            {/* Inner ring (Categories) */}
            {innerArcs.map((a) => {
              const key = `cat:${a.category}`;
              const isAct = activeKey === key || activeOuter?.node.category === a.category;
              const isDim = activeKey !== null && !isAct;
              return (
                <motion.path
                  key={key}
                  d={arcPath(cx, cy, 56, 32, a.startAngle, a.endAngle)}
                  fill={a.color}
                  stroke="var(--cb-surface)"
                  strokeWidth={1.6}
                  animate={{ opacity: isDim ? 0.35 : 1 }}
                  transition={{ duration: 0.22, ease: EXPO }}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredKey(key)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredKey((cur) => (cur === key ? null : key));
                  }}
                />
              );
            })}

            {/* Outer ring (17 Sub-Categories) */}
            {outerArcs.map((o) => {
              const isAct = activeKey === o.id || activeInner?.category === o.node.category;
              const isDim = activeKey !== null && !isAct;
              const pop = activeKey === o.id ? 4.5 : 0;
              const rad = ((o.midAngle - 90) * Math.PI) / 180;
              return (
                <motion.path
                  key={o.id}
                  d={arcPath(cx, cy, 86, 58, o.startAngle, o.endAngle)}
                  fill={o.color}
                  stroke="var(--cb-surface)"
                  strokeWidth={1.1}
                  animate={{
                    x: Math.cos(rad) * pop,
                    y: Math.sin(rad) * pop,
                    opacity: isDim ? 0.3 : 1,
                  }}
                  transition={{ duration: 0.22, ease: EXPO }}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredKey(o.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubClick(o.id);
                  }}
                />
              );
            })}
          </svg>

          {/* Center live readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <span className="font-display text-[13px] font-bold leading-none text-[var(--cb-text)]">
              {activeOuter
                ? fmtSalesK(activeOuter.node.approxSalesK)
                : activeInner
                  ? `≈ ${(activeInner.shareOfCurrent * 100).toFixed(1)}%`
                  : "≈ $2.3M"}
            </span>
            <span className="cb-faint mt-1 max-w-[60px] truncate text-[9.5px] font-semibold">
              {activeOuter
                ? activeOuter.node.subCategory
                : activeInner
                  ? activeInner.category
                  : "17 lines"}
            </span>
          </div>
        </div>

        {/* Right Compact Category Legend */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {innerArcs.map((cat) => {
            const key = `cat:${cat.category}`;
            const on = activeKey === key || activeOuter?.node.category === cat.category;
            return (
              <div
                key={cat.category}
                onMouseEnter={() => setHoveredKey(key)}
                className={cn(
                  "flex flex-col gap-0.5 rounded-lg px-2 py-1 text-[11px] transition-colors",
                  on ? "bg-[var(--cb-well)]" : "opacity-90",
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 flex-none rounded-full"
                      style={{ background: cat.color }}
                    />
                    <span className="truncate font-semibold">{cat.category}</span>
                  </span>
                  <span className="flex-none font-mono text-[10.5px] font-bold">
                    ≈ {(cat.shareOfCurrent * 100).toFixed(1)}%
                  </span>
                </div>
                <span className="cb-faint truncate pl-4 font-mono text-[9.5px]">
                  {fmtSalesK(cat.salesK)} · {cat.orderSharePct}% orders
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── Full Interactive Stage Mode (Story & Lightbox) ───────────────── */
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const hubR = 52;
  const innerR1 = 55;
  const innerR2 = 103;
  const outerR1 = 106;
  const outerR2 = 156;

  const lossCount = SALES_SUNBURST_NODES.filter(
    (n) => n.lossMaker && (!effectiveZoom || n.category === effectiveZoom),
  ).length;

  return (
    <div className="flex w-full flex-col gap-4 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      {/* Top Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--cb-line)] pb-3">
        {/* Breadcrumb + Zoom indicator */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setZoomCategory(null);
              setPinnedKey(null);
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors",
              effectiveZoom
                ? "cb-well cb-muted hover:text-[var(--cb-text)]"
                : "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]",
            )}
          >
            {effectiveZoom && <ArrowLeft size={12} />}
            All Categories
          </button>
          {effectiveZoom && (
            <>
              <ChevronRight size={13} className="cb-faint" aria-hidden="true" />
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-white"
                style={{ background: CATEGORY_PALETTE[effectiveZoom].inner }}
              >
                {effectiveZoom}
              </span>
            </>
          )}
          {!effectiveZoom && (
            <span className="cb-faint ml-1 hidden items-center gap-1 text-[11px] font-medium xl:inline-flex">
              <ZoomIn size={12} />
              Click an inner ring slice to zoom in
            </span>
          )}
        </div>

        {/* Metric Switcher + Loss-Maker Spotlight */}
        <div className="flex flex-wrap items-center gap-2">
          <Segmented<SizeMetric>
            small
            label="Sunburst ring metric"
            value={metric}
            onChange={(m) => {
              setMetric(m);
              setPinnedKey(null);
            }}
            items={[
              { id: "sales", label: "Sales (≈ $)" },
              { id: "orders", label: "Order Lines (Exact)" },
            ]}
          />
          <button
            type="button"
            aria-pressed={spotlightLoss}
            onClick={() => setSpotlightLoss((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              spotlightLoss && "border-[var(--cb-down)] bg-[var(--cb-down-soft)] text-[var(--cb-down)]",
            )}
          >
            <AlertTriangle size={12} />
            Loss-makers ({lossCount})
          </button>
        </div>
      </div>

      {/* Main Two-Column Area: 2-Ring SVG Sunburst + Interactive Hierarchy Explorer */}
      <div className="grid items-center gap-5 md:grid-cols-[minmax(280px,1.05fr)_minmax(250px,1fr)]">
        {/* Left: Interactive 2-Ring Sunburst SVG */}
        <div
          className="relative flex flex-col items-center justify-center py-1"
          onMouseLeave={() => setHoveredKey(null)}
        >
          <div className="relative">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="h-[290px] w-[290px] overflow-visible sm:h-[336px] sm:w-[336px]"
              role="img"
              aria-label="Interactive two-ring sunburst chart showing US Superstore Categories and Sub-Categories"
              aria-describedby={`${uid}-readout`}
            >
              {/* Inner Ring: Categories */}
              {innerArcs.map((a) => {
                const key = `cat:${a.category}`;
                const isDirect = activeKey === key;
                const isAncestor = activeOuter?.node.category === a.category;
                const isDim =
                  (activeKey !== null && !isDirect && !isAncestor) ||
                  (spotlightLoss &&
                    activeKey === null &&
                    !outerArcs.some((o) => o.node.category === a.category && o.node.lossMaker));
                const sweep = a.endAngle - a.startAngle;
                const labelPos = polar(cx, cy, (innerR1 + innerR2) / 2, a.midAngle);

                return (
                  <g key={key}>
                    <motion.path
                      d={arcPath(cx, cy, innerR2, innerR1, a.startAngle, a.endAngle)}
                      fill={a.color}
                      stroke="var(--cb-surface)"
                      strokeWidth={2.5}
                      animate={{ opacity: isDim ? 0.3 : 1 }}
                      transition={{ duration: 0.28, ease: EXPO }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${a.category}: ${effectiveMetric === "sales" ? fmtSalesK(a.salesK) : `${a.orderLines.toLocaleString()} order lines`}. Click to ${effectiveZoom ? "zoom out" : "zoom in"}`}
                      className="cursor-pointer outline-none focus-visible:stroke-[var(--cb-text)] focus-visible:stroke-[3px]"
                      onMouseEnter={() => setHoveredKey(key)}
                      onFocus={() => setHoveredKey(key)}
                      onBlur={() => setHoveredKey(null)}
                      onClick={() => handleCategoryClick(a.category)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleCategoryClick(a.category);
                        }
                      }}
                    />
                    {sweep >= 52 && !effectiveZoom && (
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="pointer-events-none select-none fill-white text-[9.5px] font-bold"
                        style={{ textShadow: "0 1px 3px rgba(0,0,0,0.45)" }}
                      >
                        {a.category === "Office Supplies" ? "Office" : a.category === "Technology" ? "Tech" : a.category}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Outer Ring: Sub-Categories */}
              {outerArcs.map((o) => {
                const isAct = activeKey === o.id;
                const isChildOfHovered = activeInner?.category === o.node.category;
                const isPinned = pinnedKey === o.id;
                const isSpotlighted = spotlightLoss && o.node.lossMaker;
                const isDim =
                  (activeKey !== null && !isAct && !isChildOfHovered) ||
                  (spotlightLoss && !o.node.lossMaker && activeKey === null);

                const pop = isAct ? 9 : isSpotlighted ? 6 : 0;
                const rad = ((o.midAngle - 90) * Math.PI) / 180;
                const dx = Math.cos(rad) * pop;
                const dy = Math.sin(rad) * pop;

                const sweep = o.endAngle - o.startAngle;
                const labelPos = polar(cx, cy, (outerR1 + outerR2) / 2, o.midAngle);

                return (
                  <g key={o.id}>
                    <motion.path
                      d={arcPath(cx, cy, outerR2, outerR1, o.startAngle, o.endAngle)}
                      fill={o.color}
                      stroke="var(--cb-surface)"
                      strokeWidth={1.8}
                      animate={{ x: dx, y: dy, opacity: isDim ? 0.25 : 1 }}
                      transition={{ duration: 0.3, ease: EXPO }}
                      style={{
                        filter: isPinned || isAct ? "drop-shadow(0 6px 14px rgba(0,0,0,0.26))" : undefined,
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isPinned}
                      aria-label={`${o.node.subCategory} (${o.node.category}): ${fmtSalesK(o.node.approxSalesK)}, ${o.node.orderSharePct}% of order lines`}
                      className="cursor-pointer outline-none focus-visible:stroke-[var(--cb-text)] focus-visible:stroke-[3px]"
                      onMouseEnter={() => setHoveredKey(o.id)}
                      onFocus={() => setHoveredKey(o.id)}
                      onBlur={() => setHoveredKey(null)}
                      onClick={() => handleSubClick(o.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSubClick(o.id);
                        }
                      }}
                    />
                    {sweep >= 22 && (
                      <motion.text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        animate={{ x: dx, y: dy, opacity: isDim ? 0.25 : 1 }}
                        transition={{ duration: 0.3, ease: EXPO }}
                        className="pointer-events-none select-none fill-white text-[9.5px] font-bold"
                        style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}
                      >
                        {o.node.subCategory.length > 10 && sweep < 34
                          ? `${o.node.subCategory.slice(0, 8)}…`
                          : o.node.subCategory}
                      </motion.text>
                    )}
                  </g>
                );
              })}

              {/* Clickable Center Hub (zooms back out when inside a Category) */}
              <circle
                cx={cx}
                cy={cy}
                r={hubR}
                fill="var(--cb-surface)"
                className={effectiveZoom ? "cursor-pointer" : undefined}
                onClick={() => {
                  if (effectiveZoom) {
                    setZoomCategory(null);
                    setPinnedKey(null);
                  }
                }}
              />
            </svg>

            {/* Center Live Readout Overlay */}
            <button
              type="button"
              id={`${uid}-readout`}
              aria-live="polite"
              disabled={!effectiveZoom}
              onClick={() => {
                setZoomCategory(null);
                setPinnedKey(null);
              }}
              className={cn(
                "absolute left-1/2 top-1/2 flex h-[106px] w-[106px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full px-2 text-center transition-colors",
                effectiveZoom
                  ? "cursor-pointer hover:bg-[var(--cb-well)]"
                  : "pointer-events-none",
              )}
            >
              <span className="font-display text-[17px] font-bold leading-none tracking-[-0.02em] text-[var(--cb-text)]">
                {activeOuter
                  ? effectiveMetric === "sales"
                    ? fmtSalesK(activeOuter.node.approxSalesK)
                    : `${activeOuter.node.orderSharePct}%`
                  : activeInner
                    ? effectiveMetric === "sales"
                      ? fmtSalesK(activeInner.salesK)
                      : `${activeInner.orderSharePct}%`
                    : zoomedInner
                      ? effectiveMetric === "sales"
                        ? fmtSalesK(zoomedInner.salesK)
                        : `${zoomedInner.orderSharePct}%`
                      : effectiveMetric === "sales"
                        ? fmtSalesK(grandTotalSalesK)
                        : "9,994"}
              </span>
              <span className="cb-muted mt-1 max-w-[92px] truncate text-[10.5px] font-semibold">
                {activeOuter
                  ? activeOuter.node.subCategory
                  : activeInner
                    ? activeInner.category
                    : zoomedInner
                      ? zoomedInner.category
                      : effectiveMetric === "sales"
                        ? "Total Sales"
                        : "Order Lines"}
              </span>
              <span className="cb-faint mt-0.5 text-[9.5px] font-medium">
                {activeOuter
                  ? `${(activeOuter.shareOfCurrent * 100).toFixed(1)}% of view`
                  : activeInner
                    ? `${(activeInner.shareOfCurrent * 100).toFixed(1)}% share`
                    : effectiveZoom
                      ? "← Click to reset"
                      : fmtProfitK(grandTotalProfitK)}
              </span>
            </button>
          </div>

          {/* Active Node Inspection Pill */}
          <div className="mt-2.5 min-h-[60px] w-full max-w-[370px]">
            {activeOuter ? (
              <motion.div
                key={activeOuter.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EXPO }}
                className="flex flex-col gap-1 rounded-2xl border border-[var(--cb-line-2)] bg-[var(--cb-glass-2)] px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: activeOuter.color }}
                  />
                  <span className="cb-faint text-[11px]">{activeOuter.node.category} ›</span>
                  <b className="font-display text-sm">{activeOuter.node.subCategory}</b>
                  {activeOuter.node.lossMaker && (
                    <span className="rounded-full bg-[var(--cb-down-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--cb-down)]">
                      Loss-maker
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px]">
                  <span>
                    Sales: <b>{fmtSalesK(activeOuter.node.approxSalesK)}</b>
                  </span>
                  <span
                    className={
                      activeOuter.node.lossMaker
                        ? "font-bold text-[var(--cb-down)]"
                        : "text-[var(--cb-up)]"
                    }
                  >
                    Profit: {fmtProfitK(activeOuter.node.approxProfitK)}
                  </span>
                  <span className="cb-faint">Orders: {activeOuter.node.orderSharePct}%</span>
                </div>
                <p className="cb-muted text-[11.5px] leading-snug">{activeOuter.node.note}</p>
              </motion.div>
            ) : activeInner ? (
              <motion.div
                key={activeInner.category}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EXPO }}
                className="flex flex-col gap-1 rounded-2xl border border-[var(--cb-line-2)] bg-[var(--cb-glass-2)] px-3.5 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: activeInner.color }}
                  />
                  <b className="font-display text-sm">{activeInner.category}</b>
                  <span className="cb-faint text-[11px]">
                    Click slice to {effectiveZoom ? "zoom out" : "zoom into sub-categories"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px]">
                  <span>
                    Sales: <b>{fmtSalesK(activeInner.salesK)}</b> (≈{" "}
                    {((activeInner.salesK / grandTotalSalesK) * 100).toFixed(1)}%)
                  </span>
                  <span className="text-[var(--cb-up)]">
                    Profit: {fmtProfitK(activeInner.profitK)}
                  </span>
                  <span className="cb-faint">
                    Orders: {activeInner.orderLines.toLocaleString()} ({activeInner.orderSharePct}%)
                  </span>
                </div>
              </motion.div>
            ) : (
              <div className="cb-faint flex h-[60px] items-center justify-center rounded-2xl border border-dashed border-[var(--cb-line-2)] px-3 text-center text-xs">
                Hover any ring slice to compare Sales vs Order Share · Click an inner Category to zoom in
              </div>
            )}
          </div>
        </div>

        {/* Right: Interactive Category → Sub-Category Hierarchy Panel */}
        <div className="cb-scroll max-h-[370px] overflow-y-auto pr-1">
          <div className="grid gap-3">
            {innerArcs.map((cat) => {
              const catOuter = outerArcs.filter((o) => o.node.category === cat.category);
              const catKey = `cat:${cat.category}`;
              return (
                <div
                  key={cat.category}
                  className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] p-2.5"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredKey(catKey)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => handleCategoryClick(cat.category)}
                    className="mb-1.5 flex w-full items-center justify-between gap-2 rounded-xl px-2 py-1 text-left transition-colors hover:bg-[var(--cb-well)]"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 flex-none rounded-full"
                        style={{ background: cat.color }}
                      />
                      <b className="font-display truncate text-xs">{cat.category}</b>
                      <span className="cb-well cb-faint flex-none whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold">
                        {effectiveZoom ? "Reset" : "Zoom"}
                      </span>
                    </span>
                    <span className="flex-none whitespace-nowrap font-mono text-[11px] font-bold">
                      {effectiveMetric === "sales"
                        ? `${fmtSalesK(cat.salesK)} · ${((cat.salesK / currentTotalValue) * 100).toFixed(0)}%`
                        : `${cat.orderSharePct}%`}
                    </span>
                  </button>

                  <ul className="m-0 grid list-none gap-1 p-0">
                    {catOuter.map((o) => {
                      const isAct = activeKey === o.id;
                      const isPinned = pinnedKey === o.id;
                      const isDim =
                        (activeKey !== null && !isAct && activeInner?.category !== cat.category) ||
                        (spotlightLoss && !o.node.lossMaker && activeKey === null);

                      return (
                        <li key={o.id}>
                          <button
                            type="button"
                            aria-pressed={isPinned}
                            onMouseEnter={() => setHoveredKey(o.id)}
                            onMouseLeave={() => setHoveredKey(null)}
                            onClick={() => handleSubClick(o.id)}
                            className={cn(
                              "flex w-full flex-col gap-1 rounded-xl border px-2.5 py-1.5 text-left text-xs transition-all",
                              isPinned
                                ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                                : isAct
                                  ? "border-[var(--cb-line-2)] bg-[var(--cb-well)]"
                                  : "border-transparent hover:bg-[var(--cb-well)]",
                              isDim && "opacity-40",
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex min-w-0 items-center gap-1.5">
                                <span
                                  className="h-2 w-2 flex-none rounded-full"
                                  style={{ background: o.color }}
                                />
                                <span className="truncate font-semibold">
                                  {o.node.subCategory}
                                </span>
                                {o.node.lossMaker && (
                                  <span className="rounded-full bg-[var(--cb-down-soft)] px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-[var(--cb-down)]">
                                    Loss
                                  </span>
                                )}
                              </span>
                              <span className="flex-none font-mono text-[11px] font-bold">
                                {effectiveMetric === "sales"
                                  ? fmtSalesK(o.node.approxSalesK)
                                  : `${o.node.orderSharePct} %`}
                              </span>
                            </div>
                            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${Math.max(3, o.shareOfParent * 100)}%`,
                                  background: o.color,
                                }}
                              />
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Honest Data Provenance Footer */}
      <div className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Sales &amp; Profit totals (<code className="font-mono">≈</code>) are read from chart #04 and cross-checked against exact dataset means (9,994 × $229.86 = $2.30M sales; 9,994 × $28.66 = $286.4k profit). Toggle <b>Order Lines (Exact)</b> to compare transaction volume (#01 &amp; #03) against dollar revenue (#02).
      </div>
    </div>
  );
}
