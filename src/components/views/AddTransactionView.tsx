import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Check } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { todayISO } from '../../lib/format';
import { FIELD_LIMITS, type TransactionType } from '../../types/finance';
import { CategoryIcon } from '../ui/CategoryIcon';

const QUICK_AMOUNTS = [25000, 50000, 100000, 250000, 500000, 1000000];

export function AddTransactionView() {
  const { categories, accounts, members, profile, saveTransaction, setActiveTab } = useFinance();

  const [type, setType] = useState<TransactionType>('pengeluaran');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [updateBalance, setUpdateBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const filteredCats = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const liquidAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'rekening' || a.kind === 'tabungan'),
    [accounts]
  );

  const selectedCat = filteredCats.find((c) => c.name === categoryName)?.name || filteredCats[0]?.name || (type === 'pemasukan' ? 'Pemasukan' : 'Lainnya');
  const selectedAcc = accountName || liquidAccounts[0]?.name || accounts[0]?.name || '';
  const selectedMember = memberName || members[0]?.name || profile.displayName;

  const handleAddQuick = (val: number) => {
    const current = Number(amount) || 0;
    setAmount(String(current + val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0 || !title.trim()) return;
    setSubmitting(true);
    try {
      await saveTransaction(
        {
          type,
          title: title.trim(),
          amount: numAmount,
          categoryName: selectedCat,
          accountName: selectedAcc,
          memberName: selectedMember,
          date,
          note: note.trim(),
        },
        undefined,
        updateBalance
      );
      setAmount('');
      setTitle('');
      setNote('');
      setActiveTab('histori');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {/* Segmented Type Control */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#1C1C1E] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              setType('pengeluaran');
              setCategoryName('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              type === 'pengeluaran'
                ? 'bg-[#FF453A]/20 text-[#FF453A]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => {
              setType('pemasukan');
              setCategoryName('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              type === 'pemasukan'
                ? 'bg-[#30D158]/20 text-[#30D158]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            <ArrowDownRight className="w-4 h-4" />
            Pemasukan
          </button>
        </div>

        {/* Big Apple-style Amount Card */}
        <div className="apple-card rounded-[24px] p-5 sm:p-6 space-y-4">
          <label htmlFor="tx-amount" className="block text-xs font-medium text-[#A1A1A6]">
            Nominal (IDR)
          </label>
          <div className="flex items-baseline gap-2.5 border-b border-white/[0.08] pb-3">
            <span className="text-xl sm:text-2xl font-medium text-[#8E8E93]">Rp</span>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F7] placeholder:text-[#48484A] tabular-nums focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleAddQuick(val)}
                className="px-3 py-1.5 rounded-lg bg-[#2C2C2E] hover:bg-[#3A3A3C] text-xs font-medium text-[#F5F5F7] tabular-nums transition-colors cursor-pointer"
              >
                +{val >= 1000000 ? `${val / 1000000}jt` : `${val / 1000}rb`}
              </button>
            ))}
          </div>
        </div>

        {/* Details Card */}
        <div className="apple-card rounded-[24px] p-5 sm:p-6 space-y-5">
          <div>
            <label htmlFor="tx-title" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Judul Transaksi
            </label>
            <input
              id="tx-title"
              type="text"
              required
              maxLength={FIELD_LIMITS.txTitle}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'pemasukan' ? 'Contoh: Gaji Bulanan' : 'Contoh: Belanja Supermarket'}
              className="apple-input w-full rounded-xl px-4 py-3 text-sm"
            />
          </div>

          {/* Category grid */}
          <div>
            <span className="block text-xs font-medium text-[#A1A1A6] mb-2">Kategori</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredCats.map((cat) => {
                const active = selectedCat === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryName(cat.name)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                      active
                        ? 'accent-soft-bg accent-border text-[#F5F5F7]'
                        : 'bg-[#2C2C2E]/80 border-transparent text-[#A1A1A6] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${cat.color}24`, color: cat.color }}
                    >
                      <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-medium truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-acc" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Rekening / Sumber Dana
              </label>
              <select
                id="tx-acc"
                value={selectedAcc}
                onChange={(e) => setAccountName(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {accounts.length === 0 && <option value="">Tidak ada akun</option>}
                {accounts.map((a) => (
                  <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tx-member" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Anggota
              </label>
              <select
                id="tx-member"
                value={selectedMember}
                onChange={(e) => setMemberName(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {members.length === 0 && (
                  <option value={profile.displayName} className="bg-[#1C1C1E]">
                    {profile.displayName}
                  </option>
                )}
                {members.map((m) => (
                  <option key={m.id} value={m.name} className="bg-[#1C1C1E]">
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-date" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tx-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Catatan (opsional)
              </label>
              <input
                id="tx-note"
                type="text"
                maxLength={FIELD_LIMITS.note}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Detail tambahan"
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Toggle auto update account balance */}
          {accounts.some((a) => a.name === selectedAcc && a.kind !== 'kewajiban') && (
            <button
              type="button"
              onClick={() => setUpdateBalance((v) => !v)}
              className="w-full flex items-center justify-between gap-3 pt-2 border-t border-white/[0.08] text-left cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-[#F5F5F7]">
                  Sesuaikan saldo rekening otomatis
                </p>
                <p className="text-xs text-[#8E8E93] mt-0.5">
                  Saldo {selectedAcc} akan langsung berubah saat disimpan.
                </p>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  updateBalance ? 'accent-bg justify-end' : 'bg-[#3A3A3C] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-2xl accent-bg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
        >
          <Check className="w-4 h-4" />
          <span>{submitting ? 'Menyimpan...' : 'Simpan Transaksi'}</span>
        </button>
      </form>
    </div>
  );
}
