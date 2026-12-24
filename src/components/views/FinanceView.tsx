import React, { useMemo, useState } from 'react';
import {
  IOS27ArrowDownLeft,
  IOS27ArrowLeft,
  IOS27ArrowUpRight,
  IOS27Building,
  IOS27Check,
  IOS27ChevronDown,
  IOS27ChevronRight,
  IOS27Copy,
  IOS27CreditCard,
  IOS27Eye,
  IOS27EyeOff,
  IOS27Landmark,
  IOS27Pencil,
  IOS27PiggyBank,
  IOS27Plus,
  IOS27Trash,
} from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID, formatDayNameID } from '../../lib/format';
import {
  ACCOUNT_COLORS,
  ACCOUNT_KIND_LABELS,
  FIELD_LIMITS,
  type AccountKind,
  type FinanceAccount,
  type TransactionItem,
  type TransactionType,
} from '../../types/finance';
import {
  BANK_DROPDOWN_PRESETS,
  BankLogo,
  CREDIT_CARD_ISSUER_PRESETS,
  matchBankPreset,
} from '../ui/BankLogo';
import { BankCardArtwork, resolveBankCardDesign } from '../ui/BankCardArtwork';
import { OneUICategoryBadge } from '../ui/CategoryIcon';
import {
  composeNoteWithAccountType,
  CREDIT_CARD_TYPES,
  getAccountTypesForBank,
  isCreditCardAccount,
  parseAccountTypeFromNote,
} from '../../data/bankAccountTypes';
import {
  composeCreditCardRatesNote,
  computeCreditCardBilling,
  getCreditCardRule,
  parseCreditCardMetaFromNote,
  type CreditCardAdminMode,
} from '../../data/creditCardRules';
import { CreditCardInterestCard } from '../ui/CreditCardInterestCard';
import { CurrencyInput } from '../ui/CurrencyInput';
import { Modal } from '../ui/Modal';

const KIND_TABS: { key: AccountKind | 'semua'; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'rekening', label: 'Rekening' },
  { key: 'tabungan', label: 'Tabungan' },
  { key: 'kewajiban', label: 'Kartu Kredit' },
];

const KIND_ICON: Record<AccountKind, React.ComponentType<{ className?: string }>> = {
  rekening: IOS27Landmark,
  tabungan: IOS27PiggyBank,
  aset_fisik: IOS27Building,
  kewajiban: IOS27CreditCard,
};

