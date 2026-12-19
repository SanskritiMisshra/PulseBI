import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Info,
  Printer,
  Search,
} from "lucide-react";
import type { ProjectSlug, ReviewSeverity } from "@/types";
import { getProject, getProjectReview } from "@/data/projects";
import { TRAFFIC_REPORTED_VS_REPRODUCED } from "@/data/numbers";
import { Land, Segmented } from "@/components/ui/corbel-primitives";
import { STRINGS } from "@/content/strings";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUiStore } from "@/store/ui";
import { cn, copyToClipboard } from "@/lib/utils";

type SevFilter = "all" | ReviewSeverity;

function SeverityPill({ severity }: { severity: ReviewSeverity }) {
  if (severity === "High") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-down-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--cb-down)]">
        <AlertCircle size={11} />
        High
      </span>
    );
  }
  if (severity === "Medium") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--cb-warn)]">
        <AlertTriangle size={11} />
        Medium
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-sea-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--cb-sea)]">
      <Info size={11} />
      Low
    </span>
  );
}

export function ReviewPage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const items = getProjectReview(project);
  const [params] = useSearchParams();
  const pushToast = useUiStore((s) => s.pushToast);

  useDocumentTitle(`${proj.short} Review & Limitations`, `Audited limitations and code review for ${proj.name}`);

  const linkedItemId = params.get("item");
  const [sev, setSev] = useState<SevFilter>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(linkedItemId ? [linkedItemId] : [items[0]?.id ?? ""]),
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (linkedItemId) {
      setExpanded((prev) => new Set([...prev, linkedItemId]));
      const t = window.setTimeout(() => {
        document.getElementById(`review-${linkedItemId}`)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [linkedItemId]);

  const counts = useMemo(
    () => ({
      all: items.length,
      High: items.filter((i) => i.severity === "High").length,
      Medium: items.filter((i) => i.severity === "Medium").length,
      Low: items.filter((i) => i.severity === "Low").length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (sev !== "all" && item.severity !== sev) return false;
      if (
        q &&
        !`${item.number} ${item.issue} ${item.where} ${item.impact} ${item.fix}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, query, sev]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="grid gap-5">
      {/* Summary Header Card */}
      <Land i={0} className="cb-pane p-5 sm:p-6" label="Audit summary">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-lg font-bold">
              Limitations, Caveats &amp; Code Review ({items.length} items)
            </h2>
            <p className="cb-muted mt-1 text-xs leading-relaxed">{STRINGS.review.intro}</p>
          </div>
          <button type="button" onClick={() => window.print()} className="cb-btn cb-btn-sm no-print">
            <Printer size={14} />
            Print review
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 sm:max-w-md">
          <div className="rounded-2xl bg-[var(--cb-down-soft)] px-4 py-3 text-[var(--cb-down)]">
            <p className="font-display text-2xl font-bold">{counts.High}</p>
            <p className="text-xs font-semibold">High severity</p>
          </div>
          <div className="rounded-2xl bg-[var(--cb-warn-soft)] px-4 py-3 text-[var(--cb-warn)]">
            <p className="font-display text-2xl font-bold">{counts.Medium}</p>
            <p className="text-xs font-semibold">Medium</p>
          </div>
          <div className="rounded-2xl bg-[var(--cb-sea-soft)] px-4 py-3 text-[var(--cb-sea)]">
            <p className="font-display text-2xl font-bold">{counts.Low}</p>
            <p className="text-xs font-semibold">Low</p>
          </div>
        </div>
      </Land>

      {/* Traffic-specific Reported vs Reproduced Panel (§9.6 & §10.2) */}
      {project === "traffic" && (
        <Land i={1} className="cb-pane p-5" label="Reported vs reproduced metrics">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold">Reported vs Reproduced Summary</h3>
              <p className="cb-faint text-xs">
                Comparison of the written rationale table, executed benchmark loop, and final seeded pipeline.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--cb-warn)]">
              <AlertTriangle size={12} />
              Non-reproducing summary
            </span>
          </div>
          <div className="cb-scroll overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="cb-faint border-b border-[var(--cb-line)] bg-[var(--cb-surface)]">
                  <th className="px-3.5 py-2.5 font-semibold">Model</th>
                  <th className="px-3.5 py-2.5 font-semibold">Written Summary</th>
                  <th className="px-3.5 py-2.5 font-semibold">Executed Benchmark</th>
                  <th className="px-3.5 py-2.5 font-semibold">Seeded Pipeline</th>
                </tr>
              </thead>
              <tbody>
                {TRAFFIC_REPORTED_VS_REPRODUCED.map((r) => (
                  <tr key={r.model} className="border-b border-[var(--cb-line)] last:border-b-0">
                    <td className="px-3.5 py-2.5 font-bold">{r.model}</td>
                    <td className="px-3.5 py-2.5 font-mono">
                      R² {r.writtenSummary.r2} · MAPE {r.writtenSummary.mape}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono">
                      R² {r.executedBenchmark.r2} · MAPE {r.executedBenchmark.mape}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono">
                      {r.seededPipeline.r2 === "—"
                        ? "—"
                        : `R² ${r.seededPipeline.r2} · MAPE ${r.seededPipeline.mape}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Land>
      )}

      {/* Filter Bar */}
      <div className="cb-pane no-print flex flex-wrap items-center justify-between gap-3 p-3.5">
        <Segmented<SevFilter>
          small
          label="Filter by severity"
          value={sev}
          onChange={setSev}
          counts={counts}
          items={[
            { id: "all", label: "All" },
            { id: "High", label: "High" },
            { id: "Medium", label: "Medium" },
            { id: "Low", label: "Low" },
          ]}
        />

        <label className="relative min-w-[200px] flex-1 sm:max-w-[300px]">
          <span className="sr-only">Search review findings</span>
          <Search
            size={15}
            className="cb-faint pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter issue, location, or fix…"
            className="cb-input h-9 rounded-full pl-9 text-xs"
          />
        </label>
      </div>

      {/* Expandable Review Items */}
      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="cb-pane py-12 text-center text-sm text-[var(--cb-muted)]">
            No review items match those filters.
          </div>
        ) : (
          filtered.map((item) => {
            const open = expanded.has(item.id);
            const highlighted = linkedItemId === item.id;
            return (
              <article
                key={item.id}
                id={`review-${item.id}`}
                className={cn(
                  "cb-pane overflow-hidden transition-colors",
                  highlighted && "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]",
                )}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggleExpand(item.id)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-[var(--cb-well)]/60"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-xl bg-[var(--cb-well)] font-mono text-xs font-bold">
                      #{item.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold leading-snug">{item.issue}</p>
                      <p className="cb-faint mt-1 font-mono text-[11.5px]">{item.where}</p>
                    </div>
                  </div>
                  <div className="flex flex-none items-center gap-2">
                    <SeverityPill severity={item.severity} />
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {open && (
                  <div className="grid gap-3 border-t border-[var(--cb-line)] bg-[var(--cb-well)]/50 p-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-[var(--cb-surface)]/80 p-3.5">
                      <p className="cb-faint text-[11px] font-bold uppercase tracking-wider">
                        Impact / Consequence
                      </p>
                      <p className="cb-muted mt-1 text-xs leading-relaxed">{item.impact}</p>
                    </div>
                    <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                          Suggested Fix
                        </p>
                        <button
                          type="button"
                          onClick={async () => {
                            await copyToClipboard(item.fix);
                            setCopiedId(item.id);
                            pushToast(`Copied fix for #${item.number}`);
                            window.setTimeout(() => setCopiedId(null), 1400);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--cb-surface)] px-2 py-1 text-[11px] font-semibold hover:bg-[var(--cb-glass-3)]"
                        >
                          {copiedId === item.id ? <Check size={11} /> : <Copy size={11} />}
                          {copiedId === item.id ? "Copied" : "Copy fix"}
                        </button>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">{item.fix}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
