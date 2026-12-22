import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Building2,
  Calendar,
  ChevronRight,
  CreditCard,
  History,
  Pencil,
  Plus,
  PlusCircle,
  SlidersHorizontal,
  Trash2,
  UserRound,
} from 'lucide-react';
import { AppleOSAppIcon } from '../ui/AppleOSIcon';
import { useFinance } from '../../context/FinanceContext';
import {
  exportTransactionsCSV,
  formatCurrency,
  formatDateID,
  sanitizeIdSegment,
  todayISO,
} from '../../lib/format';
import {
  ACCOUNT_COLORS,
  FIELD_LIMITS,
  type DebtInstallmentEntry,
  type FinanceAccount,
  type LiabilityDebtKind,
} from '../../types/finance';
import { Modal } from '../ui/Modal';

type ProfileAccountSubView = 'aset_fisik' | 'kewajiban';
type LiabilityActionTab = 'bayar' | 'tambah' | 'sesuaikan' | null;

function getLiabilityMetrics(item: FinanceAccount) {
  const debtKind: LiabilityDebtKind = item.debtKind === 'piutang' ? 'piutang' : 'utang';
  const paid = Math.max(0, Number(item.paidAmount) || 0);
  const principal =
    typeof item.principalAmount === 'number' && Number.isFinite(item.principalAmount)
      ? Math.max(0, item.principalAmount)
      : Math.max(0, Number(item.balance) || 0) + paid;
  const remaining = Math.max(0, principal - paid);
  const pct = principal > 0 ? Math.min(100, Math.round((paid / principal) * 100)) : 0;
  return { debtKind, principal, paid, remaining, pct };
}

