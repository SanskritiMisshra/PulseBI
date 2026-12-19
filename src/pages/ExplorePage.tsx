import { useRef, useState } from "react";
import { Check, CheckSquare, Code2, Copy, Download, ShieldAlert } from "lucide-react";
import type { ProjectSlug } from "@/types";
import { getProject } from "@/data/projects";
import { CUSTOMER_COMPLETED_SCRIPT, CUSTOMER_SCRIPT_SECTIONS } from "@/data/numbers";
import { SalesExplore } from "@/components/explore/SalesExplore";
import { TrafficExplore } from "@/components/explore/TrafficExplore";
import { Land } from "@/components/ui/corbel-primitives";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUiStore } from "@/store/ui";
import { copyToClipboard, downloadBlob } from "@/lib/utils";

function CustomerExplore() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [copied, setCopied] = useState(false);
  const [activeSec, setActiveSec] = useState<string>(CUSTOMER_SCRIPT_SECTIONS[0].id);
  const preRef = useRef<HTMLPreElement>(null);

  const lines = CUSTOMER_COMPLETED_SCRIPT.split("\n");

  const jumpToLine = (id: string, lineStart: number) => {
    setActiveSec(id);
    const el = preRef.current;
    if (el) {
      const approxLineHeight = 20;
      el.scrollTo({ top: Math.max(0, (lineStart - 2) * approxLineHeight), behavior: "smooth" });
    }
  };

  return (
    <div className="grid gap-5">
      {/* Honest disclaimer banner */}
      <div className="flex items-start gap-3 rounded-[20px] border border-[var(--cb-warn)]/45 bg-[var(--cb-warn-soft)] px-4 py-3.5 text-sm text-[var(--cb-warn)]">
        <ShieldAlert size={18} className="mt-0.5 flex-none" />
        <div>
          <p className="font-display font-bold">Not run on the real data — no results claimed</p>
          <p className="mt-0.5 text-xs leading-relaxed">
            This drop-in script (from md §8) was smoke-tested on a synthetic 13-column schema so it executes cleanly, but has not been run on Kaggle&apos;s real CSV. Run it locally to obtain actual cluster profiles and churn ROC-AUC scores.
          </p>
        </div>
      </div>

      {/* Section outline + full-featured script viewer */}
      <Land i={0} className="cb-pane overflow-hidden p-5" label="Completed analysis script">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Code2 size={18} />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">
                Completed Analysis Script (`customer_analysis.py`)
              </h2>
              <p className="cb-faint text-xs">
                {lines.length} lines · <GlossaryTerm term="RFM" /> <GlossaryTerm term="K-Means" /> segmentation + class-weighted <GlossaryTerm term="churn" /> classifiers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await copyToClipboard(CUSTOMER_COMPLETED_SCRIPT);
                setCopied(true);
                pushToast("Python script copied");
                window.setTimeout(() => setCopied(false), 1400);
              }}
              className="cb-btn cb-btn-sm"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={() => {
                downloadBlob(
                  new Blob([CUSTOMER_COMPLETED_SCRIPT], { type: "text/x-python;charset=utf-8" }),
                  "customer_behavior_completed.py",
                );
                pushToast("Downloaded customer_behavior_completed.py");
              }}
              className="cb-btn cb-btn-ink cb-btn-sm"
            >
              <Download size={13} />
              Download .py
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
          {/* File-tree-like section outline */}
          <nav
            aria-label="Script sections"
            className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3"
          >
            <p className="cb-faint mb-2 px-2 text-[11px] font-bold uppercase tracking-wider">
              Script Outline
            </p>
            <ul className="m-0 grid list-none gap-1 p-0">
              {CUSTOMER_SCRIPT_SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => jumpToLine(sec.id, sec.lineStart)}
                    className={`block w-full rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                      activeSec === sec.id
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "cb-muted hover:bg-[var(--cb-glass-2)] hover:text-[var(--cb-text)]"
                    }`}
                  >
                    {sec.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Numbered code viewer */}
          <pre
            ref={preRef}
            className="cb-scroll max-h-[460px] overflow-auto rounded-2xl border border-white/10 bg-[#0c1220] p-4 font-mono text-xs leading-5 text-slate-200"
          >
            {lines.map((line, i) => (
              <div key={i} className="flex gap-3">
                <span className="w-6 flex-none select-none text-right text-slate-500">
                  {i + 1}
                </span>
                <span className="whitespace-pre">{line || " "}</span>
              </div>
            ))}
          </pre>
        </div>
      </Land>

      {/* What it will produce + How to reproduce stepper */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Land i={1} className="cb-pane p-5" label="What this script will produce">
          <h2 className="font-display text-base font-bold">What It Will Produce When Run</h2>
          <ul className="m-0 mt-3 grid list-none gap-2.5 p-0 text-xs">
            {[
              "Clean customer-level table (1 row per Customer ID: orders, total spend, AOV, return rate, recency, tenure).",
              "Silhouette-selected RFM K-Means segments (k = 2..7) with segment profile summaries.",
              "Purchase-pattern visuals: orders by category, monthly revenue trend, and churn rate by segment.",
              "Class-weighted Logistic Regression and Random Forest churn models with ROC-AUC and classification report.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 rounded-xl bg-[var(--cb-well)] p-3">
                <CheckSquare size={15} className="mt-0.5 flex-none text-[var(--accent)]" />
                <span className="cb-muted leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Land>

        <Land i={2} className="cb-pane p-5" label="How to reproduce">
          <h2 className="font-display text-base font-bold">How to Reproduce (md §9)</h2>
          <ol className="m-0 mt-3 grid list-none gap-2.5 p-0 text-xs">
            {[
              "Download the Kaggle dataset 'customer-behavior-analysis' and place ecommerce_customer_data_large.csv next to the script.",
              "Install dependencies: pip install pandas numpy matplotlib seaborn scikit-learn.",
              "Apply the defect fixes from the Review tab (or run customer_behavior_completed.py directly).",
              "Save generated figures into public/images/customer/ and re-run npm run build to refresh assets.",
            ].map((step, idx) => (
              <li key={step} className="flex items-start gap-3 rounded-xl bg-[var(--cb-well)] p-3">
                <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent)]">
                  {idx + 1}
                </span>
                <span className="cb-muted leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </Land>
      </div>
    </div>
  );
}

export function ExplorePage({ project }: { project: ProjectSlug }) {
  const proj = getProject(project);
  useDocumentTitle(`${proj.short} Explore`, `Interactive verified data exploration for ${proj.name}`);

  if (project === "sales") return <SalesExplore />;
  if (project === "traffic") return <TrafficExplore />;
  return <CustomerExplore />;
}
