import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  QrCode,
  ScanLine,
  Wallet,
  X,
} from 'lucide-react';
import { IOS27Banknote, IOS27Landmark, IOS27ScanFace } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, todayISO } from '../../lib/format';
import { isCreditCardAccount } from '../../data/bankAccountTypes';
import { FIELD_LIMITS, type CategoryItem, type FinanceAccount } from '../../types/finance';
import { Modal } from '../ui/Modal';
import { CurrencyInput } from '../ui/CurrencyInput';

interface QrisScannerModalProps {
  open: boolean;
  onClose: () => void;
}

interface MerchantPreset {
  name: string;
  category: string;
  defaultAmount?: number;
}

const SAMPLE_MERCHANTS: Record<string, MerchantPreset> = {
  'ID1029384756': { name: 'Kopi Kenangan Senayan', category: 'Makanan', defaultAmount: 28000 },
  'ID9876543210': { name: 'Supermarket SuperIndo', category: 'Belanja', defaultAmount: 145000 },
  'ID5544332211': { name: 'SPBU Pertamina', category: 'Transportasi', defaultAmount: 100000 },
  'ID1122334455': { name: 'Restoran Sederhana', category: 'Makanan', defaultAmount: 75000 },
};

function isCashAccount(acc: FinanceAccount): boolean {
  return (
    (acc.kind === 'rekening' || acc.kind === 'tabungan') &&
    /(tunai|cash|dompet tunai|uang tunai)/i.test(`${acc.name} ${acc.institution || ''}`)
  );
}

