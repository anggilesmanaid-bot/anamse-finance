import React, { useEffect, useMemo, useState } from 'react';
import { IOS27Plus, IOS27Trash } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { currentMonthISO, formatCurrency, formatMonthLong } from '../../lib/format';
import { CurrencyInput } from '../ui/CurrencyInput';
import { TargetTabunganPanel } from './TargetTabunganPanel';

export function AnggaranPanel({ initialTab = 'anggaran' }: { initialTab?: 'anggaran' | 'target' }) {
  const { budgets, goals, categories, transactions, profile, saveBudget, deleteBudget } = useFinance();
  const curMonth = currentMonthISO();
  const [subTab, setSubTab] = useState<'anggaran' | 'target'>(initialTab);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'pengeluaran'),
    [categories]
  );

  const [categoryName, setCategoryName] = useState(expenseCategories[0]?.name || 'Makanan');
  const [limitAmount, setLimitAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'pengeluaran' && t.date.startsWith(curMonth))
      .forEach((t) => {
        map.set(t.categoryName, (map.get(t.categoryName) || 0) + t.amount);
      });
    return map;
  }, [transactions, curMonth]);

  const monthBudgets = budgets.filter((b) => b.month === curMonth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number(limitAmount)) return;
    setSaving(true);
    try {
      const existing = monthBudgets.find((b) => b.categoryName === categoryName);
      await saveBudget(
        {
          categoryName,
          limitAmount: Math.max(1, Number(limitAmount)),
          month: curMonth,
        },
        existing?.id
      );
      setLimitAmount('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Segmented switcher: Anggaran Bulanan & Target Tabungan */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/[0.06] dark:bg-black/45 border border-black/[0.06] dark:border-white/[0.07]">
        <button
          type="button"
          onClick={() => setSubTab('anggaran')}
          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            subTab === 'anggaran'
              ? 'bg-white dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-[#F5F5F7] shadow-sm'
              : 'text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-[#F5F5F7]'
          }`}
        >
          Anggaran ({monthBudgets.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('target')}
          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            subTab === 'target'
              ? 'bg-white dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-[#F5F5F7] shadow-sm'
              : 'text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-[#F5F5F7]'
          }`}
        >
          Target Tabungan ({goals.length})
        </button>
      </div>

      {subTab === 'target' ? (
        <TargetTabunganPanel />
      ) : (
        <>
          <p className="text-xs text-[#A1A1A6]">
            Anggaran bulan <span className="text-[#F5F5F7] font-medium">{formatMonthLong(curMonth)}</span>
          </p>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
          >
            <p className="text-xs font-semibold text-[#F5F5F7]">Atur Batas Anggaran Kategori</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.name} className="bg-[#1C1C1E]">
                    {c.name}
                  </option>
                ))}
              </select>
              <CurrencyInput
                min={1}
                required
                value={limitAmount}
                onValueChange={setLimitAmount}
                placeholder="Batas bulanan (Rp. 0,00)"
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <IOS27Plus className="w-3.5 h-3.5" />
                Simpan Anggaran
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {monthBudgets.length === 0 ? (
              <p className="text-xs text-[#8E8E93] text-center py-6">
                Belum ada anggaran untuk bulan ini.
              </p>
            ) : (
              monthBudgets.map((b) => {
                const spent = spentByCategory.get(b.categoryName) || 0;
                const rawPct = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
                const barPct = Math.min(100, rawPct);
                const barColor =
                  rawPct >= 100 ? '#FF453A' : rawPct >= 80 ? '#FF9F0A' : '#30D158';
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-[#242426]/80 border border-white/[0.06] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-[#F5F5F7]">{b.categoryName}</p>
                        <p className="text-xs text-[#8E8E93] tabular-nums mt-0.5">
                          {fmt(spent)} dari {fmt(b.limitAmount)} · {rawPct}%
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteBudget(b.id)}
                        aria-label={`Hapus anggaran ${b.categoryName}`}
                        className="w-8 h-8 rounded-lg hover:bg-[#FF453A]/15 text-[#FF453A]/80 hover:text-[#FF453A] flex items-center justify-center cursor-pointer"
                      >
                        <IOS27Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="h-2 rounded-full bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${barPct}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
