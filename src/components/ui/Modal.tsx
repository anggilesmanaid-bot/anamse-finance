import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { IOS27X } from './IOS27Icon';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

let openModalCount = 0;

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    openModalCount += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = '';
      }
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-3.5 sm:px-6 pt-[max(0.875rem,env(safe-area-inset-top,0px))] pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] ios-modal-backdrop ios-backdrop-enter"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[88dvh] flex flex-col ios-modal-surface rounded-[26px] overflow-hidden ios-sheet-enter`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-white/[0.08] shrink-0">
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] sm:text-lg font-semibold tracking-tight text-[#F5F5F7] leading-snug break-words">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#A1A1A6] mt-0.5 leading-relaxed">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#F5F5F7] flex items-center justify-center shrink-0 transition-all duration-200 active:scale-90 cursor-pointer"
          >
            <IOS27X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
