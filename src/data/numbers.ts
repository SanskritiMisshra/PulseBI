/**
 * Single source of truth for all verified numbers from Project.md §21 and the three write-ups.
 * Values flagged `approx: true` were read from charts and MUST always render with `≈`.
 */

/* =========================================================================
   21.1 SALES — US Superstore (9,994 × 21; 11 columns kept after cleaning)
   ========================================================================= */
export const SALES_DESCRIBE = [
  { stat: "count", sales: 9994, discount: 9994, profit: 9994, quantity: 9994 },
  { stat: "mean", sales: 229.858001, discount: 0.156203, profit: 28.656896, quantity: 3.789574 },
  { stat: "std", sales: 623.245101, discount: 0.206452, profit: 234.260108, quantity: 2.22511 },
  { stat: "min", sales: 0.444, discount: 0, profit: -6599.978, quantity: 1 },
  { stat: "25%", sales: 17.28, discount: 0, profit: 1.72875, quantity: 2 },
  { stat: "50%", sales: 54.49, discount: 0.2, profit: 8.6665, quantity: 3 },
  { stat: "75%", sales: 209.94, discount: 0.2, profit: 29.364, quantity: 5 },
  { stat: "max", sales: 22638.48, discount: 0.8, profit: 8399.976, quantity: 14 },
] as const;

export const SALES_CATEGORY_MIX = [
  { category: "Office Supplies", count: 6026, share: 60.3, source: "Notebook cell 'category_counts'" },
  { category: "Furniture", count: 2121, share: 21.2, source: "Notebook cell 'category_counts'" },
  { category: "Technology", count: 1847, share: 18.5, source: "Notebook cell 'category_counts'" },
] as const;

export const SALES_SUBCATEGORY_SHARE = [
  { subCategory: "Binders", share: 15.2, lossMaker: false },
  { subCategory: "Paper", share: 13.7, lossMaker: false },
  { subCategory: "Furnishings", share: 9.58, lossMaker: false },
  { subCategory: "Phones", share: 8.9, lossMaker: false },
  { subCategory: "Storage", share: 8.47, lossMaker: false },
  { subCategory: "Art", share: 7.96, lossMaker: false },
  { subCategory: "Accessories", share: 7.75, lossMaker: false },
  { subCategory: "Chairs", share: 6.17, lossMaker: false },
  { subCategory: "Appliances", share: 4.66, lossMaker: false },
  { subCategory: "Labels", share: 3.64, lossMaker: false },
  { subCategory: "Tables", share: 3.19, lossMaker: true },
  { subCategory: "Envelopes", share: 2.54, lossMaker: false },
  { subCategory: "Bookcases", share: 2.28, lossMaker: true },
  { subCategory: "Fasteners", share: 2.17, lossMaker: false },
  { subCategory: "Supplies", share: 1.9, lossMaker: true },
  { subCategory: "Machines", share: 1.15, lossMaker: false },
  { subCategory: "Copiers", share: 0.68, lossMaker: false },
] as const;

export interface SalesSunburstNode {
  subCategory: string;
  category: "Technology" | "Furniture" | "Office Supplies";
  /** Chart-read total sales in $k from chart #04 (verified against exact dataset mean $229.86 × 9,994 = $2.297M) */
  approxSalesK: number;
  /** Chart-read total profit in $k from chart #04 (verified against exact dataset mean $28.66 × 9,994 = $286.4k) */
  approxProfitK: number;
  /** Exact order-line share (%) from chart #03 */
  orderSharePct: number;
  lossMaker: boolean;
  approx: true;
  note: string;
}

/**
 * Hierarchical Category → Sub-Category data for Chart #02 Sunburst.
 * Dollar totals are read from chart #04 and MUST render with `≈`; orderSharePct values are exact from chart #03.
 */
export const SALES_SUNBURST_NODES: readonly SalesSunburstNode[] = [
  // Technology (≈ $836k sales · ≈ 36.4 % of sales · 18.5 % of order lines)
  { subCategory: "Phones", category: "Technology", approxSalesK: 330, approxProfitK: 44.5, orderSharePct: 8.9, lossMaker: false, approx: true, note: "Largest sub-category by dollar sales; healthy profit contributor." },
  { subCategory: "Machines", category: "Technology", approxSalesK: 189, approxProfitK: 3.4, orderSharePct: 1.15, lossMaker: false, approx: true, note: "High revenue per unit, but ≈ 31 % mean discount leaves almost zero profit." },
  { subCategory: "Accessories", category: "Technology", approxSalesK: 167, approxProfitK: 41.9, orderSharePct: 7.75, lossMaker: false, approx: true, note: "Strong margin line with broad transaction volume." },
  { subCategory: "Copiers", category: "Technology", approxSalesK: 150, approxProfitK: 55.6, orderSharePct: 0.68, lossMaker: false, approx: true, note: "Rarest sub-category (0.68 % of orders) yet #1 in total and mean profit." },

  // Furniture (≈ $742k sales · ≈ 32.3 % of sales · 21.2 % of order lines)
  { subCategory: "Chairs", category: "Furniture", approxSalesK: 328, approxProfitK: 26.6, orderSharePct: 6.17, lossMaker: false, approx: true, note: "Revenue anchor for Furniture; profitable despite moderate discounting." },
  { subCategory: "Tables", category: "Furniture", approxSalesK: 207, approxProfitK: -17.7, orderSharePct: 3.19, lossMaker: true, approx: true, note: "Worst overall loss-maker — ≈ 26 % mean discount erases margin on high sales." },
  { subCategory: "Bookcases", category: "Furniture", approxSalesK: 115, approxProfitK: -3.5, orderSharePct: 2.28, lossMaker: true, approx: true, note: "Unprofitable overall (≈ 21 % mean discount)." },
  { subCategory: "Furnishings", category: "Furniture", approxSalesK: 92, approxProfitK: 13.1, orderSharePct: 9.58, lossMaker: false, approx: true, note: "Highest transaction volume in Furniture with steady positive profit." },

  // Office Supplies (≈ $719k sales · ≈ 31.3 % of sales · 60.3 % of order lines)
  { subCategory: "Storage", category: "Office Supplies", approxSalesK: 224, approxProfitK: 21.3, orderSharePct: 8.47, lossMaker: false, approx: true, note: "Top revenue generator inside Office Supplies." },
  { subCategory: "Binders", category: "Office Supplies", approxSalesK: 203, approxProfitK: 30.2, orderSharePct: 15.2, lossMaker: false, approx: true, note: "#1 by order count (15.2 %) and highest mean discount (≈ 37 %)." },
  { subCategory: "Appliances", category: "Office Supplies", approxSalesK: 108, approxProfitK: 18.1, orderSharePct: 4.66, lossMaker: false, approx: true, note: "Solid mid-tier Office Supplies revenue and profit." },
  { subCategory: "Paper", category: "Office Supplies", approxSalesK: 78, approxProfitK: 34.1, orderSharePct: 13.7, lossMaker: false, approx: true, note: "#2 by order count with very high profit margin." },
  { subCategory: "Supplies", category: "Office Supplies", approxSalesK: 47, approxProfitK: -1.2, orderSharePct: 1.9, lossMaker: true, approx: true, note: "Unprofitable overall — one of the 3 net loss-making lines." },
  { subCategory: "Art", category: "Office Supplies", approxSalesK: 27, approxProfitK: 6.5, orderSharePct: 7.96, lossMaker: false, approx: true, note: "High transaction volume, small average ticket." },
  { subCategory: "Envelopes", category: "Office Supplies", approxSalesK: 16.5, approxProfitK: 7.0, orderSharePct: 2.54, lossMaker: false, approx: true, note: "Small revenue share, strong profit margin." },
  { subCategory: "Labels", category: "Office Supplies", approxSalesK: 12.5, approxProfitK: 5.5, orderSharePct: 3.64, lossMaker: false, approx: true, note: "Low-price staple with healthy margin." },
  { subCategory: "Fasteners", category: "Office Supplies", approxSalesK: 3.0, approxProfitK: 0.9, orderSharePct: 2.17, lossMaker: false, approx: true, note: "Smallest sub-category by total dollar sales." },
] as const;

