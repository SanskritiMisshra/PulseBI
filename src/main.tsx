import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Self-hosted fonts (zero runtime CDN calls)
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";

import "./styles/index.css";
import { App } from "./App";
import { useUiStore } from "@/store/ui";

// Track PWA-lite offline precache readiness (registered automatically by vite-plugin-pwa)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.ready
    .then(() => {
      useUiStore.getState().setOfflineReady(true);
    })
    .catch(() => {
      // ignore in environments without SW support
    });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
