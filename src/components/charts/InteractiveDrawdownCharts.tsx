import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, TrendingUp } from "lucide-react";
import {
  SALES_MONTHLY_BY_YEAR,
  SALES_REGION_AVG,
  SALES_STATE_AVG_BY_REGION,
  type UsRegion,
} from "@/data/numbers";
import { DrawdownChart, type EquityPoint } from "@/components/ui/bjork-drawdown-chart";
import { Segmented } from "@/components/ui/corbel-primitives";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const YEARS = [2014, 2015, 2016, 2017] as const;

const monthYearFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function buildMonthlyEquitySeries(): {
  monthly: EquityPoint[];
  seasonalAvg: EquityPoint[];
  yearlyOverlay: Record<string, number | string>[];
} {
  const avgByMonth = MONTHS.map((_, m) => {
    const sum = YEARS.reduce((acc, yr) => acc + (SALES_MONTHLY_BY_YEAR[yr][m] ?? 0), 0);
    return Math.round(sum / YEARS.length);
  });

  const monthly: EquityPoint[] = [];
  const seasonalAvg: EquityPoint[] = [];

  for (const yr of YEARS) {
    const arr = SALES_MONTHLY_BY_YEAR[yr];
    for (let m = 0; m < 12; m++) {
      const t = Date.UTC(yr, m, 15);
      monthly.push({ t, v: arr[m] ?? 0 });
      seasonalAvg.push({ t, v: avgByMonth[m] ?? 0 });
    }
  }

  const yearlyOverlay = MONTHS.map((label, m) => ({
    month: label,
    "2014": SALES_MONTHLY_BY_YEAR[2014][m] ?? 0,
    "2015": SALES_MONTHLY_BY_YEAR[2015][m] ?? 0,
    "2016": SALES_MONTHLY_BY_YEAR[2016][m] ?? 0,
    "2017": SALES_MONTHLY_BY_YEAR[2017][m] ?? 0,
    Average: avgByMonth[m] ?? 0,
  }));

  return { monthly, seasonalAvg, yearlyOverlay };
}

const { monthly: MONTHLY_SERIES, seasonalAvg: SEASONAL_BENCHMARK, yearlyOverlay: YEARLY_OVERLAY } =
  buildMonthlyEquitySeries();

