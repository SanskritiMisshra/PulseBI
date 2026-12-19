export {
  clamp,
  crisp,
  damp,
  niceDomain,
  niceTicks,
  withAlpha,
  formatNumber,
  formatFixed,
  formatSigned,
  gaussian,
} from "../bjork-scatter-brush-utils/components-bjork-ui-charts-_kit-scale";

export function quantile(sorted: number[], q: number): number {
  const n = sorted.length;
  if (!n) return 0;
  if (n === 1) return sorted[0] ?? 0;
  const pos = Math.max(0, Math.min(1, q)) * (n - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(n - 1, lo + 1);
  const frac = pos - lo;
  return (sorted[lo] ?? 0) * (1 - frac) + (sorted[hi] ?? 0) * frac;
}

export function silverman(sorted: number[]): number {
  const n = sorted.length;
  if (n < 2) return 0;
  let sum = 0;
  for (const v of sorted) sum += v;
  const mean = sum / n;
  let sq = 0;
  for (const v of sorted) {
    const d = v - mean;
    sq += d * d;
  }
  const sd = Math.sqrt(sq / Math.max(1, n - 1));
  const iqr = quantile(sorted, 0.75) - quantile(sorted, 0.25);
  const spread = iqr > 0 ? Math.min(sd, iqr / 1.34) : sd;
  return spread > 0 ? 0.9 * spread * Math.pow(n, -0.2) : 0;
}

const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);

/** Fast Gaussian KDE evaluated on a sorted array (subsampled if > 1200 points for 60fps smoothness). */
export function kde(sorted: number[], x: number, bw: number): number {
  const n = sorted.length;
  if (!n || !(bw > 0)) return 0;
  const step = n > 1200 ? Math.ceil(n / 1200) : 1;
  let acc = 0;
  let count = 0;
  for (let i = 0; i < n; i += step) {
    const u = (x - (sorted[i] ?? 0)) / bw;
    if (u > -4.5 && u < 4.5) {
      acc += Math.exp(-0.5 * u * u);
    }
    count++;
  }
  return (acc * INV_SQRT_2PI) / (Math.max(1, count) * bw);
}

export function formatPercent(share: number, decimals = 1): string {
  if (!Number.isFinite(share)) return "–";
  return `${(share * 100).toFixed(decimals)}%`;
}
