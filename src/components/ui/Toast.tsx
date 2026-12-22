import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export function Toast() {
  const { toast, dismissToast } = useFinance();
  if (!toast) return null;

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;
  const toneColor =
    toast.tone === 'error'
      ? 'text-[#FF453A]'
      : toast.tone === 'info'
        ? 'accent-text'
        : 'text-[#30D158]';

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-4 w-full max-w-sm pointer-events-none">
      <div
        role="status"
        className="pointer-events-auto apple-glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl shadow-black/60"
      >
        <Icon className={`w-4 h-4 shrink-0 ${toneColor}`} />
        <span className="text-sm font-medium text-[#F5F5F7] flex-1 leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Tutup notifikasi"
          className="text-[#8E8E93] hover:text-[#F5F5F7] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
