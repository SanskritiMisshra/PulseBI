export const STRINGS = {
  skipToContent: "Skip to main content",
  nav: {
    home: "Home",
    compare: "Compare",
    about: "About",
    search: "Search",
    shortcuts: "Shortcuts",
    favourites: "My board",
    theme: "Theme",
    appearance: "Appearance",
  },
  tabs: {
    overview: "Overview",
    gallery: "Gallery",
    notebookHealth: "Notebook Health",
    story: "Story",
    explore: "Explore",
    writeup: "Write-up",
    review: "Review",
    report: "Report",
    downloads: "Downloads",
  },
  review: {
    intro:
      "Every analysis has caveats. These were identified while auditing the notebook and are listed so results can be interpreted correctly.",
  },
  customer: {
    auditBanner:
      "Audit project: the source notebook loaded and profiled the data, but its analysis cells were never executed. This dashboard documents what is established, what is broken and how to complete it.",
  },
  darkAdaptNote:
    "Experimental filter (`invert(1) hue-rotate(180deg)`): darkens white chart backgrounds; exported colours shift.",
  offlineReady: "Available offline",
  firstVisitHint: "Tip: Press ? for keyboard shortcuts or Ctrl+K to jump anywhere",
} as const;
