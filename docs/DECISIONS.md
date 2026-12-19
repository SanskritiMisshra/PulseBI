# Architectural & Implementation Decisions — PulseBI

1. **Corbel Visual Language × Project.md Architecture**
   - Adopted the Corbel design system (`corbel-sales-dashboard.tsx` primitives extracted into `src/components/ui/corbel-primitives.tsx`): ambient drifting mesh background, floating vertical/bottom pill dock, dual-layer stretching clip-path `PillTabs`, `RiseTitle` mask heading reveal, solid tinted KPI tiles, high-contrast `.cb-ocean` callouts, `Sheet` floating drawers, and circular `startViewTransition` theme wipe.
   - Replaced all sample shop data and external/Unsplash assets with 100 % verified project figures and local PNGs from `Project.md` §21–§22 and the three source markdown files.

2. **Motion Library (`motion` v12)**
   - Installed `motion` (`motion/react`), the official Framer Motion v12 package used by the Corbel primitives, supporting `MotionConfig reducedMotion` and `useReducedMotion`.

3. **Package Manager & Node Environment**
   - The local Windows environment runs `node v24.11.0` with `pnpm 10.28.0` (`D:\npm.cmd` is missing its bundled `node_modules/npm` directory). All scripts in `package.json` (`dev`, `build`, `preview`, `lint`, `typecheck`, `test`, `e2e`) are standard and compatible with both `npm` and `pnpm`.

4. **Missing Report PDFs & Optional Notebooks**
   - All 31 required chart PNGs (20 Sales + 11 Traffic; 0 Customer intentionally) are extracted from `project_images.zip` into `public/images/` and strictly verified at build time by `scripts/build-assets.mjs` (the build fails if any required PNG is missing).
   - The 3 report PDFs (`public/reports/*.pdf`) and 3 `.ipynb` notebooks (`public/notebooks/*.ipynb`) were not present in the workspace root. `scripts/build-assets.mjs` emits a clear warning when PDFs are absent (or fails strictly when `STRICT_REPORTS=1` is set), and the Report Viewer / Downloads Centre display an honest drop-in instruction state + Print-to-PDF fallback until the PDFs are copied into `public/reports/`. Optional `.ipynb` downloads are automatically hidden when absent (per §2).

5. **Strict Data Integrity**
   - Every value marked `≈` in `Project.md` §21 renders with `≈` and is never used for further derived calculations.
   - The sole live derived calculation is Customer's Returns Imputation Impact widget (`(0.5008 × 202,618 + 47,382) / 250,000 ≈ 59.54 %`), computed strictly from the three exact numbers in §21.3.
   - Customer has zero charts and never renders mock/substitute visuals; Gallery is replaced by Notebook Health and Story mode is hidden.

6. **Static & Offline Architecture**
   - Uses `HashRouter`, `base: './'`, bundled `pdfjs-dist` worker via Vite `?url`, self-hosted `@fontsource` fonts, and `vite-plugin-pwa` (`generateSW`) so `dist/` works completely offline from any static host or subpath.
