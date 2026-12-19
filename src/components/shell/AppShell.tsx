import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import * as Popover from "@radix-ui/react-popover";
import {
  Check,
  Columns3,
  Home,
  Info,
  Keyboard,
  Moon,
  MoreHorizontal,
  Palette,
  Search,
  Star,
  Sun,
  WifiOff,
  X,
} from "lucide-react";
import {
  PillTabs,
  PulseLogo,
  Segmented,
  Switch,
  ToastStack,
  type PillItem,
} from "@/components/ui/corbel-primitives";
import { CALM, EXPO } from "@/lib/motion";
import { ShortcutsDialog } from "./ShortcutsDialog";
import { FavouritesBoard } from "./FavouritesBoard";

const CommandPalette = lazy(() =>
  import("./CommandPalette").then((m) => ({ default: m.CommandPalette })),
);
import { SITE_CONFIG } from "@/site.config";
import { STRINGS } from "@/content/strings";
import { PROJECTS, PROJECTS_LIST, isProjectSlug } from "@/data/projects";
import { useUiStore } from "@/store/ui";
import { useFavouritesStore } from "@/store/favourites";
import { useProgressStore } from "@/store/progress";
import { useThemeTransition } from "@/hooks/useThemeTransition";
import type { CorbelPalette, ProjectSlug, ProjectTab } from "@/types";

type NavKey = "home" | ProjectSlug | "compare";