export function ProfileView() {
  const {
    user,
    isGuestMode,
    profile,
    accounts,
    transactions,
    debts,
    netWorth,
    totalAsetFisik,
    totalKewajibanAkun,
    signInGoogle,
    signOutUser,
    updatePreferences,
    seedDemoData,
    saveAccount,
    deleteAccount,
    openQuickMenu,
    showToast,
  } = useFinance();

  const [infoOpen, setInfoOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [activeSubView, setActiveSubView] = useState<ProfileAccountSubView | null>(null);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FinanceAccount | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemInstitution, setItemInstitution] = useState('');
  const [itemBalance, setItemBalance] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [itemColor, setItemColor] = useState(ACCOUNT_COLORS[3]);
  const [itemDebtKind, setItemDebtKind] = useState<LiabilityDebtKind>('utang');
  const [itemDueDate, setItemDueDate] = useState('');
  const [savingItem, setSavingItem] = useState(false);

  // Kewajiban detail popup state
  const [selectedLiabilityId, setSelectedLiabilityId] = useState<string | null>(null);
  const [liabilityAction, setLiabilityAction] = useState<LiabilityActionTab>(null);
  const [actionAmount, setActionAmount] = useState('');
  const [actionDate, setActionDate] = useState(todayISO());
  const [actionNote, setActionNote] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const [confirmDeleteLiability, setConfirmDeleteLiability] = useState(false);

  // Adjust Kewajiban state
  const [adjDebtKind, setAdjDebtKind] = useState<LiabilityDebtKind>('utang');
  const [adjName, setAdjName] = useState('');
  const [adjInstitution, setAdjInstitution] = useState('');
  const [adjPrincipal, setAdjPrincipal] = useState('');
  const [adjPaid, setAdjPaid] = useState('');
  const [adjDueDate, setAdjDueDate] = useState('');
  const [adjNote, setAdjNote] = useState('');

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [monthlyTarget, setMonthlyTarget] = useState(String(profile.monthlyTarget));
  const [photoURL, setPhotoURL] = useState(profile.photoURL || user?.photoURL || '');
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber || '');
  const [email, setEmail] = useState(profile.email || user?.email || '');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setMonthlyTarget(String(profile.monthlyTarget));
    setPhotoURL(profile.photoURL || user?.photoURL || '');
    setPhoneNumber(profile.phoneNumber || '');
    setEmail(profile.email || user?.email || '');
  }, [profile.displayName, profile.monthlyTarget, profile.photoURL, profile.phoneNumber, profile.email, user]);

  const physicalAssets = useMemo(
    () => accounts.filter((a) => a.kind === 'aset_fisik'),
    [accounts]
  );

  const liabilityAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'kewajiban'),
    [accounts]
  );

  const totalPiutangLiability = useMemo(
    () =>
      liabilityAccounts
        .filter((a) => a.debtKind === 'piutang')
        .reduce((sum, a) => sum + getLiabilityMetrics(a).remaining, 0),
    [liabilityAccounts]
  );

  const selectedLiability = useMemo(
    () =>
      selectedLiabilityId
        ? liabilityAccounts.find((a) => a.id === selectedLiabilityId) ?? null
        : null,
    [liabilityAccounts, selectedLiabilityId]
  );

  const openAddSubItem = (kind: ProfileAccountSubView) => {
    setEditingItem(null);
    setItemName('');
    setItemInstitution('');
    setItemBalance('');
    setItemNote('');
    setItemDebtKind('utang');
    setItemDueDate('');
    setItemColor(kind === 'kewajiban' ? ACCOUNT_COLORS[4] : ACCOUNT_COLORS[3]);
    setItemModalOpen(true);
  };

  const openEditSubItem = (item: FinanceAccount) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemInstitution(item.institution);
    setItemBalance(String(item.balance));
    setItemNote(item.note);
    setItemDebtKind(item.debtKind === 'piutang' ? 'piutang' : 'utang');
    setItemDueDate(item.dueDate || '');
    setItemColor(item.color);
    setItemModalOpen(true);
  };

  const openLiabilityDetail = (item: FinanceAccount) => {
    setSelectedLiabilityId(item.id);
    setLiabilityAction(null);
    setActionAmount('');
    setActionDate(todayISO());
    setActionNote('');
    setConfirmDeleteLiability(false);
  };

  const closeLiabilityDetail = () => {
    setSelectedLiabilityId(null);
    setLiabilityAction(null);
    setConfirmDeleteLiability(false);
  };

  const toggleLiabilityAction = (tab: Exclude<LiabilityActionTab, null>) => {
    if (!selectedLiability) return;
    if (liabilityAction === tab) {
      setLiabilityAction(null);
      setConfirmDeleteLiability(false);
      return;
    }
    const metrics = getLiabilityMetrics(selectedLiability);
    setLiabilityAction(tab);
    setActionDate(todayISO());
    setActionNote('');
    setConfirmDeleteLiability(false);

    if (tab === 'bayar') {
      setActionAmount('');
    } else if (tab === 'tambah') {
      setActionAmount('');
    } else if (tab === 'sesuaikan') {
      setAdjDebtKind(metrics.debtKind);
      setAdjName(selectedLiability.name);
      setAdjInstitution(selectedLiability.institution);
      setAdjPrincipal(String(metrics.principal));
      setAdjPaid(String(metrics.paid));
      setAdjDueDate(selectedLiability.dueDate || '');
      setAdjNote(selectedLiability.note || '');
    }
  };

  const handleSaveSubItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubView || !itemName.trim()) return;
    setSavingItem(true);
    try {
      const amount = Math.max(0, Number(itemBalance.replace(/[^\d.]/g, '')) || 0);
      if (activeSubView === 'kewajiban') {
        await saveAccount(
          {
            kind: 'kewajiban',
            name: itemName.trim(),
            institution: itemInstitution.trim(),
            accountNumber: '',
            balance: amount,
            note: itemNote.trim(),
            color: itemColor,
            debtKind: itemDebtKind,
            principalAmount: amount,
            paidAmount: 0,
            dueDate: itemDueDate,
            installmentHistory: [],
          },
          editingItem?.id
        );
      } else {
        await saveAccount(
          {
            kind: activeSubView,
            name: itemName.trim(),
            institution: itemInstitution.trim(),
            accountNumber: '',
            balance: amount,
            note: itemNote.trim(),
            color: itemColor,
          },
          editingItem?.id
        );
      }
      setItemModalOpen(false);
    } finally {
      setSavingItem(false);
    }
  };

  const handlePayLiability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLiability) return;
    const payVal = Math.max(0, Number(actionAmount.replace(/[^\d.]/g, '')) || 0);
    if (payVal <= 0) {
      showToast('Masukkan nominal pembayaran yang valid', 'error');
      return;
    }
    const metrics = getLiabilityMetrics(selectedLiability);
    const nextPaid = metrics.paid + payVal;
    const nextRemaining = Math.max(0, metrics.principal - nextPaid);
    const entry: DebtInstallmentEntry = {
      id: sanitizeIdSegment('cicil'),
      action: 'bayar',
      amount: payVal,
      date: actionDate || todayISO(),
      note: actionNote.trim() || (metrics.debtKind === 'piutang' ? 'Penerimaan cicilan' : 'Pembayaran cicilan'),
      balanceAfter: nextRemaining,
    };
    const nextHistory = [entry, ...(selectedLiability.installmentHistory || [])].slice(0, 30);

    setSavingAction(true);
    try {
      await saveAccount(
        {
          kind: 'kewajiban',
          name: selectedLiability.name,
          institution: selectedLiability.institution,
          accountNumber: selectedLiability.accountNumber || '',
          balance: nextRemaining,
          note: selectedLiability.note,
          color: selectedLiability.color,
          debtKind: metrics.debtKind,
          principalAmount: metrics.principal,
          paidAmount: nextPaid,
          dueDate: selectedLiability.dueDate || '',
          installmentHistory: nextHistory,
        },
        selectedLiability.id
      );
      setLiabilityAction(null);
      setActionAmount('');
      setActionNote('');
    } finally {
      setSavingAction(false);
    }
  };

  const handleAddLiabilityAmount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLiability) return;
    const addVal = Math.max(0, Number(actionAmount.replace(/[^\d.]/g, '')) || 0);
    if (addVal <= 0) {
      showToast('Masukkan nominal tambahan yang valid', 'error');
      return;
    }
    const metrics = getLiabilityMetrics(selectedLiability);
    const nextPrincipal = metrics.principal + addVal;
    const nextRemaining = Math.max(0, nextPrincipal - metrics.paid);
    const entry: DebtInstallmentEntry = {
      id: sanitizeIdSegment('cicil'),
      action: 'tambah',
      amount: addVal,
      date: actionDate || todayISO(),
      note:
        actionNote.trim() ||
        (metrics.debtKind === 'piutang' ? 'Tambahan piutang' : 'Tambahan utang'),
      balanceAfter: nextRemaining,
    };
    const nextHistory = [entry, ...(selectedLiability.installmentHistory || [])].slice(0, 30);

    setSavingAction(true);
    try {
      await saveAccount(
        {
          kind: 'kewajiban',
          name: selectedLiability.name,
          institution: selectedLiability.institution,
          accountNumber: selectedLiability.accountNumber || '',
          balance: nextRemaining,
          note: selectedLiability.note,
          color: selectedLiability.color,
          debtKind: metrics.debtKind,
          principalAmount: nextPrincipal,
          paidAmount: metrics.paid,
          dueDate: selectedLiability.dueDate || '',
          installmentHistory: nextHistory,
        },
        selectedLiability.id
      );
      setLiabilityAction(null);
      setActionAmount('');
      setActionNote('');
    } finally {
      setSavingAction(false);
    }
  };

  const handleAdjustLiability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLiability || !adjName.trim()) return;
    const nextPrincipal = Math.max(0, Number(adjPrincipal.replace(/[^\d.]/g, '')) || 0);
    const nextPaid = Math.max(0, Number(adjPaid.replace(/[^\d.]/g, '')) || 0);
    const nextRemaining = Math.max(0, nextPrincipal - nextPaid);
    const entry: DebtInstallmentEntry = {
      id: sanitizeIdSegment('cicil'),
      action: 'sesuaikan',
      amount: nextRemaining,
      date: todayISO(),
      note: actionNote.trim() || 'Penyesuaian utang/piutang',
      balanceAfter: nextRemaining,
    };
    const nextHistory = [entry, ...(selectedLiability.installmentHistory || [])].slice(0, 30);

    setSavingAction(true);
    try {
      await saveAccount(
        {
          kind: 'kewajiban',
          name: adjName.trim(),
          institution: adjInstitution.trim(),
          accountNumber: selectedLiability.accountNumber || '',
          balance: nextRemaining,
          note: adjNote.trim(),
          color: selectedLiability.color,
          debtKind: adjDebtKind,
          principalAmount: nextPrincipal,
          paidAmount: nextPaid,
          dueDate: adjDueDate,
          installmentHistory: nextHistory,
        },
        selectedLiability.id
      );
      setLiabilityAction(null);
      setActionNote('');
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteLiabilityFromDetail = async () => {
    if (!selectedLiability) return;
    setSavingAction(true);
    try {
      await deleteAccount(selectedLiability.id);
      closeLiabilityDetail();
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePreferences({
        displayName: displayName.trim() || 'Pengguna Arta',
        monthlyTarget: Math.max(0, Number(monthlyTarget) || 0),
        photoURL: photoURL.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim(),
      });
      setInfoOpen(false);
      showToast('Informasi pribadi diperbarui', 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDemoData();
    } finally {
      setSeeding(false);
    }
  };

  const handleExport = () => {
    if (transactions.length === 0) {
      showToast('Belum ada transaksi untuk diekspor', 'info');
      return;
    }
    exportTransactionsCSV(transactions);
    showToast('Backup CSV berhasil diunduh', 'success');
  };

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const showPhoto = Boolean(user?.photoURL && !imgFailed);

  if (activeSubView) {
    const isLiability = activeSubView === 'kewajiban';
    const items = isLiability ? liabilityAccounts : physicalAssets;
    const totalValue = isLiability ? totalKewajibanAkun : totalAsetFisik;
    const ItemIcon = isLiability ? CreditCard : Building2;
    const selectedMetrics = selectedLiability ? getLiabilityMetrics(selectedLiability) : null;

    return (
      <div className="max-w-[540px] mx-auto space-y-5 pt-2 pb-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveSubView(null)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => openAddSubItem(activeSubView)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl accent-bg text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isLiability ? 'Tambah Kewajiban' : 'Tambah Aset'}</span>
          </button>
        </div>

        <section className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.08] p-5">
          <p className="text-xs font-medium text-[#8E8E93]">
            {isLiability ? 'Total Utang Kewajiban' : 'Total Aset Fisik'}
          </p>
          <p
            className={`text-xl sm:text-[24px] font-semibold tracking-tight tabular-nums mt-1 ${
              isLiability ? 'text-[#FF453A]' : 'text-[#1C1C1E] dark:text-white'
            }`}
          >
            {fmt(totalValue)}
          </p>
          <p className="text-xs text-[#A1A1A6] mt-1">
            {items.length} {isLiability ? 'catatan' : 'aset tercatat'} ·{' '}
            {isLiability
              ? totalPiutangLiability > 0
                ? `Piutang ${fmt(totalPiutangLiability)} menambah aset bersih`
                : 'Otomatis mengurangi Aset Bersih'
              : 'Otomatis dihitung ke Aset Bersih'}
          </p>
        </section>

        {items.length === 0 ? (
          <div className="apple-card rounded-[24px] px-6 py-12 text-center">
            <p className="text-sm text-[#A1A1A6] mb-4">
              {isLiability
                ? 'Belum ada kewajiban utang atau piutang yang dicatat.'
                : 'Belum ada aset fisik seperti emas, properti, atau kendaraan yang dicatat.'}
            </p>
            <button
              type="button"
              onClick={() => openAddSubItem(activeSubView)}
              className="px-4 py-2 rounded-xl accent-bg text-white text-sm font-medium cursor-pointer"
            >
              {isLiability ? 'Tambah Kewajiban' : 'Tambah Aset Fisik'}
            </button>
          </div>
        ) : isLiability ? (
          <div className="space-y-3">
            {items.map((item) => {
              const metrics = getLiabilityMetrics(item);
              const isPiutang = metrics.debtKind === 'piutang';
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openLiabilityDetail(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLiabilityDetail(item);
                    }
                  }}
                  className="rounded-2xl bg-[#1C1C1E] hover:bg-[#242426] active:bg-[#2C2C2E] border border-white/[0.08] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span
                      className="w-11 h-11 flex items-center justify-center shrink-0 text-white shadow-sm"
                      style={{
                        borderRadius: '34%',
                        background: `linear-gradient(145deg, ${item.color} 0%, ${item.color}CC 100%)`,
                        boxShadow: `0 4px 12px ${item.color}38, inset 0 1px 0 rgba(255,255,255,0.34)`,
                      }}
                    >
                      <ItemIcon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md shrink-0 ${
                            isPiutang
                              ? 'bg-[#30D158]/15 text-[#30D158]'
                              : 'bg-[#FF453A]/15 text-[#FF453A]'
                          }`}
                        >
                          {isPiutang ? 'Piutang' : 'Utang'}
                        </span>
                        <h3 className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                          {item.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                        {item.institution || 'Kewajiban'}
                        {item.dueDate ? ` · Jatuh tempo ${formatDateID(item.dueDate)}` : ''}
                      </p>
                      <div className="mt-2 h-1.5 w-full max-w-[200px] rounded-full bg-white/[0.08] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isPiutang ? 'bg-[#30D158]' : 'bg-[#0A84FF]'
                          }`}
                          style={{ width: `${metrics.pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span
                        className={`block text-sm font-semibold tabular-nums ${
                          metrics.remaining === 0
                            ? 'text-[#30D158]'
                            : isPiutang
                              ? 'text-[#30D158]'
                              : 'text-[#FF453A]'
                        }`}
                      >
                        {fmt(metrics.remaining)}
                      </span>
                      <span className="block text-[11px] text-[#8E8E93] tabular-nums">
                        {metrics.remaining === 0 ? 'Lunas' : `${metrics.pct}% terbayar`}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#636366] shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#1C1C1E] border border-white/[0.08] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <span
                    className="w-11 h-11 flex items-center justify-center shrink-0 text-white shadow-sm"
                    style={{
                      borderRadius: '34%',
                      background: `linear-gradient(145deg, ${item.color} 0%, ${item.color}CC 100%)`,
                      boxShadow: `0 4px 12px ${item.color}38, inset 0 1px 0 rgba(255,255,255,0.34)`,
                    }}
                  >
                    <ItemIcon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                      {item.institution || 'Aset Fisik'}
                    </p>
                    {item.note && (
                      <p className="text-xs text-[#A1A1A6] truncate mt-1">{item.note}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold tabular-nums mr-1 text-[#F5F5F7]">
                    {fmt(item.balance)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditSubItem(item)}
                    aria-label={`Edit ${item.name}`}
                    className="w-8 h-8 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-[#F5F5F7] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteAccount(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="w-8 h-8 rounded-lg bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF453A] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pop-up Detail Kewajiban */}
        <Modal
          open={Boolean(selectedLiability && selectedMetrics)}
          onClose={closeLiabilityDetail}
          title={selectedLiability?.name || 'Detail Kewajiban'}
          subtitle={selectedLiability?.institution || 'Rincian utang & piutang beserta riwayat cicilan'}
        >
          {selectedLiability && selectedMetrics && (
            <div className="space-y-4">
              {/* Info Ringkas: Jenis, Nama Barang/Orang, Pokok, Sudah Dibayar, Sisa, Jatuh Tempo */}
              <div className="rounded-2xl bg-[#242426] border border-white/[0.06] divide-y divide-white/[0.06]">
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93]">Jenis</span>
                  <span
                    className={`font-semibold px-2 py-0.5 rounded-md text-xs ${
                      selectedMetrics.debtKind === 'piutang'
                        ? 'bg-[#30D158]/15 text-[#30D158]'
                        : 'bg-[#FF453A]/15 text-[#FF453A]'
                    }`}
                  >
                    {selectedMetrics.debtKind === 'piutang' ? 'Piutang' : 'Utang'}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93] shrink-0">Nama Barang / Orang</span>
                  <span className="font-medium text-[#F5F5F7] text-right truncate">
                    {selectedLiability.name}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93]">Pokok</span>
                  <span className="font-semibold text-[#F5F5F7] tabular-nums">
                    {fmt(selectedMetrics.principal)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93]">Sudah Dibayar</span>
                  <span className="font-semibold text-[#30D158] tabular-nums">
                    {fmt(selectedMetrics.paid)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93]">Sisa</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      selectedMetrics.remaining === 0
                        ? 'text-[#30D158]'
                        : selectedMetrics.debtKind === 'piutang'
                          ? 'text-[#30D158]'
                          : 'text-[#FF453A]'
                    }`}
                  >
                    {fmt(selectedMetrics.remaining)}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93] inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Jatuh Tempo</span>
                  </span>
                  <span className="font-medium text-[#F5F5F7] tabular-nums">
                    {selectedLiability.dueDate ? formatDateID(selectedLiability.dueDate) : 'Belum diatur'}
                  </span>
                </div>
              </div>

              {/* Garis Persentase */}
              <div className="rounded-2xl bg-[#242426] border border-white/[0.06] px-4 py-3">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#A1A1A6] font-medium">Persentase Pembayaran</span>
                  <span className="font-semibold text-[#F5F5F7] tabular-nums">
                    {selectedMetrics.pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selectedMetrics.debtKind === 'piutang' ? 'bg-[#30D158]' : 'bg-[#0A84FF]'
                    }`}
                    style={{ width: `${selectedMetrics.pct}%` }}
                  />
                </div>
              </div>

              {/* 3 Tombol Aksi: Bayar, Tambah Utang/Piutang, Sesuaikan Utang/Piutang */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => toggleLiabilityAction('bayar')}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    liabilityAction === 'bayar'
                      ? 'bg-[#30D158]/20 border-[#30D158]/50 text-[#30D158]'
                      : 'bg-[#242426] hover:bg-[#2C2C2E] border-white/[0.08] text-[#F5F5F7]'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Bayar</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLiabilityAction('tambah')}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer text-center leading-tight ${
                    liabilityAction === 'tambah'
                      ? 'bg-[#0A84FF]/20 border-[#0A84FF]/50 text-[#0A84FF]'
                      : 'bg-[#242426] hover:bg-[#2C2C2E] border-white/[0.08] text-[#F5F5F7]'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Utang/Piutang</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLiabilityAction('sesuaikan')}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer text-center leading-tight ${
                    liabilityAction === 'sesuaikan'
                      ? 'bg-[#FF9F0A]/20 border-[#FF9F0A]/50 text-[#FF9F0A]'
                      : 'bg-[#242426] hover:bg-[#2C2C2E] border-white/[0.08] text-[#F5F5F7]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Sesuaikan Utang/Piutang</span>
                </button>
              </div>

              {/* Form Bayar */}
              {liabilityAction === 'bayar' && (
                <form
                  onSubmit={(e) => void handlePayLiability(e)}
                  className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#F5F5F7]">Catat Pembayaran Cicilan</p>
                    {selectedMetrics.remaining > 0 && (
                      <button
                        type="button"
                        onClick={() => setActionAmount(String(selectedMetrics.remaining))}
                        className="text-[11px] font-medium px-2 py-1 rounded-lg bg-[#30D158]/15 text-[#30D158] hover:bg-[#30D158]/25 cursor-pointer"
                      >
                        Lunasi ({fmt(selectedMetrics.remaining)})
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pay-amount" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Nominal Bayar (IDR)
                      </label>
                      <input
                        id="pay-amount"
                        type="number"
                        min="1"
                        step="any"
                        required
                        value={actionAmount}
                        onChange={(e) => setActionAmount(e.target.value)}
                        placeholder="0"
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-date" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Tanggal
                      </label>
                      <input
                        id="pay-date"
                        type="date"
                        value={actionDate}
                        onChange={(e) => setActionDate(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pay-note" className="block text-[11px] text-[#A1A1A6] mb-1">
                      Catatan (opsional)
                    </label>
                    <input
                      id="pay-note"
                      type="text"
                      maxLength={FIELD_LIMITS.note}
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      placeholder="Contoh: Cicilan bulan ini"
                      className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLiabilityAction(null)}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.08] text-xs font-medium text-[#F5F5F7] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={savingAction}
                      className="px-4 py-2 rounded-xl bg-[#30D158] text-black text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {savingAction ? 'Menyimpan...' : 'Simpan Bayar'}
                    </button>
                  </div>
                </form>
              )}

              {/* Form Tambah Utang/Piutang */}
              {liabilityAction === 'tambah' && (
                <form
                  onSubmit={(e) => void handleAddLiabilityAmount(e)}
                  className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#F5F5F7]">
                    Tambah Nominal {selectedMetrics.debtKind === 'piutang' ? 'Piutang' : 'Utang'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="add-debt-amount" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Nominal Tambahan (IDR)
                      </label>
                      <input
                        id="add-debt-amount"
                        type="number"
                        min="1"
                        step="any"
                        required
                        value={actionAmount}
                        onChange={(e) => setActionAmount(e.target.value)}
                        placeholder="0"
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="add-debt-date" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Tanggal
                      </label>
                      <input
                        id="add-debt-date"
                        type="date"
                        value={actionDate}
                        onChange={(e) => setActionDate(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="add-debt-note" className="block text-[11px] text-[#A1A1A6] mb-1">
                      Catatan (opsional)
                    </label>
                    <input
                      id="add-debt-note"
                      type="text"
                      maxLength={FIELD_LIMITS.note}
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      placeholder="Contoh: Tambahan pemakaian"
                      className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLiabilityAction(null)}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.08] text-xs font-medium text-[#F5F5F7] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={savingAction}
                      className="px-4 py-2 rounded-xl accent-bg text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {savingAction ? 'Menyimpan...' : 'Tambahkan'}
                    </button>
                  </div>
                </form>
              )}

              {/* Form Sesuaikan Utang/Piutang */}
              {liabilityAction === 'sesuaikan' && (
                <form
                  onSubmit={(e) => void handleAdjustLiability(e)}
                  className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#F5F5F7]">Sesuaikan Utang / Piutang</p>

                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#1C1C1E] p-1">
                    <button
                      type="button"
                      onClick={() => setAdjDebtKind('utang')}
                      className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        adjDebtKind === 'utang'
                          ? 'bg-[#FF453A] text-white'
                          : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                      }`}
                    >
                      Utang
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjDebtKind('piutang')}
                      className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        adjDebtKind === 'piutang'
                          ? 'bg-[#30D158] text-black'
                          : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                      }`}
                    >
                      Piutang
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="adj-name" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Nama Barang / Orang
                      </label>
                      <input
                        id="adj-name"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.accountName}
                        value={adjName}
                        onChange={(e) => setAdjName(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="adj-inst" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Lembaga / Keterangan
                      </label>
                      <input
                        id="adj-inst"
                        type="text"
                        maxLength={FIELD_LIMITS.institution}
                        value={adjInstitution}
                        onChange={(e) => setAdjInstitution(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="adj-principal" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Pokok (IDR)
                      </label>
                      <input
                        id="adj-principal"
                        type="number"
                        min="0"
                        step="any"
                        required
                        value={adjPrincipal}
                        onChange={(e) => setAdjPrincipal(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="adj-paid" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Sudah Dibayar (IDR)
                      </label>
                      <input
                        id="adj-paid"
                        type="number"
                        min="0"
                        step="any"
                        required
                        value={adjPaid}
                        onChange={(e) => setAdjPaid(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="adj-due" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Jatuh Tempo
                      </label>
                      <input
                        id="adj-due"
                        type="date"
                        value={adjDueDate}
                        onChange={(e) => setAdjDueDate(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="adj-reason" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Alasan Penyesuaian
                      </label>
                      <input
                        id="adj-reason"
                        type="text"
                        maxLength={FIELD_LIMITS.note}
                        value={actionNote}
                        onChange={(e) => setActionNote(e.target.value)}
                        placeholder="Contoh: Koreksi nominal"
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="adj-note" className="block text-[11px] text-[#A1A1A6] mb-1">
                      Catatan Umum
                    </label>
                    <input
                      id="adj-note"
                      type="text"
                      maxLength={FIELD_LIMITS.note}
                      value={adjNote}
                      onChange={(e) => setAdjNote(e.target.value)}
                      className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {!confirmDeleteLiability ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteLiability(true)}
                        className="px-3 py-2 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF453A] text-xs font-medium cursor-pointer"
                      >
                        Hapus Catatan
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDeleteLiabilityFromDetail()}
                          disabled={savingAction}
                          className="px-3 py-2 rounded-xl bg-[#FF453A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteLiability(false)}
                          className="px-2.5 py-2 rounded-xl bg-white/[0.08] text-xs text-[#A1A1A6] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setLiabilityAction(null)}
                        className="px-3.5 py-2 rounded-xl bg-white/[0.08] text-xs font-medium text-[#F5F5F7] cursor-pointer"
                      >
                        Tutup
                      </button>
                      <button
                        type="submit"
                        disabled={savingAction}
                        className="px-4 py-2 rounded-xl bg-[#FF9F0A] text-black text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {savingAction ? 'Menyimpan...' : 'Simpan'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Riwayat Cicilan */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F7]">
                    <History className="w-3.5 h-3.5 text-[#8E8E93]" />
                    <span>Riwayat Cicilan</span>
                  </span>
                  <span className="text-[11px] text-[#8E8E93]">
                    {(selectedLiability.installmentHistory || []).length} aktivitas
                  </span>
                </div>

                {!selectedLiability.installmentHistory ||
                selectedLiability.installmentHistory.length === 0 ? (
                  <div className="rounded-2xl bg-[#242426] border border-white/[0.06] px-4 py-5 text-center text-xs text-[#8E8E93]">
                    Belum ada riwayat cicilan atau penyesuaian.
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#242426] border border-white/[0.06] divide-y divide-white/[0.06] max-h-[220px] overflow-y-auto">
                    {selectedLiability.installmentHistory.map((entry) => {
                      const badge =
                        entry.action === 'bayar'
                          ? { label: 'Bayar', cls: 'bg-[#30D158]/15 text-[#30D158]' }
                          : entry.action === 'tambah'
                            ? { label: 'Tambah', cls: 'bg-[#0A84FF]/15 text-[#0A84FF]' }
                            : { label: 'Sesuaikan', cls: 'bg-[#FF9F0A]/15 text-[#FF9F0A]' };
                      return (
                        <div
                          key={entry.id}
                          className="px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                              <span className="text-[11px] text-[#8E8E93] tabular-nums">
                                {entry.date ? formatDateID(entry.date) : '-'}
                              </span>
                            </div>
                            <p className="text-xs text-[#F5F5F7] truncate mt-1">
                              {entry.note || badge.label}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-semibold text-[#F5F5F7] tabular-nums">
                              {fmt(entry.amount)}
                            </p>
                            <p className="text-[10px] text-[#8E8E93] tabular-nums mt-0.5">
                              Sisa {fmt(entry.balanceAfter)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* Modal Tambah Kewajiban / Tambah & Edit Aset Fisik */}
        <Modal
          open={itemModalOpen}
          onClose={() => setItemModalOpen(false)}
          title={
            editingItem
              ? isLiability
                ? 'Edit Kewajiban'
                : 'Edit Aset Fisik'
              : isLiability
                ? 'Tambah Kewajiban'
                : 'Tambah Aset Fisik'
          }
          subtitle={
            isLiability
              ? 'Catat utang atau piutang beserta nominal pokok dan jatuh tempo.'
              : 'Catat emas, properti, kendaraan, atau aset berharga lainnya.'
          }
        >
          <form onSubmit={(e) => void handleSaveSubItem(e)} className="space-y-4">
            {isLiability && (
              <div>
                <label className="block text-xs font-medium text-[#A1A1A6] mb-1.5">Jenis</label>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#242426] p-1 border border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setItemDebtKind('utang')}
                    className={`py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      itemDebtKind === 'utang'
                        ? 'bg-[#FF453A] text-white'
                        : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                    }`}
                  >
                    Utang
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemDebtKind('piutang')}
                    className={`py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      itemDebtKind === 'piutang'
                        ? 'bg-[#30D158] text-black'
                        : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                    }`}
                  >
                    Piutang
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sub-item-name" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  {isLiability ? 'Nama Barang / Orang' : 'Nama Aset'}
                </label>
                <input
                  id="sub-item-name"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.accountName}
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder={
                    isLiability ? 'Contoh: Cicilan Laptop / Budi' : 'Contoh: Emas Antam 25g'
                  }
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sub-item-inst" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  {isLiability ? 'Lembaga / Keterangan' : 'Institusi / Lokasi'}
                </label>
                <input
                  id="sub-item-inst"
                  type="text"
                  maxLength={FIELD_LIMITS.institution}
                  value={itemInstitution}
                  onChange={(e) => setItemInstitution(e.target.value)}
                  placeholder={
                    isLiability ? 'Contoh: BCA Card / 0% 12 Bulan' : 'Contoh: Logam Mulia / Jakarta'
                  }
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className={`grid grid-cols-1 ${isLiability ? 'sm:grid-cols-2' : ''} gap-4`}>
              <div>
                <label htmlFor="sub-item-bal" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                  {isLiability ? 'Pokok (IDR)' : 'Nilai Perkiraan Saat Ini (IDR)'}
                </label>
                <input
                  id="sub-item-bal"
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={itemBalance}
                  onChange={(e) => setItemBalance(e.target.value)}
                  placeholder="0"
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              {isLiability && (
                <div>
                  <label htmlFor="sub-item-due" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    Jatuh Tempo
                  </label>
                  <input
                    id="sub-item-due"
                    type="date"
                    value={itemDueDate}
                    onChange={(e) => setItemDueDate(e.target.value)}
                    className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="sub-item-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Catatan
              </label>
              <input
                id="sub-item-note"
                type="text"
                maxLength={FIELD_LIMITS.note}
                value={itemNote}
                onChange={(e) => setItemNote(e.target.value)}
                placeholder="Catatan singkat (opsional)"
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A1A1A6] mb-2">Warna Identitas</label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {ACCOUNT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setItemColor(hex)}
                    aria-label={`Pilih warna ${hex}`}
                    className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                      itemColor === hex
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#1C1C1E]'
                        : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3">
              <button
                type="button"
                onClick={() => setItemModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingItem}
                className="px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {savingItem ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Tambahkan'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  return (
    <div className="max-w-[540px] mx-auto space-y-7 pt-2 pb-6">
      {/* Centered Apple Account style Header */}
      <section className="flex flex-col items-center text-center px-4">
        {profile.photoURL || (showPhoto && user?.photoURL) ? (
          <img
            src={profile.photoURL || user?.photoURL!}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-20 h-20 rounded-full object-cover bg-[#8E8E93]/40"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-20 h-20 rounded-full bg-[#8E8E93] flex items-center justify-center overflow-hidden"
          >
            <UserRound className="w-14 h-14 text-white translate-y-2" strokeWidth={1.6} />
          </div>
        )}

        <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-tight text-[#1C1C1E] dark:text-white mt-3.5 leading-tight">
          {profile.displayName}
        </h2>
        <p className="text-[13px] text-[#8E8E93] mt-1">
          {isGuestMode ? 'Mode pratinjau lokal' : user?.email || 'Akun Google tersinkron'}
        </p>
      </section>

      {/* Group 1: Colorful Samsung One UI 9 Squircle Icons */}
      <section className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        <SettingsRow
          icon={<AppleOSAppIcon name="info" sizeClass="w-[34px] h-[34px]" />}
          label="Informasi Pribadi"
          onClick={() => setInfoOpen(true)}
        />
        <SettingsRow
          icon={<AppleOSAppIcon name="security" sizeClass="w-[34px] h-[34px]" />}
          label="Masuk & Keamanan"
          value={isGuestMode ? 'Lokal' : 'Google'}
          onClick={() => setSecurityOpen(true)}
        />
        <SettingsRow
          icon={<AppleOSAppIcon name="personalisasi" sizeClass="w-[34px] h-[34px]" />}
          label="Personalisasi"
          value={`${profile.themeMode === 'light' ? 'Terang' : 'Gelap'} · ${profile.currency}`}
          onClick={() => openQuickMenu('personalisasi')}
        />
        <SettingsRow
          icon={<AppleOSAppIcon name="otomatis" sizeClass="w-[34px] h-[34px]" />}
          label="Transaksi Otomatis"
          onClick={() => openQuickMenu('otomatis')}
          isLast
        />
      </section>

      {/* Group 2: Colorful Samsung One UI 9 App-Style Icons */}
      <section className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        <SettingsRow
          icon={<AppleOSAppIcon name="aset_fisik" sizeClass="w-[34px] h-[34px]" />}
          label="Aset Fisik"
          value={profile.hideBalances ? `${physicalAssets.length} item` : fmt(totalAsetFisik)}
          onClick={() => setActiveSubView('aset_fisik')}
        />
        <SettingsRow
          icon={<AppleOSAppIcon name="kewajiban" sizeClass="w-[34px] h-[34px]" />}
          label="Kewajiban"
          value={profile.hideBalances ? `${liabilityAccounts.length} item` : fmt(totalKewajibanAkun)}
          onClick={() => setActiveSubView('kewajiban')}
        />
        <SettingsRow
          icon={<AppleOSAppIcon name="panduan" sizeClass="w-[34px] h-[34px]" />}
          label="Panduan"
          value="Atur"
          onClick={() => openQuickMenu('panduan')}
        />
        <SettingsRow
          icon={<AppleOSAppIcon name="ekspor" sizeClass="w-[34px] h-[34px]" />}
          label="Ekspor Backup CSV"
          onClick={handleExport}
          isLast={!(!isGuestMode && !profile.seeded)}
        />
        {!isGuestMode && !profile.seeded && (
          <SettingsRow
            icon={<AppleOSAppIcon name="seed" sizeClass="w-[34px] h-[34px]" />}
            label={seeding ? 'Memuat Data Contoh...' : 'Muat Data Contoh'}
            onClick={() => {
              if (!seeding) void handleSeed();
            }}
            isLast
          />
        )}
      </section>

      {/* Group 3: Feedback row */}
      <section className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        <SettingsRow
          icon={<AppleOSAppIcon name="feedback" sizeClass="w-[34px] h-[34px]" />}
          label="Feedback"
          onClick={() => openQuickMenu('feedback')}
          isLast
        />
      </section>

      {/* Standalone Keluar / Masuk Button matching reference */}
      <button
        type="button"
        onClick={() => (isGuestMode ? void signInGoogle() : void signOutUser())}
        className={`w-full py-3 px-4 rounded-2xl bg-[#1C1C1E] hover:bg-[#242426] active:bg-[#2C2C2E] text-[15px] font-medium transition-colors cursor-pointer ${
          isGuestMode ? 'accent-text' : 'text-[#FF453A]'
        }`}
      >
        {isGuestMode ? 'Masuk dengan Google' : 'Keluar'}
      </button>

      {/* Modal: Informasi Pribadi */}
      <Modal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="Informasi Pribadi"
        subtitle="Ubah informasi profil Anda."
      >
        <form onSubmit={(e) => void handleSaveInfo(e)} className="space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Nama Tampilan
            </label>
            <div className="relative flex items-center">
              <input
                id="prof-name"
                type="text"
                required
                maxLength={FIELD_LIMITS.displayName}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
              />
              <Pencil className="absolute right-3.5 w-4 h-4 text-[#8E8E93] pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="prof-photo" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              URL Foto Profil
            </label>
            <div className="relative flex items-center">
              <input
                id="prof-photo"
                type="url"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
              />
              <Pencil className="absolute right-3.5 w-4 h-4 text-[#8E8E93] pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Nomor Telepon
            </label>
            <div className="relative flex items-center">
              <input
                id="prof-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+62 812-3456-7890"
                className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
              />
              <Pencil className="absolute right-3.5 w-4 h-4 text-[#8E8E93] pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Email
            </label>
            <div className="relative flex items-center">
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
              />
              <Pencil className="absolute right-3.5 w-4 h-4 text-[#8E8E93] pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="prof-target" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Target Pengeluaran Bulanan (IDR)
            </label>
            <div className="relative flex items-center">
              <input
                id="prof-target"
                type="number"
                min="0"
                step="any"
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
                className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm tabular-nums"
              />
              <Pencil className="absolute right-3.5 w-4 h-4 text-[#8E8E93] pointer-events-none" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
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
        </form>
      </Modal>

      {/* Modal: Masuk & Keamanan */}
      <Modal
        open={securityOpen}
        onClose={() => setSecurityOpen(false)}
        title="Masuk & Keamanan"
        subtitle="Kelola status sinkronisasi akun dan privasi saldo."
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#242426] border border-white/[0.06] divide-y divide-white/[0.06]">
            <div className="flex items-center justify-between px-4 py-3.5 text-sm">
              <span className="text-[#A1A1A6]">Status Akun</span>
              <span className="text-[#F5F5F7] font-medium">
                {isGuestMode ? 'Mode Pratinjau Lokal' : 'Tersinkron Cloud'}
              </span>
            </div>
            {!isGuestMode && user?.email && (
              <div className="flex items-center justify-between px-4 py-3.5 text-sm gap-3">
                <span className="text-[#A1A1A6] shrink-0">Email</span>
                <span className="text-[#F5F5F7] truncate">{user.email}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => void updatePreferences({ hideBalances: !profile.hideBalances })}
            className="w-full rounded-2xl bg-[#242426] border border-white/[0.06] px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-[#F5F5F7]">Sembunyikan Saldo</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">Samarkan angka di layar utama</p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                profile.hideBalances ? 'accent-bg justify-end' : 'bg-[#3A3A3C] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSecurityOpen(false);
              if (isGuestMode) void signInGoogle();
              else void signOutUser();
            }}
            className={`w-full py-3 rounded-xl text-sm font-medium cursor-pointer ${
              isGuestMode
                ? 'accent-bg text-white'
                : 'bg-[#FF453A]/15 text-[#FF453A] hover:bg-[#FF453A]/25'
            }`}
          >
            {isGuestMode ? 'Masuk dengan Google' : 'Keluar dari Akun'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onClick,
  isLast = false,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onClick: () => void;
  isLast?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors text-left cursor-pointer min-h-[48px]"
    >
      {icon}
      <span className="flex-1 text-[14px] text-[#F5F5F7] truncate">{label}</span>
      {value && (
        <span className="text-[13px] text-[#8E8E93] max-w-[110px] truncate shrink-0">{value}</span>
      )}
      <ChevronRight className="w-4 h-4 text-[#636366] shrink-0" />
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-[62px] right-0 h-px bg-white/[0.08]"
        />
      )}
    </button>
  );
}