export const SALES_DISCOUNT_MIX = [
  { level: "0%", share: 48.0, approxLines: 4800, highDiscount: false },
  { level: "20%", share: 36.6, approxLines: 3650, highDiscount: false },
  { level: "70%", share: 4.18, highDiscount: true },
  { level: "80%", share: 3.0, highDiscount: true },
  { level: "30%", share: 2.27, highDiscount: false },
  { level: "40%", share: 2.06, highDiscount: false },
  { level: "60%", share: 1.38, highDiscount: false },
  { level: "10%", share: 0.941, highDiscount: false },
  { level: "50%", share: 0.66, highDiscount: false },
  { level: "15%", share: 0.52, highDiscount: false },
  { level: "32%", share: 0.27, highDiscount: false },
  { level: "45%", share: 0.11, highDiscount: false },
] as const;

/** Approx mean discounts read from chart 05 — MUST display with ≈ */
export const SALES_DISCOUNT_LADDER = [
  { subCategory: "Binders", meanDiscount: 0.37, pctLabel: "≈ 37 %", approx: true, note: "Highest average discount" },
  { subCategory: "Machines", meanDiscount: 0.31, pctLabel: "≈ 31 %", approx: true, note: "High sales, near-zero profit" },
  { subCategory: "Tables", meanDiscount: 0.26, pctLabel: "≈ 26 %", approx: true, note: "Largest overall loss-maker" },
  { subCategory: "Bookcases", meanDiscount: 0.21, pctLabel: "≈ 21 %", approx: true, note: "Unprofitable overall" },
] as const;

/** Approx segment figures from md §5.11 & §6 — MUST display with ≈ */
export const SALES_SEGMENTS = [
  {
    segment: "Consumer",
    totalSales: "≈ $1.16M",
    totalProfit: "≈ $134k",
    avgSales: "≈ $224",
    avgProfit: "≈ $26",
    note: "Largest volume & total revenue; strongest seasonal spikes.",
    approx: true,
  },
  {
    segment: "Corporate",
    totalSales: "≈ $0.71M",
    totalProfit: "≈ $92k",
    avgSales: "≈ $233",
    avgProfit: "≈ $30.5",
    note: "Mid-tier total revenue; steady business-driven demand.",
    approx: true,
  },
  {
    segment: "Home Office",
    totalSales: "≈ $0.43M",
    totalProfit: "≈ $60k",
    avgSales: "≈ $241",
    avgProfit: "≈ $34",
    note: "Highest average sales and profit per transaction.",
    approx: true,
  },
] as const;

/** Categorical seasonality strip (no invented monthly figures) */
export const SALES_SEASONALITY = [
  { month: "Jan", state: "trough" as const, note: "Post-holiday slowdown" },
  { month: "Feb", state: "trough" as const, note: "Lowest average month" },
  { month: "Mar", state: "peak" as const, note: "Q1 demand spike" },
  { month: "Apr", state: "normal" as const, note: "Baseline activity" },
  { month: "May", state: "normal" as const, note: "Baseline activity" },
  { month: "Jun", state: "normal" as const, note: "Baseline activity" },
  { month: "Jul", state: "normal" as const, note: "Baseline activity" },
  { month: "Aug", state: "normal" as const, note: "Baseline activity" },
  { month: "Sep", state: "peak" as const, note: "Autumn peak" },
  { month: "Oct", state: "trough" as const, note: "Pre-holiday dip" },
  { month: "Nov", state: "peak" as const, note: "Strongest peak month" },
  { month: "Dec", state: "peak" as const, note: "Year-end holiday surge" },
] as const;

/**
 * 48-month US Superstore monthly total Sales (Jan 2014 – Dec 2017) read from Chart #19
 * (`19_monthly_sales_by_year.png`) and cross-checked against exact dataset total
 * (9,994 × $229.858 = $2,297,201). Values MUST display with `≈`.
 */
export const SALES_MONTHLY_BY_YEAR: Record<2014 | 2015 | 2016 | 2017, readonly number[]> = {
  2014: [14237, 4520, 55691, 28295, 23648, 34595, 33946, 27909, 81777, 31453, 78629, 69546],
  2015: [18174, 11951, 38726, 34195, 30132, 24797, 28765, 36898, 64596, 31405, 75973, 74920],
  2016: [18542, 22979, 51716, 38750, 56988, 40345, 39262, 31115, 73410, 59688, 79412, 96999],
  2017: [43971, 20301, 58872, 36522, 44261, 52982, 45264, 63121, 87867, 77777, 118448, 83829],
} as const;

export type UsRegion = "Central" | "East" | "South" | "West";

/**
 * Average Sales & Average Profit per order line by Region read from Chart #07
 * (`07_avg_sales_profit_by_region.png`). Values MUST render with `≈`.
 */
export const SALES_REGION_AVG: readonly {
  region: UsRegion;
  avgSales: number;
  avgProfit: number;
  approx: true;
}[] = [
  { region: "West", avgSales: 226.5, avgProfit: 33.8, approx: true },
  { region: "East", avgSales: 238.3, avgProfit: 32.1, approx: true },
  { region: "South", avgSales: 241.8, avgProfit: 28.9, approx: true },
  { region: "Central", avgSales: 215.8, avgProfit: 17.1, approx: true },
];

/**
 * Average Sales & Average Profit per order line by State, per Region read from Chart #08
 * (`08_avg_sales_profit_by_state_per_region.png`). Values MUST render with `≈`.
 */
