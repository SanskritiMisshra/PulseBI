# ANTIGRAVITY BUILD PROMPT — "Analyst Dashboard" (3 projects, frontend only)

> **How to use:** Put this file in the repo root as `PROMPT.md` (or paste it whole into Antigravity). Then say:
> _"Read PROMPT.md completely. Use Planning mode. Produce the Implementation Plan and Task List artifacts first, then build milestone by milestone, verifying each in the browser. Do not ask me questions — decide sensibly and record decisions in `docs/DECISIONS.md`."_

---

## 0. Agent operating rules

1. **Plan first.** Produce an implementation plan + task list from this document before writing code. Build in the milestones of §18. After each milestone: run build, lint, type-check, then verify visually with the browser agent at **375, 768, 1280 and 1920 px** widths, in **dark and light** theme. Save screenshots to `docs/screenshots/`.
2. **Frontend only.** No backend, no database, no server code, no API keys, no network calls at runtime (no CDN, no analytics, no external fonts). Everything is a static site that works when the built `dist/` is opened from any static host.
3. **Never invent data.** Every number, caption and conclusion on screen must come from this document, the three markdown files, or the images. Where this document marks a value as _approx. (read from chart)_, show it with a `≈`. If something is unknown, omit it — never fill with placeholder statistics, lorem ipsum or fake charts.
4. **Honesty is a feature.** Two of the three projects have documented defects (see §10). The dashboard must show the _real_ state of each project, including limitations. Do not "clean up" the story.
5. **Ship complete work.** No TODO stubs in shipped UI, no dead buttons. If a feature can't be finished, remove it and note it in `docs/DECISIONS.md`.
6. At the end produce a **Walkthrough artifact** (what was built, how to run, screenshots, known gaps).

---

## 1. Product in one paragraph

A polished, single-page-app **portfolio dashboard** that presents three data-analyst projects. A persistent project switcher lets the visitor jump between them. Each project has its **own dashboard** with: an overview with KPIs, an **interactive chart gallery** (zoom/pan lightbox, filters, compare mode, guided story mode, annotations), native interactive charts rebuilt from verified numbers, a rendered write-up from the markdown file, a limitations/review tab, an in-app **PDF report viewer** with download, and a downloads centre. The look must feel like a real analytics product, not a template.

| Project                                          | Slug       | Source write-up                    | Report PDF                                                  | Accent           |
| ------------------------------------------------ | ---------- | ---------------------------------- | ----------------------------------------------------------- | ---------------- |
| Sales Performance Analysis — US Superstore       | `sales`    | `01_Sales_Performance_Analysis.md` | `SalesPerformanceAnalysis_Data_Analyst.pdf` (15 pp)         | amber `#F59E0B`  |
| Website Traffic Analysis & Conversion Prediction | `traffic`  | `02_Website_Traffic_Analysis.md`   | `website-traffic-analysis_Data_Analyst.pdf` (25 pp)         | cyan `#06B6D4`   |
| Customer Behavior Analysis — Alfido Tech Task 1  | `customer` | `03_Customer_Behavior_Analysis.md` | `customer-behavior-analysis-task1-Data_Analyst.pdf` (10 pp) | violet `#8B5CF6` |

---

## 2. Inputs the owner provides (copy into the repo exactly like this)

```
public/
  images/
    sales/      ← 20 PNGs from 01_Sales_Performance_Analysis/  (names unchanged, 01_… to 20_…)
    traffic/    ← 11 PNGs from 02_Website_Traffic_Analysis/    (names unchanged, 01_… to 11_…)
    customer/   ← EMPTY on purpose (this notebook produced no charts)
  reports/
    SalesPerformanceAnalysis_Data_Analyst.pdf
    website-traffic-analysis_Data_Analyst.pdf
    customer-behavior-analysis-task1-Data_Analyst.pdf
  notebooks/
    Sales_Performance_Analysis_Data_Analyst.ipynb
    website-traffic-analysis_Data_Analyst.ipynb
    customer-behavior-analysis-task1-Data_Analyst.ipynb
src/content/
  01_Sales_Performance_Analysis.md
  02_Website_Traffic_Analysis.md
  03_Customer_Behavior_Analysis.md
```

- The markdown files already link images as `images/sales/01_…png` and `images/traffic/01_…png`. The markdown renderer must **rewrite those relative links to the app's base URL** so they resolve (`import.meta.env.BASE_URL + 'images/…'`) and make every image inside the write-up **open in the same lightbox** as the gallery.
- A prebuild script `scripts/build-assets.mjs` must scan `public/` and generate `src/generated/assets.json` containing, per file: path, byte size (human readable) and, for PNGs, pixel width/height (read the PNG header; no heavy dependency). The UI uses this for download buttons ("PDF · 1.4 MB"), aspect-ratio placeholders (no layout shift) and blur-up loading. If an expected file is missing, the **build must fail with a clear message**, except `images/customer/` which is intentionally empty. Optional files (notebooks) are hidden from the UI if absent.

---

## 3. Tech stack (fixed — do not substitute)

- **Vite + React 18 + TypeScript (strict)**
- **React Router v6 with `HashRouter`** (works on any static host, deep links like `#/sales/gallery/09`)
- **Tailwind CSS v3.4** + CSS variables for theme tokens; **Radix UI** primitives (Dialog, Tabs, Tooltip, DropdownMenu, Popover, ToggleGroup, Slider); `lucide-react` icons
- **Motion** (`framer-motion`) for transitions; respect `prefers-reduced-motion`
- **Recharts** for native charts; **react-zoom-pan-pinch** for image zoom/pan
- **react-markdown + remark-gfm + rehype-slug + rehype-autolink-headings + rehype-highlight** (or Shiki) for write-ups; import md with Vite `?raw`
- **pdfjs-dist** (worker bundled locally, no CDN) for the PDF viewer
- **zustand** (+`persist` to `localStorage`) for UI state; **fuse.js** for search; **cmdk** for the command palette; **jszip** + native `Blob` download for client-side zips
- Self-hosted fonts via `@fontsource`: **Space Grotesk** (headings), **Inter** (body), **JetBrains Mono** (code)
- Tooling: ESLint, Prettier, `vitest` + Testing Library (unit), **Playwright** (smoke e2e: switch project, open lightbox, download link present)
- Package manager: npm. Provide scripts: `dev`, `build` (runs `build-assets` first), `preview`, `lint`, `typecheck`, `test`, `e2e`.

---

## 4. Information architecture & routes

```
#/                              Home — portfolio overview (3 project cards + compare strip)
#/compare                       Side-by-side project comparison
#/:project                      → redirects to #/:project/overview
#/:project/overview             KPIs, summary, key findings, workflow stepper, tech chips
#/:project/gallery              Interactive chart gallery (all images)
#/:project/gallery/:chartId     Gallery with lightbox open on that chart (deep link)
#/:project/story                Guided story mode (chart-by-chart narrated tour)
#/:project/explore              Native interactive charts / tables built from verified numbers
#/:project/writeup              Full rendered markdown, sticky TOC, scroll-spy
#/:project/review               Limitations, defects, code-review findings (filterable)
#/:project/report               In-app PDF viewer + download
#/:project/downloads            Downloads centre
#/about                         About, credits, sources, how it was built
*                               Styled 404 with link home
```

