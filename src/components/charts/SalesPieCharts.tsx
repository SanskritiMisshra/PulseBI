import { useMemo, useState } from "react";
import { AlertTriangle, Flame, Layers } from "lucide-react";
import { SALES_CATEGORY_MIX, SALES_DISCOUNT_MIX, SALES_SUBCATEGORY_SHARE } from "@/data/numbers";
import { Segmented } from "@/components/ui/corbel-primitives";
import { InteractivePieChart, type PieDatum } from "./InteractivePieChart";
import { cn } from "@/lib/utils";

/* =========================================================================
   SALES CHART #01 — Category Distribution (Order Lines)
   Exact values from df['Category'].value_counts() (9,994 rows)
   ========================================================================= */
const CATEGORY_META: Record<string, { color: string; detail: string; badge?: string; tone?: PieDatum["badgeTone"] }> = {
  "Office Supplies": {
    color: "#2a6f9a",
    detail: "6,026 order lines — drives transaction volume (Binders, Paper, Storage, Art).",
    badge: "Top volume",
    tone: "good",
  },
  Furniture: {
    color: "#df7659",
    detail: "2,121 order lines — strong revenue from Chairs, but Tables & Bookcases run at a net loss.",
    badge: "Margin risk",
    tone: "warn",
  },
  Technology: {
    color: "#2f9a7e",
    detail: "1,847 order lines — fewest transactions yet highest ticket & profit leaders (Phones, Copiers).",
    badge: "High ticket",
    tone: "good",
  },
};

export function SalesCategoryPieChart({ mode }: { mode: "card" | "stage" }) {
  const data = useMemo<PieDatum[]>(
    () =>
      SALES_CATEGORY_MIX.map((row) => {
        const meta = CATEGORY_META[row.category] ?? { color: "#64748b", detail: "" };
        return {
          id: row.category,
          label: row.category,
          value: row.count,
          pctLabel: `${row.share.toFixed(1)} %`,
          subValue: `${row.count.toLocaleString("en-US")} lines`,
          detail: meta.detail,
          badge: meta.badge,
          badgeTone: meta.tone,
          color: meta.color,
        };
      }),
    [],
  );

  return (
    <InteractivePieChart
      mode={mode}
      ariaLabel="Interactive pie chart of order line share by product category"
      data={data}
      centerTop="9,994"
      centerLabel="Order lines"
      centerSub="Exact value_counts()"
      controls={
        <span className="cb-muted inline-flex items-center gap-1.5 text-xs font-semibold">
          <Layers size={13} className="text-[var(--accent)]" />
          3 Categories · 9,994 order lines (exact)
        </span>
      }
      footerNote={
        <span className="cb-faint">
          Source: <code className="font-mono">df[&apos;Category&apos;].value_counts()</code> — counts order lines, not dollar revenue. Compare with #02 Sunburst to see revenue shift toward Technology.
        </span>
      }
    />
  );
}

/* =========================================================================
   SALES CHART #03 — Order Lines per Sub-Category (All 17 Sub-Categories)
   Exact percentages from chart #03 (md §5.5) + real US Superstore parent mapping
   ========================================================================= */
type ParentCategory = "All" | "Office Supplies" | "Furniture" | "Technology";

const SUBCAT_PARENT: Record<string, Exclude<ParentCategory, "All">> = {
  Binders: "Office Supplies",
  Paper: "Office Supplies",
  Furnishings: "Furniture",
  Phones: "Technology",
  Storage: "Office Supplies",
  Art: "Office Supplies",
  Accessories: "Technology",
  Chairs: "Furniture",
  Appliances: "Office Supplies",
  Labels: "Office Supplies",
  Tables: "Furniture",
  Envelopes: "Office Supplies",
  Bookcases: "Furniture",
  Fasteners: "Office Supplies",
  Supplies: "Office Supplies",
  Machines: "Technology",
  Copiers: "Technology",
};

const SUBCAT_COLORS = [
  "#2a6f9a",
  "#3d84b0",
  "#cf8a32",
  "#2f9a7e",
  "#5a9bc8",
  "#78b2db",
  "#46b094",
  "#e09f46",
  "#8ec3ea",
  "#9fd0ee",
  "#df5a4f", // Tables (loss-maker)
  "#6b8ca4",
  "#e06c5f", // Bookcases (loss-maker)
  "#8aa3b8",
  "#c94a42", // Supplies (loss-maker)
  "#68c4aa",
  "#1e7a62",
];