export const SALES_STATE_AVG_BY_REGION: readonly {
  state: string;
  abbr: string;
  region: UsRegion;
  avgSales: number;
  avgProfit: number;
  approx: true;
}[] = [
  // South (11)
  { state: "Alabama", abbr: "AL", region: "South", avgSales: 320, avgProfit: 95, approx: true },
  { state: "Arkansas", abbr: "AR", region: "South", avgSales: 195, avgProfit: 67, approx: true },
  { state: "Florida", abbr: "FL", region: "South", avgSales: 234, avgProfit: -9, approx: true },
  { state: "Georgia", abbr: "GA", region: "South", avgSales: 267, avgProfit: 88, approx: true },
  { state: "Kentucky", abbr: "KY", region: "South", avgSales: 263, avgProfit: 81, approx: true },
  { state: "Louisiana", abbr: "LA", region: "South", avgSales: 219, avgProfit: 52, approx: true },
  { state: "Mississippi", abbr: "MS", region: "South", avgSales: 203, avgProfit: 60, approx: true },
  { state: "North Carolina", abbr: "NC", region: "South", avgSales: 223, avgProfit: -30, approx: true },
  { state: "South Carolina", abbr: "SC", region: "South", avgSales: 202, avgProfit: 42, approx: true },
  { state: "Tennessee", abbr: "TN", region: "South", avgSales: 168, avgProfit: -29, approx: true },
  { state: "Virginia", abbr: "VA", region: "South", avgSales: 315, avgProfit: 83, approx: true },
  // West (11)
  { state: "Arizona", abbr: "AZ", region: "West", avgSales: 158, avgProfit: -15, approx: true },
  { state: "California", abbr: "CA", region: "West", avgSales: 229, avgProfit: 38, approx: true },
  { state: "Colorado", abbr: "CO", region: "West", avgSales: 176, avgProfit: -36, approx: true },
  { state: "Idaho", abbr: "ID", region: "West", avgSales: 209, avgProfit: 39, approx: true },
  { state: "Montana", abbr: "MT", region: "West", avgSales: 373, avgProfit: 122, approx: true },
  { state: "Nevada", abbr: "NV", region: "West", avgSales: 429, avgProfit: 85, approx: true },
  { state: "New Mexico", abbr: "NM", region: "West", avgSales: 129, avgProfit: 31, approx: true },
  { state: "Oregon", abbr: "OR", region: "West", avgSales: 141, avgProfit: -10, approx: true },
  { state: "Utah", abbr: "UT", region: "West", avgSales: 212, avgProfit: 48, approx: true },
  { state: "Washington", abbr: "WA", region: "West", avgSales: 274, avgProfit: 66, approx: true },
  { state: "Wyoming", abbr: "WY", region: "West", avgSales: 1603, avgProfit: 100, approx: true },
  // Central (13)
  { state: "Illinois", abbr: "IL", region: "Central", avgSales: 163, avgProfit: -26, approx: true },
  { state: "Indiana", abbr: "IN", region: "Central", avgSales: 359, avgProfit: 123, approx: true },
  { state: "Iowa", abbr: "IA", region: "Central", avgSales: 153, avgProfit: 39, approx: true },
  { state: "Kansas", abbr: "KS", region: "Central", avgSales: 121, avgProfit: 35, approx: true },
  { state: "Michigan", abbr: "MI", region: "Central", avgSales: 299, avgProfit: 96, approx: true },
  { state: "Minnesota", abbr: "MN", region: "Central", avgSales: 336, avgProfit: 122, approx: true },
  { state: "Missouri", abbr: "MO", region: "Central", avgSales: 336, avgProfit: 97, approx: true },
  { state: "Nebraska", abbr: "NE", region: "Central", avgSales: 196, avgProfit: 54, approx: true },
  { state: "North Dakota", abbr: "ND", region: "Central", avgSales: 131, avgProfit: 33, approx: true },
  { state: "Oklahoma", abbr: "OK", region: "Central", avgSales: 298, avgProfit: 74, approx: true },
  { state: "South Dakota", abbr: "SD", region: "Central", avgSales: 110, avgProfit: 33, approx: true },
  { state: "Texas", abbr: "TX", region: "Central", avgSales: 173, avgProfit: -26, approx: true },
  { state: "Wisconsin", abbr: "WI", region: "Central", avgSales: 292, avgProfit: 76, approx: true },
  // East (14)
  { state: "Connecticut", abbr: "CT", region: "East", avgSales: 163, avgProfit: 43, approx: true },
  { state: "Delaware", abbr: "DE", region: "East", avgSales: 286, avgProfit: 104, approx: true },
  { state: "District of Columbia", abbr: "DC", region: "East", avgSales: 287, avgProfit: 106, approx: true },
  { state: "Maine", abbr: "ME", region: "East", avgSales: 159, avgProfit: 57, approx: true },
  { state: "Maryland", abbr: "MD", region: "East", avgSales: 226, avgProfit: 67, approx: true },
  { state: "Massachusetts", abbr: "MA", region: "East", avgSales: 212, avgProfit: 50, approx: true },
  { state: "New Hampshire", abbr: "NH", region: "East", avgSales: 270, avgProfit: 63, approx: true },
  { state: "New Jersey", abbr: "NJ", region: "East", avgSales: 275, avgProfit: 75, approx: true },
  { state: "New York", abbr: "NY", region: "East", avgSales: 275, avgProfit: 66, approx: true },
  { state: "Ohio", abbr: "OH", region: "East", avgSales: 167, avgProfit: -36, approx: true },
  { state: "Pennsylvania", abbr: "PA", region: "East", avgSales: 199, avgProfit: -27, approx: true },
  { state: "Rhode Island", abbr: "RI", region: "East", avgSales: 404, avgProfit: 130, approx: true },
  { state: "Vermont", abbr: "VT", region: "East", avgSales: 812, avgProfit: 204, approx: true },
  { state: "West Virginia", abbr: "WV", region: "East", avgSales: 302, avgProfit: 47, approx: true },
];

export const SALES_TOP_CITIES = [
  { city: "New York City", state: "New York", salesLabel: "≈ $256k", approx: true },
  { city: "Los Angeles", state: "California", salesLabel: "≈ $175k", approx: true },
  { city: "Seattle", state: "Washington", salesLabel: "≈ $119k", approx: true },
  { city: "San Francisco", state: "California", salesLabel: "≈ $112k", approx: true },
  { city: "Philadelphia", state: "Pennsylvania", salesLabel: "≈ $109k", approx: true },
] as const;

/**
 * State-level cumulative Sales ($k) vs Profit ($k) digitized from Chart #10
 * (`10_state_sales_vs_profit_scatter.png`) and cross-checked with Chart #08 & md §5.9.
 * Every coordinate MUST render with `≈`.
 */
