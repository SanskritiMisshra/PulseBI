import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Eye } from "lucide-react";
import {
  SALES_CATEGORY_MIX,
  SALES_DISCOUNT_LADDER,
  SALES_DISCOUNT_MIX,
  SALES_SEASONALITY,
  SALES_SEGMENTS,
  SALES_SUBCATEGORY_SHARE,
} from "@/data/numbers";
import { PROJECTS } from "@/data/projects";
import { ChartFrame } from "./ChartFrame";
import { SalesSubCategoryBrushPanel } from "@/components/charts/InteractiveScatterCharts";
import { SalesExploreDrawdownPanel } from "@/components/charts/InteractiveDrawdownCharts";
import { Land, Segmented } from "@/components/ui/corbel-primitives";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { cn } from "@/lib/utils";

const PIE_COLORS = ["#F59E0B", "#06B6D4", "#8B5CF6", "#10B981", "#F43F5E", "#3B82F6", "#EC4899", "#14B8A6", "#84CC16", "#A855F7", "#FB923C", "#64748B"];

export function SalesExplore() {
  const navigate = useNavigate();
  const [catMode, setCatMode] = useState<"count" | "share">("count");
  const [highlightLosses, setHighlightLosses] = useState(true);
  const [discChartType, setDiscChartType] = useState<"donut" | "bar">("donut");
  const [activeDisc, setActiveDisc] = useState<string | null>(null);
  const [segMode, setSegMode] = useState<"total" | "avg">("total");

  const activeDiscItem = SALES_DISCOUNT_MIX.find((d) => d.level === activeDisc);
  const recs = PROJECTS.sales.recommendations ?? [];

  return (
    <div className="grid gap-5">
      {/* Row 1: Category Mix Donut + Discount Ladder */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartFrame
          title="1. Category Mix (Order Lines)"
          source="Exact counts from notebook cell 'category_counts' (total = 9,994 lines)"
          project="sales"
          originalChartId="01"
          filenameBase="sales-category-mix"
          csvHeaders={["Category", "Order lines", "Share (%)"]}
          csvRows={SALES_CATEGORY_MIX.map((c) => [c.category, c.count, c.share])}
          controls={
            <Segmented
              small
              label="Category metric"
              value={catMode}
              onChange={(v) => setCatMode(v as "count" | "share")}
              items={[
                { id: "count", label: "Count" },
                { id: "share", label: "Percent" },
              ]}
            />
          }
          note="Office Supplies accounts for 60.3 % of order lines (6,026), driving store traffic — while Technology and Furniture carry higher average revenue."
        >
          <div className="grid items-center gap-4 sm:grid-cols-[240px_1fr]">
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[...SALES_CATEGORY_MIX]}
                    dataKey={catMode}
                    nameKey="category"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={3}
                    isAnimationActive={false}
                  >
                    {SALES_CATEGORY_MIX.map((entry, idx) => (
                      <Cell key={entry.category} fill={PIE_COLORS[idx]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--cb-float)",
                      border: "1px solid var(--cb-line-2)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                    formatter={(val: number) =>
                      catMode === "count" ? `${val.toLocaleString()} lines` : `${val}%`
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="m-0 grid list-none gap-2.5 p-0">
              {SALES_CATEGORY_MIX.map((c, idx) => (
                <li
                  key={c.category}
                  className="flex items-center justify-between rounded-xl bg-[var(--cb-well)] px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <span
                      className="h-3 w-3 rounded-[4px]"
                      style={{ background: PIE_COLORS[idx] }}
                    />
                    {c.category}
                  </span>
                  <span className="font-mono font-bold">
                    {catMode === "count" ? c.count.toLocaleString() : `${c.share}%`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ChartFrame>

        <ChartFrame
          title="4. Discount Ladder — Most Discounted Sub-Categories"
          source="Values ≈ read from chart 05 (Mean Discount per Sub-Category)"
          project="sales"
          originalChartId="05"
          filenameBase="sales-discount-ladder"
          csvHeaders={["Sub-Category", "Mean Discount (approx)", "Note"]}
          csvRows={SALES_DISCOUNT_LADDER.map((d) => [d.subCategory, d.pctLabel, d.note])}
          note={
            <>
              <strong>Md finding 3:</strong> &ldquo;…the most discounted lines are the weakest on profit.&rdquo; Every value shown here is an approximation read from chart 05 and marked <span className="font-mono font-bold">≈</span>. See <GlossaryTerm term="discount" /> and <GlossaryTerm term="profit margin" />.
            </>
          }
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...SALES_DISCOUNT_LADDER]}
                layout="vertical"
                margin={{ top: 8, right: 28, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis
                  type="number"
                  domain={[0, 0.45]}
                  tickFormatter={(v) => `≈${Math.round(v * 100)}%`}
                  stroke="var(--cb-faint)"
                  fontSize={11}
                />
                <YAxis type="category" dataKey="subCategory" stroke="var(--cb-muted)" fontSize={12} width={86} />
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => [`≈ ${Math.round(v * 100)} %`, "Mean discount"]}
                />
                <Bar dataKey="meanDiscount" radius={[0, 10, 10, 0]}>
                  {SALES_DISCOUNT_LADDER.map((entry, idx) => (
                    <Cell key={entry.subCategory} fill={idx === 2 ? "#F43F5E" : "#F59E0B"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>
      </div>

      {/* Row 2: 17 Sub-Category Order Share */}
      <ChartFrame
        title="2. Sub-Category Order Share (17 Lines)"
        source="Exact % from chart 03 (Order lines per sub-category; sum ≈ 99.94 % as given)"
        project="sales"
        originalChartId="03"
        filenameBase="sales-subcategory-order-share"
        csvHeaders={["Sub-Category", "Order Share (%)", "Loss-making overall (md §5.6)"]}
        csvRows={SALES_SUBCATEGORY_SHARE.map((s) => [s.subCategory, s.share, s.lossMaker ? "Yes" : "No"])}
        controls={
          <button
            type="button"
            aria-pressed={highlightLosses}
            onClick={() => setHighlightLosses((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm",
              highlightLosses && "border-[var(--cb-down)] text-[var(--cb-down)]",
            )}
          >
            <AlertTriangle size={12} />
            Highlight loss-makers
          </button>
        }
        note="Loss-making sub-categories (Tables, Bookcases, Supplies — highlighted in coral) come directly from md §5.6 rather than being computed from order counts."
      >
        <div className="h-[460px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...SALES_SUBCATEGORY_SHARE]}
              layout="vertical"
              margin={{ top: 4, right: 28, left: 18, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
              <XAxis
                type="number"
                tickFormatter={(v) => `${v}%`}
                stroke="var(--cb-faint)"
                fontSize={11}
              />
              <YAxis type="category" dataKey="subCategory" stroke="var(--cb-muted)" fontSize={11.5} width={96} />
              <Tooltip
                contentStyle={{
                  background: "var(--cb-float)",
                  border: "1px solid var(--cb-line-2)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(v: number) => [`${v} %`, "Order-line share"]}
              />
              <Bar dataKey="share" radius={[0, 8, 8, 0]}>
                {SALES_SUBCATEGORY_SHARE.map((item) => (
                  <Cell
                    key={item.subCategory}
                    fill={highlightLosses && item.lossMaker ? "#F43F5E" : "#F59E0B"}
                    fillOpacity={highlightLosses && item.lossMaker ? 1 : 0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartFrame>

      {/* Row 3: Discount Distribution (12 levels) */}
      <ChartFrame
        title="3. Discount Level Distribution (12 Tiers)"
        source="Notebook cell 'Discount Pie Plot' (chart 11)"
        project="sales"
        originalChartId="11"
        filenameBase="sales-discount-distribution"
        csvHeaders={["Discount Level", "Share of Lines (%)", "70–80% Tail"]}
        csvRows={SALES_DISCOUNT_MIX.map((d) => [d.level, d.share, d.highDiscount ? "Yes" : "No"])}
        controls={
          <Segmented
            small
            label="Discount chart type"
            value={discChartType}
            onChange={(v) => setDiscChartType(v as "donut" | "bar")}
            items={[
              { id: "donut", label: "Donut" },
              { id: "bar", label: "Bar" },
            ]}
          />
        }
        note="Click any slice or bar to inspect its exact share. The 70 % (4.18 %) and 80 % (3 %) slices combine for ≈ 7 % of order lines."
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--cb-down-soft)] px-3 py-1 text-xs font-bold text-[var(--cb-down)]">
            70–80 % slices: ≈ 7 % combined (4.18 % + 3 %)
          </span>
          {activeDiscItem && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
              {activeDiscItem.level} discount = {activeDiscItem.share} % of order lines
              <button
                type="button"
                onClick={() => setActiveDisc(null)}
                className="underline"
              >
                clear
              </button>
            </span>
          )}
        </div>

        <div className="h-[290px]">
          <ResponsiveContainer width="100%" height="100%">
            {discChartType === "donut" ? (
              <PieChart>
                <Pie
                  data={[...SALES_DISCOUNT_MIX]}
                  dataKey="share"
                  nameKey="level"
                  innerRadius={62}
                  outerRadius={112}
                  paddingAngle={1.5}
                  isAnimationActive={false}
                  onClick={(entry) => setActiveDisc(entry.level)}
                  className="cursor-pointer"
                >
                  {SALES_DISCOUNT_MIX.map((d, idx) => (
                    <Cell
                      key={d.level}
                      fill={d.highDiscount ? "#F43F5E" : PIE_COLORS[idx % PIE_COLORS.length]}
                      stroke={activeDisc === d.level ? "var(--cb-text)" : "none"}
                      strokeWidth={activeDisc === d.level ? 2.5 : 0}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => [`${v} %`, "Share of lines"]}
                />
              </PieChart>
            ) : (
              <BarChart
                data={[...SALES_DISCOUNT_MIX]}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis dataKey="level" stroke="var(--cb-muted)" fontSize={11} />
                <YAxis tickFormatter={(v) => `${v}%`} stroke="var(--cb-faint)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => [`${v} %`, "Share of lines"]}
                />
                <Bar
                  dataKey="share"
                  radius={[8, 8, 0, 0]}
                  onClick={(entry) => setActiveDisc(entry.level)}
                  className="cursor-pointer"
                >
                  {SALES_DISCOUNT_MIX.map((d) => (
                    <Cell key={d.level} fill={d.highDiscount ? "#F43F5E" : "#F59E0B"} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </ChartFrame>

      {/* Row 4: Segment Cards + Seasonality Calendar Strip */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Land i={3} className="cb-pane p-5" label="Segment performance">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold">5. Segment Cards (≈ Chart Values)</h2>
              <p className="cb-faint text-xs">Toggle Total vs Per-Transaction (charts 15 &amp; 16)</p>
            </div>
            <Segmented
              small
              label="Segment view"
              value={segMode}
              onChange={(v) => setSegMode(v as "total" | "avg")}
              items={[
                { id: "total", label: "Total" },
                { id: "avg", label: "Per transaction" },
              ]}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {SALES_SEGMENTS.map((seg) => {
              const highlight =
                (segMode === "total" && seg.segment === "Consumer") ||
                (segMode === "avg" && seg.segment === "Home Office");
              return (
                <div
                  key={seg.segment}
                  className={cn(
                    "rounded-2xl border p-4 transition-colors",
                    highlight
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--cb-line)] bg-[var(--cb-well)]",
                  )}
                >
                  <p className="font-display text-sm font-bold">{seg.segment}</p>
                  <div className="mt-3 grid gap-1.5">
                    <div>
                      <span className="cb-faint block text-[10.5px] uppercase">
                        {segMode === "total" ? "Total sales" : "Avg sales / line"}
                      </span>
                      <span className="font-display text-lg font-bold">
                        {segMode === "total" ? seg.totalSales : seg.avgSales}
                      </span>
                    </div>
                    <div>
                      <span className="cb-faint block text-[10.5px] uppercase">
                        {segMode === "total" ? "Total profit" : "Avg profit / line"}
                      </span>
                      <span className="font-display text-base font-bold text-[var(--accent)]">
                        {segMode === "total" ? seg.totalProfit : seg.avgProfit}
                      </span>
                    </div>
                  </div>
                  <p className="cb-muted mt-2.5 text-[11px] leading-snug">{seg.note}</p>
                </div>
              );
            })}
          </div>
        </Land>

        <Land i={4} className="cb-pane p-5" label="Seasonality calendar">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold">
                6. <GlossaryTerm term="seasonality">Seasonality</GlossaryTerm> Calendar (Categorical)
              </h2>
              <p className="cb-faint text-xs">
                Peak &amp; trough months from chart 19 (2014–2017) — categorical, no invented numbers
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/sales/gallery/19")}
              className="cb-btn cb-btn-sm"
            >
              Chart #19
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {SALES_SEASONALITY.map((m) => (
              <div
                key={m.month}
                className={cn(
                  "rounded-2xl border p-3",
                  m.state === "peak"
                    ? "border-[var(--cb-up)]/40 bg-[var(--cb-up-soft)] text-[var(--cb-up)]"
                    : m.state === "trough"
                      ? "border-[var(--cb-down)]/40 bg-[var(--cb-down-soft)] text-[var(--cb-down)]"
                      : "border-[var(--cb-line)] bg-[var(--cb-well)]",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold">{m.month}</span>
                  <span className="text-[10px] font-bold uppercase">{m.state}</span>
                </div>
                <p className="mt-1 text-[10.5px] opacity-85">{m.note}</p>
              </div>
            ))}
          </div>
        </Land>
      </div>

      {/* Interactive Bjork ScatterBrush: 17 Sub-Categories Sales vs Profit */}
      <Land i={5} className="cb-pane p-5 sm:p-6" label="Sub-category sales vs profit scatter brush">
        <SalesSubCategoryBrushPanel />
      </Land>

      {/* Interactive Bjork DrawdownChart: 48-Month Revenue & Seasonal Drawdowns */}
      <Land i={6} className="cb-pane p-5 sm:p-6" label="48-month revenue and seasonal drawdowns">
        <SalesExploreDrawdownPanel />
      </Land>

      {/* Recommendations Board */}
      <Land i={7} className="cb-pane p-5 sm:p-6" label="Business recommendations">
        <h2 className="font-display text-lg font-bold">Business Recommendations (md §7)</h2>
        <p className="cb-faint mt-0.5 text-xs">
          Each recommendation links directly to the supporting notebook visual(s).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {recs.map((r) => (
            <div
              key={r.area}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-4"
            >
              <div>
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                  {r.area}
                </span>
                <p className="mt-2.5 text-xs leading-relaxed">{r.text}</p>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2.5 text-xs">
                <span className="cb-faint font-mono text-[11px]">{r.evidence}</span>
                {r.charts?.[0] && (
                  <button
                    type="button"
                    onClick={() => navigate(`/sales/gallery/${r.charts![0]}`)}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                  >
                    <Eye size={12} />
                    Chart #{r.charts[0]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Land>
    </div>
  );
}
