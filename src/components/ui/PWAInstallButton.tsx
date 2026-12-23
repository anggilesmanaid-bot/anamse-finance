import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Modal } from './Modal';

export const PWAInstallButton: React.FC<{ variant?: 'header' | 'sidebar' }> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Sembunyikan jika sudah berjalan sebagai aplikasi PWA terinstal
  if (isInstalled) {
    return null;
  }

  // Hanya tampilkan jika browser mendukung install prompt atau berjalan di iOS Safari
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0 text-[#0A84FF]" />
          <span>{isIOS ? 'Instal di iOS' : 'Instal Aplikasi'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label={isIOS ? 'Instal di iOS' : 'Instal Aplikasi'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 shrink-0 text-[#0A84FF]" />
          <span>{isIOS ? 'Instal iOS' : 'Instal'}</span>
        </button>
      )}

      <Modal
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title="Instal di iPhone / iPad"
        subtitle="Pasang ANAMSEL Finance ke layar utama agar dapat dibuka seperti aplikasi native."
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3 text-xs text-[#F5F5F7] leading-relaxed">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] flex items-center justify-center shrink-0 font-semibold">
                1
              </span>
              <p className="pt-0.5">
                Buka aplikasi ini di <strong>Safari</strong>, lalu ketuk ikon{' '}
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.08] font-medium">
                  <Share className="w-3 h-3 text-[#0A84FF]" />
                  Bagikan
                </span>{' '}
                di bilah menu Safari.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] flex items-center justify-center shrink-0 font-semibold">
                2
              </span>
              <p className="pt-0.5">
                Gulir ke bawah dan pilih{' '}
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.08] font-medium">
                  <PlusSquare className="w-3 h-3 text-[#30D158]" />
                  Tambah ke Layar Utama
                </span>
                .
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0A84FF]/20 text-[#0A84FF] flex items-center justify-center shrink-0 font-semibold">
                3
              </span>
              <p className="pt-0.5">
                Ketuk <strong>Tambah</strong> di kanan atas untuk menyelesaikan instalasi.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="w-full py-2.5 rounded-xl accent-bg text-white text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            <span>Mengerti</span>
          </button>
        </div>
      </Modal>
    </>
  );
};
