import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught runtime error caught by ErrorBoundary:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[100dvh] w-full bg-background flex flex-col items-center justify-center p-6 text-center">
          <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-6 max-w-sm w-full shadow-soft">
            <div className="h-12 w-12 rounded-full bg-destructive/20 text-destructive mx-auto grid place-items-center mb-3">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-foreground">Something went wrong</h2>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              {this.state.error?.message || "An unexpected error occurred while loading this view."}
            </p>

            <div className="flex flex-col gap-2 mt-5">
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-xs font-semibold text-primary-foreground shadow-sm active:scale-95 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Try Again
              </button>
              <a
                href="/"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-border py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground active:scale-95 transition"
              >
                <Home className="h-3.5 w-3.5" /> Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
