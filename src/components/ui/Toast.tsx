import { IOS27AlertCircle, IOS27CheckCircle, IOS27Info, IOS27X } from './IOS27Icon';
import { useFinance } from '../../context/FinanceContext';

export function Toast() {
  const { toast, dismissToast } = useFinance();
  if (!toast) return null;

  const Icon =
    toast.tone === 'error'
      ? IOS27AlertCircle
      : toast.tone === 'info'
        ? IOS27Info
        : IOS27CheckCircle;
  const toneColor =
    toast.tone === 'error'
      ? 'text-[#FF3B30]'
      : toast.tone === 'info'
        ? 'text-[#0088FF]'
        : 'text-[#34C759]';

  return (
    <div key={toast.id} className="fixed top-safe-toast left-1/2 -translate-x-1/2 z-[80] px-4 w-full max-w-sm pointer-events-none">
      <div
        role="status"
        className="pointer-events-auto apple-glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl shadow-black/60 ios-toast-enter"
      >
        <Icon className={`w-4 h-4 shrink-0 ${toneColor}`} />
        <span className="text-sm font-medium text-[#F5F5F7] flex-1 leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Tutup notifikasi"
          className="text-[#8E8E93] hover:text-[#F5F5F7] transition-colors cursor-pointer"
        >
          <IOS27X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