const SUBCAT_NOTES: Record<string, string> = {
  Binders: "Most frequent order line (15.2 %) and highest average discount (≈ 37 %).",
  Paper: "Second highest order volume (13.7 %) — steady high-frequency office staple.",
  Furnishings: "Highest transaction volume inside Furniture.",
  Phones: "Top Technology sub-category by order volume and major revenue driver.",
  Tables: "Unprofitable overall (md §5.6) — heavy average discount (≈ 26 %) drives net loss.",
  Bookcases: "Unprofitable overall (md §5.6) — average discount ≈ 21 % erodes margin.",
  Supplies: "Unprofitable overall (md §5.6) despite modest order share.",
  Machines: "Rare high-ticket line (1.15 %) heavily discounted (≈ 31 %) with near-zero net profit.",
  Copiers: "Rarest line (0.68 %) yet highest mean profit per order line (chart #04).",
};

export function SalesSubCategoryPieChart({ mode }: { mode: "card" | "stage" }) {
  const [catFilter, setCatFilter] = useState<ParentCategory>("All");
  const [grouping, setGrouping] = useState<"top8" | "all">("top8");
  const [spotlightLoss, setSpotlightLoss] = useState(false);

  const data = useMemo<PieDatum[]>(() => {
    const filtered = SALES_SUBCATEGORY_SHARE.map((row, idx) => ({
      ...row,
      parent: SUBCAT_PARENT[row.subCategory] ?? "Office Supplies",
      color: row.lossMaker ? "#e15249" : (SUBCAT_COLORS[idx % SUBCAT_COLORS.length] ?? "#2a6f9a"),
    })).filter((r) => catFilter === "All" || r.parent === catFilter);

    // On card mode or "top8" when not spotlighting loss-makers and showing All, group tail cleanly
    const shouldGroup =
      catFilter === "All" && !spotlightLoss && (mode === "card" || grouping === "top8");

    if (shouldGroup && filtered.length > 8) {
      const top = filtered.slice(0, 8);
      const rest = filtered.slice(8);
      const restShare = rest.reduce((s, r) => s + r.share, 0);
      return [
        ...top.map((r) => ({
          id: r.subCategory,
          label: r.subCategory,
          value: r.share,
          pctLabel: `${r.share} %`,
          subValue: r.parent,
          detail: SUBCAT_NOTES[r.subCategory] ?? `${r.parent} sub-category.`,
          badge: r.lossMaker ? "Loss-maker" : undefined,
          badgeTone: r.lossMaker ? ("danger" as const) : undefined,
          color: r.color,
          highlight: r.lossMaker,
        })),
        {
          id: "other-9",
          label: `Other ${rest.length} sub-categories`,
          value: Number(restShare.toFixed(2)),
          pctLabel: `${restShare.toFixed(1)} %`,
          subValue: "Includes Tables, Bookcases, Supplies, Copiers",
          detail:
            "Switch to 'All 17' or click 'Loss-makers' to inspect Tables (3.19%), Bookcases (2.28%), Supplies (1.9%), Machines (1.15%), and Copiers (0.68%).",
          badge: "9 lines",
          badgeTone: "neutral",
          color: "#94a3b8",
          highlight: false,
        },
      ];
    }

    return filtered.map((r) => ({
      id: r.subCategory,
      label: r.subCategory,
      value: r.share,
      pctLabel: `${r.share} %`,
      subValue: r.parent,
      detail: SUBCAT_NOTES[r.subCategory] ?? `${r.parent} sub-category.`,
      badge: r.lossMaker ? "Loss-maker" : r.subCategory === "Copiers" ? "Top margin" : undefined,
      badgeTone: r.lossMaker
        ? ("danger" as const)
        : r.subCategory === "Copiers"
          ? ("good" as const)
          : undefined,
      color: r.color,
      highlight: r.lossMaker,
    }));
  }, [catFilter, grouping, mode, spotlightLoss]);

  const totalPct = useMemo(
    () => data.reduce((s, d) => s + d.value, 0),
    [data],
  );

  const lossShare = useMemo(
    () =>
      SALES_SUBCATEGORY_SHARE.filter((r) => r.lossMaker).reduce((s, r) => s + r.share, 0),
    [],
  );

  return (
    <InteractivePieChart
      mode={mode}
      ariaLabel="Interactive pie chart of order line share across all 17 sub-categories"
      data={data}
      centerTop={
        spotlightLoss
          ? `${lossShare.toFixed(2)} %`
          : catFilter === "All"
            ? "17 lines"
            : `${totalPct.toFixed(1)} %`
      }
      centerLabel={
        spotlightLoss
          ? "3 Loss-makers"
          : catFilter === "All"
            ? "Sub-categories"
            : catFilter
      }
      centerSub={
        spotlightLoss
          ? "Tables · Bookcases · Supplies"
          : "Order-line share (not $)"
      }
      spotlightActive={spotlightLoss}
      controls={
        <>
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filter by category">
            {(["All", "Office Supplies", "Furniture", "Technology"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={catFilter === cat}
                onClick={() => setCatFilter(cat)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  catFilter === cat
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "cb-well cb-muted hover:text-[var(--cb-text)]",
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {catFilter === "All" && !spotlightLoss && (
            <Segmented<"top8" | "all">
              small
              label="Slice grouping"
              value={grouping}
              onChange={setGrouping}
              items={[
                { id: "top8", label: "Top 8 + Other" },
                { id: "all", label: "All 17" },
              ]}
            />
          )}

          <button
            type="button"
            aria-pressed={spotlightLoss}
            onClick={() => {
              setSpotlightLoss((v) => !v);
              if (!spotlightLoss) {
                setCatFilter("All");
                setGrouping("all");
              }
            }}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              spotlightLoss && "border-[var(--cb-down)] bg-[var(--cb-down-soft)] text-[var(--cb-down)]",
            )}
          >
            <AlertTriangle size={12} />
            Loss-makers (3)
          </button>
        </>
      }
      footerNote={
        <span className="inline-flex flex-wrap items-center gap-1.5 text-[var(--cb-warn)]">
          <AlertTriangle size={13} className="flex-none" />
          <span>
            <b>Audit correction:</b> Original notebook titled this chart &ldquo;Total Sales&rdquo;, but plotted <code className="font-mono">Sub-Category.value_counts()</code> (order-line share). All 17 percentages are exact from chart #03.
          </span>
        </span>
      }
    />
  );
}

/* =========================================================================
   SALES CHART #11 — Discount Level Mix (All 12 Discrete Tiers)
   Exact percentages from chart #11 (md §5.10) with corrected 0% label
   ========================================================================= */
const DISCOUNT_COLORS = [
  "#2f9a7e", // 0% — healthy full price
  "#2a6f9a", // 20% — standard promo
  "#e15249", // 70% — deep clearance tail
  "#b91c1c", // 80% — extreme clearance tail
  "#5a9bc8", // 30%
  "#cf8a32", // 40%
  "#e07a3d", // 60%
  "#6cc0a8", // 10%
  "#d99b43", // 50%
  "#8ec3ea", // 15%
  "#94a3b8", // 32%
  "#64748b", // 45%
];

export function SalesDiscountPieChart({ mode }: { mode: "card" | "stage" }) {
  const [bucketMode, setBucketMode] = useState<"buckets" | "all12">("all12");
  const [spotlightTail, setSpotlightTail] = useState(false);

  const data = useMemo<PieDatum[]>(() => {
    const useBuckets = mode === "stage" && bucketMode === "buckets" && !spotlightTail;

    if (useBuckets) {
      const noDisc = SALES_DISCOUNT_MIX.find((d) => d.level === "0%")?.share ?? 48.0;
      const tail = SALES_DISCOUNT_MIX.filter((d) => d.highDiscount).reduce((s, d) => s + d.share, 0);
      const mid = Number((100 - noDisc - tail).toFixed(2));
      return [
        {
          id: "full-price",
          label: "Full price (0 %)",
          value: noDisc,
          pctLabel: `${noDisc.toFixed(1)} %`,
          subValue: "≈ 4,800 lines",
          detail: "Nearly half of all US Superstore order lines sell with zero discount.",
          badge: "Healthy",
          badgeTone: "good",
          color: "#2f9a7e",
          highlight: false,
        },
        {
          id: "moderate",
          label: "Moderate tiers (10–60 %)",
          value: mid,
          pctLabel: `${mid.toFixed(1)} %`,
          subValue: "Led by 20 % (36.6 %)",
          detail: "Dominated by standard 20 % promotions (36.6 %, ≈ 3,650 lines) plus smaller 10–60 % tiers.",
          badge: "9 tiers",
          badgeTone: "neutral",
          color: "#2a6f9a",
          highlight: false,
        },
        {
          id: "clearance-tail",
          label: "Deep clearance (70–80 %)",
          value: Number(tail.toFixed(2)),
          pctLabel: `${tail.toFixed(2)} %`,
          subValue: "4.18 % at 70% · 3.0 % at 80%",
          detail: "Mostly low-ticket order lines (< $500) where extreme clearance wipes out store profit.",
          badge: "Margin killer",
          badgeTone: "danger",
          color: "#e15249",
          highlight: true,
        },
      ];
    }

    // Card mode groups tiny <1.5% tiers into "Other 6 tiers" for instant readability
    if (mode === "card") {
      const major = SALES_DISCOUNT_MIX.slice(0, 6);
      const minor = SALES_DISCOUNT_MIX.slice(6);
      const minorSum = minor.reduce((s, d) => s + d.share, 0);
      return [
        ...major.map((d, idx) => ({
          id: d.level,
          label: `${d.level} discount`,
          value: d.share,
          pctLabel: `${d.share} %`,
          subValue: "approxLines" in d && d.approxLines ? `≈ ${d.approxLines.toLocaleString()} lines` : undefined,
          color: DISCOUNT_COLORS[idx] ?? "#64748b",
          highlight: d.highDiscount,
        })),
        {
          id: "other-tiers",
          label: `Other ${minor.length} tiers`,
          value: Number(minorSum.toFixed(2)),
          pctLabel: `${minorSum.toFixed(1)} %`,
          color: "#94a3b8",
          highlight: false,
        },
      ];
    }

    return SALES_DISCOUNT_MIX.map((d, idx) => ({
      id: d.level,
      label: d.level === "0%" ? "0 % (No discount)" : `${d.level} discount`,
      value: d.share,
      pctLabel: `${d.share} %`,
      subValue:
        "approxLines" in d && d.approxLines
          ? `≈ ${d.approxLines.toLocaleString("en-US")} lines`
          : undefined,
      detail:
        d.level === "0%"
          ? "Nearly half of order lines sell at full list price."
          : d.level === "20%"
            ? "Most common promotional tier — accounts for more than a third of all transactions."
            : d.highDiscount
              ? "Deep clearance tier overwhelmingly applied to low-value order lines — wipes out margin (md §5.10)."
              : `Minor discrete discount tier (${d.level}).`,
      badge:
        d.level === "0%"
          ? "Full price"
          : d.highDiscount
            ? "70–80% tail"
            : d.level === "20%"
              ? "Standard promo"
              : undefined,
      badgeTone:
        d.level === "0%"
          ? "good"
          : d.highDiscount
            ? "danger"
            : "neutral",
      color: DISCOUNT_COLORS[idx] ?? "#64748b",
      highlight: d.highDiscount,
    }));
  }, [bucketMode, mode, spotlightTail]);

  return (
    <InteractivePieChart
      mode={mode}
      ariaLabel="Interactive pie chart of order line share across 12 discount tiers"
      data={data}
      centerTop={spotlightTail ? "7.18 %" : "48.0 %"}
      centerLabel={spotlightTail ? "70–80 % tail" : "0 % discount"}
      centerSub={spotlightTail ? "4.18 % + 3.00 % clearance" : "36.6 % at 20 % tier"}
      spotlightActive={spotlightTail}
      controls={
        <>
          <Segmented<"all12" | "buckets">
            small
            label="Discount grouping"
            value={spotlightTail ? "all12" : bucketMode}
            onChange={(v) => {
              setSpotlightTail(false);
              setBucketMode(v);
            }}
            items={[
              { id: "all12", label: "All 12 tiers" },
              { id: "buckets", label: "3 Strategic Buckets" },
            ]}
          />
          <button
            type="button"
            aria-pressed={spotlightTail}
            onClick={() => setSpotlightTail((v) => !v)}
            className={cn(
              "cb-btn cb-btn-sm h-7 px-2.5 text-[11px]",
              spotlightTail && "border-[var(--cb-down)] bg-[var(--cb-down-soft)] text-[var(--cb-down)]",
            )}
          >
            <Flame size={12} />
            Spotlight 70–80 % tail
          </button>
        </>
      }
      footerNote={
        <span className="cb-faint">
          Exact shares from chart #11 across 12 discrete discount levels (typo <code className="font-mono">&apos;o% Discount&apos;</code> from the original notebook corrected to <code className="font-mono">0 %</code>). Line counts marked <code className="font-mono">≈</code> are read from chart #12.
        </span>
      }
    />
  );
}