export const SALES_STATE_SCATTER = [
  { state: "California", salesK: 457.7, profitK: 76.4, region: "West" },
  { state: "New York", salesK: 310.9, profitK: 74.0, region: "East" },
  { state: "Texas", salesK: 170.2, profitK: -25.7, region: "Central" },
  { state: "Washington", salesK: 138.6, profitK: 33.4, region: "West" },
  { state: "Pennsylvania", salesK: 116.5, profitK: -15.6, region: "East" },
  { state: "Florida", salesK: 89.5, profitK: -3.4, region: "South" },
  { state: "Illinois", salesK: 80.2, profitK: -12.6, region: "Central" },
  { state: "Ohio", salesK: 78.3, profitK: -17.0, region: "East" },
  { state: "Michigan", salesK: 76.3, profitK: 24.5, region: "Central" },
  { state: "Virginia", salesK: 70.6, profitK: 18.6, region: "South" },
  { state: "North Carolina", salesK: 55.6, profitK: -7.5, region: "South" },
  { state: "Indiana", salesK: 53.6, profitK: 18.4, region: "Central" },
  { state: "Georgia", salesK: 49.1, profitK: 16.3, region: "South" },
  { state: "Kentucky", salesK: 36.6, profitK: 11.2, region: "South" },
  { state: "New Jersey", salesK: 35.8, profitK: 9.8, region: "East" },
  { state: "Arizona", salesK: 35.3, profitK: -3.4, region: "West" },
  { state: "Wisconsin", salesK: 32.1, profitK: 8.4, region: "Central" },
  { state: "Colorado", salesK: 32.1, profitK: -6.5, region: "West" },
  { state: "Tennessee", salesK: 30.7, profitK: -5.3, region: "South" },
  { state: "Minnesota", salesK: 29.9, profitK: 10.8, region: "Central" },
  { state: "Massachusetts", salesK: 28.6, profitK: 6.8, region: "East" },
  { state: "Delaware", salesK: 27.5, profitK: 10.0, region: "East" },
  { state: "Maryland", salesK: 23.7, profitK: 7.0, region: "East" },
  { state: "Rhode Island", salesK: 22.6, profitK: 7.3, region: "East" },
  { state: "Missouri", salesK: 22.2, profitK: 6.4, region: "Central" },
  { state: "Oklahoma", salesK: 19.7, profitK: 4.9, region: "Central" },
  { state: "Alabama", salesK: 19.5, profitK: 5.8, region: "South" },
  { state: "Oregon", salesK: 17.4, profitK: -1.2, region: "West" },
  { state: "Nevada", salesK: 16.7, profitK: 3.3, region: "West" },
  { state: "Connecticut", salesK: 13.4, profitK: 3.5, region: "East" },
  { state: "Arkansas", salesK: 11.7, profitK: 4.0, region: "South" },
  { state: "Utah", salesK: 11.2, profitK: 2.5, region: "West" },
  { state: "Mississippi", salesK: 10.8, profitK: 3.2, region: "South" },
  { state: "Louisiana", salesK: 9.2, profitK: 2.2, region: "South" },
  { state: "Vermont", salesK: 8.9, profitK: 2.2, region: "East" },
  { state: "South Carolina", salesK: 8.5, profitK: 1.8, region: "South" },
  { state: "Nebraska", salesK: 7.5, profitK: 2.0, region: "Central" },
  { state: "New Hampshire", salesK: 7.3, profitK: 1.7, region: "East" },
  { state: "Montana", salesK: 5.6, profitK: 1.8, region: "West" },
  { state: "New Mexico", salesK: 4.8, profitK: 1.2, region: "West" },
  { state: "Iowa", salesK: 4.6, profitK: 1.2, region: "Central" },
  { state: "Idaho", salesK: 4.4, profitK: 0.8, region: "West" },
  { state: "Kansas", salesK: 2.9, profitK: 0.8, region: "Central" },
  { state: "District of Columbia", salesK: 2.9, profitK: 1.1, region: "East" },
  { state: "Wyoming", salesK: 1.6, profitK: 0.1, region: "West" },
  { state: "South Dakota", salesK: 1.3, profitK: 0.4, region: "Central" },
  { state: "Maine", salesK: 1.3, profitK: 0.5, region: "East" },
  { state: "West Virginia", salesK: 1.2, profitK: 0.2, region: "East" },
  { state: "North Dakota", salesK: 0.9, profitK: 0.2, region: "Central" },
] as const;

export type CustomerSegment = "Consumer" | "Corporate" | "Home Office";

/**
 * Extreme & prominent individual order-line outliers read directly from Chart #17
 * (`17_sales_vs_profit_by_segment_scatter.png`) and anchored to exact `SALES_DESCRIBE`
 * bounds (max Sales $22,638.48, max Profit $8,399.98, min Profit −$6,599.98).
 */
