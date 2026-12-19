import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Scale,
  XCircle,
} from "lucide-react";
import {
  CUSTOMER_DESCRIBE,
  CUSTOMER_EXACT,
  CUSTOMER_EXECUTION_BOARD,
  CUSTOMER_FACTS,
  CUSTOMER_SAMPLE_ROWS,
  type ExecutionStatusKind,
} from "@/data/numbers";
import { Land, Segmented } from "@/components/ui/corbel-primitives";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";

type FactTheme = "all" | "data-quality" | "customers" | "money";
type ImputeMode = "median" | "zero" | "exclude";

function StatusBadge({ status, label }: { status: ExecutionStatusKind; label: string }) {
  if (status === "executed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--cb-up)]">
        <CheckCircle2 size={12} />
        {label}
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-down-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--cb-down)]">
        <XCircle size={12} />
        {label}
      </span>
    );
  }
  if (status === "unrun") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--cb-warn)]">
        <AlertTriangle size={12} />
        {label}
      </span>
    );
  }
  return (
    <span className="cb-well cb-muted inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold">
      <Circle size={11} />
      {label}
    </span>
  );
}

export function NotebookHealthPage() {
  useDocumentTitle("Customer Notebook Health", "Execution status, 11 established facts, and data-quality diagnostics for Alfido Tech Task 1");
  const navigate = useNavigate();

  const [expandedRow, setExpandedRow] = useState<string | null>("failed-plot");
  const [factTheme, setFactTheme] = useState<FactTheme>("all");
  const [imputeMode, setImputeMode] = useState<ImputeMode>("median");
  const [sortCol, setSortCol] = useState<"column" | "mean" | "std" | "max">("column");

  const filteredFacts = useMemo(
    () =>
      factTheme === "all"
        ? CUSTOMER_FACTS
        : CUSTOMER_FACTS.filter((f) => f.theme === factTheme),
    [factTheme],
  );

  const sortedDescribe = useMemo(() => {
    return [...CUSTOMER_DESCRIBE].sort((a, b) => {
      if (sortCol === "column") return a.column.localeCompare(b.column);
      return b[sortCol] - a[sortCol];
    });
  }, [sortCol]);

  // Permitted live calculation from exact numbers (§10.3 & §15)
  const observedReturnedCount = CUSTOMER_EXACT.returnsObservedMean * CUSTOMER_EXACT.returnsRecorded;
  const computedReturnRate =
    imputeMode === "median"
      ? (observedReturnedCount + CUSTOMER_EXACT.returnsMissing) / CUSTOMER_EXACT.totalRows
      : imputeMode === "zero"
        ? observedReturnedCount / CUSTOMER_EXACT.totalRows
        : CUSTOMER_EXACT.returnsObservedMean;

  return (
    <div className="grid gap-5">
      {/* 1. Execution Status Board */}
      <Land i={0} className="cb-pane p-5 sm:p-6" label="Notebook execution status">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">1. Notebook Execution Status Board</h2>
            <p className="cb-faint text-xs">
              Click any section to inspect the real code and real output / traceback from the notebook.
            </p>
          </div>
          <span className="cb-well cb-faint rounded-full px-3 py-1 font-mono text-xs font-semibold">
            0 charts rendered
          </span>
        </div>

        <div className="grid gap-2.5">
          {CUSTOMER_EXECUTION_BOARD.map((row) => {
            const open = expandedRow === row.id;
            return (
              <div
                key={row.id}
                className="overflow-hidden rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)]"
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setExpandedRow((cur) => (cur === row.id ? null : row.id))}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--cb-glass-2)]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-bold">{row.part}</p>
                    <p className="cb-muted mt-0.5 text-xs">{row.summary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={row.status} label={row.statusLabel} />
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>
                {open && (
                  <div className="grid gap-3 border-t border-[var(--cb-line)] bg-[var(--cb-surface)]/70 p-4 lg:grid-cols-2">
                    <div>
                      <p className="cb-faint mb-1.5 font-mono text-[11px] font-bold uppercase">
                        Notebook Code (md §4)
                      </p>
                      <pre className="cb-scroll overflow-x-auto rounded-xl bg-[#0c1220] p-3 font-mono text-xs text-slate-200">
                        <code>{row.code}</code>
                      </pre>
                    </div>
                    <div>
                      <p className="cb-faint mb-1.5 font-mono text-[11px] font-bold uppercase">
                        Real Output / Traceback
                      </p>
                      <pre className="cb-scroll overflow-x-auto rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3 font-mono text-xs whitespace-pre-wrap">
                        <code>{row.output}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Land>

      {/* 2. Objective Coverage Meter */}
      <Land i={1} className="cb-ocean p-5 sm:p-6" label="Stated objective coverage">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              2. Stated Objective Coverage (0 of 3 Executed)
            </p>
            <h2 className="font-display mt-1 text-xl font-bold">
              &ldquo;Analyze customer transactions to identify segments, purchase patterns, and churn risks.&rdquo;
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate("/customer/explore")}
            className="cb-btn cb-btn-accent"
          >
            View completed script (§8)
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { name: "Customer Segments (K-Means / RFM)", note: "StandardScaler & KMeans imported, never invoked." },
            { name: "Purchase Patterns", note: "Draft used wrong column names; corrected cell never run." },
            { name: "Churn Risk Modelling", note: "No customer-level aggregation or classifier built." },
          ].map((obj) => (
            <div key={obj.name} className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold">{obj.name}</span>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-500/25 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
                <XCircle size={11} />
                Not performed
              </span>
              <p className="mt-2 text-xs text-white/75">{obj.note}</p>
            </div>
          ))}
        </div>
      </Land>

      {/* 5 & 6. Imputation Impact Widget + Price x Quantity Contradiction Card */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Land i={2} className="cb-pane p-5" label="Returns imputation impact calculator">
          <h2 className="font-display text-base font-bold">
            5. Returns Imputation Impact Widget (Defect #5)
          </h2>
          <p className="cb-faint mt-0.5 text-xs">
            Live calculation from the 3 exact numbers: 202,618 recorded (50.08 % returned), 47,382 missing, 250,000 total.
          </p>

          <div className="mt-4">
            <span className="cb-muted mb-1.5 block text-xs font-semibold">Fill missing Returns as:</span>
            <Segmented<ImputeMode>
              small
              label="Missing Returns handling"
              value={imputeMode}
              onChange={setImputeMode}
              items={[
                { id: "median", label: "Returned (median=1.0)" },
                { id: "zero", label: "Not returned (0.0)" },
                { id: "exclude", label: "Unknown (excluded)" },
              ]}
            />
          </div>

          <div className="mt-4 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold">Resulting Return Rate</span>
              <span className="font-display text-3xl font-bold text-[var(--accent)]">
                {(computedReturnRate * 100).toFixed(2)} %
              </span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--cb-well)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${Math.min(100, computedReturnRate * 100)}%` }}
              />
            </div>
            <p className="cb-muted mt-2.5 text-xs leading-relaxed">
              {imputeMode === "median"
                ? "Because the observed mean is 0.5008, the median is 1.0 ('returned'). The notebook's median-fill turns all 47,382 nulls into returns, inflating the rate from 50.08 % to ≈ 59.54 %!"
                : imputeMode === "zero"
                  ? "Assuming every missing value means 'no return recorded' drops the overall return rate across 250,000 rows to ≈ 40.59 % — an explicit assumption that must be disclosed."
                  : "Excluding the 47,382 missing rows preserves the observed 50.08 % return rate over the 202,618 recorded transactions."}
            </p>
          </div>
        </Land>

        <Land i={3} className="cb-pane p-5" label="Price times quantity contradiction">
          <div className="flex items-center gap-2">
            <Scale size={18} className="text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold">
              6. Price × Quantity vs Total Purchase Amount
            </h2>
          </div>
          <p className="cb-faint mt-0.5 text-xs">
            Established from df.head() and df.describe() (md §5 Fact #8)
          </p>

          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl border border-[var(--cb-down)]/35 bg-[var(--cb-down-soft)] p-4 text-[var(--cb-down)]">
              <p className="text-[11px] font-bold uppercase tracking-wider">Row 0 Direct Check</p>
              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2 font-mono">
                <span className="text-sm font-bold">177 × 1 = 177</span>
                <span className="text-xs">vs recorded Total</span>
                <span className="text-lg font-bold">2,427</span>
              </div>
              <p className="mt-1 text-xs opacity-90">
                13.7× larger than Product Price × Quantity on the very first transaction.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--cb-warn)]/35 bg-[var(--cb-warn-soft)] p-4 text-[var(--cb-warn)]">
              <p className="text-[11px] font-bold uppercase tracking-wider">Dataset Theoretical Upper Bound</p>
              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2 font-mono">
                <span className="text-sm font-bold">max 500 × max 5 = 2,500</span>
                <span className="text-xs">vs observed max Total</span>
                <span className="text-lg font-bold">5,350</span>
              </div>
              <p className="mt-1 text-xs opacity-90">
                Total Purchase Amount behaves as an independent / synthetic variable — contradicting the notebook&apos;s unexecuted claim that Quantity drives Total Purchase Amount.
              </p>
            </div>
          </div>
        </Land>
      </div>

      {/* 3. Facts Established (11 facts filterable by theme) */}
      <Land i={4} className="cb-pane p-5 sm:p-6" label="Established facts">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">3. Facts Established (11 Verified)</h2>
            <p className="cb-faint text-xs">
              The only conclusions supported by executed outputs — filter by theme.
            </p>
          </div>
          <Segmented<FactTheme>
            small
            label="Filter facts by theme"
            value={factTheme}
            onChange={setFactTheme}
            items={[
              { id: "all", label: "All (11)" },
              { id: "data-quality", label: "Data Quality" },
              { id: "customers", label: "Customers" },
              { id: "money", label: "Money" },
            ]}
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFacts.map((fact) => (
            <div
              key={fact.id}
              className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-4"
            >
              <p className="text-xs leading-relaxed">
                <span className="mr-1.5 font-mono font-bold text-[var(--accent)]">#{fact.id}</span>
                {fact.text}
              </p>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-2">
                <span className="cb-faint font-mono text-[10.5px]">{fact.evidence}</span>
                <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--accent)]">
                  {fact.theme}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Land>

      {/* 4. Interactive Data Profile: describe() + Returns null bar + Sample rows */}
      <Land i={5} className="cb-pane p-5 sm:p-6" label="Data profile">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">4. Data Profile (Exact Outputs)</h2>
            <p className="cb-faint text-xs">
              Sortable describe() table, Returns missingness bar, and first 5 sample rows (<GlossaryTerm term="churn" /> &amp; <GlossaryTerm term="RFM" /> context).
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="cb-faint">Sort by:</span>
            <Segmented
              small
              label="Sort describe table"
              value={sortCol}
              onChange={(v) => setSortCol(v as "column" | "mean" | "std" | "max")}
              items={[
                { id: "column", label: "Name" },
                { id: "mean", label: "Mean" },
                { id: "std", label: "Std" },
                { id: "max", label: "Max" },
              ]}
            />
          </div>
        </div>

        {/* Returns null bar */}
        <div className="mt-4 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3.5">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <span>Returns completeness (only column with nulls)</span>
            <span className="font-mono">
              202,618 present (81.05 %) · <strong className="text-[var(--cb-warn)]">47,382 missing (18.95 %)</strong>
            </span>
          </div>
          <div className="flex h-3.5 overflow-hidden rounded-full bg-[var(--cb-surface)]">
            <div className="bg-[var(--accent)]" style={{ width: "81.05%" }} />
            <div className="bg-[var(--cb-warn)]" style={{ width: "18.95%" }} />
          </div>
        </div>

        {/* describe() table */}
        <div className="cb-scroll mt-4 overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="cb-faint border-b border-[var(--cb-line)] bg-[var(--cb-surface)]">
                <th className="px-3 py-2.5 font-semibold">Column</th>
                <th className="px-2 py-2.5 text-right font-semibold">count</th>
                <th className="px-2 py-2.5 text-right font-semibold">mean</th>
                <th className="px-2 py-2.5 text-right font-semibold">std</th>
                <th className="px-2 py-2.5 text-right font-semibold">min</th>
                <th className="px-2 py-2.5 text-right font-semibold">25%</th>
                <th className="px-2 py-2.5 text-right font-semibold">50%</th>
                <th className="px-2 py-2.5 text-right font-semibold">75%</th>
                <th className="px-2 py-2.5 text-right font-semibold">max</th>
              </tr>
            </thead>
            <tbody>
              {sortedDescribe.map((d) => (
                <tr key={d.column} className="border-b border-[var(--cb-line)] last:border-b-0">
                  <td className="px-3 py-2 font-semibold">
                    {d.column}
                    {(d.column === "Age" || d.column === "Customer Age") && (
                      <span className="ml-1.5 rounded bg-[var(--cb-warn-soft)] px-1.5 py-0.5 text-[10px] text-[var(--cb-warn)]">
                        identical
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right font-mono">{d.count.toLocaleString()}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.mean.toFixed(4)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.std.toFixed(4)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.min}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.p25}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.p50}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.p75}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.max}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sample 5 rows */}
        <h3 className="font-display mt-5 text-sm font-bold">Sample Rows (df.head())</h3>
        <div className="cb-scroll mt-2 overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="cb-faint border-b border-[var(--cb-line)] bg-[var(--cb-surface)]">
                <th className="px-3 py-2" title="Customer identifier (1–50,000)">Customer ID</th>
                <th className="px-3 py-2" title="String timestamp">Purchase Date</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-2 py-2 text-right">Price</th>
                <th className="px-2 py-2 text-right">Qty</th>
                <th className="px-2 py-2 text-right" title="Independent of Price × Qty">Total</th>
                <th className="px-3 py-2">Payment</th>
                <th className="px-2 py-2 text-right">Age</th>
                <th className="px-2 py-2 text-right">Returns</th>
                <th className="px-2 py-2 text-right">Churn</th>
              </tr>
            </thead>
            <tbody>
              {CUSTOMER_SAMPLE_ROWS.map((r, i) => (
                <tr key={i} className="border-b border-[var(--cb-line)] last:border-b-0">
                  <td className="px-3 py-2 font-mono">{r.customerId}</td>
                  <td className="px-3 py-2 font-mono">{r.date}</td>
                  <td className="px-3 py-2">{r.category}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.price}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.quantity}</td>
                  <td className={cn("px-2 py-2 text-right font-mono font-bold", i === 0 && "text-[var(--cb-down)]")}>
                    {r.total}
                  </td>
                  <td className="px-3 py-2">{r.payment}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.age}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.returns.toFixed(1)}</td>
                  <td className="px-2 py-2 text-right font-mono">{r.churn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Land>
    </div>
  );
}