`:project` ∈ `sales | traffic | customer`. Each project tab bar order: Overview · Gallery · Story · Explore · Write-up · Review · Report · Downloads. For `customer`, **Gallery** is replaced by **Notebook Health** (see §10.3) and **Story** is hidden.

---

## 5. Design system

**Feel:** modern analytics product — calm, dense where useful, generous where it matters. Dark by default, full light theme, theme toggle persisted, respects OS setting on first load.

**Tokens (CSS variables, both themes):**

- Dark: bg `#0B0F17`, surface `#111827`, surface-2 `#182033`, border `#243049`, text `#E6EAF2`, muted `#93A0B8`.
- Light: bg `#F6F7FB`, surface `#FFFFFF`, surface-2 `#EEF1F7`, border `#DDE3EE`, text `#0F172A`, muted `#5B6B85`.
- Each project sets `--accent` (amber / cyan / violet from §1) on the project layout root; every highlight, active tab, focus ring, chart series and KPI glow derives from it. Add `--accent-soft` (accent at 12 % alpha) and `--accent-contrast`.
- Radius 14 px cards / 10 px controls; subtle 1 px borders; soft shadows in light, glow-less layered surfaces in dark.
- Type scale: display 40/44, h1 30, h2 22, h3 17, body 15/24, small 13. Numbers use tabular figures.

**Chart images are matplotlib/plotly exports on a white background.** Always show them inside a "paper" frame (white card, rounded, soft shadow) so they look intentional in dark mode. Add an optional, off-by-default **"Dark-adapt charts (experimental)"** toggle using `filter: invert(1) hue-rotate(180deg)`, with a visible note that colours change.

**Motion:** 150–250 ms ease-out; shared-element transition from a gallery card into the lightbox; animated KPI counters (count up once on first view); staggered card reveal; project switch cross-fades while the accent colour animates. Everything disabled under `prefers-reduced-motion`.

**Anti-template rules:** no purple-gradient hero clichés, no stock illustrations, no emoji as icons. Each project hero has its own subtle generative background derived from its accent (e.g. SVG dot-grid / contour lines), no external images.

---

## 6. Global shell (present on every page)

1. **Top bar:** logo/wordmark, **Project Switcher** (segmented control on desktop, dropdown on mobile; shows accent dot + short name; keyboard `1` `2` `3` switches projects), global search button, theme toggle, "Shortcuts ?" button.
2. **Switching keeps context:** if the visitor is on `#/sales/gallery`, switching to traffic lands on `#/traffic/gallery`; if that tab doesn't exist for the target project (e.g. customer has no Gallery) go to its closest equivalent (Notebook Health) and show a one-line toast explaining why.
3. **Command palette (`Ctrl/⌘+K`)** via cmdk: jump to any project/tab, any chart by title, any heading in a write-up, "Download report — <project>", toggle theme, open shortcuts.
4. **Global search** (Fuse.js over: chart titles/captions/insights, write-up headings & paragraphs, review items, glossary terms). Results grouped by project with accent chips; selecting a result deep-links and highlights it.
5. **Keyboard shortcuts overlay (`?`):** `1/2/3` project, `g` gallery, `o` overview, `/` search, `t` theme, `←/→` prev/next in lightbox, `+/-/0` zoom, `f` favourite, `d` download, `c` compare, `Esc` close.
6. **Footer:** owner name/links from `src/site.config.ts` (`OWNER_NAME = "Sanskriti"`, GitHub/LinkedIn/email as empty-string config; hide any link that is empty), credits link, "Last updated" (build date injected by Vite define).
7. **Toasts**, **error boundary** per route, skeleton loaders, and `<title>` / meta description per route (set via a tiny `useDocumentTitle` hook).
8. **Scroll restoration**, focus moved to page `<h1>` on route change (a11y), "skip to content" link.

---

## 7. Home page (`#/`)

- Hero: owner name, one-line positioning ("Three analytics projects — sales, web traffic and customer behaviour"), animated counters for totals computed from the config: **3 projects · 31 charts · 3 PDF reports** (charts = 20 + 11 + 0).
- Three large **project cards** (accent-coloured): title, 1-line summary, 3 key stats, tech chips, chart count, preview mosaic of 3 thumbnails (customer card shows a "Data audit" badge instead of a mosaic), buttons **Open dashboard** and **Download report**.
- **Compare strip:** mini table comparing dataset size, tools, #charts, headline result (links to `#/compare`).
- "Recently viewed" row from persisted state (only if the visitor has viewed something).

## 8. Compare page (`#/compare`)

Table + cards comparing the three projects across: domain, dataset rows × columns, target/question, tools, #visuals, headline result, main limitation, report pages. Sticky first column, horizontally scrollable on mobile, accent-coloured column headers. Values only from §21.

---

## 9. Per-project dashboard — shared tab specs

### 9.1 Overview

- **Header:** project title, subtitle, domain tag, accent glow, buttons: **Download report (PDF)**, **Open report**, **Read write-up**, **Share link** (copies URL).
- **KPI row** (animated cards, each with tooltip "where this comes from" → source cell/section): per project in §10.
- **Key findings** (from md "Consolidated Key Findings" / "Honest headline result"): each finding is a card with a **"See the chart"** button that opens the related image(s) in the lightbox (`relatedCharts` in the manifest). This linking is a core interaction — implement for every finding that has a chart.
- **Workflow stepper:** horizontal (vertical on mobile) steps from the md (e.g. Load → Clean → Explore → Model → Evaluate → Save). Clicking a step scrolls to the matching write-up section.
- **Tools & libraries chips**, **Dataset card** (file name, rows × columns, column table with dtype + description, collapsible).
- **Resume bullets** from md "Resume / Portfolio Summary" with a **Copy** button each and "Copy all". For `customer`, show the md's _safe-to-claim_ bullets by default, and the "add only after running §8" bullets in a collapsed, clearly labelled "Not yet verified" block.
- **Credits & sources** line (see §12).

### 9.2 Gallery (sales, traffic) — the centrepiece

See §11 for the viewer. Page layout: sticky toolbar + grid.

- **Toolbar:** search box, tag filter chips (multi-select, with counts), section filter (follows the md steps), sort (Story order · Title · Favourites first), layout toggle (Masonry / Grid / List with captions), density slider, **Compare** toggle, **Favourites only** toggle, "Download all (ZIP)" button, "Start slideshow" button.
- **Card:** image on paper frame (lazy, blur-up, aspect-ratio from `assets.json`), number badge (`09`), title, 1-line insight, tag chips, hover actions (⭐ favourite, ⤢ open, ⬇ download). Type badge: `Static`, or `Interactive in notebook` for charts that were Plotly in the notebook (sales 02, 09, 10, 11, 12, 13, 14, 15, 16) with tooltip "This was an interactive Plotly chart; the dashboard shows the exported image."
- Empty state for filters with a "Clear filters" action. Count live region for screen readers ("12 of 20 charts").
- **Favourites board:** starred charts persist; a "My board" drawer lets the visitor reorder (drag) and **export the board as a PDF via print stylesheet** or as a ZIP.

