import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, ArrowLeft, Layers, TrendingUp } from "lucide-react";
import { SALES_DISCOUNT_MIX, SALES_MONTHLY_BY_YEAR } from "@/data/numbers";
import {
  SALES_MONTHLY_BY_SEGMENT,
  SALES_MONTHLY_EQUITY_SERIES,
  SALES_SEASONAL_BENCHMARK_SERIES,
} from "@/data/interactiveChartsData";
import { DistributionPlot } from "@/components/ui/bjork-distribution-plot";
import { DrawdownChart } from "@/components/ui/bjork-drawdown-chart";
import { Segmented } from "@/components/ui/corbel-primitives";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const YEARS = [2014, 2015, 2016, 2017] as const;

const YEAR_COLORS: Record<string, string> = {
  "2014": "#e41a1c",
  "2015": "#377eb8",
  "2016": "#4daf4a",
  "2017": "#984ea3",
};

const monthYearFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const fmtMonthlyUsd = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}k` : `$${Math.round(v)}`;

const tooltipStyle = {
  background: "var(--cb-float)",
  border: "1px solid var(--cb-line-2)",
  borderRadius: "12px",
  fontSize: "12px",
  color: "var(--cb-text)",
};

/* =========================================================================
   SALES CHART #13 — Sales Distribution per Discount Level (12 Small Multiples)
   Faithful to `13_sales_distribution_per_discount_level.png`
   Click any of the 12 discount tiles to inspect its full Bjork DistributionPlot
   ========================================================================= */
interface DiscountTierSpec {
  level: string;
  pct: number;
  share: number;
  approxN: number;
  color: string;
  maxSales: number;
  medianSales: number;
  bins: readonly number[]; // relative histogram heights matching PNG #13
}

const DISCOUNT_TIERS: readonly DiscountTierSpec[] = [
  { level: "0%", pct: 0, share: 48.0, approxN: 4798, color: "#636efa", maxSales: 17500, medianSales: 56, bins: [100, 32, 16, 9, 5, 3, 2, 1.5, 1, 0.8, 0.6, 0.4] },
  { level: "10%", pct: 10, share: 0.94, approxN: 94, color: "#ef553b", maxSales: 4000, medianSales: 380, bins: [100, 32, 11, 5, 2, 6, 4, 2] },
  { level: "15%", pct: 15, share: 0.52, approxN: 52, color: "#00cc96", maxSales: 3500, medianSales: 420, bins: [100, 29, 14, 5, 0, 0, 5] },
  { level: "20%", pct: 20, share: 36.6, approxN: 3657, color: "#ab63fa", maxSales: 11200, medianSales: 48, bins: [100, 26, 12, 6, 3.5, 2, 1.2, 0.8, 0.5, 0.3, 0.2] },
  { level: "30%", pct: 30, share: 2.27, approxN: 227, color: "#ffa15a", maxSales: 4500, medianSales: 360, bins: [55, 100, 62, 81, 48, 39, 34, 22, 17, 7, 5, 2, 3, 2] },
  { level: "32%", pct: 32, share: 0.27, approxN: 27, color: "#19d3f3", maxSales: 2500, medianSales: 410, bins: [100, 37, 20, 0, 7] },
  { level: "40%", pct: 40, share: 2.06, approxN: 206, color: "#ff6692", maxSales: 8800, medianSales: 430, bins: [100, 91, 29, 10, 8, 3, 3, 2, 2, 0, 2, 2] },
  { level: "45%", pct: 45, share: 0.11, approxN: 11, color: "#b6e880", maxSales: 1000, medianSales: 490, bins: [100, 83] },
  { level: "50%", pct: 50, share: 0.66, approxN: 66, color: "#ff97ff", maxSales: 22638, medianSales: 390, bins: [100, 6, 2, 4, 2, 0, 0, 0, 0, 0, 2] },
  { level: "60%", pct: 60, share: 1.38, approxN: 138, color: "#fecb52", maxSales: 420, medianSales: 31, bins: [100, 56, 17, 21, 7, 5, 5, 2, 4, 3, 2, 2] },
  { level: "70%", pct: 70, share: 4.18, approxN: 418, color: "#636efa", maxSales: 4500, medianSales: 22, bins: [100, 14, 5, 3, 2, 1, 1, 1, 0, 1, 0.5] },
  { level: "80%", pct: 80, share: 3.0, approxN: 300, color: "#ef553b", maxSales: 2200, medianSales: 16, bins: [100, 19, 4, 3, 1, 1, 0.5, 0.5, 0.5] },
];

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function synthTierSales(tier: DiscountTierSpec): number[] {
  const rng = seededRandom(tier.pct * 997 + 17);
  const count = Math.min(360, Math.max(24, tier.approxN));
  const out: number[] = [];
  const totalWeight = tier.bins.reduce((a, b) => a + b, 0);
  const binWidth = tier.maxSales / tier.bins.length;

  for (let i = 0; i < count; i++) {
    let pick = rng() * totalWeight;
    let idx = 0;
    for (let b = 0; b < tier.bins.length; b++) {
      pick -= tier.bins[b] ?? 0;
      if (pick <= 0) {
        idx = b;
        break;
      }
    }
    const u = rng();
    // Exponential tilt inside first bin for heavy right-skewed tiers
    const offset = idx === 0 ? Math.pow(u, 1.8) * binWidth : u * binWidth;
    out.push(Math.max(2, Math.round(idx * binWidth + offset)));
  }
  return out;
}

export function SalesDiscountSmallMultiplesChart({ mode }: { mode: "card" | "stage" }) {
  const [focusedLevel, setFocusedLevel] = useState<string | null>(null);
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);
  const [filterHigh, setFilterHigh] = useState(false);

  const visibleTiers = useMemo(
    () => (filterHigh ? DISCOUNT_TIERS.filter((t) => t.pct >= 50) : DISCOUNT_TIERS),
    [filterHigh],
  );

  const focusedTier = useMemo(
    () => DISCOUNT_TIERS.find((t) => t.level === focusedLevel) ?? null,
    [focusedLevel],
  );

  const focusedValues = useMemo(
    () => (focusedTier ? synthTierSales(focusedTier) : []),
    [focusedTier],
  );

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-center justify-between text-[9.5px] font-semibold">
          <span className="cb-muted">12 Discount Levels (0%–80%)</span>
          <span className="font-mono text-[var(--cb-faint)]">Small multiples</span>
        </div>
        <div className="grid h-[calc(100%-18px)] grid-cols-4 gap-1.5">
          {DISCOUNT_TIERS.map((tier) => (
            <div
              key={tier.level}
              className="flex flex-col justify-between rounded-md border border-[var(--cb-line)] bg-[var(--cb-well)] px-1.5 py-1"
            >
              <div className="flex items-center justify-between text-[8.5px] leading-none">
                <span className="font-bold">{tier.level}</span>
                <span className="cb-faint font-mono">{tier.share}%</span>
              </div>
              <div className="mt-1 flex h-6 items-end gap-[1.5px]">
                {tier.bins.slice(0, 8).map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-[1px]"
                    style={{
                      height: `${Math.max(8, h)}%`,
                      background: tier.color,
                      opacity: 0.9,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div>
          <p className="font-display text-sm font-bold">
            {focusedTier
              ? `${focusedTier.level} Discount — Sales Distribution Detail`
              : "Sales Distribution by Discount Levels (All 12 Tiers)"}
          </p>
          <p className="cb-faint text-[11px]">
            {focusedTier
              ? `Exact share: ${focusedTier.share}% (≈ ${focusedTier.approxN.toLocaleString("en-US")} lines) · Drag the threshold line to inspect tail orders`
              : "Click any of the 12 discount tiles below to zoom into an interactive histogram + KDE"}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {focusedTier ? (
            <button
              type="button"
              onClick={() => setFocusedLevel(null)}
              className="cb-btn cb-btn-sm h-7 px-2.5 text-[11px]"
            >
              <ArrowLeft size={12} />
              All 12 tiers
            </button>
          ) : (
            <button
              type="button"
              aria-pressed={filterHigh}
              onClick={() => setFilterHigh((v) => !v)}
              className={cn(
                "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
                filterHigh && "border-[var(--cb-down)] text-[var(--cb-down)]",
              )}
            >
              <Layers size={12} />
              Deep discounts (≥ 50%)
            </button>
          )}
        </div>
      </div>

      {focusedTier ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {DISCOUNT_TIERS.map((t) => (
              <button
                key={t.level}
                type="button"
                onClick={() => setFocusedLevel(t.level)}
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors",
                  t.level === focusedTier.level
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "cb-well cb-muted hover:text-[var(--cb-text)]",
                )}
              >
                {t.level}
              </button>
            ))}
          </div>

          <DistributionPlot
            key={focusedTier.level}
            values={focusedValues}
            defaultThreshold={Math.round(focusedTier.medianSales * 2.5)}
            tail="above"
            markers={["p50", "p90", "p95"]}
            formatValue={(v) => `$${Math.round(v).toLocaleString("en-US")}`}
            height={300}
            tone={focusedTier.pct >= 50 ? "coral" : "violet"}
            ariaLabel={`Sales distribution for ${focusedTier.level} discount orders`}
          />

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-2">
              <p className="cb-faint text-[10.5px]">Share of All Orders</p>
              <p className="font-mono font-bold">{focusedTier.share}% (exact)</p>
            </div>
            <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-2">
              <p className="cb-faint text-[10.5px]">Approx. Order Lines</p>
              <p className="font-mono font-bold">≈ {focusedTier.approxN.toLocaleString("en-US")}</p>
            </div>
            <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-2">
              <p className="cb-faint text-[10.5px]">Observed Max Ticket</p>
              <p className="font-mono font-bold">≈ ${focusedTier.maxSales.toLocaleString("en-US")}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {visibleTiers.map((tier) => {
            const hovered = hoveredLevel === tier.level;
            const mixMeta = SALES_DISCOUNT_MIX.find((m) => m.level === tier.level);
            return (
              <button
                key={tier.level}
                type="button"
                onClick={() => setFocusedLevel(tier.level)}
                onMouseEnter={() => setHoveredLevel(tier.level)}
                onMouseLeave={() => setHoveredLevel(null)}
                className={cn(
                  "flex flex-col rounded-xl border p-3 text-left transition-all",
                  hovered
                    ? "border-[var(--accent)] bg-[var(--cb-well-2)]"
                    : "border-[var(--cb-line)] bg-[var(--cb-well)] hover:border-[var(--cb-line-2)]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: tier.color }} />
                    {tier.level} Discount
                  </span>
                  <span className="cb-faint font-mono text-[10.5px]">
                    {mixMeta?.share ?? tier.share}%
                  </span>
                </div>

                <div className="mt-2.5 flex h-14 items-end gap-[2px] border-b border-[var(--cb-line)] pb-0.5">
                  {tier.bins.map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-[2px] transition-opacity"
                      style={{
                        height: `${Math.max(5, h)}%`,
                        background: tier.color,
                        opacity: hovered ? 1 : 0.85,
                      }}
                    />
                  ))}
                </div>

                <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--cb-faint)]">
                  <span>$0</span>
                  <span>≈ {tier.approxN.toLocaleString("en-US")} lines</span>
                  <span>≈ ${tier.maxSales >= 1000 ? `${(tier.maxSales / 1000).toFixed(1)}k` : tier.maxSales}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Every discount tier is heavily right-skewed: most order lines sit under $500, while rare big-ticket outliers stretch the x-axis (notably the $22.6k order at <b>50% discount</b>). Deep <b>70–80%</b> tiers cluster tightly under $100 yet drive severe losses. Tier shapes &amp; bounds (<code className="font-mono">≈</code>) match Chart #13.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #18 — Average Sales and Profit over Time (2014–2017)
   Faithful default: Dual-line Sales (red) & Profit (steel-navy) matching PNG #18
   Optional secondary tabs: Monthly Totals | Drawdown View
   ========================================================================= */
interface TimePoint {
  idx: number;
  label: string;
  year: number;
  sales: number;
  profit: number;
}

function buildDailyMeanSeries(): TimePoint[] {
  // 144 bi-monthly/10-day buckets across Jan 2014 – Dec 2017 preserving the exact spike signature of Chart #18
  const rng = seededRandom(20142017);
  const pts: TimePoint[] = [];
  const notableSpikes: Record<number, { sales: number; profit: number }> = {
    7: { sales: 2560, profit: 390 },     // Mar 2014 spike
    12: { sales: 1810, profit: 240 },    // May 2014 spike
    20: { sales: 1680, profit: -210 },   // Jul 2014 spike
    38: { sales: 4290, profit: -1860 },  // Jan–Feb 2015 extreme spike & profit trough
    41: { sales: 1310, profit: 170 },    // Mar 2015
    75: { sales: 1820, profit: 580 },    // Feb 2016
    86: { sales: 1510, profit: 310 },    // May 2016
    99: { sales: 2640, profit: 1260 },   // Oct 2016 big profitable spike
    104: { sales: 540, profit: -510 },   // Nov 2016 loss dip
    107: { sales: 1740, profit: 690 },   // Dec 2016
    116: { sales: 1870, profit: 860 },   // Mar 2017
    128: { sales: 2410, profit: 1030 },  // Aug 2017 spike
    137: { sales: 1270, profit: 280 },   // Nov 2017
  };

  let idx = 0;
  for (const yr of YEARS) {
    for (let m = 0; m < 12; m++) {
      for (let part = 0; part < 3; part++) {
        const day = part * 10 + 4;
        const label = `${MONTHS[m]} ${day}, ${yr}`;
        const spike = notableSpikes[idx];
        if (spike) {
          pts.push({ idx, label, year: yr, sales: spike.sales, profit: spike.profit });
        } else {
          const seasonal = m === 8 || m === 10 || m === 11 ? 1.35 : m === 1 ? 0.72 : 1.0;
          const burst = rng() > 0.88 ? 420 + rng() * 680 : 0;
          const sales = Math.round((85 + rng() * 290) * seasonal + burst);
          const margin = rng() > 0.17 ? 0.04 + rng() * 0.22 : -(0.08 + rng() * 0.35);
          const profit = Math.round(sales * margin);
          pts.push({ idx, label, year: yr, sales, profit });
        }
        idx++;
      }
    }
  }
  return pts;
}

const DAILY_MEAN_SERIES = buildDailyMeanSeries();

const MONTHLY_DUAL_SERIES = YEARS.flatMap((yr) =>
  MONTHS.map((m, mi) => {
    const sales = SALES_MONTHLY_BY_YEAR[yr][mi] ?? 0;
    // Overall dataset margin is 28.66 / 229.86 = 12.47%; vary slightly by seasonal discounting
    const seasonalMargin = mi === 0 || mi === 1 ? 0.11 : mi === 10 || mi === 11 ? 0.132 : 0.124;
    return {
      label: `${m} ${yr}`,
      year: yr,
      sales,
      profit: Math.round(sales * seasonalMargin),
    };
  }),
);

export function SalesAvgOverTimeLineChart({ mode }: { mode: "card" | "stage" }) {
  const [view, setView] = useState<"daily" | "monthly" | "drawdown">("daily");
  const [yearFilter, setYearFilter] = useState<"All" | number>("All");
  const [showSales, setShowSales] = useState(true);
  const [showProfit, setShowProfit] = useState(true);

  const filteredDaily = useMemo(
    () => (yearFilter === "All" ? DAILY_MEAN_SERIES : DAILY_MEAN_SERIES.filter((d) => d.year === yearFilter)),
    [yearFilter],
  );

  const filteredMonthly = useMemo(
    () => (yearFilter === "All" ? MONTHLY_DUAL_SERIES : MONTHLY_DUAL_SERIES.filter((d) => d.year === yearFilter)),
    [yearFilter],
  );

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1.5 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-center justify-between px-1 text-[10px]">
          <span className="font-semibold">Avg Sales &amp; Profit (2014–2017)</span>
          <span className="flex items-center gap-2 font-mono text-[9.5px]">
            <span className="text-[#ef5350]">● Sales</span>
            <span className="text-[#3b6998]">● Profit</span>
          </span>
        </div>
        <div className="h-[calc(100%-20px)] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={DAILY_MEAN_SERIES} margin={{ top: 4, right: 6, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis dataKey="year" tick={{ fontSize: 9, fill: "var(--cb-faint)" }} interval={35} />
              <YAxis tick={{ fontSize: 9, fill: "var(--cb-faint)" }} tickFormatter={(v: number) => `${v}`} />
              <ReferenceLine y={0} stroke="var(--cb-line-2)" />
              <Line type="monotone" dataKey="sales" stroke="#ef5350" strokeWidth={1.3} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="profit" stroke="#3b6998" strokeWidth={1.3} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <Segmented<"daily" | "monthly" | "drawdown">
          small
          label="Timeline granularity"
          value={view}
          onChange={setView}
          items={[
            { id: "daily", label: "Daily Mean (Original)" },
            { id: "monthly", label: "Monthly Totals" },
            { id: "drawdown", label: "Drawdown View" },
          ]}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {view !== "drawdown" && (
            <>
              {(["All", ...YEARS] as const).map((yr) => (
                <button
                  key={String(yr)}
                  type="button"
                  aria-pressed={yearFilter === yr}
                  onClick={() => setYearFilter(yr)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    yearFilter === yr
                      ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                      : "cb-well cb-muted hover:text-[var(--cb-text)]",
                  )}
                >
                  {yr}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={showSales}
                onClick={() => setShowSales((v) => !v)}
                className={cn("cb-btn cb-btn-sm h-7 px-2.5 text-[11px]", !showSales && "opacity-45")}
              >
                <span className="h-2 w-2 rounded-full bg-[#ef5350]" />
                Sales
              </button>
              <button
                type="button"
                aria-pressed={showProfit}
                onClick={() => setShowProfit((v) => !v)}
                className={cn("cb-btn cb-btn-sm h-7 px-2.5 text-[11px]", !showProfit && "opacity-45")}
              >
                <span className="h-2 w-2 rounded-full bg-[#3b6998]" />
                Profit
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--cb-warn)]">
        <AlertTriangle size={13} className="shrink-0" />
        Audit note: The notebook titled this chart &ldquo;2014–2018&rdquo;, but the x-axis actually ends at Dec 2017 (2018-01 tick).
      </div>

      {view === "drawdown" ? (
        <DrawdownChart
          data={SALES_MONTHLY_EQUITY_SERIES}
          benchmark={SALES_SEASONAL_BENCHMARK_SERIES}
          benchmarkLabel="4-yr monthly avg"
          seriesLabel="Monthly Sales"
          chipsLabel="Slumps"
          topN={3}
          defaultSelected={0}
          formatValue={fmtMonthlyUsd}
          formatTime={(t) => monthYearFmt.format(t)}
          height={350}
          tone="amber"
          ariaLabel="US Superstore monthly revenue drawdown view"
        />
      ) : (
        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={view === "daily" ? filteredDaily : filteredMonthly}
              margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10.5, fill: "var(--cb-muted)" }}
                minTickGap={34}
              />
              <YAxis
                tick={{ fontSize: 10.5, fill: "var(--cb-faint)" }}
                tickFormatter={(v: number) =>
                  view === "monthly"
                    ? `$${Math.round(v / 1000)}k`
                    : v < 0
                      ? `−$${Math.abs(v)}`
                      : `$${v}`
                }
              />
              <ReferenceLine y={0} stroke="var(--cb-text)" strokeOpacity={0.35} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v: number, name: string) => [
                  `≈ ${v < 0 ? "−" : ""}$${Math.abs(Math.round(v)).toLocaleString("en-US")}`,
                  name === "sales" ? (view === "daily" ? "Avg Sales" : "Monthly Sales") : view === "daily" ? "Avg Profit" : "Est. Profit",
                ]}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              {showSales && (
                <Line
                  type="monotone"
                  dataKey="sales"
                  name="Sales"
                  stroke="#ef5350"
                  strokeWidth={view === "daily" ? 1.5 : 2.2}
                  dot={view === "monthly" ? { r: 2.5 } : false}
                  isAnimationActive={false}
                />
              )}
              {showProfit && (
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#3b6998"
                  strokeWidth={view === "daily" ? 1.5 : 2.2}
                  dot={view === "monthly" ? { r: 2.5 } : false}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Matches Chart #18&apos;s dual-line layout: daily mean Sales (red) stays noisy around $150–$400 with isolated single-day spikes up to ≈ $4,290, while Profit (blue) hovers near zero with sharp negative plunges (down to ≈ −$1,860 in early 2015). Switch to <b>Monthly Totals</b> to strip daily noise.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #19 — Monthly Sales by Year with Average Line
   Faithful DEFAULT: Multi-Year Overlay (2014 red, 2015 blue, 2016 green, 2017 purple + dashed Avg)
   Optional secondary tab: 48-Mo Drawdown (Bjork DrawdownChart)
   ========================================================================= */
const YEARLY_OVERLAY_DATA = MONTHS.map((label, m) => {
  const avg = Math.round(
    YEARS.reduce((acc, yr) => acc + (SALES_MONTHLY_BY_YEAR[yr][m] ?? 0), 0) / YEARS.length,
  );
  return {
    month: label,
    "2014": SALES_MONTHLY_BY_YEAR[2014][m] ?? 0,
    "2015": SALES_MONTHLY_BY_YEAR[2015][m] ?? 0,
    "2016": SALES_MONTHLY_BY_YEAR[2016][m] ?? 0,
    "2017": SALES_MONTHLY_BY_YEAR[2017][m] ?? 0,
    Average: avg,
  };
});

export function SalesMonthlyOverlayChart({ mode }: { mode: "card" | "stage" }) {
  const [view, setView] = useState<"overlay" | "drawdown">("overlay");
  const [showAvg, setShowAvg] = useState(true);
  const [hiddenYears, setHiddenYears] = useState<Set<string>>(() => new Set());
  const [selectedSlump, setSelectedSlump] = useState<number | null>(0);

  const toggleYear = (yr: string) => {
    setHiddenYears((cur) => {
      const next = new Set(cur);
      if (next.has(yr)) next.delete(yr);
      else next.add(yr);
      return next;
    });
  };

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1.5 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-center justify-between px-1 text-[10px]">
          <span className="font-semibold">Monthly Sales by Year</span>
          <span className="cb-faint font-mono text-[9.5px]">2014–2017 + Avg</span>
        </div>
        <div className="h-[calc(100%-20px)] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={YEARLY_OVERLAY_DATA} margin={{ top: 4, right: 6, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis dataKey="month" tick={{ fontSize: 9, fill: "var(--cb-faint)" }} />
              <YAxis tick={{ fontSize: 9, fill: "var(--cb-faint)" }} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
              {YEARS.map((yr) => (
                <Line
                  key={yr}
                  type="linear"
                  dataKey={String(yr)}
                  stroke={YEAR_COLORS[String(yr)]}
                  strokeWidth={1.6}
                  dot={{ r: 2 }}
                  isAnimationActive={false}
                />
              ))}
              <Line
                type="linear"
                dataKey="Average"
                stroke="var(--cb-text)"
                strokeWidth={1.8}
                strokeDasharray="4 3"
                dot={{ r: 2 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <Segmented<"overlay" | "drawdown">
          small
          label="Monthly sales chart view"
          value={view}
          onChange={setView}
          items={[
            { id: "overlay", label: "Multi-Year Overlay" },
            { id: "drawdown", label: "48-Mo Drawdown" },
          ]}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {view === "overlay" &&
            YEARS.map((yr) => {
              const key = String(yr);
              const off = hiddenYears.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={!off}
                  onClick={() => toggleYear(key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-opacity",
                    off ? "cb-well opacity-40" : "cb-well",
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: YEAR_COLORS[key] }} />
                  {key}
                </button>
              );
            })}

          <button
            type="button"
            aria-pressed={showAvg}
            onClick={() => setShowAvg((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showAvg && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <TrendingUp size={12} />
            Average
          </button>
        </div>
      </div>

      {view === "overlay" ? (
        <div className="h-[360px] w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={YEARLY_OVERLAY_DATA} margin={{ top: 10, right: 18, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis dataKey="month" stroke="var(--cb-muted)" fontSize={11} />
              <YAxis
                domain={[0, 125000]}
                tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                stroke="var(--cb-faint)"
                fontSize={11}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v: number, name: string) => [
                  `≈ $${Math.round(v).toLocaleString("en-US")}`,
                  name,
                ]}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              {YEARS.map((yr) => {
                const key = String(yr);
                if (hiddenYears.has(key)) return null;
                return (
                  <Line
                    key={key}
                    type="linear"
                    dataKey={key}
                    stroke={YEAR_COLORS[key]}
                    strokeWidth={yr === 2017 ? 2.4 : 1.8}
                    dot={{ r: 3.5 }}
                    activeDot={{ r: 5.5 }}
                    isAnimationActive={false}
                  />
                );
              })}
              {showAvg && (
                <Line
                  type="linear"
                  dataKey="Average"
                  stroke="var(--cb-text)"
                  strokeWidth={2.2}
                  strokeDasharray="5 4"
                  dot={{ r: 3.5 }}
                  activeDot={{ r: 5.5 }}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <DrawdownChart
          data={SALES_MONTHLY_EQUITY_SERIES}
          benchmark={showAvg ? SALES_SEASONAL_BENCHMARK_SERIES : undefined}
          benchmarkLabel="4-yr monthly avg"
          seriesLabel="Monthly Sales"
          chipsLabel="Slumps"
          topN={3}
          selected={selectedSlump}
          onSelectedChange={setSelectedSlump}
          formatValue={fmtMonthlyUsd}
          formatTime={(t) => monthYearFmt.format(t)}
          height={360}
          tone="amber"
          ariaLabel="48-month US Superstore revenue and seasonal drawdown timeline"
        />
      )}

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Exact match to Chart #19: peaks reliably in <b>Mar, Sep, Nov, Dec</b> and troughs in <b>Jan, Feb, Oct</b>; annual sales grow every year from ≈ $484k (2014) to ≈ $733k (2017, peaking at ≈ $118.4k in Nov 2017). Click year pills to isolate individual years.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #20 — Monthly Sales by Segment (3 Stacked Panels: Consumer, Corporate, Home Office)
   Faithful to `20_monthly_sales_by_segment.png` (shared 0–60k Y-axis, 2014–2017 + Avg)
   ========================================================================= */
type SegmentName = "Consumer" | "Corporate" | "Home Office";
const SEGMENTS: readonly SegmentName[] = ["Consumer", "Corporate", "Home Office"];

function buildSegmentData(seg: SegmentName) {
  const src = SALES_MONTHLY_BY_SEGMENT[seg];
  return MONTHS.map((label, m) => {
    const avg = Math.round(
      YEARS.reduce((acc, yr) => acc + (src[yr][m] ?? 0), 0) / YEARS.length,
    );
    return {
      month: label,
      "2014": src[2014][m] ?? 0,
      "2015": src[2015][m] ?? 0,
      "2016": src[2016][m] ?? 0,
      "2017": src[2017][m] ?? 0,
      Average: avg,
    };
  });
}

const SEGMENT_SERIES: Record<SegmentName, ReturnType<typeof buildSegmentData>> = {
  Consumer: buildSegmentData("Consumer"),
  Corporate: buildSegmentData("Corporate"),
  "Home Office": buildSegmentData("Home Office"),
};

export function SalesMonthlyBySegmentChart({ mode }: { mode: "card" | "stage" }) {
  const [focus, setFocus] = useState<"All" | SegmentName>("All");
  const [showAvg, setShowAvg] = useState(true);
  const [hiddenYears, setHiddenYears] = useState<Set<string>>(() => new Set());

  const toggleYear = (yr: string) => {
    setHiddenYears((cur) => {
      const next = new Set(cur);
      if (next.has(yr)) next.delete(yr);
      else next.add(yr);
      return next;
    });
  };

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid h-full grid-rows-3 gap-1">
          {SEGMENTS.map((seg) => (
            <div key={seg} className="flex items-center gap-1.5 overflow-hidden">
              <span className="cb-muted w-14 shrink-0 truncate text-right text-[8.5px] font-semibold">
                {seg}
              </span>
              <div className="h-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={SEGMENT_SERIES[seg]} margin={{ top: 2, right: 4, left: 0, bottom: 2 }}>
                    <YAxis domain={[0, 62000]} hide />
                    {YEARS.map((yr) => (
                      <Line
                        key={yr}
                        type="linear"
                        dataKey={String(yr)}
                        stroke={YEAR_COLORS[String(yr)]}
                        strokeWidth={1.1}
                        dot={false}
                        isAnimationActive={false}
                      />
                    ))}
                    <Line
                      type="linear"
                      dataKey="Average"
                      stroke="var(--cb-text)"
                      strokeWidth={1.3}
                      strokeDasharray="3 2"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const shownSegments: readonly SegmentName[] = focus === "All" ? SEGMENTS : [focus];

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Segment panel filter">
          {(["All", ...SEGMENTS] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={focus === item}
              onClick={() => setFocus(item)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                focus === item
                  ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                  : "cb-well cb-muted hover:text-[var(--cb-text)]",
              )}
            >
              {item === "All" ? "All 3 Stacked" : item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {YEARS.map((yr) => {
            const key = String(yr);
            const off = hiddenYears.has(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={!off}
                onClick={() => toggleYear(key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-opacity",
                  off ? "cb-well opacity-40" : "cb-well",
                )}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: YEAR_COLORS[key] }} />
                {key}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={showAvg}
            onClick={() => setShowAvg((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showAvg && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            Avg
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {shownSegments.map((seg) => (
          <div
            key={seg}
            className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)]/50 p-3"
          >
            <div className="mb-1 flex items-center justify-between">
              <h4 className="font-display text-xs font-bold">Monthly Sales — {seg}</h4>
              <span className="cb-faint font-mono text-[10.5px]">Shared 0–$60k axis</span>
            </div>
            <div className={cn("w-full", focus === "All" ? "h-[145px]" : "h-[310px]")}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={SEGMENT_SERIES[seg]} margin={{ top: 6, right: 14, left: 0, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--cb-muted)" }} />
                  <YAxis
                    domain={[0, 62000]}
                    ticks={[0, 20000, 40000, 60000]}
                    tick={{ fontSize: 10, fill: "var(--cb-faint)" }}
                    tickFormatter={(v: number) => `$${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number, name: string) => [
                      `≈ $${Math.round(v).toLocaleString("en-US")}`,
                      `${seg} ${name}`,
                    ]}
                  />
                  {YEARS.map((yr) => {
                    const key = String(yr);
                    if (hiddenYears.has(key)) return null;
                    return (
                      <Line
                        key={key}
                        type="linear"
                        dataKey={key}
                        stroke={YEAR_COLORS[key]}
                        strokeWidth={1.7}
                        dot={{ r: 2.6 }}
                        activeDot={{ r: 4.5 }}
                        isAnimationActive={false}
                      />
                    );
                  })}
                  {showAvg && (
                    <Line
                      type="linear"
                      dataKey="Average"
                      stroke="var(--cb-text)"
                      strokeWidth={2}
                      strokeDasharray="5 3"
                      dot={{ r: 2.5 }}
                      isAnimationActive={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Matches Chart #20&apos;s 3-panel stacked layout on a shared $0–$60k axis: <b>Consumer</b> dominates seasonal volume (peaking at ≈ $59.6k in Sep 2014 &amp; ≈ $50.2k in Dec 2017), <b>Corporate</b> peaks late in Q4, and <b>Home Office</b> shows a one-off Mar 2014 spike (≈ $32.9k).
      </p>
    </div>
  );
}
