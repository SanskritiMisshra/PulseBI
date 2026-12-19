import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Expand,
  ListTree,
  Printer,
  WrapText,
} from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject, getProjectCharts } from "@/data/projects";
import { getProjectMarkdown } from "@/data/markdown";
import { ChartViewer } from "@/components/viewer/ChartViewer";
import { useUiStore } from "@/store/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { assetUrl, cn, copyToClipboard } from "@/lib/utils";

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return extractText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const pushToast = useUiStore((s) => s.pushToast);
  const raw = extractText(children).replace(/\n$/, "");
  const lines = raw.split("\n");
  const isLong = lines.length > 25;
  const [collapsed, setCollapsed] = useState(isLong);
  const [wrapped, setWrapped] = useState(false);
  const [copied, setCopied] = useState(false);

  const langMatch = /language-([\w-]+)/.exec(className ?? "");
  const lang = langMatch?.[1] ?? "text";

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-[var(--cb-line-2)] bg-[#0c1220]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-300">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
          {lang} · {lines.length} {lines.length === 1 ? "line" : "lines"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWrapped((w) => !w)}
            aria-pressed={wrapped}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold hover:bg-white/10"
          >
            <WrapText size={12} />
            {wrapped ? "Unwrap" : "Wrap"}
          </button>
          {isLong && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold hover:bg-white/10"
            >
              {collapsed ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
              {collapsed ? "Expand" : "Collapse"}
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              await copyToClipboard(raw);
              setCopied(true);
              pushToast("Code block copied");
              window.setTimeout(() => setCopied(false), 1400);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
      <div
        className={cn(
          "cb-scroll relative overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-slate-200",
          collapsed && "max-h-[340px] overflow-hidden",
        )}
      >
        <pre className={cn("m-0", wrapped && "whitespace-pre-wrap break-words")}>
          <code className={className}>{children}</code>
        </pre>
        {collapsed && (
          <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[#0c1220] via-[#0c1220]/90 to-transparent pb-3 pt-10">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="cb-btn cb-btn-sm border-white/20 bg-white/10 text-white"
            >
              Show all {lines.length} lines
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function renderStatusCell(children: ReactNode): ReactNode {
  const txt = extractText(children).trim();
  if (txt.startsWith("✅")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--cb-up)]">
        {children}
      </span>
    );
  }
  if (txt.startsWith("❌")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-down-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--cb-down)]">
        {children}
      </span>
    );
  }
  if (txt.startsWith("⚠️") || txt.startsWith("⚠")) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--cb-warn)]">
        {children}
      </span>
    );
  }
  return children;
}

