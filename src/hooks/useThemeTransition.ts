import { useCallback } from "react";
import { useReducedMotion } from "motion/react";
import { useUiStore } from "@/store/ui";
import type { ThemeMode } from "@/types";

export function useThemeTransition() {
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const reducedMotionOverride = useUiStore((s) => s.reducedMotionOverride);
  const systemReduce = useReducedMotion();
  const reduce = Boolean(systemReduce || reducedMotionOverride);

  const switchTheme = useCallback(
    (next: ThemeMode, triggerEl?: HTMLElement | null) => {
      if (next === theme) return;
      const apply = () => {
        setTheme(next);
        document.documentElement.dataset.theme = next;
      };
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };
      if (!doc.startViewTransition || reduce || !triggerEl) {
        apply();
        return;
      }
      const r = triggerEl.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const end = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      doc
        .startViewTransition(apply)
        .ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
            {
              duration: 540,
              easing: "cubic-bezier(.65,0,.35,1)",
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {
          // graceful fallback
        });
    },
    [theme, setTheme, reduce],
  );

  const toggleTheme = useCallback(
    (triggerEl?: HTMLElement | null) => {
      switchTheme(theme === "dark" ? "light" : "dark", triggerEl);
    },
    [theme, switchTheme],
  );

  return { theme, switchTheme, toggleTheme };
}
