import { describe, expect, it } from "vitest";
import {
  CHARTS_BY_PROJECT,
  PROJECTS,
  PROJECTS_LIST,
  REVIEWS_BY_PROJECT,
} from "@/data/projects";
import {
  CUSTOMER_EXACT,
  SALES_CATEGORY_MIX,
  TRAFFIC_BENCHMARK,
  TRAFFIC_FINAL_RF_METRICS,
} from "@/data/numbers";
import assetsManifest from "@/generated/assets.json";

describe("PulseBI verified data integrity", () => {
  it("contains all 3 projects with exact expected chart counts (20 + 11 + 0)", () => {
    expect(PROJECTS_LIST).toHaveLength(3);
    expect(CHARTS_BY_PROJECT.sales).toHaveLength(20);
    expect(CHARTS_BY_PROJECT.traffic).toHaveLength(11);
    expect(CHARTS_BY_PROJECT.customer).toHaveLength(0);
    expect(PROJECTS.customer.isAuditProject).toBe(true);
  });

  it("contains all curated review items (10 sales, 15 traffic, 13 customer)", () => {
    expect(REVIEWS_BY_PROJECT.sales).toHaveLength(10);
    expect(REVIEWS_BY_PROJECT.traffic).toHaveLength(15);
    expect(REVIEWS_BY_PROJECT.customer).toHaveLength(13);
  });

  it("verifies every chart image exists in generated assets manifest with PNG dimensions", () => {
    const files = assetsManifest.files as Record<
      string,
      { path: string; width?: number; height?: number; bytes: number }
    >;
    for (const c of [...CHARTS_BY_PROJECT.sales, ...CHARTS_BY_PROJECT.traffic]) {
      const entry = files[c.file];
      expect(entry, `Missing asset entry for ${c.file}`).toBeDefined();
      expect(entry?.width).toBeGreaterThan(0);
      expect(entry?.height).toBeGreaterThan(0);
    }
  });

  it("preserves exact §21 numerical facts", () => {
    const totalCategoryLines = SALES_CATEGORY_MIX.reduce((s, c) => s + c.count, 0);
    expect(totalCategoryLines).toBe(9994);

    expect(TRAFFIC_BENCHMARK).toHaveLength(6);
    expect(TRAFFIC_FINAL_RF_METRICS.cvFolds).toHaveLength(5);
    expect(TRAFFIC_FINAL_RF_METRICS.cvMean).toBe(0.258);

    // Customer imputation impact formula (§10.3): median fill inflates 50.08% to ~59.54%
    const medianFilledRate =
      (CUSTOMER_EXACT.returnsObservedMean * CUSTOMER_EXACT.returnsRecorded +
        CUSTOMER_EXACT.returnsMissing) /
      CUSTOMER_EXACT.totalRows;
    expect(medianFilledRate).toBeCloseTo(0.5954, 3);
  });

  it("applies required audit corrections to chart titles", () => {
    const sales03 = CHARTS_BY_PROJECT.sales.find((c) => c.id === "03");
    expect(sales03?.title).toBe("Order lines per sub-category");
    expect(sales03?.caveat).toBeDefined();

    const traffic08 = CHARTS_BY_PROJECT.traffic.find((c) => c.id === "08");
    expect(traffic08?.caveat?.reviewItemId).toBe("traffic-r3");
  });
});
