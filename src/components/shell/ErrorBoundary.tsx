import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
  resetKey?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unexpected rendering error" };
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: "" });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[PulseBI ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="cb-pane mx-auto my-8 max-w-lg p-6 text-center">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--cb-down-soft)] text-[var(--cb-down)]">
            <AlertTriangle size={22} aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold">Something went wrong in this view</h2>
          <p className="cb-muted mt-1.5 text-sm">{this.state.message}</p>
          <button
            type="button"
            className="cb-btn cb-btn-ink mt-4"
            onClick={() => this.setState({ hasError: false, message: "" })}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
