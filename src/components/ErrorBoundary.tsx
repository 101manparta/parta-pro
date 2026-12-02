import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0c0d10] text-amber-300 font-crt flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-amber-500/40 bg-[#14161b] p-6 rounded space-y-3">
            <div className="text-sm font-bold tracking-wider text-amber-400">
              SYSTEM RECOVERY // TERMINAL ERROR
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Terjadi kesalahan saat memproses data aplikasi. Muat ulang halaman untuk memulihkan sesi terminal.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-amber-500 text-zinc-950 font-bold text-xs rounded cursor-pointer hover:bg-amber-400"
            >
              MUAT ULANG HALAMAN
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
