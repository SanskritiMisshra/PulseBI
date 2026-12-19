import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as Tooltip from "@radix-ui/react-tooltip";
import {
  AlertTriangle,
  Columns2,
  Download,
  Expand,
  FilterX,
  Grid2x2,
  LayoutGrid,
  List,
  Play,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import type { GalleryLayout, ProjectSlug } from "@/types";
import { getProject, getProjectCharts } from "@/data/projects";
import { PaperFrame } from "@/components/ui/PaperFrame";
import { getInteractiveChart } from "@/components/charts/interactiveRegistry";
import { InteractiveChartRenderer } from "@/components/charts/InteractiveChartRegistry";
import { Land, Segmented, Switch } from "@/components/ui/corbel-primitives";
import { ChartViewer } from "@/components/viewer/ChartViewer";
import { CompareView } from "@/components/viewer/CompareView";
import { SlideshowModal } from "@/components/viewer/SlideshowModal";
import { useFavouritesStore } from "@/store/favourites";
import { useProgressStore } from "@/store/progress";
import { useUiStore } from "@/store/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { assetUrl, cn, downloadBlob } from "@/lib/utils";
import { STRINGS } from "@/content/strings";

type SortMode = "story" | "title" | "favourites";

export function GalleryPage({ project }: { project: ProjectSlug }) {
  const { chartId } = useParams<{ chartId?: string }>();
  const navigate = useNavigate();
  const proj = getProject(project);
  const allCharts = getProjectCharts(project);

  useDocumentTitle(`${proj.short} Gallery`, `Interactive chart gallery for ${proj.name}`);

  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [section, setSection] = useState<string>("all");
  const [sort, setSort] = useState<SortMode>("story");
  const [favOnly, setFavOnly] = useState(false);
  const [liveOnly, setLiveOnly] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareSeed, setCompareSeed] = useState<string | undefined>(undefined);
  const [slideshowStartId, setSlideshowStartId] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  const layout = useUiStore((s) => s.galleryLayout);
  const setLayout = useUiStore((s) => s.setGalleryLayout);
  const density = useUiStore((s) => s.galleryDensity);
  const setDensity = useUiStore((s) => s.setGalleryDensity);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);
  const setDarkAdapt = useUiStore((s) => s.setDarkAdaptCharts);
  const setFavouritesBoardOpen = useUiStore((s) => s.setFavouritesBoardOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const favItems = useFavouritesStore((s) => s.items);
  const toggleFav = useFavouritesStore((s) => s.toggle);
  const viewedIds = useProgressStore((s) => s.viewedCharts[project] ?? []);

  const favSet = useMemo(
    () => new Set(favItems.filter((x) => x.project === project).map((x) => x.chartId)),
    [favItems, project],
  );

  // Tag counts and sections
  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of allCharts) {
      for (const t of c.tags) map.set(t, (map.get(t) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [allCharts]);

  const sections = useMemo(
    () => [...new Set(allCharts.map((c) => c.section))],
    [allCharts],
  );

  const liveCount = useMemo(
    () => allCharts.filter((c) => Boolean(getInteractiveChart(project, c.id))).length,
    [allCharts, project],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allCharts.filter((c) => {
      if (favOnly && !favSet.has(c.id)) return false;
      if (liveOnly && !getInteractiveChart(project, c.id)) return false;
      if (section !== "all" && c.section !== section) return false;
      if (selectedTags.length > 0 && !selectedTags.every((t) => c.tags.includes(t))) return false;
      if (
        q &&
        !`${c.id} ${c.title} ${c.caption} ${c.insight} ${c.tags.join(" ")}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sort === "favourites") {
      return [...list].sort((a, b) => Number(favSet.has(b.id)) - Number(favSet.has(a.id)));
    }
    return list;
  }, [allCharts, favOnly, favSet, liveOnly, project, query, section, selectedTags, sort]);

  const toggleTag = (tag: string) => {
    setSelectedTags((cur) =>
      cur.includes(tag) ? cur.filter((x) => x !== tag) : [...cur, tag],
    );
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedTags([]);
    setSection("all");
    setFavOnly(false);
    setLiveOnly(false);
  };

  const downloadAllZip = async () => {
    if (zipping) return;
    setZipping(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const c of allCharts) {
        const res = await fetch(assetUrl(c.file));
        const blob = await res.blob();
        zip.file(c.file.split("/").pop() ?? `${c.id}.png`, blob);
      }
      const out = await zip.generateAsync({ type: "blob" });
      downloadBlob(out, `pulsebi-${project}-charts.zip`);
      pushToast(`Downloaded ${allCharts.length} ${proj.short} charts (ZIP)`);
    } catch {
      pushToast("ZIP export failed");
    } finally {
      setZipping(false);
    }
  };

  const gridColsClass =
    layout === "list"
      ? "grid grid-cols-1 gap-4"
      : layout === "masonry"
        ? density === 1
          ? "columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4"
          : density === 2
            ? "columns-1 gap-4 sm:columns-2 lg:columns-3"
            : "columns-1 gap-5 md:columns-2"
        : density === 1
          ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : density === 2
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            : "grid grid-cols-1 gap-5 md:grid-cols-2";

  return (
    <div className="grid gap-5">
      {/* Gallery Filter Toolbar */}
      <div className="cb-pane p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <label className="relative min-w-[180px] flex-1 sm:max-w-[260px]">
            <span className="sr-only">Filter charts</span>
            <Search
              size={15}
              className="cb-faint pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, insight, tag…"
              className="cb-input h-9 rounded-full pl-9 text-xs"
            />
          </label>

          {/* Section filter */}
          <select
            aria-label="Filter by write-up section"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="cb-input h-9 w-auto rounded-full py-0 text-xs font-semibold"
          >
            <option value="all">All sections ({allCharts.length})</option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            aria-label="Sort charts"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="cb-input h-9 w-auto rounded-full py-0 text-xs font-semibold"
          >
            <option value="story">Story order</option>
            <option value="title">Title A–Z</option>
            <option value="favourites">Favourites first</option>
          </select>

          {/* Layout toggle */}
          <Segmented<GalleryLayout>
            small
            label="Gallery layout"
            value={layout}
            onChange={setLayout}
            items={[
              { id: "grid", label: "Grid" },
              { id: "masonry", label: "Masonry" },
              { id: "list", label: "List" },
            ]}
          />

          {/* Density slider */}
          {layout !== "list" && (
            <label className="hidden items-center gap-2 text-xs font-semibold xl:flex">
              <span className="cb-faint">Size</span>
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={density}
                onChange={(e) => setDensity(Number(e.target.value))}
                className="w-16 accent-[var(--accent)]"
              />
            </label>
          )}

          {/* Action buttons */}
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            {liveCount > 0 && (
              <button
                type="button"
                aria-pressed={liveOnly}
                onClick={() => setLiveOnly((v) => !v)}
                className={cn(
                  "cb-btn cb-btn-sm",
                  liveOnly && "border-[var(--cb-up)] bg-[var(--cb-up-soft)] text-[var(--cb-up)]",
                )}
              >
                <span className="h-2 w-2 rounded-full bg-[var(--cb-up)]" aria-hidden="true" />
                Live ({liveCount})
              </button>
            )}

            <button
              type="button"
              aria-pressed={favOnly}
              onClick={() => setFavOnly((v) => !v)}
              className={cn("cb-btn cb-btn-sm", favOnly && "border-[var(--accent)] text-[var(--accent)]")}
            >
              <Star size={14} fill={favOnly ? "currentColor" : "none"} />
              Starred ({favSet.size})
            </button>

            <button
              type="button"
              onClick={() => setFavouritesBoardOpen(true)}
              className="cb-btn cb-btn-sm hidden sm:inline-flex"
            >
              My board
            </button>

            <button
              type="button"
              aria-pressed={compareOpen}
              onClick={() => {
                setCompareSeed(undefined);
                setCompareOpen((v) => !v);
              }}
              className={cn("cb-btn cb-btn-sm", compareOpen && "border-[var(--accent)] text-[var(--accent)]")}
            >
              <Columns2 size={14} />
              Compare
            </button>

            <button
              type="button"
              onClick={() => setSlideshowStartId(filtered[0]?.id ?? allCharts[0]?.id ?? null)}
              className="cb-btn cb-btn-sm"
            >
              <Play size={13} />
              Slideshow
            </button>

            <button
              type="button"
              disabled={zipping}
              onClick={downloadAllZip}
              className="cb-btn cb-btn-ink cb-btn-sm"
            >
              <Download size={14} />
              {zipping ? "Zipping…" : "All (ZIP)"}
            </button>
          </div>
        </div>

        {/* Tag Filter Chips + Dark-adapt toggle + Live count */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {tagCounts.map(([tag, count]) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors",
                    active
                      ? "bg-[var(--accent)] text-[#0b0f17]"
                      : "cb-well cb-muted hover:text-[var(--cb-text)]",
                  )}
                >
                  <span>{tag}</span>
                  <span className="opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-2">
              <span className="cb-faint">Dark-adapt (exp.)</span>
              <Switch
                checked={darkAdapt}
                onChange={setDarkAdapt}
                label="Dark-adapt charts experimental"
              />
            </label>
            <span className="cb-faint font-semibold" role="status" aria-live="polite">
              {filtered.length} of {allCharts.length} charts · {viewedIds.length} viewed
            </span>
          </div>
        </div>

        {darkAdapt && (
          <p className="mt-2 rounded-xl bg-[var(--cb-warn-soft)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--cb-warn)]">
            {STRINGS.darkAdaptNote}
          </p>
        )}
      </div>

      {/* Inline Compare Mode */}
      {compareOpen && (
        <CompareView
          project={project}
          charts={allCharts}
          initialLeftId={compareSeed}
          onClose={() => setCompareOpen(false)}
        />
      )}

      {/* Gallery Grid / Masonry / List */}
      {filtered.length === 0 ? (
        <div className="cb-pane flex flex-col items-center justify-center gap-2.5 py-16 text-center">
          <FilterX size={28} className="cb-faint" aria-hidden="true" />
          <p className="font-display text-lg font-bold">No charts match those filters</p>
          <p className="cb-muted text-sm">Try removing a tag chip or clearing your search query.</p>
          <button type="button" onClick={clearFilters} className="cb-btn cb-btn-ink mt-1">
            Clear filters
          </button>
        </div>
      ) : (
        <div className={gridColsClass}>
          {filtered.map((chart, idx) => {
            const starred = favSet.has(chart.id);
            const viewed = viewedIds.includes(chart.id);
            const isList = layout === "list";
            const interactiveEntry = getInteractiveChart(project, chart.id);

            return (
              <Land
                key={chart.id}
                i={Math.min(idx, 6)}
                as="article"
                className={cn(
                  "cb-pane group flex flex-col overflow-hidden p-3.5 transition-transform duration-200 hover:-translate-y-0.5",
                  layout === "masonry" && "mb-4 break-inside-avoid",
                  isList && "sm:flex-row sm:items-center sm:gap-5",
                )}
              >
                {/* Interactive Live Chart OR Clickable Paper Frame */}
                <div
                  className={cn(
                    "relative cursor-pointer",
                    isList ? "sm:w-[340px] sm:flex-none" : "w-full",
                  )}
                  onClick={() => navigate(`/${project}/gallery/${chart.id}`)}
                >
                  {interactiveEntry ? (
                    <InteractiveChartRenderer
                      project={project}
                      chartId={chart.id}
                      mode="card"
                    />
                  ) : (
                    <PaperFrame file={chart.file} alt={chart.alt} />
                  )}

                  {/* Number badge + Viewed dot */}
                  <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    <span className="rounded-lg bg-[#0b0f17]/85 px-2 py-0.5 font-mono text-[11px] font-bold text-white shadow">
                      {chart.id}
                    </span>
                    {viewed && (
                      <span
                        className="h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-white"
                        title="Viewed"
                      />
                    )}
                  </div>

                  {/* Quick hover actions */}
                  <div className="absolute right-2.5 top-2.5 flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <button
                      type="button"
                      aria-label={starred ? `Unstar ${chart.title}` : `Star ${chart.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const added = toggleFav(project, chart.id);
                        pushToast(added ? `Starred #${chart.id}` : `Removed #${chart.id}`);
                      }}
                      className={cn(
                        "grid h-8 w-8 place-items-center rounded-full bg-[#0b0f17]/85 text-white shadow backdrop-blur-sm hover:bg-[#0b0f17]",
                        starred && "text-[var(--accent)]",
                      )}
                    >
                      <Star size={14} fill={starred ? "currentColor" : "none"} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Open ${chart.title} in lightbox`}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/${project}/gallery/${chart.id}`);
                      }}
                      className="grid h-8 w-8 place-items-center rounded-full bg-[#0b0f17]/85 text-white shadow backdrop-blur-sm hover:bg-[#0b0f17]"
                    >
                      <Expand size={14} />
                    </button>
                    <a
                      href={assetUrl(chart.file)}
                      download={chart.file.split("/").pop()}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Download ${chart.title} PNG`}
                      className="grid h-8 w-8 place-items-center rounded-full bg-[#0b0f17]/85 text-white shadow backdrop-blur-sm hover:bg-[#0b0f17]"
                    >
                      <Download size={14} />
                    </a>
                  </div>
                </div>

                {/* Card Body */}
                <div className={cn("flex min-w-0 flex-1 flex-col gap-2", !isList && "mt-3")}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {interactiveEntry ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-0.5 text-[10.5px] font-bold text-[var(--cb-up)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                        Live · {interactiveEntry.kindLabel}
                      </span>
                    ) : chart.interactiveInNotebook ? (
                      <Tooltip.Provider delayDuration={150}>
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>
                            <span className="inline-flex cursor-help items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--accent)]">
                              <Sparkles size={10} />
                              Interactive in notebook
                            </span>
                          </Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content
                              side="top"
                              sideOffset={5}
                              className="cb-float z-[120] max-w-[240px] rounded-xl px-3 py-2 text-xs text-[var(--cb-text)]"
                            >
                              This was an interactive Plotly chart; the dashboard shows the exported image.
                            </Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      </Tooltip.Provider>
                    ) : (
                      <span className="cb-well cb-faint rounded-full px-2 py-0.5 text-[10.5px] font-semibold">
                        Static
                      </span>
                    )}

                    {chart.caveat && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/${project}/review${
                              chart.caveat?.reviewItemId ? `?item=${chart.caveat.reviewItemId}` : ""
                            }`,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--cb-warn)] hover:underline"
                      >
                        <AlertTriangle size={10} />
                        Caveat
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/${project}/gallery/${chart.id}`)}
                    className="font-display text-left text-[15px] font-bold leading-snug hover:text-[var(--accent)]"
                  >
                    {chart.title}
                  </button>

                  <p className="cb-muted line-clamp-2 text-xs leading-relaxed">{chart.insight}</p>

                  {isList && <p className="cb-faint text-xs">{chart.caption}</p>}

                  <div className="mt-auto flex flex-wrap items-center gap-1 pt-1">
                    {chart.tags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleTag(t)}
                        className="cb-well cb-faint rounded-full px-2 py-0.5 text-[10.5px] font-medium hover:text-[var(--cb-text)]"
                      >
                        #{t}
                      </button>
                    ))}
                  </div>
                </div>
              </Land>
            );
          })}
        </div>
      )}

      {/* Unused icon import safeguard not needed — Grid2x2/LayoutGrid/List available for future */}
      <span className="sr-only" aria-hidden="true">
        <Grid2x2 />
        <LayoutGrid />
        <List />
      </span>

      {/* Full-viewport Lightbox */}
      <ChartViewer
        project={project}
        charts={filtered.some((c) => c.id === chartId) ? filtered : allCharts}
        activeChartId={chartId ?? null}
        onClose={() => navigate(`/${project}/gallery`)}
        onSelectChart={(id) => navigate(`/${project}/gallery/${id}`)}
        onStartCompare={(id) => {
          navigate(`/${project}/gallery`);
          setCompareSeed(id);
          setCompareOpen(true);
        }}
        onStartSlideshow={(id) => {
          navigate(`/${project}/gallery`);
          setSlideshowStartId(id);
        }}
      />

      {/* Fullscreen Slideshow */}
      <SlideshowModal
        charts={filtered.length ? filtered : allCharts}
        startChartId={slideshowStartId}
        onClose={() => setSlideshowStartId(null)}
      />
    </div>
  );
}
