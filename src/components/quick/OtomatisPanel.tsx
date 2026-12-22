import React, { useState } from 'react';
import { IOS27Play, IOS27Plus, IOS27Trash } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID, todayISO } from '../../lib/format';
import {
  FIELD_LIMITS,
  FREQUENCY_LABELS,
  type RecurringFrequency,
  type TransactionType,
} from '../../types/finance';

export function OtomatisPanel() {
  const {
    recurring,
    categories,
    accounts,
    profile,
    saveRecurring,
    toggleRecurring,
    runRecurringNow,
    deleteRecurring,
  } = useFinance();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<TransactionType>('pengeluaran');
  const [amount, setAmount] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [frequency, setFrequency] = useState<RecurringFrequency>('bulanan');
  const [nextDate, setNextDate] = useState(todayISO());
  const [saving, setSaving] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !Number(amount)) return;
    setSaving(true);
    try {
      await saveRecurring({
        title: title.trim(),
        type,
        amount: Math.max(1, Number(amount)),
        categoryName: categoryName || categories.find((c) => c.type === type)?.name || 'Lainnya',
        accountName: accountName || accounts[0]?.name || '',
        frequency,
        nextDate,
        active: true,
      });
      setTitle('');
      setAmount('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
      >
        <p className="text-xs font-semibold text-[#F5F5F7]">Tambah Jadwal Transaksi Otomatis</p>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/40">
          {(['pengeluaran', 'pemasukan'] as TransactionType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                type === t
                  ? t === 'pemasukan'
                    ? 'bg-[#30D158]/20 text-[#30D158]'
                    : 'bg-[#FF453A]/20 text-[#FF453A]'
                  : 'text-[#8E8E93]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.recurringTitle}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Internet Fiber"
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <input
            type="number"
            min="1"
            step="any"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Nominal (IDR)"
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm tabular-nums"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            className="apple-input w-full rounded-xl px-3 py-2 text-xs"
          >
            {categories
              .filter((c) => c.type === type)
              .map((c) => (
                <option key={c.id} value={c.name} className="bg-[#1C1C1E]">
                  {c.name}
                </option>
              ))}
          </select>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as RecurringFrequency)}
            className="apple-input w-full rounded-xl px-3 py-2 text-xs"
          >
            {(Object.keys(FREQUENCY_LABELS) as RecurringFrequency[]).map((f) => (
              <option key={f} value={f} className="bg-[#1C1C1E]">
                {FREQUENCY_LABELS[f]}
              </option>
            ))}
          </select>
          <input
            type="date"
            required
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            className="apple-input w-full rounded-xl px-3 py-2 text-xs"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <select
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            className="apple-input rounded-xl px-3 py-2 text-xs flex-1 max-w-[200px]"
          >
            <option value="" className="bg-[#1C1C1E]">
              Akun default
            </option>
            {accounts.map((a) => (
              <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-white text-xs font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <IOS27Plus className="w-3.5 h-3.5" />
            Simpan
          </button>
        </div>
      </form>

      <div className="divide-y divide-white/[0.06]">
        {recurring.length === 0 ? (
          <p className="text-xs text-[#8E8E93] text-center py-6">
            Belum ada jadwal transaksi otomatis.
          </p>
        ) : (
          recurring.map((r) => {
            const isIn = r.type === 'pemasukan';
            return (
              <div key={r.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium truncate ${r.active ? 'text-[#F5F5F7]' : 'text-[#8E8E93] line-through'}`}>
                      {r.title}
                    </p>
                  </div>
                  <p className="text-xs text-[#8E8E93] mt-0.5 tabular-nums">
                    {FREQUENCY_LABELS[r.frequency]} · Berikutnya {formatDateID(r.nextDate)} ·{' '}
                    <span className={isIn ? 'text-[#30D158]' : 'text-[#F5F5F7]'}>
                      {isIn ? '+' : '−'}
                      {fmt(r.amount)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void runRecurringNow(r)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg accent-soft-bg accent-text text-xs font-medium cursor-pointer whitespace-nowrap"
                  >
                    <IOS27Play className="w-3 h-3" />
                    Catat
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleRecurring(r)}
                    aria-label={r.active ? 'Jeda jadwal' : 'Aktifkan jadwal'}
                    className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors cursor-pointer ${
                      r.active ? 'accent-bg justify-end' : 'bg-[#3A3A3C] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteRecurring(r.id)}
                    aria-label={`Hapus ${r.title}`}
                    className="w-8 h-8 rounded-lg hover:bg-[#FF453A]/15 text-[#FF453A]/80 hover:text-[#FF453A] flex items-center justify-center cursor-pointer"
                  >
                    <IOS27Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
