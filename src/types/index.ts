export type ProjectSlug = "sales" | "traffic" | "customer";

export type ProjectTab =
  | "dashboard"
  | "overview"
  | "gallery"
  | "notebook-health"
  | "story"
  | "explore"
  | "writeup"
  | "review"
  | "report"
  | "downloads";

export type ThemeMode = "dark" | "light";
export type CorbelPalette = "mono" | "pastel" | "ocean" | "sage";
export type GalleryLayout = "grid" | "masonry" | "list";
export type ReviewSeverity = "High" | "Medium" | "Low";

export interface ChartAnnotation {
  x: number; // 0..1 fraction of image width
  y: number; // 0..1 fraction of image height
  label: string;
  text: string;
}

export interface Chart {
  id: string;
  file: string;
  title: string;
  section: string;
  tags: string[];
  caption: string;
  insight: string;
  story: string;
  alt: string;
  readLikeThis: [string, string];
  interactiveInNotebook?: boolean;
  caveat?: { text: string; reviewItemId?: string };
  codeSnippet?: { lang: "python"; code: string };
  relatedFindings?: string[];
  annotations?: ChartAnnotation[];
  mdAnchor?: string;
}

export interface ReviewItem {
  id: string;
  number: number;
  issue: string;
  where: string;
  impact: string;
  fix: string;
  severity: ReviewSeverity;
}

export interface DatasetColumn {
  name: string;
  dtype: string;
  meaning: string;
  dropped?: boolean;
}

export interface ProjectKpi {
  label: string;
  value: string;
  numericValue?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  hint?: string;
  source?: string;
  tone?: "sky" | "mint" | "lemon" | "coral" | "pane";
}

export interface ProjectFinding {
  id: string;
  title: string;
  text: string;
  charts?: string[];
}

export interface ProjectRecommendation {
  area: string;
  text: string;
  evidence: string;
  charts?: string[];
}

export interface ProjectConfig {
  slug: ProjectSlug;
  name: string;
  short: string;
  accent: string;
  domain: string;
  summary: string;
  headline: string;
  type: string;
  datasetName: string;
  datasetRowsCols: string;
  datasetNote?: string;
  columns: DatasetColumn[];
  tools: string[];
  kpis: ProjectKpi[];
  findings: ProjectFinding[];
  recommendations?: ProjectRecommendation[];
  workflow: { title: string; anchor: string }[];
  resumeBullets: string[];
  resumeUnverifiedBullets?: string[];
  report: { file: string; pages: number };
  notebook?: string;
  markdownFile: string;
  credits: string[];
  role: string;
  datasetSource: string;
  chartCount: number;
  isAuditProject?: boolean;
  suggestedComparePairs?: { a: string; b: string; label: string }[];
}