export const SALES_SEGMENT_OUTLIERS: readonly {
  sales: number;
  profit: number;
  segment: CustomerSegment;
  label: string;
}[] = [
  { sales: 22638.48, profit: -1811.08, segment: "Home Office", label: "Home Office · Largest order line ($22.6k loss)" },
  { sales: 17499.95, profit: 8399.98, segment: "Corporate", label: "Corporate · Highest single-line profit (+$8.4k)" },
  { sales: 13999.96, profit: 6719.98, segment: "Consumer", label: "Consumer · #2 highest profit order" },
  { sales: 11199.97, profit: 3919.99, segment: "Home Office", label: "Home Office · Top profitable line" },
  { sales: 10499.97, profit: 5039.99, segment: "Consumer", label: "Consumer · High-margin order" },
  { sales: 9892.74, profit: 4946.37, segment: "Consumer", label: "Consumer · 50% margin order" },
  { sales: 9449.95, profit: 4630.48, segment: "Consumer", label: "Consumer · High-ticket profit" },
  { sales: 9099.93, profit: 2365.98, segment: "Corporate", label: "Corporate · Large profitable order" },
  { sales: 8749.95, profit: 2799.98, segment: "Consumer", label: "Consumer · Large profitable order" },
  { sales: 8399.98, profit: 1119.99, segment: "Consumer", label: "Consumer · Large order" },
  { sales: 8187.65, profit: 327.51, segment: "Consumer", label: "Consumer · Thin-margin large order" },
  { sales: 8159.95, profit: -1359.99, segment: "Consumer", label: "Consumer · Large loss order" },
  { sales: 7999.98, profit: -3839.99, segment: "Corporate", label: "Corporate · Deepest Corporate loss (−$3.8k)" },
  { sales: 6999.96, profit: 2239.99, segment: "Consumer", label: "Consumer · High-ticket order" },
  { sales: 6354.95, profit: 3177.48, segment: "Consumer", label: "Consumer · High-margin order" },
  { sales: 5443.96, profit: 2504.22, segment: "Home Office", label: "Home Office · Strong profit line" },
  { sales: 5399.91, profit: 2591.96, segment: "Consumer", label: "Consumer · Strong profit line" },
  { sales: 5199.96, profit: 1351.99, segment: "Corporate", label: "Corporate · Mid-large order" },
  { sales: 5083.96, profit: 1906.49, segment: "Corporate", label: "Corporate · Mid-large order" },
  { sales: 4912.59, profit: 2305.0, segment: "Corporate", label: "Corporate · High margin" },
  { sales: 4899.93, profit: 196.0, segment: "Corporate", label: "Corporate · Low margin" },
  { sales: 4799.98, profit: 360.0, segment: "Corporate", label: "Corporate · Low margin" },
  { sales: 4663.74, profit: -1049.34, segment: "Consumer", label: "Consumer · Unprofitable order" },
  { sales: 4643.8, profit: 2229.02, segment: "Corporate", label: "Corporate · Strong profit" },
  { sales: 4548.81, profit: 1637.57, segment: "Home Office", label: "Home Office · Strong profit" },
  { sales: 4499.99, profit: -6599.98, segment: "Consumer", label: "Consumer · Worst single-line loss (−$6.6k)" },
  { sales: 4416.17, profit: -618.26, segment: "Consumer", label: "Consumer · Loss order" },
  { sales: 4404.9, profit: 1057.18, segment: "Corporate", label: "Corporate · Profitable line" },
  { sales: 4355.17, profit: 1480.76, segment: "Consumer", label: "Consumer · Profitable line" },
  { sales: 4297.64, profit: -1862.31, segment: "Consumer", label: "Consumer · Deep loss order" },
  { sales: 3991.98, profit: 1995.99, segment: "Home Office", label: "Home Office · 50% margin" },
  { sales: 3930.07, profit: -786.01, segment: "Consumer", label: "Consumer · Loss order" },
  { sales: 3812.97, profit: 1906.49, segment: "Home Office", label: "Home Office · 50% margin" },
  { sales: 3083.43, profit: -1665.05, segment: "Consumer", label: "Consumer · Deep loss" },
  { sales: 2549.99, profit: -3399.98, segment: "Home Office", label: "Home Office · Deepest HO loss (−$3.4k)" },
  { sales: 2177.58, profit: -3701.89, segment: "Consumer", label: "Consumer · Severe loss (−$3.7k)" },
  { sales: 1889.99, profit: -2929.48, segment: "Corporate", label: "Corporate · Severe loss (−$2.9k)" },
  { sales: 1799.99, profit: -2639.99, segment: "Consumer", label: "Consumer · Severe loss (−$2.6k)" },
  { sales: 1525.19, profit: -2287.78, segment: "Consumer", label: "Consumer · Severe loss (−$2.3k)" },
];

/* =========================================================================
   21.2 TRAFFIC — Website Traffic & Conversion Prediction (2,000 × 7)
   ========================================================================= */
export interface DescribeColumn {
  column: string;
  mean: number;
  std: number;
  min: number;
  p25: number;
  p50: number;
  p75: number;
  max: number;
}

export const TRAFFIC_DESCRIBE: DescribeColumn[] = [
  { column: "Page Views", mean: 4.95, std: 2.18, min: 0.0, p25: 3.0, p50: 5.0, p75: 6.0, max: 14.0 },
  { column: "Session Duration", mean: 3.02, std: 3.1, min: 0.0, p25: 0.82, p50: 1.99, p75: 4.2, max: 20.29 },
  { column: "Bounce Rate", mean: 0.28, std: 0.16, min: 0.01, p25: 0.16, p50: 0.27, p75: 0.39, max: 0.84 },
  { column: "Time on Page", mean: 4.03, std: 2.89, min: 0.07, p25: 1.94, p50: 3.32, p75: 5.41, max: 24.8 },
  { column: "Previous Visits", mean: 1.98, std: 1.43, min: 0.0, p25: 1.0, p50: 2.0, p75: 3.0, max: 9.0 },
  { column: "Conversion Rate", mean: 0.98, std: 0.07, min: 0.34, p25: 1.0, p50: 1.0, p75: 1.0, max: 1.0 },
];

export const TRAFFIC_SOURCE_COUNTS = [
  { source: "Organic", approxCount: 785 },
  { source: "Paid", approxCount: 430 },
  { source: "Referral", approxCount: 300 },
  { source: "Social", approxCount: 270 },
  { source: "Direct", approxCount: 215 },
] as const;

export const TRAFFIC_BENCHMARK = [
  { model: "Ridge Regression", r2: 0.1094, mse: 0, rmse: 0.0005, mae: 0.0003, mape: 3.5428 },
  { model: "Lasso Regression", r2: -0.0073, mse: 0, rmse: 0.0006, mae: 0.0003, mape: 3.4094 },
  { model: "Random Forest", r2: 0.155, mse: 0, rmse: 0.0005, mae: 0.0002, mape: 2.5695 },
  { model: "Gradient Boosting", r2: 0.1986, mse: 0, rmse: 0.0005, mae: 0.0002, mape: 2.5824 },
  { model: "XGBoost", r2: 0.16, mse: 0, rmse: 0.0005, mae: 0.0002, mape: 2.5572 },
  { model: "Support Vector Regressor", r2: -31.5826, mse: 0, rmse: 0.0032, mae: 0.0032, mape: 31.7401 },
] as const;

export const TRAFFIC_REPORTED_VS_REPRODUCED = [
  {
    model: "Random Forest",
    writtenSummary: { r2: "0.1845", mape: "2.5041 %" },
    executedBenchmark: { r2: "0.1550", mape: "2.5695 %" },
    seededPipeline: { r2: "0.22", mape: "2.48 %" },
    mismatch: true,
    explanation:
      "The benchmark loop ran without a fixed random_state, while the final pipeline used random_state=42 + ColumnTransformer, and the written summary table reflects an earlier un-regenerated run.",
  },
  {
    model: "Gradient Boosting",
    writtenSummary: { r2: "0.1988", mape: "2.5815 %" },
    executedBenchmark: { r2: "0.1986", mape: "2.5824 %" },
    seededPipeline: { r2: "—", mape: "—" },
    mismatch: true,
    explanation:
      "Minor drift between the pasted summary table and executed cell output; note that Gradient Boosting actually beat Random Forest on R² in the benchmark.",
  },
] as const;

export const TRAFFIC_FINAL_RF_METRICS = {
  r2: 0.22,
  mse: "2.4450e-07",
  rmse: 0.000494,
  mae: 0.000218,
  mape: 2.48,
  adjustedR2: 0.2051,
  shapiroP: "0.00000",
  medianAe: 0.0,
  cvMean: 0.258,
  cvFolds: [
    { fold: "Fold 1", r2: 0.2324487 },
    { fold: "Fold 2", r2: 0.34325989 },
    { fold: "Fold 3", r2: 0.25516903 },
    { fold: "Fold 4", r2: 0.14533311 },
    { fold: "Fold 5", r2: 0.31594597 },
  ],
} as const;

