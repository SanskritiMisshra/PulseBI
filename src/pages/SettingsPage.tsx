import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ShieldCheck } from "lucide-react";
import type { CorbelPalette, GalleryLayout, ThemeMode } from "@/types";
import { PROJECTS_LIST } from "@/data/projects";
import { SITE_CONFIG } from "@/site.config";
import { RiseTitle, Segmented, Switch } from "@/components/ui/corbel-primitives";
import { CALM } from "@/lib/motion";
import { useUiStore, type ProfileSettings } from "@/store/ui";
import { useThemeTransition } from "@/hooks/useThemeTransition";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

type SetTab = "profile" | "portfolio" | "preferences" | "credits";

const SET_TABS: { id: SetTab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "portfolio", label: "Portfolio" },
  { id: "preferences", label: "Preferences" },
  { id: "credits", label: "Credits & Team" },
];

/** Exact Corbel 4 palettes with 2x2 tile swatches */
const PALETTE_OPTS: { id: CorbelPalette; label: string; sw: string[] }[] = [
  { id: "mono", label: "Mono", sw: ["#121212", "#ffffff", "#e2e2de", "#a6a6a1"] },
  { id: "pastel", label: "Pastel", sw: ["#a9d2f1", "#a7e1ca", "#f1e08f", "#f6b4a3"] },
  { id: "ocean", label: "Ocean", sw: ["#173f5f", "#9fcbef", "#9fdce0", "#8fc6d6"] },
  { id: "sage", label: "Sage", sw: ["#234a3a", "#bfe0c4", "#ece2a8", "#e9c9a7"] },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || "S"
  );
}

function SetCard({
  i,
  title,
  sub,
  children,
}: {
  i: number;
  title: string;
  sub: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      aria-label={title}
      className="cb-pane grid gap-[18px] p-4 sm:px-[22px] sm:py-5"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: CALM, delay: 0.04 + i * 0.06 }}
    >
      <header>
        <h2 className="font-display text-[17px] font-bold tracking-[-0.01em]">{title}</h2>
        <p className="cb-faint mt-0.5 text-[13px]">{sub}</p>
      </header>
      {children}
    </motion.section>
  );
}

function Row({
  title,
  desc,
  children,
  id,
}: {
  title: string;
  desc: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <span className="grid min-w-0 flex-1 basis-[220px] gap-px">
        <b id={id} className="text-sm font-semibold">
          {title}
        </b>
        <small className="cb-faint text-[12.5px]">{desc}</small>
      </span>
      {children}
    </div>
  );
}

