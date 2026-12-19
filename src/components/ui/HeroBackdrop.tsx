/** Subtle generative SVG dot-grid & contour backdrop derived from --accent (no stock art). */
export function HeroBackdrop({ variant = "grid" }: { variant?: "grid" | "contour" | "mesh" }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={`dots-${variant}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="var(--accent)" fillOpacity="0.45" />
        </pattern>
        <radialGradient id={`fade-${variant}`} cx="78%" cy="22%" r="72%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#dots-${variant})`} />
      <rect width="100%" height="100%" fill={`url(#fade-${variant})`} />
      {variant === "contour" && (
        <g stroke="var(--accent)" strokeOpacity="0.18" fill="none" strokeWidth="1.2">
          <ellipse cx="82%" cy="35%" rx="180" ry="70" />
          <ellipse cx="82%" cy="35%" rx="260" ry="110" />
          <ellipse cx="82%" cy="35%" rx="340" ry="155" />
        </g>
      )}
    </svg>
  );
}
