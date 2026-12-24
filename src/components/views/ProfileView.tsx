import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  FileText,
  HardDrive,
  MessageSquareHeart,
  Palette,
  Repeat,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import {
  IOS27AlertTriangle,
  IOS27ArrowLeft,
  IOS27Banknote,
  IOS27Building,
  IOS27Calendar,
  IOS27Camera,
  IOS27Check,
  IOS27CheckCheck,
  IOS27ChevronDown,
  IOS27ChevronRight,
  IOS27CreditCard,
  IOS27Download,
  IOS27HardDrive,
  IOS27History,
  IOS27Pencil,
  IOS27Plus,
  IOS27PlusCircle,
  IOS27RotateCcw,
  IOS27Search,
  IOS27Sliders,
  IOS27Trash,
  IOS27Upload,
  IOS27UserRound,
  IOS27X,
} from '../ui/IOS27Icon';
import {
  composeLiabilityNote,
  isLoanAppInstitution,
  LENDER_GROUPS,
  LENDER_PRESETS,
  LenderLogo,
  matchLenderPreset,
  parseLiabilityMetaFromNote,
  type LiabilityEntryType,
} from '../ui/LenderLogo';
import { AppleOSAppIcon } from '../ui/AppleOSIcon';
import { useFinance } from '../../context/FinanceContext';
import {
  advanceDueDateByMonths,
  buildDueDateFromDayMonth,
  currentMonthISO,
  exportBackupJSON,
  exportTransactionsCSV,
  formatCurrency,
  formatDateID,
  formatDayMonthID,
  formatDayMonthLongID,
  formatMonthLong,
  MONTHS_FULL_ID,
  parseDayMonthFromISO,
  sanitizeIdSegment,
  todayISO,
} from '../../lib/format';
import { exportMonthlyReportPDF } from '../../lib/monthlyReport';
import {
  ACCOUNT_COLORS,
  FIELD_LIMITS,
  type ArtaBackupPayload,
  type DebtInstallmentEntry,
  type FinanceAccount,
  type LiabilityDebtKind,
  type ProfileSubView,
} from '../../types/finance';
import { isCreditCardAccount } from '../../data/bankAccountTypes';
import { CurrencyInput } from '../ui/CurrencyInput';
import { Modal } from '../ui/Modal';
import { NotificationsSettingsView } from './NotificationsSettingsView';
import { SecurityView } from './SecurityView';
import { useSecurity } from '../../context/SecurityContext';
import {
  DEVICE_NOTIF_CHANGED_EVENT,
  getDeviceNotificationPermission,
  readDeviceNotificationSettings,
  type DeviceNotificationPermission,
  type DeviceNotificationSettings,
} from '../../lib/deviceNotifications';

type LiabilityActionTab = 'bayar' | 'tambah' | 'sesuaikan' | null;

