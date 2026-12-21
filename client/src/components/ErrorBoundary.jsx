import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('Uncaught UI error:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-[75vh] flex-col items-start justify-center bg-[#090909] px-6 py-24 text-[#E9E5DD] sm:px-10">
          <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#C46B42] uppercase">
            Runtime Recovery
          </p>
          <h1 className="font-display mt-3 text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] uppercase">
            Something Interrupted Rendering.
          </h1>
          <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-[#AAA69E]">
            Reload the page to restore the archive session.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-8 cursor-pointer bg-[#C46B42] px-6 py-3 font-mono text-xs font-semibold tracking-[0.16em] text-[#090909] uppercase transition-colors hover:bg-[#E9E5DD]"
          >
            Reload Page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
