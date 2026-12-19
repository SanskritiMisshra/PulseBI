import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ShieldAlert, X } from "lucide-react";
import type { ProjectSlug, ProjectTab } from "@/types";
import { getProject } from "@/data/projects";
import { PillTabs, RiseTitle, type PillItem } from "@/components/ui/corbel-primitives";
import { CALM } from "@/lib/motion";
import { ErrorBoundary } from "@/components/shell/ErrorBoundary";
import { useProgressStore } from "@/store/progress";
import { useUiStore } from "@/store/ui";
import { STRINGS } from "@/content/strings";

export function ProjectLayout({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  const location = useLocation();
  const navigate = useNavigate();

  const auditDismissed = useUiStore((s) => s.auditBannerDismissed);
  const dismissAudit = useUiStore((s) => s.dismissAuditBanner);
  const setLastTab = useUiStore((s) => s.setLastTab);
  const viewedCount = useProgressStore((s) => s.viewedCharts[project]?.length ?? 0);
  const recordVisit = useProgressStore((s) => s.recordVisit);

  const parts = location.pathname.replace(/^\/+/, "").split("/");
  const activeTab = (parts[1] || "overview") as ProjectTab;

  useEffect(() => {
    setLastTab(project, activeTab);
    recordVisit({
      path: `/${project}/${activeTab}`,
      label: `${proj.short} · ${activeTab.replace("-", " ")}`,
      project,
    });
  }, [activeTab, proj.short, project, recordVisit, setLastTab]);

  const tabItems: PillItem<ProjectTab>[] =
    project === "customer"
      ? [
          { id: "overview", label: STRINGS.tabs.overview },
          { id: "notebook-health", label: STRINGS.tabs.notebookHealth },
          { id: "explore", label: STRINGS.tabs.explore },
          { id: "writeup", label: STRINGS.tabs.writeup },
          { id: "review", label: STRINGS.tabs.review, count: 13 },
          { id: "report", label: STRINGS.tabs.report },
          { id: "downloads", label: STRINGS.tabs.downloads },
        ]
      : [
          { id: "overview", label: STRINGS.tabs.overview },
          { id: "gallery", label: STRINGS.tabs.gallery, count: proj.chartCount },
          { id: "story", label: STRINGS.tabs.story },
          { id: "explore", label: STRINGS.tabs.explore },
          { id: "writeup", label: STRINGS.tabs.writeup },
          { id: "review", label: STRINGS.tabs.review, count: project === "sales" ? 10 : 15 },
          { id: "report", label: STRINGS.tabs.report },
          { id: "downloads", label: STRINGS.tabs.downloads },
        ];

  return (
    <div className="grid gap-5">
      {/* Persistent Customer Audit Banner (§10.3 — dismissible per session, returns on reload) */}
      {project === "customer" && !auditDismissed && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-[20px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-4 py-3 text-sm"
        >
          <ShieldAlert size={18} className="mt-0.5 flex-none text-[var(--accent)]" aria-hidden="true" />
          <p className="flex-1 leading-relaxed">
            <strong className="font-semibold">Audit project:</strong>{" "}
            {STRINGS.customer.auditBanner.replace(/^Audit project:\s*/i, "")}
          </p>
          <button
            type="button"
            onClick={dismissAudit}
            aria-label="Dismiss audit banner for this session"
            className="cb-muted rounded-full p-1 hover:bg-[var(--cb-well)]"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Corbel Page Head: RiseTitle + Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {proj.domain}
            </span>
            <span className="cb-faint text-xs font-medium">{proj.datasetRowsCols}</span>
          </div>
          <RiseTitle key={project} text={proj.name} />
        </div>

        {/* Honest static status pill (Corbel top-right badge rhythm) */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--cb-line)] bg-[var(--cb-glass-2)] px-3.5 py-1.5 text-xs font-semibold">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          {proj.chartCount > 0 ? (
            <span>
              Viewed <b>{viewedCount}</b> / {proj.chartCount} charts
            </span>
          ) : (
            <span>Audit mode · 0 charts</span>
          )}
        </div>
      </div>

      {/* Per-Project Tab Bar (Corbel glass PillTabs) */}
      <div className="no-print flex items-center">
        <PillTabs<ProjectTab>
          variant="glass"
          label={`${proj.short} dashboard tabs`}
          value={activeTab}
          onSelect={(tab) => navigate(`/${project}/${tab}`)}
          items={tabItems}
        />
      </div>

      {/* Active Tab Content */}
      <ErrorBoundary resetKey={location.pathname}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${project}-${activeTab}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
            transition={{ duration: 0.24, ease: CALM }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </ErrorBoundary>
    </div>
  );
}
