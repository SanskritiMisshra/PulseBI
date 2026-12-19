/**
 * Verified chart-read datasets for all 31 interactive charts across Sales (20) & Traffic (11).
 * Every figure is read verbatim from its original notebook PNG and cross-checked against
 * the markdown write-ups (`01_Sales_Performance_Analysis.md`, `02_Website_Traffic_Analysis.md`).
 * Chart-read estimates MUST always display with `≈`.
 */

/* =========================================================================
   SALES #04 — Total & Mean Profit and Sales per Sub-Category (all 17)
   Read directly from `04_total_and_mean_profit_sales_by_subcategory.png`
   ========================================================================= */
export interface SubCatTotalMean {
  subCategory: string;
  totalSales: number;
  totalProfit: number;
  meanSales: number;
  meanProfit: number;
  lossMaker: boolean;
}

export const SALES_SUBCAT_TOTAL_MEAN: readonly SubCatTotalMean[] = [
  { subCategory: "Accessories", totalSales: 167380, totalProfit: 41937, meanSales: 216, meanProfit: 54, lossMaker: false },
  { subCategory: "Appliances", totalSales: 107532, totalProfit: 18138, meanSales: 231, meanProfit: 39, lossMaker: false },
  { subCategory: "Art", totalSales: 27119, totalProfit: 6528, meanSales: 34, meanProfit: 8, lossMaker: false },
  { subCategory: "Binders", totalSales: 203413, totalProfit: 30222, meanSales: 134, meanProfit: 20, lossMaker: false },
  { subCategory: "Bookcases", totalSales: 114880, totalProfit: -3473, meanSales: 504, meanProfit: -15, lossMaker: true },
  { subCategory: "Chairs", totalSales: 328449, totalProfit: 26590, meanSales: 532, meanProfit: 43, lossMaker: false },
  { subCategory: "Copiers", totalSales: 149528, totalProfit: 55618, meanSales: 2199, meanProfit: 818, lossMaker: false },
  { subCategory: "Envelopes", totalSales: 16476, totalProfit: 6964, meanSales: 65, meanProfit: 27, lossMaker: false },
  { subCategory: "Fasteners", totalSales: 3024, totalProfit: 950, meanSales: 14, meanProfit: 4, lossMaker: false },
  { subCategory: "Furnishings", totalSales: 91705, totalProfit: 13059, meanSales: 96, meanProfit: 14, lossMaker: false },
  { subCategory: "Labels", totalSales: 12486, totalProfit: 5546, meanSales: 34, meanProfit: 15, lossMaker: false },
  { subCategory: "Machines", totalSales: 189239, totalProfit: 3385, meanSales: 1646, meanProfit: 29, lossMaker: false },
  { subCategory: "Paper", totalSales: 78479, totalProfit: 34054, meanSales: 57, meanProfit: 25, lossMaker: false },
  { subCategory: "Phones", totalSales: 330007, totalProfit: 44516, meanSales: 371, meanProfit: 50, lossMaker: false },
  { subCategory: "Storage", totalSales: 223844, totalProfit: 21279, meanSales: 265, meanProfit: 25, lossMaker: false },
  { subCategory: "Supplies", totalSales: 46674, totalProfit: -1189, meanSales: 246, meanProfit: -6, lossMaker: true },
  { subCategory: "Tables", totalSales: 206966, totalProfit: -17725, meanSales: 649, meanProfit: -56, lossMaker: true },
];

/* =========================================================================
   SALES #05 — Mean Discount per Sub-Category (all 17)
   Read directly from `05_mean_discount_by_subcategory.png`
   ========================================================================= */
