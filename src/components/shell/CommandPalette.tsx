import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import Fuse from "fuse.js";
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Download,
  FileText,
  Image as ImageIcon,
  Keyboard,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import {
  CHARTS_BY_PROJECT,
  PROJECTS,
  PROJECTS_LIST,
  REVIEWS_BY_PROJECT,
} from "@/data/projects";
import { MARKDOWN_BY_PROJECT } from "@/data/markdown";
import { GLOSSARY } from "@/content/glossary";
import { useUiStore } from "@/store/ui";
import { useThemeTransition } from "@/hooks/useThemeTransition";
import type { ProjectSlug } from "@/types";
import { assetUrl } from "@/lib/utils";
import assetsManifest from "@/generated/assets.json";

interface SearchDoc {
  id: string;
  kind: "chart" | "heading" | "review" | "glossary";
  project?: ProjectSlug;
  title: string;
  subtitle: string;
  body: string;
  route: string;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function buildSearchDocs(): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const proj of PROJECTS_LIST) {
    // Charts
    for (const c of CHARTS_BY_PROJECT[proj.slug]) {
      docs.push({
        id: `chart-${proj.slug}-${c.id}`,
        kind: "chart",
        project: proj.slug,
        title: `#${c.id} ${c.title}`,
        subtitle: c.insight,
        body: `${c.caption} ${c.tags.join(" ")} ${c.section}`,
        route: `/${proj.slug}/gallery/${c.id}`,
      });
    }

    // Write-up headings + surrounding paragraph excerpt
    const md = MARKDOWN_BY_PROJECT[proj.slug];
    const lines = md.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? "";
      const m = /^(#{2,3})\s+(.+)$/.exec(line);
      if (m && m[2]) {
        const heading = m[2].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
        const nextParagraph = lines
          .slice(i + 1, i + 5)
          .filter((l) => l.trim() && !l.startsWith("#") && !l.startsWith("```"))
          .join(" ")
          .slice(0, 180);
        const anchor = slugifyHeading(heading);
        docs.push({
          id: `hd-${proj.slug}-${i}`,
          kind: "heading",
          project: proj.slug,
          title: heading,
          subtitle: nextParagraph || `${proj.short} write-up section`,
          body: nextParagraph,
          route: `/${proj.slug}/writeup?section=${encodeURIComponent(anchor)}`,
        });
      }
    }

    // Review items
    for (const r of REVIEWS_BY_PROJECT[proj.slug]) {
      docs.push({
        id: `rev-${proj.slug}-${r.id}`,
        kind: "review",
        project: proj.slug,
        title: `Review #${r.number}: ${r.issue}`,
        subtitle: `${r.severity} · ${r.where}`,
        body: `${r.impact} ${r.fix}`,
        route: `/${proj.slug}/review?item=${encodeURIComponent(r.id)}`,
      });
    }
  }

  // Glossary
  for (const [key, entry] of Object.entries(GLOSSARY)) {
    docs.push({
      id: `gloss-${key}`,
      kind: "glossary",
      title: entry.term,
      subtitle: entry.definition,
      body: entry.aliases?.join(" ") ?? "",
      route: `/about?term=${encodeURIComponent(key)}`,
    });
  }

  return docs;
}

const filesMap = assetsManifest.files as Record<string, { path: string; size: string }>;