const fmtMonthlyUsd = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}k` : `$${Math.round(v)}`;

/* =========================================================================
   SALES CHART #18 — Revenue & Seasonal Drawdowns Over Time (2014–2017)
   Addresses Review #2 (fixes '2014–2018' mislabel & daily noise via monthly resampling)
   ========================================================================= */
export function SalesTimelineDrawdownChart({ mode }: { mode: "card" | "stage" }) {
  const [showAvg, setShowAvg] = useState(true);
  const [selected, setSelected] = useState<number | null>(0);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DrawdownChart
          data={MONTHLY_SERIES}
          selected={0}
          hideChips
          seriesLabel="Monthly Sales"
          formatValue={fmtMonthlyUsd}
          formatTime={(t) => monthYearFmt.format(t)}
          height={186}
          tone="amber"
          ariaLabel="US Superstore monthly revenue and seasonal drawdowns (2014–2017)"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cb-warn)]">
          <AlertTriangle size={13} />
          Monthly resampled (Jan 2014 – Dec 2017 · fixes notebook&apos;s &ldquo;2014–2018&rdquo; label)
        </span>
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
          4-yr seasonal avg
        </button>
      </div>

      <DrawdownChart
        data={MONTHLY_SERIES}
        benchmark={showAvg ? SEASONAL_BENCHMARK : undefined}
        benchmarkLabel="4-yr monthly avg"
        seriesLabel="Monthly Sales"
        chipsLabel="Slumps"
        topN={3}
        selected={selected}
        onSelectedChange={setSelected}
        formatValue={fmtMonthlyUsd}
        formatTime={(t) => monthYearFmt.format(t)}
        height={380}
        tone="amber"
        ariaLabel="US Superstore monthly revenue timeline and deepest seasonal drawdowns from 2014 to 2017"
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Click slump chips (<code className="font-mono">1</code>–<code className="font-mono">3</code>) or scrub the timeline to inspect post-holiday revenue drops and recovery time. Monthly totals (<code className="font-mono">≈</code>) digitized from Chart #19 across 48 months (4-year sum ≈ $2.30M); switch to <b>Original PNG</b> for the raw daily mean plot.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #19 — Monthly Sales by Year & Seasonal Drawdowns
   Dual-mode: Bjork 48-Month Drawdown Timeline OR Multi-Year Overlay (2014–2017)
   ========================================================================= */
const YEAR_COLORS: Record<string, string> = {
  "2014": "#ef4444",
  "2015": "#3b82f6",
  "2016": "#10b981",
  "2017": "#a855f7",
};

export function SalesMonthlySeasonalityChart({ mode }: { mode: "card" | "stage" }) {
  const [view, setView] = useState<"drawdown" | "overlay">("drawdown");
  const [showAvg, setShowAvg] = useState(true);
  const [selected, setSelected] = useState<number | null>(0);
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
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DrawdownChart
          data={MONTHLY_SERIES}
          benchmark={SEASONAL_BENCHMARK}
          selected={0}
          hideChips
          seriesLabel="Monthly Sales"
          formatValue={fmtMonthlyUsd}
          formatTime={(t) => monthYearFmt.format(t)}
          height={186}
          tone="amber"
          ariaLabel="Monthly sales by year with seasonal drawdown curve"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <Segmented<"drawdown" | "overlay">
          small
          label="Seasonality chart mode"
          value={view}
          onChange={setView}
          items={[
            { id: "drawdown", label: "48-Mo Drawdown" },
            { id: "overlay", label: "Multi-Year Overlay" },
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
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: YEAR_COLORS[key] }}
                  />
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
            4-yr avg
          </button>
        </div>
      </div>

      {view === "drawdown" ? (
        <DrawdownChart
          data={MONTHLY_SERIES}
          benchmark={showAvg ? SEASONAL_BENCHMARK : undefined}
          benchmarkLabel="4-yr monthly avg"
          seriesLabel="Monthly Sales"
          chipsLabel="Slumps"
          topN={3}
          selected={selected}
          onSelectedChange={setSelected}
          formatValue={fmtMonthlyUsd}
          formatTime={(t) => monthYearFmt.format(t)}
          height={380}
          tone="amber"
          ariaLabel="48-month US Superstore revenue and seasonal drawdown timeline"
        />
      ) : (
        <div className="h-[360px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={YEARLY_OVERLAY} margin={{ top: 10, right: 18, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis dataKey="month" stroke="var(--cb-muted)" fontSize={11} />
              <YAxis
                tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                stroke="var(--cb-faint)"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--cb-float)",
                  border: "1px solid var(--cb-line-2)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(v: number) => [`≈ $${Math.round(v).toLocaleString("en-US")}`, ""]}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              {YEARS.map((yr) => {
                const key = String(yr);
                if (hiddenYears.has(key)) return null;
                return (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={YEAR_COLORS[key]}
                    strokeWidth={yr === 2017 ? 2.6 : 1.8}
                    dot={{ r: 3.5 }}
                    isAnimationActive={false}
                  />
                );
              })}
              {showAvg && (
                <Line
                  type="monotone"
                  dataKey="Average"
                  stroke="var(--cb-text)"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Peaks reliably in <b>Mar, Sep, Nov, Dec</b> and troughs in <b>Jan, Feb, Oct</b>; annual totals climb from ≈ $484k (2014) to ≈ $733k (2017, peaking at ≈ $118.4k in Nov 2017). All 48 monthly totals (<code className="font-mono">≈</code>) digitized from Chart #19.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #07 — Average Sales & Profit by Region (Bjork DrawdownChart)
   Shows each region's average line ticket & profit plus shortfall vs top region
   ========================================================================= */
const fmtDollar = (v: number) =>
  v < 0 ? `−$${Math.abs(v).toFixed(0)}` : `$${Math.round(v)}`;

export function SalesRegionDrawdownChart({ mode }: { mode: "card" | "stage" }) {
  const [metric, setMetric] = useState<"profit" | "sales">("profit");
  const [showOverlay, setShowOverlay] = useState(false);

  const ordered = useMemo(() => {
    const arr = [...SALES_REGION_AVG];
    arr.sort((a, b) =>
      metric === "profit" ? b.avgProfit - a.avgProfit : b.avgSales - a.avgSales,
    );
    return arr;
  }, [metric]);

  const series = useMemo<EquityPoint[]>(
    () => ordered.map((r, i) => ({ t: i * 86_400_000, v: metric === "profit" ? r.avgProfit : r.avgSales })),
    [metric, ordered],
  );

  const companion = useMemo<EquityPoint[]>(
    () => ordered.map((r, i) => ({ t: i * 86_400_000, v: metric === "profit" ? r.avgSales : r.avgProfit })),
    [metric, ordered],
  );

  const labels = useMemo(() => ordered.map((r) => r.region), [ordered]);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DrawdownChart
          data={series}
          xLabels={labels}
          episodeMode="gap"
          selected={0}
          hideChips
          seriesLabel="Avg Profit"
          formatValue={fmtDollar}
          height={186}
          tone="amber"
          ariaLabel="Average sales and profit by region drawdown view"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <Segmented<"profit" | "sales">
          small
          label="Primary regional metric"
          value={metric}
          onChange={setMetric}
          items={[
            { id: "profit", label: "Avg Profit (≈ $)" },
            { id: "sales", label: "Avg Sales (≈ $)" },
          ]}
        />

        <button
          type="button"
          aria-pressed={showOverlay}
          onClick={() => setShowOverlay((v) => !v)}
          className={cn(
            "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
            showOverlay && "border-[var(--accent)] text-[var(--accent)]",
          )}
        >
          <TrendingUp size={12} />
          Overlay {metric === "profit" ? "Avg Sales" : "Avg Profit"}
        </button>
      </div>

      <DrawdownChart
        data={series}
        benchmark={showOverlay ? companion : undefined}
        benchmarkLabel={metric === "profit" ? "Avg Sales (≈)" : "Avg Profit (≈)"}
        seriesLabel={metric === "profit" ? "Avg Profit (≈)" : "Avg Sales (≈)"}
        chipsLabel="Gap vs leader"
        xLabels={labels}
        episodeMode="gap"
        topN={2}
        defaultSelected={0}
        formatValue={fmtDollar}
        height={350}
        tone="amber"
        ariaLabel="Interactive drawdown chart comparing average sales and profit across West, East, South, and Central regions"
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SALES_REGION_AVG.map((r) => (
          <div
            key={r.region}
            className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-2 text-xs"
          >
            <p className="font-display font-bold">{r.region}</p>
            <p className="cb-muted mt-0.5 font-mono text-[11px]">
              Sales ≈ ${r.avgSales.toFixed(0)} · Profit{" "}
              <b className={r.region === "Central" ? "text-[var(--cb-down)]" : "text-[var(--cb-up)]"}>
                ≈ ${r.avgProfit.toFixed(1)}
              </b>
            </p>
          </div>
        ))}
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Regions ranked from leader to laggard. In <b>Avg Profit</b> mode, Central drops <b>≈ −49.4 %</b> below West (≈ $17.1 vs ≈ $33.8 per line); toggle <b>Avg Sales</b> to see South lead ticket size (≈ $242). Values (<code className="font-mono">≈</code>) read from Chart #07.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES CHART #08 — Average Sales & Profit by State, per Region
   Powered by Bjork DrawdownChart with Region tabs + Avg Sales / Avg Profit toggle
   ========================================================================= */
const REGIONS_LIST: ("All" | UsRegion)[] = ["All", "South", "West", "Central", "East"];

export function SalesStatePerRegionDrawdownChart({ mode }: { mode: "card" | "stage" }) {
  const [region, setRegion] = useState<"All" | UsRegion>("All");
  const [metric, setMetric] = useState<"profit" | "sales">("profit");
  const [showOverlay, setShowOverlay] = useState(false);

  const states = useMemo(() => {
    const list =
      region === "All"
        ? [...SALES_STATE_AVG_BY_REGION]
        : SALES_STATE_AVG_BY_REGION.filter((s) => s.region === region);
    // Keep alphabetical order within each region (matching Chart #08) so peaks & negative-profit dips pop cleanly
    return list;
  }, [region]);

  const series = useMemo<EquityPoint[]>(
    () =>
      states.map((s, i) => ({
        t: i * 86_400_000,
        v: metric === "profit" ? s.avgProfit : s.avgSales,
      })),
    [metric, states],
  );

  const companion = useMemo<EquityPoint[]>(
    () =>
      states.map((s, i) => ({
        t: i * 86_400_000,
        v: metric === "profit" ? s.avgSales : s.avgProfit,
      })),
    [metric, states],
  );

  const xLabels = useMemo(() => states.map((s) => s.abbr), [states]);
  const fullLabels = useMemo(() => states.map((s) => `${s.state} (${s.region})`), [states]);

  const lossStatesCount = useMemo(
    () => states.filter((s) => s.avgProfit < 0).length,
    [states],
  );

  if (mode === "card") {
    const cardSeries = SALES_STATE_AVG_BY_REGION.map((s, i) => ({
      t: i * 86_400_000,
      v: s.avgProfit,
    }));
    const cardLabels = SALES_STATE_AVG_BY_REGION.map((s) => s.abbr);
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DrawdownChart
          data={cardSeries}
          xLabels={cardLabels}
          episodeMode="gap"
          selected={0}
          hideChips
          seriesLabel="Avg Profit"
          formatValue={fmtDollar}
          height={186}
          tone="amber"
          ariaLabel="Average sales and profit by state per region drawdown chart"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        {/* Region filter pills */}
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter states by region">
          {REGIONS_LIST.map((r) => {
            const on = region === r;
            const count =
              r === "All"
                ? SALES_STATE_AVG_BY_REGION.length
                : SALES_STATE_AVG_BY_REGION.filter((s) => s.region === r).length;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                onClick={() => setRegion(r)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  on
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "cb-well cb-muted hover:text-[var(--cb-text)]",
                )}
              >
                {r} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Segmented<"profit" | "sales">
            small
            label="State metric"
            value={metric}
            onChange={setMetric}
            items={[
              { id: "profit", label: "Avg Profit (≈ $)" },
              { id: "sales", label: "Avg Sales (≈ $)" },
            ]}
          />
          <button
            type="button"
            aria-pressed={showOverlay}
            onClick={() => setShowOverlay((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              showOverlay && "border-[var(--accent)] text-[var(--accent)]",
            )}
          >
            <TrendingUp size={12} />
            Overlay {metric === "profit" ? "Sales" : "Profit"}
          </button>
        </div>
      </div>

      <DrawdownChart
        key={`${region}-${metric}`}
        data={series}
        benchmark={showOverlay ? companion : undefined}
        benchmarkLabel={metric === "profit" ? "Avg Sales (≈)" : "Avg Profit (≈)"}
        seriesLabel={metric === "profit" ? "Avg Profit (≈)" : "Avg Sales (≈)"}
        chipsLabel="Steepest dips"
        xLabels={xLabels}
        tooltipLabels={fullLabels}
        episodeMode="gap"
        topN={3}
        defaultSelected={0}
        formatValue={fmtDollar}
        height={370}
        tone="amber"
        ariaLabel={`Interactive drawdown chart of average ${metric} by state in ${region} region`}
      />

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        <b>{lossStatesCount}</b> of {states.length} states in this view average a net loss (e.g. Ohio, Colorado, North Carolina, Tennessee, Pennsylvania, Illinois, Texas). Switch to <b>Avg Sales</b> inside <b>West</b> or <b>East</b> to inspect small-sample outliers Wyoming (≈ $1,603) and Vermont (≈ $812). Values (<code className="font-mono">≈</code>) read from Chart #08.
      </p>
    </div>
  );
}

/* =========================================================================
   EXPLORE PANEL — 48-Month Revenue & Seasonal Drawdowns (Sales Explore)
   ========================================================================= */
export function SalesExploreDrawdownPanel() {
  const [showAvg, setShowAvg] = useState(true);
  const total2014 = useMemo(() => SALES_MONTHLY_BY_YEAR[2014].reduce((a, b) => a + b, 0), []);
  const total2017 = useMemo(() => SALES_MONTHLY_BY_YEAR[2017].reduce((a, b) => a + b, 0), []);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold">
            48-Month Revenue Curve &amp; Seasonal Drawdowns (2014–2017)
          </h3>
          <p className="cb-faint text-xs">
            YoY climb from ≈ ${(total2014 / 1000).toFixed(0)}k (2014) to ≈ ${(total2017 / 1000).toFixed(0)}k (2017) · click slump chips 1–3 to inspect post-holiday troughs &amp; recovery.
          </p>
        </div>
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
          4-yr seasonal avg
        </button>
      </div>

      <DrawdownChart
        data={MONTHLY_SERIES}
        benchmark={showAvg ? SEASONAL_BENCHMARK : undefined}
        benchmarkLabel="4-yr monthly avg"
        seriesLabel="Monthly Sales"
        chipsLabel="Slumps"
        topN={3}
        defaultSelected={0}
        formatValue={fmtMonthlyUsd}
        formatTime={(t) => monthYearFmt.format(t)}
        height={350}
        tone="amber"
        ariaLabel="48-month US Superstore revenue and seasonal drawdown timeline"
      />
    </div>
  );
}
