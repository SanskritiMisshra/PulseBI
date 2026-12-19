import { useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Download, ExternalLink, Image as ImageIcon, Table2 } from "lucide-react";
import type { ProjectSlug } from "@/types";
import { downloadCsv, exportSvgElementAsPng } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

interface ChartFrameProps {
  title: string;
  source: string;
  project: ProjectSlug;
  originalChartId?: string;
  csvHeaders: string[];
  csvRows: (string | number | null | undefined)[][];
  filenameBase: string;
  controls?: ReactNode;
  note?: ReactNode;
  children: ReactNode;
}

export function ChartFrame({
  title,
  source,
  project,
  originalChartId,
  csvHeaders,
  csvRows,
  filenameBase,
  controls,
  note,
  children,
}: ChartFrameProps) {
  const [tableView, setTableView] = useState(false);
  const chartBoxRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const pushToast = useUiStore((s) => s.pushToast);
  const theme = useUiStore((s) => s.theme);

  const handlePng = async () => {
    const ok = await exportSvgElementAsPng(
      chartBoxRef.current,
      `${filenameBase}.png`,
      theme === "dark" ? "#111827" : "#FFFFFF",
    );
    pushToast(ok ? `Exported ${filenameBase}.png` : "No SVG chart visible to export");
  };

  return (
    <section className="cb-pane flex flex-col gap-4 p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold">{title}</h2>
          <p className="cb-faint mt-0.5 text-xs">{source}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {controls}
          {originalChartId && (
            <button
              type="button"
              onClick={() => navigate(`/${project}/gallery/${originalChartId}`)}
              className="cb-btn cb-btn-sm"
            >
              <ExternalLink size={12} />
              Original #{originalChartId}
            </button>
          )}
          <button
            type="button"
            aria-pressed={tableView}
            onClick={() => setTableView((v) => !v)}
            className="cb-btn cb-btn-sm"
          >
            <Table2 size={13} />
            {tableView ? "Chart view" : "Table view"}
          </button>
          <button
            type="button"
            onClick={() => {
              downloadCsv(csvHeaders, csvRows, `${filenameBase}.csv`);
              pushToast(`Downloaded ${filenameBase}.csv`);
            }}
            className="cb-btn cb-btn-sm"
          >
            <Download size={12} />
            CSV
          </button>
          {!tableView && (
            <button type="button" onClick={handlePng} className="cb-btn cb-btn-sm">
              <ImageIcon size={12} />
              PNG
            </button>
          )}
        </div>
      </header>

      {tableView ? (
        <div className="cb-scroll max-h-[360px] overflow-auto rounded-2xl border border-[var(--cb-line)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[var(--cb-surface)]">
              <tr className="cb-faint border-b border-[var(--cb-line)] uppercase">
                {csvHeaders.map((h) => (
                  <th key={h} className="px-3.5 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {csvRows.map((row, idx) => (
                <tr key={idx} className="border-b border-[var(--cb-line)] last:border-b-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3.5 py-2 font-mono">
                      {cell ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={chartBoxRef} className="min-w-0">
          {children}
        </div>
      )}

      {note && (
        <div className="rounded-xl bg-[var(--cb-well)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--cb-muted)]">
          {note}
        </div>
      )}
    </section>
  );
}
