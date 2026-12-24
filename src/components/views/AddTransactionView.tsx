import React, { useEffect, useMemo, useState } from 'react';
import { Star, X } from 'lucide-react';
import {
  IOS27ArrowDownRight,
  IOS27ArrowLeftRight,
  IOS27ArrowUpRight,
  IOS27Banknote,
  IOS27Check,
  IOS27Landmark,
} from '../ui/IOS27Icon';
import { AUTO_CREDIT_CARD_ACCOUNT_ID, useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID, todayISO } from '../../lib/format';
import { isCreditCardAccount, parseAccountTypeFromNote } from '../../data/bankAccountTypes';
import { FIELD_LIMITS, type AddTransactionMode, type CurrencyCode, type FinanceAccount } from '../../types/finance';
import { CategoryIcon } from '../ui/CategoryIcon';
import { CurrencyInput } from '../ui/CurrencyInput';
import { Modal } from '../ui/Modal';
import {
  TransactionReceiptModal,
  type TransactionReceiptData,
} from '../ui/TransactionReceiptModal';
import {
  addQuickTemplate,
  loadQuickTemplates,
  removeQuickTemplate,
  type QuickTransactionTemplate,
} from '../../lib/quickTemplates';

const CURRENCY_DENOMINATIONS: Record<CurrencyCode, number[]> = {
  IDR: [2000, 5000, 10000, 20000, 50000, 100000],
  USD: [1, 5, 10, 20, 50, 100],
  SGD: [2, 5, 10, 20, 50, 100],
};

function formatQuickAmountLabel(val: number, currency: CurrencyCode): string {
  if (currency === 'USD') return `+$${val}`;
  if (currency === 'SGD') return `+S$${val}`;
  return `+Rp ${val.toLocaleString('id-ID')}`;
}

const QUICK_CONVERT_AMOUNTS = [50000, 100000, 250000, 500000, 1000000];

function isCashAccount(acc: FinanceAccount): boolean {
  return (
    (acc.kind === 'rekening' || acc.kind === 'tabungan') &&
    /(tunai|cash|dompet tunai|uang tunai)/i.test(`${acc.name} ${acc.institution}`)
  );
}

function getAccountTypeLabel(acc: FinanceAccount): string {
  const { accountType } = parseAccountTypeFromNote(acc.note);
  const inst = (acc.institution || '').trim();
  const name = (acc.name || '').trim();

  if (isCashAccount(acc)) {
    if (accountType) return `Tunai · ${accountType}`;
    return name || 'Tunai';
  }

  if (accountType) {
    if (inst && !accountType.toLowerCase().includes(inst.toLowerCase())) {
      return `${inst} · ${accountType}`;
    }
    return accountType;
  }

  if (inst && name && name.toLowerCase() !== inst.toLowerCase()) {
    return `${inst} · ${name}`;
  }
  return inst || name || 'Rekening';
}

