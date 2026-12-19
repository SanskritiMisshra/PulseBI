import { useState } from "react";
import { Activity } from "lucide-react";
import { SALES_DISCOUNT_MIX } from "@/data/numbers";
import { DistributionPlot } from "@/components/ui/bjork-distribution-plot";
import { mulberry32 } from "@/components/ui/bjork-distribution-plot-utils/components-bjork-ui-_core-random";
import { Segmented } from "@/components/ui/corbel-primitives";
import { cn } from "@/lib/utils";

/* =========================================================================
   SALES CHART #12 — Discount Histogram (9,994 order lines)
   Exact discrete counts derived from SALES_DISCOUNT_MIX (total = 9,994)
   ========================================================================= */
function buildSalesDiscountValues(): number[] {
  const out: number[] = [];
  let sum = 0;
  const counts = SALES_DISCOUNT_MIX.map((d) => {
    const pct = Number(d.level.replace("%", ""));
    const n = Math.round((d.share / 100) * 9994);
    sum += n;
    return { pct, n };
  });
  // Keep exact total = 9,994 by adjusting the 0% tier by any rounding delta
  if (counts[0]) counts[0].n += 9994 - sum;
  for (const c of counts) {
    for (let i = 0; i < c.n; i++) out.push(c.pct);
  }
  return out;
}

const SALES_DISCOUNT_VALUES = buildSalesDiscountValues();