export const TRAFFIC_CORR_LABELS = [
  "Page Views",
  "Session Duration",
  "Bounce Rate",
  "Traffic Source",
  "Time on Page",
  "Previous Visits",
  "Conversion Rate",
] as const;

export const TRAFFIC_CORR_SHORT = ["PV", "SD", "BR", "TS", "ToP", "PrV", "CR"] as const;

export const TRAFFIC_CORR_MATRIX: number[][] = [
  [1, -0.013, 0.03, -0.036, 0.024, 0.029, 0.13],
  [-0.013, 1, -0.016, 0.017, -0.014, -0.026, 0.18],
  [0.03, -0.016, 1, 0.0078, 0.039, -0.016, -0.049],
  [-0.036, 0.017, 0.0078, 1, 0.021, -0.039, 0.021],
  [0.024, -0.014, 0.039, 0.021, 1, -0.029, 0.23],
  [0.029, -0.026, -0.016, -0.039, -0.029, 1, 0.11],
  [0.13, 0.18, -0.049, 0.021, 0.23, 0.11, 1],
];

export const TRAFFIC_CORR_WITH_CR = [
  { feature: "Time on Page", r: 0.23, caveat: false },
  { feature: "Session Duration", r: 0.18, caveat: false },
  { feature: "Page Views", r: 0.13, caveat: false },
  { feature: "Previous Visits", r: 0.11, caveat: false },
  { feature: "Traffic Source (label-encoded)", r: 0.021, caveat: true },
  { feature: "Bounce Rate", r: -0.049, caveat: false },
] as const;

/** Approx RF feature importances read from chart 07 — MUST display with ≈ */
export const TRAFFIC_FEATURE_IMPORTANCE: {
  feature: string;
  importance: number;
  approx: true;
  group: string;
  label?: string;
}[] = [
  { feature: "Time on Page", importance: 0.3, approx: true, group: "Engagement time" },
  { feature: "Session Duration", importance: 0.29, approx: true, group: "Engagement time" },
  { feature: "Bounce Rate", importance: 0.17, approx: true, group: "Engagement" },
  { feature: "Page Views", importance: 0.12, approx: true, group: "Engagement" },
  { feature: "Previous Visits", importance: 0.06, approx: true, group: "History" },
  { feature: "Traffic Source (each level)", importance: 0.012, approx: true, label: "≈ 0.01–0.015 each", group: "Channel" },
];

export const TRAFFIC_OVERFITTING = {
  trainR2Approx: 0.9,
  cvR2Approx: 0.26,
  targetCapPct: 88.65,
  belowCapPct: 11.35,
} as const;

/**
 * Below-cap test points directly read from Chart #09 (`09_rf_actual_vs_predicted.png`,
 * rescaled ÷100 Conversion Rate where 0.010 = 100%).
 */
export const TRAFFIC_ACTUAL_PRED_BELOW_CAP: readonly { actual: number; predicted: number }[] = [
  { actual: 0.0051, predicted: 0.00871 },
  { actual: 0.00626, predicted: 0.00988 },
  { actual: 0.00687, predicted: 0.00912 },
  { actual: 0.00707, predicted: 0.00736 },
  { actual: 0.00715, predicted: 0.00737 },
  { actual: 0.00716, predicted: 0.00984 },
  { actual: 0.00725, predicted: 0.0090 },
  { actual: 0.00734, predicted: 0.00907 },
  { actual: 0.00777, predicted: 0.00906 },
  { actual: 0.00783, predicted: 0.00875 },
  { actual: 0.00798, predicted: 0.0090 },
  { actual: 0.00801, predicted: 0.00813 },
  { actual: 0.00809, predicted: 0.00914 },
  { actual: 0.0082, predicted: 0.00968 },
  { actual: 0.00829, predicted: 0.0082 },
  { actual: 0.00851, predicted: 0.00837 },
  { actual: 0.00851, predicted: 0.00889 },
  { actual: 0.00854, predicted: 0.00877 },
  { actual: 0.00857, predicted: 0.00951 },
  { actual: 0.00878, predicted: 0.00938 },
  { actual: 0.00884, predicted: 0.00964 },
  { actual: 0.00895, predicted: 0.00995 },
  { actual: 0.00908, predicted: 0.0099 },
  { actual: 0.00912, predicted: 0.00983 },
  { actual: 0.00917, predicted: 0.00993 },
  { actual: 0.00919, predicted: 0.0099 },
  { actual: 0.00933, predicted: 0.00981 },
  { actual: 0.00941, predicted: 0.00892 },
  { actual: 0.00961, predicted: 0.00997 },
  { actual: 0.00963, predicted: 0.00942 },
  { actual: 0.00969, predicted: 0.00972 },
  { actual: 0.00979, predicted: 0.00973 },
  { actual: 0.00981, predicted: 0.00991 },
  { actual: 0.00982, predicted: 0.00921 },
];

export const TRAFFIC_IMPROVED_PIPELINE_CODE = `import numpy as np, pandas as pd, matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split, cross_validate, KFold
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, RandomForestClassifier
from sklearn.linear_model import Ridge
from sklearn.svm import SVR
from sklearn.metrics import classification_report, roc_auc_score
from xgboost import XGBRegressor

df = pd.read_csv("website_wata.csv")            # keep Conversion Rate on its natural 0.34–1.0 scale

num = ["Page Views", "Session Duration", "Bounce Rate", "Time on Page", "Previous Visits"]
cat = ["Traffic Source"]                        # keep as strings — no LabelEncoder
X, y = df[num + cat], df["Conversion Rate"]

pre = ColumnTransformer([("num", StandardScaler(), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])

models = {
    "Ridge": Ridge(),
    "RandomForest": RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42, n_jobs=-1),
    "GradBoost": GradientBoostingRegressor(random_state=42),
    "XGB": XGBRegressor(n_estimators=300, learning_rate=0.05, max_depth=3, random_state=42),
    "SVR": TransformedTargetRegressor(SVR(C=10, epsilon=0.01), transformer=StandardScaler()),
}

cv = KFold(5, shuffle=True, random_state=42)
for name, est in models.items():
    out = cross_validate(Pipeline([("pre", pre), ("model", est)]), X, y, cv=cv,
                         scoring=["r2", "neg_root_mean_squared_error", "neg_mean_absolute_error"])
    print(name, round(out["test_r2"].mean(), 4), round(out["test_r2"].std(), 4))

# Alternative classification framing: predict whether a session converts below the 1.0 cap
y_cls = (df["Conversion Rate"] < 1.0).astype(int)          # 1 = low-converting session (≈ 11 % of rows)
X_tr, X_te, y_tr, y_te = train_test_split(X, y_cls, test_size=0.2, stratify=y_cls, random_state=42)
clf = Pipeline([("pre", pre), ("model", RandomForestClassifier(300, class_weight="balanced", random_state=42))]).fit(X_tr, y_tr)
print(classification_report(y_te, clf.predict(X_te)))
print("ROC-AUC:", roc_auc_score(y_te, clf.predict_proba(X_te)[:, 1]))`;