export function FinanceView() {
  const {
    accounts,
    transactions,
    categories,
    profile,
    financeFilterKind,
    setFinanceFilterKind,
    saveAccount,
    deleteAccount,
    setActiveTab,
    updatePreferences,
    showToast,
  } = useFinance();

  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [showAccountInfo, setShowAccountInfo] = useState(false);
  const [copied, setCopied] = useState(false);
  const [txTypeFilter, setTxTypeFilter] = useState<'semua' | TransactionType>('semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [bankDropdownOpen, setBankDropdownOpen] = useState(false);
  const [accountTypeDropdownOpen, setAccountTypeDropdownOpen] = useState(false);
  const [customAccountTypeMode, setCustomAccountTypeMode] = useState(false);
  const [editing, setEditing] = useState<FinanceAccount | null>(null);
  const [kind, setKind] = useState<AccountKind>('rekening');
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [accountType, setAccountType] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [balance, setBalance] = useState('');
  const [note, setNote] = useState('');
  const [ccLimit, setCcLimit] = useState('');
  const [ccInterestPct, setCcInterestPct] = useState('1.75');
  const [ccAdminMode, setCcAdminMode] = useState<CreditCardAdminMode>('percent');
  const [ccAdminValue, setCcAdminValue] = useState('0');
  const [color, setColor] = useState(ACCOUNT_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const filtered = useMemo(() => {
    const financeAccounts = accounts.filter(
      (a) => a.kind === 'rekening' || a.kind === 'tabungan' || isCreditCardAccount(a)
    );
    if (financeFilterKind === 'rekening' || financeFilterKind === 'tabungan') {
      return financeAccounts.filter((a) => a.kind === financeFilterKind);
    }
    if (financeFilterKind === 'kewajiban') {
      return financeAccounts.filter((a) => isCreditCardAccount(a));
    }
    return financeAccounts;
  }, [accounts, financeFilterKind]);

  const selectedAccount = useMemo(
    () => (selectedAccountId ? accounts.find((a) => a.id === selectedAccountId) ?? null : null),
    [accounts, selectedAccountId]
  );

  const categoryMeta = useMemo(() => {
    const map = new Map<string, { color: string; icon: string }>();
    categories.forEach((c) => map.set(c.name, { color: c.color, icon: c.icon }));
    return map;
  }, [categories]);

  const accountTransactions = useMemo(() => {
    if (!selectedAccount) return [];
    const { accountType } = parseAccountTypeFromNote(selectedAccount.note);
    const inst = (selectedAccount.institution || '').trim();
    const candidates = new Set<string>(
      [
        selectedAccount.name,
        inst,
        accountType,
        inst && accountType ? `${inst} · ${accountType}` : '',
        inst && selectedAccount.name ? `${inst} · ${selectedAccount.name}` : '',
      ]
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    );
    return transactions.filter((t) =>
      candidates.has(t.accountName.trim().toLowerCase())
    );
  }, [selectedAccount, transactions]);

  const filteredAccountTx = useMemo(() => {
    if (txTypeFilter === 'semua') return accountTransactions;
    return accountTransactions.filter((t) => t.type === txTypeFilter);
  }, [accountTransactions, txTypeFilter]);

  const groupedAccountTx = useMemo(() => {
    const groups = new Map<string, TransactionItem[]>();
    filteredAccountTx.forEach((t) => {
      const list = groups.get(t.date) || [];
      list.push(t);
      groups.set(t.date, list);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredAccountTx]);

  const totalMasuk = useMemo(
    () =>
      accountTransactions
        .filter((t) => t.type === 'pemasukan')
        .reduce((sum, t) => sum + t.amount, 0),
    [accountTransactions]
  );

  const totalKeluar = useMemo(
    () =>
      accountTransactions
        .filter((t) => t.type === 'pengeluaran')
        .reduce((sum, t) => sum + t.amount, 0),
    [accountTransactions]
  );

  const openAdd = (defaultKind?: AccountKind) => {
    setEditing(null);
    const fallbackKind: AccountKind =
      financeFilterKind === 'rekening' ||
      financeFilterKind === 'tabungan' ||
      financeFilterKind === 'kewajiban'
        ? financeFilterKind
        : 'rekening';
    setKind(
      defaultKind === 'rekening' ||
        defaultKind === 'tabungan' ||
        defaultKind === 'kewajiban'
        ? defaultKind
        : fallbackKind
    );
    setName('');
    setInstitution('');
    setAccountType('');
    setAccountNumber('');
    setBalance('');
    setNote('');
    setCcLimit('');
    setCcInterestPct('1.75');
    setCcAdminMode('percent');
    setCcAdminValue('0');
    setColor(ACCOUNT_COLORS[0]);
    setBankDropdownOpen(false);
    setAccountTypeDropdownOpen(false);
    setCustomAccountTypeMode(false);
    setModalOpen(true);
  };

  const openEdit = (item: FinanceAccount) => {
    const parsedNote = parseAccountTypeFromNote(item.note);
    const ccMeta = parseCreditCardMetaFromNote(parsedNote.cleanNote);
    const isCard = isCreditCardAccount(item);
    const bankKey = matchBankPreset(item.institution, '')?.key;
    const rule = getCreditCardRule(bankKey);
    const presetTypes = isCard ? CREDIT_CARD_TYPES : getAccountTypesForBank(bankKey);
    const isCustomType = Boolean(
      parsedNote.accountType && !presetTypes.includes(parsedNote.accountType)
    );
    const resolvedAdminMode: CreditCardAdminMode =
      ccMeta.adminMode ?? (rule.adminMode === 'none' ? 'percent' : rule.adminMode);
    const resolvedAdminVal =
      ccMeta.adminValue !== null
        ? String(ccMeta.adminValue)
        : resolvedAdminMode === 'fixed'
          ? String(rule.defaultAdminFixed)
          : String(rule.defaultAdminPct);

    setEditing(item);
    setKind(item.kind);
    setName(item.name);
    setInstitution(item.institution);
    setAccountType(parsedNote.accountType);
    setAccountNumber(item.accountNumber || '');
    setBalance(String(item.balance));
    setNote(isCard ? ccMeta.cleanNote : parsedNote.cleanNote);
    setCcLimit(isCard && ccMeta.creditLimit ? String(ccMeta.creditLimit) : '');
    setCcInterestPct(String(ccMeta.interestPct ?? rule.monthlyInterestPct));
    setCcAdminMode(resolvedAdminMode);
    setCcAdminValue(resolvedAdminVal);
    setColor(item.color);
    setBankDropdownOpen(false);
    setAccountTypeDropdownOpen(false);
    setCustomAccountTypeMode(isCustomType);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const normalizedAccountType =
        kind === 'kewajiban'
          ? accountType.trim()
            ? /kartu kredit|credit card/i.test(accountType)
              ? accountType.trim()
              : `Kartu Kredit ${accountType.trim()}`
            : 'Kartu Kredit'
          : accountType;
      const finalNote =
        kind === 'kewajiban'
          ? composeCreditCardRatesNote({
              accountType: normalizedAccountType,
              creditLimit: Number(ccLimit.replace(/[^\d.]/g, '')) || 0,
              interestPct: Number(ccInterestPct) || 0,
              adminMode: ccAdminMode,
              adminValue: Number(ccAdminValue) || 0,
              cleanNote: note,
            })
          : kind === 'rekening' || kind === 'tabungan'
            ? composeNoteWithAccountType(note, normalizedAccountType)
            : note.trim();
      await saveAccount(
        {
          kind,
          name: name.trim(),
          institution: institution.trim(),
          accountNumber: accountNumber.replace(/[^0-9\s-]/g, '').trim(),
          balance: Math.max(0, Number(balance.replace(/[^\d.]/g, '')) || 0),
          note: finalNote,
          color,
          ...(kind === 'kewajiban' ? { debtKind: 'utang' as const } : {}),
        },
        editing?.id
      );
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSelected = async (item: FinanceAccount) => {
    await deleteAccount(item.id);
    setShowAccountInfo(false);
    setSelectedAccountId(null);
  };

  const handleCopyAccountNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num.replace(/\s+/g, ''));
      setCopied(true);
      showToast('Nomor rekening disalin', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Gagal menyalin nomor rekening', 'error');
    }
  };

  const toggleHideBalances = () => {
    void updatePreferences({ hideBalances: !profile.hideBalances });
  };

  return (
    <div className="space-y-6">
      {selectedAccount && showAccountInfo ? (
        /* Account Info Sub-page (Name, Account Number, Edit & Delete) */
        <div key="account-info" className="space-y-5 ios-page-enter">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowAccountInfo(false)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
            >
              <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
            </button>
          </div>

          {/* Grouped Info Card */}
          <div className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.08] overflow-hidden divide-y divide-white/[0.07]">
            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#8E8E93]">Nama Pemilik Rekening</p>
                <p className="text-base font-semibold text-[#F5F5F7] mt-0.5 break-words">
                  {selectedAccount.name}
                </p>
              </div>
              <BankLogo
                institution={selectedAccount.institution}
                name={selectedAccount.name}
                kind={selectedAccount.kind}
                variant="list"
              />
            </div>

            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#8E8E93]">Nomor Rekening</p>
                {selectedAccount.accountNumber ? (
                  <p className="text-base sm:text-lg font-semibold font-mono-num tracking-wide text-[#F5F5F7] mt-0.5 break-all">
                    {selectedAccount.accountNumber}
                  </p>
                ) : (
                  <p className="text-sm text-[#8E8E93] mt-0.5">
                    Belum diisi — klik Edit untuk menambahkan
                  </p>
                )}
              </div>
              {selectedAccount.accountNumber && (
                <button
                  type="button"
                  onClick={() => void handleCopyAccountNumber(selectedAccount.accountNumber || '')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#F5F5F7] transition-colors shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <IOS27Check className="w-3.5 h-3.5 text-[#34C759]" />
                      <span className="text-[#34C759]">Disalin</span>
                    </>
                  ) : (
                    <>
                      <IOS27Copy className="w-3.5 h-3.5 text-[#0088FF]" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="px-5 py-4">
              <p className="text-xs text-[#8E8E93]">Institusi / Bank</p>
              <p className="text-sm font-medium text-[#F5F5F7] mt-0.5">
                {selectedAccount.institution || ACCOUNT_KIND_LABELS[selectedAccount.kind]}
              </p>
            </div>

            {(() => {
              const infoNote = parseAccountTypeFromNote(selectedAccount.note);
              const isCard = isCreditCardAccount(selectedAccount);
              const ccMeta = parseCreditCardMetaFromNote(infoNote.cleanNote);
              const bankKey = matchBankPreset(selectedAccount.institution, selectedAccount.name)?.key;
              const rule = getCreditCardRule(bankKey);
              const shownNote = isCard ? ccMeta.cleanNote : infoNote.cleanNote;
              return (
                <>
                  {infoNote.accountType && (
                    <div className="px-5 py-4">
                      <p className="text-xs text-[#8E8E93]">
                        {isCard ? 'Jenis Kartu Kredit' : 'Jenis Rekening'}
                      </p>
                      <p className="text-sm font-medium text-[#F5F5F7] mt-0.5">
                        {infoNote.accountType}
                      </p>
                    </div>
                  )}
                  {isCard && ccMeta.creditLimit && ccMeta.creditLimit > 0 && (
                    <div className="px-5 py-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#8E8E93]">Limit Kartu Kredit</p>
                        <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums mt-0.5">
                          {fmt(ccMeta.creditLimit)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#8E8E93]">Sisa Limit</p>
                        <p className="text-sm font-semibold text-[#30D158] tabular-nums mt-0.5">
                          {fmt(Math.max(0, ccMeta.creditLimit - selectedAccount.balance))}
                        </p>
                      </div>
                    </div>
                  )}
                  {isCard && (
                    <div className="px-5 py-4">
                      <p className="text-xs text-[#8E8E93]">Skema Bunga &amp; Admin</p>
                      <p className="text-sm font-medium text-[#F5F5F7] mt-0.5">
                        Bunga {ccMeta.interestPct ?? rule.monthlyInterestPct}%/bln
                        {ccMeta.adminMode === 'fixed' && ccMeta.adminValue
                          ? ` · Admin ${fmt(ccMeta.adminValue)}`
                          : ccMeta.adminMode === 'percent' && ccMeta.adminValue
                            ? ` · Admin ${ccMeta.adminValue}%`
                            : rule.adminMode === 'fixed' && rule.defaultAdminFixed > 0
                              ? ` · Admin ${fmt(rule.defaultAdminFixed)}`
                              : rule.adminMode === 'percent' && rule.defaultAdminPct > 0
                                ? ` · Admin ${rule.defaultAdminPct}%`
                                : ' · Tanpa biaya admin bulanan'}
                      </p>
                    </div>
                  )}
                  {shownNote && (
                    <div className="px-5 py-4">
                      <p className="text-xs text-[#8E8E93]">Catatan</p>
                      <p className="text-sm text-[#A1A1A6] mt-0.5">{shownNote}</p>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Edit & Delete Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => openEdit(selectedAccount)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.1] text-sm font-semibold text-[#F5F5F7] transition-colors cursor-pointer"
            >
              <IOS27Pencil className="w-4 h-4 text-[#0088FF]" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDeleteSelected(selectedAccount)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#FF453A]/14 hover:bg-[#FF453A]/22 border border-[#FF453A]/25 text-sm font-semibold text-[#FF453A] transition-colors cursor-pointer"
            >
              <IOS27Trash className="w-4 h-4" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      ) : selectedAccount ? (
        /* Account Card Detail + Per-Account Transaction History */
        <div key={`account-detail-${selectedAccount.id}`} className="space-y-5 ios-page-enter">
          {/* Detail Top Navigation */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedAccountId(null);
                setShowAccountInfo(false);
                setTxTypeFilter('semua');
              }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
            >
              <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
            </button>
          </div>

          {/* Bank / Wallet Card */}
          {(() => {
            const parsedCardNote = parseAccountTypeFromNote(selectedAccount.note);
            const bankPresetForCard = matchBankPreset(
              selectedAccount.institution,
              selectedAccount.name
            );
            const cardDesign = resolveBankCardDesign({
              bankKey: bankPresetForCard?.key,
              institution: selectedAccount.institution,
              name: selectedAccount.name,
              accountType: parsedCardNote.accountType,
              rawNote: selectedAccount.note,
              fallbackColor: selectedAccount.color,
            });
            const isCard = isCreditCardAccount(selectedAccount);
            const ccMeta = isCard ? parseCreditCardMetaFromNote(parsedCardNote.cleanNote) : null;
            const creditLimit = ccMeta?.creditLimit ?? null;
            const availLimit =
              creditLimit && creditLimit > 0
                ? Math.max(0, creditLimit - selectedAccount.balance)
                : null;
            const displayCardNote = isCard
              ? ccMeta?.cleanNote || parsedCardNote.accountType || 'Tanpa catatan tambahan'
              : parsedCardNote.cleanNote || parsedCardNote.accountType || 'Tanpa catatan tambahan';
            return (
          <div
            className="relative overflow-hidden rounded-[22px] border border-white/20 p-5 sm:p-6 min-h-[184px] sm:min-h-[204px] flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
            style={{ background: cardDesign.background }}
          >
            {/* Bank & product-specific card background artwork */}
            <BankCardArtwork design={cardDesign} />
            {/* Soft specular sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-white/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/56 via-black/26 to-black/12"
            />

            {/* Top row: institution & bank logo badge */}
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85 truncate">
                  {selectedAccount.institution || ACCOUNT_KIND_LABELS[selectedAccount.kind]}
                  {parsedCardNote.accountType ? ` · ${parsedCardNote.accountType}` : ''}
                </p>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white truncate mt-0.5">
                  {selectedAccount.name}
                </h2>
              </div>

              <BankLogo
                institution={selectedAccount.institution}
                name={selectedAccount.name}
                kind={selectedAccount.kind}
                variant="card"
              />
            </div>

            {/* Balance */}
            <div className="relative flex items-end justify-between gap-4 pt-6">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/75">
                  {selectedAccount.kind === 'kewajiban'
                    ? isCard
                      ? 'Tagihan Saat Ini'
                      : 'Sisa Kewajiban'
                    : 'Saldo Rekening'}
                </p>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <p className="text-xl sm:text-[28px] font-semibold tracking-tight text-white tabular-nums leading-none">
                    {fmt(selectedAccount.balance)}
                  </p>
                  <button
                    type="button"
                    onClick={toggleHideBalances}
                    aria-label={profile.hideBalances ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                    className="p-1 text-white/85 hover:text-white flex items-center justify-center transition-opacity hover:opacity-80 cursor-pointer shrink-0"
                  >
                    {profile.hideBalances ? <IOS27EyeOff className="w-4 h-4" /> : <IOS27Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isCard && creditLimit && creditLimit > 0 && (
                <div className="text-right shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                  <p className="text-[10px] font-medium text-white/75">Sisa Limit</p>
                  <p className="text-sm sm:text-base font-semibold text-white tabular-nums leading-tight mt-0.5">
                    {fmt(availLimit ?? 0)}
                  </p>
                  <p className="text-[10px] text-white/65 tabular-nums">
                    dari {fmt(creditLimit)}
                  </p>
                </div>
              )}
            </div>

            {/* Bottom row: note & Lihat Rekening action */}
            <div className="relative flex items-center justify-between gap-3 pt-5 mt-4 border-t border-white/15">
              <p className="text-xs text-white/80 truncate">
                {displayCardNote}
              </p>
              <button
                type="button"
                onClick={() => setShowAccountInfo(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 -mr-1.5 rounded-lg bg-white/12 hover:bg-white/22 text-[11px] font-semibold tracking-wide text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span>Lihat Rekening</span>
                <IOS27ChevronRight className="w-3.5 h-3.5 text-[#64D2FF]" />
              </button>
            </div>
          </div>
            );
          })()}

          {isCreditCardAccount(selectedAccount) && (
            <CreditCardInterestCard
              account={selectedAccount}
              bankKey={matchBankPreset(selectedAccount.institution, selectedAccount.name)?.key}
              currency={profile.currency}
              hideBalances={profile.hideBalances}
            />
          )}

          {/* Compact Masuk / Keluar Summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="apple-card rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-[22.5%] bg-[#34C759]/18 text-[#34C759] flex items-center justify-center shrink-0"
                >
                  <IOS27ArrowDownLeft className="w-3.5 h-3.5" />
                </span>
                <p className="text-[11px] sm:text-xs text-[#A1A1A6] whitespace-nowrap">Uang Masuk</p>
              </div>
              <p className="text-[clamp(12px,3.6vw,16px)] sm:text-lg font-semibold text-[#30D158] tabular-nums whitespace-nowrap">
                {fmt(totalMasuk)}
              </p>
            </div>
            <div className="apple-card rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-[22.5%] bg-[#FF453A]/18 text-[#FF453A] flex items-center justify-center shrink-0"
                >
                  <IOS27ArrowUpRight className="w-3.5 h-3.5" />
                </span>
                <p className="text-[11px] sm:text-xs text-[#A1A1A6] whitespace-nowrap">Uang Keluar</p>
              </div>
              <p className="text-[clamp(12px,3.6vw,16px)] sm:text-lg font-semibold text-[#F5F5F7] tabular-nums whitespace-nowrap">
                {fmt(totalKeluar)}
              </p>
            </div>
          </div>

          {/* Transaction History for This Account */}
          <div className="space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-[#F5F5F7]">
                  Histori Transaksi
                </h3>
                <p className="text-xs text-[#8E8E93] mt-0.5">
                  Transaksi masuk dan keluar pada {selectedAccount.name}
                </p>
              </div>

              <div className="flex items-center p-1 rounded-xl bg-[#1C1C1E] border border-white/[0.08] self-start sm:self-auto">
                {(
                  [
                    { key: 'semua', label: 'Semua' },
                    { key: 'pemasukan', label: 'Masuk' },
                    { key: 'pengeluaran', label: 'Keluar' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setTxTypeFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      txTypeFilter === f.key
                        ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                        : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {groupedAccountTx.length === 0 ? (
              <div className="apple-card rounded-[24px] px-6 py-10 text-center">
                <p className="text-sm text-[#A1A1A6] mb-3.5">
                  Belum ada transaksi{' '}
                  {txTypeFilter === 'pemasukan'
                    ? 'masuk'
                    : txTypeFilter === 'pengeluaran'
                      ? 'keluar'
                      : ''}{' '}
                  pada rekening ini.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('tambah')}
                  className="px-4 py-2 rounded-xl accent-bg text-white text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Catat Transaksi
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {groupedAccountTx.map(([dateKey, items]) => (
                  <section
                    key={dateKey}
                    className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.06] overflow-hidden"
                  >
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
                        const rawAmount = fmt(tx.amount);
                        const displayAmount = profile.hideBalances
                          ? fmt(tx.amount)
                          : isIn
                            ? rawAmount
                            : `-${rawAmount}`;
                        const isLast = idx === items.length - 1;

                        return (
                          <div
                            key={tx.id}
                            className="flex items-center gap-3.5 px-5 py-3.5 relative"
                          >
                            <OneUICategoryBadge
                              iconName={meta?.icon || 'Tag'}
                              color={iconColor}
                              sizeClass="w-10 h-10"
                              iconClass="w-4 h-4"
                            />

                            <div className="min-w-0 flex-1 pr-2">
                              <p className="text-[14px] font-medium text-[#F5F5F7] leading-snug truncate">
                                {tx.title}
                              </p>
                              <p className="text-[12.5px] text-[#A1A1A6] truncate mt-0.5">
                                {tx.categoryName}
                                {tx.memberName ? ` · ${tx.memberName}` : ''}
                              </p>
                            </div>

                            <span
                              className={`text-[14px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                                isIn ? 'text-[#30D158]' : 'text-[#F5F5F7]'
                              }`}
                            >
                              {displayAmount}
                            </span>

                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="absolute bottom-0 left-[78px] right-5 h-px bg-white/[0.07]"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Segmented Filter Tabs + Tambah Item */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#1C1C1E] border border-white/[0.08]">
            <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto no-scrollbar">
              {KIND_TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setFinanceFilterKind(t.key)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    financeFilterKind === t.key
                      ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                      : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openAdd()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl accent-bg text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <IOS27Plus className="w-4 h-4 shrink-0" />
              <span>Tambah</span>
            </button>
          </div>

          {/* Account List (no nominal displayed, click to view card & history) */}
          {filtered.length === 0 ? (
            <div className="apple-card rounded-[24px] px-6 py-12 text-center">
              <p className="text-sm text-[#A1A1A6] mb-4">Belum ada item pada kategori ini.</p>
              <button
                type="button"
                onClick={() => openAdd()}
                className="px-4 py-2 rounded-xl accent-bg text-white text-sm font-medium cursor-pointer"
              >
                Tambah Sekarang
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((item) => {
                const hasPresetLogo = Boolean(matchBankPreset(item.institution, item.name));
                const Icon = KIND_ICON[item.kind];
                const isCard = isCreditCardAccount(item);
                const parsedItemNote = parseAccountTypeFromNote(item.note);
                const ccItemMeta = isCard ? parseCreditCardMetaFromNote(parsedItemNote.cleanNote) : null;
                const cleanListNote = ccItemMeta ? ccItemMeta.cleanNote : parsedItemNote.cleanNote;
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedAccountId(item.id);
                      setTxTypeFilter('semua');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedAccountId(item.id);
                        setTxTypeFilter('semua');
                      }
                    }}
                    className="apple-card rounded-2xl p-5 flex items-center justify-between gap-3 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      {hasPresetLogo ? (
                        <BankLogo
                          institution={item.institution}
                          name={item.name}
                          kind={item.kind}
                          variant="list"
                        />
                      ) : (
                        <span
                          className="relative overflow-hidden w-11 h-11 flex items-center justify-center shrink-0 text-white"
                          style={{
                            borderRadius: '22.5%',
                            background: `linear-gradient(180deg, ${item.color} 0%, ${item.color}DD 100%)`,
                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
                          }}
                        >
                          <Icon className="relative z-10 w-5 h-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-[#F5F5F7] truncate">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                          {isCard ? 'Kartu Kredit' : ACCOUNT_KIND_LABELS[item.kind]}
                          {item.institution ? ` · ${item.institution}` : ''}
                          {parsedItemNote.accountType ? ` · ${parsedItemNote.accountType}` : ''}
                        </p>
                        {cleanListNote && (
                          <p className="text-xs text-[#A1A1A6] truncate mt-1">
                            {cleanListNote}
                          </p>
                        )}
                      </div>
                    </div>

                    <IOS27ChevronRight className="w-5 h-5 text-[#8E8E93] shrink-0" />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Item Keuangan' : 'Tambah Item Keuangan'}
        subtitle="Pilih jenis rekening, tabungan, atau kartu kredit."
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1A6] mb-2">Jenis</label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { key: 'rekening', label: ACCOUNT_KIND_LABELS.rekening },
                { key: 'tabungan', label: ACCOUNT_KIND_LABELS.tabungan },
                { key: 'kewajiban', label: 'Kartu Kredit' },
              ] as { key: AccountKind; label: string }[]).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setKind(opt.key);
                    setBankDropdownOpen(false);
                    setAccountTypeDropdownOpen(false);
                    setCustomAccountTypeMode(false);
                    setAccountType('');
                    if (opt.key === 'kewajiban' && institution.toLowerCase() === 'tunai') {
                      setInstitution('');
                    }
                  }}
                  className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    kind === opt.key
                      ? 'accent-soft-bg accent-text accent-border'
                      : 'bg-[#2C2C2E] border-transparent text-[#A1A1A6] hover:text-[#F5F5F7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="acc-name" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                {kind === 'kewajiban'
                  ? 'Nama Pemilik Kartu'
                  : kind === 'rekening' || kind === 'tabungan'
                    ? 'Nama Pemilik Rekening'
                    : 'Nama'}
              </label>
              <input
                id="acc-name"
                type="text"
                required
                maxLength={FIELD_LIMITS.accountName}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  kind === 'rekening' || kind === 'tabungan' || kind === 'kewajiban'
                    ? 'Contoh: Budi Santoso'
                    : 'Contoh: Kartu Kredit / Cicilan Motor'
                }
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="acc-inst" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                {kind === 'kewajiban'
                  ? 'Bank Penerbit'
                  : kind === 'rekening' || kind === 'tabungan'
                    ? 'Bank / E-Wallet / Tunai'
                    : 'Institusi / Lokasi'}
              </label>

              {kind === 'rekening' || kind === 'tabungan' || kind === 'kewajiban' ? (
                <div>
                  <button
                    id="acc-inst"
                    type="button"
                    aria-expanded={bankDropdownOpen}
                    aria-haspopup="listbox"
                    onClick={() => setBankDropdownOpen((o) => !o)}
                    className="apple-input w-full rounded-xl px-3 py-2 text-sm flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    {institution ? (
                      <span className="flex items-center gap-2.5 min-w-0">
                        <BankLogo
                          institution={institution}
                          name={institution}
                          kind={kind}
                          variant="menu"
                        />
                        <span className="truncate text-[#F5F5F7] font-medium">
                          {matchBankPreset(institution, '')?.label || institution}
                        </span>
                      </span>
                    ) : (
                      <span className="text-[#8E8E93] truncate">
                        {kind === 'kewajiban' ? 'Pilih bank penerbit' : 'Pilih bank / tunai'}
                      </span>
                    )}
                    <IOS27ChevronDown
                      className={`w-4 h-4 text-[#8E8E93] shrink-0 transition-transform duration-150 ${
                        bankDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {bankDropdownOpen && (
                    <div
                      role="listbox"
                      aria-label={kind === 'kewajiban' ? 'Pilih bank penerbit' : 'Pilih bank, e-wallet, atau tunai'}
                      className="mt-2 rounded-2xl bg-[#242426] border border-white/[0.12] shadow-xl shadow-black/50 max-h-[216px] overflow-y-auto divide-y divide-white/[0.06]"
                    >
                      {(kind === 'kewajiban'
                        ? CREDIT_CARD_ISSUER_PRESETS
                        : BANK_DROPDOWN_PRESETS
                      ).map((bank) => {
                        const selectedKey = matchBankPreset(institution, '')?.key;
                        const isSelected = selectedKey === bank.key;
                        return (
                          <button
                            key={bank.key}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              const nextTypes =
                                kind === 'kewajiban'
                                  ? CREDIT_CARD_TYPES
                                  : getAccountTypesForBank(bank.key);
                              setInstitution(bank.institution);
                              setColor(bank.defaultColor);
                              if (kind === 'kewajiban') {
                                const rule = getCreditCardRule(bank.key);
                                setCcInterestPct(String(rule.monthlyInterestPct));
                                if (rule.adminMode === 'fixed') {
                                  setCcAdminMode('fixed');
                                  setCcAdminValue(String(rule.defaultAdminFixed));
                                } else {
                                  setCcAdminMode('percent');
                                  setCcAdminValue(String(rule.defaultAdminPct));
                                }
                              }
                              if (accountType && !nextTypes.includes(accountType)) {
                                setAccountType('');
                              }
                              setCustomAccountTypeMode(false);
                              setAccountTypeDropdownOpen(false);
                              setBankDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-black/[0.06] dark:bg-white/[0.1] text-[#1C1C1E] dark:text-white'
                                : 'text-[#F5F5F7] hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <BankLogo
                                institution={bank.institution}
                                name={bank.label}
                                kind={kind}
                                variant="menu"
                              />
                              <span className="text-sm font-medium truncate">{bank.label}</span>
                            </span>
                            {isSelected && <IOS27Check className="w-4 h-4 accent-text shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <input
                  id="acc-inst"
                  type="text"
                  maxLength={FIELD_LIMITS.institution}
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Contoh: Bank / Lembaga Pembiayaan"
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              )}
            </div>
          </div>

          {(kind === 'rekening' || kind === 'tabungan' || kind === 'kewajiban') && (() => {
            const isCard = kind === 'kewajiban';
            const selectedBank = matchBankPreset(institution, '');
            const typeOptions = isCard ? CREDIT_CARD_TYPES : getAccountTypesForBank(selectedBank?.key);
            return (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="acc-type" className="block text-xs font-medium text-[#A1A1A6]">
                    {isCard ? 'Jenis Kartu Kredit' : 'Jenis Rekening'}
                  </label>
                  {selectedBank && (
                    <span className="text-[11px] text-[#8E8E93] truncate">
                      {isCard ? selectedBank.label : `Produk ${selectedBank.label}`}
                    </span>
                  )}
                </div>

                {customAccountTypeMode ? (
                  <div className="flex items-center gap-2">
                    <input
                      id="acc-type"
                      type="text"
                      maxLength={50}
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                      placeholder={isCard ? 'Contoh: Kartu Kredit Platinum' : 'Tulis jenis rekening...'}
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCustomAccountTypeMode(false);
                        setAccountType('');
                      }}
                      className="px-3 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#F5F5F7] whitespace-nowrap cursor-pointer"
                    >
                      Pilih
                    </button>
                  </div>
                ) : (
                  <div>
                    <button
                      id="acc-type"
                      type="button"
                      aria-expanded={accountTypeDropdownOpen}
                      aria-haspopup="listbox"
                      onClick={() => setAccountTypeDropdownOpen((o) => !o)}
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <span
                        className={`truncate ${
                          accountType ? 'text-[#F5F5F7] font-medium' : 'text-[#8E8E93]'
                        }`}
                      >
                        {accountType ||
                          (isCard
                            ? 'Pilih jenis kartu kredit'
                            : selectedBank
                              ? `Pilih jenis rekening ${selectedBank.label}`
                              : 'Pilih jenis rekening')}
                      </span>
                      <IOS27ChevronDown
                        className={`w-4 h-4 text-[#8E8E93] shrink-0 transition-transform duration-150 ${
                          accountTypeDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {accountTypeDropdownOpen && (
                      <div
                        role="listbox"
                        aria-label={isCard ? 'Pilih jenis kartu kredit' : 'Pilih jenis rekening'}
                        className="mt-2 rounded-2xl bg-[#242426] border border-white/[0.12] shadow-xl shadow-black/50 max-h-[200px] overflow-y-auto divide-y divide-white/[0.06] ios-animate-in"
                      >
                        {typeOptions.map((option) => {
                          const isSelected = accountType === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setAccountType(option);
                                setAccountTypeDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-black/[0.06] dark:bg-white/[0.1] text-[#1C1C1E] dark:text-white'
                                  : 'text-[#F5F5F7] hover:bg-white/[0.06]'
                              }`}
                            >
                              <span className="text-sm font-medium truncate">{option}</span>
                              {isSelected && <IOS27Check className="w-4 h-4 accent-text shrink-0" />}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => {
                            setAccountType('');
                            setCustomAccountTypeMode(true);
                            setAccountTypeDropdownOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[#A1A1A6] hover:bg-white/[0.06] hover:text-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <span className="text-sm font-medium">Lainnya (tulis sendiri)</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {kind === 'kewajiban' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cc-limit" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    Limit Kartu (IDR)
                  </label>
                  <CurrencyInput
                    id="cc-limit"
                    min={0}
                    value={ccLimit}
                    onValueChange={setCcLimit}
                    placeholder="Contoh: Rp 10.000.000"
                    className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="acc-bal" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    Tagihan Saat Ini (IDR)
                  </label>
                  <CurrencyInput
                    id="acc-bal"
                    min={0}
                    required
                    value={balance}
                    onValueChange={setBalance}
                    placeholder="Rp. 0"
                    className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="acc-num" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  4 Digit Terakhir / No. Kartu (opsional)
                </label>
                <input
                  id="acc-num"
                  type="text"
                  inputMode="numeric"
                  maxLength={FIELD_LIMITS.accountNumber}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/[^0-9\s-]/g, ''))}
                  placeholder="Contoh: 4321"
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
                />
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="acc-num" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  Nomor Rekening (opsional)
                </label>
                <input
                  id="acc-num"
                  type="text"
                  inputMode="numeric"
                  maxLength={FIELD_LIMITS.accountNumber}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/[^0-9\s-]/g, ''))}
                  placeholder="Contoh: 1234 5678 9012"
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
                />
              </div>
              <div>
                <label htmlFor="acc-bal" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  Saldo / Nilai Saat Ini (IDR)
                </label>
                <CurrencyInput
                  id="acc-bal"
                  min={0}
                  required
                  value={balance}
                  onValueChange={setBalance}
                  placeholder="Rp. 0"
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            </div>
          )}

          {kind === 'kewajiban' && (() => {
            const selectedBankKey = matchBankPreset(institution, '')?.key;
            const rule = getCreditCardRule(selectedBankKey);
            const previewCalc = computeCreditCardBilling({
              principal: Number(balance.replace(/[^\d.]/g, '')) || 0,
              interestPct: Number(ccInterestPct) || 0,
              adminMode: ccAdminMode,
              adminValue: Number(ccAdminValue) || 0,
              paidFull: false,
              minPaymentPct: rule.minPaymentPct,
              lateFeePct: rule.lateFeePct,
              lateFeeCap: rule.lateFeeCap,
            });
            return (
              <div className="rounded-2xl bg-[#242426] p-3.5 space-y-3 border border-white/[0.06]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#F5F5F7]">
                      Sistem Bunga &amp; Admin ({rule.issuerLabel})
                    </p>
                    <p className="text-[11px] text-[#8E8E93] leading-relaxed mt-0.5">
                      {rule.ruleSummary}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cc-int" className="block text-[11px] font-medium text-[#A1A1A6] mb-1">
                      Bunga / Bulan (%)
                    </label>
                    <input
                      id="cc-int"
                      type="number"
                      min={0}
                      max={100}
                      step="0.01"
                      value={ccInterestPct}
                      onChange={(e) => setCcInterestPct(e.target.value)}
                      className="apple-input w-full h-[38px] rounded-xl px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <label htmlFor="cc-adm" className="text-[11px] font-medium text-[#A1A1A6]">
                        Biaya Admin
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCcAdminMode((prev) => (prev === 'percent' ? 'fixed' : 'percent'));
                          setCcAdminValue('0');
                        }}
                        className="text-[10px] font-semibold text-[#0088FF] hover:opacity-80 cursor-pointer"
                      >
                        {ccAdminMode === 'percent' ? 'Ubah ke Rp' : 'Ubah ke %'}
                      </button>
                    </div>
                    {ccAdminMode === 'fixed' ? (
                      <CurrencyInput
                        id="cc-adm"
                        min={0}
                        value={ccAdminValue}
                        onValueChange={setCcAdminValue}
                        placeholder="Rp. 0"
                        className="apple-input w-full h-[38px] rounded-xl px-3 text-sm tabular-nums"
                      />
                    ) : (
                      <input
                        id="cc-adm"
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        value={ccAdminValue}
                        onChange={(e) => setCcAdminValue(e.target.value)}
                        placeholder="0"
                        className="apple-input w-full h-[38px] rounded-xl px-3 text-sm tabular-nums"
                      />
                    )}
                  </div>
                </div>

                {previewCalc.principal > 0 && (
                  <div className="rounded-xl bg-black/25 px-3 py-2 space-y-1 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E8E93]">Bunga ({previewCalc.interestPct}%)</span>
                      <span className="tabular-nums text-[#F5F5F7]">{fmt(previewCalc.interestAmount)}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E8E93]">
                        Admin ({ccAdminMode === 'fixed' ? 'tetap' : `${previewCalc.adminValue}%`})
                      </span>
                      <span className="tabular-nums text-[#F5F5F7]">{fmt(previewCalc.adminAmount)}</span>
                    </div>
                    <div className="flex justify-between gap-2 pt-1 border-t border-white/[0.08]">
                      <span className="font-semibold text-[#F5F5F7]">Est. Total Jika Tidak Lunas</span>
                      <span className="font-semibold tabular-nums text-[#FF453A]">{fmt(previewCalc.totalBill)}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          <div>
            <label htmlFor="acc-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Catatan
            </label>
            <input
              id="acc-note"
              type="text"
              maxLength={FIELD_LIMITS.note}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan singkat (opsional)"
              className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambahkan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
