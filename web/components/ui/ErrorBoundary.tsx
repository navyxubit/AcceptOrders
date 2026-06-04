"use client";

import { Component, type ReactNode } from "react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="text-center p-8 max-w-md">
              <ExclamationTriangleIcon className="w-12 h-12 text-warning mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-text-primary mb-2">
                Something went wrong
              </h2>
              <p className="text-sm text-text-secondary mb-4">
                {this.state.error?.message || "An unexpected error occurred"}
              </p>
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-4 py-2 bg-primary text-white rounded-button text-sm font-medium hover:bg-primary-dark transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
