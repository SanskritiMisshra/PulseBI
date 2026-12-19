import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import { SALES_MONTHLY_BY_YEAR } from "@/data/numbers";
import {
  SALES_MONTHLY_EQUITY_SERIES,
  SALES_SEASONAL_BENCHMARK_SERIES,
} from "@/data/interactiveChartsData";
import { DrawdownChart } from "@/components/ui/bjork-drawdown-chart";
import { cn } from "@/lib/utils";

const monthYearFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const fmtMonthlyUsd = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}k` : `$${Math.round(v)}`;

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
        data={SALES_MONTHLY_EQUITY_SERIES}
        benchmark={showAvg ? SALES_SEASONAL_BENCHMARK_SERIES : undefined}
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
