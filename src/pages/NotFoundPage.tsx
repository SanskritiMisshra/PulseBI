import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { RiseTitle } from "@/components/ui/corbel-primitives";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <div className="cb-pane mx-auto my-12 flex max-w-lg flex-col items-center gap-3 p-8 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <Compass size={26} aria-hidden="true" />
      </span>
      <span className="cb-faint font-mono text-xs font-bold uppercase tracking-widest">404</span>
      <RiseTitle text="Route not found" className="text-2xl" />
      <p className="cb-muted text-sm">
        That dashboard view doesn&apos;t exist — jump back to the Sales Dashboard to explore all three projects.
      </p>
      <Link to="/sales/dashboard" className="cb-btn cb-btn-ink mt-2">
        <ArrowLeft size={15} />
        Back to Dashboard
      </Link>
    </div>
  );
}
