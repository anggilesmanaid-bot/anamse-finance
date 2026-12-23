import React, { useMemo, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Target } from 'lucide-react';
import { IOS27Plus, IOS27Trash } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID, shiftMonthISO, currentMonthISO } from '../../lib/format';
import { ACCOUNT_COLORS, FIELD_LIMITS, type SavingsGoal } from '../../types/finance';

function calcMonthsRemaining(targetDate: string): number {
  const now = new Date();
  const [y, m, d] = targetDate.split('-').map(Number);
  if (!y || !m || !d) return 1;
  const end = new Date(y, m - 1, d);
  const diffDays = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 0;
  return Math.max(1, Math.ceil(diffDays / 30));
}

export function TargetTabunganPanel() {
  const { goals, accounts, profile, saveGoal, contributeGoal, deleteGoal } = useFinance();

  const defaultDate = `${shiftMonthISO(currentMonthISO(), 6)}-25`;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [targetDate, setTargetDate] = useState(defaultDate);
  const [accountName, setAccountName] = useState('');
  const [color, setColor] = useState('#30D158');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const savingsAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'tabungan' || a.kind === 'rekening'),
    [accounts]
  );

  const summary = useMemo(() => {
    const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
    const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);
    const completed = goals.filter((g) => g.status === 'tercapai').length;
    const pct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;
    return { totalTarget, totalSaved, completed, pct };
  }, [goals]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setTargetAmount('');
    setCurrentAmount('0');
    setTargetDate(defaultDate);
    setAccountName('');
    setColor('#30D158');
    setNote('');
    setShowForm(false);
  };

  const openEdit = (g: SavingsGoal) => {
    setEditingId(g.id);
    setName(g.name);
    setTargetAmount(String(g.targetAmount));
    setCurrentAmount(String(g.currentAmount));
    setTargetDate(g.targetDate);
    setAccountName(g.accountName);
    setColor(g.color);
    setNote(g.note);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Math.max(1, Number(targetAmount) || 0);
    if (!name.trim() || !targetNum) return;
    setSaving(true);
    try {
      const curNum = Math.min(targetNum, Math.max(0, Number(currentAmount) || 0));
      await saveGoal(
        {
          name: name.trim(),
          targetAmount: targetNum,
          currentAmount: curNum,
          targetDate,
          accountName,
          color,
          status: curNum >= targetNum ? 'tercapai' : 'aktif',
          note: note.trim(),
        },
        editingId || undefined
      );
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleDeposit = async (g: SavingsGoal) => {
    const val = Number(depositAmount);
    if (!val || val <= 0) return;
    await contributeGoal(g, val);
    setDepositGoalId(null);
    setDepositAmount('');
  };

  return (
    <div className="space-y-4">
      {/* Overall Summary */}
      <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#30D158]/18 text-[#30D158] flex items-center justify-center shrink-0">
              <Target className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-[#A1A1A6]">Total Terkumpul</p>
              <p className="text-sm sm:text-base font-semibold text-[#F5F5F7] tabular-nums truncate">
                {fmt(summary.totalSaved)}{' '}
                <span className="text-xs font-normal text-[#8E8E93]">
                  / {fmt(summary.totalTarget)}
                </span>
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full bg-[#30D158]/15 text-[#30D158] shrink-0">
            {summary.pct}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#30D158] to-[#34D399] transition-all duration-300"
            style={{ width: `${summary.pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#8E8E93]">
          <span>{goals.length} target terdaftar</span>
          <span>{summary.completed} tercapai</span>
        </div>
      </div>

      {/* Add / Edit Toggle */}
      {!showForm ? (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl accent-bg text-white text-xs font-semibold cursor-pointer hover:brightness-110 transition-all"
        >
          <IOS27Plus className="w-4 h-4" />
          <span>Tambah Target Tabungan</span>
        </button>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#F5F5F7]">
              {editingId ? 'Edit Target Tabungan' : 'Target Tabungan Baru'}
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#8E8E93] hover:text-[#F5F5F7] cursor-pointer"
            >
              Batal
            </button>
          </div>

          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.goalName}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama target (mis. Dana Darurat, Liburan)"
            className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="number"
              min="1"
              step="any"
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="Nominal target (IDR)"
              className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
            <input
              type="number"
              min="0"
              step="any"
              value={currentAmount}
              onChange={(e) => setCurrentAmount(e.target.value)}
              placeholder="Sudah terkumpul (IDR)"
              className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8E8E93] mb-1">Tenggat Waktu</label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8E8E93] mb-1">Rekening / Tabungan (Opsional)</label>
              <select
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
              >
                <option value="" className="bg-[#1C1C1E]">Tidak ditautkan</option>
                {savingsAccounts.map((a) => (
                  <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <input
            type="text"
            maxLength={FIELD_LIMITS.note}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan singkat (opsional)"
            className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
          />

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              {ACCOUNT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Pilih warna ${hex}`}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                    color === hex ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl accent-bg text-white text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Target'}
            </button>
          </div>
        </form>
      )}

      {/* Goals List */}
      <div className="space-y-3">
        {goals.length === 0 ? (
          <p className="text-xs text-[#8E8E93] text-center py-8">
            Belum ada target tabungan. Mulai tambahkan impian finansial Anda.
          </p>
        ) : (
          goals.map((g) => {
            const pct =
              g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);
            const monthsLeft = calcMonthsRemaining(g.targetDate);
            const recommendedMonthly =
              remaining > 0 && monthsLeft > 0 ? Math.ceil(remaining / monthsLeft) : remaining;
            const isDone = g.status === 'tercapai' || remaining === 0;
            const isDepositing = depositGoalId === g.id;

            return (
              <div
                key={g.id}
                className="rounded-2xl bg-[#242426]/90 border border-white/[0.07] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: g.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-sm font-semibold text-[#F5F5F7] truncate">{g.name}</p>
                        {isDone && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#30D158]/20 text-[#30D158]">
                            <CheckCircle2 className="w-3 h-3" />
                            Tercapai
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#8E8E93] mt-0.5">
                        Target {formatDateID(g.targetDate)}
                        {g.accountName ? ` · ${g.accountName}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(g)}
                      aria-label={`Edit ${g.name}`}
                      className="w-7 h-7 rounded-lg hover:bg-white/[0.08] text-[#A1A1A6] hover:text-[#F5F5F7] flex items-center justify-center cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteGoal(g.id)}
                      aria-label={`Hapus ${g.name}`}
                      className="w-7 h-7 rounded-lg hover:bg-[#FF453A]/15 text-[#FF453A]/80 hover:text-[#FF453A] flex items-center justify-center cursor-pointer"
                    >
                      <IOS27Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold text-[#F5F5F7]">{fmt(g.currentAmount)}</span>
                    <span className="text-[#8E8E93]">
                      {pct}% · {fmt(g.targetAmount)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: isDone ? '#30D158' : g.color }}
                    />
                  </div>
                </div>

                {!isDone && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <p className="text-[11px] text-[#A1A1A6] tabular-nums">
                      Kurang {fmt(remaining)}
                      {monthsLeft > 0 ? ` · ~${fmt(recommendedMonthly)}/bln` : ' · Melewati tenggat'}
                    </p>
                    {!isDepositing && (
                      <button
                        type="button"
                        onClick={() => {
                          setDepositGoalId(g.id);
                          setDepositAmount(String(recommendedMonthly > 0 ? recommendedMonthly : ''));
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors"
                        style={{
                          backgroundColor: `${g.color}22`,
                          color: g.color,
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Setor</span>
                      </button>
                    )}
                  </div>
                )}

                {isDepositing && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      placeholder="Nominal setoran (IDR)"
                      className="apple-input flex-1 rounded-xl px-3 py-1.5 text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => void handleDeposit(g)}
                      className="px-3 py-1.5 rounded-xl accent-bg text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Catat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDepositGoalId(null);
                        setDepositAmount('');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white/[0.08] text-xs text-[#A1A1A6] cursor-pointer shrink-0"
                    >
                      Batal
                    </button>
                  </div>
                )}

                {g.note && <p className="text-[11px] text-[#8E8E93]">{g.note}</p>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