export const SALES_MEAN_DISCOUNT_ALL: readonly {
  subCategory: string;
  discount: number;
  lossMaker: boolean;
}[] = [
  { subCategory: "Accessories", discount: 0.078, lossMaker: false },
  { subCategory: "Appliances", discount: 0.167, lossMaker: false },
  { subCategory: "Art", discount: 0.075, lossMaker: false },
  { subCategory: "Binders", discount: 0.372, lossMaker: false },
  { subCategory: "Bookcases", discount: 0.211, lossMaker: true },
  { subCategory: "Chairs", discount: 0.17, lossMaker: false },
  { subCategory: "Copiers", discount: 0.162, lossMaker: false },
  { subCategory: "Envelopes", discount: 0.08, lossMaker: false },
  { subCategory: "Fasteners", discount: 0.082, lossMaker: false },
  { subCategory: "Furnishings", discount: 0.138, lossMaker: false },
  { subCategory: "Labels", discount: 0.069, lossMaker: false },
  { subCategory: "Machines", discount: 0.306, lossMaker: false },
  { subCategory: "Paper", discount: 0.075, lossMaker: false },
  { subCategory: "Phones", discount: 0.155, lossMaker: false },
  { subCategory: "Storage", discount: 0.075, lossMaker: false },
  { subCategory: "Supplies", discount: 0.077, lossMaker: true },
  { subCategory: "Tables", discount: 0.261, lossMaker: true },
];

/* =========================================================================
   SALES #06 — Sub-Category Order Counts by Region
   Read directly from `06_subcategory_orders_by_region.png` (exact bar order)
   ========================================================================= */
export const SALES_SUBCAT_BY_REGION: readonly {
  subCategory: string;
  South: number;
  West: number;
  Central: number;
  East: number;
}[] = [
  { subCategory: "Bookcases", South: 28, West: 80, Central: 50, East: 70 },
  { subCategory: "Chairs", South: 88, West: 207, Central: 154, East: 168 },
  { subCategory: "Labels", South: 65, West: 116, Central: 76, East: 107 },
  { subCategory: "Tables", South: 51, West: 116, Central: 72, East: 80 },
  { subCategory: "Storage", South: 128, West: 266, Central: 210, East: 242 },
  { subCategory: "Furnishings", South: 166, West: 304, Central: 205, East: 283 },
  { subCategory: "Art", South: 142, West: 250, Central: 176, East: 228 },
  { subCategory: "Phones", South: 140, West: 277, Central: 200, East: 272 },
  { subCategory: "Binders", South: 246, West: 471, Central: 366, East: 440 },
  { subCategory: "Appliances", South: 81, West: 136, Central: 123, East: 126 },
  { subCategory: "Paper", South: 221, West: 450, Central: 321, East: 378 },
  { subCategory: "Accessories", South: 128, West: 258, Central: 183, East: 206 },
  { subCategory: "Envelopes", South: 54, West: 67, Central: 59, East: 74 },
  { subCategory: "Fasteners", South: 29, West: 72, Central: 55, East: 61 },
  { subCategory: "Supplies", South: 29, West: 69, Central: 36, East: 56 },
  { subCategory: "Machines", South: 18, West: 39, Central: 21, East: 37 },
  { subCategory: "Copiers", South: 7, West: 25, Central: 16, East: 20 },
];

/* =========================================================================
   SALES #09 — City-Wise Sales Treemap (State → Top Cities)
   Exact values visibly printed inside `09_citywise_sales_treemap.png`
   ========================================================================= */
export interface CityTreemapState {
  state: string;
  color: string;
  totalSales: number;
  cities: readonly { city: string; sales: number }[];
}