const PALETTE_OPTIONS: { id: CorbelPalette; label: string; swatches: string[] }[] = [
  { id: "accent", label: "Accent", swatches: ["#F59E0B", "#06B6D4", "#8B5CF6", "#111827"] },
  { id: "mono", label: "Mono", swatches: ["#121212", "#ffffff", "#d4d4d0", "#6e6e6a"] },
  { id: "sage", label: "Sage", swatches: ["#234a3a", "#bfe0c4", "#ece2a8", "#e9c9a7"] },
];

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement>(null);

  const theme = useUiStore((s) => s.theme);
  const palette = useUiStore((s) => s.palette);
  const setPalette = useUiStore((s) => s.setPalette);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);
  const setDarkAdapt = useUiStore((s) => s.setDarkAdaptCharts);
  const reducedMotionOverride = useUiStore((s) => s.reducedMotionOverride);
  const setReducedMotionOverride = useUiStore((s) => s.setReducedMotionOverride);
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
  const { toggleTheme, switchTheme } = useThemeTransition();
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // Determine active project and active sub-tab from current route
  const segments = location.pathname.replace(/^\/+/, "").split("/");
  const activeProject: ProjectSlug | undefined = isProjectSlug(segments[0]) ? segments[0] : undefined;
  const activeTab = (segments[1] || "overview") as ProjectTab;
  const activeTopKey: NavKey | null =
    location.pathname === "/"
      ? "home"
      : location.pathname.startsWith("/compare")
        ? "compare"
        : activeProject ?? null;

  // Context-preserving project switcher (§6 #2)
  const switchToProject = useCallback(
    (target: ProjectSlug) => {
      if (!activeProject) {
        navigate(`/${target}/overview`);
        return;
      }
      if (target === activeProject) return;

      let nextTab: ProjectTab = activeTab;
      let toastMsg: string | null = null;

      if (target === "customer") {
        if (activeTab === "gallery") {
          nextTab = "notebook-health";
          toastMsg = "Customer has no charts — opened Notebook Health instead";
        } else if (activeTab === "story") {
          nextTab = "notebook-health";
          toastMsg = "Story mode is hidden for Customer — opened Notebook Health";
        }
      } else if (activeTab === "notebook-health") {
        nextTab = "gallery";
        toastMsg = `Switched from Notebook Health to ${PROJECTS[target].short} Gallery`;
      }

      navigate(`/${target}/${nextTab}`);
      if (toastMsg) pushToast(toastMsg);
    },
    [activeProject, activeTab, navigate, pushToast],
  );

  // Sync theme attribute on <html> for portals (Radix Dialog/Popover/Tooltip)
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    if (activeProject) {
      document.documentElement.dataset.project = activeProject;
    } else {
      delete document.documentElement.dataset.project;
    }
  }, [theme, activeProject]);

  // Scroll restoration & move focus to page <h1> on route change (a11y §6 #8)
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

  // Global keyboard shortcuts (§6 #5)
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

      // Skip single-key shortcuts when a lightbox dialog is open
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
        const proj = activeProject ?? "sales";
        navigate(`/${proj}/${proj === "customer" ? "notebook-health" : "gallery"}`);
      } else if (e.key.toLowerCase() === "o") {
        e.preventDefault();
        const proj = activeProject ?? "sales";
        navigate(`/${proj}/overview`);
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        if (!activeProject || activeTab !== "gallery") {
          navigate("/compare");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject, activeTab, navigate, setCommandPaletteOpen, setShortcutsOpen, switchToProject, toggleTheme]);

  // Project switcher items with exploration progress ring counts (§13 #8)
  const navItems: PillItem<NavKey>[] = [
    { id: "home", label: "Overview" },
    ...PROJECTS_LIST.map((p) => {
      const viewed = viewedCharts[p.slug]?.length ?? 0;
      return {
        id: p.slug as NavKey,
        label: p.short,
        dotColor: p.accent,
        count: p.chartCount > 0 ? `${viewed}/${p.chartCount}` : "Audit",
      };
    }),
    { id: "compare", label: "Compare" },
  ];

  const handleTopSelect = (key: NavKey) => {
    if (key === "home") navigate("/");
    else if (key === "compare") navigate("/compare");
    else switchToProject(key);
  };

  return (
    <MotionConfig reducedMotion={reducedMotionOverride ? "always" : "user"}>
      <div
        data-theme={theme}
        data-palette={palette}
        data-project={activeProject ?? undefined}
        className="cb relative isolate flex min-h-screen w-full flex-col overflow-x-clip"
      >
        {/* Skip to content link (a11y §6 #8) */}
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

        {/* Corbel Floating Pill Dock (Left vertical on lg+, bottom bar on mobile) */}
        <div className="cb-dock-wrapper no-print fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:fixed lg:inset-x-auto lg:bottom-0 lg:left-4 lg:top-0 lg:items-center">
          <motion.nav
            aria-label="Workspace dock"
            className="relative flex items-center gap-1 rounded-full border border-white/10 bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_44px_-16px_rgba(0,0,0,0.55)] backdrop-blur-xl lg:flex-col lg:p-2"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: EXPO }}
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              aria-current={location.pathname === "/" ? "page" : undefined}
              aria-label="Home portfolio overview"
              className="cb-dock-btn"
            >
              <Home size={18} aria-hidden="true" />
              <span className="cb-tipr">Home</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/compare")}
              aria-current={location.pathname === "/compare" ? "page" : undefined}
              aria-label="Compare all three projects"
              className="cb-dock-btn max-lg:hidden"
            >
              <Columns3 size={18} aria-hidden="true" />
              <span className="cb-tipr">Compare</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/about")}
              aria-current={location.pathname === "/about" ? "page" : undefined}
              aria-label="About and credits"
              className="cb-dock-btn max-lg:hidden"
            >
              <Info size={18} aria-hidden="true" />
              <span className="cb-tipr">About & Credits</span>
            </button>

            {/* Mobile quick project switchers */}
            <button
              type="button"
              onClick={() => setMobileMoreOpen((v) => !v)}
              aria-label="Projects and pages"
              aria-expanded={mobileMoreOpen}
              className="cb-dock-btn lg:hidden"
            >
              <MoreHorizontal size={18} aria-hidden="true" />
            </button>

            <span className="mx-1 h-5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-5" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Global search and command palette (Ctrl+K)"
              className="cb-dock-btn"
            >
              <Search size={18} aria-hidden="true" />
              <span className="cb-tipr">Search (Ctrl+K)</span>
            </button>

            <button
              type="button"
              onClick={() => setFavouritesBoardOpen(true)}
              aria-label={`Favourites board (${favCount} starred)`}
              className="cb-dock-btn"
            >
              <Star size={18} aria-hidden="true" />
              {favCount > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[#0b0f17]">
                  {favCount}
                </span>
              )}
              <span className="cb-tipr">My Board ({favCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts (?)"
              className="cb-dock-btn max-lg:hidden"
            >
              <Keyboard size={18} aria-hidden="true" />
              <span className="cb-tipr">Shortcuts (?)</span>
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

        {/* Mobile More Sheet (Corbel pattern) */}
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
                aria-label="Navigation menu"
                className="cb-float fixed inset-x-3 bottom-[84px] z-[45] mx-auto max-w-[380px] rounded-[24px] p-3 lg:hidden"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.28, ease: CALM }}
              >
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="font-display text-sm font-bold">Switch Project</span>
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
                  {PROJECTS_LIST.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => {
                        setMobileMoreOpen(false);
                        switchToProject(p.slug);
                      }}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-[var(--cb-well)]"
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
                      <span className="flex-1 truncate">{p.short} — {p.domain}</span>
                      <span className="cb-faint text-xs">{p.chartCount > 0 ? `${p.chartCount}` : "Audit"}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-[var(--cb-line)]" />
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      navigate("/compare");
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--cb-well)]"
                  >
                    <Columns3 size={16} className="cb-muted" />
                    Compare projects
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      navigate("/about");
                    }}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--cb-well)]"
                  >
                    <Info size={16} className="cb-muted" />
                    About & Credits
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Top Header Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-[var(--cb-line)] bg-[var(--cb-bg)]/80 backdrop-blur-xl">
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[auto_1fr_auto] lg:pl-[92px] lg:pr-7">
            {/* Brand mark */}
            <Link
              to="/"
              className="inline-flex min-w-0 items-center gap-2.5 rounded-2xl focus-visible:outline-none"
              aria-label={`${SITE_CONFIG.appName}: home`}
            >
              <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)] shadow-sm">
                <PulseLogo className="h-5 w-5" />
              </span>
              <span className="hidden min-w-0 leading-tight sm:grid">
                <b className="font-display truncate text-[16px] font-bold tracking-[-0.02em]">
                  {SITE_CONFIG.appName}
                </b>
                <small className="cb-faint truncate text-[11.5px]">
                  {SITE_CONFIG.ownerName} · Analytics
                </small>
              </span>
            </Link>

            {/* Center Project Switcher (Corbel PillTabs ink on desktop) */}
            <div className="hidden min-w-0 justify-self-center lg:block">
              <PillTabs<NavKey>
                variant="ink"
                label="Project switcher"
                value={activeTopKey}
                onSelect={handleTopSelect}
                items={navItems}
              />
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 justify-self-end">
              {/* Mobile project dropdown */}
              <div className="lg:hidden">
                <label className="sr-only" htmlFor="mobile-project-select">
                  Select project
                </label>
                <select
                  id="mobile-project-select"
                  value={activeProject ?? (location.pathname === "/compare" ? "compare" : "home")}
                  onChange={(e) => handleTopSelect(e.target.value as NavKey)}
                  className="cb-input h-9 rounded-full py-0 pl-3 pr-7 text-xs font-semibold"
                >
                  <option value="home">Portfolio Home</option>
                  <option value="sales">1 · Sales (20)</option>
                  <option value="traffic">2 · Traffic (11)</option>
                  <option value="customer">3 · Customer (Audit)</option>
                  <option value="compare">Compare All</option>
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

              {/* Appearance & Preferences Popover (Corbel palettes + dark-adapt + reduced motion) */}
              <Popover.Root>
                <Popover.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Appearance settings"
                    className="cb-btn cb-btn-sm px-2.5"
                    title="Appearance & display preferences"
                  >
                    <Palette size={15} aria-hidden="true" />
                  </button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    align="end"
                    sideOffset={8}
                    className="cb-float z-[90] w-[300px] rounded-[22px] p-4 text-[var(--cb-text)]"
                  >
                    <p className="font-display text-sm font-bold">Appearance</p>
                    <p className="cb-faint mt-0.5 text-xs">Saved automatically on this device.</p>

                    <div className="mt-3.5 grid gap-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">Theme</span>
                        <Segmented
                          small
                          label="Theme"
                          value={theme}
                          onChange={(t) => switchTheme(t)}
                          items={[
                            { id: "dark", label: "Dark" },
                            { id: "light", label: "Light" },
                          ]}
                        />
                      </div>

                      <div>
                        <span className="mb-1.5 block text-xs font-semibold">Palette</span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {PALETTE_OPTIONS.map((opt) => {
                            const on = palette === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setPalette(opt.id)}
                                className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-xs font-semibold transition-colors ${
                                  on
                                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                                    : "border-[var(--cb-line)] bg-[var(--cb-well)] hover:border-[var(--cb-line-2)]"
                                }`}
                              >
                                <span className="grid h-6 w-10 grid-cols-2 overflow-hidden rounded-md">
                                  {opt.swatches.map((c) => (
                                    <i key={c} style={{ background: c }} />
                                  ))}
                                </span>
                                <span className="flex items-center gap-1">
                                  {opt.label}
                                  {on && <Check size={11} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-3 border-t border-[var(--cb-line)] pt-3">
                        <div>
                          <p className="text-xs font-semibold">Dark-adapt charts</p>
                          <p className="cb-faint text-[11px] leading-snug">
                            Experimental invert filter on white PNGs (colours change).
                          </p>
                        </div>
                        <Switch
                          checked={darkAdapt}
                          onChange={setDarkAdapt}
                          label="Dark-adapt charts (experimental)"
                        />
                      </div>

                      <div className="flex items-start justify-between gap-3 border-t border-[var(--cb-line)] pt-3">
                        <div>
                          <p className="text-xs font-semibold">Reduce motion</p>
                          <p className="cb-faint text-[11px] leading-snug">
                            Disables page transitions and counters.
                          </p>
                        </div>
                        <Switch
                          checked={reducedMotionOverride}
                          onChange={setReducedMotionOverride}
                          label="Reduce motion"
                        />
                      </div>
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>

              <button
                type="button"
                onClick={() => setShortcutsOpen(true)}
                aria-label="Keyboard shortcuts"
                className="cb-btn cb-btn-sm hidden px-2.5 md:inline-flex"
                title="Shortcuts (?)"
              >
                <span className="font-mono text-xs font-bold">?</span>
              </button>

              <button
                type="button"
                onClick={(e) => toggleTheme(e.currentTarget)}
                aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                className="cb-btn cb-btn-sm px-2.5"
                title="Toggle theme (t)"
              >
                {theme === "dark" ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </header>

        {/* Subtle first-visit shortcut hint (§13 #13) */}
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
                  {STRINGS.firstVisitHint} — or press <kbd className="rounded bg-[var(--cb-surface)] px-1 font-mono">1</kbd>{" "}
                  <kbd className="rounded bg-[var(--cb-surface)] px-1 font-mono">2</kbd>{" "}
                  <kbd className="rounded bg-[var(--cb-surface)] px-1 font-mono">3</kbd> to switch projects.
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

        {/* Footer (§6 #6) */}
        <footer className="no-print border-t border-[var(--cb-line)] bg-[var(--cb-glass)]/60">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-5 pb-24 text-xs sm:px-6 lg:pb-5 lg:pl-[92px] lg:pr-7">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-display font-bold">{SITE_CONFIG.ownerName}</span>
              <span className="cb-faint">Static portfolio · zero runtime network requests</span>
              {SITE_CONFIG.links.github && (
                <a href={SITE_CONFIG.links.github} target="_blank" rel="noreferrer" className="cb-muted hover:underline">
                  GitHub
                </a>
              )}
              {SITE_CONFIG.links.linkedin && (
                <a href={SITE_CONFIG.links.linkedin} target="_blank" rel="noreferrer" className="cb-muted hover:underline">
                  LinkedIn
                </a>
              )}
              {SITE_CONFIG.links.email && (
                <a href={`mailto:${SITE_CONFIG.links.email}`} className="cb-muted hover:underline">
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
              <Link to="/about" className="cb-muted hover:text-[var(--cb-text)] hover:underline">
                Credits &amp; Sources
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