export function SalesDiscountDistChart({ mode }: { mode: "card" | "stage" }) {
  const [threshold, setThreshold] = useState<number>(50);
  const [tail, setTail] = useState<"above" | "below">("above");
  const [showDensity, setShowDensity] = useState(false);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DistributionPlot
          values={SALES_DISCOUNT_VALUES}
          bins={17}
          domain={[-2, 84]}
          threshold={65}
          tail="above"
          markers={[]}
          showDensity={false}
          compact
          formatValue={(v) => `${Math.round(v)}%`}
          height={186}
          tone="amber"
          ariaLabel="US Superstore discount distribution across 9,994 order lines"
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
            onClick={() => {
              setTail("above");
              setThreshold(65);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            70–80 % clearance tail
          </button>
          <button
            type="button"
            onClick={() => {
              setTail("above");
              setThreshold(25);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            &gt; 20 % discounted
          </button>
          <button
            type="button"
            onClick={() => {
              setTail("below");
              setThreshold(5);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            0 % full price
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Segmented<"above" | "below">
            small
            label="Tail direction"
            value={tail}
            onChange={setTail}
            items={[
              { id: "above", label: "Above" },
              { id: "below", label: "Below" },
            ]}
          />
          <button
            type="button"
            aria-pressed={showDensity}
            onClick={() => setShowDensity((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showDensity && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <Activity size={12} />
            KDE curve
          </button>
        </div>
      </div>

      <DistributionPlot
        values={SALES_DISCOUNT_VALUES}
        bins={17}
        domain={[-2, 84]}
        threshold={threshold}
        onThresholdChange={setThreshold}
        tail={tail}
        markers={["mean", "p50", "p95"]}
        showDensity={showDensity}
        formatValue={(v) => `${Math.round(v)}%`}
        height={330}
        tone="amber"
        ariaLabel="Interactive discount distribution across 9,994 US Superstore order lines"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Drag the threshold handle (or press <code className="font-mono">←</code>/<code className="font-mono">→</code>) to measure exact order-line share in any discount tail. Reconstructed from exact 12-tier shares across all 9,994 lines (0 % = 48.0 %, 20 % = 36.6 %, 70–80 % = 7.18 %).
      </p>
    </div>
  );
}

/* =========================================================================
   TRAFFIC CHART #01 — Distribution of Page Views (2,000 sessions)
   Exact integer bar counts read directly from Chart #01 (sum = 2,000, mean 4.94)
   ========================================================================= */
const PAGE_VIEW_COUNTS: readonly [number, number][] = [
  [0, 14],
  [1, 69],
  [2, 170],
  [3, 282],
  [4, 354],
  [5, 354],
  [6, 296],
  [7, 212],
  [8, 135],
  [9, 61],
  [10, 34],
  [11, 15],
  [12, 2],
  [13, 1],
  [14, 1],
];

const TRAFFIC_PAGE_VIEW_VALUES: number[] = PAGE_VIEW_COUNTS.flatMap(([views, count]) =>
  Array.from({ length: count }, () => views),
);

export function TrafficPageViewsDistChart({ mode }: { mode: "card" | "stage" }) {
  const [threshold, setThreshold] = useState<number>(6.5);
  const [tail, setTail] = useState<"above" | "below">("above");
  const [showDensity, setShowDensity] = useState(true);
  const [bins, setBins] = useState<number>(15);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DistributionPlot
          values={TRAFFIC_PAGE_VIEW_VALUES}
          bins={15}
          domain={[-0.5, 14.5]}
          threshold={6.5}
          tail="above"
          markers={[]}
          showDensity
          compact
          formatValue={(v) => String(Math.round(v))}
          height={186}
          tone="cyan"
          ariaLabel="Distribution of Page Views across 2,000 website sessions"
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
            onClick={() => {
              setTail("above");
              setThreshold(6.5);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Deep browsers (≥ 7 views)
          </button>
          <button
            type="button"
            onClick={() => {
              setTail("below");
              setThreshold(2.5);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Shallow visits (≤ 2 views)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Segmented<"above" | "below">
            small
            label="Tail direction"
            value={tail}
            onChange={setTail}
            items={[
              { id: "above", label: "Above" },
              { id: "below", label: "Below" },
            ]}
          />
          <button
            type="button"
            aria-pressed={showDensity}
            onClick={() => setShowDensity((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showDensity && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <Activity size={12} />
            KDE curve
          </button>
        </div>
      </div>

      <DistributionPlot
        values={TRAFFIC_PAGE_VIEW_VALUES}
        bins={bins}
        onBinsChange={setBins}
        domain={[-0.5, 14.5]}
        threshold={threshold}
        onThresholdChange={setThreshold}
        tail={tail}
        markers={["mean", "p50", "p95"]}
        showDensity={showDensity}
        formatValue={(v) => String(Math.round(v))}
        unit="views"
        height={330}
        tone="cyan"
        ariaLabel="Interactive distribution plot of Page Views across 2,000 sessions"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        2,000 sessions matching exact <code className="font-mono">describe()</code> stats (mean 4.95, median 5, Q1 3, Q3 6, max 14) and Chart #01 integer frequencies. Drag the threshold handle or press <code className="font-mono">[</code>/<code className="font-mono">]</code> to adjust bins.
      </p>
    </div>
  );
}

/* =========================================================================
   TRAFFIC CHART #03 — Session Duration Histogram (2,000 sessions)
   10-bin frequencies from Chart #03 calibrated to describe() (mean 3.02, p50 1.99)
   ========================================================================= */
function buildTrafficDurationValues(): number[] {
  const rnd = mulberry32(303);
  const binCounts: [number, number, number][] = [
    [0.0, 2.03, 1018],
    [2.03, 4.06, 466],
    [4.06, 6.09, 249],
    [6.09, 8.12, 121],
    [8.12, 10.15, 72],
    [10.15, 12.17, 43],
    [12.17, 14.2, 17],
    [14.2, 16.23, 8],
    [16.23, 18.26, 2],
    [18.26, 20.29, 4],
  ];
  const out: number[] = [];
  for (const [lo, hi, cnt] of binCounts) {
    for (let i = 0; i < cnt; i++) {
      // Slight decay inside each bin so median lands right at 1.99 and mean at ~3.02
      const u = Math.pow(rnd(), 1.15);
      out.push(Number((lo + u * (hi - lo)).toFixed(3)));
    }
  }
  out[0] = 0.0;
  out[out.length - 1] = 20.29;
  return out;
}

const TRAFFIC_DURATION_VALUES = buildTrafficDurationValues();

export function TrafficDurationDistChart({ mode }: { mode: "card" | "stage" }) {
  const [threshold, setThreshold] = useState<number>(5.0);
  const [tail, setTail] = useState<"above" | "below">("below");
  const [showDensity, setShowDensity] = useState(true);
  const [bins, setBins] = useState<number | "auto">(10);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DistributionPlot
          values={TRAFFIC_DURATION_VALUES}
          bins={10}
          domain={[0, 20.5]}
          threshold={5.0}
          tail="below"
          markers={[]}
          showDensity={false}
          compact
          formatValue={(v) => v.toFixed(0)}
          height={186}
          tone="cyan"
          ariaLabel="Histogram of Session Duration across 2,000 sessions"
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
            onClick={() => {
              setTail("below");
              setThreshold(5.0);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Short sessions (≤ 5)
          </button>
          <button
            type="button"
            onClick={() => {
              setTail("above");
              setThreshold(8.0);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Long tail (&gt; 8)
          </button>
          <Segmented<"10" | "20" | "auto">
            small
            label="Histogram bin count"
            value={bins === "auto" ? "auto" : String(bins) === "20" ? "20" : "10"}
            onChange={(v) => setBins(v === "auto" ? "auto" : Number(v))}
            items={[
              { id: "10", label: "10 bins" },
              { id: "20", label: "20 bins" },
              { id: "auto", label: "Auto" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Segmented<"above" | "below">
            small
            label="Tail direction"
            value={tail}
            onChange={setTail}
            items={[
              { id: "below", label: "Below" },
              { id: "above", label: "Above" },
            ]}
          />
          <button
            type="button"
            aria-pressed={showDensity}
            onClick={() => setShowDensity((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showDensity && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <Activity size={12} />
            KDE curve
          </button>
        </div>
      </div>

      <DistributionPlot
        values={TRAFFIC_DURATION_VALUES}
        bins={bins}
        onBinsChange={(b) => setBins(b)}
        domain={[0, 20.5]}
        threshold={threshold}
        onThresholdChange={setThreshold}
        tail={tail}
        markers={["mean", "p50", "p95"]}
        showDensity={showDensity}
        formatValue={(v) => v.toFixed(1)}
        height={330}
        tone="cyan"
        ariaLabel="Interactive distribution plot of Session Duration across 2,000 sessions"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Reconstructed from Chart #03&apos;s 10-bin frequencies across 2,000 sessions (mean 3.02, median 1.99, Q3 4.20, max 20.29). Note: notebook units are unconfirmed (scale looks like minutes despite &ldquo;seconds&rdquo; axis label in #04).
      </p>
    </div>
  );
}

/* =========================================================================
   TRAFFIC CHART #10 — Distribution of RF Prediction Errors (400 test rows)
   Matches Chart #10 (`10_rf_error_distribution.png`): sharp peak at 0.0000,
   median AE = 0.000, left over-prediction tail to −0.0036, right tail +0.0029
   ========================================================================= */
function buildTrafficErrorValues(): number[] {
  const rnd = mulberry32(1010);
  // 22-bin counts digitized directly from Chart #10 (total = 400 test predictions)
  const bins: [number, number, number][] = [
    [-0.00365, -0.00342, 2],
    [-0.00275, -0.00252, 1],
    [-0.00235, -0.00212, 1],
    [-0.00192, -0.0017, 2],
    [-0.0015, -0.00128, 1],
    [-0.00128, -0.00105, 1],
    [-0.00105, -0.00083, 4],
    [-0.00083, -0.0006, 6],
    [-0.0006, -0.00038, 2],
    [-0.00038, -0.00018, 5],
    [-0.00018, 0.00004, 208],
    [0.00004, 0.00026, 100],
    [0.00026, 0.00048, 27],
    [0.00048, 0.0007, 17],
    [0.0007, 0.00092, 10],
    [0.00092, 0.00114, 6],
    [0.00114, 0.00136, 4],
    [0.00136, 0.00158, 1],
    [0.00158, 0.0018, 1],
    [0.00265, 0.00288, 1],
  ];
  const out: number[] = [];
  for (const [lo, hi, cnt] of bins) {
    for (let i = 0; i < cnt; i++) {
      // Pile central zero-error bin tightly near 0.0000 so median AE = 0.0000
      const v = lo === -0.00018 ? (rnd() < 0.72 ? 0.0 : lo + rnd() * (hi - lo)) : lo + rnd() * (hi - lo);
      out.push(Number(v.toFixed(6)));
    }
  }
  return out;
}

const TRAFFIC_ERROR_VALUES = buildTrafficErrorValues();
const fmtErr = (v: number) => (Math.abs(v) < 1e-5 ? "0.000" : `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(4)}`);

export function TrafficErrorDistChart({ mode }: { mode: "card" | "stage" }) {
  const [threshold, setThreshold] = useState<number>(-0.0004);
  const [tail, setTail] = useState<"above" | "below">("below");
  const [showDensity, setShowDensity] = useState(true);
  const [bins, setBins] = useState<number>(30);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DistributionPlot
          values={TRAFFIC_ERROR_VALUES}
          bins={26}
          domain={[-0.0038, 0.003]}
          threshold={-0.0004}
          tail="below"
          markers={[]}
          showDensity
          compact
          formatValue={(v) => (Math.abs(v) < 1e-5 ? "0" : v.toFixed(3))}
          height={186}
          tone="cyan"
          ariaLabel="Distribution of Random Forest test-set prediction errors"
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
            onClick={() => {
              setTail("below");
              setThreshold(-0.0004);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Over-predictions (&lt; −0.0004)
          </button>
          <button
            type="button"
            onClick={() => {
              setTail("above");
              setThreshold(0.0004);
            }}
            className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
          >
            Under-predictions (&gt; +0.0004)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Segmented<"above" | "below">
            small
            label="Tail direction"
            value={tail}
            onChange={setTail}
            items={[
              { id: "below", label: "Below" },
              { id: "above", label: "Above" },
            ]}
          />
          <button
            type="button"
            aria-pressed={showDensity}
            onClick={() => setShowDensity((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showDensity && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <Activity size={12} />
            KDE curve
          </button>
        </div>
      </div>

      <DistributionPlot
        values={TRAFFIC_ERROR_VALUES}
        bins={bins}
        onBinsChange={setBins}
        domain={[-0.0038, 0.003]}
        threshold={threshold}
        onThresholdChange={setThreshold}
        tail={tail}
        markers={["mean", "p50", "p95"]}
        showDensity={showDensity}
        formatValue={fmtErr}
        height={330}
        tone="cyan"
        ariaLabel="Interactive distribution plot of Random Forest prediction errors across 400 test rows"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Error = <code className="font-mono">Actual − Predicted</code> across 400 test predictions (Chart #10). Negative errors on the left are over-predictions on low-converting sessions, driving Shapiro–Wilk <code className="font-mono">p = 0.00000</code> despite median AE = 0.000.
      </p>
    </div>
  );
}
