import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CorbelPalette, GalleryLayout, ProjectSlug, ProjectTab, ThemeMode } from "@/types";
import type { ToastMessage } from "@/components/ui/corbel-primitives";
import { SITE_CONFIG } from "@/site.config";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const raw = window.localStorage.getItem("pulsebi-ui");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.state?.theme === "light" || parsed?.state?.theme === "dark") {
        return parsed.state.theme;
      }
    }
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    // ignore storage errors
  }
  return "light";
}

export interface ProfileSettings {
  ownerName: string;
  ownerEmail: string;
  appName: string;
  tagline: string;
  github: string;
  linkedin: string;
}

interface UiState {
  theme: ThemeMode;
  palette: CorbelPalette;
  galleryLayout: GalleryLayout;
  galleryDensity: number;
  darkAdaptCharts: boolean;
  reducedMotionOverride: boolean;
  lastProject: ProjectSlug;
  lastTab: Partial<Record<ProjectSlug, ProjectTab>>;
  lastPdfPage: Partial<Record<ProjectSlug, number>>;
  firstVisitHintSeen: boolean;
  profile: ProfileSettings;

  // Ephemeral UI state (not persisted)
  auditBannerDismissed: boolean;
  commandPaletteOpen: boolean;
  shortcutsOpen: boolean;
  favouritesBoardOpen: boolean;
  offlineReady: boolean;
  toasts: ToastMessage[];

  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: CorbelPalette) => void;
  setGalleryLayout: (layout: GalleryLayout) => void;
  setGalleryDensity: (density: number) => void;
  setDarkAdaptCharts: (v: boolean) => void;
  setReducedMotionOverride: (v: boolean) => void;
  setLastProject: (project: ProjectSlug) => void;
  setLastTab: (project: ProjectSlug, tab: ProjectTab) => void;
  setLastPdfPage: (project: ProjectSlug, page: number) => void;
  setProfile: (patch: Partial<ProfileSettings>) => void;
  dismissFirstVisitHint: () => void;
  dismissAuditBanner: () => void;
  setCommandPaletteOpen: (v: boolean) => void;
  setShortcutsOpen: (v: boolean) => void;
  setFavouritesBoardOpen: (v: boolean) => void;
  setOfflineReady: (v: boolean) => void;
  pushToast: (text: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: getInitialTheme(),
      palette: "pastel",
      galleryLayout: "grid",
      galleryDensity: 2,
      darkAdaptCharts: false,
      reducedMotionOverride: false,
      lastProject: "sales",
      lastTab: {},
      lastPdfPage: {},
      firstVisitHintSeen: false,
      profile: {
        ownerName: SITE_CONFIG.ownerName,
        ownerEmail: SITE_CONFIG.links.email || "sanskriti@pulsebi.dev",
        appName: SITE_CONFIG.appName,
        tagline: SITE_CONFIG.tagline,
        github: SITE_CONFIG.links.github || "https://github.com/SanskritiMisshra/PulseBI",
        linkedin: SITE_CONFIG.links.linkedin || "",
      },

      auditBannerDismissed: false,
      commandPaletteOpen: false,
      shortcutsOpen: false,
      favouritesBoardOpen: false,
      offlineReady: false,
      toasts: [],

      setTheme: (theme) => set({ theme }),
      setPalette: (palette) => set({ palette }),
      setGalleryLayout: (galleryLayout) => set({ galleryLayout }),
      setGalleryDensity: (galleryDensity) => set({ galleryDensity }),
      setDarkAdaptCharts: (darkAdaptCharts) => set({ darkAdaptCharts }),
      setReducedMotionOverride: (reducedMotionOverride) => set({ reducedMotionOverride }),
      setLastProject: (lastProject) => set({ lastProject }),
      setLastTab: (project, tab) =>
        set((s) => ({ lastTab: { ...s.lastTab, [project]: tab } })),
      setLastPdfPage: (project, page) =>
        set((s) => ({ lastPdfPage: { ...s.lastPdfPage, [project]: page } })),
      setProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),
      dismissFirstVisitHint: () => set({ firstVisitHintSeen: true }),
      dismissAuditBanner: () => set({ auditBannerDismissed: true }),
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
      setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
      setFavouritesBoardOpen: (favouritesBoardOpen) => set({ favouritesBoardOpen }),
      setOfflineReady: (offlineReady) => set({ offlineReady }),
      pushToast: (text) => {
        const id = Date.now() + Math.random();
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
        window.setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 3000);
      },
    }),
    {
      name: "pulsebi-ui",
      partialize: (s) => ({
        theme: s.theme,
        palette: s.palette,
        galleryLayout: s.galleryLayout,
        galleryDensity: s.galleryDensity,
        darkAdaptCharts: s.darkAdaptCharts,
        reducedMotionOverride: s.reducedMotionOverride,
        lastProject: s.lastProject,
        lastTab: s.lastTab,
        lastPdfPage: s.lastPdfPage,
        firstVisitHintSeen: s.firstVisitHintSeen,
        profile: s.profile,
      }),
    },
  ),
);