/* =========================================================================
   21.3 CUSTOMER — Alfido Tech Task 1 (250,000 × 13; NO charts exist)
   ========================================================================= */
export const CUSTOMER_EXACT = {
  totalRows: 250000,
  columns: 13,
  maxCustomerId: 50000,
  returnsRecorded: 202618,
  returnsMissing: 47382,
  returnsMissingPct: 18.95,
  returnsObservedMean: 0.5008,
  churnMean: 0.20052,
  duplicates: 0,
} as const;

export const CUSTOMER_DESCRIBE: (DescribeColumn & { count: number })[] = [
  { column: "Customer ID", count: 250000, mean: 25017.632092, std: 14412.515718, min: 1, p25: 12590, p50: 25011, p75: 37441.25, max: 50000 },
  { column: "Product Price", count: 250000, mean: 254.742724, std: 141.738104, min: 10, p25: 132, p50: 255, p75: 377, max: 500 },
  { column: "Quantity", count: 250000, mean: 3.004936, std: 1.414737, min: 1, p25: 2, p50: 3, p75: 4, max: 5 },
  { column: "Total Purchase Amount", count: 250000, mean: 2725.385196, std: 1442.576095, min: 100, p25: 1476, p50: 2725, p75: 3975, max: 5350 },
  { column: "Customer Age", count: 250000, mean: 43.798276, std: 15.364915, min: 18, p25: 30, p50: 44, p75: 57, max: 70 },
  { column: "Returns", count: 202618, mean: 0.5008, std: 0.5, min: 0, p25: 0, p50: 1, p75: 1, max: 1 },
  { column: "Age", count: 250000, mean: 43.798276, std: 15.364915, min: 18, p25: 30, p50: 44, p75: 57, max: 70 },
  { column: "Churn", count: 250000, mean: 0.20052, std: 0.4004, min: 0, p25: 0, p50: 0, p75: 0, max: 1 },
];

export const CUSTOMER_SAMPLE_ROWS = [
  { customerId: 44605, date: "2023-05-03 21:30:02", category: "Home", price: 177, quantity: 1, total: 2427, payment: "PayPal", age: 31, returns: 1.0, name: "John Rivera", gender: "Female", churn: 0 },
  { customerId: 44605, date: "2021-05-16 13:57:44", category: "Electronics", price: 174, quantity: 3, total: 2448, payment: "PayPal", age: 31, returns: 1.0, name: "John Rivera", gender: "Female", churn: 0 },
  { customerId: 44605, date: "2020-07-13 06:16:57", category: "Books", price: 413, quantity: 1, total: 2345, payment: "Credit Card", age: 31, returns: 1.0, name: "John Rivera", gender: "Female", churn: 0 },
  { customerId: 44605, date: "2023-01-17 13:14:36", category: "Electronics", price: 396, quantity: 3, total: 937, payment: "Cash", age: 31, returns: 0.0, name: "John Rivera", gender: "Female", churn: 0 },
  { customerId: 44605, date: "2021-05-01 11:29:27", category: "Books", price: 259, quantity: 4, total: 2598, payment: "PayPal", age: 31, returns: 1.0, name: "John Rivera", gender: "Female", churn: 0 },
] as const;

export type ExecutionStatusKind = "executed" | "failed" | "unrun" | "unused";

export interface NotebookExecutionRow {
  id: string;
  part: string;
  status: ExecutionStatusKind;
  statusLabel: string;
  summary: string;
  code: string;
  output: string;
}

export const CUSTOMER_EXECUTION_BOARD: NotebookExecutionRow[] = [
  {
    id: "load-profile",
    part: "Data loading, info(), describe(), null counts & duplicates",
    status: "executed",
    statusLabel: "Executed",
    summary: "Ran cleanly and produced the only verified statistics in the notebook.",
    code: `df = pd.read_csv("/kaggle/input/customer-behavior-analysis/ecommerce_customer_data_large.csv")
df.info()
df.describe()
df.isnull().sum()
df.drop_duplicates(inplace=True)`,
    output: `RangeIndex: 250000 entries, 0 to 249999 · 13 columns · 24.8+ MB
Returns nulls: 47,382 (18.95 %) · All other columns: 0 nulls
Duplicates removed: 0 (count stays 250,000)`,
  },
  {
    id: "failed-plot",
    part: "Placeholder histogram — sns.histplot(df['column_name'])",
    status: "failed",
    statusLabel: "Failed",
    summary: "Executed with a literal placeholder column name and crashed.",
    code: `import seaborn as sns
import matplotlib.pyplot as plt

sns.histplot(df['column_name'], kde=True)
plt.show()`,
    output: `KeyError: 'column_name'`,
  },
  {
    id: "cleaning-unrun",
    part: "Step 4 — Data Cleaning (median / mode fill)",
    status: "unrun",
    statusLabel: "Written, not run",
    summary: "No execution counter or output. If run, median-filling Returns converts 47,382 nulls into 1.0 ('returned').",
    code: `numeric_cols = df.select_dtypes(include=['int64','float64']).columns
for col in numeric_cols:
    df[col].fillna(df[col].median(), inplace=True)`,
    output: "No cell output — never executed.",
  },
  {
    id: "eda-behaviour-unrun",
    part: "Steps 5–8 — EDA plots, behaviour insights, correlation & summary",
    status: "unrun",
    statusLabel: "Written, not run",
    summary: "Drafted cells with no outputs; first draft references non-existent columns (product_name, order_date); final markdown still contains template placeholders.",
    code: `top_categories = df['Product Category'].value_counts().head(10)
df['Purchase Date'] = pd.to_datetime(df['Purchase Date'])
monthly_trends = df.groupby(df['Purchase Date'].dt.to_period('M')).size()`,
    output: "No cell output — zero charts were generated.",
  },
  {
    id: "ml-unused",
    part: "StandardScaler & KMeans imports",
    status: "unused",
    statusLabel: "Imported, unused",
    summary: "Imported in cell 5, but customer segmentation and churn modelling were never written or executed.",
    code: `from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans`,
    output: "Imported only — never called anywhere in the notebook.",
  },
];

export interface CustomerFact {
  id: number;
  theme: "data-quality" | "customers" | "money";
  text: string;
  evidence: string;
}