### 9.3 Story mode (`#/:project/story`)

Full-screen guided tour: one chart at a time with a narrated panel (heading, 2–4 sentence explanation, "so what" callout, optional annotation highlights that animate in). Controls: prev/next, progress dots, autoplay (6 s) with pause, keyboard arrows, "exit". Narration text comes from the catalogue in §22 (`story` field = `insight` rewritten as a short narrative in the same facts — no new claims). Ends with a recap card listing the recommendations and a CTA to the report.

### 9.4 Explore (native interactive charts)

Rebuild, **from the exact numbers in §21 only**, the charts that can be reproduced faithfully, using Recharts, with tooltips, legend toggling, sort controls and a "View original image" link beside each. Specs per project in §10. Every native chart has: title, subtitle with data source (e.g. "Notebook cell 'Discount Pie Plot'"), a **"Table view"** toggle (accessible data table), **Download CSV** and **Download PNG** (serialise SVG → canvas) buttons.

### 9.5 Write-up

Render the project's markdown. Requirements: sticky **table of contents** with scroll-spy and reading progress bar; heading anchor links; GFM tables wrapped in horizontally scrollable containers with sticky header; code blocks with language label, **Copy** button, line wrap toggle, and collapse for blocks > 25 lines; blockquote/callout styling (the md uses `>` for notes and ⚠️ sections — render ⚠️/✅/❌ status cells as coloured status pills); images → lightbox; internal `#` links work with HashRouter (rewrite them to in-page scrolling, not route changes); estimated reading time; **"Print this page"** with a clean print stylesheet.

### 9.6 Review (limitations & defects)

Data from the md sections: sales §8 _Code Review_, traffic §13 _Critical Review_, customer §6 _Defects_. Show as a filterable list/table: columns #, Issue, Where, Impact/Consequence, Fix. Filters: severity (High/Medium/Low — assign using the rubric in §15), text search. Each item expandable; "Copy fix" button copies the suggested fix. A header card summarises counts by severity. A short, neutral intro sentence: _"Every analysis has caveats. These were identified while auditing the notebook and are listed so results can be interpreted correctly."_
For traffic, add the **"Reported vs reproduced"** panel (see §10.2).

### 9.7 Report (PDF viewer)

- Custom viewer on `pdfjs-dist`: page navigation (prev/next, jump to page input), zoom (fit width, fit page, 50–300 %), thumbnails sidebar (collapsible), continuous scroll with lazy page rendering, keyboard support, text selection, in-document search (highlight matches, next/prev), fullscreen, **Download**, **Open in new tab**, **Print**. Show a loading skeleton and a friendly error with a plain download link if rendering fails. Remember last page per project.
- The page must still be useful on mobile (single column, pinch zoom).

### 9.8 Downloads centre

Cards with icon, file name, type, size (from `assets.json`) and a **download** button (`<a href download>`):

1. **Report PDF** (primary, accent button)
2. **Write-up (.md)** — the source markdown
3. **Notebook (.ipynb)**
4. **All chart images (ZIP)** — built client-side with JSZip from the project's image list (progress bar; hidden for `customer`)
5. **Chart catalogue (CSV/JSON)** — generated client-side from the manifest (id, title, tags, insight)
6. **Everything (ZIP)** — report + notebook + write-up + images
   Plus a **"Download all three reports"** button on the Home page (ZIP built client-side).

---

## 10. Project-specific specs

### 10.1 `sales` — US Superstore (9,994 order lines × 21 columns, 2014–2017)

**KPIs:** 9,994 order lines · 17 sub-categories · 4 regions · 3 segments · 20 visuals · Office Supplies = 60.3 % of order lines · 48 % of lines with no discount · ≈ 7 % of lines with 70–80 % discount.
**Headline banner:** "Discount policy is hurting profit in specific lines; sales are strongly seasonal; Home Office is the most valuable segment per transaction."

**Explore tab (native charts, exact data in §21):**

1. **Category mix** donut: Office Supplies 6,026 · Furniture 2,121 · Technology 1,847 (toggle count/percent).
2. **Sub-category order share** (17 values, horizontal bars sorted, with a "highlight loss-makers" chip that tags Tables, Bookcases, Supplies — a text-based fact from the md, not a computed one).
3. **Discount distribution** donut + bar toggle (12 levels). Click a slice → filter chip "this level = X % of lines". Annotate the 70–80 % slices ("≈ 7 % combined").
4. **Discount ladder:** an interactive bar of mean discount for Binders ≈ 37 %, Machines ≈ 31 %, Tables ≈ 26 %, with a text callout "…the most discounted lines are the weakest on profit" (md finding 3). Values marked ≈.
5. **Segment cards:** Consumer ≈ 1.16 M sales / ≈ 134 k profit; Home Office ≈ 241 avg sales / ≈ 34 avg profit per transaction (toggle Total ↔ Per transaction).
6. **Seasonality calendar:** a 12-cell strip highlighting peak months (Mar, Sep, Nov, Dec) and trough months (Jan, Feb, Oct) — categorical, no invented values.
   Add a **"Recommendations" board** (md §7 table) as cards with the evidence chip linking to the chart.

### 10.2 `traffic` — Website Traffic & Conversion-Rate Prediction (2,000 sessions × 7 columns)

**KPIs:** 2,000 sessions · 6 models benchmarked · hold-out R² 0.22 · 5-fold CV R² 0.258 (mean) · MAPE 2.48 % · 11 visuals. **Honest headline banner:** "Best model explains only ≈ 20–26 % of conversion-rate variance — engagement time (Time on Page, Session Duration) carries most of the signal."

**Explore tab (native charts, exact data in §21):**

