import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");
const outFile = path.join(rootDir, "src", "generated", "assets.json");

const EXPECTED_SALES_IMAGES = [
  "01_category_distribution_pie.png",
  "02_sunburst_category_subcategory.png",
  "03_subcategory_pie_order_counts.png",
  "04_total_and_mean_profit_sales_by_subcategory.png",
  "05_mean_discount_by_subcategory.png",
  "06_subcategory_orders_by_region.png",
  "07_avg_sales_profit_by_region.png",
  "08_avg_sales_profit_by_state_per_region.png",
  "09_citywise_sales_treemap.png",
  "10_state_sales_vs_profit_scatter.png",
  "11_discount_level_pie.png",
  "12_discount_histogram.png",
  "13_sales_distribution_per_discount_level.png",
  "14_segment_sales_treemap.png",
  "15_segment_sales_bars.png",
  "16_segment_profit_bars.png",
  "17_sales_vs_profit_by_segment_scatter.png",
  "18_avg_sales_profit_over_time.png",
  "19_monthly_sales_by_year.png",
  "20_monthly_sales_by_segment.png",
];

const EXPECTED_TRAFFIC_IMAGES = [
  "01_page_views_distribution.png",
  "02_traffic_source_counts.png",
  "03_session_duration_histogram.png",
  "04_session_duration_vs_conversion.png",
  "05_corr_heatmap_label_encoded.png",
  "06_corr_heatmap_coolwarm.png",
  "07_rf_feature_importance.png",
  "08_rf_residual_plot.png",
  "09_rf_actual_vs_predicted.png",
  "10_rf_error_distribution.png",
  "11_rf_learning_curve.png",
];

const EXPECTED_REPORTS = [
  "reports/SalesPerformanceAnalysis_Data_Analyst.pdf",
  "reports/website-traffic-analysis_Data_Analyst.pdf",
  "reports/customer-behavior-analysis-task1-Data_Analyst.pdf",
];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readPngDimensions(filePath) {
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.alloc(24);
  try {
    fs.readSync(fd, buf, 0, 24, 0);
  } finally {
    fs.closeSync(fd);
  }
  const sig = "89504e470d0a1a0a";
  if (buf.subarray(0, 8).toString("hex") !== sig) {
    throw new Error(`Invalid PNG signature in ${filePath}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

function walkPublic(dir, base = "") {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const abs = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...walkPublic(abs, rel));
    } else if (entry.isFile()) {
      const stat = fs.statSync(abs);
      const item = {
        path: rel,
        bytes: stat.size,
        size: formatBytes(stat.size),
      };
      if (entry.name.toLowerCase().endsWith(".png")) {
        const dims = readPngDimensions(abs);
        item.width = dims.width;
        item.height = dims.height;
      }
      results.push(item);
    }
  }
  return results;
}

// Validate required images
const missingImages = [];
for (const name of EXPECTED_SALES_IMAGES) {
  const p = path.join(publicDir, "images", "sales", name);
  if (!fs.existsSync(p)) missingImages.push(`public/images/sales/${name}`);
}
for (const name of EXPECTED_TRAFFIC_IMAGES) {
  const p = path.join(publicDir, "images", "traffic", name);
  if (!fs.existsSync(p)) missingImages.push(`public/images/traffic/${name}`);
}

if (missingImages.length > 0) {
  console.error("ERROR: Missing required chart image(s):\n" + missingImages.map((m) => `  - ${m}`).join("\n"));
  process.exit(1);
}

// Validate reports (strict if STRICT_REPORTS=1, otherwise warn clearly)
const missingReports = [];
for (const rel of EXPECTED_REPORTS) {
  if (!fs.existsSync(path.join(publicDir, rel))) {
    missingReports.push(`public/${rel}`);
  }
}
if (missingReports.length > 0) {
  const msg =
    "Optional/pending report PDF(s) not yet placed in public/reports/:\n" +
    missingReports.map((m) => `  - ${m}`).join("\n");
  if (process.env.STRICT_REPORTS === "1") {
    console.error("ERROR: " + msg);
    process.exit(1);
  } else {
    console.warn("WARN: " + msg);
  }
}

const files = walkPublic(publicDir);
const byPath = {};
for (const f of files) {
  byPath[f.path] = f;
}

const payload = {
  generatedAt: new Date().toISOString(),
  counts: {
    salesImages: EXPECTED_SALES_IMAGES.length,
    trafficImages: EXPECTED_TRAFFIC_IMAGES.length,
    customerImages: 0,
    reportsPresent: EXPECTED_REPORTS.length - missingReports.length,
    reportsExpected: EXPECTED_REPORTS.length,
  },
  files: byPath,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(payload, null, 2) + "\n", "utf8");
console.log(
  `[build-assets] Wrote ${Object.keys(byPath).length} asset entries to src/generated/assets.json`,
);
