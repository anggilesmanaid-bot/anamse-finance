import React, { useMemo, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { IOS27Search, IOS27Trash, IOS27Wallet } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import {
  formatCurrency,
  formatDateID,
  formatDayNameID,
  formatMonthLong,
} from '../../lib/format';
import {
  FIELD_LIMITS,
  type FinanceAccount,
  type TransactionItem,
  type TransactionType,
} from '../../types/finance';
import { isCreditCardAccount } from '../../data/bankAccountTypes';
import { OneUICategoryBadge } from '../ui/CategoryIcon';
import { CurrencyInput } from '../ui/CurrencyInput';
import { Modal } from '../ui/Modal';

function isCashAccount(acc: FinanceAccount): boolean {
  return (
    (acc.kind === 'rekening' || acc.kind === 'tabungan') &&
    /(tunai|cash|dompet tunai|uang tunai)/i.test(`${acc.name} ${acc.institution || ''}`)
  );
}

export function HistoryView() {
  const {
    transactions,
    categories,
    accounts,
    members,
    profile,
    saveTransaction,
    deleteTransaction,
    setActiveTab,
    openQuickMenu,
  } = useFinance();

  const [queryText, setQueryText] = useState('');
  const [typeFilter, setTypeFilter] = useState<'semua' | TransactionType>('semua');
  const [monthFilter, setMonthFilter] = useState<string>('semua');
  const [editing, setEditing] = useState<TransactionItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editType, setEditType] = useState<TransactionType>('pengeluaran');
  const [editCategory, setEditCategory] = useState('');
  const [editAccount, setEditAccount] = useState('');
  const [editMember, setEditMember] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const monthsAvailable = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.date.length >= 7) set.add(t.date.slice(0, 7));
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const categoryMeta = useMemo(() => {
    const map = new Map<string, { color: string; icon: string }>();
    categories.forEach((c) => map.set(c.name, { color: c.color, icon: c.icon }));
    return map;
  }, [categories]);

  const accountMeta = useMemo(() => {
    const map = new Map<string, string>();
    accounts.forEach((a) => map.set(a.name, a.color));
    return map;
  }, [accounts]);

  const { cashAccounts, bankAccounts, creditCardAccounts, knownAccountValues } = useMemo(() => {
    const cash = accounts.filter(isCashAccount);
    const bank = accounts.filter((a) => a.kind === 'rekening' && !isCashAccount(a));
    const credit = accounts.filter((a) => isCreditCardAccount(a));
    const known = new Set<string>(['', 'Tunai', 'Rekening', 'Kartu Kredit']);
    cash.forEach((a) => known.add(a.name));
    bank.forEach((a) => known.add(a.name));
    credit.forEach((a) => known.add(a.name));
    return {
      cashAccounts: cash,
      bankAccounts: bank,
      creditCardAccounts: credit,
      knownAccountValues: known,
    };
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return transactions.filter((t) => {
      if (typeFilter !== 'semua' && t.type !== typeFilter) return false;
      if (monthFilter !== 'semua' && !t.date.startsWith(monthFilter)) return false;
      if (q) {
        const hay = `${t.title} ${t.categoryName} ${t.accountName} ${t.memberName} ${t.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, queryText, typeFilter, monthFilter]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, TransactionItem[]>();
    filtered.forEach((t) => {
      const list = groups.get(t.date) || [];
      list.push(t);
      groups.set(t.date, list);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const openEdit = (tx: TransactionItem) => {
    setEditing(tx);
    setEditTitle(tx.title);
    setEditAmount(String(tx.amount));
    setEditType(tx.type);
    setEditCategory(tx.categoryName);
    setEditAccount(tx.accountName);
    setEditMember(tx.memberName);
    setEditDate(tx.date);
    setEditNote(tx.note);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editTitle.trim()) return;
    setSaving(true);
    try {
      await saveTransaction(
        {
          type: editType,
          title: editTitle.trim(),
          amount: Math.max(1, Number(editAmount) || 0),
          categoryName: editCategory || 'Lainnya',
          accountName: editAccount,
          memberName: editMember,
          date: editDate,
          note: editNote.trim(),
        },
        editing.id
      );
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="space-y-5">
      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 group">
          <IOS27Search className="w-4 h-4 text-[#64D2FF]/80 group-focus-within:text-[#0088FF] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Cari judul, kategori, rekening, atau anggota..."
            className="apple-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
          <div className="flex items-center p-1 rounded-xl bg-[#1C1C1E] border border-white/[0.08] h-[38px] overflow-x-auto no-scrollbar flex-1 md:flex-none">
            {(['semua', 'pemasukan', 'pengeluaran'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 h-full rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center ${
                  typeFilter === t
                    ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter bulan"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="apple-input rounded-xl px-3 h-[38px] text-xs font-medium shrink-0"
          >
            <option value="semua" className="bg-[#1C1C1E]">
              Semua Bulan
            </option>
            {monthsAvailable.map((m) => (
              <option key={m} value={m} className="bg-[#1C1C1E]">
                {formatMonthLong(m)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => openQuickMenu('impor_mutasi')}
            title="Impor mutasi bank CSV/Excel"
            className="inline-flex items-center gap-1.5 px-3 h-[38px] rounded-xl bg-[#34C759]/15 hover:bg-[#34C759]/25 border border-[#34C759]/25 text-[#30D158] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
            <span>Impor</span>
          </button>
        </div>
      </div>

      {/* Grouped Transaction Feed */}
      {groupedByDate.length === 0 ? (
        <div className="apple-card rounded-[24px] px-6 py-12 text-center">
          <p className="text-sm text-[#A1A1A6] mb-4">
            Tidak ada transaksi yang sesuai dengan filter Anda.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('tambah')}
            className="px-4 py-2 rounded-xl accent-bg text-white text-sm font-medium cursor-pointer"
          >
            Tambah Transaksi
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, items]) => (
            <section
              key={dateKey}
              className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.06] overflow-hidden"
            >
              {/* Day + Date Header matching reference */}
              <div className="px-5 py-3 border-b border-white/[0.08] flex items-baseline gap-2">
                <span className="text-[14px] font-medium text-[#F5F5F7]">
                  {formatDayNameID(dateKey)}
                </span>
                <span className="text-[13px] font-normal text-[#8E8E93]">
                  {formatDateID(dateKey)}
                </span>
              </div>

              <div>
                {items.map((tx, idx) => {
                  const meta = categoryMeta.get(tx.categoryName);
                  const isIn = tx.type === 'pemasukan';
                  const iconColor = meta?.color || (isIn ? '#30D158' : '#0A84FF');
                  const accColor = accountMeta.get(tx.accountName) || '#64D2FF';
                  const rawAmount = fmt(tx.amount);
                  const displayAmount = profile.hideBalances
                    ? fmt(tx.amount)
                    : isIn
                      ? rawAmount
                      : `-${rawAmount}`;
                  const isLast = idx === items.length - 1;

                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => openEdit(tx)}
                      className="w-full text-left flex items-center gap-3.5 px-5 py-3.5 hover:bg-white/[0.03] active:bg-white/[0.05] transition-colors cursor-pointer relative"
                    >
                      <OneUICategoryBadge
                        iconName={meta?.icon || 'Tag'}
                        color={iconColor}
                        sizeClass="w-10 h-10"
                        iconClass="w-4 h-4"
                      />

                      {/* Title & quiet subtitle */}
                      <div className="min-w-0 flex-1 pr-2">
                        <p className="text-[14px] font-medium text-[#F5F5F7] leading-snug truncate">
                          {tx.title}
                        </p>
                        <p className="text-[12.5px] text-[#A1A1A6] truncate mt-0.5">
                          {tx.categoryName}
                          {tx.memberName ? ` · ${tx.memberName}` : ''}
                        </p>
                      </div>

                      {/* Right-aligned stacked amount & account source with tiny icon */}
                      <div className="text-right shrink-0 flex flex-col items-end gap-1 max-w-[44%]">
                        <span
                          className={`text-[14px] font-semibold tabular-nums whitespace-nowrap leading-tight ${
                            isIn ? 'text-[#30D158]' : 'text-[#F5F5F7]'
                          }`}
                        >
                          {displayAmount}
                        </span>
                        {tx.accountName && (
                          <div className="flex items-center justify-end gap-1.5 min-w-0">
                            <span className="text-[12px] text-[#A1A1A6] leading-tight text-right truncate max-w-[110px] sm:max-w-[150px]">
                              {tx.accountName}
                            </span>
                            <span
                              className="w-[18px] h-[18px] rounded-[22.5%] flex items-center justify-center shrink-0 text-white"
                              style={{
                                background: `linear-gradient(180deg, ${accColor} 0%, ${accColor}DD 100%)`,
                              }}
                              aria-hidden="true"
                            >
                              <IOS27Wallet className="w-2.5 h-2.5" />
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Inset hairline divider matching reference */}
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-[78px] right-5 h-px bg-white/[0.07]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Transaksi"
        subtitle="Perbarui detail transaksi yang sudah tercatat."
      >
        <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['pengeluaran', 'pemasukan'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEditType(t)}
                className={`py-2 rounded-xl text-xs font-medium capitalize transition-colors cursor-pointer ${
                  editType === t
                    ? t === 'pemasukan'
                      ? 'bg-[#30D158]/20 text-[#30D158]'
                      : 'bg-[#FF453A]/20 text-[#FF453A]'
                    : 'bg-[#2C2C2E] text-[#8E8E93]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-title" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Judul
              </label>
              <input
                id="edit-title"
                type="text"
                required
                maxLength={FIELD_LIMITS.txTitle}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="edit-amount" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Nominal (IDR)
              </label>
              <CurrencyInput
                id="edit-amount"
                min={1}
                required
                value={editAmount}
                onValueChange={setEditAmount}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-cat" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Kategori
              </label>
              <input
                id="edit-cat"
                type="text"
                maxLength={60}
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="edit-date" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Tanggal
              </label>
              <input
                id="edit-date"
                type="date"
                required
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-acc" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Tunai / Rekening / Kartu Kredit
              </label>
              <select
                id="edit-acc"
                value={editAccount}
                onChange={(e) => setEditAccount(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="" className="bg-[#1C1C1E]">
                  Tidak ditentukan
                </option>
                {editAccount && !knownAccountValues.has(editAccount) && (
                  <option value={editAccount} className="bg-[#1C1C1E]">
                    {editAccount}
                  </option>
                )}

                <optgroup label="Tunai" className="bg-[#1C1C1E]">
                  {cashAccounts.map((a) => (
                    <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                      {a.name}
                    </option>
                  ))}
                  {!cashAccounts.some((a) => a.name.trim().toLowerCase() === 'tunai') && (
                    <option value="Tunai" className="bg-[#1C1C1E]">
                      Tunai
                    </option>
                  )}
                </optgroup>

                <optgroup label="Rekening" className="bg-[#1C1C1E]">
                  {bankAccounts.map((a) => (
                    <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                      {a.institution &&
                      a.name.trim().toLowerCase() !== a.institution.trim().toLowerCase()
                        ? `${a.name} · ${a.institution}`
                        : a.name}
                    </option>
                  ))}
                  {bankAccounts.length === 0 && (
                    <option value="Rekening" className="bg-[#1C1C1E]">
                      Rekening
                    </option>
                  )}
                </optgroup>

                <optgroup label="Kartu Kredit" className="bg-[#1C1C1E]">
                  {creditCardAccounts.map((a) => (
                    <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                      {a.institution &&
                      a.name.trim().toLowerCase() !== a.institution.trim().toLowerCase()
                        ? `${a.name} · ${a.institution}`
                        : a.name}
                    </option>
                  ))}
                  {!creditCardAccounts.some((a) => a.name.trim().toLowerCase() === 'kartu kredit') && (
                    <option value="Kartu Kredit" className="bg-[#1C1C1E]">
                      Kartu Kredit
                    </option>
                  )}
                </optgroup>
              </select>
            </div>
            <div>
              <label htmlFor="edit-mem" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Anggota
              </label>
              <select
                id="edit-mem"
                value={editMember}
                onChange={(e) => setEditMember(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="" className="bg-[#1C1C1E]">
                  Tidak ditentukan
                </option>
                {members.map((m) => (
                  <option key={m.id} value={m.name} className="bg-[#1C1C1E]">
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="edit-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Catatan
            </label>
            <input
              id="edit-note"
              type="text"
              maxLength={FIELD_LIMITS.note}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={async () => {
                if (!editing) return;
                await deleteTransaction(editing.id);
                setEditing(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-sm font-medium text-[#FF453A] transition-colors cursor-pointer"
            >
              <IOS27Trash className="w-4 h-4" />
              <span>Hapus</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.08] text-sm font-medium text-[#F5F5F7] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
