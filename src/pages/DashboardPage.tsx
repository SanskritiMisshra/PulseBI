import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Database,
  Download,
  Eye,
  FileText,
  Images,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject, getProjectCharts } from "@/data/projects";
import {
  CUSTOMER_EXACT,
  CUSTOMER_EXECUTION_BOARD,
  SALES_CATEGORY_MIX,
  SALES_SUBCATEGORY_SHARE,
  TRAFFIC_BENCHMARK,
  TRAFFIC_FINAL_RF_METRICS,
} from "@/data/numbers";
import {
  KpiTile,
  Land,
  MetricGauge,
  MiniBars,
  MiniRing,
  Segmented,
} from "@/components/ui/corbel-primitives";
import { ChartViewer } from "@/components/viewer/ChartViewer";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUiStore } from "@/store/ui";
import { copyToClipboard, downloadCsv } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function DashboardPage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const charts = getProjectCharts(project);
  const navigate = useNavigate();
  const pushToast = useUiStore((s) => s.pushToast);

  useDocumentTitle(`${proj.short} Dashboard`, proj.summary);

  const [exported, setExported] = useState(false);
  const [salesHighlightLoss, setSalesHighlightLoss] = useState(true);
  const [trafficMetric, setTrafficMetric] = useState<"r2" | "mape">("r2");
  const [datasetOpen, setDatasetOpen] = useState(false);
  const [unverifiedOpen, setUnverifiedOpen] = useState(false);
  const [lightboxChartId, setLightboxChartId] = useState<string | null>(null);
  const [lightboxPool, setLightboxPool] = useState<string[] | null>(null);

  const topKpis = proj.kpis.slice(0, 4);

  const openFindingCharts = (chartIds?: string[]) => {
    if (!chartIds?.length) return;
    setLightboxPool(chartIds);
    setLightboxChartId(chartIds[0] ?? null);
  };

  const handleQuickExport = () => {
    downloadCsv(
      ["Metric", "Value", "Detail", "Source"],
      proj.kpis.map((k) => [k.label, k.value, k.hint ?? "", k.source ?? ""]),
      `pulsebi-${project}-summary.csv`,
    );
    setExported(true);
    pushToast(`Exported pulsebi-${project}-summary.csv`);
    window.setTimeout(() => setExported(false), 1600);
  };

  const activeViewerCharts = lightboxPool
    ? charts.filter((c) => lightboxPool.includes(c.id))
    : charts;

  return (
    <div className="flex flex-col gap-4">
      {/* Corbel Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="cb-muted inline-flex items-center gap-2 text-xs font-medium">
          <Clock size={14} className="cb-faint flex-none" aria-hidden="true" />
          <span>
            <b className="font-semibold text-[var(--cb-text)]">{proj.domain}</b> · {proj.tools.slice(0, 4).join(", ")}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            onClick={() =>
              navigate(`/${project}/${project === "customer" ? "notebook-health" : "gallery"}`)
            }
          >
            {project === "customer" ? (
              <>
                <ShieldAlert size={14} />
                Notebook Health
              </>
            ) : (
              <>
                <Images size={14} />
                Open Gallery ({proj.chartCount})
              </>
            )}
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            onClick={() => navigate(`/${project}/writeup`)}
          >
            <BookOpen size={14} />
            Write-up
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-ink cb-btn-sm"
            onClick={handleQuickExport}
          >
            {exported ? <Check size={14} /> : <Download size={14} />}
            Export CSV
          </button>
        </div>
      </div>

      {/* Corbel 12-Column Bento Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Row 1: Four Solid Corbel KPI Tiles (sky, mint, lemon, coral) */}
        <section
          aria-label="Key figures"
          className="col-span-12 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
        >
          {topKpis.map((kpi, idx) => {
            const tones = ["sky", "mint", "lemon", "coral"] as const;
            const tone = tones[idx] ?? "pane";
            let visual: React.ReactNode = undefined;
            if (project === "sales" && idx === 1) visual = <MiniRing share={0.603} label="60%" />;
            else if (project === "sales" && idx === 2) visual = <MiniRing share={0.48} label="48%" />;
            else if (project === "sales" && idx === 0)
              visual = <MiniBars values={SALES_CATEGORY_MIX.map((c) => c.count)} />;
            else if (project === "traffic" && idx === 2)
              visual = <MiniBars values={TRAFFIC_FINAL_RF_METRICS.cvFolds.map((f) => f.r2)} />;
            else if (project === "traffic" && idx === 1)
              visual = <MiniRing share={0.22} label="0.22" />;
            else if (project === "customer" && idx === 2)
              visual = <MiniRing share={0.2005} label="20%" />;
            else if (project === "customer" && idx === 3)
              visual = <MiniRing share={0.1895} label="19%" />;

            const actionTarget =
              idx === 3
                ? `/${project}/review`
                : project === "customer"
                  ? "/customer/notebook-health"
                  : idx === 0
                    ? `/${project}/gallery`
                    : `/${project}/explore`;
            const actionLabel =
              idx === 3
                ? "See audit review"
                : project === "customer"
                  ? "Inspect Notebook Health"
                  : idx === 0
                    ? "See chart gallery"
                    : "Explore numbers";

            return (
              <KpiTile
                key={kpi.label}
                i={idx}
                tone={tone}
                label={kpi.label}
                value={kpi.value}
                numericValue={kpi.numericValue}
                format={
                  kpi.numericValue !== undefined
                    ? (n) => Math.round(n).toLocaleString("en-US")
                    : undefined
                }
                hint={kpi.hint}
                source={kpi.source}
                visual={visual}
                actionLabel={actionLabel}
                onAction={() => navigate(actionTarget)}
              />
            );
          })}
        </section>

        {/* Row 2 Left (4 cols): Corbel Signature Dark .cb-ocean Gauge & Headline Card */}
        <Land
          i={1}
          className="cb-ocean col-span-12 flex flex-col justify-between gap-4 p-5 xl:col-span-4"
          label="Headline score and summary"
        >
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[15px] font-bold">
              {project === "sales"
                ? "Discount Health Signal"
                : project === "traffic"
                  ? "Model Explanatory Power"
                  : "Notebook Execution Coverage"}
            </h2>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-bold">
              {project === "sales" ? "20 charts" : project === "traffic" ? "5-fold CV" : "Audit"}
            </span>
          </header>

          {project === "sales" && (
            <MetricGauge
              value={0.48}
              max={1}
              displayText="48 %"
              caption="lines sold at 0 % discount"
              ariaLabel="48 percent of order lines sold with zero discount"
            />
          )}
          {project === "traffic" && (
            <MetricGauge
              value={0.258}
              max={1}
              displayText="0.258"
              caption="mean 5-fold CV R² (hold-out 0.22)"
              ariaLabel="Mean 5 fold cross validation R squared 0.258"
            />
          )}
          {project === "customer" && (
            <MetricGauge
              value={0.2}
              max={1}
              displayText="0 / 3"
              caption="stated objectives executed"
              ariaLabel="Zero of three stated objectives executed"
            />
          )}

          <div className="grid gap-1.5">
            <h3 className="font-display text-sm font-bold text-[var(--cb-oc-1)]">
              {project === "sales"
                ? "Discount policy is hurting profit"
                : project === "traffic"
                  ? "Modest variance explained — engagement leads"
                  : "Audit only — no charts fabricated"}
            </h3>
            <p className="text-xs leading-relaxed text-white/80">{proj.headline}</p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/${project}/explore`)}
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold underline decoration-white/30 underline-offset-[3px] hover:decoration-white"
          >
            {project === "customer" ? "Open completed Python script" : "Open full Explore charts"}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </Land>

        {/* Row 2 Right (8 cols): Primary Interactive Chart / Audit Card */}
        <Land
          i={2}
          className="cb-pane col-span-12 flex flex-col justify-between gap-3.5 p-5 xl:col-span-8"
          label="Primary analytical view"
        >
          {project === "sales" && (
            <>
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[15px] font-bold">
                    Sub-Category Order Share &amp; Unprofitable Lines
                  </h2>
                  <p className="cb-faint text-xs">
                    Top 10 of 17 sub-categories (chart #03 exact %) · coral bars mark overall loss-makers (md §5.6)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={salesHighlightLoss}
                    onClick={() => setSalesHighlightLoss((v) => !v)}
                    className={cn(
                      "cb-btn cb-btn-sm",
                      salesHighlightLoss && "border-[var(--cb-down)] text-[var(--cb-down)]",
                    )}
                  >
                    <AlertTriangle size={12} />
                    Loss-makers
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/sales/gallery/04")}
                    className="cb-btn cb-btn-sm"
                  >
                    Original #04
                  </button>
                </div>
              </header>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    key="sales-subcat-bar"
                    data={SALES_SUBCATEGORY_SHARE.slice(0, 12)}
                    margin={{ top: 8, right: 12, left: -12, bottom: 26 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                    <XAxis
                      dataKey="subCategory"
                      stroke="var(--cb-muted)"
                      fontSize={11}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                    />
                    <YAxis tickFormatter={(v) => `${v}%`} stroke="var(--cb-faint)" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--cb-float)",
                        border: "1px solid var(--cb-line-2)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                      formatter={(v: number) => [`${v} %`, "Order share"]}
                    />
                    <Bar dataKey="share" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                      {SALES_SUBCATEGORY_SHARE.slice(0, 12).map((entry) => (
                        <Cell
                          key={entry.subCategory}
                          fill={salesHighlightLoss && entry.lossMaker ? "#F43F5E" : "var(--accent)"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          {project === "traffic" && (
            <>
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[15px] font-bold">
                    Model Benchmark (80/20 Split · Excluding SVR −31.58 Outlier)
                  </h2>
                  <p className="cb-faint text-xs">
                    Executed benchmark scores (md §8.2) — Gradient Boosting leads R² (0.1986), XGBoost leads MAPE (2.5572 %)
                  </p>
                </div>
                <Segmented
                  small
                  label="Benchmark metric"
                  value={trafficMetric}
                  onChange={(v) => setTrafficMetric(v as "r2" | "mape")}
                  items={[
                    { id: "r2", label: "R²" },
                    { id: "mape", label: "MAPE %" },
                  ]}
                />
              </header>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    key={`traffic-bench-${trafficMetric}`}
                    data={TRAFFIC_BENCHMARK.filter((m) => m.model !== "Support Vector Regressor")}
                    margin={{ top: 8, right: 16, left: -6, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                    <XAxis
                      dataKey="model"
                      stroke="var(--cb-muted)"
                      fontSize={11}
                      interval={0}
                      angle={-12}
                      textAnchor="end"
                    />
                    <YAxis stroke="var(--cb-faint)" fontSize={11} />
                    <ReferenceLine y={0} stroke="var(--cb-line-2)" />
                    <Tooltip
                      contentStyle={{
                        background: "var(--cb-float)",
                        border: "1px solid var(--cb-line-2)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey={trafficMetric} radius={[8, 8, 0, 0]} isAnimationActive={false}>
                      {TRAFFIC_BENCHMARK.filter((m) => m.model !== "Support Vector Regressor").map(
                        (m) => {
                          const isBest =
                            (trafficMetric === "r2" && m.model === "Gradient Boosting") ||
                            (trafficMetric === "mape" && m.model === "XGBoost");
                          return (
                            <Cell
                              key={m.model}
                              fill={isBest ? "var(--accent)" : "var(--cb-c2)"}
                            />
                          );
                        },
                      )}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          {project === "customer" && (
            <>
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[15px] font-bold">
                    Notebook Execution Snapshot (No Rendered Charts)
                  </h2>
                  <p className="cb-faint text-xs">
                    Real cell execution status from Alfido Tech Task 1 ({CUSTOMER_EXACT.totalRows.toLocaleString()} rows × {CUSTOMER_EXACT.columns} cols)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/customer/notebook-health")}
                  className="cb-btn cb-btn-sm"
                >
                  Full Notebook Health
                  <ArrowRight size={13} />
                </button>
              </header>

              <div className="grid min-w-0 gap-2">
                {CUSTOMER_EXECUTION_BOARD.map((row) => (
                  <div
                    key={row.id}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{row.part}</p>
                      <p className="cb-faint truncate text-[11px]">{row.summary}</p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex flex-none items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        row.status === "executed"
                          ? "bg-[var(--cb-up-soft)] text-[var(--cb-up)]"
                          : row.status === "failed"
                            ? "bg-[var(--cb-down-soft)] text-[var(--cb-down)]"
                            : row.status === "unrun"
                              ? "bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]"
                              : "cb-well cb-muted",
                      )}
                    >
                      {row.status === "executed" ? (
                        <CheckCircle2 size={11} />
                      ) : row.status === "failed" ? (
                        <XCircle size={11} />
                      ) : (
                        <AlertTriangle size={11} />
                      )}
                      {row.statusLabel}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Land>

        {/* Row 3 Left (7 cols): Key Findings with "See the chart" lightbox triggers */}
        <Land
          i={3}
          className="cb-pane col-span-12 p-5 xl:col-span-7"
          label="Key findings"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[15px] font-bold">
                {project === "customer" ? "Established Audit Findings" : "Consolidated Key Findings"}
              </h2>
              <p className="cb-faint text-xs">
                {project === "customer"
                  ? "Supported strictly by executed profiling outputs"
                  : "Click \"See the chart\" to launch the supporting PNG in the interactive lightbox"}
              </p>
            </div>
            {proj.chartCount > 0 && (
              <button
                type="button"
                onClick={() => navigate(`/${project}/story`)}
                className="cb-btn cb-btn-sm"
              >
                Guided story
                <ArrowRight size={13} />
              </button>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {proj.findings.map((f, idx) => (
              <div
                key={f.id}
                className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3.5"
              >
                <div>
                  <p className="font-display text-xs font-bold">
                    <span className="mr-1.5 font-mono text-[var(--accent)]">0{idx + 1}</span>
                    {f.title}
                  </p>
                  <p className="cb-muted mt-1 text-xs leading-relaxed">{f.text}</p>
                </div>
                {f.charts && f.charts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openFindingCharts(f.charts)}
                    className="inline-flex items-center gap-1 self-start text-[11.5px] font-bold text-[var(--accent)] hover:underline"
                  >
                    <Eye size={12} />
                    See chart{f.charts.length > 1 ? `s (${f.charts.join(", ")})` : ` #${f.charts[0]}`}
                  </button>
                )}
              </div>
            ))}
          </div>
        </Land>

        {/* Row 3 Right (5 cols): Workflow + Dataset Schema + Resume Bullets */}
        <div className="col-span-12 flex flex-col gap-4 xl:col-span-5">
          <Land i={4} className="cb-pane p-5" label="Workflow and dataset">
            <h2 className="font-display text-[15px] font-bold">Analysis Workflow</h2>
            <p className="cb-faint mt-0.5 text-xs">Jump straight to any section in the write-up.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {proj.workflow.map((step, i) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={() =>
                    navigate(`/${project}/writeup?section=${encodeURIComponent(step.anchor)}`)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
                >
                  <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                    {i + 1}
                  </span>
                  {step.title}
                </button>
              ))}
            </div>

            <div className="mt-4 border-t border-[var(--cb-line)] pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database size={15} className="text-[var(--accent)]" />
                  <span className="font-display text-sm font-bold">{proj.datasetName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDatasetOpen((v) => !v)}
                  className="cb-btn cb-btn-sm"
                >
                  {datasetOpen ? "Hide" : `${proj.columns.length} cols`}
                  {datasetOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>
              {datasetOpen && (
                <div className="cb-scroll mt-3 max-h-[210px] overflow-auto rounded-xl border border-[var(--cb-line)]">
                  <table className="w-full border-collapse text-left text-[11px]">
                    <tbody>
                      {proj.columns.map((c) => (
                        <tr key={c.name} className="border-b border-[var(--cb-line)] last:border-b-0">
                          <td className="px-2.5 py-1.5 font-mono font-semibold">{c.name}</td>
                          <td className="cb-faint px-2 py-1.5 font-mono">{c.dtype}</td>
                          <td className="cb-muted px-2 py-1.5">{c.meaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Land>

          <Land i={5} className="cb-pane p-5" label="Resume summary">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[15px] font-bold">Resume Bullets</h2>
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboard(proj.resumeBullets.map((b) => `• ${b}`).join("\n"));
                  pushToast("Copied verified bullets");
                }}
                className="cb-btn cb-btn-sm"
              >
                <Copy size={12} />
                Copy all
              </button>
            </div>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {proj.resumeBullets.slice(0, 3).map((b) => (
                <li
                  key={b}
                  className="cb-muted rounded-xl bg-[var(--cb-well)] px-3 py-2 text-xs leading-relaxed"
                >
                  {b}
                </li>
              ))}
            </ul>
            {proj.resumeUnverifiedBullets && (
              <button
                type="button"
                onClick={() => setUnverifiedOpen((v) => !v)}
                className="mt-2.5 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--cb-warn)] hover:underline"
              >
                <FileText size={12} />
                {unverifiedOpen ? "Hide" : "Show"} not-yet-verified bullets (after §8 script)
              </button>
            )}
            {unverifiedOpen && proj.resumeUnverifiedBullets && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--cb-warn)]">
                {proj.resumeUnverifiedBullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </Land>
        </div>
      </div>

      {/* Shared Lightbox for Findings */}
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
