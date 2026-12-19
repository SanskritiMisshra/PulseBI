import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, Download, ExternalLink, Printer, Star, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/corbel-primitives";
import { useFavouritesStore } from "@/store/favourites";
import { useUiStore } from "@/store/ui";
import { CHARTS_BY_PROJECT, PROJECTS } from "@/data/projects";
import { assetUrl, downloadBlob } from "@/lib/utils";

export function FavouritesBoard() {
  const open = useUiStore((s) => s.favouritesBoardOpen);
  const setOpen = useUiStore((s) => s.setFavouritesBoardOpen);
  const pushToast = useUiStore((s) => s.pushToast);
  const items = useFavouritesStore((s) => s.items);
  const reorder = useFavouritesStore((s) => s.reorder);
  const remove = useFavouritesStore((s) => s.remove);
  const clear = useFavouritesStore((s) => s.clear);
  const navigate = useNavigate();

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [zipping, setZipping] = useState(false);

  const resolved = items
    .map((it, idx) => {
      const chart = CHARTS_BY_PROJECT[it.project]?.find((c) => c.id === it.chartId);
      const proj = PROJECTS[it.project];
      return chart ? { ...it, idx, chart, proj } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const exportZip = async () => {
    if (!resolved.length || zipping) return;
    setZipping(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const entry of resolved) {
        const res = await fetch(assetUrl(entry.chart.file));
        const blob = await res.blob();
        const filename = `${entry.project}_${entry.chart.file.split("/").pop()}`;
        zip.file(filename, blob);
      }
      const out = await zip.generateAsync({ type: "blob" });
      downloadBlob(out, "pulsebi-favourites-board.zip");
      pushToast(`Exported ${resolved.length} starred charts as ZIP`);
    } catch {
      pushToast("Could not build favourites ZIP");
    } finally {
      setZipping(false);
    }
  };

  const printBoard = () => {
    window.print();
  };

  return (
    <Sheet
      open={open}
      onClose={() => setOpen(false)}
      title="My Favourites Board"
      subtitle={`${resolved.length} starred chart${resolved.length === 1 ? "" : "s"} · drag or use arrows to reorder`}
      footer={
        resolved.length > 0 ? (
          <>
            <button
              type="button"
              className="cb-btn cb-btn-ghost cb-btn-sm mr-auto"
              onClick={() => {
                clear();
                pushToast("Cleared favourites board");
              }}
            >
              Clear all
            </button>
            <button type="button" className="cb-btn cb-btn-sm" onClick={printBoard}>
              <Printer size={14} aria-hidden="true" />
              Print PDF
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-ink cb-btn-sm"
              disabled={zipping}
              onClick={exportZip}
            >
              <Download size={14} aria-hidden="true" />
              {zipping ? "Building ZIP…" : "Export ZIP"}
            </button>
          </>
        ) : undefined
      }
    >
      {resolved.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
          <span className="cb-well grid h-12 w-12 place-items-center rounded-2xl">
            <Star size={20} className="cb-faint" aria-hidden="true" />
          </span>
          <p className="font-display text-base font-bold">No starred charts yet</p>
          <p className="cb-muted max-w-xs text-xs">
            Star charts from the Sales or Traffic gallery (or press <kbd className="font-mono">f</kbd> in the lightbox) to curate a shareable board.
          </p>
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0">
          {resolved.map((entry, i) => (
            <li
              key={`${entry.project}-${entry.chartId}`}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== i) {
                  reorder(dragIndex, i);
                }
                setDragIndex(null);
              }}
              className="flex items-center gap-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] p-2.5 transition-colors hover:border-[var(--cb-line-2)]"
            >
              <div className="h-14 w-20 flex-none overflow-hidden rounded-xl bg-white p-1">
                <img
                  src={assetUrl(entry.chart.file)}
                  alt={entry.chart.alt}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: entry.proj.accent }}
                  />
                  <span className="cb-faint text-[11px] font-semibold uppercase">
                    {entry.proj.short} · #{entry.chart.id}
                  </span>
                </div>
                <p className="truncate text-sm font-semibold">{entry.chart.title}</p>
                <p className="cb-muted truncate text-xs">{entry.chart.insight}</p>
              </div>
              <div className="flex flex-none flex-col gap-1">
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={i === 0}
                    onClick={() => reorder(i, i - 1)}
                    className="cb-muted grid h-7 w-7 place-items-center rounded-lg hover:bg-[var(--cb-well)] disabled:opacity-30"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={i === resolved.length - 1}
                    onClick={() => reorder(i, i + 1)}
                    className="cb-muted grid h-7 w-7 place-items-center rounded-lg hover:bg-[var(--cb-well)] disabled:opacity-30"
                  >
                    <ArrowDown size={13} />
                  </button>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label={`Open ${entry.chart.title}`}
                    onClick={() => {
                      setOpen(false);
                      navigate(`/${entry.project}/gallery/${entry.chartId}`);
                    }}
                    className="cb-muted grid h-7 w-7 place-items-center rounded-lg hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
                  >
                    <ExternalLink size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.chart.title}`}
                    onClick={() => remove(entry.project, entry.chartId)}
                    className="cb-muted grid h-7 w-7 place-items-center rounded-lg hover:bg-[var(--cb-down-soft)] hover:text-[var(--cb-down)]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