export function WriteupPage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const charts = getProjectCharts(project);
  const markdown = getProjectMarkdown(project);
  const [searchParams] = useSearchParams();
  const articleRef = useRef<HTMLDivElement>(null);

  useDocumentTitle(`${proj.short} Write-up`, `Full technical write-up for ${proj.name}`);

  const [activeId, setActiveId] = useState<string>("");
  const [readPct, setReadPct] = useState(0);
  const [lightboxChartId, setLightboxChartId] = useState<string | null>(null);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);

  // Extract TOC headings & reading time
  const { headings, readMinutes } = useMemo(() => {
    const hs: TocHeading[] = [];
    const lines = markdown.split(/\r?\n/);
    let inFence = false;
    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      const m = /^(#{2,3})\s+(.+)$/.exec(line);
      if (m && m[1] && m[2]) {
        const text = m[2].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
        hs.push({ id: slugify(text), text, level: m[1].length as 2 | 3 });
      }
    }
    const words = markdown.split(/\s+/).filter(Boolean).length;
    return { headings: hs, readMinutes: Math.max(1, Math.round(words / 210)) };
  }, [markdown]);

  // Scroll to ?section= deep-link
  useEffect(() => {
    const sec = searchParams.get("section");
    if (!sec) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(sec);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(t);
  }, [searchParams, project]);

  // Reading progress bar + TOC scroll-spy
  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.7);
      const passed = Math.max(0, -rect.top + 120);
      setReadPct(Math.min(100, Math.round((passed / total) * 100)));

      let current = headings[0]?.id ?? "";
      for (const h of headings) {
        const node = document.getElementById(h.id);
        if (node && node.getBoundingClientRect().top <= 140) {
          current = h.id;
        }
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
    }
  };

  return (
    <div className="grid gap-5">
      {/* Reading progress bar */}
      <div className="no-print fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-150"
          style={{ width: `${readPct}%` }}
        />
      </div>

      {/* Meta strip */}
      <div className="cb-pane no-print flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Clock size={14} className="text-[var(--accent)]" />
            ~{readMinutes} min read
          </span>
          <span className="cb-faint font-mono">{proj.markdownFile}</span>
          <span className="cb-faint">{readPct}% read</span>
        </div>
        <button type="button" onClick={() => window.print()} className="cb-btn cb-btn-sm">
          <Printer size={14} />
          Print this page
        </button>
      </div>

      {/* Layout: Sticky TOC + Rendered Markdown */}
      <div className="grid items-start gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sticky TOC */}
        <aside className="cb-pane no-print hidden max-h-[calc(100vh-110px)] overflow-y-auto p-4 xl:sticky xl:top-[84px] xl:block">
          <div className="mb-3 flex items-center gap-2">
            <ListTree size={15} className="text-[var(--accent)]" />
            <h2 className="font-display text-xs font-bold uppercase tracking-wider">
              On this page
            </h2>
          </div>
          <nav aria-label="Write-up table of contents">
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {headings.map((h) => {
                const active = activeId === h.id;
                return (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(h.id)}
                      className={cn(
                        "block w-full rounded-xl px-2.5 py-1.5 text-left text-xs leading-snug transition-colors",
                        h.level === 3 && "pl-5 text-[11.5px]",
                        active
                          ? "bg-[var(--accent-soft)] font-bold text-[var(--accent)]"
                          : "cb-muted hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]",
                      )}
                    >
                      {h.text}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Markdown Article */}
        <article ref={articleRef} className="cb-pane prose-analytics min-w-0 p-5 sm:p-8">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[
              rehypeSlug,
              [rehypeAutolinkHeadings, { behavior: "wrap" }],
              rehypeHighlight,
            ]}
            components={{
              // HashRouter-safe internal anchor links
              a: ({ href, children, ...props }) => {
                if (href?.startsWith("#")) {
                  const targetId = href.slice(1);
                  return (
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(targetId);
                      }}
                      {...props}
                    >
                      {children}
                    </a>
                  );
                }
                return (
                  <a href={href} target="_blank" rel="noreferrer" {...props}>
                    {children}
                  </a>
                );
              },
              // Rewrite relative images/... to BASE_URL + open in shared lightbox
              img: ({ src, alt }) => {
                const rel = (src ?? "").replace(/^\.?\//, "");
                const matchedChart = charts.find((c) => c.file === rel);
                const resolvedSrc = rel.startsWith("http") ? rel : assetUrl(rel);
                return (
                  <figure className="my-5">
                    <div
                      role={matchedChart ? "button" : undefined}
                      tabIndex={matchedChart ? 0 : undefined}
                      onClick={() => matchedChart && setLightboxChartId(matchedChart.id)}
                      onKeyDown={(e) => {
                        if (matchedChart && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          setLightboxChartId(matchedChart.id);
                        }
                      }}
                      className={cn(
                        "paper-frame group relative",
                        darkAdapt && "dark-adapt",
                        matchedChart && "cursor-pointer",
                      )}
                    >
                      <img
                        src={resolvedSrc}
                        alt={alt ?? ""}
                        loading="lazy"
                        className="mx-auto max-h-[520px] w-auto max-w-full rounded-lg object-contain"
                      />
                      {matchedChart && (
                        <span className="no-print absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#0b0f17]/85 px-2.5 py-1 text-[11px] font-semibold text-white opacity-90 shadow group-hover:bg-[var(--accent)] group-hover:text-[#0b0f17]">
                          <Expand size={12} />
                          Inspect #{matchedChart.id}
                        </span>
                      )}
                    </div>
                    {alt && (
                      <figcaption className="cb-faint mt-2 text-center text-xs">{alt}</figcaption>
                    )}
                  </figure>
                );
              },
              // Horizontally scrollable GFM tables with sticky headers
              table: ({ children }) => (
                <div className="cb-scroll my-5 overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
                  <table className="w-full border-collapse text-left text-xs">{children}</table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="sticky top-0 bg-[var(--cb-surface)] text-[11px] uppercase tracking-wider text-[var(--cb-faint)]">
                  {children}
                </thead>
              ),
              th: ({ children }) => (
                <th className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border-b border-[var(--cb-line)] px-3.5 py-2.5 align-top">
                  {renderStatusCell(children)}
                </td>
              ),
              // Code blocks
              pre: ({ children }) => {
                const codeChild = Array.isArray(children) ? children[0] : children;
                if (codeChild && typeof codeChild === "object" && "props" in codeChild) {
                  const props = (codeChild as { props: { className?: string; children?: ReactNode } }).props;
                  return <CodeBlock className={props.className}>{props.children}</CodeBlock>;
                }
                return <pre>{children}</pre>;
              },
            }}
          >
            {markdown}
          </ReactMarkdown>
        </article>
      </div>

      {/* Shared Lightbox for write-up images */}
      {charts.length > 0 && (
        <ChartViewer
          project={project}
          charts={charts}
          activeChartId={lightboxChartId}
          onClose={() => setLightboxChartId(null)}
          onSelectChart={(id) => setLightboxChartId(id)}
        />
      )}
    </div>
  );
}