export const CUSTOMER_FACTS: CustomerFact[] = [
  { id: 1, theme: "customers", text: "250,000 transactions across customer IDs 1–50,000 (~5 transactions per customer if all IDs appear).", evidence: "info(), describe()" },
  { id: 2, theme: "customers", text: "Overall churn flag mean = 0.2005 → about 20 % of rows belong to churned customers (80/20 imbalance).", evidence: "describe() → Churn mean 0.20052" },
  { id: 3, theme: "data-quality", text: "Returns is missing for 47,382 rows (18.95 %) and is the only column with nulls.", evidence: "isnull().sum()" },
  { id: 4, theme: "data-quality", text: "Among the 202,618 recorded rows, 50.08 % of purchases were returned — unusually high and should be validated with the data owner.", evidence: "describe() → Returns mean 0.5008" },
  { id: 5, theme: "data-quality", text: "Zero duplicate rows exist (row count remains 250,000 after drop_duplicates).", evidence: "describe() before/after" },
  { id: 6, theme: "data-quality", text: "Age and Customer Age are identical (mean 43.798276, std 15.364915, min 18, max 70) — redundant column.", evidence: "describe()" },
  { id: 7, theme: "money", text: "Average order value ≈ 2,725 (median 2,725, range 100–5,350); mean unit price ≈ 255 (10–500); mean quantity ≈ 3.0 (1–5).", evidence: "describe()" },
  { id: 8, theme: "money", text: "Total Purchase Amount ≠ Product Price × Quantity: max price × qty is 500 × 5 = 2,500, yet totals reach 5,350 (and row 0 shows 177 × 1 vs 2,427).", evidence: "describe(), head()" },
  { id: 9, theme: "customers", text: "Customer ages are uniformly spread from 18 to 70 (mean ≈ 44, quartiles 30 / 44 / 57).", evidence: "describe()" },
  { id: 10, theme: "data-quality", text: "Purchase dates in the sample span at least 2020–2023 and are stored as strings until converted.", evidence: "head() timestamps" },
  { id: 11, theme: "customers", text: "Customer attributes (Churn, Age, Gender) repeat on every transaction row — analysis should aggregate to customer level, not row level.", evidence: "head() — ID 44605" },
];

export const CUSTOMER_SCRIPT_SECTIONS = [
  { id: "cleaning", title: "1. Cleaning & deduplication", lineStart: 12 },
  { id: "churn-overview", title: "2. Customer-level churn check", lineStart: 20 },
  { id: "rfm-table", title: "3. One-row-per-customer table", lineStart: 25 },
  { id: "kmeans", title: "4. RFM K-Means segmentation", lineStart: 44 },
  { id: "churn-model", title: "5. Class-weighted churn classifiers", lineStart: 56 },
  { id: "plots", title: "6. Summary visualisations", lineStart: 74 },
] as const;

export const CUSTOMER_COMPLETED_SCRIPT = `import numpy as np, pandas as pd
import matplotlib.pyplot as plt, seaborn as sns
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score, classification_report, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer

PATH = "ecommerce_customer_data_large.csv"
df = pd.read_csv(PATH)

# ---------- 1. Cleaning ----------
df = df.drop_duplicates()
df["Purchase Date"] = pd.to_datetime(df["Purchase Date"])
df = df.drop(columns=["Customer Age"])                 # identical to "Age" in this dataset
df["Returns"] = df["Returns"].fillna(0)                # ASSUMPTION: missing = no return recorded (state this in your report)
df["Customer Name"] = df["Customer Name"].astype(str)

# ---------- 2. Churn overview ----------
print("Overall churn rate (customers):", round(df.groupby("Customer ID")["Churn"].max().mean(), 4))
print(df.groupby("Customer ID")["Churn"].nunique().value_counts())   # is churn constant per customer?

# ---------- 3. Customer-level feature table ----------
snapshot = df["Purchase Date"].max() + pd.Timedelta(days=1)
cust = df.groupby("Customer ID").agg(
    n_orders=("Purchase Date", "count"),
    total_spend=("Total Purchase Amount", "sum"),
    avg_order_value=("Total Purchase Amount", "mean"),
    avg_quantity=("Quantity", "mean"),
    return_rate=("Returns", "mean"),
    last_purchase=("Purchase Date", "max"),
    first_purchase=("Purchase Date", "min"),
    age=("Age", "first"),
    gender=("Gender", "first"),
    churn=("Churn", "max"),
    top_category=("Product Category", lambda s: s.mode().iat[0]),
    top_payment=("Payment Method", lambda s: s.mode().iat[0]),
)
cust["recency_days"] = (snapshot - cust["last_purchase"]).dt.days
cust["tenure_days"] = (cust["last_purchase"] - cust["first_purchase"]).dt.days
cust = cust.drop(columns=["last_purchase", "first_purchase"])

# ---------- 4. Segmentation (RFM-style K-Means) ----------
rfm = cust[["recency_days", "n_orders", "total_spend"]]
Z = StandardScaler().fit_transform(rfm)
scores = {k: silhouette_score(Z, KMeans(k, n_init=10, random_state=42).fit_predict(Z),
                              sample_size=min(10000, len(Z)), random_state=42)
          for k in range(2, 8)}
print("Silhouette by k:", {k: round(v, 3) for k, v in scores.items()})
best_k = max(scores, key=scores.get)
cust["segment"] = KMeans(best_k, n_init=10, random_state=42).fit_predict(Z)
profile = (cust.groupby("segment")[["recency_days", "n_orders", "total_spend",
                                    "avg_order_value", "return_rate", "churn"]].mean().round(2))
profile["size"] = cust["segment"].value_counts()
print(profile)

# ---------- 5. Churn prediction ----------
feat_num = ["n_orders", "total_spend", "avg_order_value", "avg_quantity",
            "return_rate", "age", "recency_days", "tenure_days"]
feat_cat = ["gender", "top_category", "top_payment"]
X, y = cust[feat_num + feat_cat], cust["churn"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
pre = ColumnTransformer([("num", StandardScaler(), feat_num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), feat_cat)])
for name, clf in {
    "LogReg": LogisticRegression(max_iter=1000, class_weight="balanced"),
    "RandomForest": RandomForestClassifier(300, min_samples_leaf=5, class_weight="balanced",
                                           n_jobs=-1, random_state=42),
}.items():
    pipe = Pipeline([("pre", pre), ("clf", clf)]).fit(X_tr, y_tr)
    p = pipe.predict_proba(X_te)[:, 1]
    print(name, "ROC-AUC:", round(roc_auc_score(y_te, p), 4))
print(classification_report(y_te, pipe.predict(X_te)))

# ---------- 6. Plots ----------
fig, ax = plt.subplots(1, 3, figsize=(16, 4))
sns.countplot(data=df, x="Product Category", ax=ax[0]); ax[0].set_title("Orders by category")
df.set_index("Purchase Date").resample("ME")["Total Purchase Amount"].sum().plot(ax=ax[1], title="Monthly revenue")
sns.barplot(data=cust.reset_index(), x="segment", y="churn", ax=ax[2]); ax[2].set_title("Churn rate by segment")
plt.tight_layout(); plt.savefig("customer_overview.png", dpi=150); plt.show()`;