export function AddTransactionModal() {
  const {
    user,
    categories,
    accounts,
    members,
    profile,
    addTxModalOpen,
    addTxInitialMode,
    openAddTxModal,
    closeAddTxModal,
    saveTransaction,
    convertAccountCash,
    transferBetweenAccounts,
    showToast,
  } = useFinance();

  const [mode, setMode] = useState<AddTransactionMode>(addTxInitialMode);
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [updateBalance, setUpdateBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<TransactionReceiptData | null>(null);

  // Transfer / Konversi state
  const [transferSubMode, setTransferSubMode] = useState<'antar_akun' | 'tunai'>('antar_akun');
  const [sourceTransferId, setSourceTransferId] = useState('');
  const [targetTransferId, setTargetTransferId] = useState('');
  const [transferAdminFee, setTransferAdminFee] = useState('0');
  const [transferNote, setTransferNote] = useState('');
  const [convertDirection, setConvertDirection] = useState<'to_cash' | 'to_bank'>('to_cash');
  const [bankAccountId, setBankAccountId] = useState('');
  const [cashAccountId, setCashAccountId] = useState('');
  const [convertAmount, setConvertAmount] = useState('');
  const [templates, setTemplates] = useState<QuickTransactionTemplate[]>([]);

  useEffect(() => {
    setTemplates(loadQuickTemplates(user?.uid));
  }, [user?.uid, addTxModalOpen]);

  useEffect(() => {
    if (addTxModalOpen) {
      setMode(addTxInitialMode);
      setReceipt(null);
    }
  }, [addTxModalOpen, addTxInitialMode]);

  const txType = mode === 'pemasukan' ? 'pemasukan' : 'pengeluaran';

  const filteredCats = useMemo(
    () => categories.filter((c) => c.type === txType),
    [categories, txType]
  );

  const selectedCat =
    filteredCats.find((c) => c.name === categoryName)?.name || filteredCats[0]?.name || '';

  const liquidAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'rekening' || a.kind === 'tabungan'),
    [accounts]
  );

  const cashAccounts = useMemo(
    () => liquidAccounts.filter(isCashAccount),
    [liquidAccounts]
  );

  const bankAccounts = useMemo(() => {
    const nonCash = liquidAccounts.filter((a) => !isCashAccount(a));
    return nonCash.length > 0 ? nonCash : liquidAccounts;
  }, [liquidAccounts]);

  const regularSourceAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'rekening' || isCashAccount(a)),
    [accounts]
  );

  const creditCardAccounts = useMemo(
    () => accounts.filter((a) => isCreditCardAccount(a)),
    [accounts]
  );

  const isAutoCreditCardSelected =
    txType === 'pengeluaran' &&
    (selectedAccountId === AUTO_CREDIT_CARD_ACCOUNT_ID ||
      (regularSourceAccounts.length === 0 && creditCardAccounts.length === 0));

  const selectedAccObj = isAutoCreditCardSelected
    ? null
    : creditCardAccounts.find((a) => a.id === selectedAccountId) ||
      regularSourceAccounts.find((a) => a.id === selectedAccountId) ||
      regularSourceAccounts[0] ||
      (txType === 'pengeluaran' ? creditCardAccounts[0] : null) ||
      null;

  const isSelectedCreditCard =
    isAutoCreditCardSelected || Boolean(selectedAccObj && isCreditCardAccount(selectedAccObj));
  const isCreditCardExpense = txType === 'pengeluaran' && isSelectedCreditCard;

  const selectedAccLabel = isAutoCreditCardSelected
    ? 'Kartu Kredit'
    : selectedAccObj
      ? getAccountTypeLabel(selectedAccObj)
      : '';
  const selectedMember = members[0]?.name || profile.displayName;

  const selectedBank =
    bankAccounts.find((a) => a.id === bankAccountId) || bankAccounts[0] || null;
  const selectedCash =
    cashAccounts.find((a) => a.id === cashAccountId) || cashAccounts[0] || null;

  const selectedTransferSource =
    liquidAccounts.find((a) => a.id === sourceTransferId) || liquidAccounts[0] || null;
  const selectedTransferTarget =
    liquidAccounts.find((a) => a.id === targetTransferId && a.id !== selectedTransferSource?.id) ||
    liquidAccounts.find((a) => a.id !== selectedTransferSource?.id) ||
    null;

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: false,
    });

  const handleAddQuick = (val: number) => {
    const current = Number(amount) || 0;
    setAmount(String(current + val));
  };

  const handleAddQuickConvert = (val: number) => {
    const current = Number(convertAmount) || 0;
    setConvertAmount(String(current + val));
  };

  const modeTemplates = useMemo(
    () => templates.filter((t) => t.type === txType),
    [templates, txType]
  );

  const handleApplyTemplate = (tpl: QuickTransactionTemplate) => {
    setAmount(String(tpl.amount));
    setTitle(tpl.title);
    setCategoryName(tpl.categoryName);
    if (tpl.accountId) setSelectedAccountId(tpl.accountId);
    setNote(tpl.note || '');
    showToast(`Template "${tpl.label}" diterapkan`, 'info');
  };

  const handleSaveAsTemplate = () => {
    const num = Number(amount) || 0;
    const trimmed = title.trim();
    if (!trimmed || num <= 0) {
      showToast('Isi judul & nominal dulu untuk disimpan sebagai favorit', 'info');
      return;
    }
    const updated = addQuickTemplate(
      {
        label: trimmed,
        type: txType,
        title: trimmed,
        amount: num,
        categoryName: selectedCat || 'Lainnya',
        accountId: isAutoCreditCardSelected ? AUTO_CREDIT_CARD_ACCOUNT_ID : selectedAccObj?.id || '',
        note: note.trim(),
      },
      user?.uid
    );
    setTemplates(updated);
    showToast(`"${trimmed}" disimpan ke template favorit`, 'success');
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(removeQuickTemplate(id, user?.uid));
  };

  const buildRefNo = () => {
    const stamp = todayISO().replace(/-/g, '');
    const code = Math.floor(1000 + Math.random() * 9000);
    return `ANAMSEL-${stamp}-${code}`;
  };

  const buildTimestampText = () => {
    const now = new Date();
    const time = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return `${formatDateID(todayISO())} · ${time} WIB`;
  };

  const handleSubmitTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0 || !title.trim()) return;
    setSubmitting(true);
    try {
      const cleanTitle = title.trim();
      const cleanNote = note.trim();
      const shouldUpdateAccount = isCreditCardExpense ? true : updateBalance;
      const matchedAcc = shouldUpdateAccount && selectedAccObj ? selectedAccObj : undefined;
      const accountLabel = selectedAccLabel.slice(0, FIELD_LIMITS.accountName);
      const targetId = isAutoCreditCardSelected
        ? AUTO_CREDIT_CARD_ACCOUNT_ID
        : selectedAccObj?.id;

      const ok = await saveTransaction(
        {
          type: txType,
          title: cleanTitle,
          amount: numAmount,
          categoryName: selectedCat,
          accountName: accountLabel,
          memberName: selectedMember,
          date,
          note: cleanNote,
        },
        undefined,
        shouldUpdateAccount,
        targetId
      );

      if (ok) {
        const nextBalance = isCreditCardExpense
          ? (matchedAcc?.balance ?? 0) + numAmount
          : matchedAcc
            ? isSelectedCreditCard
              ? Math.max(0, matchedAcc.balance - numAmount)
              : Math.max(
                  0,
                  matchedAcc.balance + (txType === 'pemasukan' ? numAmount : -numAmount)
                )
            : undefined;
        setAmount('');
        setTitle('');
        setNote('');
        closeAddTxModal();
        setReceipt({
          kind: txType,
          referenceNo: buildRefNo(),
          timestampText: buildTimestampText(),
          title: cleanTitle,
          amount: numAmount,
          categoryName: selectedCat,
          accountName: accountLabel || undefined,
          dateISO: date,
          note: cleanNote || undefined,
          updatedAccountLabel: isCreditCardExpense
            ? `Total Utang ${accountLabel}`
            : matchedAcc
              ? isSelectedCreditCard
                ? `Sisa Tagihan ${accountLabel}`
                : `Saldo ${accountLabel}`
              : undefined,
          updatedAccountBalance: nextBalance,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const parsedConvertAmount = Math.max(0, Number(convertAmount) || 0);
  const insufficientForToCash =
    convertDirection === 'to_cash' &&
    Boolean(selectedBank) &&
    parsedConvertAmount > (selectedBank?.balance ?? 0);
  const noCashForToBank = convertDirection === 'to_bank' && !selectedCash;
  const insufficientForToBank =
    convertDirection === 'to_bank' &&
    Boolean(selectedCash) &&
    parsedConvertAmount > (selectedCash?.balance ?? 0);

  const handleSubmitConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBank || parsedConvertAmount <= 0) return;
    setSubmitting(true);
    try {
      const ok = await convertAccountCash({
        direction: convertDirection,
        bankAccountId: selectedBank.id,
        cashAccountId: selectedCash?.id,
        amount: parsedConvertAmount,
      });
      if (ok) {
        const cashLabel = selectedCash?.name || 'Dompet Tunai';
        const nextTargetBalance =
          convertDirection === 'to_cash'
            ? (selectedCash?.balance ?? 0) + parsedConvertAmount
            : selectedBank.balance + parsedConvertAmount;

        setConvertAmount('');
        closeAddTxModal();
        setReceipt({
          kind: 'konversi',
          referenceNo: buildRefNo(),
          timestampText: buildTimestampText(),
          title:
            convertDirection === 'to_cash'
              ? 'Konversi Rekening ke Tunai'
              : 'Konversi Tunai ke Rekening',
          amount: parsedConvertAmount,
          convertDirection,
          sourceAccountName: convertDirection === 'to_cash' ? selectedBank.name : cashLabel,
          targetAccountName: convertDirection === 'to_cash' ? cashLabel : selectedBank.name,
          dateISO: todayISO(),
          updatedAccountLabel:
            convertDirection === 'to_cash' ? `Saldo ${cashLabel}` : `Saldo ${selectedBank.name}`,
          updatedAccountBalance: nextTargetBalance,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const parsedAdminFee = Math.max(0, Number(transferAdminFee) || 0);
  const insufficientForTransfer =
    Boolean(selectedTransferSource) &&
    parsedConvertAmount + parsedAdminFee > (selectedTransferSource?.balance ?? 0);

  const handleSubmitTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTransferSource || !selectedTransferTarget || parsedConvertAmount <= 0) return;
    setSubmitting(true);
    try {
      const ok = await transferBetweenAccounts({
        sourceAccountId: selectedTransferSource.id,
        targetAccountId: selectedTransferTarget.id,
        amount: parsedConvertAmount,
        adminFee: parsedAdminFee,
        date,
        note: transferNote,
      });
      if (ok) {
        const nextTargetBalance = selectedTransferTarget.balance + parsedConvertAmount;
        setConvertAmount('');
        setTransferAdminFee('0');
        setTransferNote('');
        closeAddTxModal();
        setReceipt({
          kind: 'konversi',
          referenceNo: buildRefNo(),
          timestampText: buildTimestampText(),
          title:
            parsedAdminFee > 0
              ? `Transfer (Biaya Admin ${fmt(parsedAdminFee)})`
              : 'Transfer Antar Rekening / E-Wallet',
          amount: parsedConvertAmount,
          convertDirection: 'to_bank',
          sourceAccountName: selectedTransferSource.name,
          targetAccountName: selectedTransferTarget.name,
          dateISO: date,
          note: transferNote.trim() || undefined,
          updatedAccountLabel: `Saldo ${selectedTransferTarget.name}`,
          updatedAccountBalance: nextTargetBalance,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle =
    mode === 'konversi'
      ? transferSubMode === 'antar_akun'
        ? 'Transfer Antar Rekening'
        : 'Konversi Rekening ↔ Tunai'
      : mode === 'pemasukan'
        ? 'Tambah Pemasukan'
        : 'Tambah Pengeluaran';

  const modalSubtitle =
    mode === 'konversi'
      ? transferSubMode === 'antar_akun'
        ? 'Pindahkan saldo antar bank, tabungan, atau top-up e-wallet'
        : 'Pindahkan saldo antara rekening bank dan uang tunai'
      : 'Catat transaksi keuangan Anda dengan cepat';

  return (
    <>
      <Modal
        open={addTxModalOpen}
        onClose={closeAddTxModal}
        title={modalTitle}
        subtitle={modalSubtitle}
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-5">
        {/* 3-tab Segmented Control */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#242426] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              setMode('pengeluaran');
              setCategoryName('');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              mode === 'pengeluaran'
                ? 'bg-[#FF453A]/20 text-[#FF453A]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            <IOS27ArrowUpRight className="w-4 h-4 text-[#FF453A] shrink-0" />
            <span>Pengeluaran</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('pemasukan');
              setCategoryName('');
              if (selectedAccountId === AUTO_CREDIT_CARD_ACCOUNT_ID) {
                setSelectedAccountId('');
              }
            }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              mode === 'pemasukan'
                ? 'bg-[#30D158]/20 text-[#30D158]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            <IOS27ArrowDownRight className="w-4 h-4 text-[#34C759] shrink-0" />
            <span>Pemasukan</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('konversi')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              mode === 'konversi'
                ? 'bg-[#0088FF]/20 text-[#0088FF]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            <IOS27ArrowLeftRight className="w-4 h-4 text-[#0088FF] shrink-0" />
            <span>Transfer</span>
          </button>
        </div>

        {mode === 'konversi' ? (
          <div key="form-transfer-wrap" className="space-y-4 ios-animate-in">
            {/* Sub-mode Toggle: Antar Rekening / E-Wallet vs Tunai */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#242426] border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setTransferSubMode('antar_akun')}
                className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                  transferSubMode === 'antar_akun'
                    ? 'bg-[#0088FF] text-white'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                Antar Bank / E-Wallet
              </button>
              <button
                type="button"
                onClick={() => setTransferSubMode('tunai')}
                className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                  transferSubMode === 'tunai'
                    ? 'bg-[#248A3D] text-white'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                Rekening ↔ Tunai
              </button>
            </div>

            {transferSubMode === 'antar_akun' ? (
              <form key="form-antar-akun" onSubmit={(e) => void handleSubmitTransfer(e)} className="space-y-4">
                <div className="rounded-2xl bg-[#242426] p-4 space-y-3 border border-white/[0.06]">
                  <label htmlFor="trf-amount" className="block text-xs font-medium text-[#A1A1A6]">
                    Nominal Transfer (IDR)
                  </label>
                  <div className="flex items-baseline gap-2 border-b border-white/[0.08] pb-2.5">
                    <CurrencyInput
                      id="trf-amount"
                      min={1}
                      required
                      value={convertAmount}
                      onValueChange={setConvertAmount}
                      placeholder="Rp. 0"
                      className="w-full bg-transparent text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7] placeholder:text-[#8E8E93] tabular-nums focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {QUICK_CONVERT_AMOUNTS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleAddQuickConvert(val)}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-medium text-[#F5F5F7] tabular-nums transition-colors cursor-pointer"
                      >
                        +{val >= 1000000 ? `${val / 1000000}jt` : `${val / 1000}rb`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Source & Target Selectors with Swap */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5">
                  <div>
                    <label htmlFor="trf-src" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                      Dari Rekening / E-Wallet
                    </label>
                    <select
                      id="trf-src"
                      value={selectedTransferSource?.id || ''}
                      onChange={(e) => setSourceTransferId(e.target.value)}
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      {liquidAccounts.length === 0 && <option value="">Belum ada rekening</option>}
                      {liquidAccounts.map((acc) => (
                        <option key={acc.id} value={acc.id} className="bg-[#1C1C1E]">
                          {acc.name} ({fmt(acc.balance)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedTransferSource || !selectedTransferTarget) return;
                      setSourceTransferId(selectedTransferTarget.id);
                      setTargetTransferId(selectedTransferSource.id);
                    }}
                    aria-label="Tukar rekening sumber dan tujuan"
                    title="Tukar rekening"
                    className="hidden sm:flex w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#F5F5F7] items-center justify-center transition-colors cursor-pointer shrink-0 mb-0.5"
                  >
                    <IOS27ArrowLeftRight className="w-4 h-4" />
                  </button>

                  <div>
                    <label htmlFor="trf-dst" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                      Ke Rekening / E-Wallet
                    </label>
                    <select
                      id="trf-dst"
                      value={selectedTransferTarget?.id || ''}
                      onChange={(e) => setTargetTransferId(e.target.value)}
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      {liquidAccounts.filter((a) => a.id !== selectedTransferSource?.id).length === 0 && (
                        <option value="">Tambah rekening ke-2 dulu</option>
                      )}
                      {liquidAccounts
                        .filter((a) => a.id !== selectedTransferSource?.id)
                        .map((acc) => (
                          <option key={acc.id} value={acc.id} className="bg-[#1C1C1E]">
                            {acc.name} ({fmt(acc.balance)})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Admin Fee & Note */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="trf-fee" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                      Biaya Admin (opsional)
                    </label>
                    <CurrencyInput
                      id="trf-fee"
                      min={0}
                      value={transferAdminFee}
                      onValueChange={setTransferAdminFee}
                      placeholder="Rp. 0"
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                    />
                    <div className="flex items-center gap-1.5 mt-1.5">
                      {[0, 2500, 6500].map((fee) => (
                        <button
                          key={fee}
                          type="button"
                          onClick={() => setTransferAdminFee(String(fee))}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                            parsedAdminFee === fee
                              ? 'bg-[#0088FF] text-white'
                              : 'bg-white/[0.08] text-[#A1A1A6] hover:text-[#F5F5F7]'
                          }`}
                        >
                          {fee === 0 ? 'Gratis' : `Rp ${fee.toLocaleString('id-ID')}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="trf-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                      Catatan (opsional)
                    </label>
                    <input
                      id="trf-note"
                      type="text"
                      maxLength={FIELD_LIMITS.note}
                      value={transferNote}
                      onChange={(e) => setTransferNote(e.target.value)}
                      placeholder="Mis. Top-up GoPay / BI-FAST"
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {/* Live Transfer Preview */}
                {selectedTransferSource && selectedTransferTarget && (
                  <div className="rounded-2xl bg-[#242426] border border-white/[0.06] p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#8E8E93]">{selectedTransferSource.name}</span>
                      <span className="tabular-nums font-medium text-[#F5F5F7]">
                        {fmt(selectedTransferSource.balance)} →{' '}
                        <span className="text-[#FF453A]">
                          {fmt(Math.max(0, selectedTransferSource.balance - parsedConvertAmount - parsedAdminFee))}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#8E8E93]">{selectedTransferTarget.name}</span>
                      <span className="tabular-nums font-medium text-[#F5F5F7]">
                        {fmt(selectedTransferTarget.balance)} →{' '}
                        <span className="text-[#30D158]">
                          {fmt(selectedTransferTarget.balance + parsedConvertAmount)}
                        </span>
                      </span>
                    </div>
                    {parsedAdminFee > 0 && (
                      <p className="text-[11px] text-[#FF9F0A] pt-1 border-t border-white/[0.06]">
                        Biaya admin {fmt(parsedAdminFee)} otomatis dicatat sebagai pengeluaran.
                      </p>
                    )}
                  </div>
                )}

                {insufficientForTransfer && (
                  <div className="rounded-xl bg-[#FF453A]/15 border border-[#FF453A]/25 px-3.5 py-2.5 text-xs text-[#FF453A]">
                    Saldo {selectedTransferSource?.name} tidak mencukupi untuk nominal + biaya admin.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !selectedTransferSource ||
                    !selectedTransferTarget ||
                    parsedConvertAmount <= 0 ||
                    insufficientForTransfer
                  }
                  className="w-full h-11 rounded-2xl accent-bg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <IOS27ArrowLeftRight className="w-4 h-4" />
                  <span>{submitting ? 'Memproses...' : 'Transfer Sekarang'}</span>
                </button>
              </form>
            ) : (
          <form key="form-konversi" onSubmit={(e) => void handleSubmitConvert(e)} className="space-y-4">
            {/* Direction Toggle */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-2 rounded-2xl bg-[#242426] p-1.5 sm:p-2 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setConvertDirection('to_cash')}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer min-w-0 ${
                  convertDirection === 'to_cash'
                    ? 'bg-[#0088FF] text-white'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                <IOS27Landmark className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Rekening → Tunai</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setConvertDirection((prev) => (prev === 'to_cash' ? 'to_bank' : 'to_cash'))
                }
                aria-label="Tukar arah konversi"
                title="Tukar arah konversi"
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#F5F5F7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <IOS27ArrowLeftRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setConvertDirection('to_bank')}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer min-w-0 ${
                  convertDirection === 'to_bank'
                    ? 'bg-[#248A3D] text-white'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                <IOS27Banknote className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Tunai → Rekening</span>
              </button>
            </div>

            {/* Amount Card */}
            <div className="rounded-2xl bg-[#242426] p-4 space-y-3 border border-white/[0.06]">
              <label htmlFor="conv-amount" className="block text-xs font-medium text-[#A1A1A6]">
                Nominal Konversi (IDR)
              </label>
              <div className="flex items-baseline gap-2 border-b border-white/[0.08] pb-2.5">
                <CurrencyInput
                  id="conv-amount"
                  min={1}
                  required
                  value={convertAmount}
                  onValueChange={setConvertAmount}
                  placeholder="Rp. 0"
                  className="w-full bg-transparent text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7] placeholder:text-[#8E8E93] tabular-nums focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {QUICK_CONVERT_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleAddQuickConvert(val)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-medium text-[#F5F5F7] tabular-nums transition-colors cursor-pointer"
                  >
                    +{val >= 1000000 ? `${val / 1000000}jt` : `${val / 1000}rb`}
                  </button>
                ))}
              </div>
            </div>

            {/* Source & Target Account Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="conv-bank" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  {convertDirection === 'to_cash' ? 'Dari Rekening / Tabungan' : 'Ke Rekening / Tabungan'}
                </label>
                <select
                  id="conv-bank"
                  value={selectedBank?.id || ''}
                  onChange={(e) => setBankAccountId(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {bankAccounts.length === 0 && <option value="">Belum ada rekening</option>}
                  {bankAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id} className="bg-[#1C1C1E]">
                      {acc.name} ({fmt(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="conv-cash" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  {convertDirection === 'to_cash' ? 'Ke Dompet Tunai' : 'Dari Dompet Tunai'}
                </label>
                {cashAccounts.length > 0 ? (
                  <select
                    id="conv-cash"
                    value={selectedCash?.id || ''}
                    onChange={(e) => setCashAccountId(e.target.value)}
                    className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    {cashAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id} className="bg-[#1C1C1E]">
                        {acc.name} ({fmt(acc.balance)})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="apple-input w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#A1A1A6]">
                    {convertDirection === 'to_cash'
                      ? 'Dompet Tunai (dibuat otomatis)'
                      : 'Belum ada saldo Tunai'}
                  </div>
                )}
              </div>
            </div>

            {/* Live Conversion Preview */}
            {selectedBank && (
              <div className="rounded-2xl bg-[#242426] border border-white/[0.06] p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E93]">{selectedBank.name}</span>
                  <span className="tabular-nums font-medium text-[#F5F5F7]">
                    {fmt(selectedBank.balance)}{' '}
                    <span className="text-[#8E8E93]">→</span>{' '}
                    <span
                      className={
                        convertDirection === 'to_cash' ? 'text-[#FF453A]' : 'text-[#30D158]'
                      }
                    >
                      {fmt(
                        convertDirection === 'to_cash'
                          ? Math.max(0, selectedBank.balance - parsedConvertAmount)
                          : selectedBank.balance + parsedConvertAmount
                      )}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8E93]">
                    {selectedCash?.name || 'Dompet Tunai'}
                  </span>
                  <span className="tabular-nums font-medium text-[#F5F5F7]">
                    {fmt(selectedCash?.balance ?? 0)}{' '}
                    <span className="text-[#8E8E93]">→</span>{' '}
                    <span
                      className={
                        convertDirection === 'to_cash' ? 'text-[#30D158]' : 'text-[#FF453A]'
                      }
                    >
                      {fmt(
                        convertDirection === 'to_cash'
                          ? (selectedCash?.balance ?? 0) + parsedConvertAmount
                          : Math.max(0, (selectedCash?.balance ?? 0) - parsedConvertAmount)
                      )}
                    </span>
                  </span>
                </div>
              </div>
            )}

            {(insufficientForToCash || insufficientForToBank || noCashForToBank) && (
              <div className="rounded-xl bg-[#FF453A]/15 border border-[#FF453A]/25 px-3.5 py-2.5 text-xs text-[#FF453A] flex items-center justify-between gap-2">
                <span>
                  {noCashForToBank
                    ? 'Akun Tunai belum tersedia. Tarik tunai dari rekening terlebih dahulu.'
                    : 'Saldo akun sumber tidak mencukupi untuk nominal ini.'}
                </span>
                {noCashForToBank && (
                  <button
                    type="button"
                    onClick={() => setConvertDirection('to_cash')}
                    className="underline font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Tarik Tunai
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={
                submitting ||
                !selectedBank ||
                parsedConvertAmount <= 0 ||
                insufficientForToCash ||
                insufficientForToBank ||
                noCashForToBank
              }
              className="w-full h-11 rounded-2xl accent-bg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <IOS27ArrowLeftRight className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Memproses...'
                  : convertDirection === 'to_cash'
                    ? 'Konversi Rekening ke Tunai'
                    : 'Konversi Tunai ke Rekening'}
              </span>
            </button>
          </form>
            )}
          </div>
        ) : (
          <form key="form-transaksi" onSubmit={(e) => void handleSubmitTransaction(e)} className="space-y-4 ios-animate-in">
            {/* Favorite 1-tap Templates */}
            {modeTemplates.length > 0 && (
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A1A1A6]">
                  <Star className="w-3 h-3 text-[#FF9F0A]" />
                  Template Cepat (ketuk untuk isi otomatis)
                </span>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {modeTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="inline-flex items-center rounded-xl bg-[#242426] border border-white/[0.08] overflow-hidden shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => handleApplyTemplate(tpl)}
                        className="px-3 py-1.5 text-left hover:bg-white/[0.06] transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-medium text-[#F5F5F7] leading-tight whitespace-nowrap">
                          {tpl.label}
                        </p>
                        <p className="text-[10.5px] text-[#8E8E93] tabular-nums leading-tight mt-0.5 whitespace-nowrap">
                          {formatCurrency(tpl.amount, profile.currency, {
                            hidden: profile.hideBalances,
                            compact: true,
                          })}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(tpl.id)}
                        aria-label={`Hapus template ${tpl.label}`}
                        className="px-1.5 py-2 text-[#8E8E93] hover:text-[#FF453A] hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amount Card */}
            <div className="rounded-2xl bg-[#242426] p-4 space-y-3 border border-white/[0.06]">
              <label htmlFor="tx-amount" className="block text-xs font-medium text-[#A1A1A6]">
                Nominal (IDR)
              </label>
              <div className="flex items-baseline gap-2 border-b border-white/[0.08] pb-2.5">
                <CurrencyInput
                  id="tx-amount"
                  min={1}
                  required
                  value={amount}
                  onValueChange={setAmount}
                  placeholder="Rp. 0"
                  className="w-full bg-transparent text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7] placeholder:text-[#8E8E93] tabular-nums focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {(CURRENCY_DENOMINATIONS[profile.currency] || CURRENCY_DENOMINATIONS.IDR).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleAddQuick(val)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-medium text-[#F5F5F7] tabular-nums whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {formatQuickAmountLabel(val, profile.currency)}
                  </button>
                ))}
              </div>
            </div>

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
                placeholder={txType === 'pemasukan' ? 'Contoh: Gaji Bulanan' : 'Contoh: Belanja Supermarket'}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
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
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer min-w-0 ${
                        active
                          ? 'accent-soft-bg accent-border text-[#F5F5F7]'
                          : 'bg-[#2C2C2E]/80 border-transparent text-[#A1A1A6] hover:text-[#F5F5F7]'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-[22.5%] flex items-center justify-center shrink-0"
                        style={
                          active
                            ? {
                                background: `linear-gradient(180deg, ${cat.color} 0%, ${cat.color}DD 100%)`,
                                color: '#FFFFFF',
                              }
                            : {
                                backgroundColor: `${cat.color}20`,
                                color: cat.color,
                              }
                        }
                      >
                        <CategoryIcon name={cat.icon} className="w-3 h-3" />
                      </span>
                      <span className="text-xs font-medium truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="tx-acc" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Jenis Rekening / Kartu Kredit
              </label>
              <select
                id="tx-acc"
                value={
                  isAutoCreditCardSelected
                    ? AUTO_CREDIT_CARD_ACCOUNT_ID
                    : selectedAccObj?.id || ''
                }
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {regularSourceAccounts.length === 0 &&
                  creditCardAccounts.length === 0 &&
                  txType !== 'pengeluaran' && (
                    <option value="">Tidak ada jenis rekening tersedia</option>
                  )}

                {regularSourceAccounts.length > 0 && (
                  <optgroup label="Rekening & Tunai" className="bg-[#1C1C1E]">
                    {regularSourceAccounts.map((a) => (
                      <option key={a.id} value={a.id} className="bg-[#1C1C1E]">
                        {getAccountTypeLabel(a)}
                      </option>
                    ))}
                  </optgroup>
                )}

                {(txType === 'pengeluaran' || creditCardAccounts.length > 0) && (
                  <optgroup
                    label={
                      txType === 'pengeluaran'
                        ? 'Kartu Kredit (Otomatis jadi Utang)'
                        : 'Kartu Kredit (Kurangi Tagihan)'
                    }
                    className="bg-[#1C1C1E]"
                  >
                    {creditCardAccounts.map((a) => {
                      const baseLabel = getAccountTypeLabel(a);
                      const ccLabel = /kartu kredit|credit card/i.test(baseLabel)
                        ? baseLabel
                        : `Kartu Kredit · ${baseLabel}`;
                      return (
                        <option key={a.id} value={a.id} className="bg-[#1C1C1E]">
                          {ccLabel}
                        </option>
                      );
                    })}
                    {txType === 'pengeluaran' && creditCardAccounts.length === 0 && (
                      <option value={AUTO_CREDIT_CARD_ACCOUNT_ID} className="bg-[#1C1C1E]">
                        Kartu Kredit (Otomatis jadi Utang)
                      </option>
                    )}
                  </optgroup>
                )}
              </select>

              {isCreditCardExpense && (
                <p className="mt-1.5 text-[11px] font-medium text-[#FF9F0A] leading-snug">
                  Pengeluaran melalui Kartu Kredit otomatis tercatat sebagai Utang.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

            {/* Toggle auto update account balance / auto record credit card debt */}
            {(Boolean(selectedAccObj) || isAutoCreditCardSelected) && (
              isCreditCardExpense ? (
                <div className="w-full flex items-center justify-between gap-3 pt-2 border-t border-white/[0.08] text-left">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-[#F5F5F7]">
                      Otomatis menjadi utang
                    </p>
                    <p className="text-[11px] text-[#8E8E93] mt-0.5">
                      Tagihan utang {selectedAccLabel} bertambah otomatis saat disimpan.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#FF453A]/15 text-[#FF453A] text-[11px] font-semibold shrink-0">
                    Utang Aktif
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setUpdateBalance((v) => !v)}
                  className="w-full flex items-center justify-between gap-3 pt-2 border-t border-white/[0.08] text-left cursor-pointer"
                >
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-[#F5F5F7]">
                      {isSelectedCreditCard
                        ? 'Kurangi tagihan kartu kredit otomatis'
                        : 'Sesuaikan saldo rekening otomatis'}
                    </p>
                    <p className="text-[11px] text-[#8E8E93] mt-0.5">
                      {isSelectedCreditCard
                        ? `Tagihan utang ${selectedAccLabel} berkurang saat disimpan.`
                        : `Saldo ${selectedAccLabel} akan langsung berubah saat disimpan.`}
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
              )
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveAsTemplate}
                title="Simpan sebagai template cepat"
                className="h-11 px-3.5 rounded-2xl bg-[#242426] hover:bg-[#2C2C2E] border border-white/[0.08] text-[#FF9F0A] text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Star className="w-4 h-4" />
                <span className="hidden sm:inline">Favorit</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 h-11 rounded-2xl accent-bg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                <IOS27Check className="w-4 h-4" />
                <span>{submitting ? 'Menyimpan...' : 'Simpan Transaksi'}</span>
              </button>
            </div>
          </form>
        )}
        </div>
      </Modal>

      <TransactionReceiptModal
        receipt={receipt}
        currency={profile.currency}
        hideBalances={profile.hideBalances}
        isLightMode={profile.themeMode === 'light'}
        onClose={() => setReceipt(null)}
        onNewTransaction={(nextMode) => {
          setReceipt(null);
          openAddTxModal(nextMode);
        }}
      />
    </>
  );
}
