import { useCallback, useEffect, useRef } from "react";

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

export interface LabelPlacement {
  text: string;
  x: number;
  y: number;
  ax: number;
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
    const key = `${it.text}|${Math.round(it.x)}|${Math.round(it.y)}|${it.ax}`;
    if (cache[i] === key) continue;
    cache[i] = key;
    el.style.display = "block";
    el.textContent = it.text;
    el.style.transform = `translate3d(${Math.round(it.x)}px, ${Math.round(it.y)}px, 0) translate(${it.ax}%, -50%)`;
  }
}

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  dt: number;
}

export function useChartCanvas(draw: (frame: CanvasFrame) => boolean) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);

  useEffect(() => {
    drawRef.current = draw;
  });

  const step = useCallback((ts: number) => {
    rafRef.current = null;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dt = lastTsRef.current ? Math.min(0.05, Math.max(0.001, (ts - lastTsRef.current) / 1000)) : 0.016;
    lastTsRef.current = ts;

    const keepGoing = drawRef.current({ ctx, w, h, dt });
    if (rootRef.current) {
      rootRef.current.dataset.loop = keepGoing ? "running" : "idle";
    }
    if (keepGoing) {
      rafRef.current = window.requestAnimationFrame(step);
    } else {
      lastTsRef.current = 0;
    }
  }, []);

  const wake = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(step);
  }, [step]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => wake());
    ro.observe(host);
    wake();
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [wake]);

  return { rootRef, hostRef, canvasRef, wake };
}
