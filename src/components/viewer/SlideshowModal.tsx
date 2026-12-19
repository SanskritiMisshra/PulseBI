import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import type { Chart } from "@/types";
import { assetUrl, cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

interface SlideshowModalProps {
  charts: Chart[];
  startChartId: string | null;
  onClose: () => void;
}

export function SlideshowModal({ charts, startChartId, onClose }: SlideshowModalProps) {
  const initialIdx = Math.max(
    0,
    charts.findIndex((c) => c.id === startChartId),
  );
  const [idx, setIdx] = useState(initialIdx);
  const [playing, setPlaying] = useState(true);
  const [chromeVisible, setChromeVisible] = useState(true);
  const idleTimer = useRef<number | null>(null);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);

  useEffect(() => {
    if (startChartId) {
      const found = charts.findIndex((c) => c.id === startChartId);
      if (found >= 0) setIdx(found);
    }
  }, [charts, startChartId]);

  const bumpChrome = useCallback(() => {
    setChromeVisible(true);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setChromeVisible(false), 3000);
  }, []);

  useEffect(() => {
    if (!startChartId) return;
    bumpChrome();
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [bumpChrome, startChartId]);

  useEffect(() => {
    if (!startChartId || !playing) return;
    const t = window.setInterval(() => {
      setIdx((i) => (i + 1) % charts.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [charts.length, playing, startChartId]);

  useEffect(() => {
    if (!startChartId) return;
    const onKey = (e: KeyboardEvent) => {
      bumpChrome();
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") setIdx((i) => (i + 1) % charts.length);
      else if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + charts.length) % charts.length);
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bumpChrome, charts.length, onClose, startChartId]);

  if (!startChartId) return null;
  const chart = charts[idx];
  if (!chart) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentation slideshow"
      onMouseMove={bumpChrome}
      onClick={bumpChrome}
      className="fixed inset-0 z-[105] flex flex-col bg-[#06090f] text-slate-100"
    >
      {/* Top chrome (fades after 3s idle) */}
      <div
        className={cn(
          "flex items-center justify-between px-6 py-4 transition-opacity duration-300",
          chromeVisible ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0b0f17]">
            {String(idx + 1).padStart(2, "0")} / {String(charts.length).padStart(2, "0")}
          </span>
          <span className="font-display text-base font-bold">{chart.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPlaying((p) => !p);
            }}
            className="cb-btn cb-btn-sm border-white/20 bg-white/10 text-white"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? "Pause" : "Auto-advance"}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Exit slideshow"
            className="cb-btn cb-btn-sm border-white/20 bg-white/10 text-white"
          >
            <X size={15} />
            Exit
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-14 py-2">
        <button
          type="button"
          aria-label="Previous slide"
          onClick={(e) => {
            e.stopPropagation();
            setIdx((i) => (i - 1 + charts.length) % charts.length);
          }}
          className={cn(
            "absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition-opacity hover:bg-white/20",
            chromeVisible ? "opacity-100" : "opacity-0",
          )}
        >
          <ChevronLeft size={22} />
        </button>

        <div className={cn("paper-frame max-h-full max-w-5xl", darkAdapt && "dark-adapt")}>
          <img
            src={assetUrl(chart.file)}
            alt={chart.alt}
            className="max-h-[68vh] w-auto max-w-full object-contain"
          />
        </div>

        <button
          type="button"
          aria-label="Next slide"
          onClick={(e) => {
            e.stopPropagation();
            setIdx((i) => (i + 1) % charts.length);
          }}
          className={cn(
            "absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition-opacity hover:bg-white/20",
            chromeVisible ? "opacity-100" : "opacity-0",
          )}
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Big Caption Bar */}
      <div className="border-t border-white/10 bg-black/50 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-display text-base font-semibold sm:text-lg">{chart.insight}</p>
          <p className="mt-1 text-xs text-slate-400">{chart.caption}</p>
        </div>
      </div>
    </div>
  );
}