function Field({
  label,
  children,
  hint,
  err,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  err?: string | null;
  wide?: boolean;
}) {
  return (
    <label className={`grid min-w-0 gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="cb-muted text-[12.5px] font-semibold">{label}</span>
      {children}
      {err ? (
        <span className="text-[12px] font-semibold text-[var(--cb-down)]">{err}</span>
      ) : hint ? (
        <span className="cb-faint text-[12px]">{hint}</span>
      ) : null}
    </label>
  );
}

function PalettePicker({
  value,
  onChange,
}: {
  value: CorbelPalette;
  onChange: (p: CorbelPalette) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const d =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + PALETTE_OPTS.length) % PALETTE_OPTS.length;
    const opt = PALETTE_OPTS[n];
    if (!opt) return;
    onChange(opt.id);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby="cb-set-pal"
      className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-4"
    >
      {PALETTE_OPTS.map((p, i) => {
        const on = p.id === value;
        return (
          <button
            key={p.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(p.id)}
            onKeyDown={onKey(i)}
            className={`relative flex items-center gap-2.5 rounded-[14px] p-2 pr-3.5 text-[13px] font-semibold transition-all ${
              on
                ? "bg-[var(--cb-glass-3)] ring-2 ring-[var(--cb-text)]"
                : "border border-[var(--cb-line-2)] bg-[var(--cb-glass-2)] hover:bg-[var(--cb-glass-3)]"
            }`}
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 flex-none grid-cols-2 overflow-hidden rounded-[10px] ring-1 ring-black/10"
            >
              {p.sw.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
            <span>{p.label}</span>
            <AnimatePresence initial={false}>
              {on && (
                <motion.span
                  aria-hidden="true"
                  className="ml-auto grid h-[18px] w-[18px] place-items-center rounded-full bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.25, ease: CALM }}
                >
                  <Check size={11} strokeWidth={3} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </div>
  );
}

export function SettingsPage() {
  useDocumentTitle("Settings", "Profile, Corbel appearance palettes, portfolio details, preferences, and credits");

  const { theme, switchTheme } = useThemeTransition();
  const palette = useUiStore((s) => s.palette);
  const setPalette = useUiStore((s) => s.setPalette);
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);
  const setDarkAdapt = useUiStore((s) => s.setDarkAdaptCharts);
  const reducedMotion = useUiStore((s) => s.reducedMotionOverride);
  const setReducedMotion = useUiStore((s) => s.setReducedMotionOverride);
  const galleryLayout = useUiStore((s) => s.galleryLayout);
  const setGalleryLayout = useUiStore((s) => s.setGalleryLayout);
  const profile = useUiStore((s) => s.profile);
  const setProfile = useUiStore((s) => s.setProfile);
  const pushToast = useUiStore((s) => s.pushToast);

  const [tab, setTab] = useState<SetTab>("profile");
  const [draft, setDraft] = useState<ProfileSettings>(profile);
  const [errs, setErrs] = useState<{ ownerEmail?: string; appName?: string }>({});

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  const save = () => {
    const e: { ownerEmail?: string; appName?: string } = {};
    if (draft.ownerEmail.trim() && !EMAIL_RE.test(draft.ownerEmail.trim())) {
      e.ownerEmail = "Enter a valid email like name@domain.com";
    }
    if (!draft.appName.trim()) {
      e.appName = "Dashboard needs a name";
    }
    setErrs(e);
    if (e.ownerEmail || e.appName) {
      setTab(e.ownerEmail ? "profile" : "portfolio");
      pushToast("Check the highlighted field");
      return;
    }
    setProfile({
      ownerName: draft.ownerName.trim() || SITE_CONFIG.ownerName,
      ownerEmail: draft.ownerEmail.trim(),
      appName: draft.appName.trim(),
      tagline: draft.tagline.trim(),
      github: draft.github.trim(),
      linkedin: draft.linkedin.trim(),
    });
    pushToast("Settings saved");
  };

  const discard = () => {
    setDraft(profile);
    setErrs({});
    pushToast("Changes discarded");
  };

  const contributors = [
    { name: profile.ownerName, role: "Owner · Portfolio & Audit", detail: profile.ownerEmail || "Portfolio Author", hue: 206, you: true },
    { name: "Girish Shenoy", role: "Website Traffic Notebook Author", detail: "github.com/girishshen/Website-Traffic-Analysis", hue: 190 },
    { name: "Juhi Badiyani", role: "US Superstore Reference", detail: "Kaggle notebook credit", hue: 35 },
    { name: "Alaa Sedeeq", role: "US Superstore Reference", detail: "Kaggle notebook credit", hue: 155 },
    { name: "Deepak Mittal", role: "US Superstore Reference", detail: "Kaggle notebook credit", hue: 280 },
    { name: "Alfido Tech", role: "Customer Behavior Task 1", detail: "Dataset & task brief", hue: 330 },
  ];

  return (
    <div className="grid gap-4 pb-6">
      <div>
        <span className="cb-faint text-xs font-semibold uppercase tracking-wider">
          Workspace &amp; Appearance
        </span>
        <RiseTitle text="Settings" className="mt-1" />
      </div>

      <div className="cb-noscroll -mx-1 overflow-x-auto px-1 py-0.5">
        <Segmented<SetTab>
          items={SET_TABS}
          value={tab}
          onChange={setTab}
          label="Settings sections"
          tabs
        />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          aria-label={SET_TABS.find((t) => t.id === tab)?.label}
          className="grid gap-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
          transition={{ duration: 0.35, ease: CALM }}
        >
          {tab === "profile" && (
            <>
              <SetCard
                i={0}
                title="Your profile"
                sub="How your name and identity appear across the portfolio header, footer, and exports."
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className="grid h-14 w-14 flex-none place-items-center rounded-full bg-[var(--accent-soft)] font-display text-lg font-bold text-[var(--accent)]"
                    aria-hidden="true"
                  >
                    {initialsOf(draft.ownerName)}
                  </span>
                  <span className="grid min-w-0">
                    <b className="font-display truncate text-base font-bold">
                      {draft.ownerName || " "}
                    </b>
                    <small className="cb-faint text-[12.5px]">
                      Owner · {profile.appName}
                    </small>
                  </span>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <Field label="Full name">
                    <input
                      className="cb-input"
                      value={draft.ownerName}
                      maxLength={60}
                      onChange={(e) => setDraft((d) => ({ ...d, ownerName: e.target.value }))}
                    />
                  </Field>
                  <Field label="Email" err={errs.ownerEmail}>
                    <input
                      className="cb-input"
                      type="email"
                      value={draft.ownerEmail}
                      onChange={(e) => {
                        setDraft((d) => ({ ...d, ownerEmail: e.target.value }));
                        if (errs.ownerEmail) setErrs((x) => ({ ...x, ownerEmail: undefined }));
                      }}
                    />
                  </Field>
                  <Field label="Role" hint="Data analyst portfolio owner.">
                    <input
                      className="cb-input cb-muted"
                      value="Data Analyst · Owner"
                      readOnly
                      aria-readonly="true"
                    />
                  </Field>
                </div>
              </SetCard>

              <SetCard
                i={1}
                title="Appearance"
                sub="Applies straight away, on this device. Switch between Light/Dark and Corbel's four palettes."
              >
                <Row title="Theme" desc="Dark is easier on the eyes in the evening.">
                  <Segmented<ThemeMode>
                    items={[
                      { id: "light", label: "Light" },
                      { id: "dark", label: "Dark" },
                    ]}
                    value={theme}
                    label="Theme"
                    onChange={(t) =>
                      switchTheme(
                        t,
                        document.activeElement instanceof HTMLElement
                          ? document.activeElement
                          : null,
                      )
                    }
                  />
                </Row>

                <div className="border-t border-[var(--cb-line)] pt-4">
                  <Row
                    id="cb-set-pal"
                    title="Colour"
                    desc="Mono, Pastel, Ocean, or Sage. Status colours keep their meaning in every palette."
                  >
                    <PalettePicker
                      value={palette}
                      onChange={(p) => {
                        setPalette(p);
                        pushToast(`Switched palette to ${p}`);
                      }}
                    />
                  </Row>
                </div>
              </SetCard>
            </>
          )}

          {tab === "portfolio" && (
            <>
              <SetCard
                i={0}
                title="Portfolio details"
                sub="Shown in the top bar, footer, and About credits."
              >
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <Field label="Dashboard name" err={errs.appName}>
                    <input
                      className="cb-input"
                      value={draft.appName}
                      maxLength={40}
                      onChange={(e) => {
                        setDraft((d) => ({ ...d, appName: e.target.value }));
                        if (errs.appName) setErrs((x) => ({ ...x, appName: undefined }));
                      }}
                    />
                  </Field>
                  <Field label="GitHub repository URL">
                    <input
                      className="cb-input"
                      value={draft.github}
                      placeholder="https://github.com/..."
                      onChange={(e) => setDraft((d) => ({ ...d, github: e.target.value }))}
                    />
                  </Field>
                  <Field label="LinkedIn URL">
                    <input
                      className="cb-input"
                      value={draft.linkedin}
                      placeholder="https://linkedin.com/in/..."
                      onChange={(e) => setDraft((d) => ({ ...d, linkedin: e.target.value }))}
                    />
                  </Field>
                  <Field label="Tagline" wide>
                    <input
                      className="cb-input"
                      value={draft.tagline}
                      onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))}
                    />
                  </Field>
                </div>
              </SetCard>

              <SetCard
                i={1}
                title="Active Analytics Projects"
                sub="All three projects accessible from the horizontal top switcher."
              >
                <div className="grid gap-3 md:grid-cols-3">
                  {PROJECTS_LIST.map((p) => (
                    <div
                      key={p.slug}
                      className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] p-3.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
                        <b className="font-display text-sm">{p.short}</b>
                        <span className="cb-faint ml-auto font-mono text-[11px]">
                          {p.chartCount > 0 ? `${p.chartCount} PNGs` : "Audit"}
                        </span>
                      </div>
                      <p className="cb-muted mt-1.5 text-xs">{p.datasetRowsCols}</p>
                    </div>
                  ))}
                </div>
              </SetCard>
            </>
          )}

          {tab === "preferences" && (
            <SetCard
              i={0}
              title="Display & Accessibility Preferences"
              sub="Saved locally in your browser — zero network requests."
            >
              <ul className="m-0 grid list-none p-0">
                <li className="border-b border-[var(--cb-line)] pb-3.5">
                  <Row
                    title="Dark-adapt chart images (experimental)"
                    desc="Applies invert(1) hue-rotate(180deg) to white-background matplotlib/Plotly PNGs (colours change)."
                  >
                    <Switch
                      checked={darkAdapt}
                      onChange={setDarkAdapt}
                      label="Dark-adapt chart images"
                    />
                  </Row>
                </li>
                <li className="border-b border-[var(--cb-line)] py-3.5">
                  <Row
                    title="Reduce motion"
                    desc="Disables page transitions, pill glides, and KPI count-ups."
                  >
                    <Switch
                      checked={reducedMotion}
                      onChange={setReducedMotion}
                      label="Reduce motion"
                    />
                  </Row>
                </li>
                <li className="pt-3.5">
                  <Row
                    title="Default gallery layout"
                    desc="Choose how chart cards arrange in Sales and Traffic galleries."
                  >
                    <Segmented<GalleryLayout>
                      small
                      label="Gallery layout"
                      value={galleryLayout}
                      onChange={setGalleryLayout}
                      items={[
                        { id: "grid", label: "Grid" },
                        { id: "masonry", label: "Masonry" },
                        { id: "list", label: "List" },
                      ]}
                    />
                  </Row>
                </li>
              </ul>
            </SetCard>
          )}

          {tab === "credits" && (
            <SetCard
              i={0}
              title="Credits & Attribution"
              sub={`${contributors.length} attributed sources across 3 projects · Last updated ${SITE_CONFIG.buildDate}`}
            >
              <div className="cb-well h-2 overflow-hidden rounded-full" aria-hidden="true">
                <motion.span
                  className="block h-full origin-left rounded-full bg-[var(--accent)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, ease: CALM }}
                />
              </div>
              <ul className="m-0 grid list-none p-0">
                {contributors.map((m) => (
                  <li
                    key={m.name}
                    className="flex flex-wrap items-center gap-3 border-b border-[var(--cb-line)] py-3 last:border-b-0"
                  >
                    <span
                      className="grid h-9 w-9 flex-none place-items-center rounded-full font-display text-xs font-bold"
                      style={{
                        background: `hsl(${m.hue} 65% 88%)`,
                        color: `hsl(${m.hue} 45% 24%)`,
                      }}
                    >
                      {initialsOf(m.name)}
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <b className="truncate text-sm font-semibold">
                        {m.name}
                        {m.you && (
                          <span className="cb-well ml-2 rounded-full px-2 py-0.5 text-[11px]">
                            You
                          </span>
                        )}
                      </b>
                      <small className="cb-faint truncate text-xs">{m.detail}</small>
                    </span>
                    <span className="cb-muted text-xs font-semibold">{m.role}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-2 rounded-2xl bg-[var(--cb-up-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--cb-up)]">
                <ShieldCheck size={16} />
                100 % static &amp; privacy-first: zero third-party requests, analytics, or telemetry.
              </div>
            </SetCard>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Corbel Sticky Save Bar (rises when draft differs from saved) */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            role="region"
            aria-label="Unsaved changes"
            className="cb-float sticky bottom-[88px] z-20 flex items-center gap-2 rounded-full p-1.5 pl-4 lg:bottom-4"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24, transition: { duration: 0.2 } }}
            transition={{ duration: 0.4, ease: CALM }}
          >
            <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">
              You have unsaved changes
            </span>
            <button type="button" className="cb-btn cb-btn-ghost cb-btn-sm" onClick={discard}>
              Discard
            </button>
            <button type="button" className="cb-btn cb-btn-ink cb-btn-sm" onClick={save}>
              Save
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
