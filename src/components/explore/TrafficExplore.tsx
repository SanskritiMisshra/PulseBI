import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Check, Copy } from "lucide-react";
import {
  TRAFFIC_BENCHMARK,
  TRAFFIC_CORR_LABELS,
  TRAFFIC_CORR_MATRIX,
  TRAFFIC_CORR_SHORT,
  TRAFFIC_CORR_WITH_CR,
  TRAFFIC_DESCRIBE,
  TRAFFIC_FEATURE_IMPORTANCE,
  TRAFFIC_FINAL_RF_METRICS,
  TRAFFIC_IMPROVED_PIPELINE_CODE,
  TRAFFIC_OVERFITTING,
  TRAFFIC_REPORTED_VS_REPRODUCED,
} from "@/data/numbers";
import { ChartFrame } from "./ChartFrame";
import { Land, MetricGauge, Segmented } from "@/components/ui/corbel-primitives";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { copyToClipboard } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

type BenchMetric = "r2" | "rmse" | "mae" | "mape";

export function TrafficExplore() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [metric, setMetric] = useState<BenchMetric>("r2");
  const [excludeSvr, setExcludeSvr] = useState(true);
  const [selectedCol, setSelectedCol] = useState(TRAFFIC_DESCRIBE[0]?.column ?? "Page Views");
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number; val: number } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const benchChartData = useMemo(
    () =>
      excludeSvr
        ? TRAFFIC_BENCHMARK.filter((m) => m.model !== "Support Vector Regressor")
        : [...TRAFFIC_BENCHMARK],
    [excludeSvr],
  );

  const bestByMetric = useMemo(() => {
    const bestR2 = Math.max(...TRAFFIC_BENCHMARK.map((m) => m.r2));
    const bestRmse = Math.min(...TRAFFIC_BENCHMARK.map((m) => m.rmse));
    const bestMae = Math.min(...TRAFFIC_BENCHMARK.map((m) => m.mae));
    const bestMape = Math.min(...TRAFFIC_BENCHMARK.map((m) => m.mape));
    return { bestR2, bestRmse, bestMae, bestMape };
  }, []);

  const colProfile =
    TRAFFIC_DESCRIBE.find((d) => d.column === selectedCol) ?? TRAFFIC_DESCRIBE[0]!;

  const corrColor = (v: number) => {
    if (v === 1) return "var(--accent)";
    if (v >= 0.15) return "rgba(6, 182, 212, 0.55)";
    if (v > 0.05) return "rgba(6, 182, 212, 0.28)";
    if (v <= -0.04) return "rgba(244, 63, 94, 0.38)";
    return "var(--cb-well)";
  };

  return (
    <div className="grid gap-5">
      {/* 1. Model Benchmark */}
      <ChartFrame
        title="1. Six-Model Regression Benchmark (Executed 80/20 Split)"
        source="Executed benchmark table (md §8.2, 400-row test set)"
        project="traffic"
        filenameBase="traffic-model-benchmark"
        csvHeaders={["Model", "R²", "MSE", "RMSE", "MAE", "MAPE (%)"]}
        csvRows={TRAFFIC_BENCHMARK.map((m) => [m.model, m.r2, m.mse, m.rmse, m.mae, m.mape])}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              small
              label="Benchmark metric"
              value={metric}
              onChange={(v) => setMetric(v as BenchMetric)}
              items={[
                { id: "r2", label: "R²" },
                { id: "rmse", label: "RMSE" },
                { id: "mae", label: "MAE" },
                { id: "mape", label: "MAPE %" },
              ]}
            />
            <button
              type="button"
              onClick={() => setExcludeSvr((v) => !v)}
              className="cb-btn cb-btn-sm"
            >
              {excludeSvr ? "Include SVR (−31.58)" : "Hide SVR outlier"}
            </button>
          </div>
        }
        note={
          <>
            <strong>Why SVR collapsed:</strong> SVR scored <GlossaryTerm term="R²" /> = −31.5826 because it ran on unscaled features and a 0.01-scale target (default ε = 0.1, md issue #10). Hover bars or check the table below for exact <GlossaryTerm term="RMSE" />, <GlossaryTerm term="MAE" />, and <GlossaryTerm term="MAPE" /> values.
          </>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benchChartData} margin={{ top: 8, right: 16, left: 0, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis
                  dataKey="model"
                  stroke="var(--cb-muted)"
                  fontSize={10.5}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis stroke="var(--cb-faint)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <ReferenceLine y={0} stroke="var(--cb-line-2)" />
                <Bar dataKey={metric} radius={[8, 8, 0, 0]}>
                  {benchChartData.map((m) => {
                    const isBest =
                      (metric === "r2" && m.r2 === bestByMetric.bestR2) ||
                      (metric === "rmse" && m.rmse === bestByMetric.bestRmse) ||
                      (metric === "mae" && m.mae === bestByMetric.bestMae) ||
                      (metric === "mape" && m.mape === bestByMetric.bestMape);
                    return (
                      <Cell
                        key={m.model}
                        fill={m.r2 < -1 ? "#F43F5E" : isBest ? "#06B6D4" : "#64748B"}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="cb-scroll overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="cb-faint border-b border-[var(--cb-line)] bg-[var(--cb-surface)]">
                  <th className="px-3 py-2 font-semibold">Model</th>
                  <th className="px-2 py-2 text-right font-semibold">R²</th>
                  <th className="px-2 py-2 text-right font-semibold">RMSE</th>
                  <th className="px-2 py-2 text-right font-semibold">MAE</th>
                  <th className="px-2 py-2 text-right font-semibold">MAPE %</th>
                </tr>
              </thead>
              <tbody>
                {TRAFFIC_BENCHMARK.map((m) => (
                  <tr key={m.model} className="border-b border-[var(--cb-line)] last:border-b-0">
                    <td className="px-3 py-2 font-semibold">{m.model}</td>
                    <td
                      className={`px-2 py-2 text-right font-mono ${
                        m.r2 === bestByMetric.bestR2 ? "font-bold text-[var(--accent)]" : ""
                      }`}
                    >
                      {m.r2.toFixed(4)}
                    </td>
                    <td className="px-2 py-2 text-right font-mono">{m.rmse.toFixed(4)}</td>
                    <td className="px-2 py-2 text-right font-mono">{m.mae.toFixed(4)}</td>
                    <td
                      className={`px-2 py-2 text-right font-mono ${
                        m.mape === bestByMetric.bestMape ? "font-bold text-[var(--accent)]" : ""
                      }`}
                    >
                      {m.mape.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ChartFrame>

      {/* 2. Reported vs Reproduced */}
      <Land i={1} className="cb-pane p-5" label="Reported vs reproduced metrics">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold">2. Reported vs Reproduced Metrics</h2>
            <p className="cb-faint text-xs">
              Three different numbers appear across the notebook — shown side by side without taking sides.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-3 py-1 text-xs font-bold text-[var(--cb-warn)]">
            <AlertTriangle size={13} />
            Mismatch documented (md §13 #4)
          </span>
        </div>

        <div className="cb-scroll overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="cb-faint border-b border-[var(--cb-line)] bg-[var(--cb-surface)]">
                <th className="px-4 py-2.5 font-semibold">Model</th>
                <th className="px-4 py-2.5 font-semibold">Written Summary Table</th>
                <th className="px-4 py-2.5 font-semibold">Executed Benchmark</th>
                <th className="px-4 py-2.5 font-semibold">Seeded Pipeline</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {TRAFFIC_REPORTED_VS_REPRODUCED.map((row) => (
                <tr key={row.model} className="border-b border-[var(--cb-line)] last:border-b-0">
                  <td className="px-4 py-3 font-display font-bold">{row.model}</td>
                  <td className="px-4 py-3 font-mono">
                    R² {row.writtenSummary.r2} · MAPE {row.writtenSummary.mape}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    R² {row.executedBenchmark.r2} · MAPE {row.executedBenchmark.mape}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {row.seededPipeline.r2 === "—"
                      ? "—"
                      : `R² ${row.seededPipeline.r2} · MAPE ${row.seededPipeline.mape}`}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cb-warn-soft)] px-2.5 py-0.5 font-semibold text-[var(--cb-warn)]">
                      Mismatch
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="cb-muted mt-3 text-xs leading-relaxed">
          {TRAFFIC_REPORTED_VS_REPRODUCED[0].explanation}
        </p>
      </Land>

      {/* Row 3: 5-Fold CV Folds + Feature Importance */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartFrame
          title="3. 5-Fold Cross-Validation R² Scores"
          source="Exact cross_val_score(rf_pipeline, cv=5) output (mean = 0.258)"
          project="traffic"
          filenameBase="traffic-cv-folds"
          csvHeaders={["Fold", "CV R²"]}
          csvRows={TRAFFIC_FINAL_RF_METRICS.cvFolds.map((f) => [f.fold, f.r2])}
          note={
            <>
              Fold scores swing from 0.1453 to 0.3433 due to the small number of non-capped rows. See <GlossaryTerm term="cross-validation" />.
            </>
          }
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...TRAFFIC_FINAL_RF_METRICS.cvFolds]}
                margin={{ top: 14, right: 20, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis dataKey="fold" stroke="var(--cb-muted)" fontSize={11.5} />
                <YAxis domain={[0, 0.42]} stroke="var(--cb-faint)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => [v.toFixed(4), "R²"]}
                />
                <ReferenceLine
                  y={TRAFFIC_FINAL_RF_METRICS.cvMean}
                  stroke="#F59E0B"
                  strokeDasharray="5 5"
                  label={{
                    value: `Mean ${TRAFFIC_FINAL_RF_METRICS.cvMean}`,
                    position: "insideTopRight",
                    fill: "#F59E0B",
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="r2" fill="#06B6D4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>

        <ChartFrame
          title="4. Random Forest Feature Importance (≈ Read from Chart 07)"
          source="Values ≈ read from chart 07 · Engagement time ≈ 60 % · Traffic channel < 6 %"
          project="traffic"
          originalChartId="07"
          filenameBase="traffic-feature-importance"
          csvHeaders={["Feature", "Approx Importance", "Group"]}
          csvRows={TRAFFIC_FEATURE_IMPORTANCE.map((f) => [
            f.feature,
            f.label ?? `≈ ${f.importance.toFixed(2)}`,
            f.group,
          ])}
          note={
            <>
              <GlossaryTerm term="feature importance">Feature importance</GlossaryTerm> confirms that on-site engagement time (Time on Page + Session Duration ≈ 60 %) carries most of the signal, whereas acquisition channel contributes &lt; 6 % combined.
            </>
          }
        >
          <div className="mb-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              Engagement time ≈ 60 %
            </span>
            <span className="cb-well cb-muted rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              Traffic channel &lt; 6 % combined
            </span>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...TRAFFIC_FEATURE_IMPORTANCE]}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis
                  type="number"
                  domain={[0, 0.35]}
                  tickFormatter={(v) => `≈${v}`}
                  stroke="var(--cb-faint)"
                  fontSize={11}
                />
                <YAxis type="category" dataKey="feature" stroke="var(--cb-muted)" fontSize={11} width={130} />
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(v: number) => [`≈ ${v.toFixed(2)}`, "Importance"]}
                />
                <Bar dataKey="importance" radius={[0, 8, 8, 0]}>
                  {TRAFFIC_FEATURE_IMPORTANCE.map((f, i) => (
                    <Cell key={f.feature} fill={i < 2 ? "#06B6D4" : "#64748B"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>
      </div>

      {/* Row 4: Correlation Bar + Interactive 7x7 Heatmap */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartFrame
          title="5a. Correlation with Conversion Rate"
          source="Exact Pearson r values from correlation heatmaps (charts 05 & 06)"
          project="traffic"
          originalChartId="06"
          filenameBase="traffic-correlation-bars"
          csvHeaders={["Feature", "Pearson r with Conversion Rate"]}
          csvRows={TRAFFIC_CORR_WITH_CR.map((c) => [c.feature, c.r])}
          note="Traffic Source was arbitrarily label-encoded (0–4), so its r = 0.021 is shown only for audit fidelity and should not be interpreted linearly."
        >
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...TRAFFIC_CORR_WITH_CR]}
                layout="vertical"
                margin={{ top: 6, right: 24, left: 12, bottom: 6 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cb-line)" />
                <XAxis type="number" domain={[-0.1, 0.28]} stroke="var(--cb-faint)" fontSize={11} />
                <YAxis type="category" dataKey="feature" stroke="var(--cb-muted)" fontSize={11} width={135} />
                <ReferenceLine x={0} stroke="var(--cb-line-2)" />
                <Tooltip
                  contentStyle={{
                    background: "var(--cb-float)",
                    border: "1px solid var(--cb-line-2)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="r" radius={[0, 8, 8, 0]}>
                  {TRAFFIC_CORR_WITH_CR.map((c) => (
                    <Cell
                      key={c.feature}
                      fill={c.r < 0 ? "#F43F5E" : c.caveat ? "#94A3B8" : "#06B6D4"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartFrame>

        <Land i={3} className="cb-pane p-5" label="Interactive 7 by 7 correlation heatmap">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold">5b. Interactive 7×7 Correlation Matrix</h2>
              <p className="cb-faint text-xs">Hover any cell to inspect exact pairwise Pearson r</p>
            </div>
            {hoverCell && (
              <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--accent)]">
                {TRAFFIC_CORR_SHORT[hoverCell.r]} × {TRAFFIC_CORR_SHORT[hoverCell.c]} = {hoverCell.val}
              </span>
            )}
          </div>

          <div className="cb-scroll overflow-x-auto">
            <div className="grid min-w-[340px] grid-cols-[44px_repeat(7,minmax(0,1fr))] gap-1 text-center text-[10.5px]">
              <span />
              {TRAFFIC_CORR_SHORT.map((lbl) => (
                <span key={lbl} className="cb-faint font-mono font-bold">
                  {lbl}
                </span>
              ))}
              {TRAFFIC_CORR_MATRIX.map((row, r) => (
                <div key={TRAFFIC_CORR_SHORT[r]} className="contents">
                  <span className="cb-faint flex items-center justify-end pr-1.5 font-mono font-bold">
                    {TRAFFIC_CORR_SHORT[r]}
                  </span>
                  {row.map((val, c) => (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onMouseEnter={() => setHoverCell({ r, c, val })}
                      onFocus={() => setHoverCell({ r, c, val })}
                      onMouseLeave={() => setHoverCell(null)}
                      title={`${TRAFFIC_CORR_LABELS[r]} vs ${TRAFFIC_CORR_LABELS[c]}: ${val}`}
                      className="flex h-9 items-center justify-center rounded-lg font-mono text-[10px] font-semibold transition-transform hover:scale-105"
                      style={{
                        background: corrColor(val),
                        color: val === 1 ? "#0b0f17" : "var(--cb-text)",
                      }}
                    >
                      {val === 1 ? "1.0" : val}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <p className="cb-faint mt-3 text-[11px]">
            PV: Page Views · SD: Session Duration · BR: Bounce Rate · TS: Traffic Source · ToP: Time on Page · PrV: Previous Visits · CR: Conversion Rate.
          </p>
        </Land>
      </div>

      {/* Row 5: Overfitting Gauge (Corbel cb-ocean!) + Target Ceiling */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Land i={4} className="cb-ocean flex flex-col justify-between gap-4 p-5 sm:p-6" label="Overfitting gauge">
          <div>
            <h2 className="font-display text-base font-bold">
              6. <GlossaryTerm term="overfitting">Overfitting</GlossaryTerm> Gap (≈ Learning Curve)
            </h2>
            <p className="mt-0.5 text-xs text-white/75">
              Train R² ≈ {TRAFFIC_OVERFITTING.trainR2Approx} vs CV R² ≈ {TRAFFIC_OVERFITTING.cvR2Approx} at full training size (chart 11).
            </p>
          </div>
          <div className="grid items-center gap-4 sm:grid-cols-2">
            <MetricGauge
              value={TRAFFIC_OVERFITTING.trainR2Approx}
              max={1}
              displayText="≈ 0.90"
              caption="Training R²"
              ariaLabel="Training R squared approximately 0.90"
            />
            <MetricGauge
              value={TRAFFIC_OVERFITTING.cvR2Approx}
              max={1}
              displayText="≈ 0.26"
              caption="5-fold CV R²"
              ariaLabel="Cross-validation R squared approximately 0.26"
            />
          </div>
          <p className="rounded-xl bg-white/10 px-3.5 py-2.5 text-xs text-white/85">
            A persistent ≈ 0.64 train/validation gap shows high variance — the unregularised trees memorise training rows rather than generalising.
          </p>
        </Land>

        <Land i={5} className="cb-pane flex flex-col justify-between gap-4 p-5 sm:p-6" label="Target ceiling">
          <div>
            <h2 className="font-display text-base font-bold">
              7. <GlossaryTerm term="imbalanced target">Target Ceiling</GlossaryTerm> (100 % Cap)
            </h2>
            <p className="cb-faint mt-0.5 text-xs">
              1,773 of 2,000 sessions sit exactly on Conversion Rate = 1.0 (md §6.2 &amp; §13 #7)
            </p>
          </div>

          <div className="grid gap-3">
            <div
              className="flex h-12 overflow-hidden rounded-2xl border border-[var(--cb-line)]"
              role="img"
              aria-label="88.65 percent at 100 percent cap versus 11.35 percent below cap"
            >
              <div
                className="flex items-center justify-center bg-[var(--accent)] font-mono text-xs font-bold text-[#0b0f17]"
                style={{ width: `${TRAFFIC_OVERFITTING.targetCapPct}%` }}
              >
                ≈ 88.65 % at 1.0 cap
              </div>
              <div
                className="flex items-center justify-center bg-[#F43F5E] font-mono text-[11px] font-bold text-white"
                style={{ width: `${TRAFFIC_OVERFITTING.belowCapPct}%` }}
              >
                11%
              </div>
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-xs">
              <span className="font-semibold">Capped at 1.00: 1,773 rows (88.65 %)</span>
              <span className="font-semibold text-[var(--cb-down)]">Below cap (&lt; 1.00): 227 rows (11.35 %)</span>
            </div>
          </div>

          <p className="rounded-xl bg-[var(--cb-well)] p-3.5 text-xs leading-relaxed text-[var(--cb-muted)]">
            Because nearly nine in ten sessions sit flat on the ceiling, plain regression learns to predict near the cap — making MAPE look artificially low (2.48 %) while failing to flag at-risk low-converting sessions.
          </p>
        </Land>
      </div>

      {/* Row 6: Dataset Profile describe() + interactive range bar */}
      <Land i={6} className="cb-pane p-5" label="Dataset profile">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold">8. Dataset Profile (Exact describe())</h2>
            <p className="cb-faint text-xs">Select any column to visualise its min · 25% · 50% · 75% · max spread</p>
          </div>
          <select
            aria-label="Select column for range bar"
            value={selectedCol}
            onChange={(e) => setSelectedCol(e.target.value)}
            className="cb-input h-9 w-auto rounded-full py-0 text-xs font-semibold"
          >
            {TRAFFIC_DESCRIBE.map((d) => (
              <option key={d.column} value={d.column}>
                {d.column}
              </option>
            ))}
          </select>
        </div>

        {/* Mini Box/Range Bar */}
        <div className="mt-4 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span>{colProfile.column}</span>
            <span className="font-mono text-[var(--accent)]">
              mean {colProfile.mean} · std {colProfile.std}
            </span>
          </div>
          {(() => {
            const span = Math.max(0.0001, colProfile.max - colProfile.min);
            const pos = (v: number) => ((v - colProfile.min) / span) * 100;
            const left = pos(colProfile.p25);
            const width = Math.max(2, pos(colProfile.p75) - left);
            const med = pos(colProfile.p50);
            return (
              <div className="relative my-3 h-7">
                <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--cb-line-2)]" />
                <div
                  className="absolute top-1/2 h-5 -translate-y-1/2 rounded-lg bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]"
                  style={{ left: `${left}%`, width: `${width}%` }}
                />
                <div
                  className="absolute top-1/2 h-6 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--cb-text)]"
                  style={{ left: `${med}%` }}
                  title={`Median: ${colProfile.p50}`}
                />
              </div>
            );
          })()}
          <div className="flex justify-between font-mono text-[11px] text-[var(--cb-faint)]">
            <span>min {colProfile.min}</span>
            <span>25% {colProfile.p25}</span>
            <span>50% {colProfile.p50}</span>
            <span>75% {colProfile.p75}</span>
            <span>max {colProfile.max}</span>
          </div>
        </div>

        <div className="cb-scroll mt-4 overflow-x-auto rounded-2xl border border-[var(--cb-line)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="cb-faint border-b border-[var(--cb-line)] bg-[var(--cb-surface)]">
                <th className="px-3 py-2 font-semibold">Column</th>
                <th className="px-2 py-2 text-right font-semibold">mean</th>
                <th className="px-2 py-2 text-right font-semibold">std</th>
                <th className="px-2 py-2 text-right font-semibold">min</th>
                <th className="px-2 py-2 text-right font-semibold">25%</th>
                <th className="px-2 py-2 text-right font-semibold">50%</th>
                <th className="px-2 py-2 text-right font-semibold">75%</th>
                <th className="px-2 py-2 text-right font-semibold">max</th>
              </tr>
            </thead>
            <tbody>
              {TRAFFIC_DESCRIBE.map((d) => (
                <tr
                  key={d.column}
                  onClick={() => setSelectedCol(d.column)}
                  className={`cursor-pointer border-b border-[var(--cb-line)] last:border-b-0 ${
                    d.column === selectedCol ? "bg-[var(--accent-soft)]" : "hover:bg-[var(--cb-well)]"
                  }`}
                >
                  <td className="px-3 py-2 font-semibold">{d.column}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.mean.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.std.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.min.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.p25.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.p50.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.p75.toFixed(2)}</td>
                  <td className="px-2 py-2 text-right font-mono">{d.max.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Land>

      {/* Read-only Improved Pipeline Code Viewer (md §14) */}
      <Land i={7} className="cb-pane p-5" label="Corrected pipeline code">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold">
              Try the Corrected Approach (Read-Only Reference, md §14)
            </h2>
            <p className="cb-faint text-xs">
              Keeps Conversion Rate on 0–1 scale, wraps SVR with target scaling, uses 5-fold CV, and adds a binary classification framing.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await copyToClipboard(TRAFFIC_IMPROVED_PIPELINE_CODE);
              setCopiedCode(true);
              pushToast("Corrected Python pipeline copied");
              window.setTimeout(() => setCopiedCode(false), 1500);
            }}
            className="cb-btn cb-btn-ink cb-btn-sm"
          >
            {copiedCode ? <Check size={13} /> : <Copy size={13} />}
            {copiedCode ? "Copied" : "Copy Python"}
          </button>
        </div>
        <pre className="cb-scroll max-h-[380px] overflow-auto rounded-2xl border border-white/10 bg-[#0c1220] p-4 font-mono text-xs leading-relaxed text-slate-200">
          <code>{TRAFFIC_IMPROVED_PIPELINE_CODE}</code>
        </pre>
      </Land>
    </div>
  );
}