export const SALES_CITY_TREEMAP: readonly CityTreemapState[] = [
  {
    state: "California",
    color: "#6366f1",
    totalSales: 457688,
    cities: [
      { city: "Los Angeles", sales: 175851 },
      { city: "San Francisco", sales: 112669 },
      { city: "San Diego", sales: 47521 },
      { city: "Anaheim", sales: 7987 },
      { city: "Fresno", sales: 7889 },
      { city: "Sacramento", sales: 7311 },
      { city: "San Jose", sales: 6071 },
      { city: "Oakland", sales: 5964 },
      { city: "Brentwood", sales: 5090 },
      { city: "Long Beach", sales: 4934 },
      { city: "Other CA cities", sales: 76401 },
    ],
  },
  {
    state: "New York",
    color: "#ef5b40",
    totalSales: 310876,
    cities: [
      { city: "New York City", sales: 256368 },
      { city: "Buffalo", sales: 9063 },
      { city: "Long Beach", sales: 8521 },
      { city: "Yonkers", sales: 7658 },
      { city: "Rochester", sales: 6017 },
      { city: "Other NY cities", sales: 23249 },
    ],
  },
  {
    state: "Texas",
    color: "#10b981",
    totalSales: 170188,
    cities: [
      { city: "Houston", sales: 64505 },
      { city: "San Antonio", sales: 21844 },
      { city: "Dallas", sales: 20132 },
      { city: "Huntsville", sales: 6711 },
      { city: "Fort Worth", sales: 6603 },
      { city: "Austin", sales: 6058 },
      { city: "Arlington", sales: 5848 },
      { city: "Other TX cities", sales: 38487 },
    ],
  },
  {
    state: "Washington",
    color: "#a855f7",
    totalSales: 138641,
    cities: [
      { city: "Seattle", sales: 119541 },
      { city: "Bellingham", sales: 3790 },
      { city: "Des Moines", sales: 3550 },
      { city: "Other WA cities", sales: 11760 },
    ],
  },
  {
    state: "Pennsylvania",
    color: "#fb923c",
    totalSales: 116512,
    cities: [
      { city: "Philadelphia", sales: 109077 },
      { city: "Other PA cities", sales: 7435 },
    ],
  },
  {
    state: "Florida",
    color: "#06b6d4",
    totalSales: 89474,
    cities: [
      { city: "Jacksonville", sales: 39133 },
      { city: "Miami", sales: 8673 },
      { city: "Tallahassee", sales: 7251 },
      { city: "Lakeland", sales: 5607 },
      { city: "Tampa", sales: 5196 },
      { city: "Other FL cities", sales: 23614 },
    ],
  },
  {
    state: "Illinois",
    color: "#fb7185",
    totalSales: 80166,
    cities: [
      { city: "Chicago", sales: 48540 },
      { city: "Aurora", sales: 7572 },
      { city: "Other IL cities", sales: 24054 },
    ],
  },
  {
    state: "Ohio",
    color: "#a3e635",
    totalSales: 78258,
    cities: [
      { city: "Columbus", sales: 15901 },
      { city: "Lancaster", sales: 8203 },
      { city: "Newark", sales: 8128 },
      { city: "Cleveland", sales: 6346 },
      { city: "Springfield", sales: 5613 },
      { city: "Other OH cities", sales: 34067 },
    ],
  },
  {
    state: "Michigan",
    color: "#ec4899",
    totalSales: 76270,
    cities: [
      { city: "Detroit", sales: 42447 },
      { city: "Jackson", sales: 15420 },
      { city: "Midland", sales: 5292 },
      { city: "Other MI cities", sales: 13111 },
    ],
  },
  {
    state: "Virginia",
    color: "#f59e0b",
    totalSales: 70637,
    cities: [
      { city: "Springfield", sales: 16629 },
      { city: "Arlington", sales: 14367 },
      { city: "Chesapeake", sales: 5997 },
      { city: "Virginia Beach", sales: 5753 },
      { city: "Alexandria", sales: 5520 },
      { city: "Richmond", sales: 5141 },
      { city: "Other VA cities", sales: 17230 },
    ],
  },
  {
    state: "North Carolina",
    color: "#818cf8",
    totalSales: 55603,
    cities: [
      { city: "Charlotte", sales: 13693 },
      { city: "Burlington", sales: 12681 },
      { city: "Jacksonville", sales: 5577 },
      { city: "Concord", sales: 5112 },
      { city: "Other NC cities", sales: 18540 },
    ],
  },
  {
    state: "Indiana",
    color: "#f87171",
    totalSales: 53555,
    cities: [
      { city: "Lafayette", sales: 19630 },
      { city: "Indianapolis", sales: 9306 },
      { city: "Columbus", sales: 7960 },
      { city: "Richmond", sales: 6235 },
      { city: "Other IN cities", sales: 10424 },
    ],
  },
  {
    state: "Georgia",
    color: "#34d399",
    totalSales: 49096,
    cities: [
      { city: "Atlanta", sales: 17198 },
      { city: "Columbus", sales: 14845 },
      { city: "Roswell", sales: 6652 },
      { city: "Other GA cities", sales: 10401 },
    ],
  },
  {
    state: "Other 36 States",
    color: "#64748b",
    totalSales: 550236,
    cities: [
      { city: "Newark (DE)", sales: 20448 },
      { city: "Minneapolis (MN)", sales: 16871 },
      { city: "Providence (RI)", sales: 15981 },
      { city: "Henderson (KY)", sales: 15661 },
      { city: "Springfield (MO)", sales: 15051 },
      { city: "Lakewood (NJ)", sales: 14852 },
      { city: "Denver (CO)", sales: 12199 },
      { city: "Milwaukee (WI)", sales: 11410 },
      { city: "Phoenix (AZ)", sales: 11000 },
      { city: "Columbia (MD)", sales: 10962 },
      { city: "Remaining cities", sales: 415801 },
    ],
  },
];

