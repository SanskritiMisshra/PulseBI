export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function crisp(v: number): number {
  return Math.round(v) + 0.5;
}

export function damp(cur: number, target: number, tau: number, dt: number): number {
  if (tau <= 0) return target;
  return cur + (target - cur) * (1 - Math.exp(-dt / tau));
}

export function niceStep(range: number, targetTicks: number): number {
  const rough = range / Math.max(1, targetTicks);
  if (!Number.isFinite(rough) || rough <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / pow;
  const mult = norm <= 1.5 ? 1 : norm <= 3 ? 2 : norm <= 7 ? 5 : 10;
  return mult * pow;
}

export function niceDomain(min: number, max: number, ticks = 6): [number, number] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) return [min - 1, max + 1];
  const pad = (max - min) * 0.05;
  const lo = min - pad;
  const hi = max + pad;
  const step = niceStep(hi - lo, ticks);
  return [Math.floor(lo / step) * step, Math.ceil(hi / step) * step];
}

export function niceTicks(min: number, max: number, count = 6): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [min];
  const step = niceStep(max - min, count);
  const start = Math.ceil(min / step - 1e-9) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 1e-6 && out.length < 24; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(10)));
  }
  return out;
}

export function withAlpha(color: string, alpha: number): string {
  const a = clamp(alpha, 0, 1);
  const c = color.trim();
  if (c.startsWith("#")) {
    let hex = c.slice(1);
    if (hex.length === 3) hex = hex.split("").map((ch) => ch + ch).join("");
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    }
  }
  const rgbMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(c);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${a.toFixed(3)})`;
  }
  return c;
}

export function formatNumber(v: number, maxDecimals = 1): string {
  if (!Number.isFinite(v)) return "–";
  const neg = v < 0;
  const s = Math.abs(v).toLocaleString("en-US", {
    maximumFractionDigits: maxDecimals,
  });
  return neg ? `−${s}` : s;
}

export function formatFixed(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return "–";
  const neg = v < 0;
  const s = Math.abs(v).toFixed(decimals);
  return neg ? `−${s}` : s;
}

export function formatSigned(v: number, fmt: (n: number) => string): string {
  if (!Number.isFinite(v)) return "–";
  if (v < 0) return `−${fmt(-v)}`;
  return `+${fmt(v)}`;
}

export function gaussian(rnd: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rnd();
  while (v === 0) v = rnd();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}
