import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-sm rounded-3xl border border-dashed border-coral/60 bg-surface p-6 text-center text-cream backdrop-blur-md">
          <AlertTriangle className="mx-auto h-9 w-9 text-coral" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">Something went wrong</h2>
          <p className="mt-1 text-sm text-lavender">
            Please reload the app to recover your session.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-cta-gradient px-5 py-2.5 text-sm font-extrabold text-night"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reload App</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
