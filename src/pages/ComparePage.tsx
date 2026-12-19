import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PROJECTS_LIST } from "@/data/projects";
import { Land, RiseTitle } from "@/components/ui/corbel-primitives";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const ROWS: {
  label: string;
  render: (slug: "sales" | "traffic" | "customer") => string;
}[] = [
  {
    label: "Domain",
    render: (s) =>
      s === "sales"
        ? "Retail / Sales Analytics (EDA)"
        : s === "traffic"
          ? "Web Analytics / Regression ML"
          : "E-Commerce / Data Quality Audit",
  },
  {
    label: "Dataset (rows × cols)",
    render: (s) =>
      s === "sales"
        ? "9,994 order lines × 21 cols (11 kept)"
        : s === "traffic"
          ? "2,000 sessions × 7 cols"
          : "250,000 transactions × 13 cols",
  },
  {
    label: "Target / Core Question",
    render: (s) =>
      s === "sales"
        ? "What sells, where, to whom, how discounts impact profit, and seasonality (2014–2017)"
        : s === "traffic"
          ? "Predict Conversion Rate from 6 visitor behaviour & channel features"
          : "Identify customer segments, purchase patterns, and churn risks (Alfido Tech Task 1)",
  },
  {
    label: "Tools & Libraries",
    render: (s) =>
      s === "sales"
        ? "Python, pandas, NumPy, Matplotlib, Seaborn, Plotly, squarify"
        : s === "traffic"
          ? "Python, pandas, NumPy, Matplotlib, Seaborn, scikit-learn, XGBoost, SciPy"
          : "Python, pandas, NumPy, Matplotlib, Seaborn (scikit-learn imported, unused)",
  },
  {
    label: "Rendered Visuals",
    render: (s) =>
      s === "sales"
        ? "20 PNGs (9 interactive Plotly + 11 static)"
        : s === "traffic"
          ? "11 PNGs (EDA + model diagnostics)"
          : "0 (notebook produced no rendered charts)",
  },
  {
    label: "Headline Result",
    render: (s) =>
      s === "sales"
        ? "Discount policy hurts profit (Binders ≈37%, Machines ≈31%, Tables ≈26%); peaks in Mar/Sep/Nov/Dec; Home Office best per transaction (≈$241 sales / ≈$34 profit)."
        : s === "traffic"
          ? "Seeded RF R² = 0.22 (5-fold CV mean 0.258, MAPE 2.48%); engagement time accounts for ≈60% of feature importance; channel < 6%."
          : "Only load/profile ran: 0 duplicates, 47,382 missing Returns (18.95%), ≈20% row churn, redundant Age pair, Total ≠ Price × Qty.",
  },
  {
    label: "Main Limitation",
    render: (s) =>
      s === "sales"
        ? "Chart 03 mislabeled order lines as Total Sales; chart 18 titled 2014–2018 (ends 2017); no statistical test or profit margin metric."
        : s === "traffic"
          ? "≈88.65% target ceiling at 100%; heavy overfitting (Train R² ≈0.90 vs CV ≈0.26); residual plot uses SVR y_pred; written summary mismatches outputs."
          : "Analysis, plotting, segmentation, and churn cells failed (KeyError: 'column_name') or were never executed.",
  },
  {
    label: "Report Pages",
    render: (s) => (s === "sales" ? "15 pages" : s === "traffic" ? "25 pages" : "10 pages"),
  },
];

export function ComparePage() {
  useDocumentTitle("Compare Projects", "Side-by-side comparison of Sales, Traffic, and Customer analytics projects");

  return (
    <div className="grid gap-6">
      <div>
        <span className="cb-faint text-xs font-semibold uppercase tracking-wider">
          Cross-Project Matrix
        </span>
        <RiseTitle text="Compare All Three Projects" className="mt-1" />
        <p className="cb-muted mt-1.5 max-w-2xl text-sm">
          Side-by-side view of scope, dataset scale, tooling, visual output, honest headline findings, and primary audit limitations.
        </p>
      </div>

      {/* Desktop Sticky-First-Column Table */}
      <Land i={0} className="cb-pane overflow-hidden" label="Comparison table">
        <div className="cb-scroll overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--cb-line)]">
                <th className="sticky left-0 z-10 w-[190px] bg-[var(--cb-surface)] px-5 py-4 font-display text-xs font-bold uppercase tracking-wider text-[var(--cb-faint)]">
                  Dimension
                </th>
                {PROJECTS_LIST.map((p) => (
                  <th
                    key={p.slug}
                    className="px-5 py-4"
                    style={{ borderTop: `3px solid ${p.accent}` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold" style={{ color: p.accent }}>
                        {p.short}
                      </span>
                      <Link
                        to={`/${p.slug}/dashboard`}
                        className="cb-muted inline-flex items-center gap-1 text-xs font-semibold hover:text-[var(--cb-text)]"
                      >
                        Open
                        <ArrowRight size={12} />
                      </Link>
                    </div>
                    <p className="cb-faint mt-0.5 text-xs font-normal">{p.name}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-b border-[var(--cb-line)] last:border-b-0">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[var(--cb-surface)] px-5 py-3.5 align-top font-display text-xs font-bold text-[var(--cb-text)]"
                  >
                    {row.label}
                  </th>
                  {PROJECTS_LIST.map((p) => (
                    <td key={p.slug} className="cb-muted px-5 py-3.5 align-top text-xs leading-relaxed">
                      {row.render(p.slug)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Land>

      {/* Mobile-friendly summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {PROJECTS_LIST.map((p, idx) => (
          <Land key={p.slug} i={idx + 1} className="cb-pane p-5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: p.accent }} />
              <h2 className="font-display text-base font-bold">{p.short}</h2>
            </div>
            <p className="cb-muted mt-2 text-xs leading-relaxed">{p.headline}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={`/${p.slug}/dashboard`} className="cb-btn cb-btn-sm">
                Dashboard
              </Link>
              <Link
                to={`/${p.slug}/${p.slug === "customer" ? "notebook-health" : "gallery"}`}
                className="cb-btn cb-btn-sm"
              >
                {p.slug === "customer" ? "Notebook Health" : `Gallery (${p.chartCount})`}
              </Link>
              <Link to={`/${p.slug}/review`} className="cb-btn cb-btn-sm">
                Review
              </Link>
            </div>
          </Land>
        ))}
      </div>
    </div>
  );
}
