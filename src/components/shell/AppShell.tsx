import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Download,
  Images,
  Keyboard,
  LayoutGrid,
  Moon,
  MoreHorizontal,
  Search,
  Settings,
  ShieldAlert,
  Star,
  Sun,
  WifiOff,
  X,
} from "lucide-react";
import {
  PillTabs,
  PulseLogo,
  ToastStack,
  type PillItem,
} from "@/components/ui/corbel-primitives";
import { CALM, EXPO } from "@/lib/motion";
import { ShortcutsDialog } from "./ShortcutsDialog";
import { FavouritesBoard } from "./FavouritesBoard";
import { SITE_CONFIG } from "@/site.config";
import { STRINGS } from "@/content/strings";
import { PROJECTS, PROJECTS_LIST, isProjectSlug } from "@/data/projects";
import { useUiStore } from "@/store/ui";
import { useFavouritesStore } from "@/store/favourites";
import { useProgressStore } from "@/store/progress";
import { useThemeTransition } from "@/hooks/useThemeTransition";
import type { ProjectSlug, ProjectTab } from "@/types";

const CommandPalette = lazy(() =>
  import("./CommandPalette").then((m) => ({ default: m.CommandPalette })),
);

/** Horizontal top page switch: exclusively the 3 projects + Compare */
type HorizontalKey = ProjectSlug | "compare";

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || "S"
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement>(null);

  const theme = useUiStore((s) => s.theme);
  const palette = useUiStore((s) => s.palette);
  const profile = useUiStore((s) => s.profile);
  const lastProject = useUiStore((s) => s.lastProject);
  const setLastProject = useUiStore((s) => s.setLastProject);
  const reducedMotionOverride = useUiStore((s) => s.reducedMotionOverride);
  const commandPaletteOpen = useUiStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const setFavouritesBoardOpen = useUiStore((s) => s.setFavouritesBoardOpen);
  const firstVisitHintSeen = useUiStore((s) => s.firstVisitHintSeen);
  const dismissFirstVisitHint = useUiStore((s) => s.dismissFirstVisitHint);
  const offlineReady = useUiStore((s) => s.offlineReady);
  const toasts = useUiStore((s) => s.toasts);
  const pushToast = useUiStore((s) => s.pushToast);

  const favCount = useFavouritesStore((s) => s.items.length);
  const viewedCharts = useProgressStore((s) => s.viewedCharts);
  const { toggleTheme } = useThemeTransition();
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // Parse current route
  const segments = location.pathname.replace(/^\/+/, "").split("/");
  const activeProject: ProjectSlug | undefined = isProjectSlug(segments[0]) ? segments[0] : undefined;
  const activeTab = (segments[1] || "dashboard") as ProjectTab;
  const isCompare = location.pathname.startsWith("/compare");
  const isSettings = location.pathname.startsWith("/settings");

  // Track last active project so vertical dock always has a valid project target
  useEffect(() => {
    if (activeProject && activeProject !== lastProject) {
      setLastProject(activeProject);
    }
  }, [activeProject, lastProject, setLastProject]);

  const effectiveProject: ProjectSlug = activeProject ?? lastProject ?? "sales";

  const activeHorizontalKey: HorizontalKey | null = isCompare
    ? "compare"
    : activeProject ?? null;

  // Context-preserving horizontal project switch (keeps current vertical page)
  const switchToProject = useCallback(
    (target: ProjectSlug) => {
      if (!activeProject) {
        navigate(`/${target}/dashboard`);
        return;
      }
      if (target === activeProject) return;

      let nextTab: ProjectTab = activeTab === "overview" ? "dashboard" : activeTab;
      let toastMsg: string | null = null;

      if (target === "customer") {
        if (nextTab === "gallery") {
          nextTab = "notebook-health";
          toastMsg = "Customer has no charts — opened Notebook Health instead";
        } else if (nextTab === "story") {
          nextTab = "notebook-health";
          toastMsg = "Story mode is hidden for Customer — opened Notebook Health";
        }
      } else if (nextTab === "notebook-health") {
        nextTab = "gallery";
        toastMsg = `Switched from Notebook Health to ${PROJECTS[target].short} Gallery`;
      }

      navigate(`/${target}/${nextTab}`);
      if (toastMsg) pushToast(toastMsg);
    },
    [activeProject, activeTab, navigate, pushToast],
  );

  const handleHorizontalSelect = (key: HorizontalKey) => {
    if (key === "compare") {
      navigate("/compare");
    } else {
      switchToProject(key);
    }
  };

  // Sync theme, palette, and project attributes on <html> so Radix Portals inherit tokens
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.palette = palette;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.project = effectiveProject;
  }, [theme, palette, effectiveProject]);

  // Scroll restoration & focus management on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const t = window.setTimeout(() => {
      const h1 = mainRef.current?.querySelector<HTMLElement>("h1");
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        h1.focus({ preventScroll: true });
      }
    }, 40);
    return () => window.clearTimeout(t);
  }, [location.pathname]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;

      const dialogOpen = Boolean(document.querySelector('[data-chart-lightbox="true"]'));
      if (dialogOpen && e.key !== "?") return;

      if (e.key === "1") {
        e.preventDefault();
        switchToProject("sales");
      } else if (e.key === "2") {
        e.preventDefault();
        switchToProject("traffic");
      } else if (e.key === "3") {
        e.preventDefault();
        switchToProject("customer");
      } else if (e.key === "4") {
        e.preventDefault();
        navigate("/compare");
      } else if (e.key === "/") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      } else if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen(!useUiStore.getState().shortcutsOpen);
      } else if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        toggleTheme();
      } else if (e.key.toLowerCase() === "g") {
        e.preventDefault();
        navigate(
          `/${effectiveProject}/${effectiveProject === "customer" ? "notebook-health" : "gallery"}`,
        );
      } else if (e.key.toLowerCase() === "o" || e.key.toLowerCase() === "d") {
        e.preventDefault();
        navigate(`/${effectiveProject}/dashboard`);
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        if (!activeProject || activeTab !== "gallery") {
          navigate("/compare");
        }
      } else if (e.key === ",") {
        e.preventDefault();
        navigate("/settings");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeProject,
    activeTab,
    effectiveProject,
    navigate,
    setCommandPaletteOpen,
    setShortcutsOpen,
    switchToProject,
    toggleTheme,
  ]);

  // Horizontal Top Switch items: ONLY 3 Projects + Compare
  const horizontalItems: PillItem<HorizontalKey>[] = [
    ...PROJECTS_LIST.map((p) => {
      const viewed = viewedCharts[p.slug]?.length ?? 0;
      return {
        id: p.slug as HorizontalKey,
        label: p.short,
        dotColor: p.accent,
        count: p.chartCount > 0 ? `${viewed}/${p.chartCount}` : "Audit",
      };
    }),
    { id: "compare", label: "Compare" },
  ];

  // Vertical Left Dock items: identical vertical pages per project, starting with Dashboard
  const isCustomer = effectiveProject === "customer";
  const verticalPages = [
    {
      id: "dashboard",
      label: "Dashboard",
      to: `/${effectiveProject}/dashboard`,
      icon: LayoutGrid,
      active: Boolean(activeProject) && (activeTab === "dashboard" || activeTab === "overview"),
    },
    {
      id: "visuals",
      label: isCustomer ? "Notebook Health" : "Gallery & Story",
      to: `/${effectiveProject}/${isCustomer ? "notebook-health" : "gallery"}`,
      icon: isCustomer ? ShieldAlert : Images,
      active:
        Boolean(activeProject) &&
        (activeTab === "gallery" || activeTab === "story" || activeTab === "notebook-health"),
    },
    {
      id: "explore",
      label: "Explore",
      to: `/${effectiveProject}/explore`,
      icon: BarChart3,
      active: Boolean(activeProject) && activeTab === "explore",
    },
    {
      id: "writeup",
      label: "Write-up",
      to: `/${effectiveProject}/writeup`,
      icon: BookOpen,
      active: Boolean(activeProject) && activeTab === "writeup",
    },
    {
      id: "review",
      label: "Review",
      to: `/${effectiveProject}/review`,
      icon: AlertTriangle,
      active: Boolean(activeProject) && activeTab === "review",
    },
    {
      id: "report",
      label: "Report & Files",
      to: `/${effectiveProject}/report`,
      icon: Download,
      active: Boolean(activeProject) && (activeTab === "report" || activeTab === "downloads"),
    },
  ];

  return (
    <MotionConfig reducedMotion={reducedMotionOverride ? "always" : "user"}>
      <div
        data-theme={theme}
        data-palette={palette}
        data-project={effectiveProject}
        className="cb relative isolate flex min-h-screen w-full flex-col overflow-x-clip"
      >
        {/* Skip to content link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0b0f17]"
        >
          {STRINGS.skipToContent}
        </a>

        {/* Corbel ambient drifting mesh backdrop */}
        <div className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>

        {/* Vertical Page Switch: Corbel Left Floating Pill Dock (Bottom pill on mobile) */}
        <div className="cb-dock-wrapper no-print fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:fixed lg:inset-x-auto lg:bottom-0 lg:left-4 lg:top-0 lg:items-center">
          <motion.nav
            aria-label="Vertical page switcher"
            className="relative flex items-center gap-1 rounded-full border border-white/10 bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_44px_-16px_rgba(0,0,0,0.55)] backdrop-blur-xl lg:flex-col lg:p-2"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: EXPO }}
          >
            {/* Project Vertical Pages: 1. Dashboard, 2. Gallery/Health, 3. Explore, 4. Write-up, 5. Review, 6. Report & Files */}
            {verticalPages.map((page, idx) => {
              const Icon = page.icon;
              // On mobile (<lg), show first 3 directly in the dock and rest inside More sheet
              const hideOnMobile = idx >= 3 ? "max-lg:hidden" : "";
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => navigate(page.to)}
                  aria-current={page.active ? "page" : undefined}
                  aria-label={`${PROJECTS[effectiveProject].short} ${page.label}`}
                  className={`cb-dock-btn ${hideOnMobile}`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span className="cb-tipr">{page.label}</span>
                </button>
              );
            })}

            {/* Mobile More sheet trigger */}
            <button
              type="button"
              onClick={() => setMobileMoreOpen((v) => !v)}
              aria-label="More pages and settings"
              aria-expanded={mobileMoreOpen}
              className="cb-dock-btn lg:hidden"
            >
              <MoreHorizontal size={18} aria-hidden="true" />
            </button>

            <span className="mx-1 h-5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-5" aria-hidden="true" />

            {/* Utilities: Search, Settings, Theme */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Global search (Ctrl+K)"
              className="cb-dock-btn max-lg:hidden"
            >
              <Search size={18} aria-hidden="true" />
              <span className="cb-tipr">Search (Ctrl+K)</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/settings")}
              aria-current={isSettings ? "page" : undefined}
              aria-label="Settings"
              className="cb-dock-btn"
            >
              <Settings size={18} aria-hidden="true" />
              <span className="cb-tipr">Settings</span>
            </button>

            <button
              type="button"
              onClick={(e) => toggleTheme(e.currentTarget)}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="cb-dock-btn"
            >
              {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              <span className="cb-tipr">{theme === "dark" ? "Light theme" : "Dark theme"}</span>
            </button>
          </motion.nav>
        </div>

        {/* Mobile More Sheet */}
        <AnimatePresence>
          {mobileMoreOpen && (
            <>
              <motion.button
                type="button"
                aria-label="Close mobile menu"
                onClick={() => setMobileMoreOpen(false)}
                className="fixed inset-0 z-[44] bg-black/40 backdrop-blur-xs lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="More pages"
                className="cb-float fixed inset-x-3 bottom-[84px] z-[45] mx-auto max-w-[380px] rounded-[24px] p-3 lg:hidden"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.28, ease: CALM }}
              >
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="font-display text-sm font-bold">
                    {PROJECTS[effectiveProject].short} Pages
                  </span>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileMoreOpen(false)}
                    className="cb-muted grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--cb-well)]"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="grid gap-1">
                  {verticalPages.slice(3).map((page) => {
                    const Icon = page.icon;
                    return (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => {
                          setMobileMoreOpen(false);
                          navigate(page.to);
                        }}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${
                          page.active ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "hover:bg-[var(--cb-well)]"
                        }`}
                      >
                        <Icon size={16} />
                        <span>{page.label}</span>
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-[var(--cb-line)]" />
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      setCommandPaletteOpen(true);
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--cb-well)]"
                  >
                    <Search size={16} className="cb-muted" />
                    Search everything
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      setFavouritesBoardOpen(true);
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--cb-well)]"
                  >
                    <Star size={16} className="cb-muted" />
                    My Board ({favCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      setShortcutsOpen(true);
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--cb-well)]"
                  >
                    <Keyboard size={16} className="cb-muted" />
                    Keyboard shortcuts
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Top Header Bar: Brand | Horizontal Project Switcher (3 Projects + Compare) | Utilities + Profile Avatar */}
        <header className="no-print sticky top-0 z-30 border-b border-[var(--cb-line)] bg-[var(--cb-bg)]/80 backdrop-blur-xl">
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:pl-[92px] lg:pr-7">
            {/* Brand mark */}
            <Link
              to={`/${effectiveProject}/dashboard`}
              className="inline-flex min-w-0 items-center gap-2.5 rounded-2xl focus-visible:outline-none"
              aria-label={`${profile.appName}: open dashboard`}
            >
              <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm">
                <PulseLogo className="h-5 w-5" />
              </span>
              <span className="hidden min-w-0 leading-tight sm:grid">
                <b className="font-display truncate text-[16px] font-bold tracking-[-0.02em]">
                  {profile.appName}
                </b>
                <small className="cb-faint truncate text-[11.5px]">
                  {profile.ownerName} · Analytics
                </small>
              </span>
            </Link>

            {/* Center Horizontal Page Switch: ALL 3 PROJECTS + COMPARE */}
            <div className="hidden min-w-0 justify-self-center lg:block">
              <PillTabs<HorizontalKey>
                variant="ink"
                label="Horizontal project switcher"
                value={activeHorizontalKey}
                onSelect={handleHorizontalSelect}
                items={horizontalItems}
              />
            </div>

            {/* Right utilities */}
            <div className="flex items-center gap-2 justify-self-end">
              {/* Mobile horizontal switcher (3 Projects + Compare) */}
              <div className="lg:hidden">
                <label className="sr-only" htmlFor="mobile-project-select">
                  Select project or compare
                </label>
                <select
                  id="mobile-project-select"
                  value={isCompare ? "compare" : effectiveProject}
                  onChange={(e) => handleHorizontalSelect(e.target.value as HorizontalKey)}
                  className="cb-input h-9 rounded-full py-0 pl-3 pr-7 text-xs font-semibold"
                >
                  <option value="sales">1 · Sales (20)</option>
                  <option value="traffic">2 · Traffic (11)</option>
                  <option value="customer">3 · Customer (Audit)</option>
                  <option value="compare">4 · Compare All</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label="Open search"
                className="cb-btn cb-btn-sm hidden sm:inline-flex"
              >
                <Search size={14} aria-hidden="true" />
                <span className="hidden md:inline">Search</span>
                <kbd className="cb-faint hidden rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-mono text-[10px] md:inline">
                  Ctrl+K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setFavouritesBoardOpen(true)}
                aria-label={`Favourites board (${favCount} starred)`}
                className="cb-btn cb-btn-sm relative px-2.5"
                title="My Board (starred charts & findings)"
              >
                <Star size={15} aria-hidden="true" />
                {favCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#0b0f17]">
                    {favCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShortcutsOpen(true)}
                aria-label="Keyboard shortcuts"
                className="cb-btn cb-btn-sm hidden px-2.5 md:inline-flex"
                title="Shortcuts (?)"
              >
                <span className="font-mono text-xs font-bold">?</span>
              </button>

              {/* Corbel Profile Avatar Button → opens Settings */}
              <button
                type="button"
                onClick={() => navigate("/settings")}
                aria-label={`${profile.ownerName} — open Settings`}
                aria-current={isSettings ? "page" : undefined}
                title="Settings & Appearance"
                className={`inline-flex h-9 items-center gap-2 rounded-full pl-1 pr-2.5 transition-colors ${
                  isSettings
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "border border-[var(--cb-line-2)] bg-[var(--cb-glass-2)] hover:bg-[var(--cb-glass-3)]"
                }`}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--accent-soft)] font-display text-[11px] font-bold text-[var(--accent)]">
                  {initialsOf(profile.ownerName)}
                </span>
                <span className="hidden text-xs font-semibold sm:inline">{profile.ownerName}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Subtle first-visit shortcut hint */}
        <AnimatePresence>
          {!firstVisitHintSeen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="no-print border-b border-[var(--cb-line)] bg-[var(--accent-soft)]"
            >
              <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 lg:pl-[92px] lg:pr-7">
                <span className="font-medium">
                  Switch projects horizontally (<kbd className="rounded bg-[var(--cb-surface)] px-1 font-mono">1</kbd>–<kbd className="rounded bg-[var(--cb-surface)] px-1 font-mono">4</kbd>) and pages vertically on the left dock · Press <kbd className="rounded bg-[var(--cb-surface)] px-1 font-mono">Ctrl+K</kbd> to search.
                </span>
                <button
                  type="button"
                  onClick={dismissFirstVisitHint}
                  aria-label="Dismiss hint"
                  className="cb-muted rounded-full p-1 hover:bg-[var(--cb-well)]"
                >
                  <X size={13} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main
          id="main-content"
          ref={mainRef}
          className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-12 lg:pl-[92px] lg:pr-7"
        >
          {children}
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-[var(--cb-line)] bg-[var(--cb-glass)]/60">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-5 pb-24 text-xs sm:px-6 lg:pb-5 lg:pl-[92px] lg:pr-7">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-display font-bold">{profile.ownerName}</span>
              <span className="cb-faint">Static portfolio · zero runtime network requests</span>
              {profile.github && (
                <a href={profile.github} target="_blank" rel="noreferrer" className="cb-muted hover:underline">
                  GitHub
                </a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className="cb-muted hover:underline">
                  LinkedIn
                </a>
              )}
              {profile.ownerEmail && (
                <a href={`mailto:${profile.ownerEmail}`} className="cb-muted hover:underline">
                  Email
                </a>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {offlineReady && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-0.5 font-semibold text-[var(--cb-up)]">
                  <WifiOff size={11} aria-hidden="true" />
                  {STRINGS.offlineReady}
                </span>
              )}
              <Link to="/settings" className="cb-muted hover:text-[var(--cb-text)] hover:underline">
                Settings
              </Link>
              <Link to="/about" className="cb-muted hover:text-[var(--cb-text)] hover:underline">
                Credits &amp; Glossary
              </Link>
              <span className="cb-faint">Last updated {SITE_CONFIG.buildDate}</span>
            </div>
          </div>
        </footer>

        {commandPaletteOpen && (
          <Suspense fallback={null}>
            <CommandPalette />
          </Suspense>
        )}
        <ShortcutsDialog />
        <FavouritesBoard />
        <ToastStack toasts={toasts} />
      </div>
    </MotionConfig>
  );
}