export function CommandPalette() {
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const pushToast = useUiStore((s) => s.pushToast);
  const { theme, toggleTheme } = useThemeTransition();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const docs = useMemo(() => buildSearchDocs(), []);
  const fuse = useMemo(
    () =>
      new Fuse(docs, {
        keys: [
          { name: "title", weight: 0.55 },
          { name: "subtitle", weight: 0.3 },
          { name: "body", weight: 0.15 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [docs],
  );

  const searchResults = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return fuse.search(q, { limit: 24 }).map((r) => r.item);
  }, [fuse, query]);

  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchDoc[]> = {
      sales: [],
      traffic: [],
      customer: [],
      glossary: [],
    };
    for (const item of searchResults) {
      const bucket = item.project ?? "glossary";
      groups[bucket]?.push(item);
    }
    return groups;
  }, [searchResults]);

  const go = (route: string) => {
    setOpen(false);
    setQuery("");
    navigate(route);
  };

  const downloadReport = (slug: ProjectSlug) => {
    const proj = PROJECTS[slug];
    setOpen(false);
    if (!filesMap[proj.report.file]) {
      navigate(`/${slug}/report`);
      pushToast(`Add ${proj.report.file} to enable direct PDF download`);
      return;
    }
    const a = document.createElement("a");
    a.href = assetUrl(proj.report.file);
    a.download = proj.report.file.split("/").pop() ?? "report.pdf";
    a.click();
    pushToast(`Downloading ${proj.short} report PDF`);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setQuery("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[95] bg-black/55 backdrop-blur-sm" />
        <Dialog.Content
          aria-label="Global search and command palette"
          className="cb-float fixed left-1/2 top-[12%] z-[100] w-[min(660px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[24px] text-[var(--cb-text)] focus:outline-none"
        >
          <Dialog.Title className="sr-only">Search and command palette</Dialog.Title>
          <Dialog.Description className="sr-only">
            Jump to projects, charts, write-up sections, review items, glossary terms, or actions.
          </Dialog.Description>

          <Command shouldFilter={false} className="flex flex-col">
            <div className="flex items-center gap-2.5 border-b border-[var(--cb-line)] px-4 py-3">
              <Search size={18} className="cb-faint flex-none" aria-hidden="true" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Search charts, write-ups, review defects, glossary, or jump to a tab…"
                className="w-full bg-transparent text-sm text-[var(--cb-text)] placeholder:text-[var(--cb-faint)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="cb-muted rounded-full p-1 hover:bg-[var(--cb-well)]"
                >
                  <X size={14} />
                </button>
              )}
              <kbd className="hidden rounded-md border border-[var(--cb-line-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--cb-faint)] sm:inline">
                ESC
              </kbd>
            </div>

            <Command.List className="cb-scroll max-h-[62vh] overflow-y-auto p-2.5">
              {!query.trim() ? (
                <>
                  <Command.Group
                    heading="Jump to Project"
                    className="mb-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--cb-faint)]"
                  >
                    {PROJECTS_LIST.map((p) => (
                      <Command.Item
                        key={p.slug}
                        onSelect={() => go(`/${p.slug}/dashboard`)}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ background: p.accent }}
                        />
                        <span className="font-medium">{p.name} — Dashboard</span>
                        <span className="cb-faint ml-auto text-xs">
                          {p.chartCount > 0 ? `${p.chartCount} visuals` : "Audit"}
                        </span>
                      </Command.Item>
                    ))}
                    <Command.Item
                      onSelect={() => go("/compare")}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                    >
                      <Compass size={15} className="cb-muted" />
                      <span>Compare — Side-by-side 3 projects</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => go("/settings")}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                    >
                      <Settings size={15} className="cb-muted" />
                      <span>Settings — Profile, Palettes &amp; Theme</span>
                    </Command.Item>
                  </Command.Group>

                  <Command.Group
                    heading="Quick Actions"
                    className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--cb-faint)]"
                  >
                    {PROJECTS_LIST.map((p) => (
                      <Command.Item
                        key={`dl-${p.slug}`}
                        onSelect={() => downloadReport(p.slug)}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                      >
                        <Download size={15} style={{ color: p.accent }} />
                        <span>Download report — {p.short}</span>
                      </Command.Item>
                    ))}
                    <Command.Item
                      onSelect={() => {
                        setOpen(false);
                        toggleTheme();
                      }}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                    >
                      {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                      <span>Switch to {theme === "dark" ? "Light" : "Dark"} theme</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() => {
                        setOpen(false);
                        setShortcutsOpen(true);
                      }}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                    >
                      <Keyboard size={15} />
                      <span>Open keyboard shortcuts</span>
                    </Command.Item>
                  </Command.Group>
                </>
              ) : searchResults.length === 0 ? (
                <div className="cb-muted py-10 text-center text-sm">
                  No matches found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                (["sales", "traffic", "customer", "glossary"] as const).map((bucket) => {
                  const list = groupedResults[bucket] ?? [];
                  if (!list.length) return null;
                  const proj = bucket !== "glossary" ? PROJECTS[bucket] : null;
                  return (
                    <Command.Group
                      key={bucket}
                      heading={proj ? proj.name : "Glossary"}
                      className="mb-2 [&_[cmdk-group-heading]]:flex [&_[cmdk-group-heading]]:items-center [&_[cmdk-group-heading]]:gap-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--cb-faint)]"
                    >
                      {list.map((doc) => (
                        <Command.Item
                          key={doc.id}
                          value={doc.id}
                          onSelect={() => go(doc.route)}
                          className="flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2 text-sm aria-selected:bg-[var(--cb-well)]"
                        >
                          <span className="mt-0.5 flex-none" style={{ color: proj?.accent ?? "var(--accent)" }}>
                            {doc.kind === "chart" ? (
                              <ImageIcon size={15} />
                            ) : doc.kind === "heading" ? (
                              <FileText size={15} />
                            ) : doc.kind === "review" ? (
                              <AlertTriangle size={15} />
                            ) : (
                              <BookOpen size={15} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">{doc.title}</p>
                            <p className="cb-muted truncate text-xs">{doc.subtitle}</p>
                          </div>
                          {proj && (
                            <span
                              className="flex-none rounded-full px-2 py-0.5 text-[10px] font-bold"
                              style={{
                                background: `${proj.accent}22`,
                                color: proj.accent,
                              }}
                            >
                              {proj.short}
                            </span>
                          )}
                        </Command.Item>
                      ))}
                    </Command.Group>
                  );
                })
              )}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
