import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Download,
  Eye,
  FileText,
  Link2,
  Printer,
  ShieldAlert,
} from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject, getProjectCharts } from "@/data/projects";
import { TRAFFIC_FINAL_RF_METRICS } from "@/data/numbers";
import { KpiTile, Land, MiniBars, MiniRing } from "@/components/ui/corbel-primitives";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { ChartViewer } from "@/components/viewer/ChartViewer";
import { useUiStore } from "@/store/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { assetUrl, copyToClipboard } from "@/lib/utils";
import assetsManifest from "@/generated/assets.json";

const filesMap = assetsManifest.files as Record<string, { path: string; size: string }>;

export function OverviewPage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const charts = getProjectCharts(project);
  const navigate = useNavigate();
  const pushToast = useUiStore((s) => s.pushToast);

  useDocumentTitle(`${proj.short} Overview`, proj.summary);

  const [datasetOpen, setDatasetOpen] = useState(false);
  const [unverifiedOpen, setUnverifiedOpen] = useState(false);
  const [lightboxChartId, setLightboxChartId] = useState<string | null>(null);
  const [lightboxPool, setLightboxPool] = useState<string[] | null>(null);

  const reportAsset = filesMap[proj.report.file];

  const openFindingCharts = (chartIds?: string[]) => {
    if (!chartIds?.length) return;
    setLightboxPool(chartIds);
    setLightboxChartId(chartIds[0] ?? null);
  };

  const activeViewerCharts = lightboxPool
    ? charts.filter((c) => lightboxPool.includes(c.id))
    : charts;

  return (
    <div className="grid gap-5">
      {/* Corbel High-Contrast Accent Callout Header */}
      <Land i={0} className="cb-ocean relative overflow-hidden p-6 sm:p-7" label="Project summary">
        <HeroBackdrop variant="grid" />
        <div className="relative z-10 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_auto] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              {proj.type}
            </p>
            <p className="font-display mt-2 text-lg font-semibold leading-snug sm:text-xl">
              {proj.headline}
            </p>
            <p className="mt-2 max-w-2xl text-sm text-white/75">{proj.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {reportAsset ? (
              <a
                href={assetUrl(proj.report.file)}
                download={proj.report.file.split("/").pop()}
                className="cb-btn cb-btn-accent"
              >
                <Download size={15} />
                Download report ({reportAsset.size})
              </a>
            ) : (
              <button
                type="button"
                onClick={() => navigate(`/${project}/report`)}
                className="cb-btn cb-btn-accent"
              >
                <FileText size={15} />
                Open report ({proj.report.pages} pp)
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(`/${project}/writeup`)}
              className="cb-btn border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <BookOpen size={15} />
              Read write-up
            </button>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyToClipboard(window.location.href);
                pushToast(ok ? "Link copied to clipboard" : "Copy failed");
              }}
              className="cb-btn border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <Link2 size={15} />
              Share
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="cb-btn border-white/25 bg-white/10 text-white hover:bg-white/20"
              aria-label="Print overview"
            >
              <Printer size={15} />
            </button>
          </div>
        </div>
      </Land>

      {/* KPI Row (Corbel solid tinted KPI tiles with source tooltips & real micro-visuals) */}
      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {proj.kpis.map((kpi, idx) => {
          let visual: React.ReactNode = undefined;
          if (project === "sales" && kpi.label === "Office Supplies share") {
            visual = <MiniRing share={0.603} label="60%" />;
          } else if (project === "sales" && kpi.label === "No-discount lines") {
            visual = <MiniRing share={0.48} label="48%" />;
          } else if (project === "traffic" && kpi.label === "5-fold CV R²") {
            visual = <MiniBars values={TRAFFIC_FINAL_RF_METRICS.cvFolds.map((f) => f.r2)} />;
          } else if (project === "customer" && kpi.label === "Missing Returns") {
            visual = <MiniRing share={0.1895} label="19%" />;
          }

          return (
            <KpiTile
              key={kpi.label}
              i={idx}
              tone={kpi.tone ?? "pane"}
              label={kpi.label}
              value={kpi.value}
              numericValue={kpi.numericValue}
              format={kpi.numericValue !== undefined ? (n) => Math.round(n).toLocaleString("en-US") : undefined}
              hint={kpi.hint}
              source={kpi.source}
              visual={visual}
            />
          );
        })}
      </section>

      {/* Key Findings with "See the chart" lightbox triggers */}
      <Land i={2} className="cb-pane p-5 sm:p-6" label="Key findings">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">
              {project === "customer" ? "Established Audit Findings" : "Consolidated Key Findings"}
            </h2>
            <p className="cb-faint text-xs">
              {project === "customer"
                ? "Verified strictly from executed profiling cells — no unverified claims."
                : "Click \"See the chart\" on any finding to inspect the supporting notebook visual(s) in the lightbox."}
            </p>
          </div>
          {proj.chartCount > 0 && (
            <button
              type="button"
              onClick={() => navigate(`/${project}/story`)}
              className="cb-btn cb-btn-sm"
            >
              Start guided story
              <ArrowRight size={14} />
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {proj.findings.map((finding, idx) => (
            <div
              key={finding.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-lg bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent)]">
                    {idx + 1}
                  </span>
                  <h3 className="font-display text-sm font-bold">{finding.title}</h3>
                </div>
                <p className="cb-muted mt-2 text-xs leading-relaxed">{finding.text}</p>
              </div>
              {finding.charts && finding.charts.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openFindingCharts(finding.charts)}
                    className="cb-btn cb-btn-sm border-[var(--accent)]/40 text-[var(--accent)]"
                  >
                    <Eye size={13} />
                    See the chart{finding.charts.length > 1 ? `s (${finding.charts.length})` : ""}
                  </button>
                  <span className="cb-faint font-mono text-[11px]">
                    {finding.charts.map((id) => `#${id}`).join(", ")}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Land>

      {/* Workflow Stepper */}
      <Land i={3} className="cb-pane p-5 sm:p-6" label="Analysis workflow">
        <h2 className="font-display text-lg font-bold">Workflow</h2>
        <p className="cb-faint mt-0.5 text-xs">
          Click any step to jump straight to that section in the rendered write-up.
        </p>
        <ol className="m-0 mt-4 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-7">
          {proj.workflow.map((step, i) => (
            <li key={step.title}>
              <button
                type="button"
                onClick={() =>
                  navigate(`/${project}/writeup?section=${encodeURIComponent(step.anchor)}`)
                }
                className="group flex h-full w-full items-center gap-2.5 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3 text-left transition-colors hover:border-[var(--accent)] lg:flex-col lg:items-start"
              >
                <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[#0b0f17]">
                  {i + 1}
                </span>
                <span className="text-xs font-semibold leading-snug">{step.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </Land>

      {/* Tools + Collapsible Dataset Schema Card */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Land i={4} className="cb-pane p-5" label="Tools and credits">
          <h2 className="font-display text-base font-bold">Tools &amp; Libraries</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {proj.tools.map((t) => (
              <span
                key={t}
                className="rounded-full border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-1 text-xs font-semibold"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-5 border-t border-[var(--cb-line)] pt-4">
            <h3 className="cb-faint text-[11px] font-bold uppercase tracking-wider">
              Credits &amp; Sources
            </h3>
            <p className="mt-1.5 text-xs">
              <span className="cb-faint">Role:</span> <span className="font-semibold">{proj.role}</span>
            </p>
            <p className="mt-1 text-xs">
              <span className="cb-faint">Dataset:</span> <span className="font-mono">{proj.datasetSource}</span>
            </p>
            <ul className="cb-muted mt-1.5 list-disc space-y-0.5 pl-4 text-xs">
              {proj.credits.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </Land>

        <Land i={5} className="cb-pane p-5" label="Dataset description">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Database size={17} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold">{proj.datasetName}</h2>
                <p className="cb-faint text-xs">{proj.datasetRowsCols}</p>
              </div>
            </div>
            <button
              type="button"
              aria-expanded={datasetOpen}
              onClick={() => setDatasetOpen((v) => !v)}
              className="cb-btn cb-btn-sm"
            >
              {datasetOpen ? "Hide columns" : `Inspect ${proj.columns.length} columns`}
              {datasetOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
          {proj.datasetNote && <p className="cb-muted mt-2.5 text-xs">{proj.datasetNote}</p>}

          {datasetOpen && (
            <div className="cb-scroll mt-3.5 max-h-[300px] overflow-auto rounded-2xl border border-[var(--cb-line)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[var(--cb-surface)]">
                  <tr className="cb-faint border-b border-[var(--cb-line)]">
                    <th className="px-3 py-2 font-semibold">Column</th>
                    <th className="px-3 py-2 font-semibold">Dtype</th>
                    <th className="px-3 py-2 font-semibold">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {proj.columns.map((col) => (
                    <tr key={col.name} className="border-b border-[var(--cb-line)] last:border-b-0">
                      <td className="px-3 py-2 font-mono font-semibold">
                        {col.name}
                        {col.dropped && (
                          <span className="cb-faint ml-1.5 rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-sans text-[10px]">
                            dropped
                          </span>
                        )}
                      </td>
                      <td className="cb-muted px-3 py-2 font-mono">{col.dtype}</td>
                      <td className="cb-muted px-3 py-2">{col.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Land>
      </div>

      {/* Resume / Portfolio Bullets */}
      <Land i={6} className="cb-pane p-5 sm:p-6" label="Resume bullets">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Resume / Portfolio Summary</h2>
            <p className="cb-faint text-xs">
              {project === "customer"
                ? "Safe-to-claim bullets supported by executed cells only."
                : "Verified summary bullets ready to copy."}
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await copyToClipboard(proj.resumeBullets.map((b) => `• ${b}`).join("\n"));
              pushToast("All verified bullets copied");
            }}
            className="cb-btn cb-btn-sm"
          >
            <Copy size={13} />
            Copy all
          </button>
        </div>

        <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
          {proj.resumeBullets.map((bullet) => (
            <li
              key={bullet}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3.5 text-xs leading-relaxed"
            >
              <span>{bullet}</span>
              <button
                type="button"
                aria-label="Copy bullet"
                onClick={async () => {
                  await copyToClipboard(bullet);
                  pushToast("Bullet copied");
                }}
                className="cb-muted flex-none rounded-lg p-1.5 hover:bg-[var(--cb-glass-2)] hover:text-[var(--cb-text)]"
              >
                <Copy size={13} />
              </button>
            </li>
          ))}
        </ul>

        {proj.resumeUnverifiedBullets && proj.resumeUnverifiedBullets.length > 0 && (
          <div className="mt-4 rounded-2xl border border-[var(--cb-warn)]/40 bg-[var(--cb-warn-soft)] p-4">
            <button
              type="button"
              aria-expanded={unverifiedOpen}
              onClick={() => setUnverifiedOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-[var(--cb-warn)]"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldAlert size={15} />
                Not yet verified — add only after running the §8 completion script on the real CSV
              </span>
              {unverifiedOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {unverifiedOpen && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-[var(--cb-warn)]">
                {proj.resumeUnverifiedBullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Land>

      {/* Lightbox for "See the chart" triggers */}
      {charts.length > 0 && (
        <ChartViewer
          project={project}
          charts={activeViewerCharts.length > 0 ? activeViewerCharts : charts}
          activeChartId={lightboxChartId}
          onClose={() => {
            setLightboxChartId(null);
            setLightboxPool(null);
          }}
          onSelectChart={(id) => setLightboxChartId(id)}
        />
      )}
    </div>
  );
}
