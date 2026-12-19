import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  PanelLeft,
  Printer,
  Search,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject } from "@/data/projects";
import { useUiStore } from "@/store/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { assetUrl, cn } from "@/lib/utils";
import assetsManifest from "@/generated/assets.json";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const filesMap = assetsManifest.files as Record<string, { path: string; size: string }>;

export function ReportPage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const navigate = useNavigate();
  useDocumentTitle(`${proj.short} Report PDF`, `${proj.report.pages}-page PDF report for ${proj.name}`);

  const savedPage = useUiStore((s) => s.lastPdfPage[project] ?? 1);
  const setLastPdfPage = useUiStore((s) => s.setLastPdfPage);
  const pushToast = useUiStore((s) => s.pushToast);

  const reportAsset = filesMap[proj.report.file];
  const pdfSrc = assetUrl(proj.report.file);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(proj.report.pages);
  const [page, setPage] = useState(savedPage);
  const [pageInput, setPageInput] = useState(String(savedPage));
  const [scale, setScale] = useState(1.15);
  const [thumbsOpen, setThumbsOpen] = useState(true);
  const [loading, setLoading] = useState(Boolean(reportAsset));
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [matchPages, setMatchPages] = useState<number[]>([]);
  const [matchIdx, setMatchIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  // Load PDF document when asset is present
  useEffect(() => {
    if (!reportAsset) {
      setPdfDoc(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    const task = pdfjsLib.getDocument(pdfSrc);
    task.promise
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        const start = Math.min(Math.max(1, savedPage), doc.numPages);
        setPage(start);
        setPageInput(String(start));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load PDF");
        setLoading(false);
      });
    return () => {
      cancelled = true;
      task.destroy().catch(() => {});
    };
  }, [pdfSrc, reportAsset, savedPage]);

  // Render active page to canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    setLastPdfPage(project, page);
    setPageInput(String(page));

    pdfDoc.getPage(page).then((pdfPage) => {
      if (cancelled || !canvasRef.current) return;
      const viewport = pdfPage.getViewport({ scale });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pdfPage.render({ canvasContext: ctx, viewport }).promise.catch(() => {});
    });

    return () => {
      cancelled = true;
    };
  }, [page, pdfDoc, project, scale, setLastPdfPage]);

  // In-document text search
  const runSearch = useCallback(async () => {
    if (!pdfDoc || !searchQuery.trim()) {
      setMatchPages([]);
      return;
    }
    const q = searchQuery.trim().toLowerCase();
    const hits: number[] = [];
    for (let p = 1; p <= pdfDoc.numPages; p++) {
      const pdfPage = await pdfDoc.getPage(p);
      const tc = await pdfPage.getTextContent();
      const text = tc.items
        .map((it) => ("str" in it ? it.str : ""))
        .join(" ")
        .toLowerCase();
      if (text.includes(q)) hits.push(p);
    }
    setMatchPages(hits);
    setMatchIdx(0);
    if (hits[0]) {
      setPage(hits[0]);
      pushToast(`Found matches on ${hits.length} page(s)`);
    } else {
      pushToast(`No matches for "${searchQuery}"`);
    }
  }, [pdfDoc, pushToast, searchQuery]);

  // Missing PDF friendly card (when public/reports/*.pdf has not yet been dropped in)
  if (!reportAsset) {
    return (
      <div className="cb-pane mx-auto max-w-2xl p-6 text-center sm:p-8">
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <FileText size={26} aria-hidden="true" />
        </div>
        <h2 className="font-display text-xl font-bold">
          PDF Report Viewer Ready — File Not Yet Placed
        </h2>
        <p className="cb-muted mt-2 text-sm leading-relaxed">
          The custom <code className="font-mono">pdfjs-dist</code> viewer (with thumbnails, zoom, keyboard navigation, and in-document text search) is wired and ready for:
        </p>
        <p className="cb-well mx-auto mt-3 inline-block rounded-xl px-4 py-2 font-mono text-xs font-semibold">
          public/{proj.report.file} ({proj.report.pages} pp)
        </p>
        <p className="cb-faint mt-3 text-xs leading-relaxed">
          Copy your report PDF into <code className="font-mono">public/reports/</code> and run{" "}
          <code className="font-mono">npm run build</code> (or refresh dev) to open it inline here automatically.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/${project}/writeup`)}
            className="cb-btn cb-btn-accent"
          >
            <BookOpen size={15} />
            Read &amp; Print Full Write-up
          </button>
          <button
            type="button"
            onClick={() => navigate(`/${project}/downloads`)}
            className="cb-btn"
          >
            <Download size={15} />
            Open Downloads Centre
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={viewerRef} className="grid gap-4">
      {/* Toolbar */}
      <div className="cb-pane flex flex-wrap items-center justify-between gap-2.5 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setThumbsOpen((v) => !v)}
            aria-pressed={thumbsOpen}
            className="cb-btn cb-btn-sm px-2.5"
            title="Toggle page list"
          >
            <PanelLeft size={15} />
          </button>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="cb-btn cb-btn-sm px-2.5"
          >
            <ChevronLeft size={15} />
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = parseInt(pageInput, 10);
              if (!Number.isNaN(n)) setPage(Math.min(Math.max(1, n), numPages));
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold"
          >
            <input
              aria-label="Page number"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              className="cb-input h-8 w-12 rounded-lg px-2 text-center font-mono text-xs"
            />
            <span className="cb-faint">/ {numPages}</span>
          </form>
          <button
            type="button"
            disabled={page >= numPages}
            onClick={() => setPage((p) => Math.min(numPages, p + 1))}
            aria-label="Next page"
            className="cb-btn cb-btn-sm px-2.5"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        {/* In-document search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch();
          }}
          className="flex items-center gap-1.5"
        >
          <div className="relative">
            <Search size={13} className="cb-faint pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find in PDF…"
              className="cb-input h-8 w-36 rounded-full pl-8 text-xs sm:w-44"
            />
          </div>
          {matchPages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const next = (matchIdx + 1) % matchPages.length;
                setMatchIdx(next);
                if (matchPages[next]) setPage(matchPages[next]);
              }}
              className="cb-btn cb-btn-sm font-mono text-[11px]"
            >
              {matchIdx + 1}/{matchPages.length}
            </button>
          )}
        </form>

        {/* Zoom + actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setScale((s) => Math.max(0.5, +(s - 0.2).toFixed(2)))}
            className="cb-btn cb-btn-sm px-2.5"
          >
            <ZoomOut size={14} />
          </button>
          <span className="font-mono text-xs font-semibold">{Math.round(scale * 100)}%</span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setScale((s) => Math.min(3, +(s + 0.2).toFixed(2)))}
            className="cb-btn cb-btn-sm px-2.5"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={() => viewerRef.current?.requestFullscreen?.().catch(() => {})}
            aria-label="Fullscreen"
            className="cb-btn cb-btn-sm hidden px-2.5 sm:inline-flex"
          >
            <Maximize2 size={14} />
          </button>
          <a
            href={pdfSrc}
            target="_blank"
            rel="noreferrer"
            className="cb-btn cb-btn-sm hidden sm:inline-flex"
          >
            <ExternalLink size={13} />
            Open
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="cb-btn cb-btn-sm hidden md:inline-flex"
          >
            <Printer size={13} />
          </button>
          <a
            href={pdfSrc}
            download={proj.report.file.split("/").pop()}
            className="cb-btn cb-btn-accent cb-btn-sm"
          >
            <Download size={13} />
            PDF · {reportAsset.size}
          </a>
        </div>
      </div>

      {/* Viewer Stage */}
      <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]">
        {thumbsOpen && (
          <aside className="cb-pane cb-scroll hidden max-h-[72vh] w-36 overflow-y-auto p-2.5 lg:block">
            <p className="cb-faint mb-2 px-1 text-[10.5px] font-bold uppercase">Pages</p>
            <div className="grid gap-1.5">
              {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={cn(
                    "rounded-xl px-3 py-2 text-left font-mono text-xs font-semibold transition-colors",
                    page === p
                      ? "bg-[var(--accent)] text-[#0b0f17]"
                      : "cb-muted bg-[var(--cb-well)] hover:text-[var(--cb-text)]",
                  )}
                >
                  Page {p}
                </button>
              ))}
            </div>
          </aside>
        )}

        <div className="cb-pane cb-scroll flex min-h-[520px] items-start justify-center overflow-auto p-4 sm:p-6">
          {loading ? (
            <div className="h-[520px] w-full max-w-[680px] animate-pulse rounded-2xl bg-[var(--cb-well)]" />
          ) : error ? (
            <div className="py-12 text-center">
              <p className="font-display font-bold">Could not render PDF inline</p>
              <p className="cb-muted mt-1 text-xs">{error}</p>
              <a
                href={pdfSrc}
                download={proj.report.file.split("/").pop()}
                className="cb-btn cb-btn-ink mt-4"
              >
                <Download size={14} />
                Download PDF directly
              </a>
            </div>
          ) : (
            <div className="paper-frame inline-block shadow-xl">
              <canvas ref={canvasRef} className="block max-w-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
