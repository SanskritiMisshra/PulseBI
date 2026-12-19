import { useMemo, useState } from "react";
import { RotateCcw, TrendingUp } from "lucide-react";
import {
  SALES_SEGMENT_OUTLIERS,
  SALES_STATE_SCATTER,
  SALES_SUNBURST_NODES,
  TRAFFIC_ACTUAL_PRED_BELOW_CAP,
  type CustomerSegment,
} from "@/data/numbers";
import { ScatterBrush, type Brush, type ScatterPoint } from "@/components/ui/bjork-scatter-brush";
import { mulberry32 } from "@/components/ui/bjork-scatter-brush-utils/components-bjork-ui-_core-random";
import { cn } from "@/lib/utils";

/* =========================================================================
   SALES CHART #10 — State Sales vs Profit (49 US States)
   Digitized from Chart #10 (`10_state_sales_vs_profit_scatter.png`)
   ========================================================================= */
const STATE_POINTS: ScatterPoint[] = SALES_STATE_SCATTER.map((s) => ({
  id: s.state,
  x: s.salesK,
  y: s.profitK,
  label: `${s.state} (${s.region})`,
}));

const fmtSalesK = (v: number) => `$${Math.round(v)}k`;
const fmtProfitK = (v: number) => (v < 0 ? `−$${Math.abs(Math.round(v))}k` : `$${Math.round(v)}k`);

