import { useState } from "react";
import {
  Archive,
  Code2,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Images,
} from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject, getProjectCharts } from "@/data/projects";
import { getProjectMarkdown } from "@/data/markdown";
import { Land } from "@/components/ui/corbel-primitives";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUiStore } from "@/store/ui";
import { assetUrl, downloadBlob, downloadCsv } from "@/lib/utils";
import assetsManifest from "@/generated/assets.json";

const filesMap = assetsManifest.files as Record<string, { path: string; bytes: number; size: string }>;

export function DownloadsPage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const charts = getProjectCharts(project);
  const md = getProjectMarkdown(project);
  const pushToast = useUiStore((s) => s.pushToast);

  useDocumentTitle(`${proj.short} Downloads`, `Download reports, write-ups, chart archives, and catalogues for ${proj.name}`);

  const [zipProgress, setZipProgress] = useState<number | null>(null);
  const [bundleProgress, setBundleProgress] = useState<number | null>(null);

  const reportAsset = filesMap[proj.report.file];
  const notebookAsset = proj.notebook ? filesMap[proj.notebook] : undefined;
  const mdBytes = new Blob([md]).size;
  const mdSize = `${(mdBytes / 1024).toFixed(1)} KB`;
  const totalImagesBytes = charts.reduce((s, c) => s + (filesMap[c.file]?.bytes ?? 0), 0);
  const totalImagesSize = `${(totalImagesBytes / (1024 * 1024)).toFixed(2)} MB`;

  const downloadMarkdown = () => {
    downloadBlob(new Blob([md], { type: "text/markdown;charset=utf-8" }), proj.markdownFile);
    pushToast(`Downloaded ${proj.markdownFile}`);
  };

  const downloadCatalogueCsv = () => {
    downloadCsv(
      ["id", "file", "title", "section", "tags", "insight"],
      charts.map((c) => [c.id, c.file, c.title, c.section, c.tags.join("; "), c.insight]),
      `${project}-chart-catalogue.csv`,
    );
    pushToast(`Downloaded ${project}-chart-catalogue.csv`);
  };

  const downloadCatalogueJson = () => {
    const payload = charts.map(({ id, file, title, section, tags, insight, caption }) => ({
      id,
      file,
      title,
      section,
      tags,
      insight,
      caption,
    }));
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
      `${project}-chart-catalogue.json`,
    );
    pushToast(`Downloaded ${project}-chart-catalogue.json`);
  };

  const buildChartsZip = async () => {
    if (zipProgress !== null || charts.length === 0) return;
    setZipProgress(5);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (let i = 0; i < charts.length; i++) {
        const c = charts[i]!;
        const res = await fetch(assetUrl(c.file));
        const blob = await res.blob();
        zip.file(c.file.split("/").pop() ?? `${c.id}.png`, blob);
        setZipProgress(Math.round(((i + 1) / charts.length) * 85));
      }
      const out = await zip.generateAsync({ type: "blob" }, (meta) => {
        setZipProgress(85 + Math.round(meta.percent * 0.15));
      });
      downloadBlob(out, `pulsebi-${project}-charts.zip`);
      pushToast(`Downloaded ${charts.length} PNGs as ZIP`);
    } catch {
      pushToast("Failed to create images ZIP");
    } finally {
      setZipProgress(null);
    }
  };

  const buildEverythingZip = async () => {
    if (bundleProgress !== null) return;
    setBundleProgress(5);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      zip.file(proj.markdownFile, md);
      if (charts.length > 0) {
        zip.file(
          `${project}-chart-catalogue.json`,
          JSON.stringify(charts, null, 2),
        );
      }

      const fetchables: { url: string; name: string }[] = [];
      if (reportAsset) {
        fetchables.push({
          url: assetUrl(proj.report.file),
          name: proj.report.file.split("/").pop() ?? "report.pdf",
        });
      }
      if (notebookAsset && proj.notebook) {
        fetchables.push({
          url: assetUrl(proj.notebook),
          name: proj.notebook.split("/").pop() ?? "notebook.ipynb",
        });
      }
      for (const c of charts) {
        fetchables.push({
          url: assetUrl(c.file),
          name: `images/${c.file.split("/").pop()}`,
        });
      }

      for (let i = 0; i < fetchables.length; i++) {
        const item = fetchables[i]!;
        const res = await fetch(item.url);
        if (res.ok) {
          zip.file(item.name, await res.blob());
        }
        setBundleProgress(Math.round(((i + 1) / Math.max(1, fetchables.length)) * 85));
      }

      const out = await zip.generateAsync({ type: "blob" }, (meta) => {
        setBundleProgress(85 + Math.round(meta.percent * 0.15));
      });
      downloadBlob(out, `pulsebi-${project}-everything.zip`);
      pushToast(`Downloaded complete ${proj.short} bundle`);
    } catch {
      pushToast("Failed to create complete bundle ZIP");
    } finally {
      setBundleProgress(null);
    }
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* 1. Report PDF (Primary) */}
        <Land i={0} className="cb-pane flex flex-col justify-between gap-4 p-5">
          <div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <FileText size={20} />
            </span>
            <h2 className="font-display mt-3 text-base font-bold">Report PDF</h2>
            <p className="cb-faint mt-0.5 break-all font-mono text-[11px]">
              {proj.report.file.split("/").pop()}
            </p>
            <p className="cb-muted mt-2 text-xs">
              {reportAsset
                ? `PDF · ${proj.report.pages} pages · ${reportAsset.size}`
                : `Expected in public/${proj.report.file} (${proj.report.pages} pp)`}
            </p>
          </div>
          {reportAsset ? (
            <a
              href={assetUrl(proj.report.file)}
              download={proj.report.file.split("/").pop()}
              className="cb-btn cb-btn-accent w-full"
            >
              <Download size={15} />
              Download PDF · {reportAsset.size}
            </a>
          ) : (
            <span className="cb-well cb-faint rounded-full px-4 py-2.5 text-center text-xs font-semibold">
              Place PDF in public/reports/ to enable
            </span>
          )}
        </Land>

        {/* 2. Write-up (.md) */}
        <Land i={1} className="cb-pane flex flex-col justify-between gap-4 p-5">
          <div>
            <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl text-[var(--cb-text)]">
              <FileText size={20} />
            </span>
            <h2 className="font-display mt-3 text-base font-bold">Full Write-up (.md)</h2>
            <p className="cb-faint mt-0.5 break-all font-mono text-[11px]">{proj.markdownFile}</p>
            <p className="cb-muted mt-2 text-xs">Markdown · {mdSize} · complete source documentation</p>
          </div>
          <button type="button" onClick={downloadMarkdown} className="cb-btn cb-btn-ink w-full">
            <Download size={15} />
            Download Markdown
          </button>
        </Land>

        {/* 3. Notebook (.ipynb — hidden if absent per §2) */}
        {notebookAsset && proj.notebook && (
          <Land i={2} className="cb-pane flex flex-col justify-between gap-4 p-5">
            <div>
              <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl text-[var(--cb-text)]">
                <Code2 size={20} />
              </span>
              <h2 className="font-display mt-3 text-base font-bold">Source Notebook (.ipynb)</h2>
              <p className="cb-faint mt-0.5 break-all font-mono text-[11px]">
                {proj.notebook.split("/").pop()}
              </p>
              <p className="cb-muted mt-2 text-xs">Jupyter Notebook · {notebookAsset.size}</p>
            </div>
            <a
              href={assetUrl(proj.notebook)}
              download={proj.notebook.split("/").pop()}
              className="cb-btn w-full"
            >
              <Download size={15} />
              Download Notebook
            </a>
          </Land>
        )}

        {/* 4. All chart images ZIP (hidden for customer per §9.8) */}
        {charts.length > 0 && (
          <Land i={3} className="cb-pane flex flex-col justify-between gap-4 p-5">
            <div>
              <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl text-[var(--cb-text)]">
                <Images size={20} />
              </span>
              <h2 className="font-display mt-3 text-base font-bold">All Chart Images (ZIP)</h2>
              <p className="cb-faint mt-0.5 font-mono text-[11px]">
                pulsebi-{project}-charts.zip
              </p>
              <p className="cb-muted mt-2 text-xs">
                {charts.length} original PNGs · {totalImagesSize} (built client-side)
              </p>
              {zipProgress !== null && (
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--cb-well)]">
                  <div
                    className="h-full bg-[var(--accent)] transition-all"
                    style={{ width: `${zipProgress}%` }}
                  />
                </div>
              )}
            </div>
            <button
              type="button"
              disabled={zipProgress !== null}
              onClick={buildChartsZip}
              className="cb-btn w-full"
            >
              <Download size={15} />
              {zipProgress !== null ? `Zipping ${zipProgress}%…` : "Download Images ZIP"}
            </button>
          </Land>
        )}

        {/* 5. Chart catalogue CSV / JSON */}
        {charts.length > 0 && (
          <Land i={4} className="cb-pane flex flex-col justify-between gap-4 p-5">
            <div>
              <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl text-[var(--cb-text)]">
                <FileSpreadsheet size={20} />
              </span>
              <h2 className="font-display mt-3 text-base font-bold">Chart Catalogue (CSV / JSON)</h2>
              <p className="cb-faint mt-0.5 font-mono text-[11px]">
                id, title, tags, insight ({charts.length} rows)
              </p>
              <p className="cb-muted mt-2 text-xs">
                Generated directly from the verified manifest.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={downloadCatalogueCsv} className="cb-btn cb-btn-sm">
                <FileSpreadsheet size={13} />
                CSV
              </button>
              <button type="button" onClick={downloadCatalogueJson} className="cb-btn cb-btn-sm">
                <FileJson size={13} />
                JSON
              </button>
            </div>
          </Land>
        )}

        {/* 6. Everything ZIP */}
        <Land i={5} className="cb-ocean flex flex-col justify-between gap-4 p-5">
          <div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 text-white">
              <Archive size={20} />
            </span>
            <h2 className="font-display mt-3 text-base font-bold">Everything Bundle (ZIP)</h2>
            <p className="mt-0.5 font-mono text-[11px] text-white/70">
              pulsebi-{project}-everything.zip
            </p>
            <p className="mt-2 text-xs text-white/80">
              Packages available report, notebook, write-up markdown
              {charts.length > 0 ? `, catalogue, and all ${charts.length} PNGs` : ""}.
            </p>
            {bundleProgress !== null && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full bg-[var(--accent)] transition-all"
                  style={{ width: `${bundleProgress}%` }}
                />
              </div>
            )}
          </div>
          <button
            type="button"
            disabled={bundleProgress !== null}
            onClick={buildEverythingZip}
            className="cb-btn cb-btn-accent w-full"
          >
            <Download size={15} />
            {bundleProgress !== null ? `Bundling ${bundleProgress}%…` : "Download Everything"}
          </button>
        </Land>
      </div>
    </div>
  );
}