/* =========================================================================
   SALES #14, #15, #16 — Segment Totals & Averages
   Read directly from `14_segment_sales_treemap.png`, `15_segment_sales_bars.png`,
   and `16_segment_profit_bars.png`
   ========================================================================= */
export const SALES_SEGMENT_NUMERIC = [
  {
    segment: "Consumer",
    totalSales: 1161401,
    avgSales: 223.73,
    totalProfit: 134119,
    avgProfit: 25.84,
    treemapColor: "#f07c7c",
  },
  {
    segment: "Corporate",
    totalSales: 706146,
    avgSales: 233.82,
    totalProfit: 91979,
    avgProfit: 30.46,
    treemapColor: "#6c7a89",
  },
  {
    segment: "Home Office",
    totalSales: 429653,
    avgSales: 240.97,
    totalProfit: 60299,
    avgProfit: 33.82,
    treemapColor: "#5c6168",
  },
] as const;

/* =========================================================================
   SALES #20 — Monthly Sales by Segment (Consumer, Corporate, Home Office)
   Read directly from `20_monthly_sales_by_segment.png`
   ========================================================================= */
export const SALES_MONTHLY_BY_SEGMENT: Record<
  "Consumer" | "Corporate" | "Home Office",
  Record<2014 | 2015 | 2016 | 2017, readonly number[]>
> = {
  Consumer: {
    2014: [6900, 3100, 12100, 9100, 13000, 25900, 20900, 16100, 59600, 16700, 46300, 37200],
    2015: [14300, 9000, 17300, 22900, 21100, 13100, 19800, 20600, 38600, 17500, 33100, 39600],
    2016: [6300, 16000, 24900, 13900, 32200, 21400, 22700, 14100, 42900, 10200, 41200, 49300],
    2017: [23200, 5700, 35300, 8900, 21500, 20300, 19100, 31900, 43900, 23200, 49800, 50200],
  },
  Corporate: {
    2014: [1700, 1200, 11100, 14900, 9100, 3900, 10100, 7700, 16100, 12900, 21100, 20700],
    2015: [3400, 2800, 16600, 4000, 5300, 8900, 7300, 11200, 16900, 8800, 27400, 16300],
    2016: [9200, 3700, 14800, 16300, 18700, 9600, 13300, 12600, 18200, 32200, 26500, 35900],
    2017: [12300, 8300, 16400, 15100, 13900, 19900, 16500, 25600, 24100, 24900, 44600, 20500],
  },
  "Home Office": {
    2014: [5600, 200, 32900, 4600, 1600, 4700, 3100, 4400, 6200, 2500, 11300, 11600],
    2015: [400, 200, 4900, 7400, 3900, 2900, 1600, 5100, 9200, 5300, 15500, 19000],
    2016: [3100, 3200, 12100, 8600, 6100, 9400, 3500, 4500, 12300, 17300, 11700, 11800],
    2017: [8400, 6300, 7200, 12600, 8800, 12900, 9600, 5600, 19900, 29700, 24100, 13100],
  },
};

/* =========================================================================
   TRAFFIC #07 — Full 10-Feature RF Importance (matching Chart #07 exact bars)
   ========================================================================= */