function IPhoneSettingsIcon({
  bg,
  children,
}: {
  bg: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className="w-[30px] h-[30px] flex items-center justify-center text-white shrink-0 select-none"
      style={{ background: bg, borderRadius: '22.5%' }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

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

function isInstallmentLiability(item: FinanceAccount): boolean {
  const meta = parseLiabilityMetaFromNote(item.note);
  if (meta.liabilityType === 'cicilan') return true;
  const preset = matchLenderPreset(item.institution);
  return preset?.category === 'paylater';
}

function isAppLoanLiability(item: FinanceAccount): boolean {
  const preset = matchLenderPreset(item.institution);
  return preset?.category === 'pinjaman';
}

function DayMonthPicker({
  idPrefix,
  value,
  onChange,
  compact = false,
}: {
  idPrefix: string;
  value: string;
  onChange: (nextIso: string) => void;
  compact?: boolean;
}) {
  const parsed = parseDayMonthFromISO(value);
  const padClass = compact ? 'px-2.5 py-2' : 'px-3 py-2.5';

  const handleDayChange = (nextDayStr: string) => {
    if (!nextDayStr) {
      onChange('');
      return;
    }
    const dayNum = Number(nextDayStr);
    if (parsed.month) {
      onChange(
        buildDueDateFromDayMonth(dayNum, Number(parsed.month), {
          preferredYear: parsed.year,
          rollForwardIfPast: !parsed.year,
        })
      );
      return;
    }
    const now = new Date();
    const monthNum = now.getDate() <= dayNum ? now.getMonth() + 1 : ((now.getMonth() + 1) % 12) + 1;
    onChange(
      buildDueDateFromDayMonth(dayNum, monthNum, {
        rollForwardIfPast: true,
      })
    );
  };

  const handleMonthChange = (nextMonthStr: string) => {
    if (!nextMonthStr) {
      onChange('');
      return;
    }
    const monthNum = Number(nextMonthStr);
    const dayNum = parsed.day ? Number(parsed.day) : new Date().getDate();
    onChange(
      buildDueDateFromDayMonth(dayNum, monthNum, {
        preferredYear: parsed.year,
        rollForwardIfPast: !parsed.year,
      })
    );
  };

  return (
    <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] gap-2">
      <select
        id={`${idPrefix}-day`}
        aria-label="Tanggal jatuh tempo"
        value={parsed.day}
        onChange={(e) => handleDayChange(e.target.value)}
        className={`apple-input w-full rounded-xl ${padClass} text-sm tabular-nums cursor-pointer`}
      >
        <option value="">Tgl</option>
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
          <option key={d} value={String(d)}>
            {d}
          </option>
        ))}
      </select>
      <select
        id={`${idPrefix}-month`}
        aria-label="Bulan jatuh tempo"
        value={parsed.month}
        onChange={(e) => handleMonthChange(e.target.value)}
        className={`apple-input w-full rounded-xl ${padClass} text-sm cursor-pointer`}
      >
        <option value="">Bulan</option>
        {MONTHS_FULL_ID.map((label, idx) => (
          <option key={label} value={String(idx + 1)}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

function AssetPhotoThumb({
  photoURL,
  name,
  color,
  FallbackIcon,
  className = 'w-11 h-11',
  iconClassName = 'w-5 h-5',
}: {
  photoURL?: string;
  name: string;
  color: string;
  FallbackIcon: React.ComponentType<{ className?: string }>;
  className?: string;
  iconClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [photoURL]);

  if (photoURL && !failed) {
    return (
      <span
        className={`relative overflow-hidden ${className} shrink-0 border border-white/[0.18] bg-[#242426] block shadow-[0_6px_14px_rgba(0,0,0,0.28)]`}
        style={{ borderRadius: '24%' }}
      >
        <img
          src={photoURL}
          alt={name}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`relative overflow-hidden ${className} flex items-center justify-center shrink-0 text-white`}
      style={{
        borderRadius: '22.5%',
        background: `linear-gradient(180deg, ${color} 0%, ${color}DD 100%)`,
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
      }}
    >
      <FallbackIcon className={`relative z-10 ${iconClassName}`} />
    </span>
  );
}

export function ProfileView() {
  const {
    user,
    isGuestMode,
    profile,
    accounts,
    transactions,
    debts,
    categories,
    members,
    recurring,
    budgets,
    goals,
    netWorth,
    totalAset,
    totalAsetFisik,
    totalKewajiban,
    totalPiutang,
    profileSubView,
    openProfileSubView,
    closeProfileSubView,
    signInGoogle,
    signOutUser,
    updatePreferences,
    resetAllData,
    restoreBackupData,
    saveAccount,
    sellPhysicalAsset,
    deleteAccount,
    recordDebtPayment,
    deleteDebt,
    openQuickMenu,
    showToast,
  } = useFinance();

  const { anyLockEnabled, openLoginScreen } = useSecurity();
  const [infoOpen, setInfoOpen] = useState(false);
  const [notifSettings, setNotifSettings] = useState<DeviceNotificationSettings>(() =>
    readDeviceNotificationSettings()
  );
  const [notifPermission, setNotifPermission] = useState<DeviceNotificationPermission>(() =>
    getDeviceNotificationPermission()
  );
  const activeSubView = profileSubView;

  // Penyimpanan (Mutasi, Backup & Reset) state
  const [mutasiMonth, setMutasiMonth] = useState<string>('all');
  const [mutasiType, setMutasiType] = useState<'semua' | 'pemasukan' | 'pengeluaran'>('semua');
  const [mutasiAccount, setMutasiAccount] = useState<string>('all');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FinanceAccount | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemInstitution, setItemInstitution] = useState('');
  const [itemBalance, setItemBalance] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [itemColor, setItemColor] = useState(ACCOUNT_COLORS[3]);
  const [itemPhotoURL, setItemPhotoURL] = useState('');
  const [itemPhotoFailed, setItemPhotoFailed] = useState(false);
  const [uploadingAssetPhoto, setUploadingAssetPhoto] = useState(false);
  const assetPhotoInputRef = useRef<HTMLInputElement>(null);
  const [itemDebtKind, setItemDebtKind] = useState<LiabilityDebtKind>('utang');
  const [itemStatusMode, setItemStatusMode] = useState<'baru' | 'berjalan'>('baru');
  const [itemLiabilityType, setItemLiabilityType] = useState<LiabilityEntryType>('pinjam');
  const [itemProductName, setItemProductName] = useState('');
  const [itemPaidAmount, setItemPaidAmount] = useState('');
  const [itemTenor, setItemTenor] = useState('');
  const [itemMonthlyInstallment, setItemMonthlyInstallment] = useState('');
  const [itemRepaymentTotal, setItemRepaymentTotal] = useState('');
  const [lenderDropdownOpen, setLenderDropdownOpen] = useState(false);
  const [lenderSearch, setLenderSearch] = useState('');
  const [itemDueDate, setItemDueDate] = useState('');
  const [savingItem, setSavingItem] = useState(false);
  const [assetModalMode, setAssetModalMode] = useState<'form' | 'sell'>('form');
  const [sellPrice, setSellPrice] = useState('');
  const [sellTargetAccountId, setSellTargetAccountId] = useState('');
  const [sellDate, setSellDate] = useState(todayISO());
  const [sellNote, setSellNote] = useState('');
  const [sellingAsset, setSellingAsset] = useState(false);

  // Kewajiban detail popup state
  const [liabilityFilter, setLiabilityFilter] = useState<'utang' | 'piutang'>('utang');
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
  const [adjMonthlyInstallment, setAdjMonthlyInstallment] = useState('');
  const [adjTenor, setAdjTenor] = useState('');
  const [adjBasePrincipal, setAdjBasePrincipal] = useState('');
  const [adjLiabilityType, setAdjLiabilityType] = useState<LiabilityEntryType>('pinjam');
  const [adjProductName, setAdjProductName] = useState('');
  const [adjDueDate, setAdjDueDate] = useState('');
  const [adjNote, setAdjNote] = useState('');

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [monthlyTarget, setMonthlyTarget] = useState(String(profile.monthlyTarget));
  const [photoURL, setPhotoURL] = useState(profile.photoURL || user?.photoURL || '');
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber || '');
  const [email, setEmail] = useState(profile.email || user?.email || '');
  const [saving, setSaving] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [modalImgFailed, setModalImgFailed] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setMonthlyTarget(String(profile.monthlyTarget));
    setPhotoURL(profile.photoURL || user?.photoURL || '');
    setPhoneNumber(profile.phoneNumber || '');
    setEmail(profile.email || user?.email || '');
    setImgFailed(false);
    setModalImgFailed(false);
  }, [profile.displayName, profile.monthlyTarget, profile.photoURL, profile.phoneNumber, profile.email, user]);

  useEffect(() => {
    const syncNotifState = () => {
      setNotifSettings(readDeviceNotificationSettings());
      setNotifPermission(getDeviceNotificationPermission());
    };
    syncNotifState();
    window.addEventListener(DEVICE_NOTIF_CHANGED_EVENT, syncNotifState);
    window.addEventListener('focus', syncNotifState);
    return () => {
      window.removeEventListener(DEVICE_NOTIF_CHANGED_EVENT, syncNotifState);
      window.removeEventListener('focus', syncNotifState);
    };
  }, [activeSubView]);

  const physicalAssets = useMemo(
    () => accounts.filter((a) => a.kind === 'aset_fisik'),
    [accounts]
  );

  const liabilityAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'kewajiban'),
    [accounts]
  );

  const selectedLiability = useMemo(
    () =>
      selectedLiabilityId
        ? liabilityAccounts.find((a) => a.id === selectedLiabilityId) ?? null
        : null,
    [liabilityAccounts, selectedLiabilityId]
  );

  const liquidAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'rekening' || a.kind === 'tabungan'),
    [accounts]
  );

  const openAddSubItem = (kind: ProfileSubView) => {
    setEditingItem(null);
    setItemName('');
    setItemInstitution('');
    setItemBalance('');
    setItemNote('');
    setItemPhotoURL('');
    setItemPhotoFailed(false);
    setItemDebtKind('utang');
    setItemStatusMode('baru');
    setItemLiabilityType('pinjam');
    setItemProductName('');
    setItemPaidAmount('');
    setItemTenor('');
    setItemMonthlyInstallment('');
    setItemRepaymentTotal('');
    setLenderDropdownOpen(false);
    setLenderSearch('');
    setItemDueDate('');
    setItemColor(kind === 'kewajiban' ? ACCOUNT_COLORS[4] : ACCOUNT_COLORS[3]);
    setAssetModalMode('form');
    setItemModalOpen(true);
  };

  const openEditSubItem = (item: FinanceAccount) => {
    const existingPaid = Math.max(0, Number(item.paidAmount) || 0);
    const parsedNote = parseLiabilityMetaFromNote(item.note);
    const storedTotal =
      item.kind === 'kewajiban' && typeof item.principalAmount === 'number'
        ? item.principalAmount
        : item.balance;
    setEditingItem(item);
    setItemName(item.name);
    setItemInstitution(item.institution);
    if (item.kind === 'kewajiban' && parsedNote.basePrincipal && parsedNote.basePrincipal > 0) {
      setItemBalance(String(parsedNote.basePrincipal));
      setItemRepaymentTotal(String(storedTotal));
    } else {
      setItemBalance(String(storedTotal));
      setItemRepaymentTotal('');
    }
    setItemNote(item.kind === 'kewajiban' ? parsedNote.cleanNote : item.note);
    setItemPhotoURL(item.photoURL || '');
    setItemPhotoFailed(false);
    setItemDebtKind(item.debtKind === 'piutang' ? 'piutang' : 'utang');
    setItemStatusMode(existingPaid > 0 ? 'berjalan' : 'baru');
    setItemLiabilityType(parsedNote.liabilityType);
    setItemProductName(parsedNote.productName);
    setItemPaidAmount(existingPaid > 0 ? String(existingPaid) : '');
    setItemTenor(parsedNote.tenor ? String(parsedNote.tenor) : '');
    setItemMonthlyInstallment(
      parsedNote.monthlyInstallment ? String(parsedNote.monthlyInstallment) : ''
    );
    setLenderDropdownOpen(false);
    setLenderSearch('');
    setItemDueDate(item.dueDate || '');
    setItemColor(item.color);
    setAssetModalMode('form');
    setItemModalOpen(true);
  };

  const handleOpenSellAsset = () => {
    if (!editingItem) return;
    setSellPrice(editingItem.balance > 0 ? String(editingItem.balance) : '');
    setSellTargetAccountId(liquidAccounts[0]?.id || '');
    setSellDate(todayISO());
    setSellNote('');
    setAssetModalMode('sell');
  };

  const handleAssetPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar (JPG, PNG, atau WebP)', 'error');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 6 MB', 'error');
      return;
    }

    setUploadingAssetPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          try {
            const attempts: Array<{ maxDim: number; quality: number }> = [
              { maxDim: 560, quality: 0.8 },
              { maxDim: 460, quality: 0.68 },
              { maxDim: 360, quality: 0.56 },
              { maxDim: 280, quality: 0.45 },
            ];
            let result = '';
            for (const step of attempts) {
              const scale = Math.min(1, step.maxDim / Math.max(img.width || 1, img.height || 1));
              const targetW = Math.max(1, Math.round((img.width || step.maxDim) * scale));
              const targetH = Math.max(1, Math.round((img.height || step.maxDim) * scale));
              const canvas = document.createElement('canvas');
              canvas.width = targetW;
              canvas.height = targetH;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('Canvas context unavailable'));
                return;
              }
              ctx.drawImage(img, 0, 0, targetW, targetH);
              result = canvas.toDataURL('image/jpeg', step.quality);
              if (result.length <= FIELD_LIMITS.photoURL) break;
            }
            resolve(result);
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Failed to load image'));
        };
        img.src = objectUrl;
      });

      if (dataUrl.length > FIELD_LIMITS.photoURL) {
        showToast('Ukuran hasil foto terlalu besar, pilih gambar lain', 'error');
        return;
      }

      setItemPhotoURL(dataUrl);
      setItemPhotoFailed(false);
    } catch {
      showToast('Gagal memproses foto aset', 'error');
    } finally {
      setUploadingAssetPhoto(false);
    }
  };

  const handleConfirmSellAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const price = Math.max(0, Number(sellPrice.replace(/[^\d.]/g, '')) || 0);
    if (price <= 0) {
      showToast('Masukkan harga jual yang valid', 'error');
      return;
    }
    setSellingAsset(true);
    try {
      const ok = await sellPhysicalAsset({
        assetId: editingItem.id,
        salePrice: price,
        targetAccountId: sellTargetAccountId || undefined,
        date: sellDate,
        note: sellNote,
      });
      if (ok) {
        setAssetModalMode('form');
        setItemModalOpen(false);
      }
    } finally {
      setSellingAsset(false);
    }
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
      const meta = parseLiabilityMetaFromNote(selectedLiability.note);
      if (meta.monthlyInstallment && meta.monthlyInstallment > 0 && metrics.remaining > 0) {
        setActionAmount(String(Math.min(meta.monthlyInstallment, metrics.remaining)));
      } else {
        setActionAmount('');
      }
    } else if (tab === 'tambah') {
      setActionAmount('');
    } else if (tab === 'sesuaikan') {
      const meta = parseLiabilityMetaFromNote(selectedLiability.note);
      setAdjDebtKind(metrics.debtKind);
      setAdjName(selectedLiability.name);
      setAdjInstitution(selectedLiability.institution);
      setAdjPrincipal(String(metrics.principal));
      setAdjPaid(String(metrics.paid));
      setAdjMonthlyInstallment(meta.monthlyInstallment ? String(meta.monthlyInstallment) : '');
      setAdjTenor(meta.tenor ? String(meta.tenor) : '');
      setAdjBasePrincipal(meta.basePrincipal ? String(meta.basePrincipal) : '');
      setAdjLiabilityType(meta.liabilityType);
      setAdjProductName(meta.productName);
      setAdjDueDate(selectedLiability.dueDate || '');
      setAdjNote(meta.cleanNote);
    }
  };

  const handleSaveSubItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeSubView !== 'aset_fisik' && activeSubView !== 'kewajiban') return;
    const isCicilan = activeSubView === 'kewajiban' && itemLiabilityType === 'cicilan';
    const effectiveName = isCicilan
      ? itemName.trim() || itemProductName.trim()
      : itemName.trim();
    if (!effectiveName) return;
    if (isCicilan && !itemProductName.trim()) {
      showToast('Masukkan nama barang untuk PayLater / Cicilan', 'error');
      return;
    }
    setSavingItem(true);
    try {
      const amount = Math.max(0, Number(itemBalance.replace(/[^\d.]/g, '')) || 0);
      if (activeSubView === 'kewajiban') {
        const repaymentVal = Math.max(0, Number(itemRepaymentTotal.replace(/[^\d.]/g, '')) || 0);
        const effectiveTotal = repaymentVal > 0 ? repaymentVal : amount;
        const paidAmount =
          itemStatusMode === 'berjalan'
            ? Math.max(0, Number(itemPaidAmount.replace(/[^\d.]/g, '')) || 0)
            : 0;
        if (itemStatusMode === 'berjalan' && paidAmount > effectiveTotal) {
          showToast(
            repaymentVal > 0
              ? 'Nominal sudah terbayar tidak boleh melebihi jumlah pelunasan'
              : 'Nominal sudah terbayar tidak boleh melebihi pokok',
            'error'
          );
          return;
        }
        const remainingBalance = Math.max(0, effectiveTotal - paidAmount);
        const includeTenor =
          isLoanAppInstitution(itemInstitution) || isCicilan || Boolean(itemTenor);
        const finalNote = composeLiabilityNote({
          cleanNote: itemNote,
          tenorValue: itemTenor,
          monthlyInstallmentValue: itemMonthlyInstallment,
          basePrincipalValue:
            repaymentVal > 0 && amount > 0 && amount !== repaymentVal ? String(amount) : '',
          liabilityType: itemLiabilityType,
          productName: isCicilan ? itemProductName : '',
          includeTenor,
        });
        await saveAccount(
          {
            kind: 'kewajiban',
            name: effectiveName,
            institution: itemInstitution.trim(),
            accountNumber: '',
            balance: remainingBalance,
            note: finalNote,
            color: itemColor,
            debtKind: itemDebtKind,
            principalAmount: effectiveTotal,
            paidAmount,
            dueDate: itemDueDate,
            installmentHistory: editingItem?.installmentHistory || [],
          },
          editingItem?.id
        );
      } else {
        await saveAccount(
          {
            kind: 'aset_fisik',
            name: itemName.trim(),
            institution: itemInstitution.trim(),
            accountNumber: '',
            balance: amount,
            note: itemNote.trim(),
            color: itemColor,
            photoURL: itemPhotoURL,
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
    const meta = parseLiabilityMetaFromNote(selectedLiability.note);
    const nextPaid = metrics.paid + payVal;
    const nextRemaining = Math.max(0, metrics.principal - nextPaid);
    const currentDueDate = selectedLiability.dueDate || '';

    let nextDueDate = currentDueDate;
    let advancedMonths = 0;
    if (nextRemaining > 0 && currentDueDate) {
      if (meta.monthlyInstallment && meta.monthlyInstallment > 0) {
        if (payVal >= meta.monthlyInstallment) {
          advancedMonths = Math.max(1, Math.min(24, Math.floor(payVal / meta.monthlyInstallment)));
          nextDueDate = advanceDueDateByMonths(currentDueDate, advancedMonths);
        }
      } else {
        advancedMonths = 1;
        nextDueDate = advanceDueDateByMonths(currentDueDate, 1);
      }
    }

    const entry: DebtInstallmentEntry = {
      id: sanitizeIdSegment('cicil'),
      action: 'bayar',
      amount: payVal,
      date: actionDate || todayISO(),
      note:
        actionNote.trim() ||
        (metrics.debtKind === 'piutang' ? 'Penerimaan cicilan' : 'Pembayaran cicilan'),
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
          dueDate: nextDueDate,
          installmentHistory: nextHistory,
        },
        selectedLiability.id
      );
      if (nextRemaining === 0) {
        showToast(`${selectedLiability.name} telah lunas`, 'success');
      } else if (advancedMonths > 0 && nextDueDate) {
        showToast(
          `Cicilan dicatat · Jatuh tempo berikutnya ${formatDayMonthID(nextDueDate)}`,
          'success'
        );
      }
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

    const basePokokNum = Math.max(0, Number(adjBasePrincipal.replace(/[^\d.]/g, '')) || 0);
    const nextNote = composeLiabilityNote({
      cleanNote: adjNote,
      tenorValue: adjTenor,
      monthlyInstallmentValue: adjMonthlyInstallment,
      basePrincipalValue:
        basePokokNum > 0 && basePokokNum !== nextPrincipal ? String(basePokokNum) : '',
      liabilityType: adjLiabilityType,
      productName: adjLiabilityType === 'cicilan' ? adjProductName : '',
      includeTenor:
        isLoanAppInstitution(adjInstitution) ||
        Boolean(adjTenor) ||
        adjLiabilityType === 'cicilan',
    });

    setSavingAction(true);
    try {
      await saveAccount(
        {
          kind: 'kewajiban',
          name: adjName.trim(),
          institution: adjInstitution.trim(),
          accountNumber: selectedLiability.accountNumber || '',
          balance: nextRemaining,
          note: nextNote,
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
        displayName: displayName.trim() || 'Pengguna Anamsel',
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

  const handleExport = () => {
    if (transactions.length === 0) {
      showToast('Belum ada transaksi untuk diekspor', 'info');
      return;
    }
    exportTransactionsCSV(transactions);
    showToast('Mutasi CSV berhasil diunduh', 'success');
  };

  const handleExportPDF = (targetMonth?: string) => {
    const monthISO = targetMonth && targetMonth !== 'all' ? targetMonth : currentMonthISO();
    const ok = exportMonthlyReportPDF({
      monthISO,
      currency: profile.currency,
      displayName: user?.displayName || profile.displayName || 'Pengguna ANAMSEL',
      accounts,
      debts,
      goals,
      transactions,
      netWorth,
      totalAset,
      totalKewajiban,
    });
    if (ok) {
      showToast(`Membuka pratinjau PDF (${formatMonthLong(monthISO)})`, 'success');
    } else {
      showToast('Gagal menyiapkan laporan PDF', 'error');
    }
  };

  const handleDownloadFullBackup = () => {
    const payload: ArtaBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: {
        accentColor: profile.accentColor,
        themeMode: profile.themeMode,
        currency: profile.currency,
        monthlyTarget: profile.monthlyTarget,
        compactNumbers: profile.compactNumbers,
      },
      accounts,
      debts,
      transactions,
      categories,
      members,
      recurring,
      budgets,
      goals,
    };
    exportBackupJSON(payload);
    showToast('File backup lengkap (JSON) berhasil diunduh', 'success');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setRestoring(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ArtaBackupPayload;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.accounts)) {
        showToast('Format file backup tidak valid', 'error');
        return;
      }
      await restoreBackupData(parsed);
    } catch {
      showToast('Gagal membaca file backup JSON', 'error');
    } finally {
      setRestoring(false);
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetAllData('empty');
      setResetConfirmOpen(false);
    } finally {
      setResetting(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Pilih file gambar (JPG, PNG, atau WebP)', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 5 MB', 'error');
      return;
    }

    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          try {
            const maxDim = 256;
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
            const targetW = Math.max(1, Math.round((img.width || maxDim) * scale));
            const targetH = Math.max(1, Math.round((img.height || maxDim) * scale));
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('Canvas context unavailable'));
              return;
            }
            ctx.drawImage(img, 0, 0, targetW, targetH);
            let result = canvas.toDataURL('image/jpeg', 0.85);
            if (result.length > FIELD_LIMITS.photoURL) {
              result = canvas.toDataURL('image/jpeg', 0.65);
            }
            resolve(result);
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Failed to load image'));
        };
        img.src = objectUrl;
      });

      if (dataUrl.length > FIELD_LIMITS.photoURL) {
        showToast('Ukuran hasil foto terlalu besar, pilih gambar lain', 'error');
        return;
      }

      setPhotoURL(dataUrl);
      setModalImgFailed(false);
    } catch {
      showToast('Gagal memproses foto profil', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const headerPhotoSrc = profile.photoURL || user?.photoURL || '';
  const showPhoto = Boolean(headerPhotoSrc && !imgFailed);

  const mutasiMonthOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.date.length >= 7) set.add(t.date.slice(0, 7));
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const mutasiAccountOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.accountName) set.add(t.accountName);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  const filteredMutasi = useMemo(() => {
    return transactions.filter((t) => {
      if (mutasiMonth !== 'all' && !t.date.startsWith(mutasiMonth)) return false;
      if (mutasiType !== 'semua' && t.type !== mutasiType) return false;
      if (mutasiAccount !== 'all' && t.accountName !== mutasiAccount) return false;
      return true;
    });
  }, [transactions, mutasiMonth, mutasiType, mutasiAccount]);

  const mutasiIncome = useMemo(
    () => filteredMutasi.filter((t) => t.type === 'pemasukan').reduce((s, t) => s + t.amount, 0),
    [filteredMutasi]
  );

  const mutasiExpense = useMemo(
    () => filteredMutasi.filter((t) => t.type === 'pengeluaran').reduce((s, t) => s + t.amount, 0),
    [filteredMutasi]
  );

  if (activeSubView === 'keamanan') {
    return <SecurityView onBack={closeProfileSubView} />;
  }

  if (activeSubView === 'notifikasi') {
    return <NotificationsSettingsView onBack={closeProfileSubView} />;
  }

  if (activeSubView === 'penyimpanan') {
    const totalStoredItems =
      transactions.length +
      accounts.length +
      debts.length +
      categories.length +
      members.length +
      recurring.length +
      budgets.length +
      goals.length;

    return (
      <div key="subview-penyimpanan" className="max-w-[540px] mx-auto space-y-5 pt-2 pb-6 ios-page-enter">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeProfileSubView}
            aria-label="Kembali"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
          >
            <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportPDF(mutasiMonth)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.1] text-[#F5F5F7] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0 text-[#FF453A]" />
              <span>Laporan PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (filteredMutasi.length === 0) {
                  showToast('Tidak ada mutasi sesuai filter untuk diunduh', 'info');
                  return;
                }
                const suffix = mutasiMonth === 'all' ? todayISO() : mutasiMonth;
                exportTransactionsCSV(filteredMutasi, `anamsel-mutasi-${suffix}.csv`);
                showToast('Mutasi berhasil diunduh', 'success');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl accent-bg text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <IOS27Download className="w-4 h-4 shrink-0" />
              <span>Download Mutasi</span>
            </button>
          </div>
        </div>

        {/* Ringkasan Penyimpanan */}
        <section className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.08] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AppleOSAppIcon name="penyimpanan" sizeClass="w-11 h-11" />
              <div>
                <h2 className="text-base font-semibold text-[#F5F5F7]">Penyimpanan &amp; Mutasi</h2>
                <p className="text-xs text-[#8E8E93] mt-0.5">
                  {isGuestMode ? 'Penyimpanan Lokal Perangkat' : 'Tersinkron Cloud Firestore'}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#0088FF]/15 text-[#0088FF] tabular-nums">
              {totalStoredItems} data
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/[0.06] text-center">
            <div className="rounded-xl bg-[#242426] px-2 py-2">
              <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums">{transactions.length}</p>
              <p className="text-[10px] text-[#8E8E93] mt-0.5">Mutasi</p>
            </div>
            <div className="rounded-xl bg-[#242426] px-2 py-2">
              <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums">{accounts.length}</p>
              <p className="text-[10px] text-[#8E8E93] mt-0.5">Akun/Aset</p>
            </div>
            <div className="rounded-xl bg-[#242426] px-2 py-2">
              <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums">{debts.length}</p>
              <p className="text-[10px] text-[#8E8E93] mt-0.5">Utang/Piutang</p>
            </div>
            <div className="rounded-xl bg-[#242426] px-2 py-2">
              <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums">{budgets.length + categories.length}</p>
              <p className="text-[10px] text-[#8E8E93] mt-0.5">Pos &amp; Batas</p>
            </div>
          </div>
        </section>

        {/* Lihat & Download Mutasi */}
        <section className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.08] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Mutasi Transaksi</h3>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                Lihat riwayat mutasi dan unduh laporan CSV
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openQuickMenu('impor_mutasi')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#34C759]/15 hover:bg-[#34C759]/25 text-[#30D158] text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <IOS27Upload className="w-3.5 h-3.5" />
                <span>Impor</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (filteredMutasi.length === 0) {
                    showToast('Tidak ada mutasi sesuai filter untuk diunduh', 'info');
                    return;
                  }
                  const suffix = mutasiMonth === 'all' ? todayISO() : mutasiMonth;
                  exportTransactionsCSV(filteredMutasi, `anamsel-mutasi-${suffix}.csv`);
                  showToast('Mutasi CSV berhasil diunduh', 'success');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0088FF]/15 hover:bg-[#0088FF]/25 text-[#0088FF] text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <IOS27Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              aria-label="Filter periode mutasi"
              value={mutasiMonth}
              onChange={(e) => setMutasiMonth(e.target.value)}
              className="apple-input w-full rounded-xl px-3 py-2 text-xs sm:text-sm"
            >
              <option value="all" className="bg-[#1C1C1E]">Semua Periode</option>
              {mutasiMonthOptions.map((m) => (
                <option key={m} value={m} className="bg-[#1C1C1E]">
                  {formatMonthLong(m)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter akun mutasi"
              value={mutasiAccount}
              onChange={(e) => setMutasiAccount(e.target.value)}
              className="apple-input w-full rounded-xl px-3 py-2 text-xs sm:text-sm"
            >
              <option value="all" className="bg-[#1C1C1E]">Semua Rekening</option>
              {mutasiAccountOptions.map((acc) => (
                <option key={acc} value={acc} className="bg-[#1C1C1E]">
                  {acc}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.06]">
            {([
              { key: 'semua', label: 'Semua' },
              { key: 'pemasukan', label: 'Pemasukan' },
              { key: 'pengeluaran', label: 'Pengeluaran' },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setMutasiType(tab.key)}
                className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  mutasiType === tab.key
                    ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-[#242426] p-3">
            <div>
              <p className="text-[11px] text-[#8E8E93]">Mutasi Masuk</p>
              <p className="text-xs sm:text-sm font-semibold text-[#30D158] tabular-nums mt-0.5">
                {fmt(mutasiIncome)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#8E8E93]">Mutasi Keluar</p>
              <p className="text-xs sm:text-sm font-semibold text-[#FF453A] tabular-nums mt-0.5">
                {fmt(mutasiExpense)}
              </p>
            </div>
          </div>

          {filteredMutasi.length === 0 ? (
            <div className="rounded-2xl bg-[#242426] px-4 py-8 text-center text-xs text-[#8E8E93]">
              Tidak ada mutasi transaksi yang cocok.
            </div>
          ) : (
            <div className="rounded-2xl bg-[#242426] divide-y divide-white/[0.06] max-h-[290px] overflow-y-auto">
              {filteredMutasi.map((tx) => {
                const isIn = tx.type === 'pemasukan';
                return (
                  <div key={tx.id} className="px-3.5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-[#F5F5F7] truncate">{tx.title}</p>
                      <p className="text-[11px] text-[#8E8E93] truncate mt-0.5">
                        {formatDateID(tx.date)} · {tx.categoryName}
                        {tx.accountName ? ` · ${tx.accountName}` : ''}
                      </p>
                    </div>
                    <span
                      className={`text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        isIn ? 'text-[#30D158]' : 'text-[#F5F5F7]'
                      }`}
                    >
                      {profile.hideBalances
                        ? fmt(tx.amount)
                        : `${isIn ? '+' : '−'}${fmt(tx.amount)}`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Backup & Pulihkan Data */}
        <section className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.08] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <IOS27HardDrive className="w-4 h-4 text-[#0088FF]" />
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Backup &amp; Pemulihan Data</h3>
              <p className="text-xs text-[#8E8E93]">
                Simpan seluruh data keuangan atau pulihkan dari file cadangan
              </p>
            </div>
          </div>

          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleRestoreFile(e)}
            className="sr-only"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadFullBackup}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0088FF]/16 hover:bg-[#0088FF]/25 border border-[#0088FF]/25 text-[#0088FF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <IOS27Download className="w-4 h-4 shrink-0" />
              <span>Backup Data (JSON)</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <IOS27Download className="w-4 h-4 shrink-0 text-[#34C759]" />
              <span>Semua Mutasi (CSV)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleExportPDF(mutasiMonth)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF453A]/12 hover:bg-[#FF453A]/20 border border-[#FF453A]/25 text-[#FF6961] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Cetak / Simpan Laporan Bulanan (PDF)</span>
          </button>

          <button
            type="button"
            disabled={restoring}
            onClick={() => backupInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#242426] hover:bg-white/[0.1] text-[#F5F5F7] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <IOS27Upload className="w-3.5 h-3.5 text-[#5856D6]" />
            <span>{restoring ? 'Memulihkan data...' : 'Pulihkan Data dari File Backup (.json)'}</span>
          </button>
        </section>

        {/* Menu Reset Data */}
        <section className="rounded-[24px] bg-[#1C1C1E] border border-white/[0.08] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <IOS27RotateCcw className="w-4 h-4 text-[#FF453A]" />
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Reset Data</h3>
              <p className="text-xs text-[#8E8E93]">
                Kosongkan seluruh data transaksi, rekening, tabungan, aset, dan anggaran
              </p>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 border border-[#FF453A]/25 text-[#FF453A] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <IOS27Trash className="w-4 h-4 shrink-0" />
              <span>Hapus Semua Data</span>
            </button>
          </div>
        </section>

        {/* Konfirmasi Reset Data */}
        <Modal
          open={resetConfirmOpen}
          onClose={() => setResetConfirmOpen(false)}
          title="Hapus Semua Data?"
          subtitle="Semua transaksi, rekening, tabungan, aset, kewajiban, dan anggaran akan dikosongkan."
          maxWidthClass="max-w-md"
        >
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FF453A]/12 border border-[#FF453A]/25 p-3.5 flex items-start gap-3">
              <IOS27AlertTriangle className="w-5 h-5 text-[#FF453A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#F5F5F7] leading-relaxed">
                Tindakan ini tidak dapat dibatalkan. Disarankan untuk mengunduh Backup Data (JSON) terlebih dahulu sebelum mereset.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs sm:text-sm font-medium text-[#F5F5F7] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={() => void handleConfirmReset()}
                className="px-4 py-2.5 rounded-xl bg-[#FF453A] hover:bg-[#FF453A]/90 text-xs sm:text-sm font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {resetting ? 'Memproses...' : 'Ya, Hapus Semua'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  if (activeSubView) {
    const isLiability = activeSubView === 'kewajiban';
    const items = isLiability ? liabilityAccounts : physicalAssets;
    const totalValue = isLiability ? totalKewajiban : totalAsetFisik;
    const ItemIcon = isLiability ? IOS27CreditCard : IOS27Building;
    const selectedMetrics = selectedLiability ? getLiabilityMetrics(selectedLiability) : null;

    const filteredLiabilities = isLiability
      ? items.filter((item) =>
          liabilityFilter === 'piutang'
            ? item.debtKind === 'piutang'
            : item.debtKind !== 'piutang',
        )
      : items;
    const utangPribadiLiabilities =
      isLiability && liabilityFilter === 'utang'
        ? filteredLiabilities.filter(
            (item) => !isInstallmentLiability(item) && !isAppLoanLiability(item),
          )
        : [];
    const utangAplikasiLiabilities =
      isLiability && liabilityFilter === 'utang'
        ? filteredLiabilities.filter(
            (item) => !isInstallmentLiability(item) && isAppLoanLiability(item),
          )
        : [];
    const paylaterLiabilities =
      isLiability && liabilityFilter === 'utang'
        ? filteredLiabilities.filter((item) => isInstallmentLiability(item))
        : [];
    const filteredDebts = isLiability
      ? debts.filter((d) =>
          liabilityFilter === 'piutang' ? d.kind === 'piutang' : d.kind === 'hutang',
        )
      : [];

    const utangCount = isLiability
      ? liabilityAccounts.filter((a) => a.debtKind !== 'piutang').length +
        debts.filter((d) => d.kind === 'hutang' && d.status === 'aktif').length
      : 0;
    const piutangCount = isLiability
      ? liabilityAccounts.filter((a) => a.debtKind === 'piutang').length +
        debts.filter((d) => d.kind === 'piutang' && d.status === 'aktif').length
      : 0;

    const renderLiabilityGroup = (title: string, groupItems: FinanceAccount[]) => {
      if (groupItems.length === 0) return null;
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93]">
              {title}
            </h3>
            <span className="text-[11px] text-[#8E8E93] tabular-nums">
              {groupItems.length} item
            </span>
          </div>
          <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
            {groupItems.map((item, idx) => {
              const metrics = getLiabilityMetrics(item);
              const isPiutang = metrics.debtKind === 'piutang';
              const isCreditCard = !isPiutang && isCreditCardAccount(item);
              const isCicilan = !isPiutang && !isCreditCard && isInstallmentLiability(item);
              const isAppLoan = !isPiutang && !isCreditCard && !isCicilan && isAppLoanLiability(item);
              const isLast = idx === groupItems.length - 1;
              const {
                tenor: itemParsedTenor,
                monthlyInstallment: itemParsedMonthly,
                productName: itemParsedProduct,
              } = parseLiabilityMetaFromNote(item.note);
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
                  className="relative px-4 py-3.5 hover:bg-white/[0.04] active:bg-white/[0.07] flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <LenderLogo
                      institution={item.institution}
                      size="list"
                      fallbackColor={item.color}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md shrink-0 ${
                            isPiutang
                              ? 'bg-[#30D158]/15 text-[#30D158]'
                              : isCreditCard
                                ? 'bg-[#FF375F]/15 text-[#FF375F]'
                                : isCicilan
                                  ? 'bg-[#0A84FF]/15 text-[#0A84FF]'
                                  : isAppLoan
                                    ? 'bg-[#FF9500]/15 text-[#FF9500]'
                                    : 'bg-[#FF453A]/15 text-[#FF453A]'
                          }`}
                        >
                          {isPiutang
                            ? 'Piutang'
                            : isCreditCard
                              ? 'Kartu Kredit'
                              : isCicilan
                                ? 'Cicilan'
                                : isAppLoan
                                  ? 'Aplikasi'
                                  : 'Pribadi'}
                        </span>
                        <h3 className="text-sm sm:text-[15px] font-semibold text-[#F5F5F7] truncate">
                          {item.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                        {item.institution ||
                          (isCicilan
                            ? 'PayLater / Cicilan'
                            : isAppLoan
                              ? 'Aplikasi Pinjaman'
                              : 'Pribadi')}
                        {isCicilan && itemParsedProduct ? ` · ${itemParsedProduct}` : ''}
                        {itemParsedTenor ? ` · ${itemParsedTenor} bln` : ''}
                        {itemParsedMonthly ? ` · ${fmt(itemParsedMonthly)}/bln` : ''}
                        {metrics.remaining === 0
                          ? ' · Lunas'
                          : item.dueDate
                            ? ` · Tempo ${formatDayMonthID(item.dueDate)}`
                            : ''}
                      </p>
                      <div className="mt-2 h-1.5 w-full max-w-[200px] rounded-full bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden">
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
                    <IOS27ChevronRight className="w-4 h-4 text-[#8E8E93] shrink-0" />
                  </div>

                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-[72px] right-0 border-b border-white/[0.08]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div key={`subview-${activeSubView}`} className="max-w-[540px] mx-auto space-y-5 pt-2 pb-6 ios-page-enter">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeProfileSubView}
            aria-label="Kembali"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
          >
            <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
          </button>

          <button
            type="button"
            onClick={() => openAddSubItem(activeSubView)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl accent-bg text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <IOS27Plus className="w-4 h-4 shrink-0" />
            <span>{isLiability ? 'Tambah Kewajiban' : 'Tambah Aset'}</span>
          </button>
        </div>

        {isLiability ? (
          <section className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLiabilityFilter('utang')}
              aria-pressed={liabilityFilter === 'utang'}
              className={`rounded-2xl bg-[#1C1C1E] p-4 min-w-0 text-left w-full transition-all cursor-pointer ${
                liabilityFilter === 'utang'
                  ? 'ring-1 ring-[#FF453A]/45'
                  : 'opacity-72 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#8E8E93]">Total Utang</p>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-opacity ${
                    liabilityFilter === 'utang' ? 'bg-[#FF453A] opacity-100' : 'bg-[#FF453A]/40 opacity-50'
                  }`}
                />
              </div>
              <p className="text-[clamp(14px,3.8vw,19px)] font-semibold tracking-tight tabular-nums leading-tight mt-1.5 break-words text-[#FF453A]">
                {fmt(totalKewajiban)}
              </p>
              <p className="text-[11px] leading-snug text-[#A1A1A6] mt-1.5">
                {utangCount} item · Mengurangi aset bersih
              </p>
            </button>

            <button
              type="button"
              onClick={() => setLiabilityFilter('piutang')}
              aria-pressed={liabilityFilter === 'piutang'}
              className={`rounded-2xl bg-[#1C1C1E] p-4 min-w-0 text-left w-full transition-all cursor-pointer ${
                liabilityFilter === 'piutang'
                  ? 'ring-1 ring-[#30D158]/45'
                  : 'opacity-72 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#8E8E93]">Total Piutang</p>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-opacity ${
                    liabilityFilter === 'piutang' ? 'bg-[#30D158] opacity-100' : 'bg-[#30D158]/40 opacity-50'
                  }`}
                />
              </div>
              <p className="text-[clamp(14px,3.8vw,19px)] font-semibold tracking-tight tabular-nums leading-tight mt-1.5 break-words text-[#30D158]">
                {fmt(totalPiutang)}
              </p>
              <p className="text-[11px] leading-snug text-[#A1A1A6] mt-1.5">
                {piutangCount} item · Menambah aset bersih
              </p>
            </button>
          </section>
        ) : (
          <section className="rounded-2xl bg-[#1C1C1E] p-5">
            <p className="text-xs font-medium text-[#8E8E93]">Total Aset Fisik</p>
            <p className="text-xl sm:text-[24px] font-semibold tracking-tight tabular-nums mt-1 text-[#1C1C1E] dark:text-white">
              {fmt(totalValue)}
            </p>
            <p className="text-xs text-[#A1A1A6] mt-1">
              {items.length} aset tercatat · Otomatis dihitung ke Aset Bersih
            </p>
          </section>
        )}

        {items.length === 0 && (!isLiability || debts.length === 0) ? (
          <div className="rounded-2xl bg-[#1C1C1E] px-6 py-12 text-center">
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
          <div className="space-y-6">
            {liabilityFilter === 'piutang' ? (
              renderLiabilityGroup('Piutang & Tagihan', filteredLiabilities)
            ) : (
              <>
                {renderLiabilityGroup('Utang Pribadi', utangPribadiLiabilities)}
                {renderLiabilityGroup('Utang Aplikasi', utangAplikasiLiabilities)}
                {renderLiabilityGroup('PayLater / Cicilan', paylaterLiabilities)}
              </>
            )}

            {/* Data Hutang & Piutang Personal */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93]">
                  {liabilityFilter === 'piutang' ? 'Data Piutang Personal' : 'Data Utang Personal'}
                </h3>
                <button
                  type="button"
                  onClick={() => openQuickMenu('hutang_piutang')}
                  className="text-xs font-medium text-[#0088FF] hover:opacity-80 transition-opacity cursor-pointer"
                >
                  + Kelola / Tambah
                </button>
              </div>

              {filteredDebts.length === 0 ? (
                <div className="rounded-2xl bg-[#1C1C1E] px-4 py-6 text-center">
                  <p className="text-xs text-[#8E8E93] mb-3">
                    {liabilityFilter === 'piutang'
                      ? 'Belum ada catatan piutang personal.'
                      : 'Belum ada catatan utang personal.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => openQuickMenu('hutang_piutang')}
                    className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#F5F5F7] transition-colors cursor-pointer"
                  >
                    {liabilityFilter === 'piutang' ? 'Catat Piutang' : 'Catat Utang'}
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
                  {filteredDebts.map((d, idx) => {
                    const remaining = Math.max(0, d.amount - d.paidAmount);
                    const isPaid = d.status === 'lunas' || remaining === 0;
                    const isPiutang = d.kind === 'piutang';
                    const isLast = idx === filteredDebts.length - 1;
                    return (
                      <div
                        key={d.id}
                        className="relative px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <span
                            className="relative overflow-hidden w-11 h-11 flex items-center justify-center shrink-0 text-white"
                            style={{
                              borderRadius: '22.5%',
                              background: isPiutang
                                ? 'linear-gradient(180deg, #34C759 0%, #28A745 100%)'
                                : 'linear-gradient(180deg, #FF9500 0%, #E06A00 100%)',
                              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
                            }}
                          >
                            <IOS27Banknote className="w-5 h-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md shrink-0 ${
                                  isPaid
                                    ? 'bg-white/[0.08] text-[#8E8E93]'
                                    : isPiutang
                                      ? 'bg-[#30D158]/15 text-[#30D158]'
                                      : 'bg-[#FF453A]/15 text-[#FF453A]'
                                }`}
                              >
                                {isPaid ? 'Lunas' : isPiutang ? 'Piutang' : 'Hutang'}
                              </span>
                              <h4 className="text-sm font-semibold text-[#F5F5F7] truncate">
                                {d.personName}
                              </h4>
                            </div>
                            <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                              {d.note || 'Tanpa catatan'} · Tempo {formatDateID(d.dueDate)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <span
                              className={`block text-sm font-semibold tabular-nums ${
                                isPaid
                                  ? 'text-[#8E8E93] line-through'
                                  : isPiutang
                                    ? 'text-[#30D158]'
                                    : 'text-[#FF453A]'
                              }`}
                            >
                              {fmt(isPaid ? d.amount : remaining)}
                            </span>
                            <span className="block text-[11px] text-[#8E8E93] tabular-nums">
                              {isPaid ? 'Selesai' : `Total ${fmt(d.amount)}`}
                            </span>
                          </div>
                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => void recordDebtPayment(d, remaining)}
                              title="Tandai lunas"
                              aria-label={`Tandai ${d.personName} lunas`}
                              className="w-8 h-8 rounded-lg bg-[#30D158]/15 hover:bg-[#30D158]/25 text-[#30D158] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <IOS27CheckCheck className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void deleteDebt(d.id)}
                            title="Hapus"
                            aria-label={`Hapus ${d.personName}`}
                            className="w-8 h-8 rounded-lg bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF453A] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <IOS27Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-[72px] right-0 border-b border-white/[0.08]"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => openEditSubItem(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openEditSubItem(item);
                  }
                }}
                className="rounded-2xl bg-[#1C1C1E] hover:bg-[#242426] active:bg-[#2C2C2E] border border-white/[0.08] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <AssetPhotoThumb
                    photoURL={item.photoURL}
                    name={item.name}
                    color={item.color}
                    FallbackIcon={ItemIcon}
                  />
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
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditSubItem(item);
                    }}
                    aria-label={`Detail & edit ${item.name}`}
                    className="w-8 h-8 rounded-lg bg-[#0088FF]/16 hover:bg-[#0088FF]/26 border border-[#0088FF]/25 text-[#0088FF] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <IOS27Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void deleteAccount(item.id);
                    }}
                    aria-label={`Hapus ${item.name}`}
                    className="w-8 h-8 rounded-lg bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF453A] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <IOS27Trash className="w-3.5 h-3.5" />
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
                {(() => {
                  const headerMeta = parseLiabilityMetaFromNote(selectedLiability.note);
                  return (
                    <>
                      {headerMeta.liabilityType === 'cicilan' && (
                        <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                          <span className="text-[#8E8E93]">Tipe</span>
                          <span className="font-medium text-[#F5F5F7]">PayLater / Cicilan</span>
                        </div>
                      )}
                      {headerMeta.productName && (
                        <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                          <span className="text-[#8E8E93] shrink-0">Nama Barang</span>
                          <span className="font-medium text-[#F5F5F7] text-right truncate">
                            {headerMeta.productName}
                          </span>
                        </div>
                      )}
                    </>
                  );
                })()}
                <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                  <span className="text-[#8E8E93] shrink-0">Nama Barang / Orang</span>
                  <span className="font-medium text-[#F5F5F7] text-right truncate">
                    {selectedLiability.name}
                  </span>
                </div>
                {(() => {
                  const pokokMeta = parseLiabilityMetaFromNote(selectedLiability.note);
                  const hasSeparateRepayment =
                    Boolean(pokokMeta.basePrincipal) &&
                    pokokMeta.basePrincipal !== selectedMetrics.principal;
                  return hasSeparateRepayment ? (
                    <>
                      <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                        <span className="text-[#8E8E93]">Pokok</span>
                        <span className="font-medium text-[#F5F5F7] tabular-nums">
                          {fmt(pokokMeta.basePrincipal!)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                        <span className="text-[#8E8E93]">Jumlah Pelunasan</span>
                        <span className="font-semibold text-[#F5F5F7] tabular-nums">
                          {fmt(selectedMetrics.principal)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                      <span className="text-[#8E8E93]">Pokok</span>
                      <span className="font-semibold text-[#F5F5F7] tabular-nums">
                        {fmt(selectedMetrics.principal)}
                      </span>
                    </div>
                  );
                })()}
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
                    <IOS27Calendar className="w-3.5 h-3.5 text-[#FF3B30]" />
                    <span>Jatuh Tempo</span>
                  </span>
                  <span className="font-medium text-[#F5F5F7] tabular-nums">
                    {selectedMetrics.remaining === 0
                      ? 'Lunas'
                      : selectedLiability.dueDate
                        ? formatDayMonthLongID(selectedLiability.dueDate)
                        : 'Belum diatur'}
                  </span>
                </div>
                {(() => {
                  const detailMeta = parseLiabilityMetaFromNote(selectedLiability.note);
                  const remainingCount =
                    detailMeta.monthlyInstallment && selectedMetrics.remaining > 0
                      ? Math.ceil(selectedMetrics.remaining / detailMeta.monthlyInstallment)
                      : null;
                  return (
                    <>
                      {detailMeta.monthlyInstallment ? (
                        <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                          <span className="text-[#8E8E93]">Cicilan / Bulan</span>
                          <span className="font-semibold text-[#F5F5F7] tabular-nums">
                            {fmt(detailMeta.monthlyInstallment)}
                            {remainingCount ? (
                              <span className="text-[11px] font-normal text-[#8E8E93] ml-1.5">
                                (± {remainingCount}x lagi)
                              </span>
                            ) : null}
                          </span>
                        </div>
                      ) : null}
                      {detailMeta.tenor ? (
                        <div className="flex items-center justify-between px-4 py-2.5 text-xs sm:text-sm gap-3">
                          <span className="text-[#8E8E93]">Tenor</span>
                          <span className="font-medium text-[#F5F5F7] tabular-nums">
                            {detailMeta.tenor} bulan
                          </span>
                        </div>
                      ) : null}
                    </>
                  );
                })()}
              </div>

              {/* Garis Persentase */}
              <div className="rounded-2xl bg-[#242426] border border-white/[0.06] px-4 py-3">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#A1A1A6] font-medium">Persentase Pembayaran</span>
                  <span className="font-semibold text-[#F5F5F7] tabular-nums">
                    {selectedMetrics.pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-black/[0.08] dark:bg-white/[0.08] overflow-hidden">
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
                  <IOS27Banknote className="w-4 h-4 text-[#34C759]" />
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
                  <IOS27PlusCircle className="w-4 h-4 text-[#0088FF]" />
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
                  <IOS27Sliders className="w-4 h-4 text-[#FF9500]" />
                  <span>Sesuaikan Utang/Piutang</span>
                </button>
              </div>

              {/* Tombol Hapus Utama */}
              {!confirmDeleteLiability ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteLiability(true)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF453A] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <IOS27Trash className="w-4 h-4" />
                  <span>
                    Hapus Catatan {selectedMetrics.debtKind === 'piutang' ? 'Piutang' : 'Utang'}
                  </span>
                </button>
              ) : (
                <div className="rounded-xl bg-[#FF453A]/12 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-xs font-medium text-[#FF453A]">
                    Hapus catatan {selectedLiability.name} beserta riwayatnya?
                  </p>
                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteLiability(false)}
                      disabled={savingAction}
                      className="px-3 py-1.5 rounded-lg bg-black/[0.08] dark:bg-white/[0.1] text-xs font-medium text-[#1C1C1E] dark:text-[#F5F5F7] cursor-pointer disabled:opacity-50"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteLiabilityFromDetail()}
                      disabled={savingAction}
                      className="px-3.5 py-1.5 rounded-lg bg-[#FF453A] hover:bg-[#FF3B30] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {savingAction ? 'Menghapus...' : 'Ya, Hapus'}
                    </button>
                  </div>
                </div>
              )}

              {/* Form Bayar */}
              {liabilityAction === 'bayar' && (() => {
                const payMeta = parseLiabilityMetaFromNote(selectedLiability.note);
                const monthly = payMeta.monthlyInstallment || 0;
                const numericPay = Math.max(0, Number(actionAmount.replace(/[^\d.]/g, '')) || 0);
                const remAfter = Math.max(0, selectedMetrics.remaining - numericPay);
                const currentDue = selectedLiability.dueDate || '';
                const willAdvanceMonths =
                  numericPay > 0 && remAfter > 0 && currentDue
                    ? monthly > 0
                      ? numericPay >= monthly
                        ? Math.max(1, Math.min(24, Math.floor(numericPay / monthly)))
                        : 0
                      : 1
                    : 0;
                const nextDuePreview =
                  willAdvanceMonths > 0
                    ? advanceDueDateByMonths(currentDue, willAdvanceMonths)
                    : '';

                return (
                  <form
                    onSubmit={(e) => void handlePayLiability(e)}
                    className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-xs font-semibold text-[#F5F5F7]">Catat Pembayaran Cicilan</p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {monthly > 0 && selectedMetrics.remaining > monthly && (
                          <button
                            type="button"
                            onClick={() => setActionAmount(String(monthly))}
                            className="text-[11px] font-medium px-2 py-1 rounded-lg bg-[#0A84FF]/15 text-[#0A84FF] hover:bg-[#0A84FF]/25 cursor-pointer"
                          >
                            Cicilan ({fmt(monthly)})
                          </button>
                        )}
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
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="pay-amount" className="block text-[11px] text-[#A1A1A6] mb-1">
                          Nominal Bayar (IDR)
                        </label>
                        <CurrencyInput
                          id="pay-amount"
                          min={1}
                          required
                          value={actionAmount}
                          onValueChange={setActionAmount}
                          placeholder="Rp. 0"
                          className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="pay-date" className="block text-[11px] text-[#A1A1A6] mb-1">
                          Tanggal Bayar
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
                    {numericPay > 0 && (
                      <p className="text-[11px] text-[#A1A1A6] rounded-xl bg-black/[0.05] dark:bg-white/[0.05] px-3 py-2">
                        {remAfter === 0
                          ? 'Setelah disimpan, kewajiban ini akan ditandai Lunas.'
                          : nextDuePreview
                            ? `Setelah dibayar, jatuh tempo berikutnya otomatis pindah ke ${formatDayMonthLongID(nextDuePreview)}.`
                            : monthly > 0 && currentDue
                              ? `Nominal kurang dari cicilan bulanan (${fmt(monthly)}), jatuh tempo tetap ${formatDayMonthLongID(currentDue)}.`
                              : `Sisa setelah bayar: ${fmt(remAfter)}.`}
                      </p>
                    )}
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
                );
              })()}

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
                      <CurrencyInput
                        id="add-debt-amount"
                        min={1}
                        required
                        value={actionAmount}
                        onValueChange={setActionAmount}
                        placeholder="Rp. 0"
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
                      <CurrencyInput
                        id="adj-principal"
                        min={0}
                        required
                        value={adjPrincipal}
                        onValueChange={setAdjPrincipal}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="adj-paid" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Sudah Dibayar (IDR)
                      </label>
                      <CurrencyInput
                        id="adj-paid"
                        min={0}
                        required
                        value={adjPaid}
                        onValueChange={setAdjPaid}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="adj-monthly" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Cicilan per Bulan (IDR)
                      </label>
                      <CurrencyInput
                        id="adj-monthly"
                        min={0}
                        value={adjMonthlyInstallment}
                        onValueChange={setAdjMonthlyInstallment}
                        placeholder="Rp. 0"
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="adj-due-day" className="block text-[11px] text-[#A1A1A6] mb-1">
                        Jatuh Tempo (Tanggal & Bulan)
                      </label>
                      <DayMonthPicker
                        idPrefix="adj-due"
                        value={adjDueDate}
                        onChange={setAdjDueDate}
                        compact
                      />
                    </div>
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

                  <div className="flex items-center justify-end gap-2 pt-1">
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
                </form>
              )}

              {/* Riwayat Cicilan */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F7]">
                    <IOS27History className="w-3.5 h-3.5 text-[#5856D6]" />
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

        {/* Modal Tambah Kewajiban / Tambah, Detail & Jual Aset Fisik */}
        <Modal
          open={itemModalOpen}
          onClose={() => {
            setAssetModalMode('form');
            setItemModalOpen(false);
          }}
          title={
            !isLiability && assetModalMode === 'sell'
              ? 'Jual Aset'
              : editingItem
                ? isLiability
                  ? 'Edit Kewajiban'
                  : 'Detail & Edit Aset'
                : isLiability
                  ? 'Tambah Kewajiban'
                  : 'Tambah Aset Fisik'
          }
          subtitle={
            !isLiability && assetModalMode === 'sell'
              ? `Catat hasil penjualan ${editingItem?.name || 'aset'} ke histori pemasukan.`
              : isLiability
                ? 'Catat utang atau piutang beserta nominal pokok dan jatuh tempo.'
                : editingItem
                  ? 'Perbarui foto dan rincian aset, atau jual aset saat sudah dilepas.'
                  : 'Catat emas, properti, kendaraan, atau aset berharga lainnya.'
          }
        >
          {!isLiability && assetModalMode === 'sell' && editingItem ? (
            (() => {
              const numericSellPrice = Math.max(0, Number(sellPrice.replace(/[^\d.]/g, '')) || 0);
              const priceDiff = numericSellPrice - editingItem.balance;
              const isGain = priceDiff > 0;
              const isLoss = priceDiff < 0;
              return (
                <form onSubmit={(e) => void handleConfirmSellAsset(e)} className="space-y-4">
                  <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-3.5 flex items-center gap-3.5">
                    <AssetPhotoThumb
                      photoURL={itemPhotoURL || editingItem.photoURL}
                      name={editingItem.name}
                      color={editingItem.color}
                      FallbackIcon={IOS27Building}
                      className="w-12 h-12"
                      iconClassName="w-5 h-5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F5F5F7] truncate">{editingItem.name}</p>
                      <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                        {editingItem.institution || 'Aset Fisik'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-[#8E8E93]">Nilai Tercatat</p>
                      <p className="text-sm font-semibold tabular-nums text-[#F5F5F7]">
                        {fmt(editingItem.balance)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="sell-asset-price" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                        Harga Jual (IDR)
                      </label>
                      <CurrencyInput
                        id="sell-asset-price"
                        min={1}
                        required
                        value={sellPrice}
                        onValueChange={setSellPrice}
                        placeholder="Rp. 0"
                        className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="sell-asset-date" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                        Tanggal Jual
                      </label>
                      <input
                        id="sell-asset-date"
                        type="date"
                        required
                        value={sellDate}
                        onChange={(e) => setSellDate(e.target.value)}
                        className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  {numericSellPrice > 0 && (
                    <div
                      className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 text-xs ${
                        isGain
                          ? 'bg-[#30D158]/10 border-[#30D158]/25 text-[#30D158]'
                          : isLoss
                            ? 'bg-[#FF453A]/10 border-[#FF453A]/25 text-[#FF453A]'
                            : 'bg-white/[0.04] border-white/[0.08] text-[#A1A1A6]'
                      }`}
                    >
                      <span className="font-medium">
                        {isGain
                          ? 'Potensi Keuntungan'
                          : isLoss
                            ? 'Selisih Rugi'
                            : 'Sesuai Nilai Tercatat'}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {isGain ? '+' : isLoss ? '-' : ''}
                        {fmt(Math.abs(priceDiff))}
                      </span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="sell-asset-account" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                      Masuk ke Rekening / Dompet
                    </label>
                    <select
                      id="sell-asset-account"
                      value={sellTargetAccountId}
                      onChange={(e) => setSellTargetAccountId(e.target.value)}
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      <option value="" className="bg-[#1C1C1E]">Tidak dimasukkan ke rekening</option>
                      {liquidAccounts.map((acc) => (
                        <option key={acc.id} value={acc.id} className="bg-[#1C1C1E]">
                          {acc.name} ({fmt(acc.balance)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sell-asset-note" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                      Catatan Penjualan
                    </label>
                    <input
                      id="sell-asset-note"
                      type="text"
                      maxLength={FIELD_LIMITS.note}
                      value={sellNote}
                      onChange={(e) => setSellNote(e.target.value)}
                      placeholder="Contoh: Pembeli / biaya admin (opsional)"
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <p className="text-[11px] text-[#8E8E93] leading-relaxed">
                    Aset akan dihapus dari daftar aset fisik dan dicatat otomatis sebagai transaksi pemasukan.
                  </p>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setAssetModalMode('form')}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      Kembali
                    </button>
                    <button
                      type="submit"
                      disabled={sellingAsset}
                      className="px-5 py-2.5 rounded-xl bg-[#30D158] hover:bg-[#30D158]/90 text-black text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                    >
                      <IOS27Banknote className="w-4 h-4" />
                      {sellingAsset ? 'Memproses...' : 'Konfirmasi Jual'}
                    </button>
                  </div>
                </form>
              );
            })()
          ) : (
            <form onSubmit={(e) => void handleSaveSubItem(e)} className="space-y-4">
              {isLiability ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    <div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="min-w-0">
                          <label
                            htmlFor="sub-item-status"
                            className="block text-xs font-medium text-[#A1A1A6] mb-1.5"
                          >
                            Status
                          </label>
                          <select
                            id="sub-item-status"
                            value={itemStatusMode}
                            onChange={(e) => {
                              const next = e.target.value === 'berjalan' ? 'berjalan' : 'baru';
                              setItemStatusMode(next);
                              if (next === 'baru') setItemPaidAmount('');
                            }}
                            className="apple-input w-full rounded-xl px-3 py-2.5 text-sm cursor-pointer min-w-0"
                          >
                            <option value="baru">Baru</option>
                            <option value="berjalan">Berjalan</option>
                          </select>
                        </div>
                        <div className="min-w-0">
                          <label
                            htmlFor="sub-item-type"
                            className="block text-xs font-medium text-[#A1A1A6] mb-1.5"
                          >
                            Tipe
                          </label>
                          <select
                            id="sub-item-type"
                            value={itemLiabilityType}
                            onChange={(e) => {
                              const next: LiabilityEntryType =
                                e.target.value === 'cicilan' ? 'cicilan' : 'pinjam';
                              setItemLiabilityType(next);
                              const matched = matchLenderPreset(itemInstitution);
                              if (
                                (next === 'pinjam' && matched?.category === 'paylater') ||
                                (next === 'cicilan' && matched?.category === 'pinjaman')
                              ) {
                                setItemInstitution('');
                              }
                            }}
                            className="apple-input w-full rounded-xl px-3 py-2.5 text-sm cursor-pointer min-w-0"
                          >
                            <option value="pinjam">Pinjam</option>
                            <option value="cicilan">PayLater/Cicilan</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {itemLiabilityType === 'cicilan' && (
                    <div className="ios-animate-in">
                      <label
                        htmlFor="sub-item-product"
                        className="block text-xs font-medium text-[#A1A1A6] mb-1.5"
                      >
                        Nama Barang
                      </label>
                      <input
                        id="sub-item-product"
                        type="text"
                        required
                        maxLength={60}
                        value={itemProductName}
                        onChange={(e) => setItemProductName(e.target.value)}
                        placeholder="Contoh: iPhone 15, Laptop Asus, Kulkas"
                        className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    Foto Aset
                  </label>
                  <input
                    ref={assetPhotoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleAssetPhotoUpload(e)}
                    className="hidden"
                  />
                  <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-3 flex items-center gap-3.5">
                    {itemPhotoURL && !itemPhotoFailed ? (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/[0.14] bg-[#1C1C1E]">
                        <img
                          src={itemPhotoURL}
                          alt={itemName || 'Foto aset'}
                          onError={() => setItemPhotoFailed(true)}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setItemPhotoURL('');
                            setItemPhotoFailed(false);
                          }}
                          aria-label="Hapus foto aset"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-[#FF453A] text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <IOS27X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => assetPhotoInputRef.current?.click()}
                        disabled={uploadingAssetPhoto}
                        aria-label="Unggah foto aset"
                        className="w-16 h-16 rounded-xl shrink-0 border border-dashed border-white/[0.2] bg-white/[0.04] hover:bg-white/[0.08] text-[#A1A1A6] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <IOS27Camera className="w-5 h-5" />
                      </button>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-xs text-[#F5F5F7] font-medium truncate">
                        {itemPhotoURL && !itemPhotoFailed
                          ? 'Foto aset tersimpan'
                          : 'Tambahkan foto bukti atau fisik aset'}
                      </p>
                      <p className="text-[11px] text-[#8E8E93]">
                        JPG, PNG, atau WebP · otomatis dikompres
                      </p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => assetPhotoInputRef.current?.click()}
                          disabled={uploadingAssetPhoto}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.09] hover:bg-white/[0.15] text-xs font-medium text-[#F5F5F7] transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                        >
                          <IOS27Camera className="w-3.5 h-3.5" />
                          {uploadingAssetPhoto
                            ? 'Memproses...'
                            : itemPhotoURL && !itemPhotoFailed
                              ? 'Ganti Foto'
                              : 'Pilih Foto'}
                        </button>
                        {itemPhotoURL && !itemPhotoFailed && (
                          <button
                            type="button"
                            onClick={() => {
                              setItemPhotoURL('');
                              setItemPhotoFailed(false);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FF453A]/14 hover:bg-[#FF453A]/24 text-xs font-medium text-[#FF453A] transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sub-item-name" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    {isLiability
                      ? itemLiabilityType === 'cicilan'
                        ? 'Nama Pihak / Judul (opsional)'
                        : 'Nama Orang / Pihak'
                      : 'Nama Aset'}
                  </label>
                  <input
                    id="sub-item-name"
                    type="text"
                    required={!isLiability || itemLiabilityType !== 'cicilan'}
                    maxLength={FIELD_LIMITS.accountName}
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder={
                      isLiability
                        ? itemLiabilityType === 'cicilan'
                          ? 'Kosongkan untuk pakai Nama Barang'
                          : 'Contoh: Budi / Pinjaman Tunai'
                        : 'Contoh: Emas Antam 25g'
                    }
                    className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="sub-item-inst" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    {isLiability ? 'Sumber / Aplikasi Pinjaman' : 'Institusi / Lokasi'}
                  </label>
                  {isLiability ? (
                    <div>
                      <button
                        id="sub-item-inst"
                        type="button"
                        aria-expanded={lenderDropdownOpen}
                        aria-haspopup="listbox"
                        onClick={() => setLenderDropdownOpen((o) => !o)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-sm flex items-center justify-between gap-2 text-left cursor-pointer min-h-[42px]"
                      >
                        {itemInstitution ? (
                          <span className="flex items-center gap-2.5 min-w-0">
                            <LenderLogo
                              institution={itemInstitution}
                              size="menu"
                              fallbackColor={itemColor}
                            />
                            <span className="truncate text-[#F5F5F7] font-medium">
                              {matchLenderPreset(itemInstitution)?.label || itemInstitution}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[#8E8E93] truncate">Pilih pribadi / aplikasi</span>
                        )}
                        <IOS27ChevronDown
                          className={`w-4 h-4 text-[#8E8E93] shrink-0 transition-transform duration-150 ${
                            lenderDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {lenderDropdownOpen && (
                        <div className="mt-2 rounded-2xl bg-[#242426] border border-white/[0.12] shadow-xl shadow-black/50 overflow-hidden ios-animate-in">
                          <div className="p-2 border-b border-white/[0.08]">
                            <div className="relative">
                              <IOS27Search className="w-3.5 h-3.5 text-[#8E8E93] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="text"
                                value={lenderSearch}
                                onChange={(e) => setLenderSearch(e.target.value)}
                                placeholder={
                                  itemLiabilityType === 'cicilan'
                                    ? 'Cari SPayLater, GoPay Later, Kredivo...'
                                    : 'Cari Pribadi, AdaPundi, SPinjam...'
                                }
                                className="w-full rounded-lg bg-white/[0.06] border border-white/[0.08] pl-8 pr-3 py-1.5 text-xs text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0A84FF]/60"
                              />
                            </div>
                          </div>

                          <div
                            role="listbox"
                            aria-label="Pilih pribadi atau aplikasi cicilan dan pinjaman"
                            className="max-h-[240px] overflow-y-auto divide-y divide-white/[0.06]"
                          >
                            {(() => {
                              const allowedGroups = LENDER_GROUPS.filter((g) =>
                                itemLiabilityType === 'cicilan'
                                  ? g.category !== 'pinjaman'
                                  : g.category !== 'paylater'
                              );
                              const q = lenderSearch.trim().toLowerCase();
                              const matching = LENDER_PRESETS.filter((p) => {
                                if (itemLiabilityType === 'cicilan' && p.category === 'pinjaman') {
                                  return false;
                                }
                                if (itemLiabilityType === 'pinjam' && p.category === 'paylater') {
                                  return false;
                                }
                                if (!q) return true;
                                return (
                                  p.label.toLowerCase().includes(q) ||
                                  p.institution.toLowerCase().includes(q) ||
                                  p.keywords.some((kw) => kw.includes(q))
                                );
                              });

                              if (matching.length === 0) {
                                return (
                                  <div className="px-3 py-4 text-center space-y-2">
                                    <p className="text-xs text-[#8E8E93]">
                                      Aplikasi tidak ditemukan di daftar.
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setItemInstitution(lenderSearch.trim());
                                        setLenderDropdownOpen(false);
                                        setLenderSearch('');
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#F5F5F7] cursor-pointer"
                                    >
                                      Gunakan &ldquo;{lenderSearch.trim()}&rdquo;
                                    </button>
                                  </div>
                                );
                              }

                              return allowedGroups.map((group) => {
                                const groupItems = matching.filter(
                                  (p) => p.category === group.category,
                                );
                                if (groupItems.length === 0) return null;
                                return (
                                  <div key={group.category}>
                                    <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93] bg-black/[0.04] dark:bg-white/[0.03]">
                                      {group.title}
                                    </div>
                                    <div className="divide-y divide-white/[0.05]">
                                      {groupItems.map((lender) => {
                                        const isSelected =
                                          matchLenderPreset(itemInstitution)?.key === lender.key;
                                        return (
                                          <button
                                            key={lender.key}
                                            type="button"
                                            role="option"
                                            aria-selected={isSelected}
                                            onClick={() => {
                                              setItemInstitution(lender.institution);
                                              setItemColor(lender.defaultColor);
                                              if (lender.category === 'pribadi') {
                                                setItemTenor('');
                                              }
                                              setLenderDropdownOpen(false);
                                              setLenderSearch('');
                                            }}
                                            className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors cursor-pointer ${
                                              isSelected
                                                ? 'bg-black/[0.06] dark:bg-white/[0.1] text-[#1C1C1E] dark:text-white'
                                                : 'text-[#F5F5F7] hover:bg-white/[0.06]'
                                            }`}
                                          >
                                            <span className="flex items-center gap-2.5 min-w-0">
                                              <LenderLogo
                                                institution={lender.institution}
                                                size="menu"
                                                fallbackColor={lender.defaultColor}
                                              />
                                              <span className="text-sm font-medium truncate">
                                                {lender.label}
                                              </span>
                                            </span>
                                            {isSelected && (
                                              <IOS27Check className="w-4 h-4 accent-text shrink-0" />
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      id="sub-item-inst"
                      type="text"
                      maxLength={FIELD_LIMITS.institution}
                      value={itemInstitution}
                      onChange={(e) => setItemInstitution(e.target.value)}
                      placeholder="Contoh: Logam Mulia / Jakarta"
                      className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  )}
                </div>
              </div>

              <div className={`grid grid-cols-1 ${isLiability ? 'sm:grid-cols-2' : ''} gap-4`}>
                <div>
                  <label htmlFor="sub-item-bal" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                    {isLiability ? 'Pokok (IDR)' : 'Nilai Perkiraan Saat Ini (IDR)'}
                  </label>
                  <CurrencyInput
                    id="sub-item-bal"
                    min={0}
                    required
                    value={itemBalance}
                    onValueChange={setItemBalance}
                    placeholder="Rp. 0"
                    className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                {isLiability && (() => {
                  const mNum = Math.max(
                    0,
                    Number(itemMonthlyInstallment.replace(/[^\d.]/g, '')) || 0
                  );
                  const tNum = Math.max(0, Number(itemTenor.replace(/\D/g, '')) || 0);
                  const estTotal = mNum > 0 && tNum > 0 ? Math.round(mNum * tNum) : 0;
                  return (
                    <div>
                      <label
                        htmlFor="sub-item-repayment"
                        className="block text-xs font-medium text-[#A1A1A6] mb-1.5"
                      >
                        Jumlah Pelunasan (IDR)
                      </label>
                      <CurrencyInput
                        id="sub-item-repayment"
                        min={0}
                        value={itemRepaymentTotal}
                        onValueChange={setItemRepaymentTotal}
                        placeholder="Rp. 0"
                        className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                      />
                      {estTotal > 0 && !itemRepaymentTotal && (
                        <button
                          type="button"
                          onClick={() => setItemRepaymentTotal(String(estTotal))}
                          className="mt-1.5 text-[11px] font-medium text-[#0A84FF] hover:opacity-80 cursor-pointer"
                        >
                          Pakai estimasi: {fmt(estTotal)}
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>

              {isLiability && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="sub-item-due-day" className="text-xs font-medium text-[#A1A1A6]">
                      Jatuh Tempo (Tanggal & Bulan)
                    </label>
                    <span className="text-[11px] text-[#8E8E93]">Otomatis maju saat dibayar</span>
                  </div>
                  <DayMonthPicker
                    idPrefix="sub-item-due"
                    value={itemDueDate}
                    onChange={setItemDueDate}
                  />
                </div>
              )}

              {isLiability && (() => {
                const pNum = Math.max(0, Number(itemBalance.replace(/[^\d.]/g, '')) || 0);
                const rNum = Math.max(0, Number(itemRepaymentTotal.replace(/[^\d.]/g, '')) || 0);
                const effectiveTotal = rNum > 0 ? rNum : pNum;
                const tNum = Math.max(0, Number(itemTenor.replace(/\D/g, '')) || 0);
                const estMonthly = effectiveTotal > 0 && tNum > 0 ? Math.ceil(effectiveTotal / tNum) : 0;
                const presetTenors = ['1', '2', '3', '6', '9', '12', '18', '24', '36'];
                const tenorOptions =
                  itemTenor && !presetTenors.includes(itemTenor)
                    ? [itemTenor, ...presetTenors].sort((a, b) => Number(a) - Number(b))
                    : presetTenors;
                return (
                  <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)] sm:grid-cols-2 gap-2.5 sm:gap-4 items-start">
                    <div className="min-w-0">
                      <label
                        htmlFor="sub-item-tenor"
                        className="block text-xs font-medium text-[#A1A1A6] mb-1.5 truncate"
                      >
                        Tenor
                      </label>
                      <select
                        id="sub-item-tenor"
                        value={itemTenor}
                        onChange={(e) => setItemTenor(e.target.value)}
                        className="apple-input w-full h-[42px] rounded-xl px-2.5 sm:px-3.5 text-sm cursor-pointer tabular-nums min-w-0"
                      >
                        <option value="">Pilih tenor</option>
                        {tenorOptions.map((m) => (
                          <option key={m} value={m}>
                            {m} Bulan
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="min-w-0">
                      <label
                        htmlFor="sub-item-monthly"
                        className="block text-xs font-medium text-[#A1A1A6] mb-1.5 truncate"
                      >
                        Cicilan per Bulan (IDR)
                      </label>
                      <CurrencyInput
                        id="sub-item-monthly"
                        min={0}
                        value={itemMonthlyInstallment}
                        onValueChange={setItemMonthlyInstallment}
                        placeholder="Rp. 0"
                        className="apple-input w-full h-[42px] rounded-xl px-3 sm:px-3.5 text-sm tabular-nums min-w-0"
                      />
                      {estMonthly > 0 && !itemMonthlyInstallment && (
                        <button
                          type="button"
                          onClick={() => setItemMonthlyInstallment(String(estMonthly))}
                          className="mt-1.5 text-[11px] font-medium text-[#0A84FF] hover:opacity-80 cursor-pointer"
                        >
                          Pakai estimasi: {fmt(estMonthly)}/bln
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {isLiability && itemStatusMode === 'berjalan' && (() => {
                const previewPokok = Math.max(0, Number(itemBalance.replace(/[^\d.]/g, '')) || 0);
                const previewRepayment = Math.max(
                  0,
                  Number(itemRepaymentTotal.replace(/[^\d.]/g, '')) || 0
                );
                const previewTotal = previewRepayment > 0 ? previewRepayment : previewPokok;
                const hasSeparateRepayment = previewRepayment > 0 && previewPokok !== previewRepayment;
                const previewPaid = Math.max(0, Number(itemPaidAmount.replace(/[^\d.]/g, '')) || 0);
                const exceedsTotal = previewPaid > previewTotal;
                const previewRemaining = Math.max(0, previewTotal - previewPaid);
                return (
                  <div className="space-y-3 rounded-2xl bg-[#242426] border border-white/[0.08] p-3.5 ios-animate-in">
                    <div>
                      <label htmlFor="sub-item-paid" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                        Sudah Terbayar (IDR)
                      </label>
                      <CurrencyInput
                        id="sub-item-paid"
                        min={0}
                        value={itemPaidAmount}
                        onValueChange={setItemPaidAmount}
                        placeholder="Rp. 0"
                        className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                      />
                      {exceedsTotal && (
                        <p className="text-[11px] font-medium text-[#FF453A] mt-1.5">
                          Nominal terbayar melebihi{' '}
                          {hasSeparateRepayment ? 'jumlah pelunasan' : 'pokok'} ({fmt(previewTotal)}).
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.05] px-3.5 py-2.5 space-y-1.5 text-xs">
                      {hasSeparateRepayment && (
                        <div className="flex items-center justify-between gap-2 text-[#A1A1A6]">
                          <span>Pokok</span>
                          <span className="tabular-nums font-medium">{fmt(previewPokok)}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 text-[#A1A1A6]">
                        <span>{hasSeparateRepayment ? 'Jumlah Pelunasan' : 'Pokok'}</span>
                        <span className="tabular-nums font-medium">{fmt(previewTotal)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[#A1A1A6]">
                        <span>Sudah Terbayar</span>
                        <span className="tabular-nums font-medium text-[#30D158]">
                          − {fmt(previewPaid)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.08] font-semibold">
                        <span className="text-[#F5F5F7]">Sisa Kewajiban</span>
                        <span
                          className={`tabular-nums ${
                            itemDebtKind === 'piutang' ? 'text-[#30D158]' : 'text-[#FF453A]'
                          }`}
                        >
                          {fmt(previewRemaining)}
                        </span>
                      </div>
                      {(() => {
                        const previewMonthly = Math.max(
                          0,
                          Number(itemMonthlyInstallment.replace(/[^\d.]/g, '')) || 0
                        );
                        if (previewMonthly <= 0 || previewRemaining <= 0) return null;
                        return (
                          <div className="flex items-center justify-between gap-2 text-[#A1A1A6]">
                            <span>Perkiraan Sisa Cicilan</span>
                            <span className="tabular-nums font-medium text-[#F5F5F7]">
                              ± {Math.ceil(previewRemaining / previewMonthly)}x bayar
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                );
              })()}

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
                  placeholder={isLiability ? 'Catatan singkat (opsional)' : 'Kondisi, seri, atau lokasi simpan (opsional)'}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center justify-between gap-2.5 pt-3 flex-wrap">
                {!isLiability && editingItem ? (
                  <button
                    type="button"
                    onClick={handleOpenSellAsset}
                    className="px-4 py-2.5 rounded-xl bg-[#30D158]/16 hover:bg-[#30D158]/26 border border-[#30D158]/30 text-[#30D158] text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <IOS27Banknote className="w-4 h-4" />
                    Jual
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => setItemModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingItem || uploadingAssetPhoto}
                    className="px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {savingItem ? 'Menyimpan...' : editingItem ? 'Simpan' : 'Tambahkan'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </Modal>
      </div>
    );
  }

  return (
    <div className="max-w-[540px] mx-auto space-y-7 pt-2 pb-6">
      {/* Centered Apple Account style Header */}
      <section className="flex flex-col items-center text-center px-4">
        {showPhoto ? (
          <img
            src={headerPhotoSrc}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-20 h-20 rounded-full object-cover bg-[#8E8E93]/40"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-20 h-20 rounded-full bg-gradient-to-b from-[#9EA4B0] to-[#636875] ring-1 ring-white/25 shadow-lg flex items-center justify-center overflow-hidden"
          >
            <IOS27UserRound className="w-14 h-14 text-white translate-y-2" />
          </div>
        )}

        <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-tight text-[#1C1C1E] dark:text-white mt-3.5 leading-tight">
          {profile.displayName}
        </h2>
        <p className="text-[13px] text-[#8E8E93] mt-1">
          {isGuestMode ? 'Mode pratinjau lokal' : user?.email || 'Akun Google tersinkron'}
        </p>
      </section>

      {/* Group 1: Authentic iPhone Settings Icons */}
      <section className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #1E90FF 0%, #007AFF 100%)">
              <UserRound className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Informasi Pribadi"
          onClick={() => setInfoOpen(true)}
        />
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #3CD065 0%, #28B84E 100%)">
              <ShieldCheck className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Masuk & Keamanan"
          value={anyLockEnabled ? 'Aktif' : isGuestMode ? 'Lokal' : 'Google'}
          onClick={() => openProfileSubView('keamanan', 'profil')}
        />
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #FF453A 0%, #E0241A 100%)">
              <Bell className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Notifikasi"
          value={
            notifPermission === 'denied'
              ? 'Diblokir'
              : notifSettings.enabled && notifPermission === 'granted'
                ? 'Aktif'
                : 'Nonaktif'
          }
          onClick={() => openProfileSubView('notifikasi', 'profil')}
        />
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #6E6CEB 0%, #5856D6 100%)">
              <Palette className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Personalisasi"
          value={`${profile.themeMode === 'light' ? 'Terang' : 'Gelap'} · ${profile.currency}`}
          onClick={() => openQuickMenu('personalisasi')}
        />
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #40C4DC 0%, #24A8C2 100%)">
              <Repeat className="w-[17px] h-[17px]" strokeWidth={2.3} />
            </IPhoneSettingsIcon>
          }
          label="Transaksi Otomatis"
          onClick={() => openQuickMenu('otomatis')}
          isLast
        />
      </section>

      {/* Group 2: Authentic iPhone Settings Icons */}
      <section className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #FFA424 0%, #FF8C00 100%)">
              <BookOpen className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Panduan"
          value="Atur"
          onClick={() => openQuickMenu('panduan')}
        />
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #98989D 0%, #7C7C82 100%)">
              <HardDrive className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Penyimpanan"
          value={`${transactions.length} mutasi`}
          onClick={() => openProfileSubView('penyimpanan', 'profil')}
          isLast
        />
      </section>

      {/* Group 3: Feedback row */}
      <section className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        <SettingsRow
          icon={
            <IPhoneSettingsIcon bg="linear-gradient(180deg, #FF4268 0%, #E61E48 100%)">
              <MessageSquareHeart className="w-[17px] h-[17px]" strokeWidth={2.2} />
            </IPhoneSettingsIcon>
          }
          label="Feedback"
          onClick={() => openQuickMenu('feedback')}
          isLast
        />
      </section>

      {/* Standalone Keluar / Masuk Button matching reference */}
      <button
        type="button"
        onClick={() => {
          if (isGuestMode) {
            void signInGoogle();
          } else {
            void signOutUser().then(() => openLoginScreen());
          }
        }}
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
            <label htmlFor="prof-photo" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Foto Profil
            </label>
            <div className="apple-input w-full rounded-xl px-3 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {photoURL && !modalImgFailed ? (
                  <img
                    src={photoURL}
                    alt={displayName || 'Foto Profil'}
                    referrerPolicy="no-referrer"
                    onError={() => setModalImgFailed(true)}
                    className="w-11 h-11 rounded-full object-cover bg-[#8E8E93]/40 shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-11 h-11 rounded-full bg-gradient-to-b from-[#9EA4B0] to-[#636875] ring-1 ring-white/25 flex items-center justify-center overflow-hidden shrink-0"
                  >
                    <IOS27UserRound className="w-7 h-7 text-white translate-y-1" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-[#F5F5F7] truncate">
                    {photoURL && !modalImgFailed ? 'Foto profil terpasang' : 'Belum ada foto profil'}
                  </p>
                  <p className="text-[11px] text-[#8E8E93] truncate">
                    JPG, PNG, atau WebP
                  </p>
                </div>
              </div>

              <input
                ref={photoInputRef}
                id="prof-photo"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => void handlePhotoUpload(e)}
                className="sr-only"
              />

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg accent-bg text-white text-xs font-medium shrink-0 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <IOS27Upload className="w-3.5 h-3.5" />
                <span>{uploadingPhoto ? 'Memproses...' : 'Upload'}</span>
              </button>
            </div>
          </div>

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
              <IOS27Pencil className="absolute right-3.5 w-4 h-4 text-[#0088FF]/75 pointer-events-none" />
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
              <IOS27Pencil className="absolute right-3.5 w-4 h-4 text-[#0088FF]/75 pointer-events-none" />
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
              <IOS27Pencil className="absolute right-3.5 w-4 h-4 text-[#0088FF]/75 pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="prof-target" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
              Target Pengeluaran Bulanan (IDR)
            </label>
            <div className="relative flex items-center">
              <CurrencyInput
                id="prof-target"
                min={0}
                value={monthlyTarget}
                onValueChange={setMonthlyTarget}
                className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm tabular-nums"
              />
              <IOS27Pencil className="absolute right-3.5 w-4 h-4 text-[#0088FF]/75 pointer-events-none" />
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
      <IOS27ChevronRight className="w-4 h-4 text-[#8E8E93] shrink-0" />
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-[62px] right-0 h-px bg-white/[0.08]"
        />
      )}
    </button>
  );
}
