import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Maximize2,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RotateCcw,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Chart, ProjectSlug } from "@/types";
import { PROJECTS } from "@/data/projects";
import { AnnotationLayer } from "./AnnotationLayer";
import { getInteractiveChart } from "@/components/charts/interactiveRegistry";
import { InteractiveChartRenderer } from "@/components/charts/InteractiveChartRegistry";
import { Segmented } from "@/components/ui/corbel-primitives";
import { useFavouritesStore } from "@/store/favourites";
import { useProgressStore } from "@/store/progress";
import { useUiStore } from "@/store/ui";
import { assetUrl, cn, copyToClipboard } from "@/lib/utils";
import assetsManifest from "@/generated/assets.json";

const filesMap = assetsManifest.files as Record<
  string,
  { path: string; size: string; width?: number; height?: number }
>;

interface ChartViewerProps {
  project: ProjectSlug;
  charts: Chart[];
  activeChartId: string | null;
  onClose: () => void;
  onSelectChart: (chartId: string) => void;
  onStartCompare?: (chartId: string) => void;
  onStartSlideshow?: (chartId: string) => void;
}

export function ChartViewer({
  project,
  charts,
  activeChartId,
  onClose,
  onSelectChart,
  onStartCompare,
  onStartSlideshow,
}: ChartViewerProps) {
  const navigate = useNavigate();
  const transformRef = useRef<ReactZoomPanPinchRef | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const [panelOpen, setPanelOpen] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [explainOpen, setExplainOpen] = useState(true);
  const [codeOpen, setCodeOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [viewMode, setViewMode] = useState<"interactive" | "png">("interactive");

  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);
  const pushToast = useUiStore((s) => s.pushToast);
  const toggleFav = useFavouritesStore((s) => s.toggle);
  const isFav = useFavouritesStore((s) =>
    activeChartId ? s.items.some((x) => x.project === project && x.chartId === activeChartId) : false,
  );
  const markChartViewed = useProgressStore((s) => s.markChartViewed);

  const currentIdx = charts.findIndex((c) => c.id === activeChartId);
  const chart = currentIdx >= 0 ? charts[currentIdx] : null;
  const interactiveEntry = chart ? getInteractiveChart(project, chart.id) : null;
  const showingInteractive = Boolean(interactiveEntry) && viewMode === "interactive";
  const projectConfig = PROJECTS[project];

  const goPrev = useCallback(() => {
    if (charts.length <= 1 || currentIdx < 0) return;
    const prev = charts[(currentIdx - 1 + charts.length) % charts.length];
    if (prev) onSelectChart(prev.id);
  }, [charts, currentIdx, onSelectChart]);

  const goNext = useCallback(() => {
    if (charts.length <= 1 || currentIdx < 0) return;
    const next = charts[(currentIdx + 1) % charts.length];
    if (next) onSelectChart(next.id);
  }, [charts, currentIdx, onSelectChart]);

  // Track viewed progress & reset zoom on chart change
  useEffect(() => {
    if (!chart) return;
    markChartViewed(project, chart.id);
    setZoomScale(1);
    setViewMode("interactive");
    transformRef.current?.resetTransform(0);

    // Preload neighbour images
    const neighbors = [
      charts[(currentIdx - 1 + charts.length) % charts.length],
      charts[(currentIdx + 1) % charts.length],
    ];
    for (const n of neighbors) {
      if (n) {
        const img = new Image();
        img.src = assetUrl(n.file);
      }
    }
  }, [chart, charts, currentIdx, markChartViewed, project]);

  const handleDownload = useCallback(() => {
    if (!chart) return;
    const a = document.createElement("a");
    a.href = assetUrl(chart.file);
    a.download = chart.file.split("/").pop() ?? `${project}-${chart.id}.png`;
    a.click();
    pushToast(`Downloading original PNG (${filesMap[chart.file]?.size ?? "PNG"})`);
  }, [chart, project, pushToast]);

  const handleCopyImage = useCallback(async () => {
    if (!chart) return;
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        const res = await fetch(assetUrl(chart.file));
        const blob = await res.blob();
        await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })]);
        pushToast("Chart image copied to clipboard");
        return;
      }
    } catch {
      // fall through to URL copy
    }
    const ok = await copyToClipboard(window.location.href);
    pushToast(ok ? "Image clipboard unavailable — copied deep link instead" : "Copy failed");
  }, [chart, pushToast]);

  const handleCopyLink = useCallback(async () => {
    if (!chart) return;
    const url = `${window.location.origin}${window.location.pathname}#/${project}/gallery/${chart.id}`;
    const ok = await copyToClipboard(url);
    pushToast(ok ? "Chart deep link copied" : "Could not copy link");
  }, [chart, project, pushToast]);

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  // Keyboard shortcuts inside lightbox
  useEffect(() => {
    if (!chart) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        transformRef.current?.zoomIn(0.4);
      } else if (e.key === "-") {
        e.preventDefault();
        transformRef.current?.zoomOut(0.4);
      } else if (e.key === "0") {
        e.preventDefault();
        transformRef.current?.resetTransform();
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        const added = toggleFav(project, chart.id);
        pushToast(added ? `Starred #${chart.id} ${chart.title}` : `Removed #${chart.id} from My Board`);
      } else if (e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleDownload();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chart, goNext, goPrev, handleDownload, project, pushToast, toggleFav]);

  const meta = chart ? filesMap[chart.file] : undefined;
  const relatedFindings = chart
    ? projectConfig.findings.filter((f) => chart.relatedFindings?.includes(f.id))
    : [];

  return (
    <Dialog.Root open={Boolean(chart)} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md" />
        <Dialog.Content
          data-chart-lightbox="true"
          aria-label={chart ? `${chart.title} chart viewer` : "Chart viewer"}
          className="fixed inset-0 z-[95] flex flex-col bg-[var(--cb-bg)]/95 text-[var(--cb-text)] focus:outline-none"
        >
          {chart && (
            <>
              <Dialog.Title className="sr-only">
                #{chart.id} {chart.title}
              </Dialog.Title>
              <Dialog.Description className="sr-only">{chart.caption}</Dialog.Description>

              {/* Top Lightbox Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cb-line)] bg-[var(--cb-surface)]/90 px-3 py-2.5 backdrop-blur-md sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid h-8 min-w-8 place-items-center rounded-xl px-2 font-mono text-xs font-bold text-[#0b0f17]"
                    style={{ background: projectConfig.accent }}
                  >
                    {chart.id}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display truncate text-sm font-bold sm:text-base">
                      {chart.title}
                    </p>
                    <p className="cb-faint truncate text-[11.5px]">
                      {String(currentIdx + 1).padStart(2, "0")} / {String(charts.length).padStart(2, "0")}
                      {meta?.width && meta?.height ? ` · ${meta.width}×${meta.height}px · ${meta.size}` : ""}
                    </p>
                  </div>
                </div>

                {/* Action controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {interactiveEntry && (
                    <Segmented<"interactive" | "png">
                      small
                      label="Chart view mode"
                      value={viewMode}
                      onChange={setViewMode}
                      items={[
                        { id: "interactive", label: "Interactive" },
                        { id: "png", label: "Original PNG" },
                      ]}
                    />
                  )}

                  {!showingInteractive && (
                    <>
                      <button
                        type="button"
                        aria-label="Zoom out"
                        onClick={() => transformRef.current?.zoomOut(0.4)}
                        className="cb-btn cb-btn-sm px-2.5"
                        title="Zoom out (-)"
                      >
                        <ZoomOut size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Reset zoom"
                        onClick={() => transformRef.current?.resetTransform()}
                        className="cb-btn cb-btn-sm px-2.5 font-mono text-xs"
                        title="Fit / reset (0)"
                      >
                        {Math.round(zoomScale * 100)}%
                      </button>
                      <button
                        type="button"
                        aria-label="Zoom in"
                        onClick={() => transformRef.current?.zoomIn(0.4)}
                        className="cb-btn cb-btn-sm px-2.5"
                        title="Zoom in (+)"
                      >
                        <ZoomIn size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Fit to view"
                        onClick={() => transformRef.current?.resetTransform()}
                        className="cb-btn cb-btn-sm hidden px-2.5 sm:inline-flex"
                        title="Fit"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </>
                  )}

                  {!showingInteractive && chart.annotations && chart.annotations.length > 0 && (
                    <button
                      type="button"
                      aria-pressed={showAnnotations}
                      onClick={() => setShowAnnotations((v) => !v)}
                      className={cn("cb-btn cb-btn-sm px-2.5", showAnnotations && "border-[var(--accent)]")}
                      title="Toggle annotations"
                    >
                      {showAnnotations ? <Eye size={14} /> : <EyeOff size={14} />}
                      <span className="hidden md:inline">Pins</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={isFav}
                    aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
                    onClick={() => {
                      const added = toggleFav(project, chart.id);
                      pushToast(added ? `Starred #${chart.id}` : `Unstarred #${chart.id}`);
                    }}
                    className={cn("cb-btn cb-btn-sm px-2.5", isFav && "border-[var(--accent)] text-[var(--accent)]")}
                    title="Favourite (f)"
                  >
                    <Star size={15} fill={isFav ? "currentColor" : "none"} />
                  </button>

                  <button
                    type="button"
                    aria-label="Download original PNG"
                    onClick={handleDownload}
                    className="cb-btn cb-btn-sm px-2.5"
                    title="Download original PNG (d)"
                  >
                    <Download size={15} />
                  </button>

                  <button
                    type="button"
                    aria-label="Copy image"
                    onClick={handleCopyImage}
                    className="cb-btn cb-btn-sm hidden px-2.5 sm:inline-flex"
                    title="Copy image to clipboard"
                  >
                    <Copy size={15} />
                  </button>

                  <button
                    type="button"
                    aria-label="Copy deep link"
                    onClick={handleCopyLink}
                    className="cb-btn cb-btn-sm hidden px-2.5 sm:inline-flex"
                    title="Copy deep link"
                  >
                    <Link2 size={15} />
                  </button>

                  {onStartCompare && (
                    <button
                      type="button"
                      aria-label="Compare chart"
                      onClick={() => onStartCompare(chart.id)}
                      className="cb-btn cb-btn-sm hidden px-2.5 md:inline-flex"
                      title="Compare side-by-side"
                    >
                      <Columns2 size={15} />
                    </button>
                  )}

                  {onStartSlideshow && (
                    <button
                      type="button"
                      aria-label="Start slideshow"
                      onClick={() => onStartSlideshow(chart.id)}
                      className="cb-btn cb-btn-sm hidden px-2.5 md:inline-flex"
                      title="Slideshow presentation"
                    >
                      <Play size={14} />
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="Toggle fullscreen"
                    onClick={handleFullscreen}
                    className="cb-btn cb-btn-sm hidden px-2.5 sm:inline-flex"
                    title="Fullscreen"
                  >
                    <Maximize2 size={14} />
                  </button>

                  <button
                    type="button"
                    aria-label={panelOpen ? "Hide info panel" : "Show info panel"}
                    onClick={() => setPanelOpen((v) => !v)}
                    className="cb-btn cb-btn-sm px-2.5"
                    title="Toggle details panel"
                  >
                    {panelOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
                  </button>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close lightbox"
                      className="cb-btn cb-btn-ink cb-btn-sm px-2.5"
                    >
                      <X size={16} />
                    </button>
                  </Dialog.Close>
                </div>
              </div>

              {/* Center Stage + Collapsible Side Panel */}
              <div ref={stageRef} className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
                {/* Zoom/Pan Viewport */}
                <div
                  className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-6"
                  onTouchStart={(e) => {
                    touchStartX.current = e.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartX.current === null || zoomScale > 1.1) return;
                    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                    const delta = endX - touchStartX.current;
                    touchStartX.current = null;
                    if (Math.abs(delta) > 55) {
                      if (delta > 0) goPrev();
                      else goNext();
                    }
                  }}
                >
                  {/* Prev / Next floating arrows */}
                  {charts.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous chart"
                        onClick={goPrev}
                        className="cb-float absolute left-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[var(--cb-text)] transition-transform hover:scale-105"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next chart"
                        onClick={goNext}
                        className="cb-float absolute right-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[var(--cb-text)] transition-transform hover:scale-105"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </>
                  )}

                  {showingInteractive ? (
                    <div className="cb-scroll flex max-h-full w-full max-w-[880px] items-center justify-center overflow-y-auto px-4 sm:px-10">
                      <InteractiveChartRenderer
                        project={project}
                        chartId={chart.id}
                        mode="stage"
                      />
                    </div>
                  ) : (
                    <>
                      <TransformWrapper
                        ref={transformRef}
                        initialScale={1}
                        minScale={0.6}
                        maxScale={5}
                        doubleClick={{ mode: "toggle", step: 2 }}
                        onTransformed={(_, state) => setZoomScale(state.scale)}
                      >
                        <TransformComponent
                          wrapperStyle={{ width: "100%", height: "100%" }}
                          contentStyle={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <div
                            className={cn(
                              "paper-frame relative max-h-full max-w-full shadow-2xl",
                              darkAdapt && "dark-adapt",
                            )}
                          >
                            <img
                              src={assetUrl(chart.file)}
                              alt={chart.alt}
                              className="block max-h-[68vh] max-w-[90vw] object-contain lg:max-h-[72vh] lg:max-w-[66vw]"
                            />
                            <AnnotationLayer
                              annotations={chart.annotations ?? []}
                              visible={showAnnotations}
                            />
                          </div>
                        </TransformComponent>
                      </TransformWrapper>

                      {/* Zoomed Minimap (> 1.5x) */}
                      {zoomScale > 1.5 && (
                        <div className="cb-float absolute bottom-4 right-4 z-20 hidden w-36 overflow-hidden rounded-xl p-1.5 sm:block">
                          <div className="relative bg-white p-1">
                            <img
                              src={assetUrl(chart.file)}
                              alt=""
                              aria-hidden="true"
                              className="h-20 w-full object-contain opacity-85"
                            />
                            <span className="absolute right-1 top-1 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                              {zoomScale.toFixed(1)}×
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Collapsible Insight Side Panel (bottom sheet on mobile) */}
                {panelOpen && (
                  <aside className="cb-scroll max-h-[38vh] w-full flex-none overflow-y-auto border-t border-[var(--cb-line)] bg-[var(--cb-surface)]/95 p-4 lg:max-h-none lg:w-[370px] lg:border-l lg:border-t-0 lg:p-5">
                    <div className="grid gap-4">
                      {/* Tags & type badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {chart.interactiveInNotebook && (
                          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                            Interactive in notebook (Plotly)
                          </span>
                        )}
                        {chart.caveat && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              navigate(
                                `/${project}/review${
                                  chart.caveat?.reviewItemId ? `?item=${chart.caveat.reviewItemId}` : ""
                                }`,
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--cb-warn)] hover:underline"
                          >
                            <AlertTriangle size={11} />
                            Caveat — see review
                          </button>
                        )}
                        {chart.tags.map((t) => (
                          <span
                            key={t}
                            className="cb-well cb-muted rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>

                      {/* So-what Insight */}
                      <div className="rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                          Key Insight
                        </p>
                        <p className="mt-1 text-sm font-medium leading-relaxed">{chart.insight}</p>
                      </div>

                      {/* What it shows */}
                      <div>
                        <h3 className="cb-faint text-[11px] font-bold uppercase tracking-wider">
                          What the chart shows
                        </h3>
                        <p className="cb-muted mt-1 text-xs leading-relaxed">{chart.caption}</p>
                      </div>

                      {/* Explain this chart collapsible (§13 #2) */}
                      <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3">
                        <button
                          type="button"
                          onClick={() => setExplainOpen((v) => !v)}
                          aria-expanded={explainOpen}
                          className="flex w-full items-center justify-between text-left text-xs font-bold"
                        >
                          <span>Explain this chart</span>
                          {explainOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                        {explainOpen && (
                          <div className="mt-2.5 grid gap-2.5 text-xs">
                            <div>
                              <p className="font-semibold text-[var(--accent)]">Read it like this</p>
                              <ul className="cb-muted mt-1 list-disc space-y-1 pl-4">
                                {chart.readLikeThis.map((line) => (
                                  <li key={line}>{line}</li>
                                ))}
                              </ul>
                            </div>
                            {chart.caveat && (
                              <div className="rounded-xl bg-[var(--cb-warn-soft)] p-2.5 text-[var(--cb-warn)]">
                                <p className="font-bold">Watch out for</p>
                                <p className="mt-0.5 leading-snug">{chart.caveat.text}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Source section link */}
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--cb-line)] px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <span className="cb-faint block text-[10.5px] font-semibold uppercase">Source</span>
                          <span className="truncate font-semibold">{chart.section}</span>
                        </div>
                        {chart.mdAnchor && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              navigate(`/${project}/writeup?section=${encodeURIComponent(chart.mdAnchor!)}`);
                            }}
                            className="cb-btn cb-btn-sm shrink-0"
                          >
                            Write-up
                            <ExternalLink size={12} />
                          </button>
                        )}
                      </div>

                      {/* Code snippet */}
                      {chart.codeSnippet && (
                        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => setCodeOpen((v) => !v)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold"
                            >
                              <Code2 size={14} className="text-[var(--accent)]" />
                              Code that produced it
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await copyToClipboard(chart.codeSnippet!.code);
                                pushToast("Python snippet copied");
                              }}
                              className="cb-muted inline-flex items-center gap-1 text-[11px] font-semibold hover:text-[var(--cb-text)]"
                            >
                              <Copy size={12} />
                              Copy
                            </button>
                          </div>
                          {codeOpen && (
                            <pre className="cb-scroll mt-2 overflow-x-auto rounded-xl bg-[#0d1320] p-2.5 font-mono text-[11px] leading-relaxed text-slate-200">
                              <code>{chart.codeSnippet.code}</code>
                            </pre>
                          )}
                        </div>
                      )}

                      {/* Related Findings */}
                      {relatedFindings.length > 0 && (
                        <div>
                          <h3 className="cb-faint mb-1.5 text-[11px] font-bold uppercase tracking-wider">
                            Related findings
                          </h3>
                          <div className="grid gap-1.5">
                            {relatedFindings.map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => {
                                  onClose();
                                  navigate(`/${project}/overview`);
                                }}
                                className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-2.5 text-left text-xs transition-colors hover:border-[var(--accent)]"
                              >
                                <p className="font-semibold">{f.title}</p>
                                <p className="cb-muted mt-0.5 line-clamp-2">{f.text}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </aside>
                )}
              </div>

              {/* Bottom Filmstrip */}
              <div className="cb-noscroll flex items-center gap-2 overflow-x-auto border-t border-[var(--cb-line)] bg-[var(--cb-surface)]/95 px-4 py-2.5">
                {charts.map((c) => {
                  const active = c.id === chart.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectChart(c.id)}
                      aria-label={`View chart #${c.id}: ${c.title}`}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "relative h-12 w-20 flex-none overflow-hidden rounded-xl border-2 bg-white p-1 transition-all",
                        active
                          ? "scale-105 border-[var(--accent)] shadow-md"
                          : "border-transparent opacity-60 hover:opacity-100",
                      )}
                    >
                      <img
                        src={assetUrl(c.file)}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                      <span className="absolute bottom-0.5 left-0.5 rounded bg-black/75 px-1 font-mono text-[9px] font-bold text-white">
                        {c.id}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