1. **Model benchmark:** sortable table + grouped bars. Metric selector (R², RMSE, MAE, MAPE %). Highlight best per metric. Note beside it: "SVR scored R² = −31.58 because it ran on unscaled features and a 0.01-scale target" (md issue 10).
2. **Reported vs reproduced** (important): side-by-side table showing Random Forest **R² 0.1845 / MAPE 2.5041 %** (written summary) vs **0.1550 / 2.5695 %** (executed benchmark) vs **0.22 / 2.48 %** (seeded pipeline), and Gradient Boosting 0.1988 (written) vs 0.1986 (executed). Use amber "mismatch" pills and a one-line explanation. Do not take sides — just show the three sources.
3. **Cross-validation folds:** bar per fold with a mean line at 0.258 (folds: 0.2324, 0.3433, 0.2552, 0.1453, 0.3159).
4. **Feature importance:** horizontal bars, values _≈ read from chart_ (§21), with the "engagement time ≈ 60 %" callout from md §16 and "traffic channel < 6 %".
5. **Correlation with Conversion Rate:** bar chart of the seven exact correlation values from the heatmap (Time on Page 0.23, Session Duration 0.18, Page Views 0.13, Previous Visits 0.11, Traffic Source 0.021, Bounce Rate −0.049), diverging colours. Plus an interactive 7×7 heatmap using the exact values in §21 (hover tooltips).
6. **Overfitting gauge:** train R² ≈ 0.9 vs CV R² ≈ 0.26 (≈ values from learning curve) as two meters with the gap highlighted.
7. **Target ceiling:** a single stacked bar "≈ 88.65 % of rows at the 100 % cap" (md §13 #7) with explanation why plain regression is the wrong formulation.
8. **Dataset profile:** describe-table (exact values) with a column selector that draws a mini range bar (min–25–50–75–max).
   Also a **"Try the corrected approach"** panel: static, read-only code viewer showing md §14 improved pipeline with Copy button (no execution).

### 10.3 `customer` — Customer Behavior Analysis (Alfido Tech, Task 1) — _no charts exist_

This project is different and must be treated honestly: the notebook executed only data loading and profiling; plotting cells failed or never ran; segmentation and churn were **not** performed. **Never generate, mock or imply charts.** Replace Gallery with **Notebook Health**.

**Top banner (always visible on this project, accent-tinted, dismissible per session but returns on reload):**
"Audit project: the source notebook loaded and profiled the data, but its analysis cells were never executed. This dashboard documents what is established, what is broken and how to complete it."

**KPIs:** 250,000 transactions · 13 columns · customer IDs 1–50,000 · churn flag mean 0.2005 (≈ 20 %) · 47,382 missing `Returns` (18.95 %) · 0 duplicate rows.

**Notebook Health tab:**

1. **Execution status board** (md status table): rows = notebook parts; status pills ✅ Executed / ❌ Failed / ⚠️ Written, not run / ⚪ Imported, unused; click a row to expand the real code (from md §4) and real output or traceback.
2. **Objective coverage meter:** three stated objectives (segments, purchase patterns, churn risk) each shown "Not performed" — with a link to the completed script.
3. **Facts established** (md §5, 11 facts) as cards with evidence chips; filter by theme (data quality / customers / money).
4. **Data profile (interactive):** sortable `describe()` table with exact values (§21); `Returns` null bar (47,382 of 250,000); sample rows table (5 rows) with column tooltips.
5. **Imputation impact widget:** reproduces md defect #5 — observed return rate 50.08 % among 202,618 recorded rows; filling 47,382 missing values with the median (=1.0 "returned") gives (0.5008 × 202,618 + 47,382) / 250,000 ≈ **59.5 %**. Provide a toggle "Fill missing as: returned (median) / not returned / unknown (excluded)" and show the resulting rate computed live from these three numbers.
6. **Price × Quantity check widget:** show row 0 (177 × 1 = 177 vs total 2,427) and the bound (max 500 × 5 = 2,500 vs max total 5,350) as a small visual contradiction card.

**Explore tab:** the **Completed analysis script** (md §8) in a full-featured code viewer: file tree-like section outline, syntax highlight, Copy, Download `.py`, and a "What it will produce" checklist (segmentation via K-Means on RFM, purchase patterns, churn classifiers). Label it clearly **"Not run on the real data — no results claimed."** Below it, a "How to reproduce" stepper from md §9.

**Review tab:** the 13 defects from md §6 (same component as other projects).

---

## 11. The Interactive Chart Viewer (build this exceptionally well)

A reusable `<ChartViewer>` used by Gallery, Story, write-up images and finding-links.

**Lightbox (Radix Dialog, full-viewport):**

- Image on paper frame with **zoom/pan** (wheel, drag, pinch, double-click to zoom to 2×, `+`/`−`/`0`, "fit"/"100 %" buttons), minimap when zoomed > 1.5×, smooth inertia.
- **Side panel (collapsible, bottom sheet on mobile):** number + title, tags, **Insight** (the "so what"), **What the chart shows** (caption), **Source** (notebook cell / md section with link to the write-up anchor), **Code that produced it** (short snippet from md, copy button) when available, and **Related findings** (links to Overview findings).
- **Actions:** ⭐ favourite, ⬇ download PNG, 📋 copy image to clipboard (`ClipboardItem`, graceful fallback), 🔗 copy deep link, ⛶ fullscreen, ⇄ compare, ▶ slideshow, ℹ toggle panel.
- **Navigation:** prev/next arrows (keyboard + swipe), filmstrip of thumbnails at the bottom that respects the active gallery filters, position counter "09 / 20". Preload neighbours.
- **Annotations/hotspots:** each chart may define `annotations: [{x, y, label, text}]` with `x,y` as 0–1 fractions of the image. Render numbered pulsing markers that scale with zoom; hover/focus shows a tooltip card; a "Show annotations" toggle (default on). **Place annotations only where you can verify the target visually in the browser**; use the facts in §22 for text. Aim for 1–3 per chart for the ones marked ★ in §22; skip otherwise.
- **Compare mode:** pick two charts → side-by-side with synchronised zoom/pan (lock toggle), or **overlay slider** (swipe divider) when aspect ratios are similar. Useful pairs to pre-suggest: sales 05↔04 (discount vs profit), sales 15↔16 (segment sales vs profit), traffic 05↔06 (two heatmaps), traffic 09↔10 (actual-vs-pred vs errors).
- **Focus trap, Esc to close, restore focus, `aria-label`s, `alt` text from the catalogue.**
- URL syncs to `#/:project/gallery/:chartId` so every chart is linkable.

**Slideshow/presentation mode:** fullscreen, big caption bar, arrow keys, auto-advance with pause, hides UI chrome after 3 s idle.

---

## 12. Credits, attribution & about

The source notebooks carry third-party credits that must not be dropped: the **traffic** notebook header reads "Author: Girish Shenoy"; the **sales** notebook ends with "Thanks: Juhi Badiyani, Alaa Sedeeq, Deepak Mittal". Add to each project config a `credits` array and a `role` string (e.g. "Analysis review, documentation and dashboard"), and render them in a **"Credits & sources"** block on Overview and in `#/about`, with dataset names (US Superstore; Kaggle "website-traffic"; Kaggle "customer-behavior-analysis" / Alfido Tech task). The `About` page also lists the stack, the build date, and a short "How this dashboard was built" paragraph. Keep this configurable in `src/site.config.ts` so the owner can edit wording.

---

## 13. Extra features (things the brief may have missed — include all)

1. **Glossary tooltips** wherever terms appear in UI text: R², RMSE, MAE, MAPE, adjusted R², cross-validation, overfitting, residual, feature importance, churn, RFM, K-Means, seasonality, discount, profit margin, imbalanced target. 1–2 sentence plain-English definitions, dotted underline, accessible popover.
2. **"Explain this chart" collapsible** under each lightbox: _Read it like this_ (axes/encodings, 2 bullets) + _Watch out for_ (a caveat from the review lists, where one applies — e.g. sales 03 title mislabels order lines as sales; traffic 08 uses the wrong predictions; sales 18 title says 2014–2018).
3. **Data-quality badges** on charts with known caveats: `⚠ Caveat` chip linking to the relevant review item.
4. **Shareable deep links** everywhere + "Copy link" buttons; Open Graph/Twitter meta in `index.html` (static title/description/theme-color).
5. **PWA-lite offline support:** a small service worker (via `vite-plugin-pwa`, `generateSW`, precache the app shell + all images + PDFs) and a web manifest so it installs and works offline. Add an "Available offline" indicator in the footer once precache completes.
6. **Print stylesheet** for Overview, Write-up and Review pages.
7. **Persisted preferences:** theme, density, layout, favourites, last tab, last PDF page, dark-adapt toggle, reduced-motion override.
8. **Reading/exploration progress:** per project "You've viewed 7 / 20 charts" ring on the project switcher (persisted).
9. **Feedback-free analytics:** none. Add a `docs/PRIVACY.md` line saying the site makes no network requests.
10. **Empty/edge states** designed (no results, image failed to load → retry button + placeholder with file name, PDF failed).
11. **Mobile-first behaviours:** bottom tab bar for project tabs, bottom-sheet insight panel, swipe between charts, large tap targets (≥ 44 px).
12. **Internationalisation-ready strings** in one `src/content/strings.ts` (English only for now).
13. **Easter-egg-free, tasteful:** subtle "Press ? for shortcuts" hint on first visit only.

---

## 14. Performance, accessibility, quality bars

- **Lighthouse (mobile, production build):** Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90.
- Route-level code splitting (`React.lazy`); `pdfjs-dist`, `jszip`, Recharts and the markdown stack are lazy-loaded only when their tab/feature opens. Initial JS (gzipped) under ~180 KB for the Home route.
- Images: `loading="lazy"`, `decoding="async"`, explicit `width/height` from `assets.json`, blur-up placeholder (CSS-only tinted skeleton is fine — do **not** re-encode or alter the originals; the download button must serve the original PNG bytes).
- WCAG 2.2 AA: colour contrast checked in both themes for each accent, visible focus rings, all interactive elements keyboard reachable, Radix semantics preserved, charts have text alternatives (the catalogue `alt` + data-table toggle), no information conveyed by colour alone (status pills carry icon + text).
- No layout shift (CLS < 0.05). Test at 320 px width: no horizontal page scroll.
- Zero console errors/warnings in production build.

---

## 15. Data-integrity rules (apply everywhere)

- Numbers displayed come from §21/§22 or the md files verbatim. Marked _≈ read from chart_ values must display with "≈" and never be used to compute further derived numbers.
- Do not compute new statistics from approximations. The only permitted derived figure is the imputation-impact widget (§10.3), which uses three exact numbers.
- Use the md's own corrections: sales chart 03 is **order lines**, not sales value (show title "Order lines per sub-category"); sales chart 18 spans **2014–2017**; traffic chart 08 is based on the wrong predictions (flag it).
- Severity rubric for Review items (apply consistently): **High** = invalidates a conclusion or crashes the run; **Medium** = misleading or inflates/deflates a metric; **Low** = cosmetic, deprecation, or style.

---

## 16. File structure

```
.
├─ PROMPT.md                     (this file)
├─ docs/ DECISIONS.md PRIVACY.md screenshots/
├─ scripts/build-assets.mjs
├─ public/ (images, reports, notebooks — see §2)
├─ src/
│  ├─ main.tsx  App.tsx  routes.tsx  site.config.ts
│  ├─ generated/assets.json              (created by script, git-ignored or committed)
│  ├─ content/ 01_…md 02_…md 03_…md  strings.ts glossary.ts
│  ├─ data/
│  │  ├─ projects.ts                     (project configs, KPIs, findings, credits)
│  │  ├─ charts.sales.json  charts.traffic.json   (catalogue from §22)
│  │  ├─ review.sales.json  review.traffic.json  review.customer.json  (parsed/curated from md)
│  │  └─ numbers.ts                      (all exact data from §21, typed, with source refs)
│  ├─ components/
│  │  ├─ shell/ (TopBar, ProjectSwitcher, CommandPalette, ShortcutsDialog, Footer, ThemeToggle)
│  │  ├─ viewer/ (ChartViewer, Lightbox, ZoomPane, AnnotationLayer, CompareView, Filmstrip, InsightPanel)
│  │  ├─ gallery/ (GalleryToolbar, ChartCard, MasonryGrid, FavouritesBoard)
│  │  ├─ story/ (StoryPlayer)
│  │  ├─ explore/ (native chart components, DataTable, CodeViewer)
│  │  ├─ writeup/ (MarkdownView, Toc, ScrollSpy)
│  │  ├─ review/ (ReviewTable, SeverityFilter, ReportedVsReproduced)
│  │  ├─ report/ (PdfViewer, Thumbnails, PdfSearch)
│  │  ├─ downloads/ (DownloadCard, ZipBuilder)
│  │  └─ ui/ (Button, Card, Badge, Tooltip, Tabs, KpiCard, GlossaryTerm, Toast…)
│  ├─ pages/ (Home, Compare, ProjectLayout, Overview, Gallery, Story, Explore, Writeup, Review, Report, Downloads, NotebookHealth, About, NotFound)
│  ├─ store/ (ui.ts, favourites.ts, progress.ts)
│  ├─ hooks/ lib/ styles/
└─ tests/ (unit + e2e)
```

### Core types

```ts
type ProjectSlug = "sales" | "traffic" | "customer";

interface Chart {
  id: string; // "01".."20" (unique within project)
  file: string; // "images/sales/01_category_distribution_pie.png"
  title: string;
  section: string; // maps to md section, e.g. "5.5 Product category analysis"
  tags: string[];
  caption: string; // what the chart shows
  insight: string; // the so-what
  story?: string; // short narrated version for Story mode
  alt: string;
  interactiveInNotebook?: boolean;
  caveat?: { text: string; reviewItemId?: string };
  codeSnippet?: { lang: "python"; code: string };
  relatedFindings?: string[];
  annotations?: { x: number; y: number; label: string; text: string }[];
  mdAnchor?: string; // heading slug in the write-up
}

interface ProjectConfig {
  slug: ProjectSlug;
  name: string;
  short: string;
  accent: string;
  summary: string;
  domain: string;
  tools: string[];
  kpis: { label: string; value: string; hint?: string; source?: string }[];
  headline: string;
  findings: { id: string; text: string; charts?: string[] }[];
  recommendations?: {
    area: string;
    text: string;
    evidence: string;
    charts?: string[];
  }[];
  workflow: { title: string; anchor: string }[];
  report: { file: string; pages: number };
  notebook?: string;
  markdown: string;
  credits: string[];
  role: string;
}
```

---

## 17. Deployment

Static build to `dist/`. Provide `vite.config.ts` with `base: './'` so it works from any sub-path, plus ready-to-use configs for **GitHub Pages** (workflow `.github/workflows/deploy.yml`), **Netlify** (`netlify.toml`) and **Vercel** (`vercel.json`). README includes run/build/deploy steps and how to swap in new images/PDFs (rerun `npm run build`).

---

## 18. Milestones (verify each in the browser before moving on)

1. **Scaffold & system:** Vite/TS/Tailwind, tokens, themes, fonts, shell, router, project switcher, asset script, `assets.json`, 404.
2. **Data layer:** `projects.ts`, `numbers.ts`, catalogue JSONs from §22, review JSONs parsed from md (write a one-off script and **commit its output**; keep it reproducible).
3. **Viewer:** Lightbox, zoom/pan, filmstrip, side panel, deep links, favourites, download/copy actions.
4. **Gallery + Story + Compare view + annotations.**
5. **Overview + KPIs + findings→chart linking + Home + Compare page.**
6. **Write-up renderer** (TOC, scroll-spy, link rewriting, code copy, status pills).
7. **Explore tabs** — sales, traffic native charts; customer Notebook Health widgets.
8. **Review tab + Reported-vs-reproduced.**
9. **PDF viewer + Downloads centre (ZIP builders).**
10. **Search, command palette, shortcuts, glossary tooltips, print styles.**
11. **PWA/offline, performance pass, a11y pass, Lighthouse run, e2e tests, README, walkthrough.**

---

## 19. Acceptance checklist (all must pass)

- [ ] Switching between the three projects works from the top bar and with keys `1/2/3`, preserving the current tab when possible.
- [ ] All 20 + 11 images load, open in the lightbox, zoom/pan, navigate with keys/swipe, deep-link, favourite, download (original bytes), copy to clipboard.
- [ ] Compare mode (side-by-side and slider) works for any two charts of the same project.
- [ ] Story mode plays through every chart for sales and traffic with narration and annotations.
- [ ] Each Overview finding that has related charts opens them in the lightbox.
- [ ] Native charts render from exact numbers; each has table view, CSV and PNG export.
- [ ] Traffic shows **Reported vs reproduced** correctly; sales shows the corrected labels (03 = order lines, 18 = 2014–2017).
- [ ] Customer project shows **no charts**, the audit banner, Notebook Health widgets and the script viewer; nothing fabricated.
- [ ] PDF viewer opens all three reports (15 / 25 / 10 pages), search/zoom/thumbnails work; Download gives the exact PDF.
- [ ] Downloads centre: every card works; ZIP builders produce correct archives.
- [ ] Write-ups render completely (tables, code, status pills, images → lightbox, TOC scroll-spy).
- [ ] Search + command palette find charts, headings and review items.
- [ ] Dark/light, mobile (375 px) and desktop (1920 px) screenshots committed; no horizontal scroll at 320 px.
- [ ] Lighthouse and a11y bars of §14 met; zero console errors; works offline after first load.
- [ ] `npm run build && npm run preview` works with no environment variables or network access (except fetching nothing at runtime).

---

## 20. Things the agent must NOT do

- Do not add a backend, auth, analytics, comments, or any third-party runtime request.
- Do not regenerate, recolour, crop or compress the provided images; do not create substitute charts for the customer project.
- Do not state any result for the customer project beyond md §5 facts.
- Do not claim the sales/traffic models or insights are production-grade; keep the md's tone ("Honest headline result").
- Do not rename provided files; do not silently change numbers.

---

# APPENDICES

## 21. Verified numbers (single source of truth — put in `src/data/numbers.ts` with source refs)

### 21.1 Sales (US Superstore, `df.shape` = 9,994 × 21; 11 columns kept after cleaning)

`describe()` (Sales / Discount / Profit / Quantity):

| stat  |      Sales | Discount |     Profit | Quantity |
| ----- | ---------: | -------: | ---------: | -------: |
| count |       9994 |     9994 |       9994 |     9994 |
| mean  | 229.858001 | 0.156203 |  28.656896 | 3.789574 |
| std   | 623.245101 | 0.206452 | 234.260108 | 2.225110 |
| min   |      0.444 |        0 |  −6599.978 |        1 |
| 25%   |      17.28 |        0 |    1.72875 |        2 |
| 50%   |      54.49 |      0.2 |     8.6665 |        3 |
| 75%   |     209.94 |      0.2 |     29.364 |        5 |
| max   |   22638.48 |      0.8 |   8399.976 |       14 |

Category order lines: Office Supplies 6,026 (60.3 %) · Furniture 2,121 (21.2 %) · Technology 1,847 (18.5 %).

Sub-category share of **order lines** (chart 03, %): Binders 15.2 · Paper 13.7 · Furnishings 9.58 · Phones 8.9 · Storage 8.47 · Art 7.96 · Accessories 7.75 · Chairs 6.17 · Appliances 4.66 · Labels 3.64 · Tables 3.19 · Envelopes 2.54 · Bookcases 2.28 · Fasteners 2.17 · Supplies 1.9 · Machines 1.15 · Copiers 0.68. (Sum ≈ 99.94; show as given.)

Discount level share of lines (chart 11, %): 0 % → 48 · 20 % → 36.6 · 70 % → 4.18 · 80 % → 3 · 30 % → 2.27 · 40 % → 2.06 · 60 % → 1.38 · 10 % → 0.941 · 50 % → 0.66 · 15 % → 0.52 · 32 % → 0.27 · 45 % → 0.11. Histogram (chart 12): ≈ 4,800 lines at 0 %, ≈ 3,650 at 20 % _(≈ read from chart)_.

Mean discount by sub-category _(≈ read from chart 05)_: Binders ≈ 0.37 · Machines ≈ 0.31 · Tables ≈ 0.26 · Bookcases ≈ 0.21.

Segments (md §6): Consumer ≈ 1.16 M sales / ≈ 134 k profit; Home Office ≈ 241 average sales / ≈ 34 average profit per transaction; Corporate sits between (≈ 0.71 M sales, ≈ 92 k profit _read from chart_). Regions: Central lowest average profit ≈ 17; South highest average ticket; West & East lead profit per line. Top city sales _(≈ read from treemap)_: New York City ≈ 256 k · Los Angeles ≈ 175 k · Seattle ≈ 119 k · San Francisco ≈ 112 k · Philadelphia ≈ 109 k.

### 21.2 Traffic (2,000 sessions × 7 columns; no nulls, no duplicates)

`describe()`:

| stat | Page Views | Session Duration | Bounce Rate | Time on Page | Previous Visits | Conversion Rate |
| ---- | ---------: | ---------------: | ----------: | -----------: | --------------: | --------------: |
| mean |       4.95 |             3.02 |        0.28 |         4.03 |            1.98 |            0.98 |
| std  |       2.18 |             3.10 |        0.16 |         2.89 |            1.43 |            0.07 |
| min  |       0.00 |             0.00 |        0.01 |         0.07 |            0.00 |            0.34 |
| 25%  |       3.00 |             0.82 |        0.16 |         1.94 |            1.00 |            1.00 |
| 50%  |       5.00 |             1.99 |        0.27 |         3.32 |            2.00 |            1.00 |
| 75%  |       6.00 |             4.20 |        0.39 |         5.41 |            3.00 |            1.00 |
| max  |      14.00 |            20.29 |        0.84 |        24.80 |            9.00 |            1.00 |

Traffic source counts _(≈ read from chart 02)_: Organic ≈ 785 · Paid ≈ 430 · Referral ≈ 300 · Social ≈ 270 · Direct ≈ 215.

**Executed benchmark (80/20 split, 400-row test set):**

| Model                    |       R² | MSE |   RMSE |    MAE |  MAPE % |
| ------------------------ | -------: | --: | -----: | -----: | ------: |
| Ridge Regression         |   0.1094 |   0 | 0.0005 | 0.0003 |  3.5428 |
| Lasso Regression         |  −0.0073 |   0 | 0.0006 | 0.0003 |  3.4094 |
| Random Forest            |   0.1550 |   0 | 0.0005 | 0.0002 |  2.5695 |
| Gradient Boosting        |   0.1986 |   0 | 0.0005 | 0.0002 |  2.5824 |
| XGBoost                  |   0.1600 |   0 | 0.0005 | 0.0002 |  2.5572 |
| Support Vector Regressor | −31.5826 |   0 | 0.0032 | 0.0032 | 31.7401 |

**Written "rationale" table (differs for RF/GB):** Random Forest R² 0.1845, RMSE 0.0005, MAE 0.0002, MAPE 2.5041 · Gradient Boosting R² 0.1988, MAPE 2.5815 (other rows as above).

**Final seeded Random Forest pipeline:** R² 0.22 · MSE 2.4450e-07 · RMSE 0.000494 · MAE 0.000218 · MAPE 2.48 % · adjusted R² 0.2051 · Shapiro–Wilk p = 0.00000 · median absolute error 0.000. **5-fold CV R²:** 0.2324487, 0.34325989, 0.25516903, 0.14533311, 0.31594597 → mean 0.258.

**Correlation matrix** (order: Page Views, Session Duration, Bounce Rate, Traffic Source, Time on Page, Previous Visits, Conversion Rate):

```
PV    1      -0.013  0.03    -0.036  0.024   0.029   0.13
SD   -0.013  1      -0.016   0.017  -0.014  -0.026   0.18
BR    0.03  -0.016   1       0.0078  0.039  -0.016  -0.049
TS   -0.036  0.017   0.0078  1       0.021  -0.039   0.021
ToP   0.024 -0.014   0.039   0.021   1      -0.029   0.23
PrV   0.029 -0.026  -0.016  -0.039  -0.029   1       0.11
CR    0.13   0.18   -0.049   0.021   0.23    0.11    1
```

**Feature importance, Random Forest** _(≈ read from chart 07)_: Time on Page ≈ 0.30 · Session Duration ≈ 0.29 · Bounce Rate ≈ 0.17 · Page Views ≈ 0.12 · Previous Visits ≈ 0.06 · each Traffic Source level ≈ 0.01–0.015. Learning curve _(≈ chart 11)_: training R² ≈ 0.9, CV R² ≈ 0.26 at full size. Target ceiling: ≈ 88.65 % of rows at the cap (md §13 #7).

### 21.3 Customer (250,000 × 13; file `ecommerce_customer_data_large.csv`)

Columns: Customer ID, Purchase Date, Product Category, Product Price, Quantity, Total Purchase Amount, Payment Method, Customer Age, Returns, Customer Name, Age, Gender, Churn.

| stat |  Customer ID | Product Price | Quantity | Total Purchase Amount | Customer Age |
| ---- | -----------: | ------------: | -------: | --------------------: | -----------: |
| mean | 25017.632092 |    254.742724 | 3.004936 |           2725.385196 |    43.798276 |
| std  | 14412.515718 |    141.738104 | 1.414737 |           1442.576095 |    15.364915 |
| min  |            1 |            10 |        1 |                   100 |           18 |
| 25%  |        12590 |           132 |        2 |                  1476 |           30 |
| 50%  |        25011 |           255 |        3 |                  2725 |           44 |
| 75%  |     37441.25 |           377 |        4 |                  3975 |           57 |
| max  |        50000 |           500 |        5 |                  5350 |           70 |

Nulls: only `Returns` — 47,382 (18.95 %); recorded Returns mean 0.5008 over 202,618 rows; Churn mean 0.20052; duplicates 0; `Age` ≡ `Customer Age`.
Sample rows (`head()`): (44605, 2023-05-03 21:30:02, Home, 177, 1, 2427, PayPal) · (44605, 2021-05-16 13:57:44, Electronics, 174, 3, 2448, PayPal) · (44605, 2020-07-13 06:16:57, Books, 413, 1, 2345, Credit Card) · (44605, 2023-01-17 13:14:36, Electronics, 396, 3, 937, Cash) · (44605, 2021-05-01 11:29:27, Books, 259, 4, 2598, PayPal).
Execution status: data loading / `info()` / `describe()` / null counts → executed ✅; `sns.histplot(df['column_name'])` → failed `KeyError: 'column_name'` ❌; cleaning, EDA, behaviour insights, correlation & scatter, summary printout → written, never run ⚠️; `StandardScaler`, `KMeans` → imported, unused ⚪.

---

## 22. Chart catalogue (convert to `charts.sales.json` / `charts.traffic.json`; extend `alt`, `story`, `codeSnippet`, `mdAnchor` from the md files; ★ = add annotations)

### 22.1 Sales (`images/sales/…`)

| id  | file                                                  | title                                          | tags                        | insight (use verbatim facts)                                                                                                                                                    |
| --- | ----------------------------------------------------- | ---------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | `01_category_distribution_pie.png`                    | Category distribution (order lines)            | category, mix               | Office Supplies 60.3 %, Furniture 21.2 %, Technology 18.5 % of order lines — volume is dominated by Office Supplies.                                                            |
| 02  | `02_sunburst_category_subcategory.png` ★              | Category → sub-category sunburst               | category, hierarchy         | Shows which sub-category belongs to which category; Technology is led by Phones, Furniture by Chairs and Tables. _(interactive in notebook)_                                    |
| 03  | `03_subcategory_pie_order_counts.png` ★               | Order lines per sub-category                   | sub-category, mix, caveat   | Binders 15.2 % and Paper 13.7 % lead order counts; Copiers 0.68 % and Machines 1.15 % are rarest. **Caveat:** the notebook titled this "Total Sales" but it counts order lines. |
| 04  | `04_total_and_mean_profit_sales_by_subcategory.png` ★ | Total & mean profit and sales per sub-category | profit, sales, sub-category | Tables, Bookcases and Supplies are unprofitable overall; Machines have high sales but very little profit; Copiers have the highest mean profit.                                 |
| 05  | `05_mean_discount_by_subcategory.png` ★               | Mean discount per sub-category                 | discount, sub-category      | The most discounted lines (Binders ≈ 37 %, Machines ≈ 31 %, Tables ≈ 26 %) are the weakest on profit; Copiers are discounted far less.                                          |
| 06  | `06_subcategory_orders_by_region.png`                 | Sub-category order counts by region            | region, sub-category        | West and East lead in order counts across most sub-categories; South is lowest.                                                                                                 |
| 07  | `07_avg_sales_profit_by_region.png` ★                 | Average sales & profit by region               | region, profit              | Central has the lowest average profit (≈ 17); South has the highest average ticket; West and East lead on profit per line.                                                      |
| 08  | `08_avg_sales_profit_by_state_per_region.png`         | Average sales & profit by state, per region    | state, region, outliers     | Wyoming and Vermont show very high average sales driven by few large orders; several states (e.g. Ohio, Pennsylvania, Illinois, Texas, Colorado) average a loss.                |
| 09  | `09_citywise_sales_treemap.png`                       | City-wise sales treemap                        | city, state, geography      | Revenue is concentrated in a few metros — New York City, Los Angeles, Seattle, San Francisco, Philadelphia. _(interactive in notebook)_                                         |
| 10  | `10_state_sales_vs_profit_scatter.png` ★              | State sales vs profit                          | state, profit               | Two high-sales states earn ≈ 70 k+ profit, while several large-sales states sit below zero (one at ≈ 170 k sales shows ≈ −25 k). _(interactive in notebook)_                    |
| 11  | `11_discount_level_pie.png` ★                         | Discount level mix                             | discount                    | 48 % of lines have no discount, 36.6 % have 20 %, and ≈ 7 % have 70–80 % discounts that wipe out margin. _(interactive in notebook)_                                            |
| 12  | `12_discount_histogram.png`                           | Discount histogram                             | discount                    | Two spikes dominate: 0 % (≈ 4,800 lines) and 20 % (≈ 3,650 lines); a long tail runs to 80 %. _(interactive in notebook)_                                                        |
| 13  | `13_sales_distribution_per_discount_level.png`        | Sales distribution per discount level          | discount, distribution      | At every discount level most lines are small-ticket with right-skewed tails; high-discount levels (70 %, 80 %) are almost all low-value lines. _(interactive in notebook)_      |
| 14  | `14_segment_sales_treemap.png`                        | Segment sales treemap                          | segment                     | Consumer is the largest segment, then Corporate, then Home Office.                                                                                                              |
| 15  | `15_segment_sales_bars.png`                           | Segment sales: total vs average                | segment, sales              | Consumer leads in total sales (≈ 1.16 M) but Home Office has the highest average sales per transaction (≈ 241).                                                                 |
| 16  | `16_segment_profit_bars.png`                          | Segment profit: total vs average               | segment, profit             | Consumer leads in total profit (≈ 134 k) but Home Office has the highest average profit per transaction (≈ 34).                                                                 |
| 17  | `17_sales_vs_profit_by_segment_scatter.png` ★         | Sales vs profit by segment                     | segment, outliers           | Profit grows with sales, but a few extreme orders deviate — a ≈ 22.6 k Home Office sale shows a loss.                                                                           |
| 18  | `18_avg_sales_profit_over_time.png`                   | Average sales & profit over time               | time-series, caveat         | Daily average line value is very spiky; the notebook title says 2014–2018 but data ends in 2017.                                                                                |
| 19  | `19_monthly_sales_by_year.png` ★                      | Monthly sales by year                          | seasonality, time-series    | Peaks in March, September, November, December; troughs in January, February, October; sales grow every year with 2017 strongest.                                                |
| 20  | `20_monthly_sales_by_segment.png`                     | Monthly sales by segment                       | seasonality, segment        | Consumer drives the seasonal peaks; Corporate and Home Office are steadier, with a slight January dip.                                                                          |

### 22.2 Traffic (`images/traffic/…`)

| id  | file                                      | title                                 | tags                       | insight                                                                                                                                                                                                    |
| --- | ----------------------------------------- | ------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | `01_page_views_distribution.png`          | Distribution of page views            | distribution, eda          | Roughly bell-shaped, centred near 4–5 views (mean 4.95), range 0–14.                                                                                                                                       |
| 02  | `02_traffic_source_counts.png`            | Traffic source counts                 | traffic-source, eda        | Organic is the largest source (≈ 785), then Paid, Referral, Social and Direct.                                                                                                                             |
| 03  | `03_session_duration_histogram.png`       | Session duration histogram            | distribution, eda          | Strongly right-skewed: most sessions are short (mean 3.02, max 20.29).                                                                                                                                     |
| 04  | `04_session_duration_vs_conversion.png` ★ | Session duration vs conversion rate   | conversion, target, caveat | Most points sit on a ceiling at the maximum conversion value; lower conversion appears mostly in shorter sessions.                                                                                         |
| 05  | `05_corr_heatmap_label_encoded.png`       | Correlation heatmap (default colours) | correlation, caveat        | Predictors are nearly uncorrelated with each other; Time on Page (0.23) and Session Duration (0.18) correlate most with conversion. Traffic Source is label-encoded, so its correlation is not meaningful. |
| 06  | `06_corr_heatmap_coolwarm.png`            | Correlation heatmap (coolwarm)        | correlation                | Same matrix, clearer palette: Page Views 0.13, Previous Visits 0.11, Bounce Rate −0.049.                                                                                                                   |
| 07  | `07_rf_feature_importance.png` ★          | Random Forest feature importance      | model, importance          | Time on Page and Session Duration dominate (≈ 60 % combined); traffic-source levels each contribute very little.                                                                                           |
| 08  | `08_rf_residual_plot.png` ★               | Residual plot                         | model, residuals, caveat   | **Caveat:** plotted against predictions left over from the last benchmark model (SVR), hence the single vertical column — not a valid RF diagnostic.                                                       |
| 09  | `09_rf_actual_vs_predicted.png`           | Actual vs predicted                   | model, evaluation          | Predictions cluster in a narrow band near the top; the model cannot separate low-conversion sessions well.                                                                                                 |
| 10  | `10_rf_error_distribution.png`            | Distribution of prediction errors     | model, errors              | Errors are sharply peaked around zero with a few large outliers (±0.003).                                                                                                                                  |
| 11  | `11_rf_learning_curve.png` ★              | Learning curve                        | model, overfitting         | Training R² ≈ 0.9 versus CV R² ≈ 0.26 — a large train/validation gap (overfitting); CV improves slowly with more data.                                                                                     |

**Review items:** parse sales md §8 (10 items), traffic md §13 (15 items), customer md §6 (13 items) into `review.*.json` with fields `{id, issue, where, impact, fix, severity}`, applying the §15 rubric, and keep the md wording for `issue`/`fix`.

---

_End of prompt. Build it, verify it in the browser, and finish with the Walkthrough artifact._
