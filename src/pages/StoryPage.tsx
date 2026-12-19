import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Pause,
  Play,
  X,
} from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject, getProjectCharts } from "@/data/projects";
import { AnnotationLayer } from "@/components/viewer/AnnotationLayer";
import { getInteractiveChart } from "@/components/charts/interactiveRegistry";
import { InteractiveChartRenderer } from "@/components/charts/InteractiveChartRegistry";
import { Segmented } from "@/components/ui/corbel-primitives";
import { CALM } from "@/lib/motion";
import { useProgressStore } from "@/store/progress";
import { useUiStore } from "@/store/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { assetUrl, cn } from "@/lib/utils";

export function StoryPage({ project }: { project: ProjectSlug }) {
  const navigate = useNavigate();
  const proj = getProject(project);
  const charts = getProjectCharts(project);
  const markChartViewed = useProgressStore((s) => s.markChartViewed);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);

  useDocumentTitle(`${proj.short} Story Mode`, `Guided chart-by-chart tour for ${proj.name}`);

  // Last slide (index === charts.length) is the Recap card
  const totalSteps = charts.length + 1;
  const [step, setStep] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [viewMode, setViewMode] = useState<"interactive" | "png">("interactive");

  const isRecap = step >= charts.length;
  const chart = !isRecap ? charts[step] : null;
  const interactiveEntry = chart ? getInteractiveChart(project, chart.id) : null;

  useEffect(() => {
    setStep(0);
    setAutoplay(false);
    setViewMode("interactive");
  }, [project]);

  useEffect(() => {
    setViewMode("interactive");
  }, [step]);

  useEffect(() => {
    if (chart) markChartViewed(project, chart.id);
  }, [chart, markChartViewed, project]);

  useEffect(() => {
    if (!autoplay) return;
    const t = window.setInterval(() => {
      setStep((s) => {
        if (s + 1 >= totalSteps) {
          setAutoplay(false);
          return s;
        }
        return s + 1;
      });
    }, 6000);
    return () => window.clearInterval(t);
  }, [autoplay, totalSteps]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setStep((s) => Math.min(totalSteps - 1, s + 1));
      else if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
      else if (e.key === "Escape") navigate(`/${project}/gallery`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, project, totalSteps]);

  return (
    <div className="grid gap-5">
      {/* Story Top Controls */}
      <div className="cb-pane flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 font-mono text-xs font-bold text-[#0b0f17]"
            style={{ background: proj.accent }}
          >
            {isRecap ? "Recap" : `${String(step + 1).padStart(2, "0")} / ${String(charts.length).padStart(2, "0")}`}
          </span>
          <span className="font-display text-sm font-bold">
            Guided Story — {proj.short}
          </span>
        </div>

        {/* Progress dots */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Story progress">
          {Array.from({ length: totalSteps }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={step === i}
              aria-label={i === charts.length ? "Recap & recommendations" : `Step ${i + 1}`}
              onClick={() => setStep(i)}
              className={cn(
                "h-2.5 rounded-full transition-all",
                step === i ? "w-7 bg-[var(--accent)]" : "w-2.5 bg-[var(--cb-line-2)] hover:bg-[var(--cb-muted)]",
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoplay((v) => !v)}
            className={cn("cb-btn cb-btn-sm", autoplay && "border-[var(--accent)] text-[var(--accent)]")}
          >
            {autoplay ? <Pause size={14} /> : <Play size={14} />}
            {autoplay ? "Pause (6s)" : "Autoplay"}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/${project}/gallery`)}
            className="cb-btn cb-btn-ghost cb-btn-sm"
          >
            <X size={14} />
            Exit
          </button>
        </div>
      </div>

      {/* Main Story Stage */}
      <AnimatePresence mode="wait">
        {!isRecap && chart ? (
          <motion.div
            key={chart.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: CALM }}
            className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)]"
          >
            <div className="cb-pane flex flex-col justify-center gap-3 p-4 sm:p-5">
              {interactiveEntry && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--cb-up)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    Live · {interactiveEntry.kindLabel}
                  </span>
                  <Segmented<"interactive" | "png">
                    small
                    label="Visual display mode"
                    value={viewMode}
                    onChange={setViewMode}
                    items={[
                      { id: "interactive", label: "Interactive" },
                      { id: "png", label: "Original PNG" },
                    ]}
                  />
                </div>
              )}

              {interactiveEntry && viewMode === "interactive" ? (
                <InteractiveChartRenderer
                  project={project}
                  chartId={chart.id}
                  mode="stage"
                />
              ) : (
                <div className={cn("paper-frame relative w-full", darkAdapt && "dark-adapt")}>
                  <img
                    src={assetUrl(chart.file)}
                    alt={chart.alt}
                    className="mx-auto max-h-[60vh] w-full object-contain"
                  />
                  <AnnotationLayer annotations={chart.annotations ?? []} visible />
                </div>
              )}
            </div>

            <div className="cb-pane flex flex-col justify-between gap-5 p-5 sm:p-6">
              <div className="grid gap-4">
                <div>
                  <span className="cb-faint text-xs font-semibold uppercase tracking-wider">
                    {chart.section}
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.02em]">
                    {chart.title}
                  </h2>
                </div>

                <p className="text-[15px] leading-relaxed">{chart.story}</p>

                <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    So what
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed">{chart.insight}</p>
                </div>

                {chart.caveat && (
                  <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--cb-warn-soft)] p-3.5 text-xs text-[var(--cb-warn)]">
                    <AlertTriangle size={16} className="mt-0.5 flex-none" />
                    <p className="leading-relaxed">{chart.caveat.text}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-4">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="cb-btn"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                  className="cb-btn cb-btn-accent"
                >
                  {step === charts.length - 1 ? "Finish & Recap" : "Next chart"}
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="recap"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: CALM }}
            className="cb-ocean p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <CheckCircle2 size={16} />
              Tour complete · {charts.length} visuals reviewed
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
              Key Takeaways &amp; Recommendations — {proj.short}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-white/80">{proj.headline}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(proj.recommendations ?? proj.findings.map((f) => ({ area: f.title, text: f.text, evidence: "" }))).map(
                (item) => (
                  <div
                    key={item.area}
                    className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                  >
                    <p className="font-display text-sm font-bold text-[var(--accent)]">{item.area}</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/85">{item.text}</p>
                  </div>
                ),
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="cb-btn border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Replay story
              </button>
              <button
                type="button"
                onClick={() => navigate(`/${project}/report`)}
                className="cb-btn cb-btn-accent"
              >
                <FileText size={15} />
                Open full PDF report
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/${project}/explore`)}
                className="cb-btn border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Explore interactive numbers
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
