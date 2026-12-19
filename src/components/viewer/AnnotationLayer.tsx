import { useState } from "react";
import type { ChartAnnotation } from "@/types";

interface AnnotationLayerProps {
  annotations: ChartAnnotation[];
  visible: boolean;
}

export function AnnotationLayer({ annotations, visible }: AnnotationLayerProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (!visible || annotations.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {annotations.map((ann, idx) => {
        const isOpen = activeIdx === idx;
        const alignRight = ann.x > 0.62;
        const alignBottom = ann.y > 0.68;

        return (
          <div
            key={`${ann.label}-${idx}`}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${ann.x * 100}%`, top: `${ann.y * 100}%` }}
            onMouseEnter={() => setActiveIdx(idx)}
            onMouseLeave={() => setActiveIdx(null)}
          >
            <button
              type="button"
              aria-label={`Annotation ${idx + 1}: ${ann.label}. ${ann.text}`}
              aria-expanded={isOpen}
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((cur) => (cur === idx ? null : idx));
              }}
              onFocus={() => setActiveIdx(idx)}
              onBlur={() => setActiveIdx(null)}
              className="annotation-pin grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-[var(--accent)] font-display text-xs font-bold text-[#0b0f17] shadow-lg transition-transform hover:scale-110"
            >
              {idx + 1}
            </button>

            {isOpen && (
              <div
                role="tooltip"
                className={`cb-float pointer-events-none absolute z-20 w-[230px] rounded-2xl p-3 text-left text-xs text-[var(--cb-text)] ${
                  alignRight ? "right-0" : "left-0"
                } ${alignBottom ? "bottom-9" : "top-9"}`}
              >
                <p className="font-display font-bold text-[var(--accent)]">{ann.label}</p>
                <p className="cb-muted mt-1 leading-relaxed">{ann.text}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
