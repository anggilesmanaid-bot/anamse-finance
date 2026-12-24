import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IOS27Check,
  IOS27Copy,
  IOS27Download,
  IOS27Plus,
  IOS27X,
} from './IOS27Icon';
import { formatCurrency, formatDateID } from '../../lib/format';
import type { AddTransactionMode, CurrencyCode } from '../../types/finance';

export interface TransactionReceiptData {
  kind: AddTransactionMode;
  referenceNo: string;
  timestampText: string;
  title: string;
  amount: number;
  categoryName?: string;
  accountName?: string;
  sourceAccountName?: string;
  targetAccountName?: string;
  convertDirection?: 'to_cash' | 'to_bank';
  dateISO: string;
  note?: string;
  updatedAccountLabel?: string;
  updatedAccountBalance?: number;
}

interface TransactionReceiptModalProps {
  receipt: TransactionReceiptData | null;
  currency: CurrencyCode;
  hideBalances: boolean;
  isLightMode?: boolean;
  onClose: () => void;
  onNewTransaction: (mode: AddTransactionMode) => void;
}

function buildReceiptText(
  receipt: TransactionReceiptData,
  fmt: (val: number) => string
): string {
  const lines: string[] = [
    receipt.kind === 'konversi' ? 'BUKTI KONVERSI ANAMSEL' : 'BUKTI TRANSAKSI ANAMSEL',
    `Status       : Berhasil`,
    `No. Referensi: ${receipt.referenceNo}`,
    `Waktu        : ${receipt.timestampText}`,
    `--------------------------------`,
    `Jenis        : ${
      receipt.kind === 'konversi'
        ? receipt.convertDirection === 'to_cash'
          ? 'Konversi Rekening ke Tunai'
          : 'Konversi Tunai ke Rekening'
        : receipt.kind === 'pemasukan'
          ? 'Pemasukan'
          : 'Pengeluaran'
    }`,
    `Nominal      : ${fmt(receipt.amount)}`,
  ];

  if (receipt.kind === 'konversi') {
    if (receipt.sourceAccountName) lines.push(`Dari Akun    : ${receipt.sourceAccountName}`);
    if (receipt.targetAccountName) lines.push(`Ke Akun      : ${receipt.targetAccountName}`);
  } else {
    lines.push(`Keterangan   : ${receipt.title}`);
    if (receipt.categoryName) lines.push(`Kategori     : ${receipt.categoryName}`);
    if (receipt.accountName) lines.push(`Sumber Dana  : ${receipt.accountName}`);
  }

  lines.push(`Tanggal      : ${formatDateID(receipt.dateISO)}`);
  if (receipt.note) lines.push(`Catatan      : ${receipt.note}`);
  if (receipt.updatedAccountLabel && typeof receipt.updatedAccountBalance === 'number') {
    lines.push(`${receipt.updatedAccountLabel}: ${fmt(receipt.updatedAccountBalance)}`);
  }

  return lines.join('\n');
}

