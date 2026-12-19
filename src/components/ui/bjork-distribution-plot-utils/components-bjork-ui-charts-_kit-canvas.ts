export {
  useChartCanvas,
  easeOut,
  type CanvasFrame,
} from "../bjork-scatter-brush-utils/components-bjork-ui-charts-_kit-canvas";

export interface LabelPlacement {
  text: string;
  x: number;
  y: number;
  ax: number;
  opacity?: number;
}

export function writeLabels(
  pool: (HTMLSpanElement | null)[],
  cache: string[],
  items: LabelPlacement[],
): void {
  for (let i = 0; i < pool.length; i++) {
    const el = pool[i];
    if (!el) continue;
    const it = items[i];
    if (!it) {
      if (cache[i] !== "") {
        el.style.display = "none";
        cache[i] = "";
      }
      continue;
    }
    const op = it.opacity ?? 1;
    const key = `${it.text}|${Math.round(it.x)}|${Math.round(it.y)}|${it.ax}|${op.toFixed(2)}`;
    if (cache[i] === key) continue;
    cache[i] = key;
    el.style.display = "block";
    el.textContent = it.text;
    el.style.opacity = String(op);
    el.style.transform = `translate3d(${Math.round(it.x)}px, ${Math.round(it.y)}px, 0) translate(${it.ax}%, -50%)`;
  }
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTop: number,
  rBottom: number,
): void {
  const rt = Math.max(0, Math.min(rTop, w / 2, h / 2));
  const rb = Math.max(0, Math.min(rBottom, w / 2, h / 2));
  ctx.moveTo(x + rt, y);
  ctx.lineTo(x + w - rt, y);
  if (rt > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + rt);
  ctx.lineTo(x + w, y + h - rb);
  if (rb > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - rb, y + h);
  ctx.lineTo(x + rb, y + h);
  if (rb > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - rb);
  ctx.lineTo(x, y + rt);
  if (rt > 0) ctx.quadraticCurveTo(x, y, x + rt, y);
  ctx.closePath();
}
