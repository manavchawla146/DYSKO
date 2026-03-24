import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong in the jungle!";
      let details = "";

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `Jungle Radio Error: ${parsed.operationType} failed.`;
            details = parsed.error;
          }
        }
      } catch (e) {
        // Not a JSON error
        details = this.state.error?.message || "";
      }

      return (
        <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-8 text-center">
          <div className="bg-white p-12 rounded-[50px] shadow-2xl border-4 border-red-200 max-w-md w-full">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <AlertCircle size={48} className="text-red-600" />
            </div>
            <h1 className="text-3xl font-black text-red-900 mb-4">{errorMessage}</h1>
            <p className="text-red-700 mb-8 leading-relaxed">
              {details || "The jungle vines are a bit tangled. Let's try to clear them!"}
            </p>
            <button
              onClick={handleReset}
              className="w-full bg-red-500 hover:bg-red-600 text-white p-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <RefreshCcw size={20} />
              RESTART ADVENTURE
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function handleReset() {
  window.location.reload();
}
