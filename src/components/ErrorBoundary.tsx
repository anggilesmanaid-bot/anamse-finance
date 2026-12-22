import React from 'react';
import { IOS27AlertTriangle, IOS27RotateCcw } from './ui/IOS27Icon';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Terjadi kesalahan pada aplikasi.' };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Tidak dapat memproses permintaan saat ini.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMsg = 'Akses database ditolak. Pastikan Anda telah masuk dengan akun Google yang terverifikasi.';
      } else if (this.state.message.includes('Quota exceeded')) {
        friendlyMsg = 'Kuota harian database tercapai. Kuota akan direset besok.';
      }
      return (
        <div className="min-h-dvh bg-black text-[#F5F5F7] flex items-center justify-center p-6">
          <div className="apple-card rounded-3xl max-w-md w-full p-8 text-center">
            <div className="w-12 h-12 rounded-[26.5%] bg-[#FF453A]/18 border border-[#FF453A]/30 text-[#FF453A] flex items-center justify-center mx-auto mb-5">
              <IOS27AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight mb-2">Terjadi Kendala</h1>
            <p className="text-sm text-[#A1A1A6] leading-relaxed mb-6">{friendlyMsg}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <IOS27RotateCcw className="w-4 h-4" />
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
