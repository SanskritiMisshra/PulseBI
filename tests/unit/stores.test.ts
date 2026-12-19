import { describe, expect, it, beforeEach } from "vitest";
import { useFavouritesStore } from "@/store/favourites";
import { useProgressStore } from "@/store/progress";

describe("PulseBI stores", () => {
  beforeEach(() => {
    useFavouritesStore.getState().clear();
  });

  it("toggles, reorders, and removes favourite charts", () => {
    const store = useFavouritesStore.getState();
    expect(store.toggle("sales", "01")).toBe(true);
    expect(store.toggle("sales", "05")).toBe(true);
    expect(store.toggle("traffic", "07")).toBe(true);
    expect(useFavouritesStore.getState().items.map((x) => x.chartId)).toEqual(["01", "05", "07"]);

    useFavouritesStore.getState().reorder(0, 2);
    expect(useFavouritesStore.getState().items.map((x) => x.chartId)).toEqual(["05", "07", "01"]);

    expect(useFavouritesStore.getState().toggle("sales", "05")).toBe(false);
    expect(useFavouritesStore.getState().items.map((x) => x.chartId)).toEqual(["07", "01"]);
  });

  it("tracks unique viewed charts per project without duplication", () => {
    useProgressStore.getState().markChartViewed("sales", "04");
    useProgressStore.getState().markChartViewed("sales", "04");
    useProgressStore.getState().markChartViewed("sales", "05");
    expect(useProgressStore.getState().viewedCharts.sales).toEqual(["04", "05"]);
  });
});