export const TRAFFIC_RF_IMPORTANCE_FULL: readonly {
  feature: string;
  importance: number;
  group: "Engagement" | "Channel";
  color: string;
}[] = [
  { feature: "Time on Page", importance: 0.299, group: "Engagement", color: "#2b6cb0" },
  { feature: "Session Duration", importance: 0.291, group: "Engagement", color: "#dd7d2a" },
  { feature: "Bounce Rate", importance: 0.167, group: "Engagement", color: "#2f855a" },
  { feature: "Page Views", importance: 0.117, group: "Engagement", color: "#c53030" },
  { feature: "Previous Visits", importance: 0.063, group: "Engagement", color: "#805ad5" },
  { feature: "Traffic Source_1", importance: 0.015, group: "Channel", color: "#7f5548" },
  { feature: "Traffic Source_4", importance: 0.014, group: "Channel", color: "#d67cb0" },
  { feature: "Traffic Source_0", importance: 0.014, group: "Channel", color: "#718096" },
  { feature: "Traffic Source_2", importance: 0.012, group: "Channel", color: "#a4a62c" },
  { feature: "Traffic Source_3", importance: 0.008, group: "Channel", color: "#2da6b6" },
];

/* =========================================================================
   TRAFFIC #11 — 5-Fold CV Learning Curve (matching `11_rf_learning_curve.png`)
   ========================================================================= */
export const TRAFFIC_LEARNING_CURVE: readonly {
  trainSize: number;
  trainR2: number;
  trainLow: number;
  trainHigh: number;
  cvR2: number;
  cvLow: number;
  cvHigh: number;
}[] = [
  { trainSize: 160, trainR2: 0.838, trainLow: 0.812, trainHigh: 0.864, cvR2: 0.118, cvLow: 0.072, cvHigh: 0.164 },
  { trainSize: 520, trainR2: 0.896, trainLow: 0.888, trainHigh: 0.904, cvR2: 0.208, cvLow: 0.134, cvHigh: 0.282 },
  { trainSize: 880, trainR2: 0.899, trainLow: 0.892, trainHigh: 0.906, cvR2: 0.208, cvLow: 0.125, cvHigh: 0.291 },
  { trainSize: 1240, trainR2: 0.895, trainLow: 0.889, trainHigh: 0.901, cvR2: 0.251, cvLow: 0.186, cvHigh: 0.316 },
  { trainSize: 1600, trainR2: 0.894, trainLow: 0.888, trainHigh: 0.90, cvR2: 0.258, cvLow: 0.189, cvHigh: 0.327 },
];

/* =========================================================================
   48-Month Equity & Seasonal Benchmark Series (Jan 2014 – Dec 2017)
   Shared by SalesExploreDrawdownPanel and optional Drawdown view on #18 / #19
   ========================================================================= */
import { SALES_MONTHLY_BY_YEAR } from "./numbers";

const EQ_YEARS = [2014, 2015, 2016, 2017] as const;

function buildMonthlyEquityData() {
  const avgByMonth = Array.from({ length: 12 }, (_, m) => {
    const sum = EQ_YEARS.reduce((acc, yr) => acc + (SALES_MONTHLY_BY_YEAR[yr][m] ?? 0), 0);
    return Math.round(sum / EQ_YEARS.length);
  });

  const monthly: { t: number; v: number }[] = [];
  const seasonalAvg: { t: number; v: number }[] = [];
  for (const yr of EQ_YEARS) {
    const arr = SALES_MONTHLY_BY_YEAR[yr];
    for (let m = 0; m < 12; m++) {
      const t = Date.UTC(yr, m, 15);
      monthly.push({ t, v: arr[m] ?? 0 });
      seasonalAvg.push({ t, v: avgByMonth[m] ?? 0 });
    }
  }
  return { monthly, seasonalAvg };
}

const builtEquity = buildMonthlyEquityData();
export const SALES_MONTHLY_EQUITY_SERIES = builtEquity.monthly;
export const SALES_SEASONAL_BENCHMARK_SERIES = builtEquity.seasonalAvg;
