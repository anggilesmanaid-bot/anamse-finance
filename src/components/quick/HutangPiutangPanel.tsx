import React, { useState } from 'react';
import { IOS27CheckCheck, IOS27Plus, IOS27Trash } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID, todayISO } from '../../lib/format';
import { FIELD_LIMITS, type DebtItem, type DebtKind } from '../../types/finance';
import { CurrencyInput } from '../ui/CurrencyInput';

export function HutangPiutangPanel() {
  const { debts, profile, saveDebt, recordDebtPayment, deleteDebt } = useFinance();
  const [tab, setTab] = useState<DebtKind>('piutang');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const filtered = debts.filter((d) => d.kind === tab);
  const totalSisa = filtered
    .filter((d) => d.status === 'aktif')
    .reduce((s, d) => s + Math.max(0, d.amount - d.paidAmount), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim() || !Number(amount)) return;
    setSaving(true);
    try {
      await saveDebt({
        kind: tab,
        personName: personName.trim(),
        amount: Math.max(1, Number(amount)),
        paidAmount: 0,
        dueDate,
        status: 'aktif',
        note: note.trim(),
      });
      setPersonName('');
      setAmount('');
      setNote('');
    } finally {
      setSaving(false);
    }
  };

  const handlePayFull = async (d: DebtItem) => {
    const remaining = Math.max(0, d.amount - d.paidAmount);
    if (remaining <= 0) return;
    await recordDebtPayment(d, remaining);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/[0.06]">
        {(['piutang', 'hutang'] as DebtKind[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
              tab === k ? 'bg-[#2C2C2E] text-[#F5F5F7]' : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            {k === 'piutang' ? 'Piutang (Uang di Orang)' : 'Hutang (Kewajiban)'}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#242426] border border-white/[0.08]">
        <span className="text-xs text-[#A1A1A6]">
          Total sisa {tab === 'piutang' ? 'piutang' : 'hutang'} aktif
        </span>
        <span
          className={`text-sm font-semibold tabular-nums ${
            tab === 'piutang' ? 'text-[#64D2FF]' : 'text-[#FF453A]'
          }`}
        >
          {fmt(totalSisa)}
        </span>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
      >
        <p className="text-xs font-semibold text-[#F5F5F7]">
          Catat {tab === 'piutang' ? 'Piutang' : 'Hutang'} Baru
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.personName}
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="Nama pihak / orang"
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <CurrencyInput
            min={1}
            required
            value={amount}
            onValueChange={setAmount}
            placeholder="Jumlah total (Rp. 0,00)"
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm tabular-nums"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            maxLength={FIELD_LIMITS.note}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan (opsional)"
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            <IOS27Plus className="w-3.5 h-3.5" />
            Simpan
          </button>
        </div>
      </form>

      <div className="divide-y divide-white/[0.06]">
        {filtered.length === 0 ? (
          <p className="text-xs text-[#8E8E93] text-center py-6">
            Belum ada catatan {tab}.
          </p>
        ) : (
          filtered.map((d) => {
            const remaining = Math.max(0, d.amount - d.paidAmount);
            const pct = d.amount > 0 ? Math.round((d.paidAmount / d.amount) * 100) : 0;
            const isPaid = d.status === 'lunas';
            return (
              <div key={d.id} className="py-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F5F5F7] truncate">{d.personName}</p>
                    <p className="text-xs text-[#8E8E93] mt-0.5 tabular-nums">
                      {isPaid ? 'Lunas' : `Sisa ${fmt(remaining)}`} · Jatuh tempo{' '}
                      {formatDateID(d.dueDate)}
                    </p>
                    {d.note && <p className="text-xs text-[#A1A1A6] mt-0.5">{d.note}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => void handlePayFull(d)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#34C759]/16 text-[#34C759] text-xs font-medium cursor-pointer whitespace-nowrap"
                      >
                        <IOS27CheckCheck className="w-3.5 h-3.5" />
                        Lunas
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteDebt(d.id)}
                      aria-label={`Hapus ${d.personName}`}
                      className="w-8 h-8 rounded-lg hover:bg-[#FF453A]/15 text-[#FF453A]/80 hover:text-[#FF453A] flex items-center justify-center cursor-pointer"
                    >
                      <IOS27Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isPaid ? '#30D158' : tab === 'piutang' ? '#64D2FF' : '#FF9F0A',
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
