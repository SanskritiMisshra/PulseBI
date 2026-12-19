export interface SiteConfig {
  appName: string;
  tagline: string;
  ownerName: string;
  ownerRole: string;
  ownerInitials: string;
  links: {
    github: string;
    linkedin: string;
    email: string;
  };
  buildDate: string;
  aboutSummary: string;
}

export const SITE_CONFIG: SiteConfig = {
  appName: "PulseBI",
  tagline: "Three analytics projects — sales, web traffic and customer behaviour",
  ownerName: "Sanskriti",
  ownerRole: "Data Analytics Portfolio",
  ownerInitials: "S",
  links: {
    github: "",
    linkedin: "",
    email: "",
  },
  buildDate: typeof __BUILD_DATE__ !== "undefined" ? __BUILD_DATE__ : "2026-12-20",
  aboutSummary:
    "PulseBI is a static, zero-backend analytics portfolio built with React, TypeScript, Tailwind CSS, Recharts, pdf.js, and a Corbel-inspired glass and tactile-tile interface. Every figure, chart, and code-review caveat comes directly from the source notebooks and audited markdown documentation — with zero fabricated results.",
};
