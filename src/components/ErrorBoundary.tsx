import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { Language } from '../types/portal';

interface ErrorBoundaryProps {
  children: ReactNode;
  lang: Language;
  sectionLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * A10:2025 — Mishandling of Exceptional Conditions.
 * Isolates rendering faults with a clean accessible recovery fallback and never leaks internal stack traces.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Intentionally suppresses raw stack traces in UI (A02/A10)
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      const isAr = this.props.lang === 'ar';
      return (
        <div
          role="alert"
          className="mx-auto my-8 max-w-2xl rounded-xl border border-[#1B2775]/20 bg-[#F3F0FA] p-6 text-[#111827]"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B2775] text-[#F2BE22]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-[#1B2775]">
                {isAr
                  ? 'تعذر عرض هذا القسم مؤقتاً'
                  : 'Impossible d’afficher cette section temporairement'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                {isAr
                  ? 'تم احتواء الخطأ بشكل آمن لحماية الجلسة. يمكنك إعادة المحاولة دون فقدان بياناتك.'
                  : 'Une erreur inattendue a été isolée en toute sécurité. Vous pouvez recharger cette section sans perdre votre session.'}
              </p>
              <button
                type="button"
                onClick={this.handleReset}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#131C57]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{isAr ? 'إعادة تحميل القسم' : 'Recharger la section'}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
