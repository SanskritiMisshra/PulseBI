import * as Popover from "@radix-ui/react-popover";
import { BookOpen } from "lucide-react";
import { GLOSSARY } from "@/content/glossary";
import { cn } from "@/lib/utils";

interface GlossaryTermProps {
  term: keyof typeof GLOSSARY | string;
  children?: React.ReactNode;
  className?: string;
}

export function GlossaryTerm({ term, children, className }: GlossaryTermProps) {
  const entry =
    GLOSSARY[term] ??
    Object.values(GLOSSARY).find(
      (g) =>
        g.term.toLowerCase() === term.toLowerCase() ||
        g.aliases?.some((a) => a.toLowerCase() === term.toLowerCase()),
    );

  if (!entry) {
    return <span className={className}>{children ?? term}</span>;
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={cn(
            "inline cursor-help border-b border-dotted border-[var(--accent)] font-medium text-inherit transition-colors hover:text-[var(--accent)]",
            className,
          )}
        >
          {children ?? term}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={6}
          className="cb-float z-[120] max-w-[300px] rounded-2xl p-3.5 text-left text-xs leading-relaxed text-[var(--cb-text)]"
        >
          <div className="mb-1.5 flex items-center gap-1.5 font-display text-[13px] font-bold text-[var(--accent)]">
            <BookOpen size={13} aria-hidden="true" />
            <span>{entry.term}</span>
          </div>
          <p className="cb-muted m-0">{entry.definition}</p>
          <Popover.Arrow className="fill-[var(--cb-float)]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
