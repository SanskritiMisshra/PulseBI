export {
  clamp,
  crisp,
  damp,
  niceDomain,
  niceTicks,
  withAlpha,
  formatPercent,
  gaussian,
} from "../bjork-distribution-plot-utils/components-bjork-ui-charts-_kit-scale";

export function formatCompact(v: number, decimals = 1): string {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(abs / 1_000_000).toFixed(decimals)}M`;
  if (abs >= 1_000) return `${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : decimals)}K`;
  return abs.toFixed(0);
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function timeTicks(
  t0: number,
  t1: number,
  widthPx: number,
  minSpacingPx = 80,
): { t: number; label: string }[] {
  if (!(t1 > t0) || widthPx <= 0) return [];
  const maxTicks = Math.max(2, Math.floor(widthPx / Math.max(36, minSpacingPx)));
  const spanDays = (t1 - t0) / 86_400_000;
  const start = new Date(t0);
  const end = new Date(t1);
  const out: { t: number; label: string }[] = [];

  if (spanDays > 500) {
    // Multi-year ticks: Jan / Jul or yearly Jan
    const stepMonths = spanDays / 30 / maxTicks > 7 ? 12 : 6;
    const yrStart = start.getUTCFullYear();
    const yrEnd = end.getUTCFullYear();
    for (let y = yrStart; y <= yrEnd + 1; y++) {
      for (let m = 0; m < 12; m += stepMonths) {
        const ts = Date.UTC(y, m, 1);
        if (ts >= t0 && ts <= t1) {
          out.push({
            t: ts,
            label: m === 0 ? String(y) : `${SHORT_MONTHS[m]} '${String(y).slice(2)}`,
          });
        }
      }
    }
    return out;
  }

  // Shorter range: evenly spaced UTC ticks
  const step = (t1 - t0) / Math.max(1, maxTicks - 1);
  for (let i = 0; i < maxTicks; i++) {
    const ts = t0 + i * step;
    const d = new Date(ts);
    out.push({
      t: ts,
      label: `${SHORT_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`,
    });
  }
  return out;
}