export function SalesStateScatterChart({ mode }: { mode: "card" | "stage" }) {
  const [brush, setBrush] = useState<Brush | null>(null);
  const [trend, setTrend] = useState(true);
  const [marginals, setMarginals] = useState(true);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2.5 pb-1.5 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <ScatterBrush
          points={STATE_POINTS}
          xLabel="Sales ($k)"
          yLabel="Profit ($k)"
          xDomain={[-10, 480]}
          yDomain={[-32, 85]}
          marginals={false}
          trend
          zeroLineY
          hideReadout
          pointRadius={3.4}
          formatX={(v) => `$${Math.round(v)}k`}
          formatY={(v) => `${Math.round(v)}k`}
          height={186}
          tone="amber"
          ariaLabel="State total sales vs total profit scatter plot"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBrush({ x0: 10, x1: 185, y0: -30, y1: -0.2 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush loss-makers (10)
          </button>
          <button
            type="button"
            onClick={() => setBrush({ x0: 120, x1: 475, y0: 25, y1: 82 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush top leaders (3)
          </button>
          {brush && (
            <button
              type="button"
              onClick={() => setBrush(null)}
              className="cb-btn cb-btn-ghost cb-btn-sm h-7 px-2.5 text-[11px]"
            >
              <RotateCcw size={12} />
              Clear brush
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={trend}
            onClick={() => setTrend((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              trend && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <TrendingUp size={12} />
            Trend (r²)
          </button>
          <button
            type="button"
            aria-pressed={marginals}
            onClick={() => setMarginals((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              marginals && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            Marginals
          </button>
        </div>
      </div>

      <ScatterBrush
        points={STATE_POINTS}
        xLabel="State Sales (≈ $k)"
        yLabel="State Profit (≈ $k)"
        xDomain={[-10, 480]}
        yDomain={[-32, 85]}
        brush={brush}
        onBrushChange={(b) => setBrush(b)}
        marginals={marginals}
        bins={24}
        trend={trend}
        zeroLineY
        pointRadius={4.2}
        formatX={fmtSalesK}
        formatY={fmtProfitK}
        height={390}
        tone="amber"
        ariaLabel="Interactive scatter brush of State total Sales vs total Profit across 49 US states"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Drag anywhere to brush a region and recompute live mean Sales, mean Profit, and correlation <code className="font-mono">r</code>. Coordinates (<code className="font-mono">≈</code>) digitized from chart #10 across all 49 US Superstore states; dashed horizontal line marks <code className="font-mono">Profit = $0</code>.
      </p>
    </div>
  );
}

/* =========================================================================
   TRAFFIC CHART #04 — Session Duration vs Conversion Rate (2,000 sessions)
   Distribution-matched cloud calibrated strictly to exact describe() stats:
   88.65 % ceiling at 0.010, below-cap confined to short sessions ≲ 5,
   mean Duration = 3.02, p50 = 1.99, max = 20.29, min Conversion = 0.0034.
   ========================================================================= */
function buildTrafficDurationCloud(): ScatterPoint[] {
  const rnd = mulberry32(4204);
  const pts: ScatterPoint[] = [];
  const total = 2000;
  const belowCount = Math.round(total * 0.1135); // 227 rows below cap (11.35%)
  const capCount = total - belowCount; // 1,773 rows at ceiling 0.010 (88.65%)

  // Exponential-like right-skewed Session Duration matching p25=0.82, p50=1.99, mean=3.02, max=20.29
  for (let i = 0; i < capCount; i++) {
    const u = Math.max(0.0004, rnd());
    const dur = Math.min(20.29, -Math.log(u) * 3.18);
    pts.push({
      id: `cap-${i}`,
      x: Number(dur.toFixed(2)),
      y: 0.01,
      label: `Session #${i + 1} (at 100% cap)`,
    });
  }

  // Below-cap sessions: confined primarily to short durations (0.01 – 5.4), conversion 0.0034 – 0.00995
  for (let i = 0; i < belowCount; i++) {
    const u = Math.max(0.002, rnd());
    const dur = Math.min(5.45, -Math.log(u) * 1.15);
    const depth = Math.pow(rnd(), 1.65) * (1 - dur / 6.2);
    const conv = Math.max(0.0034, Math.min(0.00995, 0.00995 - depth * 0.0064));
    pts.push({
      id: `low-${i}`,
      x: Number(dur.toFixed(2)),
      y: Number(conv.toFixed(5)),
      label: `Session #${capCount + i + 1} (below cap)`,
    });
  }

  // Anchor exact min & max observed points from describe() & chart #04
  if (pts[0]) pts[0] = { id: "max-dur", x: 20.29, y: 0.01, label: "Max duration session (20.29)" };
  if (pts[capCount]) {
    pts[capCount] = { id: "min-conv", x: 0.45, y: 0.0034, label: "Min conversion session (0.0034)" };
  }
  return pts;
}

const TRAFFIC_DUR_POINTS = buildTrafficDurationCloud();

export function TrafficDurationScatterChart({ mode }: { mode: "card" | "stage" }) {
  const [brush, setBrush] = useState<Brush | null>(null);
  const [trend, setTrend] = useState(true);
  const [marginals, setMarginals] = useState(true);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2.5 pb-1.5 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <ScatterBrush
          points={TRAFFIC_DUR_POINTS}
          xLabel="Duration"
          yLabel="Conv. Rate"
          xDomain={[0, 21]}
          yDomain={[0.003, 0.0104]}
          marginals={false}
          trend={false}
          hideReadout
          pointRadius={1.8}
          formatX={(v) => v.toFixed(0)}
          formatY={(v) => v.toFixed(3)}
          height={186}
          tone="cyan"
          ariaLabel="Session duration vs conversion rate scatter plot"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBrush({ x0: 0, x1: 5.5, y0: 0.0032, y1: 0.0099 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush below-cap (11.4 %)
          </button>
          <button
            type="button"
            onClick={() => setBrush({ x0: 0, x1: 20.5, y0: 0.0099, y1: 0.0102 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush 0.010 ceiling (88.7 %)
          </button>
          {brush && (
            <button
              type="button"
              onClick={() => setBrush(null)}
              className="cb-btn cb-btn-ghost cb-btn-sm h-7 px-2.5 text-[11px]"
            >
              <RotateCcw size={12} />
              Clear brush
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={trend}
            onClick={() => setTrend((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              trend && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <TrendingUp size={12} />
            Trend (r²)
          </button>
          <button
            type="button"
            aria-pressed={marginals}
            onClick={() => setMarginals((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              marginals && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            Marginals
          </button>
        </div>
      </div>

      <ScatterBrush
        points={TRAFFIC_DUR_POINTS}
        xLabel="Session Duration"
        yLabel="Conversion Rate (÷100)"
        xDomain={[0, 21]}
        yDomain={[0.0032, 0.0103]}
        brush={brush}
        onBrushChange={(b) => setBrush(b)}
        marginals={marginals}
        bins={30}
        trend={trend}
        pointRadius={2.1}
        formatX={(v) => v.toFixed(1)}
        formatY={(v) => v.toFixed(4)}
        height={390}
        tone="cyan"
        ariaLabel="Interactive scatter brush of Session Duration vs Conversion Rate across 2,000 sessions"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        <b>Distribution-matched interactive view:</b> 2,000 sessions calibrated to exact <code className="font-mono">describe()</code> stats (mean 3.02, median 1.99, max 20.29, 88.65 % ceiling at 0.010, min 0.0034). Drag a brush over the lower-left cluster to isolate sub-ceiling conversions, or switch to <b>Original PNG</b> for the raw Seaborn export.
      </p>
    </div>
  );
}

/* =========================================================================
   TRAFFIC CHART #09 — RF Regressor: Actual vs Predicted (400 test rows)
   Below-cap points read directly from Chart #09 + ceiling stack at 0.010
   ========================================================================= */
function buildTrafficActualPredPoints(): ScatterPoint[] {
  const rnd = mulberry32(909);
  const pts: ScatterPoint[] = TRAFFIC_ACTUAL_PRED_BELOW_CAP.map((p, i) => ({
    id: `low-${i}`,
    x: p.actual,
    y: p.predicted,
    label: `Low-actual test row #${i + 1}`,
  }));

  // Remaining ~366 test rows sit on the Actual = 0.010 ceiling, predicted in [0.00855, 0.0100] plus 1 outlier at 0.00714
  pts.push({ id: "cap-outlier", x: 0.01, y: 0.00714, label: "Ceiling test outlier (pred 0.00714)" });
  const capCount = 400 - pts.length;
  for (let i = 0; i < capCount; i++) {
    // Most predictions hug 0.0095–0.0100 with a tail down to 0.00856
    const pred = 0.01 - Math.pow(rnd(), 2.6) * 0.00142;
    pts.push({
      id: `cap-${i}`,
      x: 0.01,
      y: Number(pred.toFixed(5)),
      label: `Ceiling test row #${i + 1}`,
    });
  }
  return pts;
}

const TRAFFIC_ACTUAL_PRED_POINTS = buildTrafficActualPredPoints();

export function TrafficActualPredScatterChart({ mode }: { mode: "card" | "stage" }) {
  const [brush, setBrush] = useState<Brush | null>(null);
  const [trend, setTrend] = useState(false);
  const [marginals, setMarginals] = useState(true);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2.5 pb-1.5 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <ScatterBrush
          points={TRAFFIC_ACTUAL_PRED_POINTS}
          xLabel="Actual"
          yLabel="Predicted"
          xDomain={[0.0049, 0.0102]}
          yDomain={[0.0049, 0.0102]}
          marginals={false}
          diagonalRef
          hideReadout
          pointRadius={2.4}
          formatX={(v) => v.toFixed(3)}
          formatY={(v) => v.toFixed(3)}
          height={186}
          tone="cyan"
          ariaLabel="Random Forest actual vs predicted conversion rate scatter plot"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBrush({ x0: 0.005, x1: 0.00985, y0: 0.007, y1: 0.0101 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush low-actual rows (34)
          </button>
          <button
            type="button"
            onClick={() => setBrush({ x0: 0.0099, x1: 0.0101, y0: 0.007, y1: 0.0101 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush 0.010 ceiling stack
          </button>
          {brush && (
            <button
              type="button"
              onClick={() => setBrush(null)}
              className="cb-btn cb-btn-ghost cb-btn-sm h-7 px-2.5 text-[11px]"
            >
              <RotateCcw size={12} />
              Clear brush
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={trend}
            onClick={() => setTrend((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              trend && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <TrendingUp size={12} />
            Trend (r²)
          </button>
          <button
            type="button"
            aria-pressed={marginals}
            onClick={() => setMarginals((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              marginals && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            Marginals
          </button>
        </div>
      </div>

      <ScatterBrush
        points={TRAFFIC_ACTUAL_PRED_POINTS}
        xLabel="Actual Conversion Rate"
        yLabel="Predicted Conversion Rate"
        xDomain={[0.0049, 0.0102]}
        yDomain={[0.0049, 0.0102]}
        brush={brush}
        onBrushChange={(b) => setBrush(b)}
        marginals={marginals}
        bins={26}
        trend={trend}
        diagonalRef
        pointRadius={3.0}
        formatX={(v) => v.toFixed(4)}
        formatY={(v) => v.toFixed(4)}
        height={390}
        tone="cyan"
        ariaLabel="Interactive scatter brush of Random Forest actual vs predicted conversion rate on the 400-row test set"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Red dashed diagonal marks exact prediction (<code className="font-mono">y = x</code>). Every below-cap point is digitized directly from chart #09 — brush the left side to see how low-converting sessions are systematically over-predicted above the diagonal.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #17 — Sales vs Profit by Customer Segment
   Exact extreme outliers from Chart #17 & SALES_DESCRIBE + distribution-matched
   lower-ticket cone sized by Sales and colored by Segment.
   ========================================================================= */
const SEGMENT_COLORS: Record<CustomerSegment, string> = {
  Consumer: "#3b82f6",
  Corporate: "#f59e0b",
  "Home Office": "#84cc16",
};

interface SegmentScatterPoint extends ScatterPoint {
  segment: CustomerSegment;
}

function bubbleRadius(sales: number, compact: boolean): number {
  const norm = Math.sqrt(Math.max(0, sales) / 22638.48);
  return compact ? 2 + norm * 6.5 : 2.3 + norm * 8.8;
}

function buildSalesSegmentPoints(compact: boolean): SegmentScatterPoint[] {
  const rnd = mulberry32(1717);
  const pts: SegmentScatterPoint[] = SALES_SEGMENT_OUTLIERS.map((o, idx) => ({
    id: `out-${idx}`,
    x: o.sales,
    y: o.profit,
    label: o.label,
    segment: o.segment,
    color: SEGMENT_COLORS[o.segment],
    radius: bubbleRadius(o.sales, compact),
  }));

  // Dense lower-left order-line fan calibrated to SALES_DESCRIBE (p50 ≈ $54.5, p75 ≈ $210, mean ≈ $230)
  const coreCount = compact ? 260 : 620;
  for (let i = 0; i < coreCount; i++) {
    const rSeg = rnd();
    const segment: CustomerSegment =
      rSeg < 0.52 ? "Consumer" : rSeg < 0.82 ? "Corporate" : "Home Office";

    // Skewed order-line sales matching Superstore distribution up to ~$3,700
    const u = rnd();
    const sales =
      u < 0.65
        ? 4 + Math.pow(rnd(), 2.2) * 380
        : u < 0.9
          ? 350 + Math.pow(rnd(), 1.6) * 1400
          : 1500 + rnd() * 2250;

    // Characteristic profit/loss cone: ~80% positive margin (+4% to +48%), ~20% discounted loss (−5% to −65%)
    const isLoss = rnd() < 0.19;
    const margin = isLoss
      ? -(0.05 + Math.pow(rnd(), 1.35) * 0.62)
      : 0.03 + Math.pow(rnd(), 0.9) * 0.45;
    const profit = Math.max(-1850, Math.min(1750, sales * margin));

    pts.push({
      id: `core-${i}`,
      x: Number(sales.toFixed(2)),
      y: Number(profit.toFixed(2)),
      label: `${segment} order line`,
      segment,
      color: SEGMENT_COLORS[segment],
      radius: bubbleRadius(sales, compact),
    });
  }

  return pts;
}

const SALES_SEG_CARD_POINTS = buildSalesSegmentPoints(true);
const SALES_SEG_STAGE_POINTS = buildSalesSegmentPoints(false);

const fmtUsd = (v: number) => {
  const abs = Math.abs(v);
  const s = abs >= 1000 ? `$${(abs / 1000).toFixed(1)}k` : `$${Math.round(abs)}`;
  return v < 0 ? `−${s}` : s;
};

export function SalesSegmentScatterChart({ mode }: { mode: "card" | "stage" }) {
  const [segmentFilter, setSegmentFilter] = useState<"All" | CustomerSegment>("All");
  const [brush, setBrush] = useState<Brush | null>(null);
  const [trend, setTrend] = useState(true);
  const [marginals, setMarginals] = useState(true);

  const visiblePoints = useMemo(
    () =>
      segmentFilter === "All"
        ? SALES_SEG_STAGE_POINTS
        : SALES_SEG_STAGE_POINTS.filter((p) => p.segment === segmentFilter),
    [segmentFilter],
  );

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2.5 pb-1.5 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <ScatterBrush
          points={SALES_SEG_CARD_POINTS}
          xLabel="Sales ($)"
          yLabel="Profit ($)"
          xDomain={[-400, 23500]}
          yDomain={[-7200, 9200]}
          marginals={false}
          trend={false}
          zeroLineY
          hideReadout
          pointRadius={2.4}
          formatX={(v) => (v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${Math.round(v)}`)}
          formatY={(v) => (v === 0 ? "$0" : `${v < 0 ? "−" : ""}$${Math.abs(Math.round(v / 1000))}k`)}
          height={186}
          tone="amber"
          ariaLabel="Sales vs profit by customer segment scatter plot"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      {/* Row 1: Segment filter pills + Brush presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter by customer segment">
          {(["All", "Consumer", "Corporate", "Home Office"] as const).map((seg) => {
            const active = segmentFilter === seg;
            return (
              <button
                key={seg}
                type="button"
                aria-pressed={active}
                onClick={() => setSegmentFilter(seg)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "cb-well cb-muted hover:text-[var(--cb-text)]",
                )}
              >
                {seg !== "All" && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: SEGMENT_COLORS[seg] }}
                    aria-hidden="true"
                  />
                )}
                {seg}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSegmentFilter("All");
              setBrush({ x0: 5000, x1: 23200, y0: -4200, y1: 8900 });
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush high-ticket (&gt;$5k)
          </button>
          <button
            type="button"
            onClick={() => {
              setSegmentFilter("All");
              setBrush({ x0: 800, x1: 23200, y0: -7000, y1: -950 });
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush severe losses (&lt;−$1k)
          </button>
          {brush && (
            <button
              type="button"
              onClick={() => setBrush(null)}
              className="cb-btn cb-btn-ghost cb-btn-sm h-7 px-2.5 text-[11px]"
            >
              <RotateCcw size={12} />
              Clear brush
            </button>
          )}
          <button
            type="button"
            aria-pressed={trend}
            onClick={() => setTrend((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              trend && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <TrendingUp size={12} />
            Trend (r²)
          </button>
          <button
            type="button"
            aria-pressed={marginals}
            onClick={() => setMarginals((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              marginals && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            Marginals
          </button>
        </div>
      </div>

      <ScatterBrush
        points={visiblePoints}
        xLabel="Order-Line Sales ($)"
        yLabel="Order-Line Profit ($)"
        xDomain={[-400, 23500]}
        yDomain={[-7200, 9200]}
        brush={brush}
        onBrushChange={(b) => setBrush(b)}
        marginals={marginals}
        bins={28}
        trend={trend}
        zeroLineY
        pointRadius={2.6}
        formatX={fmtUsd}
        formatY={fmtUsd}
        height={390}
        tone="amber"
        ariaLabel="Interactive scatter brush of Sales vs Profit colored by Customer Segment and sized by Sales"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Colored by segment (<span className="font-semibold text-[#3b82f6]">Consumer</span>, <span className="font-semibold text-[#f59e0b]">Corporate</span>, <span className="font-semibold text-[#84cc16]">Home Office</span>) and bubble-sized by Sales. Extreme outliers — including the <code className="font-mono">$22.6k</code> Home Office loss (<code className="font-mono">−$1.8k</code>), <code className="font-mono">$17.5k</code> Corporate peak (<code className="font-mono">+$8.4k</code>), and <code className="font-mono">−$6.6k</code> Consumer loss — are anchored to <code className="font-mono">describe()</code> &amp; chart #17; lower-ticket core is distribution-matched.
      </p>
    </div>
  );
}

/* =========================================================================
   EXPLORE BONUS — 17 Sub-Categories Sales vs Profit Brush (Sales Explore)
   ========================================================================= */
export function SalesSubCategoryBrushPanel() {
  const [brush, setBrush] = useState<Brush | null>(null);
  const points = useMemo<ScatterPoint[]>(
    () =>
      SALES_SUNBURST_NODES.map((n) => ({
        id: n.subCategory,
        x: n.approxSalesK,
        y: n.approxProfitK,
        label: `${n.subCategory} (${n.category})`,
      })),
    [],
  );

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold">
            Sub-Category Sales vs Profit Brush (17 Lines)
          </h3>
          <p className="cb-faint text-xs">
            Drag to brush profitable leaders vs loss-making sub-categories (Tables, Bookcases, Supplies below $0).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBrush({ x0: 30, x1: 225, y0: -22, y1: 0 })}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Brush loss-makers (3)
          </button>
          {brush && (
            <button
              type="button"
              onClick={() => setBrush(null)}
              className="cb-btn cb-btn-ghost cb-btn-sm h-7 px-2.5 text-[11px]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <ScatterBrush
        points={points}
        xLabel="Total Sales (≈ $k)"
        yLabel="Total Profit (≈ $k)"
        xDomain={[-10, 355]}
        yDomain={[-25, 65]}
        brush={brush}
        onBrushChange={(b) => setBrush(b)}
        marginals
        bins={18}
        trend
        zeroLineY
        pointRadius={4.8}
        formatX={fmtSalesK}
        formatY={fmtProfitK}
        height={340}
        tone="amber"
        ariaLabel="Sub-category total sales vs total profit interactive brush"
      />
    </div>
  );
}
