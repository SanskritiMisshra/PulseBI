import type { Chart, ProjectConfig, ProjectSlug, ReviewItem } from "@/types";
import salesChartsJson from "./charts.sales.json";
import trafficChartsJson from "./charts.traffic.json";
import salesReviewJson from "./review.sales.json";
import trafficReviewJson from "./review.traffic.json";
import customerReviewJson from "./review.customer.json";

export const PROJECTS: Record<ProjectSlug, ProjectConfig> = {
  sales: {
    slug: "sales",
    name: "Sales Performance Analysis — US Superstore",
    short: "Sales",
    accent: "#F59E0B",
    domain: "Retail / Sales Analytics",
    type: "Exploratory Data Analysis (EDA)",
    summary:
      "Transaction-level analysis of 9,994 US Superstore order lines (2014–2017) uncovering discount-driven margin leaks, seasonality, regional gaps, and segment profitability.",
    headline:
      "Discount policy is hurting profit in specific lines; sales are strongly seasonal; Home Office is the most valuable segment per transaction.",
    datasetName: "US Superstore data.xls",
    datasetRowsCols: "9,994 order lines × 21 columns (11 kept)",
    datasetNote: "Zero missing values; orders span Jan 2014 – Dec 2017.",
    columns: [
      { name: "Row ID", dtype: "int64", meaning: "Row counter", dropped: true },
      { name: "Order ID", dtype: "object", meaning: "Order identifier (e.g. CA-2016-146682)", dropped: true },
      { name: "Order Date", dtype: "datetime64", meaning: "Date order was placed" },
      { name: "Ship Date", dtype: "datetime64", meaning: "Date order shipped", dropped: true },
      { name: "Ship Mode", dtype: "object", meaning: "First / Second / Standard / Same Day", dropped: true },
      { name: "Customer ID", dtype: "object", meaning: "Customer code", dropped: true },
      { name: "Customer Name", dtype: "object", meaning: "Customer name", dropped: true },
      { name: "Segment", dtype: "object", meaning: "Consumer / Corporate / Home Office" },
      { name: "Country", dtype: "object", meaning: "Always United States (constant)", dropped: true },
      { name: "City", dtype: "object", meaning: "US city" },
      { name: "State", dtype: "object", meaning: "US state" },
      { name: "Postal Code", dtype: "int64", meaning: "ZIP code", dropped: true },
      { name: "Region", dtype: "object", meaning: "East / West / Central / South" },
      { name: "Product ID", dtype: "object", meaning: "Product code", dropped: true },
      { name: "Category", dtype: "object", meaning: "Furniture / Office Supplies / Technology" },
      { name: "Sub-Category", dtype: "object", meaning: "17 product sub-categories" },
      { name: "Product Name", dtype: "object", meaning: "Full product name", dropped: true },
      { name: "Sales", dtype: "float64", meaning: "Order-line sales value ($0.44 – $22,638.48)" },
      { name: "Quantity", dtype: "int64", meaning: "Units sold (1 – 14)" },
      { name: "Discount", dtype: "float64", meaning: "Discount fraction (0.0 – 0.8)" },
      { name: "Profit", dtype: "float64", meaning: "Order-line profit (−$6,599.98 to +$8,399.98)" },
    ],
    tools: ["Python", "pandas", "NumPy", "Matplotlib", "Seaborn", "Plotly", "squarify"],
    kpis: [
      { label: "Order lines", value: "9,994", numericValue: 9994, hint: "2014–2017 · 0 nulls", source: "df.shape = (9994, 21)", tone: "sky" },
      { label: "Office Supplies share", value: "60.3 %", hint: "6,026 of 9,994 lines", source: "Notebook cell 'category_counts'", tone: "mint" },
      { label: "No-discount lines", value: "48 %", hint: "36.6 % carry 20 % discount", source: "Chart 11 — Discount Pie Plot", tone: "lemon" },
      { label: "70–80 % discount tail", value: "≈ 7 %", hint: "4.18 % at 70 % · 3 % at 80 %", source: "Chart 11 — Discount Pie Plot", tone: "coral" },
      { label: "Sub-categories", value: "17", numericValue: 17, hint: "3 top-level categories", source: "df['Sub-Category'].nunique()", tone: "pane" },
      { label: "Regions & Segments", value: "4 · 3", hint: "4 US regions · 3 segments", source: "md §3 Dataset Description", tone: "pane" },
      { label: "Visuals exported", value: "20", numericValue: 20, hint: "9 interactive Plotly · 11 static", source: "public/images/sales/", tone: "pane" },
    ],
    findings: [
      {
        id: "sales-f1",
        title: "Volume vs value",
        text: "Office Supplies = 60.3 % of order lines, but the biggest revenue and profit come from Technology (Phones, Copiers, Accessories) and Furniture (Chairs).",
        charts: ["01", "02", "03"],
      },
      {
        id: "sales-f2",
        title: "Loss-making lines",
        text: "Tables (largest loss), Bookcases and Supplies are unprofitable overall; Machines earn very little profit relative to their high sales.",
        charts: ["04"],
      },
      {
        id: "sales-f3",
        title: "Misaligned discount policy",
        text: "The most discounted sub-categories (Binders ≈ 37 %, Machines ≈ 31 %, Tables ≈ 26 %) are the weakest on profit; the most profitable (Copiers) are discounted far less.",
        charts: ["05", "04"],
      },
      {
        id: "sales-f4",
        title: "Extreme clearance tail",
        text: "48 % of lines have no discount and 36.6 % have 20 %, but ≈ 7 % carry 70–80 % discounts — mostly on low-ticket items that wipe out margin.",
        charts: ["11", "12", "13"],
      },
      {
        id: "sales-f5",
        title: "Regional profit gap",
        text: "West and East lead on profit per line; Central has the lowest average profit (≈ 17); South posts the highest average ticket size.",
        charts: ["06", "07", "08"],
      },
      {
        id: "sales-f6",
        title: "Concentrated metros & loss-making states",
        text: "Revenue concentrates in NYC, LA, Seattle, SF, and Philadelphia; roughly ten states — including a ≈ 170 k sales market losing ≈ −25 k — run at a net loss.",
        charts: ["09", "10"],
      },
      {
        id: "sales-f7",
        title: "Consumer totals vs Home Office unit value",
        text: "Consumer leads totals (≈ 1.16 M sales / ≈ 134 k profit), while Home Office is most valuable per transaction (≈ 241 sales / ≈ 34 profit).",
        charts: ["14", "15", "16", "17"],
      },
      {
        id: "sales-f8",
        title: "Strong seasonality & YoY growth",
        text: "Sales peak in Mar, Sep, Nov, Dec and trough in Jan, Feb, Oct; Consumer drives the peaks while business segments stay steadier; 2017 is strongest.",
        charts: ["19", "20", "18"],
      },
    ],
    recommendations: [
      { area: "Discounting", text: "Cap discounts at ~20 % for Tables, Machines, Bookcases; stop 70–80 % discounts on low-ticket lines.", evidence: "md §5.7, §5.10", charts: ["05", "11", "13"] },
      { area: "Pricing", text: "Review pricing and cost structure for Tables and Machines (high revenue, ≈ zero or negative profit).", evidence: "md §5.6", charts: ["04"] },
      { area: "Promotion", text: "Use higher discounts selectively on high-margin, low-volume items (Copiers, Accessories) to grow volume.", evidence: "md §5.6–5.7", charts: ["04", "05"] },
      { area: "Inventory & Staffing", text: "Stock up and staff for Mar, Sep, Nov, Dec; run targeted promotions in Jan, Feb, Oct.", evidence: "md §5.12", charts: ["19", "20"] },
      { area: "Regional Strategy", text: "Investigate why Central earns half the profit per line of West/East and audit loss-making states.", evidence: "md §5.8–5.9", charts: ["07", "08", "10"] },
      { area: "Segment Strategy", text: "Grow Home Office and Corporate accounts via B2B offers; retain Consumers with frequency programs.", evidence: "md §5.11", charts: ["15", "16"] },
    ],
    workflow: [
      { title: "Load & Inspect", anchor: "52-loading-the-data" },
      { title: "Clean & Drop", anchor: "54-data-cleaning--feature-selection" },
      { title: "Category Mix", anchor: "55-product-category--sub-category-analysis" },
      { title: "Profit & Discounts", anchor: "56-profit--sales-per-sub-category" },
      { title: "Geography", anchor: "58-regional-analysis" },
      { title: "Segments", anchor: "511-customer-segment-analysis" },
      { title: "Seasonality", anchor: "512-time-series--seasonality-analysis" },
    ],
    resumeBullets: [
      "Analysed 9,994 retail order lines across 17 sub-categories, 4 regions, 3 customer segments and 4 years to uncover drivers of sales and profit.",
      "Identified that the most heavily discounted sub-categories (Binders ≈ 37 %, Machines ≈ 31 %, Tables ≈ 26 %) were the least profitable, and that ≈ 7 % of order lines carried 70–80 % discounts — motivating a revised discount policy.",
      "Found Tables, Bookcases and Supplies loss-making overall, and several high-revenue states running at a loss.",
      "Quantified seasonality (peaks in March, September, November, December; troughs in January, February, October) and showed Home Office customers deliver the highest average sales (≈ 241) and profit (≈ 34) per transaction.",
      "Built 20 static and interactive visualisations (sunburst, treemap, bubble, small-multiples, line charts).",
    ],
    report: { file: "reports/SalesPerformanceAnalysis_Data_Analyst.pdf", pages: 15 },
    notebook: "notebooks/Sales_Performance_Analysis_Data_Analyst.ipynb",
    markdownFile: "01_Sales_Performance_Analysis.md",
    credits: ["Juhi Badiyani", "Alaa Sedeeq", "Deepak Mittal (Kaggle reference notebooks)"],
    role: "Analysis review, documentation and dashboard",
    datasetSource: "US Superstore (`US Superstore data.xls`)",
    chartCount: 20,
    suggestedComparePairs: [
      { a: "05", b: "04", label: "Mean Discount vs Profit & Sales" },
      { a: "15", b: "16", label: "Segment Sales vs Segment Profit" },
    ],
  },

  traffic: {
    slug: "traffic",
    name: "Website Traffic Analysis & Conversion Prediction",
    short: "Traffic",
    accent: "#06B6D4",
    domain: "Web Analytics / ML Regression",
    type: "End-to-End Machine Learning",
    summary:
      "EDA, 6-regressor benchmark, scikit-learn Pipeline, and diagnostic audit over 2,000 web sessions showing engagement time drives conversion amid a steep 88.65 % target cap.",
    headline:
      "Best model explains only ≈ 20–26 % of conversion-rate variance — engagement time (Time on Page, Session Duration) carries most of the signal.",
    datasetName: "website_wata.csv",
    datasetRowsCols: "2,000 sessions × 7 columns",
    datasetNote: "No missing values, no NaNs, 0 duplicate rows. Target capped at 1.0 (88.65 % of rows).",
    columns: [
      { name: "Page Views", dtype: "int64", meaning: "Number of pages viewed in the session (0 – 14)" },
      { name: "Session Duration", dtype: "float64", meaning: "Length of session (0.00 – 20.29; units unconfirmed)" },
      { name: "Bounce Rate", dtype: "float64", meaning: "Fraction of single-page sessions (0.01 – 0.84)" },
      { name: "Traffic Source", dtype: "object", meaning: "Organic / Paid / Referral / Social / Direct" },
      { name: "Time on Page", dtype: "float64", meaning: "Time spent on the page (0.07 – 24.80)" },
      { name: "Previous Visits", dtype: "int64", meaning: "Count of prior visits (0 – 9)" },
      { name: "Conversion Rate", dtype: "float64", meaning: "Target variable (0.34 – 1.00 raw; rescaled ÷100 in notebook)" },
    ],
    tools: ["Python", "pandas", "NumPy", "Matplotlib", "Seaborn", "scikit-learn", "XGBoost", "SciPy"],
    kpis: [
      { label: "Sessions analysed", value: "2,000", numericValue: 2000, hint: "7 columns · 0 nulls · 0 dupes", source: "df.shape = (2000, 7)", tone: "sky" },
      { label: "Hold-out R²", value: "0.22", hint: "Adjusted R² 0.2051 (n = 400)", source: "Seeded RF Pipeline (§10.1)", tone: "mint" },
      { label: "5-fold CV R²", value: "0.258", hint: "Folds range 0.145 – 0.343", source: "cross_val_score(cv=5) (§10.3)", tone: "lemon" },
      { label: "Test MAPE", value: "2.48 %", hint: "Small due to narrow cap band", source: "Seeded RF Pipeline (§10.1)", tone: "coral" },
      { label: "Models benchmarked", value: "6", numericValue: 6, hint: "Ridge, Lasso, RF, GB, XGB, SVR", source: "Benchmark loop (§8.2)", tone: "pane" },
      { label: "Visuals exported", value: "11", numericValue: 11, hint: "EDA + model diagnostics", source: "public/images/traffic/", tone: "pane" },
    ],
    findings: [
      {
        id: "traffic-f1",
        title: "Modest real explanatory power",
        text: "The seeded Random Forest pipeline reaches R² = 0.22 on the 400-row hold-out set (5-fold CV mean 0.258, MAPE 2.48 %); low-converting sessions are consistently over-predicted.",
        charts: ["09", "10", "11"],
      },
      {
        id: "traffic-f2",
        title: "Engagement time carries ≈ 60 % of signal",
        text: "Time on Page (≈ 0.30 importance, r = 0.23) and Session Duration (≈ 0.29, r = 0.18) dominate conversion signal; Traffic Source contributes < 6 % combined.",
        charts: ["07", "05", "06", "02"],
      },
      {
        id: "traffic-f3",
        title: "Ceiling-bound target (≈ 88.65 % at cap)",
        text: "Roughly 88.65 % of sessions sit flat at 100 % conversion, with lower conversion appearing almost exclusively in short sessions — making classification or two-stage modelling a better formulation.",
        charts: ["04", "03", "01"],
      },
      {
        id: "traffic-f4",
        title: "Overfitting & diagnostic defects caught in audit",
        text: "Learning curves expose heavy overfitting (Train R² ≈ 0.90 vs CV ≈ 0.26), chart 08 mistakenly plots SVR predictions on the x-axis, and written summary metrics diverge from executed outputs.",
        charts: ["11", "08"],
      },
    ],
    workflow: [
      { title: "Load & Inspect", anchor: "61-first-look" },
      { title: "Imbalance & Rescale", anchor: "62-class-imbalance-experiments" },
      { title: "EDA & Correlations", anchor: "7-step-3--exploratory-visualisations" },
      { title: "6-Model Benchmark", anchor: "8-step-4--model-selection" },
      { title: "RF Pipeline", anchor: "9-step-5--model-pipeline--training" },
      { title: "Evaluate & Diagnose", anchor: "10-step-6--model-evaluation" },
      { title: "Persist Model", anchor: "11-step-7--saving-the-model" },
    ],
    resumeBullets: [
      "Analysed 2,000 website sessions (7 features) to identify drivers of conversion; found that engagement-time metrics (Time on Page, Session Duration) account for ≈ 60 % of Random Forest feature importance, while traffic channel contributes < 6 %.",
      "Benchmarked six regressors (Ridge, Lasso, Random Forest, Gradient Boosting, XGBoost, SVR) and built a scikit-learn Pipeline (StandardScaler + OneHotEncoder + RandomForest) that reached R² ≈ 0.22 (CV mean 0.258) and MAPE ≈ 2.5 %.",
      "Diagnosed a ceiling-bound target (88.65 % of rows at 100 % conversion) using scatter, residual, learning-curve and error-distribution analysis; identified overfitting from a ≈ 0.9 vs ≈ 0.26 train/CV R² gap and proposed a two-stage / classification reformulation.",
      "Persisted the full preprocessing + model pipeline with pickle for reuse on raw feature inputs.",
    ],
    report: { file: "reports/website-traffic-analysis_Data_Analyst.pdf", pages: 25 },
    notebook: "notebooks/website-traffic-analysis_Data_Analyst.ipynb",
    markdownFile: "02_Website_Traffic_Analysis.md",
    credits: ["Girish Shenoy (Original notebook author; github.com/girishshen/Website-Traffic-Analysis)"],
    role: "Analysis review, documentation and dashboard",
    datasetSource: "Kaggle \"website-traffic\" (`website_wata.csv`)",
    chartCount: 11,
    suggestedComparePairs: [
      { a: "05", b: "06", label: "Correlation Heatmaps (Default vs Coolwarm)" },
      { a: "09", b: "10", label: "Actual vs Predicted & Error Distribution" },
    ],
  },

  customer: {
    slug: "customer",
    name: "Customer Behavior Analysis — Alfido Tech Task 1",
    short: "Customer",
    accent: "#8B5CF6",
    domain: "E-Commerce / Data Quality Audit",
    type: "Data Audit & Unexecuted Notebook Review",
    summary:
      "Honest technical audit of a 250,000-transaction e-commerce notebook where only loading and profiling executed — documenting 11 verified facts, 13 defects, and a drop-in completion script.",
    headline:
      "Only data loading and profiling ran on the 250,000-row dataset; plotting failed on a placeholder column and segmentation/churn modelling were never executed.",
    datasetName: "ecommerce_customer_data_large.csv",
    datasetRowsCols: "250,000 transactions × 13 columns",
    datasetNote: "Memory ≈ 24.8 MB · Customer IDs 1–50,000 · 47,382 missing Returns (18.95 %) · 0 duplicate rows.",
    columns: [
      { name: "Customer ID", dtype: "int64", meaning: "Customer identifier (1 – 50,000)" },
      { name: "Purchase Date", dtype: "object", meaning: "Timestamp string (needs pd.to_datetime)" },
      { name: "Product Category", dtype: "object", meaning: "e.g. Home, Electronics, Books" },
      { name: "Product Price", dtype: "int64", meaning: "Unit price (10 – 500)" },
      { name: "Quantity", dtype: "int64", meaning: "Units purchased (1 – 5)" },
      { name: "Total Purchase Amount", dtype: "int64", meaning: "Order total (100 – 5,350; ≠ Price × Qty)" },
      { name: "Payment Method", dtype: "object", meaning: "PayPal / Credit Card / Cash …" },
      { name: "Customer Age", dtype: "int64", meaning: "Age (18 – 70) — exact duplicate of Age" },
      { name: "Returns", dtype: "float64", meaning: "1.0 = returned, 0.0 = not returned (47,382 missing)" },
      { name: "Customer Name", dtype: "object", meaning: "Customer name (PII)" },
      { name: "Age", dtype: "int64", meaning: "Age (18 – 70) — identical statistics to Customer Age" },
      { name: "Gender", dtype: "object", meaning: "Male / Female" },
      { name: "Churn", dtype: "int64", meaning: "1 = churned, 0 = retained (row mean 0.2005)" },
    ],
    tools: ["Python", "pandas", "NumPy", "Matplotlib", "Seaborn", "scikit-learn (imported, unused)"],
    kpis: [
      { label: "Transactions", value: "250,000", numericValue: 250000, hint: "13 columns · ≈ 24.8 MB", source: "df.info()", tone: "sky" },
      { label: "Customer IDs", value: "1–50,000", hint: "~5 transactions per ID", source: "df.describe() max = 50,000", tone: "mint" },
      { label: "Churn flag mean", value: "0.2005", hint: "≈ 20 % of rows (80/20)", source: "df.describe() → Churn mean", tone: "lemon" },
      { label: "Missing Returns", value: "47,382", numericValue: 47382, hint: "18.95 % · only column with nulls", source: "df.isnull().sum()", tone: "coral" },
      { label: "Duplicate rows", value: "0", numericValue: 0, hint: "Count stays 250,000 after drop", source: "df.drop_duplicates()", tone: "pane" },
      { label: "Rendered charts", value: "0", numericValue: 0, hint: "Intentionally empty — audit only", source: "Notebook contains 0 outputs", tone: "pane" },
    ],
    findings: [
      {
        id: "customer-f1",
        title: "250k transactions, 0 duplicates, 18.95 % missing Returns",
        text: "Only Returns contains nulls (47,382 of 250,000 rows). Among the 202,618 recorded rows, 50.08 % are flagged as returned — and median imputation would inflate that to ≈ 59.5 %.",
      },
      {
        id: "customer-f2",
        title: "Redundant Age column & 20 % row-level churn",
        text: "Age and Customer Age have identical distributions (18–70, mean 43.80). Customer attributes repeat per row, so row-level churn (0.2005) over-weights frequent buyers.",
      },
      {
        id: "customer-f3",
        title: "Total Purchase Amount ≠ Product Price × Quantity",
        text: "Maximum Price × Quantity is 500 × 5 = 2,500, yet totals reach 5,350 — and row 0 shows 177 × 1 = 177 against a recorded total of 2,427.",
      },
      {
        id: "customer-f4",
        title: "Stated objectives (segments, patterns, churn) not performed",
        text: "StandardScaler and KMeans were imported but never called, plotting failed on KeyError: 'column_name', and final summary cells still hold placeholders.",
      },
    ],
    workflow: [
      { title: "Data Load (Ran)", anchor: "42-load-the-data" },
      { title: "Profile & Nulls (Ran)", anchor: "44-structure-and-statistics" },
      { title: "Plot Failed (KeyError)", anchor: "47-the-failed-plotting-cell" },
      { title: "Cleaning (Not Run)", anchor: "48-data-cleaning-written-not-executed" },
      { title: "EDA & Insights (Not Run)", anchor: "49-exploratory-data-analysis-written-not-executed" },
      { title: "Defects Audit (13)", anchor: "6-defects-found--how-to-fix-them" },
      { title: "Completion Script", anchor: "8-completed-analysis-script" },
    ],
    resumeBullets: [
      "Audited a 250,000-transaction e-commerce dataset (customer IDs up to 50,000, 13 variables): profiled distributions, confirmed no duplicates, found that 18.95 % of Returns values were missing, and detected a redundant Age/Customer Age pair.",
      "Identified a ≈ 20 % churn rate (80/20 imbalance) and flagged data-quality issues (return rate of ≈ 50 %, order totals inconsistent with price × quantity).",
    ],
    resumeUnverifiedBullets: [
      "Engineered a customer-level feature table (RFM, average order value, return rate, tenure) and segmented customers into k groups with K-Means (silhouette-selected k).",
      "Trained Logistic Regression and Random Forest churn classifiers (class-weighted), achieving ROC-AUC of X.",
      "Delivered category, seasonality and segment-level churn insights with targeted retention recommendations.",
    ],
    report: { file: "reports/customer-behavior-analysis-task1-Data_Analyst.pdf", pages: 10 },
    notebook: "notebooks/customer-behavior-analysis-task1-Data_Analyst.ipynb",
    markdownFile: "03_Customer_Behavior_Analysis.md",
    credits: ["Alfido Tech — Task 1 brief"],
    role: "Data audit, defect review, completion script and dashboard",
    datasetSource: "Kaggle \"customer-behavior-analysis\" (`ecommerce_customer_data_large.csv`)",
    chartCount: 0,
    isAuditProject: true,
  },
};

export const PROJECTS_LIST: ProjectConfig[] = [PROJECTS.sales, PROJECTS.traffic, PROJECTS.customer];

export const CHARTS_BY_PROJECT: Record<ProjectSlug, Chart[]> = {
  sales: salesChartsJson as Chart[],
  traffic: trafficChartsJson as Chart[],
  customer: [],
};

export const REVIEWS_BY_PROJECT: Record<ProjectSlug, ReviewItem[]> = {
  sales: salesReviewJson as ReviewItem[],
  traffic: trafficReviewJson as ReviewItem[],
  customer: customerReviewJson as ReviewItem[],
};

export function isProjectSlug(value: string | undefined): value is ProjectSlug {
  return value === "sales" || value === "traffic" || value === "customer";
}

export function getProject(slug: ProjectSlug): ProjectConfig {
  return PROJECTS[slug];
}

export function getProjectCharts(slug: ProjectSlug): Chart[] {
  return CHARTS_BY_PROJECT[slug];
}

export function getProjectReview(slug: ProjectSlug): ReviewItem[] {
  return REVIEWS_BY_PROJECT[slug];
}
