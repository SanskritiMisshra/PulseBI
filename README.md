# PulseBI — Analyst Portfolio Dashboard

A static, frontend-only analytics portfolio dashboard showcasing three data-analyst projects by **Sanskriti**, styled with the **Corbel** glassmorphism + tactile-tile design system and zero runtime network calls.

## Projects Included

| Project | Slug | Visuals | Focus |
| :--- | :--- | ---: | :--- |
| **Sales Performance Analysis — US Superstore** | `sales` | 20 PNGs | Retail EDA, discount margin leaks, regional & segment profitability, seasonality |
| **Website Traffic Analysis & Conversion Prediction** | `traffic` | 11 PNGs | 6-regressor benchmark, RF Pipeline, feature importance, target-cap & overfitting audit |
| **Customer Behavior Analysis — Alfido Tech Task 1** | `customer` | 0 (Audit) | Honest execution audit, 11 verified facts, 13 defects, live Returns imputation calculator, completion script |

## Commands

```bash
# Install dependencies (npm or pnpm)
pnpm install

# Start development server (runs build-assets first)
pnpm dev

# Production build (asset manifest + strict TypeScript + Vite static bundle + PWA)
pnpm build

# Preview production build locally
pnpm preview

# Quality checks
pnpm typecheck
pnpm lint
pnpm test
pnpm e2e
```

## Updating Assets (Images, PDFs, Notebooks)

1. **Chart PNGs:** Place PNGs in `public/images/sales/` and `public/images/traffic/` (`public/images/customer/` is intentionally empty).
2. **Report PDFs:** Place the three PDFs in `public/reports/`:
   - `SalesPerformanceAnalysis_Data_Analyst.pdf`
   - `website-traffic-analysis_Data_Analyst.pdf`
   - `customer-behavior-analysis-task1-Data_Analyst.pdf`
3. **Notebooks (optional):** Place `.ipynb` files in `public/notebooks/` — cards appear automatically in the Downloads centre when present.
4. Re-run `pnpm build` (or `npm run build`) to regenerate `src/generated/assets.json` with exact file sizes and PNG dimensions.

## Deployment

`vite.config.ts` uses `base: './'` and `HashRouter`, so the built `dist/` folder deploys cleanly to any static host or subpath:
- **GitHub Pages:** workflow template at `docs/github-pages-deploy.yml` (move to `.github/workflows/deploy.yml` on GitHub to auto-deploy)
- **Netlify:** `netlify.toml`
- **Vercel:** `vercel.json`
