import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2, Users } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, todayISO } from '../../lib/format';
import { isCreditCardAccount } from '../../data/bankAccountTypes';
import { FIELD_LIMITS } from '../../types/finance';
import { CurrencyInput } from '../ui/CurrencyInput';

interface SplitParticipant {
  id: string;
  name: string;
  isSelf: boolean;
  manualAmount: string;
}

export function SplitBillPanel() {
  const {
    accounts,
    categories,
    members,
    profile,
    saveTransaction,
    saveDebt,
    showToast,
    openQuickMenu,
  } = useFinance();

  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [categoryName, setCategoryName] = useState('Makanan');
  const [splitMode, setSplitMode] = useState<'rata' | 'manual'>('rata');
  const [newPersonName, setNewPersonName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [participants, setParticipants] = useState<SplitParticipant[]>([
    { id: 'self', name: 'Saya', isSelf: true, manualAmount: '' },
  ]);

  const payableAccounts = useMemo(
    () =>
      accounts.filter(
        (a) => a.kind === 'rekening' || a.kind === 'tabungan' || isCreditCardAccount(a)
      ),
    [accounts]
  );

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'pengeluaran'),
    [categories]
  );

  const selectedAcc =
    payableAccounts.find((a) => a.id === selectedAccountId) || payableAccounts[0] || null;
  const selectedCat =
    expenseCategories.find((c) => c.name === categoryName)?.name ||
    expenseCategories[0]?.name ||
    'Makanan';

  const parsedTotal = Math.max(0, Number(totalAmount) || 0);

  const computedShares = useMemo(() => {
    if (participants.length === 0) return [];
    if (splitMode === 'rata') {
      const base = Math.floor(parsedTotal / participants.length);
      const remainder = parsedTotal - base * participants.length;
      return participants.map((p, idx) => ({
        ...p,
        share: idx === 0 ? base + remainder : base,
      }));
    }
    return participants.map((p) => ({
      ...p,
      share: Math.max(0, Number(p.manualAmount) || 0),
    }));
  }, [participants, parsedTotal, splitMode]);

  const sumShares = computedShares.reduce((s, p) => s + p.share, 0);
  const diffShares = parsedTotal - sumShares;

  const addParticipant = (rawName: string) => {
    const clean = rawName.trim().slice(0, FIELD_LIMITS.personName);
    if (!clean) return;
    if (participants.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      showToast(`${clean} sudah ada di daftar`, 'info');
      return;
    }
    setParticipants((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: clean, isSelf: false, manualAmount: '' },
    ]);
    setNewPersonName('');
  };

  const removeParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id || p.isSelf));
  };

  const updateManualAmount = (id: string, val: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, manualAmount: val } : p))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otherPeople = computedShares.filter((p) => !p.isSelf && p.share > 0);
    if (!title.trim() || parsedTotal <= 0) {
      showToast('Isi judul dan total tagihan terlebih dahulu', 'error');
      return;
    }
    if (otherPeople.length === 0) {
      showToast('Tambahkan minimal 1 teman untuk dibagi tagihannya', 'error');
      return;
    }
    if (splitMode === 'manual' && diffShares !== 0) {
      showToast('Total pembagian manual harus sama dengan total tagihan', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const selfShare = computedShares.find((p) => p.isSelf)?.share ?? 0;
      const othersTotal = otherPeople.reduce((s, p) => s + p.share, 0);
      const date = todayISO();
      const accountLabel = selectedAcc
        ? selectedAcc.institution
          ? `${selectedAcc.institution} · ${selectedAcc.name}`
          : selectedAcc.name
        : 'Rekening';

      // Record full bill payment from user's account so balance stays 100% accurate
      const ok = await saveTransaction(
        {
          type: 'pengeluaran',
          title: `Split Bill: ${title.trim()}`.slice(0, FIELD_LIMITS.txTitle),
          amount: parsedTotal,
          categoryName: selectedCat,
          accountName: accountLabel.slice(0, FIELD_LIMITS.accountName),
          memberName: profile.displayName,
          date,
          note: `Porsi saya ${formatCurrency(selfShare, profile.currency)}, talangan ${otherPeople.length} orang (${formatCurrency(othersTotal, profile.currency)})`.slice(0, FIELD_LIMITS.note),
        },
        undefined,
        Boolean(selectedAcc),
        selectedAcc?.id
      );

      if (!ok) return;

      // Record each friend's share as active Piutang
      for (const person of otherPeople) {
        await saveDebt({
          kind: 'piutang',
          personName: person.name,
          amount: person.share,
          paidAmount: 0,
          dueDate: date,
          status: 'aktif',
          note: `Split bill: ${title.trim()}`.slice(0, FIELD_LIMITS.note),
        });
      }

      showToast(
        `Split bill disimpan & ${otherPeople.length} piutang otomatis dibuat`,
        'success'
      );
      openQuickMenu(null);
    } finally {
      setSubmitting(false);
    }
  };

  const quickMembers = members.filter(
    (m) =>
      m.name.toLowerCase() !== profile.displayName.toLowerCase() &&
      !participants.some((p) => p.name.toLowerCase() === m.name.toLowerCase())
  );

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="rounded-2xl bg-white/[0.05] p-4 space-y-3">
        <div>
          <label htmlFor="sb-title" className="block text-xs font-medium text-[#A1A1A6] mb-1">
            Judul Tagihan
          </label>
          <input
            id="sb-title"
            type="text"
            required
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Makan malam bareng tim"
            className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sb-total" className="block text-xs font-medium text-[#A1A1A6] mb-1">
            Total Tagihan (IDR)
          </label>
          <CurrencyInput
            id="sb-total"
            min={1}
            required
            value={totalAmount}
            onValueChange={setTotalAmount}
            placeholder="Rp. 0"
            className="apple-input w-full rounded-xl px-3.5 py-2.5 text-xl font-bold tabular-nums"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="sb-acc" className="block text-xs font-medium text-[#A1A1A6] mb-1">
              Dibayar Pakai
            </label>
            <select
              id="sb-acc"
              value={selectedAcc?.id || ''}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="apple-input w-full rounded-xl px-3 py-2 text-xs"
            >
              {payableAccounts.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#1C1C1E]">
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sb-cat" className="block text-xs font-medium text-[#A1A1A6] mb-1">
              Kategori
            </label>
            <select
              id="sb-cat"
              value={selectedCat}
              onChange={(e) => setCategoryName(e.target.value)}
              className="apple-input w-full rounded-xl px-3 py-2 text-xs"
            >
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.name} className="bg-[#1C1C1E]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Add Participants */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F7]">
            <Users className="w-3.5 h-3.5 text-[#5E5CE6]" />
            <span>Peserta ({participants.length})</span>
          </span>
          <div className="flex items-center p-0.5 rounded-lg bg-white/[0.06]">
            <button
              type="button"
              onClick={() => setSplitMode('rata')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                splitMode === 'rata' ? 'bg-[#5E5CE6] text-white' : 'text-[#8E8E93]'
              }`}
            >
              Sama Rata
            </button>
            <button
              type="button"
              onClick={() => setSplitMode('manual')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                splitMode === 'manual' ? 'bg-[#5E5CE6] text-white' : 'text-[#8E8E93]'
              }`}
            >
              Manual
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newPersonName}
            onChange={(e) => setNewPersonName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addParticipant(newPersonName);
              }
            }}
            placeholder="Tambah nama teman..."
            className="apple-input flex-1 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() => addParticipant(newPersonName)}
            className="px-3.5 py-2 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] text-xs font-semibold text-[#F5F5F7] inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        </div>

        {quickMembers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {quickMembers.slice(0, 6).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => addParticipant(m.name)}
                className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[11px] text-[#A1A1A6] hover:text-[#F5F5F7] cursor-pointer"
              >
                + {m.name}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          {computedShares.map((p) => (
            <div
              key={p.id}
              className="rounded-xl bg-white/[0.05] px-3 py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#F5F5F7] truncate">
                  {p.name} {p.isSelf ? '(Porsi Anda)' : '→ Piutang'}
                </p>
              </div>
              {splitMode === 'rata' ? (
                <span className="text-xs font-semibold tabular-nums text-[#F5F5F7] shrink-0">
                  {formatCurrency(p.share, profile.currency)}
                </span>
              ) : (
                <CurrencyInput
                  min={0}
                  value={p.manualAmount}
                  onValueChange={(v) => updateManualAmount(p.id, v)}
                  placeholder="0"
                  className="apple-input w-28 rounded-lg px-2.5 py-1 text-xs font-semibold text-right tabular-nums"
                />
              )}
              {!p.isSelf && (
                <button
                  type="button"
                  onClick={() => removeParticipant(p.id)}
                  aria-label={`Hapus ${p.name}`}
                  className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-[#FF453A]/20 text-[#8E8E93] hover:text-[#FF453A] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {splitMode === 'manual' && parsedTotal > 0 && diffShares !== 0 && (
          <p className="text-[11px] font-medium text-[#FF9F0A]">
            {diffShares > 0
              ? `Sisa belum dibagi: ${formatCurrency(diffShares, profile.currency)}`
              : `Kelebihan pembagian: ${formatCurrency(Math.abs(diffShares), profile.currency)}`}
          </p>
        )}
      </div>

      <p className="text-[11px] text-[#8E8E93] leading-relaxed">
        Total tagihan akan mengurangi saldo rekening Anda, dan porsi setiap teman otomatis tercatat sebagai <strong>Piutang aktif</strong> di menu Hutang Piutang.
      </p>

      <button
        type="submit"
        disabled={submitting || parsedTotal <= 0 || participants.length < 2}
        className="w-full h-11 rounded-2xl accent-bg text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
      >
        <Check className="w-4 h-4" />
        <span>{submitting ? 'Menyimpan...' : 'Simpan Split Bill & Buat Piutang'}</span>
      </button>
    </form>
  );
}
