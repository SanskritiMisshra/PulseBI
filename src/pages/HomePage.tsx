import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  Columns3,
  Download,
  FileText,
  FolderArchive,
  ShieldAlert,
} from "lucide-react";
import { CHARTS_BY_PROJECT, PROJECTS_LIST } from "@/data/projects";
import { SITE_CONFIG } from "@/site.config";
import { Count, Land, RiseTitle } from "@/components/ui/corbel-primitives";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { useProgressStore } from "@/store/progress";
import { useUiStore } from "@/store/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { assetUrl, downloadBlob } from "@/lib/utils";
import assetsManifest from "@/generated/assets.json";

const filesMap = assetsManifest.files as Record<string, { path: string; size: string }>;

export function HomePage() {
  useDocumentTitle("Portfolio Overview", SITE_CONFIG.tagline);
  const navigate = useNavigate();
  const recent = useProgressStore((s) => s.recent);
  const pushToast = useUiStore((s) => s.pushToast);
  const [bundlingReports, setBundlingReports] = useState(false);

  const totalCharts = PROJECTS_LIST.reduce((sum, p) => sum + p.chartCount, 0);
  const availableReports = PROJECTS_LIST.filter((p) => Boolean(filesMap[p.report.file]));

  const downloadAllReportsZip = async () => {
    if (bundlingReports) return;
    if (availableReports.length === 0) {
      pushToast("No report PDFs found in public/reports/ yet — see Downloads for details");
      navigate("/sales/downloads");
      return;
    }
    setBundlingReports(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const proj of availableReports) {
        const res = await fetch(assetUrl(proj.report.file));
        const blob = await res.blob();
        zip.file(proj.report.file.split("/").pop() ?? `${proj.slug}.pdf`, blob);
      }
      const out = await zip.generateAsync({ type: "blob" });
      downloadBlob(out, "pulsebi-all-reports.zip");
      pushToast(`Downloaded ${availableReports.length} report PDF(s) as ZIP`);
    } catch {
      pushToast("Could not build reports ZIP");
    } finally {
      setBundlingReports(false);
    }
  };

  return (
    <div className="grid gap-6">
      {/* Corbel Hero Banner with Generative SVG Dot-Grid Backdrop */}
      <Land
        i={0}
        className="cb-pane relative overflow-hidden p-6 sm:p-8"
        label="Portfolio overview"
      >
        <HeroBackdrop variant="contour" />
        <div className="relative z-10 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_auto] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--cb-line-2)] bg-[var(--cb-glass-2)] px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              {SITE_CONFIG.ownerName} · Data Analyst Portfolio
            </span>
            <RiseTitle text="Analytics Portfolio Dashboard" className="mt-3 text-[30px] sm:text-[40px]" />
            <p className="cb-muted mt-2.5 max-w-2xl text-[15px] leading-relaxed">
              {SITE_CONFIG.tagline}. Every metric, visual, and notebook limitation is presented directly from verified source artifacts — nothing fabricated.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/sales/overview")}
                className="cb-btn cb-btn-ink"
              >
                Explore Sales Project
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/compare")}
                className="cb-btn"
              >
                <Columns3 size={15} />
                Compare all 3
              </button>
              <button
                type="button"
                disabled={bundlingReports}
                onClick={downloadAllReportsZip}
                className="cb-btn"
              >
                <FolderArchive size={15} />
                {bundlingReports ? "Bundling…" : "Download all 3 reports"}
              </button>
            </div>
          </div>

          {/* Animated Portfolio Counters */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Projects", val: PROJECTS_LIST.length, tone: "cb-sky" },
              { label: "Charts", val: totalCharts, tone: "cb-mint" },
              { label: "PDF Reports", val: 3, tone: "cb-lemon" },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`cb-tile ${stat.tone} flex flex-col justify-between px-4 py-3.5 text-center`}
              >
                <p className="font-display text-2xl font-bold sm:text-3xl">
                  <Count value={stat.val} format={(n) => String(Math.round(n))} />
                </p>
                <p className="cb-muted mt-1 text-[11.5px] font-semibold">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Land>

      {/* Three Large Project Cards */}
      <section aria-label="Projects" className="grid gap-5 lg:grid-cols-3">
        {PROJECTS_LIST.map((proj, idx) => {
          const thumbs = CHARTS_BY_PROJECT[proj.slug].slice(0, 3);
          const reportAsset = filesMap[proj.report.file];
          const keyStats = proj.kpis.slice(0, 3);

          return (
            <Land
              key={proj.slug}
              i={idx + 1}
              as="article"
              className="cb-pane flex flex-col justify-between overflow-hidden p-5"
            >
              <div>
                {/* Accent bar + domain */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{ background: `${proj.accent}22`, color: proj.accent }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: proj.accent }} />
                    {proj.domain}
                  </span>
                  <span className="cb-faint font-mono text-xs font-semibold">
                    {proj.chartCount > 0 ? `${proj.chartCount} visuals` : "0 visuals · Audit"}
                  </span>
                </div>

                <h2 className="font-display mt-3 text-xl font-bold leading-snug tracking-[-0.02em]">
                  <Link to={`/${proj.slug}/overview`} className="hover:underline">
                    {proj.name}
                  </Link>
                </h2>
                <p className="cb-muted mt-2 text-xs leading-relaxed">{proj.summary}</p>

                {/* Preview Mosaic (or Data Audit Badge for Customer) */}
                {thumbs.length > 0 ? (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {thumbs.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => navigate(`/${proj.slug}/gallery/${c.id}`)}
                        aria-label={`Open ${c.title}`}
                        className="group overflow-hidden rounded-xl border border-[var(--cb-line)] bg-white p-1.5 transition-transform hover:-translate-y-0.5"
                      >
                        <img
                          src={assetUrl(c.file)}
                          alt={c.alt}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div
                    className="mt-4 flex items-center gap-3 rounded-2xl border p-3.5"
                    style={{
                      borderColor: `${proj.accent}55`,
                      background: `${proj.accent}18`,
                    }}
                  >
                    <span
                      className="grid h-10 w-10 flex-none place-items-center rounded-xl text-[#0b0f17]"
                      style={{ background: proj.accent }}
                    >
                      <ShieldAlert size={19} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold">Data Audit Project</p>
                      <p className="cb-muted text-xs leading-snug">
                        Notebook produced no charts — includes Notebook Health, 11 verified facts &amp; 13 defects.
                      </p>
                    </div>
                  </div>
                )}

                {/* 3 Key Stats */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {keyStats.map((k) => (
                    <div key={k.label} className="cb-well rounded-xl px-2.5 py-2">
                      <p className="font-display truncate text-sm font-bold">{k.value}</p>
                      <p className="cb-faint truncate text-[10.5px]">{k.label}</p>
                    </div>
                  ))}
                </div>

                {/* Tech chips */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {proj.tools.slice(0, 5).map((tool) => (
                    <span
                      key={tool}
                      className="cb-well cb-muted rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--cb-line)] pt-4">
                <button
                  type="button"
                  onClick={() => navigate(`/${proj.slug}/overview`)}
                  className="cb-btn flex-1 font-bold text-[#0b0f17]"
                  style={{ background: proj.accent, borderColor: "transparent" }}
                >
                  Open dashboard
                  <ArrowRight size={15} />
                </button>
                {reportAsset ? (
                  <a
                    href={assetUrl(proj.report.file)}
                    download={proj.report.file.split("/").pop()}
                    className="cb-btn"
                    title={`Download PDF (${reportAsset.size})`}
                  >
                    <Download size={15} />
                    PDF · {reportAsset.size}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(`/${proj.slug}/report`)}
                    className="cb-btn"
                  >
                    <FileText size={15} />
                    Report ({proj.report.pages} pp)
                  </button>
                )}
              </div>
            </Land>
          );
        })}
      </section>

      {/* Compare Strip */}
      <Land i={4} className="cb-pane overflow-hidden p-5" label="Project comparison summary">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Quick Compare</h2>
            <p className="cb-faint text-xs">At-a-glance comparison across dataset scale, tooling, visuals, and headline outcomes.</p>
          </div>
          <Link to="/compare" className="cb-btn cb-btn-sm">
            Full comparison
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="cb-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="cb-faint border-b border-[var(--cb-line)] uppercase tracking-wider">
                <th className="py-2.5 pr-4 font-semibold">Project</th>
                <th className="px-3 py-2.5 font-semibold">Dataset</th>
                <th className="px-3 py-2.5 font-semibold">Visuals</th>
                <th className="px-3 py-2.5 font-semibold">Headline result</th>
              </tr>
            </thead>
            <tbody>
              {PROJECTS_LIST.map((p) => (
                <tr key={p.slug} className="border-b border-[var(--cb-line)] last:border-b-0">
                  <td className="py-3 pr-4 font-display font-bold">
                    <Link to={`/${p.slug}/overview`} className="inline-flex items-center gap-2 hover:underline">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
                      {p.short}
                    </Link>
                  </td>
                  <td className="cb-muted whitespace-nowrap px-3 py-3">{p.datasetRowsCols}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-mono font-semibold">
                    {p.chartCount > 0 ? p.chartCount : "0 (Audit)"}
                  </td>
                  <td className="cb-muted px-3 py-3 leading-relaxed">{p.headline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Land>

      {/* Recently Viewed (persisted, shown only when non-empty) */}
      {recent.length > 0 && (
        <Land i={5} className="cb-pane p-5" label="Recently viewed">
          <div className="mb-3 flex items-center gap-2">
            <Clock size={15} className="text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold">Recently viewed</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <Link key={r.path} to={r.path} className="cb-btn cb-btn-sm">
                <span className="capitalize">{r.label}</span>
                <ArrowRight size={12} />
              </Link>
            ))}
          </div>
        </Land>
      )}
    </div>
  );
}