function downloadReceiptPNG(
  receipt: TransactionReceiptData,
  fmt: (val: number) => string,
  isLightMode: boolean
) {
  const width = 760;
  const rows: Array<[string, string]> = [
    ['Status', 'Berhasil'],
    ['No. Referensi', receipt.referenceNo],
    [
      'Jenis',
      receipt.kind === 'konversi'
        ? receipt.convertDirection === 'to_cash'
          ? 'Rekening ke Tunai'
          : 'Tunai ke Rekening'
        : receipt.kind === 'pemasukan'
          ? 'Pemasukan'
          : 'Pengeluaran',
    ],
  ];

  if (receipt.kind === 'konversi') {
    if (receipt.sourceAccountName) rows.push(['Dari Akun', receipt.sourceAccountName]);
    if (receipt.targetAccountName) rows.push(['Ke Akun', receipt.targetAccountName]);
  } else {
    rows.push(['Keterangan', receipt.title]);
    if (receipt.categoryName) rows.push(['Kategori', receipt.categoryName]);
    if (receipt.accountName) rows.push(['Sumber Dana', receipt.accountName]);
  }

  rows.push(['Tanggal', formatDateID(receipt.dateISO)]);
  if (receipt.note) rows.push(['Catatan', receipt.note]);
  if (receipt.updatedAccountLabel && typeof receipt.updatedAccountBalance === 'number') {
    rows.push([receipt.updatedAccountLabel, fmt(receipt.updatedAccountBalance)]);
  }

  const rowHeight = 46;
  const height = 410 + rows.length * rowHeight + 60;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  const bg = isLightMode ? '#F4F6FB' : '#12151E';
  const cardBg = isLightMode ? '#FFFFFF' : '#1C1F2B';
  const textPrimary = isLightMode ? '#1C1C1E' : '#F5F5F7';
  const textMuted = isLightMode ? '#6C6C70' : '#9BA1B0';
  const dividerColor = isLightMode ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer receipt card
  ctx.fillStyle = cardBg;
  ctx.beginPath();
  ctx.roundRect(36, 36, width - 72, height - 72, 28);
  ctx.fill();

  // Emerald check badge
  ctx.fillStyle = 'rgba(48, 209, 88, 0.16)';
  ctx.beginPath();
  ctx.arc(width / 2, 118, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#30D158';
  ctx.beginPath();
  ctx.arc(width / 2, 118, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(width / 2 - 12, 119);
  ctx.lineTo(width / 2 - 3, 128);
  ctx.lineTo(width / 2 + 14, 108);
  ctx.stroke();

  // Title & timestamp
  ctx.textAlign = 'center';
  ctx.fillStyle = textPrimary;
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    receipt.kind === 'konversi' ? 'Konversi Berhasil' : 'Transaksi Berhasil',
    width / 2,
    196
  );

  ctx.fillStyle = textMuted;
  ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(receipt.timestampText, width / 2, 228);

  // Nominal
  ctx.fillStyle =
    receipt.kind === 'pemasukan'
      ? '#30D158'
      : receipt.kind === 'pengeluaran'
        ? '#FF453A'
        : '#0A84FF';
  ctx.font = '700 44px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const amountPrefix =
    receipt.kind === 'pemasukan' ? '+ ' : receipt.kind === 'pengeluaran' ? '− ' : '';
  ctx.fillText(`${amountPrefix}${fmt(receipt.amount)}`, width / 2, 294);

  // Dashed divider
  ctx.save();
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(76, 336);
  ctx.lineTo(width - 76, 336);
  ctx.stroke();
  ctx.restore();

  // Key-value rows
  let y = 384;
  for (const [label, value] of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = textMuted;
    ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(label, 76, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = label === 'Status' ? '#30D158' : textPrimary;
    ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const trimmed = value.length > 34 ? `${value.slice(0, 32)}…` : value;
    ctx.fillText(trimmed, width - 76, y);
    y += rowHeight;
  }

  // Footer caption
  ctx.textAlign = 'center';
  ctx.fillStyle = textMuted;
  ctx.font = '500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText('Resi digital tercatat di Anamsel Keuangan', width / 2, height - 64);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `resi-${receipt.referenceNo.toLowerCase()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function TransactionReceiptModal({
  receipt,
  currency,
  hideBalances,
  isLightMode = false,
  onClose,
  onNewTransaction,
}: TransactionReceiptModalProps) {
  const [copiedMode, setCopiedMode] = useState<'none' | 'ref' | 'all'>('none');

  useEffect(() => {
    if (!receipt) return;
    setCopiedMode('none');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [receipt, onClose]);

  if (!receipt || typeof document === 'undefined') return null;

  const fmt = (val: number) =>
    formatCurrency(val, currency, {
      hidden: hideBalances,
      compact: false,
    });

  const handleCopy = async (text: string, mode: 'ref' | 'all') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedMode(mode);
    window.setTimeout(() => setCopiedMode('none'), 2200);
  };

  const amountColorClass =
    receipt.kind === 'pemasukan'
      ? 'text-[#30D158]'
      : receipt.kind === 'pengeluaran'
        ? 'text-[#FF453A]'
        : 'text-[#0A84FF]';

  const amountPrefix =
    receipt.kind === 'pemasukan' ? '+ ' : receipt.kind === 'pengeluaran' ? '− ' : '';

  const kindLabel =
    receipt.kind === 'konversi'
      ? receipt.convertDirection === 'to_cash'
        ? 'Tarik Tunai · Rekening ke Tunai'
        : 'Setor Tunai · Tunai ke Rekening'
      : receipt.kind === 'pemasukan'
        ? 'Transaksi Pemasukan'
        : 'Transaksi Pengeluaran';

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-3.5 sm:px-6 pt-[max(0.875rem,env(safe-area-inset-top,0px))] pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] ios-modal-backdrop ios-backdrop-enter"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Bukti Transaksi Berhasil"
    >
      <div
        className="w-full max-w-[410px] max-h-[88dvh] flex flex-col ios-modal-surface rounded-[26px] overflow-hidden ios-sheet-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
          <span className="text-xs font-medium text-[#8E8E93] tracking-tight">
            Anamsel · Bukti Transaksi
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup bukti transaksi"
            className="w-9 h-9 -mr-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#F5F5F7] flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer"
          >
            <IOS27X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 pb-6 pt-1">
          {/* M-Banking Check Emblem & Headline */}
          <div className="flex flex-col items-center text-center pt-1 pb-4">
            <div className="w-16 h-16 rounded-full bg-[#30D158]/16 border border-[#30D158]/35 flex items-center justify-center mb-3.5 ios-check-pop">
              <div className="w-11 h-11 rounded-full bg-[#30D158] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(48,209,88,0.42)]">
                <IOS27Check className="w-6 h-6" />
              </div>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7]">
              {receipt.kind === 'konversi' ? 'Konversi Berhasil' : 'Transaksi Berhasil'}
            </h2>
            <p className="text-xs text-[#8E8E93] mt-1 tabular-nums">{receipt.timestampText}</p>

            {/* Hero Nominal */}
            <div className="mt-4 space-y-1">
              <p className="text-xs font-medium text-[#A1A1A6]">{kindLabel}</p>
              <p className={`text-3xl font-bold tracking-tight tabular-nums ${amountColorClass}`}>
                {amountPrefix}
                {fmt(receipt.amount)}
              </p>
            </div>
          </div>

          {/* Perforated M-Banking Receipt Divider */}
          <div className="border-t border-dashed border-black/15 dark:border-white/[0.16] my-3" />

          {/* Receipt Key-Value Rows */}
          <dl className="space-y-2.5 py-2 text-[13px]">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#8E8E93] shrink-0">Status</dt>
              <dd className="font-semibold text-[#30D158] flex items-center gap-1.5">
                <IOS27Check className="w-3.5 h-3.5" />
                <span>Berhasil</span>
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#8E8E93] shrink-0">No. Referensi</dt>
              <dd className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-xs text-[#F5F5F7] tabular-nums truncate">
                  {receipt.referenceNo}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(receipt.referenceNo, 'ref')}
                  aria-label="Salin nomor referensi"
                  className="text-[11px] font-medium text-[#0A84FF] hover:underline cursor-pointer shrink-0"
                >
                  {copiedMode === 'ref' ? 'Disalin' : 'Salin'}
                </button>
              </dd>
            </div>

            {receipt.kind === 'konversi' ? (
              <>
                {receipt.sourceAccountName && (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-[#8E8E93] shrink-0">Dari Akun</dt>
                    <dd className="font-medium text-[#F5F5F7] text-right">
                      {receipt.sourceAccountName}
                    </dd>
                  </div>
                )}
                {receipt.targetAccountName && (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-[#8E8E93] shrink-0">Ke Akun</dt>
                    <dd className="font-medium text-[#F5F5F7] text-right">
                      {receipt.targetAccountName}
                    </dd>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[#8E8E93] shrink-0">Keterangan</dt>
                  <dd className="font-medium text-[#F5F5F7] text-right break-words max-w-[62%]">
                    {receipt.title}
                  </dd>
                </div>
                {receipt.categoryName && (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8E8E93] shrink-0">Kategori</dt>
                    <dd className="font-medium text-[#F5F5F7] text-right">{receipt.categoryName}</dd>
                  </div>
                )}
                {receipt.accountName && (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8E8E93] shrink-0">Sumber Dana</dt>
                    <dd className="font-medium text-[#F5F5F7] text-right">{receipt.accountName}</dd>
                  </div>
                )}
              </>
            )}

            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#8E8E93] shrink-0">Tanggal</dt>
              <dd className="font-medium text-[#F5F5F7] tabular-nums text-right">
                {formatDateID(receipt.dateISO)}
              </dd>
            </div>

            {receipt.note && (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-[#8E8E93] shrink-0">Catatan</dt>
                <dd className="font-medium text-[#A1A1A6] text-right break-words max-w-[62%]">
                  {receipt.note}
                </dd>
              </div>
            )}

            {receipt.updatedAccountLabel && typeof receipt.updatedAccountBalance === 'number' && (
              <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/[0.08]">
                <dt className="text-[#8E8E93] shrink-0">{receipt.updatedAccountLabel}</dt>
                <dd className="font-semibold text-[#F5F5F7] tabular-nums text-right">
                  {fmt(receipt.updatedAccountBalance)}
                </dd>
              </div>
            )}
          </dl>

          {/* Secondary Utility Actions: Salin Resi & Unduh Resi */}
          <div className="grid grid-cols-2 gap-2.5 mt-4 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => void handleCopy(buildReceiptText(receipt, fmt), 'all')}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] text-[#F5F5F7] text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {copiedMode === 'all' ? (
                <>
                  <IOS27Check className="w-4 h-4 text-[#30D158]" />
                  <span>Resi Disalin</span>
                </>
              ) : (
                <>
                  <IOS27Copy className="w-4 h-4" />
                  <span>Salin Resi</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadReceiptPNG(receipt, fmt, isLightMode)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] text-[#F5F5F7] text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <IOS27Download className="w-4 h-4" />
              <span>Unduh Resi</span>
            </button>
          </div>

          {/* Primary Bottom CTA Row */}
          <div className="grid grid-cols-[auto_1fr] gap-2.5 mt-3">
            <button
              type="button"
              onClick={() => onNewTransaction(receipt.kind)}
              className="min-h-[44px] px-4 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] text-sm font-medium flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <IOS27Plus className="w-4 h-4" />
              <span>Catat Lagi</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-2xl accent-bg text-white text-sm font-semibold flex items-center justify-center whitespace-nowrap transition-all active:scale-[0.99] cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
