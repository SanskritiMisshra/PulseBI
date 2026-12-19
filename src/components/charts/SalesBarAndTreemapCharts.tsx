import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, ArrowLeft, ChevronRight } from "lucide-react";
import {
  SALES_CITY_TREEMAP,
  SALES_MEAN_DISCOUNT_ALL,
  SALES_SEGMENT_NUMERIC,
  SALES_SUBCAT_BY_REGION,
  SALES_SUBCAT_TOTAL_MEAN,
} from "@/data/interactiveChartsData";
import { SALES_REGION_AVG, SALES_STATE_AVG_BY_REGION, type UsRegion } from "@/data/numbers";
import { Segmented } from "@/components/ui/corbel-primitives";
import { cn } from "@/lib/utils";

const TOOLTIP_STYLE = {
  background: "var(--cb-float)",
  border: "1px solid var(--cb-line-2)",
  borderRadius: "12px",
  fontSize: "12px",
  color: "var(--cb-text)",
};

/* =========================================================================
   SALES #04 — Total & Mean Profit and Sales per Sub-Category (Grouped Bars)
   Faithful to `04_total_and_mean_profit_sales_by_subcategory.png`
   ========================================================================= */
export function SalesTotalMeanBarsChart({ mode }: { mode: "card" | "stage" }) {
  const [panel, setPanel] = useState<"both" | "total" | "mean">("both");
  const [sortBy, setSortBy] = useState<"az" | "sales" | "profit">("az");
  const [onlyLoss, setOnlyLoss] = useState(false);

  const data = useMemo(() => {
    const base = onlyLoss
      ? SALES_SUBCAT_TOTAL_MEAN.filter((d) => d.lossMaker)
      : [...SALES_SUBCAT_TOTAL_MEAN];
    if (sortBy === "sales") return base.sort((a, b) => b.totalSales - a.totalSales);
    if (sortBy === "profit") return base.sort((a, b) => b.totalProfit - a.totalProfit);
    return base;
  }, [onlyLoss, sortBy]);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...SALES_SUBCAT_TOTAL_MEAN]} margin={{ top: 10, right: 6, left: -16, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis dataKey="subCategory" tick={false} axisLine={{ stroke: "var(--cb-line-2)" }} height={8} />
            <YAxis tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} stroke="var(--cb-faint)" fontSize={9} />
            <ReferenceLine y={0} stroke="var(--cb-line-2)" />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number, name: string) => [`≈ $${Math.round(v).toLocaleString()}`, name]}
            />
            <Bar dataKey="totalProfit" name="Total Profit" fill="#3274a1" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="totalSales" name="Total Sales" fill="#e1812c" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  const renderPanel = (kind: "total" | "mean", height: number) => (
    <div className="min-w-0">
      <p className="mb-1.5 text-center font-display text-xs font-bold">
        {kind === "total"
          ? "Total Profit and Sales per Sub-Category"
          : "Mean Profit and Sales per Sub-Category"}
      </p>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 44 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis
              dataKey="subCategory"
              stroke="var(--cb-muted)"
              fontSize={10}
              interval={0}
              angle={-45}
              textAnchor="end"
            />
            <YAxis
              stroke="var(--cb-faint)"
              fontSize={10}
              tickFormatter={(v: number) =>
                kind === "total" ? `${Math.round(v / 1000)}k` : `$${Math.round(v)}`
              }
            />
            <ReferenceLine y={0} stroke="var(--cb-line-2)" />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number, name: string) => [`≈ $${Math.round(v).toLocaleString()}`, name]}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} verticalAlign="top" />
            <Bar
              dataKey={kind === "total" ? "totalProfit" : "meanProfit"}
              name="Profit"
              fill="#3274a1"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey={kind === "total" ? "totalSales" : "meanSales"}
              name="Sales"
              fill="#e1812c"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <Segmented<"both" | "total" | "mean">
          small
          label="Sub-category panel view"
          value={panel}
          onChange={setPanel}
          items={[
            { id: "both", label: "Side-by-side" },
            { id: "total", label: "Total only" },
            { id: "mean", label: "Mean only" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <Segmented<"az" | "sales" | "profit">
            small
            label="Sort order"
            value={sortBy}
            onChange={setSortBy}
            items={[
              { id: "az", label: "A–Z" },
              { id: "sales", label: "By Sales" },
              { id: "profit", label: "By Profit" },
            ]}
          />
          <button
            type="button"
            aria-pressed={onlyLoss}
            onClick={() => setOnlyLoss((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              onlyLoss && "border-[var(--cb-down)] bg-[var(--cb-down-soft)] text-[var(--cb-down)]",
            )}
          >
            <AlertTriangle size={12} />
            Loss-makers (3)
          </button>
        </div>
      </div>

      {panel === "both" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {renderPanel("total", 300)}
          {renderPanel("mean", 300)}
        </div>
      ) : (
        renderPanel(panel, 350)
      )}

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Blue = Profit, Orange = Sales (matching Chart #04). Tables (≈ −$17.7k), Bookcases (≈ −$3.5k), and Supplies (≈ −$1.2k) run at a net loss; Copiers lead mean profit (≈ $818/line).
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #05 — Mean Discount per Sub-Category (Bar Chart)
   Faithful to `05_mean_discount_by_subcategory.png`
   ========================================================================= */
export function SalesMeanDiscountBarChart({ mode }: { mode: "card" | "stage" }) {
  const [sortBy, setSortBy] = useState<"az" | "desc">("az");
  const [highlightHigh, setHighlightHigh] = useState(true);

  const data = useMemo(() => {
    const list = [...SALES_MEAN_DISCOUNT_ALL];
    if (sortBy === "desc") list.sort((a, b) => b.discount - a.discount);
    return list;
  }, [sortBy]);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...SALES_MEAN_DISCOUNT_ALL]} margin={{ top: 10, right: 6, left: -16, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis dataKey="subCategory" tick={false} axisLine={{ stroke: "var(--cb-line-2)" }} height={8} />
            <YAxis tickFormatter={(v: number) => `${Math.round(v * 100)}%`} stroke="var(--cb-faint)" fontSize={9} domain={[0, 0.4]} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number) => [`≈ ${(v * 100).toFixed(1)} %`, "Mean discount"]}
            />
            <Bar dataKey="discount" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {SALES_MEAN_DISCOUNT_ALL.map((d) => (
                <Cell key={d.subCategory} fill={d.discount >= 0.2 ? "#f43f5e" : "#93c5db"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <Segmented<"az" | "desc">
          small
          label="Discount bar sort"
          value={sortBy}
          onChange={setSortBy}
          items={[
            { id: "az", label: "Notebook A–Z" },
            { id: "desc", label: "Highest first" },
          ]}
        />
        <button
          type="button"
          aria-pressed={highlightHigh}
          onClick={() => setHighlightHigh((v) => !v)}
          className={cn(
            "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
            highlightHigh && "border-[var(--cb-down)] bg-[var(--cb-down-soft)] text-[var(--cb-down)]",
          )}
        >
          <AlertTriangle size={12} />
          Highlight ≥ 20 %
        </button>
      </div>

      <div className="h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 48 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis
              dataKey="subCategory"
              stroke="var(--cb-muted)"
              fontSize={10.5}
              interval={0}
              angle={-42}
              textAnchor="end"
            />
            <YAxis
              stroke="var(--cb-faint)"
              fontSize={10.5}
              domain={[0, 0.4]}
              tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
            />
            <ReferenceLine y={0.2} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: "20% danger line", position: "insideTopRight", fill: "#f43f5e", fontSize: 10 }} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number) => [`≈ ${(v * 100).toFixed(1)} %`, "Mean Discount"]}
            />
            <Bar dataKey="discount" radius={[5, 5, 0, 0]} isAnimationActive={false}>
              {data.map((d) => (
                <Cell
                  key={d.subCategory}
                  fill={highlightHigh && d.discount >= 0.2 ? "#f43f5e" : "#93c5db"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Values (<code className="font-mono">≈</code>) read from Chart #05. Binders (≈ 37 %), Machines (≈ 31 %), Tables (≈ 26 %), and Bookcases (≈ 21 %) sit above the 20 % line and suffer the sharpest profit erosion.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #06 — Sub-Category Order Counts by Region (Grouped Bar Chart)
   Faithful to `06_subcategory_orders_by_region.png`
   ========================================================================= */
const REGION_COLORS: Record<UsRegion, string> = {
  South: "#3274a1",
  West: "#e1812c",
  Central: "#3a923a",
  East: "#c03d3e",
};
const REGION_ORDER: UsRegion[] = ["South", "West", "Central", "East"];

export function SalesSubCatByRegionChart({ mode }: { mode: "card" | "stage" }) {
  const [hidden, setHidden] = useState<Set<UsRegion>>(() => new Set());
  const toggleRegion = (r: UsRegion) => {
    setHidden((cur) => {
      const next = new Set(cur);
      if (next.has(r)) next.delete(r);
      else if (next.size < 3) next.add(r);
      return next;
    });
  };

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...SALES_SUBCAT_BY_REGION]} margin={{ top: 10, right: 6, left: -16, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis dataKey="subCategory" tick={false} axisLine={{ stroke: "var(--cb-line-2)" }} height={8} />
            <YAxis stroke="var(--cb-faint)" fontSize={9} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            {REGION_ORDER.map((r) => (
              <Bar key={r} dataKey={r} fill={REGION_COLORS[r]} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <span className="cb-muted text-xs font-semibold">Toggle regions to compare:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {REGION_ORDER.map((r) => {
            const off = hidden.has(r);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={!off}
                onClick={() => toggleRegion(r)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-opacity",
                  off ? "cb-well opacity-40" : "cb-well",
                )}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: REGION_COLORS[r] }} />
                {r}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...SALES_SUBCAT_BY_REGION]} margin={{ top: 10, right: 12, left: -4, bottom: 48 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis
              dataKey="subCategory"
              stroke="var(--cb-muted)"
              fontSize={10}
              interval={0}
              angle={-38}
              textAnchor="end"
            />
            <YAxis stroke="var(--cb-faint)" fontSize={10.5} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number, name: string) => [`≈ ${v} lines`, name]} />
            {REGION_ORDER.map((r) =>
              hidden.has(r) ? null : (
                <Bar key={r} dataKey={r} fill={REGION_COLORS[r]} radius={[3, 3, 0, 0]} isAnimationActive={false} />
              ),
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Exact Seaborn grouped bar order from Chart #06. West and East lead order volume in nearly every sub-category; South consistently trails.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #07 — Average Sales & Profit by Region (FAITHFUL Grouped Bar Chart)
   Matches `07_avg_sales_profit_by_region.png` (Central, East, South, West)
   ========================================================================= */
const REGION_BAR_DATA = (["Central", "East", "South", "West"] as const).map((reg) => {
  const row = SALES_REGION_AVG.find((r) => r.region === reg)!;
  return {
    region: reg,
    avgSales: row.avgSales,
    avgProfit: row.avgProfit,
    marginPct: Number(((row.avgProfit / row.avgSales) * 100).toFixed(1)),
  };
});

export function SalesAvgRegionBarsChart({ mode }: { mode: "card" | "stage" }) {
  const [focusRegion, setFocusRegion] = useState<string | null>(null);

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={REGION_BAR_DATA} margin={{ top: 12, right: 8, left: -14, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis dataKey="region" stroke="var(--cb-muted)" fontSize={9.5} />
            <YAxis stroke="var(--cb-faint)" fontSize={9} domain={[0, 260]} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number, name: string) => [`≈ $${v.toFixed(1)}`, name]}
            />
            <Bar dataKey="avgSales" name="Sales" fill="#3274a1" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="avgProfit" name="Profit" fill="#e1812c" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGION_BAR_DATA.map((r) => (
            <button
              key={r.region}
              type="button"
              aria-pressed={focusRegion === r.region}
              onClick={() => setFocusRegion((cur) => (cur === r.region ? null : r.region))}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                focusRegion === r.region
                  ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                  : "cb-well cb-muted hover:text-[var(--cb-text)]",
              )}
            >
              {r.region} · {r.marginPct}% margin
            </button>
          ))}
        </div>
        <span className="cb-faint text-[11px]">Click a region pill to spotlight</span>
      </div>

      <div className="h-[310px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={REGION_BAR_DATA} margin={{ top: 10, right: 16, left: 0, bottom: 8 }} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis dataKey="region" stroke="var(--cb-muted)" fontSize={12} />
            <YAxis stroke="var(--cb-faint)" fontSize={11} domain={[0, 260]} tickFormatter={(v: number) => `$${v}`} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number, name: string) => [`≈ $${v.toFixed(1)}`, name]}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} verticalAlign="top" />
            <Bar dataKey="avgSales" name="Avg Sales" fill="#3274a1" radius={[6, 6, 0, 0]} isAnimationActive={false}>
              {REGION_BAR_DATA.map((r) => (
                <Cell
                  key={r.region}
                  fill="#3274a1"
                  fillOpacity={focusRegion && focusRegion !== r.region ? 0.28 : 1}
                />
              ))}
            </Bar>
            <Bar dataKey="avgProfit" name="Avg Profit" fill="#e1812c" radius={[6, 6, 0, 0]} isAnimationActive={false}>
              {REGION_BAR_DATA.map((r) => (
                <Cell
                  key={r.region}
                  fill="#e1812c"
                  fillOpacity={focusRegion && focusRegion !== r.region ? 0.28 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Faithful interactive grouped bars from Chart #07: South posts the highest average ticket (≈ $242), West (≈ $34) and East (≈ $32) lead average profit per line, and Central trails at roughly half (≈ $17).
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #08 — Average Sales & Profit by State, per Region (FAITHFUL 2×2 Grouped Bars)
   Matches `08_avg_sales_profit_by_state_per_region.png`
   ========================================================================= */
const REGIONS_2X2: UsRegion[] = ["South", "West", "Central", "East"];

export function SalesStatePerRegionBarsChart({ mode }: { mode: "card" | "stage" }) {
  const [view, setView] = useState<"2x2" | UsRegion>("2x2");
  const [sharedScale, setSharedScale] = useState(true);

  if (mode === "card") {
    const westData = SALES_STATE_AVG_BY_REGION.filter((s) => s.region === "West");
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={westData} margin={{ top: 10, right: 6, left: -16, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
            <XAxis dataKey="abbr" stroke="var(--cb-muted)" fontSize={8.5} interval={0} />
            <YAxis stroke="var(--cb-faint)" fontSize={8.5} />
            <ReferenceLine y={0} stroke="var(--cb-line-2)" />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number, name: string) => [`≈ $${Math.round(v)}`, name]}
            />
            <Bar dataKey="avgSales" name="Sales" fill="#3274a1" radius={[2, 2, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="avgProfit" name="Profit" fill="#e1812c" radius={[2, 2, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  const renderRegionPanel = (reg: UsRegion, height: number, compactLabels: boolean) => {
    const rows = SALES_STATE_AVG_BY_REGION.filter((s) => s.region === reg);
    return (
      <div
        key={reg}
        className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] p-2.5"
      >
        <div className="mb-1 flex items-center justify-between px-1">
          <span className="font-display text-xs font-bold">
            Average Sales &amp; Profit — {reg}
          </span>
          <button
            type="button"
            onClick={() => setView(view === reg ? "2x2" : reg)}
            className="cb-faint text-[10.5px] font-semibold hover:text-[var(--cb-text)]"
          >
            {view === reg ? "← All 4" : "Zoom →"}
          </button>
        </div>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 6, right: 8, left: -8, bottom: compactLabels ? 18 : 34 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis
                dataKey={compactLabels ? "abbr" : "state"}
                stroke="var(--cb-muted)"
                fontSize={compactLabels ? 9 : 10}
                interval={0}
                angle={compactLabels ? 0 : -32}
                textAnchor={compactLabels ? "middle" : "end"}
              />
              <YAxis
                stroke="var(--cb-faint)"
                fontSize={9.5}
                domain={sharedScale ? [-100, 1650] : ["auto", "auto"]}
              />
              <ReferenceLine y={0} stroke="var(--cb-line-2)" />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelFormatter={(_, payload) =>
                  (payload?.[0]?.payload as { state?: string } | undefined)?.state ?? ""
                }
                formatter={(v: number, name: string) => [`≈ $${Math.round(v)}`, name]}
              />
              <Bar dataKey="avgSales" name="Avg Sales" fill="#3274a1" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="avgProfit" name="Avg Profit" fill="#e1812c" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex flex-wrap items-center gap-1">
          {(["2x2", ...REGIONS_2X2] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={view === opt}
              onClick={() => setView(opt)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                view === opt
                  ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                  : "cb-well cb-muted hover:text-[var(--cb-text)]",
              )}
            >
              {opt === "2x2" ? "2×2 All Regions" : opt}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={sharedScale}
          onClick={() => setSharedScale((v) => !v)}
          className={cn(
            "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
            sharedScale && "border-[var(--accent)] text-[var(--accent)]",
          )}
        >
          Shared Y-scale (0–1650)
        </button>
      </div>

      {view === "2x2" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {REGIONS_2X2.map((r) => renderRegionPanel(r, 170, true))}
        </div>
      ) : (
        renderRegionPanel(view, 320, false)
      )}

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Faithful 2×2 regional grouped bars from Chart #08 (Blue = Avg Sales, Orange = Avg Profit). Toggle <b>Shared Y-scale</b> off to zoom in on negative-profit states (Ohio, Colorado, NC, TN, PA, TX, IL) without Wyoming/Vermont dwarfing the axis.
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #09 — City-Wise Sales Treemap (Interactive Click-to-Drill Treemap)
   Faithful to `09_citywise_sales_treemap.png`
   ========================================================================= */
interface RectTile<T> {
  item: T;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Clean slice-and-dice recursive treemap layout (zero overlap, exact proportional area). */
function layoutTreemap<T extends { value: number }>(
  items: T[],
  x: number,
  y: number,
  w: number,
  h: number,
): RectTile<T>[] {
  const sorted = [...items].filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const out: RectTile<T>[] = [];

  function partition(list: T[], rx: number, ry: number, rw: number, rh: number) {
    if (!list.length) return;
    if (list.length === 1) {
      out.push({ item: list[0]!, x: rx, y: ry, w: rw, h: rh });
      return;
    }
    const total = list.reduce((s, d) => s + d.value, 0) || 1;
    let acc = 0;
    let split = 1;
    for (let i = 0; i < list.length - 1; i++) {
      acc += list[i]!.value;
      split = i + 1;
      if (acc >= total * 0.45) break;
    }
    const left = list.slice(0, split);
    const right = list.slice(split);
    const frac = left.reduce((s, d) => s + d.value, 0) / total;

    if (rw >= rh) {
      const lw = rw * frac;
      partition(left, rx, ry, lw, rh);
      partition(right, rx + lw, ry, rw - lw, rh);
    } else {
      const lh = rh * frac;
      partition(left, rx, ry, rw, lh);
      partition(right, rx, ry + lh, rw, rh - lh);
    }
  }

  partition(sorted, x, y, w, h);
  return out;
}

export function SalesCityTreemapChart({ mode }: { mode: "card" | "stage" }) {
  const [activeState, setActiveState] = useState<string | null>(null);
  const [hovered, setHovered] = useState<{ label: string; sales: number; parent?: string } | null>(null);

  const selectedObj = useMemo(
    () => (activeState ? SALES_CITY_TREEMAP.find((s) => s.state === activeState) ?? null : null),
    [activeState],
  );

  const tiles = useMemo(() => {
    if (selectedObj) {
      return layoutTreemap(
        selectedObj.cities.map((c) => ({
          id: c.city,
          label: c.city,
          value: c.sales,
          color: selectedObj.color,
          parent: selectedObj.state,
        })),
        0,
        0,
        100,
        100,
      );
    }
    return layoutTreemap(
      SALES_CITY_TREEMAP.map((s) => ({
        id: s.state,
        label: s.state,
        value: s.totalSales,
        color: s.color,
        topCity: s.cities[0]?.city ?? "",
      })),
      0,
      0,
      100,
      100,
    );
  }, [selectedObj]);

  const totalShown = useMemo(
    () => tiles.reduce((s, t) => s + t.item.value, 0) || 1,
    [tiles],
  );

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[12px]">
          {tiles.map((t) => (
            <div
              key={t.item.id}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                width: `${t.w}%`,
                height: `${t.h}%`,
                background: t.item.color,
              }}
              className="absolute border border-[var(--cb-surface)] p-1.5 text-white transition-opacity hover:opacity-90"
              title={`${t.item.label}: ≈ $${t.item.value.toLocaleString()}`}
            >
              {t.w > 13 && t.h > 16 && (
                <div className="truncate font-display text-[10px] font-bold leading-tight drop-shadow-sm">
                  {t.item.label}
                </div>
              )}
              {t.w > 16 && t.h > 28 && (
                <div className="truncate font-mono text-[9px] opacity-90">
                  ${Math.round(t.item.value / 1000)}k
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] pb-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveState(null)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors",
              selectedObj
                ? "cb-well cb-muted hover:text-[var(--cb-text)]"
                : "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]",
            )}
          >
            {selectedObj && <ArrowLeft size={12} />}
            All US States
          </button>
          {selectedObj && (
            <>
              <ChevronRight size={13} className="cb-faint" />
              <span
                className="rounded-full px-2.5 py-1 text-white"
                style={{ background: selectedObj.color }}
              >
                {selectedObj.state} (≈ ${Math.round(selectedObj.totalSales / 1000)}k)
              </span>
            </>
          )}
        </div>
        <span className="cb-faint text-xs">
          {hovered
            ? `${hovered.label}: ≈ $${hovered.sales.toLocaleString()} (${((hovered.sales / totalShown) * 100).toFixed(1)}%)`
            : selectedObj
              ? "Hover cities to inspect · Click 'All US States' to zoom out"
              : "Click any State tile to drill into its cities"}
        </span>
      </div>

      <div
        className="relative h-[340px] w-full overflow-hidden rounded-[16px] border border-[var(--cb-line)]"
        onMouseLeave={() => setHovered(null)}
      >
        {tiles.map((t) => {
          const share = ((t.item.value / totalShown) * 100).toFixed(1);
          const canDrill = !selectedObj;
          return (
            <button
              key={t.item.id}
              type="button"
              onMouseEnter={() =>
                setHovered({
                  label: t.item.label,
                  sales: t.item.value,
                  parent: "parent" in t.item ? t.item.parent : undefined,
                })
              }
              onClick={() => {
                if (canDrill) setActiveState(t.item.id);
              }}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                width: `${t.w}%`,
                height: `${t.h}%`,
                background: t.item.color,
              }}
              className={cn(
                "absolute flex flex-col items-start justify-start overflow-hidden border-[1.5px] border-[var(--cb-surface)] p-2 text-left text-white transition-all hover:brightness-110 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white",
                canDrill ? "cursor-pointer" : "cursor-default",
              )}
            >
              {t.w > 9 && t.h > 11 && (
                <span className="w-full truncate font-display text-xs font-bold leading-tight drop-shadow-sm">
                  {t.item.label}
                </span>
              )}
              {t.w > 11 && t.h > 20 && (
                <span className="font-mono text-[10.5px] opacity-90">
                  ≈ ${Math.round(t.item.value / 1000)}k · {share}%
                </span>
              )}
              {t.w > 18 && t.h > 32 && "topCity" in t.item && t.item.topCity && (
                <span className="mt-auto rounded-md bg-black/20 px-1.5 py-0.5 text-[10px] font-medium">
                  Top: {t.item.topCity}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Faithful Plotly-style State → City treemap from Chart #09. Top metros: NYC (≈ $256k), Los Angeles (≈ $176k), Seattle (≈ $120k), San Francisco (≈ $113k), and Philadelphia (≈ $109k).
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #14 — Segment Sales Treemap (Faithful 3-Block Squarify Treemap)
   Matches `14_segment_sales_treemap.png`
   ========================================================================= */
export function SalesSegmentTreemapChart({ mode }: { mode: "card" | "stage" }) {
  const [active, setActive] = useState<string | null>(null);
  const totalSales = SALES_SEGMENT_NUMERIC.reduce((s, d) => s + d.totalSales, 0);

  const tiles = useMemo(
    () =>
      layoutTreemap(
        SALES_SEGMENT_NUMERIC.map((s) => ({
          id: s.segment,
          value: s.totalSales,
          ...s,
        })),
        0,
        0,
        100,
        100,
      ),
    [],
  );

  const focused = SALES_SEGMENT_NUMERIC.find((s) => s.segment === active) ?? null;

  if (mode === "card") {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[12px]">
          {tiles.map((t) => (
            <div
              key={t.item.id}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                width: `${t.w}%`,
                height: `${t.h}%`,
                background: t.item.treemapColor,
              }}
              className="absolute flex flex-col items-center justify-center border border-[var(--cb-surface)] p-2 text-center text-white"
            >
              <span className="font-display text-xs font-bold drop-shadow-sm">{t.item.segment}</span>
              <span className="font-mono text-[10px] opacity-90">
                {((t.item.totalSales / totalSales) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="relative h-[300px] w-full overflow-hidden rounded-[16px] border border-[var(--cb-line)]">
        {tiles.map((t) => {
          const share = ((t.item.totalSales / totalSales) * 100).toFixed(1);
          const on = active === t.item.segment;
          return (
            <button
              key={t.item.id}
              type="button"
              onMouseEnter={() => setActive(t.item.segment)}
              onClick={() => setActive((cur) => (cur === t.item.segment ? null : t.item.segment))}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                width: `${t.w}%`,
                height: `${t.h}%`,
                background: t.item.treemapColor,
              }}
              className={cn(
                "absolute flex flex-col items-center justify-center border-2 border-[var(--cb-surface)] p-4 text-center text-white transition-all",
                active && !on ? "opacity-60" : "hover:brightness-105",
              )}
            >
              <span className="font-display text-lg font-bold drop-shadow-sm sm:text-xl">
                {t.item.segment}
              </span>
              <span className="mt-1 font-mono text-sm font-bold">
                ≈ ${(t.item.totalSales / 1_000_000).toFixed(2)}M · {share}%
              </span>
              <span className="mt-0.5 text-xs opacity-85">
                Avg ≈ ${t.item.avgSales.toFixed(0)}/line · Profit ≈ ${(t.item.totalProfit / 1000).toFixed(0)}k
              </span>
            </button>
          );
        })}
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        {focused
          ? `${focused.segment}: ≈ $${(focused.totalSales / 1_000_000).toFixed(2)}M total sales (≈ $${focused.avgSales.toFixed(2)}/line), ≈ $${(focused.totalProfit / 1000).toFixed(1)}k total profit (≈ $${focused.avgProfit.toFixed(2)}/line).`
          : "Faithful Squarify treemap from Chart #14: Consumer accounts for ≈ 50.6 % of revenue, Corporate ≈ 30.7 %, and Home Office ≈ 18.7 %."}
      </p>
    </div>
  );
}

/* =========================================================================
   SALES #15 & #16 — Two-Panel Segment Bars (Total vs Average Sales / Profit)
   Faithful to `15_segment_sales_bars.png` and `16_segment_profit_bars.png`
   ========================================================================= */
function SegmentDualBars({
  mode,
  kind,
}: {
  mode: "card" | "stage";
  kind: "sales" | "profit";
}) {
  const [hoveredSeg, setHoveredSeg] = useState<string | null>(null);
  const isSales = kind === "sales";
  const fill = isSales ? "#9be7ff" : "#fecaca";
  const stroke = isSales ? "#4f46e5" : "#dc2626";

  const totalKey = isSales ? "totalSales" : "totalProfit";
  const avgKey = isSales ? "avgSales" : "avgProfit";

  if (mode === "card") {
    return (
      <div
        className="relative grid aspect-[16/10] w-full grid-cols-2 gap-1 overflow-hidden rounded-[18px] border border-[var(--cb-line)] bg-[var(--cb-surface)] px-2 pb-1 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...SALES_SEGMENT_NUMERIC]} margin={{ top: 10, right: 4, left: -18, bottom: 2 }}>
            <XAxis dataKey="segment" tick={{ fontSize: 8 }} stroke="var(--cb-faint)" interval={0} />
            <YAxis tick={false} width={22} axisLine={false} />
            <Bar dataKey={totalKey} fill={fill} stroke={stroke} strokeWidth={1.5} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...SALES_SEGMENT_NUMERIC]} margin={{ top: 10, right: 4, left: -18, bottom: 2 }}>
            <XAxis dataKey="segment" tick={{ fontSize: 8 }} stroke="var(--cb-faint)" interval={0} />
            <YAxis tick={false} width={22} axisLine={false} />
            <Bar dataKey={avgKey} fill={fill} stroke={stroke} strokeWidth={1.5} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  const fmtTotal = (v: number) =>
    isSales ? `≈ $${(v / 1_000_000).toFixed(2)}M` : `≈ $${Math.round(v / 1000)}k`;
  const fmtAvg = (v: number) => `≈ $${v.toFixed(isSales ? 0 : 1)}`;

  return (
    <div className="flex w-full flex-col gap-3 rounded-[22px] border border-[var(--cb-line)] bg-[var(--cb-surface)] p-4 sm:p-5">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Left: Total */}
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] p-3">
          <p className="mb-2 text-center font-display text-xs font-bold">
            Total {isSales ? "Sales" : "Profit"} of Each Segment
          </p>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...SALES_SEGMENT_NUMERIC]}
                margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                onMouseLeave={() => setHoveredSeg(null)}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis dataKey="segment" stroke="var(--cb-muted)" fontSize={11} />
                <YAxis
                  stroke="var(--cb-faint)"
                  fontSize={10.5}
                  tickFormatter={(v: number) =>
                    isSales ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`
                  }
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [fmtTotal(v), `Total ${kind}`]} />
                <Bar
                  dataKey={totalKey}
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                  onMouseEnter={(d) => setHoveredSeg(String(d.segment))}
                >
                  {SALES_SEGMENT_NUMERIC.map((s) => (
                    <Cell
                      key={s.segment}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={hoveredSeg === s.segment ? 2.5 : 1.5}
                      fillOpacity={hoveredSeg && hoveredSeg !== s.segment ? 0.4 : 0.9}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Average */}
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] p-3">
          <p className="mb-2 text-center font-display text-xs font-bold">
            Average {isSales ? "Sales" : "Profit"} of Each Segment
          </p>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...SALES_SEGMENT_NUMERIC]}
                margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                onMouseLeave={() => setHoveredSeg(null)}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis dataKey="segment" stroke="var(--cb-muted)" fontSize={11} />
                <YAxis stroke="var(--cb-faint)" fontSize={10.5} tickFormatter={(v: number) => `$${v}`} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [fmtAvg(v), `Avg ${kind}/line`]} />
                <Bar
                  dataKey={avgKey}
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                  onMouseEnter={(d) => setHoveredSeg(String(d.segment))}
                >
                  {SALES_SEGMENT_NUMERIC.map((s) => (
                    <Cell
                      key={s.segment}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={hoveredSeg === s.segment ? 2.5 : 1.5}
                      fillOpacity={hoveredSeg && hoveredSeg !== s.segment ? 0.4 : 0.9}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="border-t border-[var(--cb-line)] pt-2.5 text-[11.5px] text-[var(--cb-faint)]">
        Hover any bar to highlight the exact ranking inversion across both panels: Consumer leads total {kind} (
        {isSales ? "≈ $1.16M" : "≈ $134k"}), while Home Office leads per-transaction average (
        {isSales ? "≈ $241" : "≈ $34"}).
      </p>
    </div>
  );
}

export function SalesSegmentSalesBarsChart({ mode }: { mode: "card" | "stage" }) {
  return <SegmentDualBars mode={mode} kind="sales" />;
}

export function SalesSegmentProfitBarsChart({ mode }: { mode: "card" | "stage" }) {
  return <SegmentDualBars mode={mode} kind="profit" />;
}