export function QrisScannerModal({ open, onClose }: QrisScannerModalProps) {
  const { accounts, categories, profile, saveTransaction, showToast } = useFinance();

  const [step, setStep] = useState<'scan' | 'form' | 'success'>('scan');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Parsed transaction state from QRIS
  const [merchantName, setMerchantName] = useState('Kopi Kenangan Senayan');
  const [merchantId, setMerchantId] = useState('ID1029384756');
  const [amount, setAmount] = useState('28000');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [categoryName, setCategoryName] = useState('Makanan');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const liquidAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'rekening' || a.kind === 'tabungan'),
    [accounts]
  );

  const selectedAccObj = useMemo(
    () =>
      liquidAccounts.find((a) => a.id === selectedAccountId) ||
      liquidAccounts[0] ||
      null,
    [liquidAccounts, selectedAccountId]
  );

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'pengeluaran'),
    [categories]
  );

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setStep('scan');
      setCameraError('');
      return;
    }
    setStep('scan');
    // Auto-start camera on open
    let cancelled = false;
    setCameraError('');
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } },
          audio: false,
        })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            void videoRef.current.play().catch(() => {});
          }
          setCameraActive(true);
        })
        .catch(() => {
          if (cancelled) return;
          setCameraError('Kamera tidak dapat diakses. Gunakan simulasi pindai QRIS instan di bawah.');
        });
    } else {
      setCameraError('Kamera tidak didukung pada perangkat ini.');
    }

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open]);

  const handleSimulateScan = (presetMerchantId: string) => {
    stopCamera();
    const preset = SAMPLE_MERCHANTS[presetMerchantId] || {
      name: 'Merchant QRIS',
      category: 'Makanan',
      defaultAmount: 50000,
    };
    setMerchantName(preset.name);
    setMerchantId(presetMerchantId);
    setAmount(String(preset.defaultAmount || 50000));
    setCategoryName(preset.category);
    if (liquidAccounts.length > 0 && !selectedAccountId) {
      setSelectedAccountId(liquidAccounts[0].id);
    }
    setStep('form');
  };

  const handleScanSuccess = () => {
    // Pick random sample merchant on live camera scan
    const keys = Object.keys(SAMPLE_MERCHANTS);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    handleSimulateScan(randomKey);
  };

  const handleSubmitQris = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      showToast('Masukkan nominal pembayaran yang valid', 'error');
      return;
    }
    if (!selectedAccObj) {
      showToast('Pilih rekening atau sumber dana terlebih dahulu', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const accountLabel = selectedAccObj.institution
        ? `${selectedAccObj.institution} · ${selectedAccObj.name}`
        : selectedAccObj.name;

      const ok = await saveTransaction(
        {
          type: 'pengeluaran',
          title: merchantName,
          amount: numAmount,
          categoryName: categoryName || 'Makanan',
          accountName: accountLabel.slice(0, FIELD_LIMITS.accountName),
          memberName: profile.displayName,
          date: todayISO(),
          note: note.trim() || `QRIS ${merchantId}`,
        },
        undefined,
        true,
        selectedAccObj.id
      );

      if (ok) {
        setStep('success');
        showToast(`Pembayaran QRIS via ${selectedAccObj.name} berhasil dicatat`, 'success');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md ios-backdrop-enter">
      <div className="relative w-full max-w-md rounded-[28px] bg-[#1C1C1E] border border-white/[0.12] shadow-2xl overflow-hidden text-white ios-page-enter">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#DD1922]/20 text-[#FF453A] flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-[#F5F5F7]">Bayar QRIS Otomatis</h3>
              <p className="text-xs text-[#8E8E93]">Terhubung langsung ke rekening bank Anda</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center text-[#A1A1A6] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'scan' && (
          <div className="p-5 space-y-4">
            {/* Camera Viewfinder */}
            <div className="relative w-full aspect-square max-h-[300px] rounded-2xl bg-black overflow-hidden border border-white/10 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1C1C1E] text-center p-4">
                  <Camera className="w-10 h-10 text-[#8E8E93] animate-pulse" />
                  <p className="text-xs text-[#A1A1A6]">
                    {cameraError || 'Mempersiapkan pemindai kamera...'}
                  </p>
                </div>
              )}

              {/* Viewfinder Frame overlay */}
              <div className="absolute inset-8 border-2 border-dashed border-[#DD1922]/80 rounded-2xl pointer-events-none flex items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 h-[2px] rounded-full bg-[#DD1922] shadow-[0_0_12px_#DD1922] animate-bounce"
                />
              </div>
            </div>

            <div className="text-center space-y-1">
              <p className="text-xs text-[#A1A1A6]">
                Arahkan kamera ke kode QRIS merchant untuk memindai otomatis, atau pilih simulasi di bawah:
              </p>
            </div>

            {/* Quick simulate buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {Object.entries(SAMPLE_MERCHANTS).map(([mid, m]) => (
                <button
                  key={mid}
                  type="button"
                  onClick={() => handleSimulateScan(mid)}
                  className="px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-[#F5F5F7] text-left transition-colors cursor-pointer truncate"
                >
                  <p className="font-semibold truncate">{m.name}</p>
                  <p className="text-[10px] text-[#8E8E93] mt-0.5">Pindai QRIS</p>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleScanSuccess}
              className="w-full h-11 rounded-2xl accent-bg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
            >
              <ScanLine className="w-4 h-4" />
              <span>Simulasi Scan QRIS Berhasil</span>
            </button>
          </div>
        )}

        {step === 'form' && (
          <form onSubmit={(e) => void handleSubmitQris(e)} className="p-5 space-y-4">
            {/* Merchant Info Banner */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#30D158]">
                  Merchant Terverifikasi
                </span>
                <p className="text-sm font-semibold text-[#F5F5F7] truncate mt-0.5">{merchantName}</p>
                <p className="text-[11px] text-[#8E8E93]">NMID: {merchantId}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep('scan')}
                className="text-xs font-medium text-[#0A84FF] hover:underline shrink-0 cursor-pointer"
              >
                Scan Ulang
              </button>
            </div>

            <div>
              <label htmlFor="qris-amount" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Nominal Pembayaran (IDR)
              </label>
              <CurrencyInput
                id="qris-amount"
                min={1}
                required
                value={amount}
                onValueChange={setAmount}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-lg font-bold tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="qris-acc" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Sumber Rekening Bank (Bayar Langsung)
              </label>
              <select
                id="qris-acc"
                required
                value={selectedAccObj?.id || ''}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
              >
                {liquidAccounts.length === 0 && (
                  <option value="">Belum ada rekening cair</option>
                )}
                {liquidAccounts.map((a: FinanceAccount) => (
                  <option key={a.id} value={a.id} className="bg-[#1C1C1E]">
                    {a.institution ? `${a.institution} · ${a.name}` : a.name} ({formatCurrency(a.balance, profile.currency)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="qris-cat" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  Kategori
                </label>
                <select
                  id="qris-cat"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
                >
                  {expenseCategories.map((c: CategoryItem) => (
                    <option key={c.id} value={c.name} className="bg-[#1C1C1E]">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="qris-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  Catatan (opsional)
                </label>
                <input
                  id="qris-note"
                  type="text"
                  maxLength={FIELD_LIMITS.note}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Makan siang"
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {selectedAccObj && (
              <div className="rounded-xl bg-[#30D158]/10 border border-[#30D158]/25 p-3 text-xs text-[#30D158] flex items-center justify-between gap-2">
                <span>Saldo {selectedAccObj.name} setelah pembayaran:</span>
                <span className="font-semibold tabular-nums">
                  {formatCurrency(Math.max(0, selectedAccObj.balance - (Number(amount) || 0)), profile.currency)}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedAccObj}
                className="flex-1 py-3 rounded-xl accent-bg text-white text-sm font-semibold transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Memproses...' : 'Bayar Sekarang'}
              </button>
            </div>
          </form>
        )}

        {step === 'success' && (
          <div className="p-8 text-center space-y-4">
            <span className="w-16 h-16 rounded-full bg-[#30D158]/20 text-[#30D158] flex items-center justify-center mx-auto">
              <Check className="w-8 h-8" />
            </span>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-[#F5F5F7]">Pembayaran QRIS Berhasil!</h4>
              <p className="text-xs text-[#8E8E93]">
                Transaksi berhasil dicatat dan saldo {selectedAccObj?.name || 'rekening'} telah diperbarui otomatis.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-2xl accent-bg text-white text-sm font-semibold cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
