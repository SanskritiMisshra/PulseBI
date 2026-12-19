import { useSearchParams } from "react-router-dom";
import { BookOpen, Code2, ShieldCheck, Users } from "lucide-react";
import { SITE_CONFIG } from "@/site.config";
import { PROJECTS_LIST } from "@/data/projects";
import { GLOSSARY } from "@/content/glossary";
import { Land, RiseTitle } from "@/components/ui/corbel-primitives";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const STACK = [
  "Vite 6 + React 18 + TypeScript (strict)",
  "React Router v6 (HashRouter)",
  "Tailwind CSS v3.4 + CSS Variable Tokens",
  "Corbel Glass / Tactile-Tile Design System",
  "Motion (Framer Motion v12) with prefers-reduced-motion",
  "Radix UI Primitives & Lucide Icons",
  "Recharts + react-zoom-pan-pinch",
  "react-markdown + remark-gfm + rehype-highlight",
  "pdfjs-dist (local worker) + JSZip",
  "Zustand (persisted) + Fuse.js + cmdk",
  "Self-hosted @fontsource (Space Grotesk, Inter, JetBrains Mono)",
  "vite-plugin-pwa offline precaching",
];

export function AboutPage() {
  useDocumentTitle("About & Credits", "Credits, data sources, tech stack, and analytics glossary");
  const [params] = useSearchParams();
  const highlightTerm = params.get("term")?.toLowerCase();

  return (
    <div className="grid gap-6">
      <div>
        <span className="cb-faint text-xs font-semibold uppercase tracking-wider">
          Documentation &amp; Attribution
        </span>
        <RiseTitle text="About PulseBI" className="mt-1" />
        <p className="cb-muted mt-2 max-w-2xl text-sm leading-relaxed">
          {SITE_CONFIG.aboutSummary}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Land i={0} className="cb-pane p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <Users size={18} className="text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Credits &amp; Data Sources</h2>
          </div>
          <div className="mt-4 grid gap-3.5">
            {PROJECTS_LIST.map((p) => (
              <div
                key={p.slug}
                className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
                  <h3 className="font-display text-sm font-bold">{p.name}</h3>
                </div>
                <p className="cb-muted mt-1.5 text-xs">
                  <strong>Role:</strong> {p.role}
                </p>
                <p className="cb-muted mt-1 text-xs">
                  <strong>Dataset:</strong> <span className="font-mono">{p.datasetSource}</span>
                </p>
                <p className="cb-muted mt-1 text-xs">
                  <strong>Attribution:</strong> {p.credits.join("; ")}
                </p>
              </div>
            ))}
          </div>
        </Land>

        <Land i={1} className="cb-pane p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <Code2 size={18} className="text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">How It Was Built</h2>
          </div>
          <p className="cb-muted mt-2 text-xs leading-relaxed">
            Built by <strong>{SITE_CONFIG.ownerName}</strong> · Last updated{" "}
            <span className="font-mono">{SITE_CONFIG.buildDate}</span>. Shipped as a 100% static
            client-side bundle with zero backend, zero runtime network calls, and zero telemetry.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {STACK.map((s) => (
              <li
                key={s}
                className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3 py-2 text-xs font-medium"
              >
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[var(--cb-up-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--cb-up)]">
            <ShieldCheck size={16} />
            Privacy guarantee: this site makes zero third-party network or analytics requests.
          </div>
        </Land>
      </div>

      {/* Analytics Glossary Reference */}
      <Land i={2} className="cb-pane p-5 sm:p-6" label="Analytics glossary">
        <div className="mb-4 flex items-center gap-2.5">
          <BookOpen size={18} className="text-[var(--accent)]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold">Analytics Glossary</h2>
            <p className="cb-faint text-xs">
              Plain-English definitions surfaced as inline popovers across the dashboard.
            </p>
          </div>
        </div>
        <dl className="m-0 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(GLOSSARY).map(([key, entry]) => {
            const matched =
              highlightTerm &&
              (key.toLowerCase() === highlightTerm ||
                entry.term.toLowerCase().includes(highlightTerm));
            return (
              <div
                key={key}
                className={`rounded-2xl border p-3.5 ${
                  matched
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--cb-line)] bg-[var(--cb-well)]"
                }`}
              >
                <dt className="font-display text-sm font-bold">{entry.term}</dt>
                <dd className="cb-muted m-0 mt-1 text-xs leading-relaxed">{entry.definition}</dd>
              </div>
            );
          })}
        </dl>
      </Land>
    </div>
  );
}
