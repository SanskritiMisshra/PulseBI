import { useRef, useState } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { Columns2, Lock, SlidersHorizontal, Unlock, X } from "lucide-react";
import type { Chart, ProjectSlug } from "@/types";
import { PROJECTS } from "@/data/projects";
import { Segmented } from "@/components/ui/corbel-primitives";
import { assetUrl, cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

interface CompareViewProps {
  project: ProjectSlug;
  charts: Chart[];
  initialLeftId?: string;
  initialRightId?: string;
  onClose: () => void;
}

export function CompareView({
  project,
  charts,
  initialLeftId,
  initialRightId,
  onClose,
}: CompareViewProps) {
  const proj = PROJECTS[project];
  const defaultPair = proj.suggestedComparePairs?.[0];
  const [leftId, setLeftId] = useState(initialLeftId ?? defaultPair?.a ?? charts[0]?.id ?? "01");
  const [rightId, setRightId] = useState(
    initialRightId ??
      (initialLeftId && initialLeftId === defaultPair?.a
        ? defaultPair.b
        : defaultPair?.b ?? charts[1]?.id ?? "02"),
  );
  const [mode, setMode] = useState<"side" | "slider">("side");
  const [syncLock, setSyncLock] = useState(true);
  const [sliderPos, setSliderPos] = useState(50);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);

  const leftRef = useRef<ReactZoomPanPinchRef | null>(null);
  const rightRef = useRef<ReactZoomPanPinchRef | null>(null);
  const syncing = useRef(false);

  const leftChart = charts.find((c) => c.id === leftId) ?? charts[0];
  const rightChart = charts.find((c) => c.id === rightId) ?? charts[1] ?? charts[0];

  const syncTransform = (source: "left" | "right", state: { scale: number; positionX: number; positionY: number }) => {
    if (!syncLock || syncing.current) return;
    syncing.current = true;
    const target = source === "left" ? rightRef.current : leftRef.current;
    target?.setTransform(state.positionX, state.positionY, state.scale, 0);
    window.requestAnimationFrame(() => {
      syncing.current = false;
    });
  };

  if (!leftChart || !rightChart) return null;

  return (
    <section aria-label="Compare charts" className="cb-pane p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Columns2 size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold">Compare Charts</h2>
            <p className="cb-faint text-xs">
              Inspect any two {proj.short} visuals side-by-side (synced zoom) or with an overlay slider.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            small
            label="Compare mode"
            value={mode}
            onChange={(m) => setMode(m as "side" | "slider")}
            items={[
              { id: "side", label: "Side-by-side" },
              { id: "slider", label: "Overlay slider" },
            ]}
          />
          {mode === "side" && (
            <button
              type="button"
              onClick={() => setSyncLock((v) => !v)}
              aria-pressed={syncLock}
              className={cn("cb-btn cb-btn-sm", syncLock && "border-[var(--accent)] text-[var(--accent)]")}
            >
              {syncLock ? <Lock size={13} /> : <Unlock size={13} />}
              {syncLock ? "Zoom locked" : "Independent"}
            </button>
          )}
          <button type="button" onClick={onClose} className="cb-btn cb-btn-ghost cb-btn-sm">
            <X size={15} />
            Exit compare
          </button>
        </div>
      </div>

      {/* Pre-suggested insightful pairs */}
      {proj.suggestedComparePairs && proj.suggestedComparePairs.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="cb-faint text-xs font-semibold">Suggested pairs:</span>
          {proj.suggestedComparePairs.map((pair) => (
            <button
              key={`${pair.a}-${pair.b}`}
              type="button"
              onClick={() => {
                setLeftId(pair.a);
                setRightId(pair.b);
              }}
              className="cb-btn cb-btn-sm"
            >
              #{pair.a} ↔ #{pair.b} · {pair.label}
            </button>
          ))}
        </div>
      )}

      {/* Selectors */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-xs font-semibold">
          <span className="cb-muted">Chart A (Left / Base)</span>
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="cb-input h-10 text-xs font-semibold"
          >
            {charts.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} — {c.title}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs font-semibold">
          <span className="cb-muted">Chart B (Right / Overlay)</span>
          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="cb-input h-10 text-xs font-semibold"
          >
            {charts.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} — {c.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {mode === "side" ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {[
            { chart: leftChart, refObj: leftRef, side: "left" as const },
            { chart: rightChart, refObj: rightRef, side: "right" as const },
          ].map(({ chart, refObj, side }) => (
            <div key={`${side}-${chart.id}`} className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-display truncate text-sm font-bold">
                  #{chart.id} {chart.title}
                </p>
                <button
                  type="button"
                  className="cb-faint text-xs hover:underline"
                  onClick={() => refObj.current?.resetTransform()}
                >
                  Reset
                </button>
              </div>
              <div className={cn("paper-frame h-[340px] sm:h-[420px]", darkAdapt && "dark-adapt")}>
                <TransformWrapper
                  ref={refObj}
                  minScale={0.7}
                  maxScale={4}
                  onTransformed={(_, state) => syncTransform(side, state)}
                >
                  <TransformComponent
                    wrapperStyle={{ width: "100%", height: "100%" }}
                    contentStyle={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
                  >
                    <img
                      src={assetUrl(chart.file)}
                      alt={chart.alt}
                      className="max-h-full max-w-full object-contain"
                    />
                  </TransformComponent>
                </TransformWrapper>
              </div>
              <p className="cb-muted mt-2.5 text-xs leading-relaxed">{chart.insight}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold">
              A: #{leftChart.id} {leftChart.title}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[var(--accent)]">
              <SlidersHorizontal size={13} />
              {sliderPos}%
            </span>
            <span className="font-semibold">
              B: #{rightChart.id} {rightChart.title}
            </span>
          </div>
          <div
            className={cn(
              "paper-frame relative mx-auto h-[380px] max-w-4xl select-none sm:h-[480px]",
              darkAdapt && "dark-adapt",
            )}
          >
            <img
              src={assetUrl(rightChart.file)}
              alt={rightChart.alt}
              className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-contain"
            />
            <div
              className="absolute inset-2 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={assetUrl(leftChart.file)}
                alt={leftChart.alt}
                className="h-full w-full object-contain"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[var(--accent)] shadow-[0_0_0_2px_rgba(0,0,0,0.3)]"
              style={{ left: `${sliderPos}%` }}
            />
          </div>
          <div className="mx-auto mt-3 max-w-4xl">
            <label className="sr-only" htmlFor="compare-overlay-slider">
              Overlay split position
            </label>
            <input
              id="compare-overlay-slider"
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
