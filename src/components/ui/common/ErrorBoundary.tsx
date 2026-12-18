import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { logger } from '../../../utils/logger';

interface ErrorBoundaryProps {
  children: ReactNode;
  scope: string;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Production React ErrorBoundary for catching WebGL or UI runtime exceptions
 * without crashing the entire expo showcase.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error(this.props.scope, error.message, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#030712] p-6 text-slate-100">
          <div className="max-w-md rounded-xl border border-rose-500/40 bg-slate-950/90 p-5 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/15 text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
              {this.props.fallbackTitle ?? 'Visualization Recovery Mode'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {this.props.fallbackMessage ??
                'A rendering subsystem encountered an unexpected state. You can reinitialize cleanly without losing session context.'}
            </p>
            <div className="mt-2 rounded border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 font-mono text-[10px] text-rose-300">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={this.handleRetry}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/20 px-4 py-1.5 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reinitialize View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
