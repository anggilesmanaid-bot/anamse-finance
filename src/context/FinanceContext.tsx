import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentReference,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildDemoDataset,
} from '../data/demoData';
import {
  advanceDate,
  currentMonthISO,
  formatMonthShort,
  sanitizeIdSegment,
  shiftMonthISO,
  todayISO,
} from '../lib/format';
import { isCreditCardAccount } from '../data/bankAccountTypes';
import {
  DATE_REGEX,
  FIELD_LIMITS,
  HEX_COLOR_REGEX,
  MONTH_REGEX,
  type AccentColor,
  type AccountKind,
  type AddTransactionMode,
  type ArtaBackupPayload,
  type BudgetItem,
  type CategoryItem,
  type CurrencyCode,
  type DebtInstallmentAction,
  type DebtInstallmentEntry,
  type DebtItem,
  type DebtKind,
  type FeedbackItem,
  type FeedbackTopic,
  type FinanceAccount,
  type GoalStatus,
  type LiabilityDebtKind,
  type MainTab,
  type MemberItem,
  type ProfileSubView,
  type QuickMenuKey,
  type RecurringFrequency,
  type RecurringItem,
  type SavingsGoal,
  type ThemeMode,
  type TransactionItem,
  type TransactionType,
  type UserProfile,
} from '../types/finance';

export const AUTO_CREDIT_CARD_ACCOUNT_ID = '__credit_card_auto__';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface MonthlyTrendPoint {
  monthKey: string;
  label: string;
  pemasukan: number;
  pengeluaran: number;
  asetBersih: number;
}

interface FinanceContextValue {
  user: User | null;
  authReady: boolean;
  dataLoading: boolean;
  isGuestMode: boolean;
  profile: UserProfile;
  accounts: FinanceAccount[];
  debts: DebtItem[];
  transactions: TransactionItem[];
  categories: CategoryItem[];
  members: MemberItem[];
  recurring: RecurringItem[];
  budgets: BudgetItem[];
  goals: SavingsGoal[];
  feedbackList: FeedbackItem[];
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  addTxModalOpen: boolean;
  addTxInitialMode: AddTransactionMode;
  openAddTxModal: (mode?: AddTransactionMode) => void;
  closeAddTxModal: () => void;
  profileSubView: ProfileSubView | null;
  openProfileSubView: (view: ProfileSubView, returnTab?: MainTab) => void;
  closeProfileSubView: () => void;
  activeQuickMenu: QuickMenuKey | null;
  openQuickMenu: (key: QuickMenuKey | null) => void;
  notificationsOpen: boolean;
  openNotifications: () => void;
  closeNotifications: () => void;
  financeFilterKind: AccountKind | 'semua';
  setFinanceFilterKind: (kind: AccountKind | 'semua') => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;

  // Computed metrics
  totalRekening: number;
  totalTabungan: number;
  totalAsetFisik: number;
  totalPiutang: number;
  totalKewajibanAkun: number;
  totalHutangAktif: number;
  totalKewajiban: number;
  totalAset: number;
  netWorth: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
  getTrendData: (monthsCount: 3 | 6 | 12) => MonthlyTrendPoint[];

  // Auth & profile actions
  signInGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  updatePreferences: (patch: Partial<Pick<UserProfile, 'displayName' | 'email' | 'phoneNumber' | 'photoURL' | 'accentColor' | 'themeMode' | 'hideBalances' | 'compactNumbers' | 'monthlyTarget' | 'currency'>>) => Promise<void>;
  seedDemoData: () => Promise<void>;
  resetAllData: (mode: 'empty' | 'demo') => Promise<void>;
  restoreBackupData: (backup: ArtaBackupPayload) => Promise<void>;

  // CRUD actions
  saveAccount: (payload: Omit<FinanceAccount, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  convertAccountCash: (payload: {
    direction: 'to_cash' | 'to_bank';
    bankAccountId: string;
    cashAccountId?: string;
    amount: number;
  }) => Promise<boolean>;
  transferBetweenAccounts: (payload: {
    sourceAccountId: string;
    targetAccountId: string;
    amount: number;
    adminFee?: number;
    date?: string;
    note?: string;
  }) => Promise<boolean>;
  sellPhysicalAsset: (payload: {
    assetId: string;
    salePrice: number;
    targetAccountId?: string;
    date: string;
    note?: string;
  }) => Promise<boolean>;
  deleteAccount: (id: string) => Promise<void>;
  saveDebt: (payload: Omit<DebtItem, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  recordDebtPayment: (debt: DebtItem, addAmount: number) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  saveTransaction: (payload: Omit<TransactionItem, 'id' | 'ownerId'>, existingId?: string, updateAccountBalance?: boolean, targetAccountId?: string) => Promise<boolean>;
  deleteTransaction: (id: string) => Promise<void>;
  saveCategory: (payload: Omit<CategoryItem, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveMember: (payload: Omit<MemberItem, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  saveRecurring: (payload: Omit<RecurringItem, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  toggleRecurring: (item: RecurringItem) => Promise<void>;
  runRecurringNow: (item: RecurringItem) => Promise<void>;
  deleteRecurring: (id: string) => Promise<void>;
  saveBudget: (payload: Omit<BudgetItem, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  saveGoal: (payload: Omit<SavingsGoal, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  contributeGoal: (goal: SavingsGoal, addAmount: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  importTransactionsBatch: (
    rows: Array<Omit<TransactionItem, 'id' | 'ownerId'>>,
    options?: { updateAccountBalance?: boolean; targetAccountName?: string }
  ) => Promise<boolean>;
  submitFeedback: (rating: number, topic: FeedbackTopic, message: string) => Promise<void>;
}

const DEFAULT_PREFS_KEY = 'arta_ui_prefs_v1';
const LOGO_RED_MIGRATED_KEY = 'arta_logo_red_default_v1';

function readCachedPrefs(): Partial<Pick<UserProfile, 'accentColor' | 'themeMode' | 'hideBalances' | 'compactNumbers' | 'currency'>> {
  try {
    const raw = localStorage.getItem(DEFAULT_PREFS_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeCachedPrefs(prefs: Pick<UserProfile, 'accentColor' | 'themeMode' | 'hideBalances' | 'compactNumbers' | 'currency'>) {
  try {
    localStorage.setItem(DEFAULT_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

function shouldApplyLogoRedDefault(currentAccent?: string): boolean {
  try {
    if (localStorage.getItem(LOGO_RED_MIGRATED_KEY) === '1') return false;
    return !currentAccent || currentAccent === 'blue';
  } catch {
    return false;
  }
}

function markLogoRedMigrated() {
  try {
    localStorage.setItem(LOGO_RED_MIGRATED_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

const createDefaultProfile = (ownerId: string, name?: string | null, email?: string | null): UserProfile => {
  const cached = readCachedPrefs();
  const useLogoRed = shouldApplyLogoRedDefault(cached.accentColor);
  if (!useLogoRed) {
    markLogoRedMigrated();
  }
  return {
    ownerId,
    displayName: (name?.trim() || 'Pengguna Anamsel').slice(0, FIELD_LIMITS.displayName),
    email: email ? email.slice(0, FIELD_LIMITS.email) : undefined,
    accentColor: useLogoRed ? 'red' : ((cached.accentColor as AccentColor) || 'red'),
    themeMode: cached.themeMode === 'light' ? 'light' : 'dark',
    hideBalances: Boolean(cached.hideBalances),
    compactNumbers: Boolean(cached.compactNumbers),
    monthlyTarget: 10000000,
    currency: (cached.currency as CurrencyCode) || 'IDR',
    seeded: false,
  };
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const guestSeed = useMemo(() => buildDemoDataset('guest'), []);

  const [profile, setProfile] = useState<UserProfile>(() => createDefaultProfile('guest', 'Siti Nazila'));
  const [accounts, setAccounts] = useState<FinanceAccount[]>(guestSeed.accounts);
  const [debts, setDebts] = useState<DebtItem[]>(guestSeed.debts);
  const [transactions, setTransactions] = useState<TransactionItem[]>(guestSeed.transactions);
  const [categories, setCategories] = useState<CategoryItem[]>(guestSeed.categories);
  const [members, setMembers] = useState<MemberItem[]>(guestSeed.members);
  const [recurring, setRecurring] = useState<RecurringItem[]>(guestSeed.recurring);
  const [budgets, setBudgets] = useState<BudgetItem[]>(guestSeed.budgets);
  const [goals, setGoals] = useState<SavingsGoal[]>(guestSeed.goals);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);

  const [activeTab, setActiveTabState] = useState<MainTab>('beranda');
  const [addTxModalOpen, setAddTxModalOpen] = useState(false);
  const [addTxInitialMode, setAddTxInitialMode] = useState<AddTransactionMode>('pengeluaran');
  const [profileSubView, setProfileSubView] = useState<ProfileSubView | null>(null);
  const [profileSubViewReturnTab, setProfileSubViewReturnTab] = useState<MainTab>('profil');
  const [activeQuickMenu, setActiveQuickMenu] = useState<QuickMenuKey | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [financeFilterKind, setFinanceFilterKind] = useState<AccountKind | 'semua'>('semua');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const openNotifications = useCallback(() => {
    setNotificationsOpen(true);
  }, []);

  const closeNotifications = useCallback(() => {
    setNotificationsOpen(false);
  }, []);

  const openAddTxModal = useCallback((mode: AddTransactionMode = 'pengeluaran') => {
    setAddTxInitialMode(mode);
    setAddTxModalOpen(true);
  }, []);

  const closeAddTxModal = useCallback(() => {
    setAddTxModalOpen(false);
  }, []);

  const setActiveTab = useCallback((tab: MainTab) => {
    if (tab === 'tambah') {
      setAddTxInitialMode('pengeluaran');
      setAddTxModalOpen(true);
      return;
    }
    setNotificationsOpen(false);
    setProfileSubView(null);
    setProfileSubViewReturnTab('profil');
    setActiveTabState(tab);
  }, []);

  const openProfileSubView = useCallback((view: ProfileSubView, returnTab: MainTab = 'profil') => {
    setNotificationsOpen(false);
    setProfileSubViewReturnTab(returnTab);
    setProfileSubView(view);
    setActiveTabState('profil');
  }, []);

  const closeProfileSubView = useCallback(() => {
    setProfileSubView(null);
    if (profileSubViewReturnTab !== 'profil') {
      setActiveTabState(profileSubViewReturnTab);
    }
    setProfileSubViewReturnTab('profil');
  }, [profileSubViewReturnTab]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Apply accent color & theme mode CSS tokens immediately on root element
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', profile.accentColor);
    root.setAttribute('data-theme', profile.themeMode);
    root.classList.toggle('dark', profile.themeMode === 'dark');
    root.classList.toggle('light', profile.themeMode === 'light');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', profile.themeMode === 'light' ? '#F3F3F6' : '#1B1B1F');
    }
    writeCachedPrefs({
      accentColor: profile.accentColor,
      themeMode: profile.themeMode,
      hideBalances: profile.hideBalances,
      compactNumbers: profile.compactNumbers,
      currency: profile.currency,
    });
  }, [profile.accentColor, profile.themeMode, profile.hideBalances, profile.compactNumbers, profile.currency]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;
  const isGuestMode = !uid;

  // Ensure user profile doc exists and subscribe to private user collections
  useEffect(() => {
    if (!authReady) return;

    if (!uid) {
      const demo = buildDemoDataset('guest');
      setProfile(createDefaultProfile('guest', 'Siti Nazila'));
      setAccounts(demo.accounts);
      setDebts(demo.debts);
      setTransactions(demo.transactions);
      setCategories(demo.categories);
      setMembers(demo.members);
      setRecurring(demo.recurring);
      setBudgets(demo.budgets);
      setGoals(demo.goals);
      setFeedbackList([]);
      setDataLoading(false);
      return;
    }

    let cancelled = false;
    setDataLoading(true);
    const userDocRef = doc(db, 'users', uid);

    // Ensure profile exists once per sign-in
    (async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;
        if (snap.exists()) {
          const d = snap.data();
          const rawAccent = typeof d.accentColor === 'string' ? d.accentColor : undefined;
          const migrateToLogoRed = shouldApplyLogoRedDefault(rawAccent);
          const resolvedAccent: AccentColor = migrateToLogoRed ? 'red' : ((rawAccent as AccentColor) || 'red');
          markLogoRedMigrated();
          setProfile({
            ownerId: uid,
            displayName: String(d.displayName || user?.displayName || 'Pengguna Anamsel'),
            email: typeof d.email === 'string' ? d.email : user?.email || undefined,
            phoneNumber: typeof d.phoneNumber === 'string' ? d.phoneNumber : undefined,
            photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
            accentColor: resolvedAccent,
            themeMode: d.themeMode === 'light' ? 'light' : 'dark',
            hideBalances: Boolean(d.hideBalances),
            compactNumbers: Boolean(d.compactNumbers),
            monthlyTarget: Number(d.monthlyTarget || 0),
            currency: (d.currency as CurrencyCode) || 'IDR',
            seeded: Boolean(d.seeded),
          });
          if (migrateToLogoRed) {
            void updateDoc(userDocRef, { accentColor: 'red', updatedAt: serverTimestamp() }).catch(() => {});
          }
        } else {
          markLogoRedMigrated();
          const initial = createDefaultProfile(uid, user?.displayName, user?.email);
          const payload: Record<string, unknown> = {
            ownerId: uid,
            displayName: initial.displayName,
            accentColor: initial.accentColor,
            themeMode: initial.themeMode,
            hideBalances: initial.hideBalances,
            compactNumbers: initial.compactNumbers,
            monthlyTarget: initial.monthlyTarget,
            currency: initial.currency,
            seeded: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (initial.email) payload.email = initial.email;
          await setDoc(userDocRef, payload);
          if (!cancelled) setProfile(initial);
        }
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    })();

    const unsubs: (() => void)[] = [];

    const bindCollection = <T,>(
      subName: string,
      maxItems: number,
      onData: (items: T[]) => void,
      mapper: (id: string, data: Record<string, unknown>) => T
    ) => {
      const path = `users/${uid}/${subName}`;
      const q = query(collection(db, path), where('ownerId', '==', uid), limit(maxItems));
      const unsub = onSnapshot(
        q,
        (snapshot) => {
          onData(snapshot.docs.map((docSnap) => mapper(docSnap.id, docSnap.data() as Record<string, unknown>)));
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      );
      unsubs.push(unsub);
    };

    bindCollection<FinanceAccount>('accounts', 60, setAccounts, (id, d) => {
      const acc: FinanceAccount = {
        id,
        ownerId: String(d.ownerId),
        kind: (d.kind as AccountKind) || 'rekening',
        name: String(d.name || ''),
        institution: String(d.institution || ''),
        accountNumber: typeof d.accountNumber === 'string' ? d.accountNumber : '',
        balance: Number(d.balance || 0),
        note: String(d.note || ''),
        color: String(d.color || '#0A84FF'),
      };
      if (typeof d.photoURL === 'string' && d.photoURL.length > 0 && d.photoURL.length <= FIELD_LIMITS.photoURL) {
        acc.photoURL = d.photoURL;
      }
      if (d.debtKind === 'utang' || d.debtKind === 'piutang') {
        acc.debtKind = d.debtKind as LiabilityDebtKind;
      }
      if (typeof d.principalAmount === 'number') {
        acc.principalAmount = Number(d.principalAmount);
      }
      if (typeof d.paidAmount === 'number') {
        acc.paidAmount = Number(d.paidAmount);
      }
      if (typeof d.dueDate === 'string') {
        acc.dueDate = d.dueDate;
      }
      if (Array.isArray(d.installmentHistory)) {
        acc.installmentHistory = d.installmentHistory.slice(0, 30).map((raw, idx) => {
          const entry = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
          const action: DebtInstallmentAction =
            entry.action === 'bayar' || entry.action === 'tambah' || entry.action === 'sesuaikan'
              ? entry.action
              : 'sesuaikan';
          return {
            id: String(entry.id || `hist_${idx}`),
            action,
            amount: Number(entry.amount || 0),
            date: String(entry.date || ''),
            note: String(entry.note || ''),
            balanceAfter: Number(entry.balanceAfter || 0),
          };
        });
      }
      return acc;
    });

    bindCollection<DebtItem>('debts', 80, setDebts, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      kind: (d.kind as DebtKind) || 'piutang',
      personName: String(d.personName || ''),
      amount: Number(d.amount || 0),
      paidAmount: Number(d.paidAmount || 0),
      dueDate: String(d.dueDate || ''),
      status: (d.status as DebtItem['status']) || 'aktif',
      note: String(d.note || ''),
    }));

    bindCollection<TransactionItem>('transactions', 200, (items) => {
      items.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
      setTransactions(items);
    }, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      type: (d.type as TransactionType) || 'pengeluaran',
      title: String(d.title || ''),
      amount: Number(d.amount || 0),
      categoryName: String(d.categoryName || ''),
      accountName: String(d.accountName || ''),
      memberName: String(d.memberName || ''),
      date: String(d.date || ''),
      note: String(d.note || ''),
    }));

    bindCollection<CategoryItem>('categories', 60, setCategories, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      name: String(d.name || ''),
      type: (d.type as TransactionType) || 'pengeluaran',
      icon: String(d.icon || 'Tag'),
      color: String(d.color || '#0A84FF'),
    }));

    bindCollection<MemberItem>('members', 30, setMembers, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      name: String(d.name || ''),
      relation: String(d.relation || ''),
      monthlyAllowance: Number(d.monthlyAllowance || 0),
    }));

    bindCollection<RecurringItem>('recurring', 40, setRecurring, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      title: String(d.title || ''),
      type: (d.type as TransactionType) || 'pengeluaran',
      amount: Number(d.amount || 0),
      categoryName: String(d.categoryName || ''),
      accountName: String(d.accountName || ''),
      frequency: (d.frequency as RecurringFrequency) || 'bulanan',
      nextDate: String(d.nextDate || ''),
      active: Boolean(d.active),
    }));

    bindCollection<BudgetItem>('budgets', 50, setBudgets, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      categoryName: String(d.categoryName || ''),
      limitAmount: Number(d.limitAmount || 0),
      month: String(d.month || currentMonthISO()),
    }));

    bindCollection<SavingsGoal>('goals', 40, (items) => {
      items.sort((a, b) => a.status.localeCompare(b.status) || a.targetDate.localeCompare(b.targetDate));
      setGoals(items);
    }, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      name: String(d.name || ''),
      targetAmount: Number(d.targetAmount || 0),
      currentAmount: Number(d.currentAmount || 0),
      targetDate: String(d.targetDate || todayISO()),
      accountName: String(d.accountName || ''),
      color: String(d.color || '#30D158'),
      status: (d.status === 'tercapai' ? 'tercapai' : 'aktif') as GoalStatus,
      note: String(d.note || ''),
    }));

    bindCollection<FeedbackItem>('feedback', 30, setFeedbackList, (id, d) => ({
      id,
      ownerId: String(d.ownerId),
      rating: Number(d.rating || 5),
      topic: (d.topic as FeedbackTopic) || 'fitur',
      message: String(d.message || ''),
    }));

    return () => {
      cancelled = true;
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, uid, user?.displayName, user?.email]);

  // Auth actions
  const signInGoogle = useCallback(async (): Promise<boolean> => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk dengan akun Google', 'success');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Gagal masuk dengan Google. Silakan coba lagi.', 'error');
      }
      return false;
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      showToast('Berhasil keluar dari akun', 'info');
    } catch {
      showToast('Gagal keluar dari akun', 'error');
    }
  }, [showToast]);

  const updatePreferences = useCallback(
    async (
      patch: Partial<
        Pick<UserProfile, 'displayName' | 'email' | 'phoneNumber' | 'photoURL' | 'accentColor' | 'themeMode' | 'hideBalances' | 'compactNumbers' | 'monthlyTarget' | 'currency'>
      >
    ) => {
      const next: UserProfile = {
        ...profile,
        ...patch,
        themeMode: (patch.themeMode ?? profile.themeMode) === 'light' ? 'light' : 'dark',
        displayName: (patch.displayName ?? profile.displayName).trim().slice(0, FIELD_LIMITS.displayName) || 'Pengguna Anamsel',
        email: patch.email !== undefined ? patch.email.trim().slice(0, FIELD_LIMITS.email) : profile.email,
        phoneNumber: patch.phoneNumber !== undefined ? patch.phoneNumber.trim().slice(0, FIELD_LIMITS.phoneNumber) : profile.phoneNumber,
        photoURL: patch.photoURL !== undefined ? patch.photoURL.trim().slice(0, FIELD_LIMITS.photoURL) : profile.photoURL,
        monthlyTarget: Math.max(0, Number(patch.monthlyTarget ?? profile.monthlyTarget) || 0),
      };
      setProfile(next);

      if (!uid) return;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, path), {
          displayName: next.displayName,
          email: next.email || '',
          phoneNumber: next.phoneNumber || '',
          photoURL: next.photoURL || '',
          accentColor: next.accentColor,
          themeMode: next.themeMode,
          hideBalances: next.hideBalances,
          compactNumbers: next.compactNumbers,
          monthlyTarget: next.monthlyTarget,
          currency: next.currency,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [profile, uid]
  );

  // Explicit user-triggered demo seeding for signed-in accounts
  const seedDemoData = useCallback(async () => {
    if (!uid) {
      showToast('Mode pratinjau sudah menampilkan data contoh', 'info');
      return;
    }
    const demo = buildDemoDataset(uid);
    const batch = writeBatch(db);
    try {
      demo.accounts.slice(0, 8).forEach((item) => {
        const docPayload: Record<string, unknown> = {
          ownerId: uid,
          kind: item.kind,
          name: item.name,
          institution: item.institution,
          accountNumber: (item.accountNumber || '').replace(/[^0-9\s-]/g, '').slice(0, FIELD_LIMITS.accountNumber),
          balance: item.balance,
          note: item.note,
          color: item.color,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (item.debtKind) docPayload.debtKind = item.debtKind;
        if (typeof item.principalAmount === 'number') docPayload.principalAmount = item.principalAmount;
        if (typeof item.paidAmount === 'number') docPayload.paidAmount = item.paidAmount;
        if (typeof item.dueDate === 'string') docPayload.dueDate = item.dueDate;
        if (Array.isArray(item.installmentHistory)) {
          docPayload.installmentHistory = item.installmentHistory.slice(0, 30);
        }
        batch.set(doc(db, `users/${uid}/accounts`, item.id), docPayload);
      });
      demo.debts.slice(0, 3).forEach((item) => {
        batch.set(doc(db, `users/${uid}/debts`, item.id), {
          ownerId: uid,
          kind: item.kind,
          personName: item.personName,
          amount: item.amount,
          paidAmount: item.paidAmount,
          dueDate: item.dueDate,
          status: item.status,
          note: item.note,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      demo.categories.slice(0, 8).forEach((item) => {
        batch.set(doc(db, `users/${uid}/categories`, item.id), {
          ownerId: uid,
          name: item.name,
          type: item.type,
          icon: item.icon,
          color: item.color,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      demo.members.slice(0, 3).forEach((item) => {
        batch.set(doc(db, `users/${uid}/members`, item.id), {
          ownerId: uid,
          name: item.name,
          relation: item.relation,
          monthlyAllowance: item.monthlyAllowance,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      demo.recurring.slice(0, 3).forEach((item) => {
        batch.set(doc(db, `users/${uid}/recurring`, item.id), {
          ownerId: uid,
          title: item.title,
          type: item.type,
          amount: item.amount,
          categoryName: item.categoryName,
          accountName: item.accountName,
          frequency: item.frequency,
          nextDate: item.nextDate,
          active: item.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      demo.budgets.slice(0, 4).forEach((item) => {
        batch.set(doc(db, `users/${uid}/budgets`, item.id), {
          ownerId: uid,
          categoryName: item.categoryName,
          limitAmount: item.limitAmount,
          month: item.month,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      demo.goals.slice(0, 3).forEach((item) => {
        batch.set(doc(db, `users/${uid}/goals`, item.id), {
          ownerId: uid,
          name: item.name,
          targetAmount: item.targetAmount,
          currentAmount: item.currentAmount,
          targetDate: item.targetDate,
          accountName: item.accountName,
          color: item.color,
          status: item.status,
          note: item.note,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      demo.transactions.slice(0, 10).forEach((item) => {
        batch.set(doc(db, `users/${uid}/transactions`, item.id), {
          ownerId: uid,
          type: item.type,
          title: item.title,
          amount: item.amount,
          categoryName: item.categoryName,
          accountName: item.accountName,
          memberName: item.memberName,
          date: item.date,
          note: item.note,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      batch.update(doc(db, 'users', uid), { seeded: true, updatedAt: serverTimestamp() });
      await batch.commit();
      setProfile((p) => ({ ...p, seeded: true }));
      showToast('Data contoh berhasil dimuat ke akun Anda', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  }, [uid, showToast]);

  const clearFirestoreUserCollections = useCallback(async (targetUid: string) => {
    const subcollections = [
      'accounts',
      'debts',
      'transactions',
      'categories',
      'members',
      'recurring',
      'budgets',
      'goals',
      'feedback',
    ];
    const refsToDelete: DocumentReference[] = [];
    for (const sub of subcollections) {
      const path = `users/${targetUid}/${sub}`;
      const snap = await getDocs(query(collection(db, path), where('ownerId', '==', targetUid)));
      snap.forEach((d) => refsToDelete.push(d.ref));
    }
    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(db);
      refsToDelete.slice(i, i + 400).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }
  }, []);

  const resetAllData = useCallback(
    async (mode: 'empty' | 'demo') => {
      if (!uid) {
        if (mode === 'empty') {
          setAccounts([]);
          setDebts([]);
          setTransactions([]);
          setCategories([]);
          setMembers([]);
          setRecurring([]);
          setBudgets([]);
          setGoals([]);
          setFeedbackList([]);
          setProfile((p) => ({ ...p, seeded: false }));
          showToast('Semua data keuangan berhasil direset menjadi kosong', 'info');
        } else {
          const demo = buildDemoDataset('guest');
          setAccounts(demo.accounts);
          setDebts(demo.debts);
          setTransactions(demo.transactions);
          setCategories(demo.categories);
          setMembers(demo.members);
          setRecurring(demo.recurring);
          setBudgets(demo.budgets);
          setGoals(demo.goals);
          setFeedbackList([]);
          setProfile((p) => ({ ...p, seeded: true }));
          showToast('Data berhasil direset ke data contoh awal', 'success');
        }
        return;
      }

      try {
        await clearFirestoreUserCollections(uid);
        if (mode === 'empty') {
          await updateDoc(doc(db, 'users', uid), { seeded: false, updatedAt: serverTimestamp() });
          setProfile((p) => ({ ...p, seeded: false }));
          showToast('Semua data akun berhasil direset menjadi kosong', 'info');
        } else {
          await seedDemoData();
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [uid, clearFirestoreUserCollections, seedDemoData, showToast]
  );

  const restoreBackupData = useCallback(
    async (backup: ArtaBackupPayload) => {
      const targetOwner = uid || 'guest';
      const fallbackDate = currentMonthISO() + '-01';

      const nextAccounts: FinanceAccount[] = (Array.isArray(backup.accounts) ? backup.accounts : [])
        .slice(0, 60)
        .filter((a) => a && typeof a.name === 'string' && a.name.trim().length > 0)
        .map((a, idx) => {
          const kind: AccountKind =
            a.kind === 'rekening' || a.kind === 'tabungan' || a.kind === 'aset_fisik' || a.kind === 'kewajiban'
              ? a.kind
              : 'rekening';
          const out: FinanceAccount = {
            id: sanitizeIdSegment(`acc_${idx}`),
            ownerId: targetOwner,
            kind,
            name: String(a.name).trim().slice(0, FIELD_LIMITS.accountName),
            institution: String(a.institution || '').trim().slice(0, FIELD_LIMITS.institution),
            accountNumber: String(a.accountNumber || '').replace(/[^0-9\s-]/g, '').trim().slice(0, FIELD_LIMITS.accountNumber),
            balance: Math.max(0, Number(a.balance) || 0),
            note: String(a.note || '').trim().slice(0, FIELD_LIMITS.note),
            color: HEX_COLOR_REGEX.test(String(a.color || '')) ? String(a.color) : '#0A84FF',
          };
          if (a.debtKind === 'utang' || a.debtKind === 'piutang') out.debtKind = a.debtKind;
          if (typeof a.principalAmount === 'number' && Number.isFinite(a.principalAmount)) {
            out.principalAmount = Math.max(0, a.principalAmount);
          }
          if (typeof a.paidAmount === 'number' && Number.isFinite(a.paidAmount)) {
            out.paidAmount = Math.max(0, a.paidAmount);
          }
          if (typeof a.dueDate === 'string' && DATE_REGEX.test(a.dueDate)) {
            out.dueDate = a.dueDate;
          }
          if (Array.isArray(a.installmentHistory)) {
            out.installmentHistory = a.installmentHistory.slice(0, 30);
          }
          return out;
        });

      const nextDebts: DebtItem[] = (Array.isArray(backup.debts) ? backup.debts : [])
        .slice(0, 80)
        .filter((d) => d && typeof d.personName === 'string' && d.personName.trim().length > 0)
        .map((d, idx) => {
          const amount = Math.max(1, Number(d.amount) || 1);
          const paidAmount = Math.min(amount, Math.max(0, Number(d.paidAmount) || 0));
          return {
            id: sanitizeIdSegment(`debt_${idx}`),
            ownerId: targetOwner,
            kind: d.kind === 'hutang' ? 'hutang' : 'piutang',
            personName: String(d.personName).trim().slice(0, FIELD_LIMITS.personName),
            amount,
            paidAmount,
            dueDate: DATE_REGEX.test(String(d.dueDate || '')) ? String(d.dueDate) : fallbackDate,
            status: d.status === 'lunas' || paidAmount >= amount ? 'lunas' : 'aktif',
            note: String(d.note || '').trim().slice(0, FIELD_LIMITS.note),
          };
        });

      const nextTransactions: TransactionItem[] = (Array.isArray(backup.transactions) ? backup.transactions : [])
        .slice(0, 200)
        .filter((t) => t && typeof t.title === 'string' && t.title.trim().length > 0)
        .map((t, idx) => ({
          id: sanitizeIdSegment(`tx_${idx}`),
          ownerId: targetOwner,
          type: t.type === 'pemasukan' ? 'pemasukan' : 'pengeluaran',
          title: String(t.title).trim().slice(0, FIELD_LIMITS.txTitle),
          amount: Math.max(1, Number(t.amount) || 1),
          categoryName: String(t.categoryName || 'Lainnya').trim().slice(0, FIELD_LIMITS.categoryName) || 'Lainnya',
          accountName: String(t.accountName || '').trim().slice(0, FIELD_LIMITS.accountName),
          memberName: String(t.memberName || '').trim().slice(0, FIELD_LIMITS.memberName),
          date: DATE_REGEX.test(String(t.date || '')) ? String(t.date) : fallbackDate,
          note: String(t.note || '').trim().slice(0, FIELD_LIMITS.note),
        }));

      const nextCategories: CategoryItem[] = (Array.isArray(backup.categories) ? backup.categories : [])
        .slice(0, 60)
        .filter((c) => c && typeof c.name === 'string' && c.name.trim().length > 0)
        .map((c, idx) => ({
          id: sanitizeIdSegment(`cat_${idx}`),
          ownerId: targetOwner,
          name: String(c.name).trim().slice(0, FIELD_LIMITS.categoryName),
          type: c.type === 'pemasukan' ? 'pemasukan' : 'pengeluaran',
          icon: String(c.icon || 'Tag').trim().slice(0, 40) || 'Tag',
          color: HEX_COLOR_REGEX.test(String(c.color || '')) ? String(c.color) : '#0A84FF',
        }));

      const nextMembers: MemberItem[] = (Array.isArray(backup.members) ? backup.members : [])
        .slice(0, 30)
        .filter((m) => m && typeof m.name === 'string' && m.name.trim().length > 0)
        .map((m, idx) => ({
          id: sanitizeIdSegment(`mem_${idx}`),
          ownerId: targetOwner,
          name: String(m.name).trim().slice(0, FIELD_LIMITS.memberName),
          relation: String(m.relation || 'Keluarga').trim().slice(0, FIELD_LIMITS.relation) || 'Keluarga',
          monthlyAllowance: Math.max(0, Number(m.monthlyAllowance) || 0),
        }));

      const nextRecurring: RecurringItem[] = (Array.isArray(backup.recurring) ? backup.recurring : [])
        .slice(0, 40)
        .filter((r) => r && typeof r.title === 'string' && r.title.trim().length > 0)
        .map((r, idx) => ({
          id: sanitizeIdSegment(`rec_${idx}`),
          ownerId: targetOwner,
          title: String(r.title).trim().slice(0, FIELD_LIMITS.recurringTitle),
          type: r.type === 'pemasukan' ? 'pemasukan' : 'pengeluaran',
          amount: Math.max(1, Number(r.amount) || 1),
          categoryName: String(r.categoryName || 'Lainnya').trim().slice(0, FIELD_LIMITS.categoryName) || 'Lainnya',
          accountName: String(r.accountName || '').trim().slice(0, FIELD_LIMITS.accountName),
          frequency:
            r.frequency === 'harian' || r.frequency === 'mingguan' || r.frequency === 'bulanan' || r.frequency === 'tahunan'
              ? r.frequency
              : 'bulanan',
          nextDate: DATE_REGEX.test(String(r.nextDate || '')) ? String(r.nextDate) : fallbackDate,
          active: Boolean(r.active),
        }));

      const nextBudgets: BudgetItem[] = (Array.isArray(backup.budgets) ? backup.budgets : [])
        .slice(0, 50)
        .filter((b) => b && typeof b.categoryName === 'string' && b.categoryName.trim().length > 0)
        .map((b, idx) => ({
          id: sanitizeIdSegment(`bdg_${idx}`),
          ownerId: targetOwner,
          categoryName: String(b.categoryName).trim().slice(0, FIELD_LIMITS.categoryName),
          limitAmount: Math.max(1, Number(b.limitAmount) || 1),
          month: MONTH_REGEX.test(String(b.month || '')) ? String(b.month) : currentMonthISO(),
        }));

      const nextGoals: SavingsGoal[] = (Array.isArray(backup.goals) ? backup.goals : [])
        .slice(0, 40)
        .filter((g) => g && typeof g.name === 'string' && g.name.trim().length > 0)
        .map((g, idx) => {
          const targetAmount = Math.max(1, Number(g.targetAmount) || 1);
          const currentAmount = Math.min(targetAmount, Math.max(0, Number(g.currentAmount) || 0));
          return {
            id: sanitizeIdSegment(`goal_${idx}`),
            ownerId: targetOwner,
            name: String(g.name).trim().slice(0, FIELD_LIMITS.goalName),
            targetAmount,
            currentAmount,
            targetDate: DATE_REGEX.test(String(g.targetDate || '')) ? String(g.targetDate) : fallbackDate,
            accountName: String(g.accountName || '').trim().slice(0, FIELD_LIMITS.accountName),
            color: HEX_COLOR_REGEX.test(String(g.color || '')) ? String(g.color) : '#30D158',
            status: g.status === 'tercapai' || currentAmount >= targetAmount ? 'tercapai' : 'aktif',
            note: String(g.note || '').trim().slice(0, FIELD_LIMITS.note),
          };
        });

      if (!uid) {
        setAccounts(nextAccounts);
        setDebts(nextDebts);
        setTransactions(nextTransactions.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)));
        setCategories(nextCategories);
        setMembers(nextMembers);
        setRecurring(nextRecurring);
        setBudgets(nextBudgets);
        setGoals(nextGoals);
        if (backup.profile) {
          await updatePreferences(backup.profile);
        }
        showToast('Data berhasil dipulihkan dari file backup', 'success');
        return;
      }

      try {
        await clearFirestoreUserCollections(uid);
        const writes: Array<{ ref: DocumentReference; data: Record<string, unknown> }> = [];

        nextAccounts.forEach((item) => {
          const payload: Record<string, unknown> = {
            ownerId: uid,
            kind: item.kind,
            name: item.name,
            institution: item.institution,
            accountNumber: item.accountNumber || '',
            balance: item.balance,
            note: item.note,
            color: item.color,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (typeof item.photoURL === 'string' && item.photoURL.length <= FIELD_LIMITS.photoURL) {
            payload.photoURL = item.photoURL;
          }
          if (item.debtKind) payload.debtKind = item.debtKind;
          if (typeof item.principalAmount === 'number') payload.principalAmount = item.principalAmount;
          if (typeof item.paidAmount === 'number') payload.paidAmount = item.paidAmount;
          if (item.dueDate) payload.dueDate = item.dueDate;
          if (item.installmentHistory) payload.installmentHistory = item.installmentHistory;
          writes.push({ ref: doc(db, `users/${uid}/accounts`, item.id), data: payload });
        });
        nextDebts.forEach((item) =>
          writes.push({
            ref: doc(db, `users/${uid}/debts`, item.id),
            data: { ...item, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          })
        );
        nextTransactions.forEach((item) =>
          writes.push({
            ref: doc(db, `users/${uid}/transactions`, item.id),
            data: { ...item, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          })
        );
        nextCategories.forEach((item) =>
          writes.push({
            ref: doc(db, `users/${uid}/categories`, item.id),
            data: { ...item, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          })
        );
        nextMembers.forEach((item) =>
          writes.push({
            ref: doc(db, `users/${uid}/members`, item.id),
            data: { ...item, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          })
        );
        nextRecurring.forEach((item) =>
          writes.push({
            ref: doc(db, `users/${uid}/recurring`, item.id),
            data: { ...item, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          })
        );
        nextBudgets.forEach((item) =>
          writes.push({
            ref: doc(db, `users/${uid}/budgets`, item.id),
            data: { ...item, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          })
        );
        nextGoals.forEach((item) => {
          const { id, ...rest } = item;
          writes.push({
            ref: doc(db, `users/${uid}/goals`, id),
            data: { ...rest, ownerId: uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          });
        });

        for (let i = 0; i < writes.length; i += 400) {
          const batch = writeBatch(db);
          writes.slice(i, i + 400).forEach((w) => batch.set(w.ref, w.data));
          await batch.commit();
        }
        await updateDoc(doc(db, 'users', uid), { seeded: true, updatedAt: serverTimestamp() });
        setProfile((p) => ({ ...p, seeded: true }));
        if (backup.profile) {
          await updatePreferences(backup.profile);
        }
        showToast('Data berhasil dipulihkan ke akun Anda', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    },
    [uid, clearFirestoreUserCollections, updatePreferences, showToast]
  );

  // CRUD: Accounts
  const saveAccount = useCallback(
    async (payload: Omit<FinanceAccount, 'id' | 'ownerId'>, existingId?: string) => {
      const clean: Omit<FinanceAccount, 'id' | 'ownerId'> = {
        kind: payload.kind,
        name: payload.name.trim().slice(0, FIELD_LIMITS.accountName),
        institution: payload.institution.trim().slice(0, FIELD_LIMITS.institution),
        accountNumber: (payload.accountNumber || '')
          .replace(/[^0-9\s-]/g, '')
          .trim()
          .slice(0, FIELD_LIMITS.accountNumber),
        balance: Math.max(0, Number(payload.balance) || 0),
        note: payload.note.trim().slice(0, FIELD_LIMITS.note),
        color: /^#[0-9a-fA-F]{6}$/.test(payload.color) ? payload.color : '#0A84FF',
      };
      if (typeof payload.photoURL === 'string') {
        if (payload.photoURL.length > FIELD_LIMITS.photoURL) {
          showToast('Ukuran foto aset terlalu besar', 'error');
          return;
        }
        clean.photoURL = payload.photoURL;
      }
      if (payload.debtKind === 'utang' || payload.debtKind === 'piutang') {
        clean.debtKind = payload.debtKind;
      }
      if (typeof payload.principalAmount === 'number' && Number.isFinite(payload.principalAmount)) {
        clean.principalAmount = Math.max(0, payload.principalAmount);
      }
      if (typeof payload.paidAmount === 'number' && Number.isFinite(payload.paidAmount)) {
        clean.paidAmount = Math.max(0, payload.paidAmount);
      }
      if (typeof payload.dueDate === 'string') {
        clean.dueDate = payload.dueDate.trim().slice(0, 10);
      }
      if (Array.isArray(payload.installmentHistory)) {
        clean.installmentHistory = payload.installmentHistory.slice(0, 30).map((entry) => ({
          id: String(entry.id || sanitizeIdSegment('cicil')),
          action: entry.action,
          amount: Math.max(0, Number(entry.amount) || 0),
          date: String(entry.date || '').slice(0, 10),
          note: String(entry.note || '').trim().slice(0, FIELD_LIMITS.note),
          balanceAfter: Math.max(0, Number(entry.balanceAfter) || 0),
        }));
      }
      const id = existingId || sanitizeIdSegment('acc');
      if (!uid) {
        setAccounts((prev) =>
          existingId
            ? prev.map((a) => (a.id === existingId ? { ...a, ...clean } : a))
            : [...prev, { id, ownerId: 'guest', ...clean }]
        );
        showToast(existingId ? 'Item diperbarui' : 'Item ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/accounts/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Item diperbarui' : 'Item ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const convertAccountCash = useCallback(
    async ({
      direction,
      bankAccountId,
      cashAccountId,
      amount,
    }: {
      direction: 'to_cash' | 'to_bank';
      bankAccountId: string;
      cashAccountId?: string;
      amount: number;
    }): Promise<boolean> => {
      const cleanAmount = Math.max(0, Number(amount) || 0);
      if (cleanAmount <= 0) {
        showToast('Masukkan nominal konversi yang valid', 'error');
        return false;
      }

      const bankAcc = accounts.find(
        (a) => a.id === bankAccountId && (a.kind === 'rekening' || a.kind === 'tabungan')
      );
      if (!bankAcc) {
        showToast('Pilih rekening sumber/tujuan terlebih dahulu', 'error');
        return false;
      }

      const isCashName = (a: FinanceAccount) =>
        (a.kind === 'rekening' || a.kind === 'tabungan') &&
        /(tunai|cash|dompet tunai|uang tunai)/i.test(`${a.name} ${a.institution}`);

      const cashAcc =
        (cashAccountId ? accounts.find((a) => a.id === cashAccountId) : undefined) ??
        accounts.find(isCashName);

      if (direction === 'to_cash') {
        if (cleanAmount > bankAcc.balance) {
          showToast(`Saldo ${bankAcc.name} tidak mencukupi`, 'error');
          return false;
        }
        const nextBankBalance = Math.max(0, bankAcc.balance - cleanAmount);
        const newCashId = sanitizeIdSegment('acc');

        if (!uid) {
          setAccounts((prev) => {
            const updated = prev.map((a) => {
              if (a.id === bankAcc.id) return { ...a, balance: nextBankBalance };
              if (cashAcc && a.id === cashAcc.id) return { ...a, balance: a.balance + cleanAmount };
              return a;
            });
            if (!cashAcc) {
              updated.push({
                id: newCashId,
                ownerId: 'guest',
                kind: 'rekening',
                name: 'Dompet Tunai',
                institution: 'Tunai',
                accountNumber: '',
                balance: cleanAmount,
                note: 'Saldo uang tunai',
                color: '#30D158',
              });
            }
            return updated;
          });
          showToast(`Berhasil konversi dari ${bankAcc.name} ke Tunai`, 'success');
          return true;
        }

        try {
          const batch = writeBatch(db);
          batch.update(doc(db, `users/${uid}/accounts/${bankAcc.id}`), {
            balance: nextBankBalance,
            updatedAt: serverTimestamp(),
          });
          if (cashAcc) {
            batch.update(doc(db, `users/${uid}/accounts/${cashAcc.id}`), {
              balance: cashAcc.balance + cleanAmount,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(doc(db, `users/${uid}/accounts/${newCashId}`), {
              ownerId: uid,
              kind: 'rekening',
              name: 'Dompet Tunai',
              institution: 'Tunai',
              accountNumber: '',
              balance: cleanAmount,
              note: 'Saldo uang tunai',
              color: '#30D158',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
          showToast(`Berhasil konversi dari ${bankAcc.name} ke Tunai`, 'success');
          return true;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/accounts`);
          return false;
        }
      } else {
        if (!cashAcc) {
          showToast('Akun Tunai belum ada. Lakukan konversi Rekening ke Tunai terlebih dahulu.', 'error');
          return false;
        }
        if (cleanAmount > cashAcc.balance) {
          showToast(`Saldo ${cashAcc.name} tidak mencukupi`, 'error');
          return false;
        }
        const nextCashBalance = Math.max(0, cashAcc.balance - cleanAmount);
        const nextBankBalance = bankAcc.balance + cleanAmount;

        if (!uid) {
          setAccounts((prev) =>
            prev.map((a) => {
              if (a.id === cashAcc.id) return { ...a, balance: nextCashBalance };
              if (a.id === bankAcc.id) return { ...a, balance: nextBankBalance };
              return a;
            })
          );
          showToast(`Berhasil konversi dari ${cashAcc.name} ke ${bankAcc.name}`, 'success');
          return true;
        }

        try {
          const batch = writeBatch(db);
          batch.update(doc(db, `users/${uid}/accounts/${cashAcc.id}`), {
            balance: nextCashBalance,
            updatedAt: serverTimestamp(),
          });
          batch.update(doc(db, `users/${uid}/accounts/${bankAcc.id}`), {
            balance: nextBankBalance,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          showToast(`Berhasil konversi dari ${cashAcc.name} ke ${bankAcc.name}`, 'success');
          return true;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/accounts`);
          return false;
        }
      }
    },
    [accounts, uid, showToast]
  );

  const transferBetweenAccounts = useCallback(
    async ({
      sourceAccountId,
      targetAccountId,
      amount,
      adminFee = 0,
      date,
      note,
    }: {
      sourceAccountId: string;
      targetAccountId: string;
      amount: number;
      adminFee?: number;
      date?: string;
      note?: string;
    }): Promise<boolean> => {
      const cleanAmount = Math.max(0, Number(amount) || 0);
      const cleanFee = Math.max(0, Number(adminFee) || 0);
      if (cleanAmount <= 0) {
        showToast('Masukkan nominal transfer yang valid', 'error');
        return false;
      }
      if (!sourceAccountId || !targetAccountId || sourceAccountId === targetAccountId) {
        showToast('Pilih rekening sumber dan tujuan yang berbeda', 'error');
        return false;
      }
      const sourceAcc = accounts.find(
        (a) => a.id === sourceAccountId && (a.kind === 'rekening' || a.kind === 'tabungan')
      );
      const targetAcc = accounts.find(
        (a) => a.id === targetAccountId && (a.kind === 'rekening' || a.kind === 'tabungan')
      );
      if (!sourceAcc || !targetAcc) {
        showToast('Rekening sumber atau tujuan tidak ditemukan', 'error');
        return false;
      }
      const totalDebit = cleanAmount + cleanFee;
      if (totalDebit > sourceAcc.balance) {
        showToast(`Saldo ${sourceAcc.name} tidak mencukupi (termasuk biaya admin)`, 'error');
        return false;
      }

      const nextSourceBalance = Math.max(0, sourceAcc.balance - totalDebit);
      const nextTargetBalance = targetAcc.balance + cleanAmount;
      const feeTxId = sanitizeIdSegment('tx');
      const feeCategory =
        categories.find((c) => c.type === 'pengeluaran' && /tagihan|admin|bank|lain/i.test(c.name))?.name ||
        categories.find((c) => c.type === 'pengeluaran')?.name ||
        'Lainnya';
      const txDate = date || todayISO();
      const feeTxPayload: Omit<TransactionItem, 'id' | 'ownerId'> | null =
        cleanFee > 0
          ? {
              type: 'pengeluaran',
              title: `Biaya Admin Transfer (${sourceAcc.name} → ${targetAcc.name})`.slice(0, FIELD_LIMITS.txTitle),
              amount: cleanFee,
              categoryName: feeCategory,
              accountName: sourceAcc.name.slice(0, FIELD_LIMITS.accountName),
              memberName: profile.displayName.slice(0, FIELD_LIMITS.memberName),
              date: txDate,
              note: (note?.trim() || `Biaya admin transfer ke ${targetAcc.name}`).slice(0, FIELD_LIMITS.note),
            }
          : null;

      if (!uid) {
        setAccounts((prev) =>
          prev.map((a) => {
            if (a.id === sourceAcc.id) return { ...a, balance: nextSourceBalance };
            if (a.id === targetAcc.id) return { ...a, balance: nextTargetBalance };
            return a;
          })
        );
        if (feeTxPayload) {
          setTransactions((prev) =>
            [{ id: feeTxId, ownerId: 'guest', ...feeTxPayload }, ...prev].sort(
              (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)
            )
          );
        }
        showToast(`Transfer ke ${targetAcc.name} berhasil`, 'success');
        return true;
      }

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, `users/${uid}/accounts/${sourceAcc.id}`), {
          balance: nextSourceBalance,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, `users/${uid}/accounts/${targetAcc.id}`), {
          balance: nextTargetBalance,
          updatedAt: serverTimestamp(),
        });
        if (feeTxPayload) {
          batch.set(doc(db, `users/${uid}/transactions/${feeTxId}`), {
            ownerId: uid,
            ...feeTxPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        showToast(`Transfer ke ${targetAcc.name} berhasil`, 'success');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/accounts`);
        return false;
      }
    },
    [accounts, categories, profile.displayName, uid, showToast]
  );

  const sellPhysicalAsset = useCallback(
    async ({
      assetId,
      salePrice,
      targetAccountId,
      date,
      note,
    }: {
      assetId: string;
      salePrice: number;
      targetAccountId?: string;
      date: string;
      note?: string;
    }): Promise<boolean> => {
      const asset = accounts.find((a) => a.id === assetId && a.kind === 'aset_fisik');
      if (!asset) {
        showToast('Aset tidak ditemukan', 'error');
        return false;
      }

      const cleanPrice = Math.max(0, Number(salePrice) || 0);
      if (cleanPrice <= 0) {
        showToast('Masukkan harga jual yang valid', 'error');
        return false;
      }

      const cleanDate = DATE_REGEX.test(date) ? date : todayISO();
      const targetAcc = targetAccountId
        ? accounts.find(
            (a) => a.id === targetAccountId && (a.kind === 'rekening' || a.kind === 'tabungan')
          )
        : undefined;

      const matchedIncomeCategory = categories.find(
        (c) => c.type === 'pemasukan' && /(aset|investasi|jual|lain)/i.test(c.name)
      );
      const categoryName = (matchedIncomeCategory?.name || 'Penjualan Aset').slice(
        0,
        FIELD_LIMITS.categoryName
      );
      const txId = sanitizeIdSegment('tx');
      const txTitle = `Penjualan ${asset.name}`.trim().slice(0, FIELD_LIMITS.txTitle);
      const diff = cleanPrice - asset.balance;
      const autoNote =
        diff === 0
          ? `Terjual sesuai nilai tercatat`
          : diff > 0
            ? `Untung ${diff.toLocaleString('id-ID')} dari nilai tercatat`
            : `Selisih ${Math.abs(diff).toLocaleString('id-ID')} di bawah nilai tercatat`;
      const txNote = (note?.trim() || autoNote).slice(0, FIELD_LIMITS.note);
      const accountName = targetAcc ? targetAcc.name.slice(0, FIELD_LIMITS.accountName) : '';

      if (!uid) {
        setAccounts((prev) =>
          prev
            .filter((a) => a.id !== asset.id)
            .map((a) =>
              targetAcc && a.id === targetAcc.id
                ? { ...a, balance: Math.max(0, a.balance + cleanPrice) }
                : a
            )
        );
        setTransactions((prev) => [
          {
            id: txId,
            ownerId: 'guest',
            type: 'pemasukan',
            title: txTitle,
            amount: cleanPrice,
            categoryName,
            accountName,
            memberName: '',
            date: cleanDate,
            note: txNote,
          },
          ...prev,
        ]);
        showToast(
          targetAcc
            ? `${asset.name} terjual & masuk ke ${targetAcc.name}`
            : `${asset.name} berhasil dijual`,
          'success'
        );
        return true;
      }

      try {
        const batch = writeBatch(db);
        const txRef = doc(db, `users/${uid}/transactions/${txId}`);
        batch.set(txRef, {
          ownerId: uid,
          type: 'pemasukan',
          title: txTitle,
          amount: cleanPrice,
          categoryName,
          accountName,
          memberName: '',
          date: cleanDate,
          note: txNote,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (targetAcc) {
          const targetRef = doc(db, `users/${uid}/accounts/${targetAcc.id}`);
          batch.update(targetRef, {
            balance: Math.max(0, targetAcc.balance + cleanPrice),
            updatedAt: serverTimestamp(),
          });
        }

        const assetRef = doc(db, `users/${uid}/accounts/${asset.id}`);
        batch.delete(assetRef);

        await batch.commit();
        showToast(
          targetAcc
            ? `${asset.name} terjual & masuk ke ${targetAcc.name}`
            : `${asset.name} berhasil dijual`,
          'success'
        );
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/accounts/${asset.id}`);
        return false;
      }
    },
    [accounts, categories, uid, showToast]
  );

  const deleteAccount = useCallback(
    async (id: string) => {
      if (!uid) {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
        showToast('Item dihapus', 'info');
        return;
      }
      const path = `users/${uid}/accounts/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Item dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Debts
  const saveDebt = useCallback(
    async (payload: Omit<DebtItem, 'id' | 'ownerId'>, existingId?: string) => {
      const amount = Math.max(1, Number(payload.amount) || 0);
      const paidAmount = Math.min(amount, Math.max(0, Number(payload.paidAmount) || 0));
      const clean = {
        kind: payload.kind,
        personName: payload.personName.trim().slice(0, FIELD_LIMITS.personName),
        amount,
        paidAmount,
        dueDate: payload.dueDate,
        status: paidAmount >= amount ? 'lunas' : payload.status,
        note: payload.note.trim().slice(0, FIELD_LIMITS.note),
      } as const;
      const id = existingId || sanitizeIdSegment('debt');
      if (!uid) {
        setDebts((prev) =>
          existingId
            ? prev.map((d) => (d.id === existingId ? { ...d, ...clean } : d))
            : [...prev, { id, ownerId: 'guest', ...clean }]
        );
        showToast(existingId ? 'Catatan diperbarui' : 'Catatan ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/debts/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Catatan diperbarui' : 'Catatan ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const recordDebtPayment = useCallback(
    async (debt: DebtItem, addAmount: number) => {
      if (debt.status === 'lunas') return;
      const nextPaid = Math.min(debt.amount, debt.paidAmount + Math.max(0, addAmount));
      const nextStatus: DebtItem['status'] = nextPaid >= debt.amount ? 'lunas' : 'aktif';
      if (!uid) {
        setDebts((prev) =>
          prev.map((d) => (d.id === debt.id ? { ...d, paidAmount: nextPaid, status: nextStatus } : d))
        );
        showToast(nextStatus === 'lunas' ? 'Ditandai lunas' : 'Pembayaran dicatat', 'success');
        return;
      }
      const path = `users/${uid}/debts/${debt.id}`;
      try {
        await updateDoc(doc(db, path), {
          paidAmount: nextPaid,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        showToast(nextStatus === 'lunas' ? 'Ditandai lunas' : 'Pembayaran dicatat', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid, showToast]
  );

  const deleteDebt = useCallback(
    async (id: string) => {
      if (!uid) {
        setDebts((prev) => prev.filter((d) => d.id !== id));
        showToast('Catatan dihapus', 'info');
        return;
      }
      const path = `users/${uid}/debts/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Catatan dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Transactions
  const saveTransaction = useCallback(
    async (
      payload: Omit<TransactionItem, 'id' | 'ownerId'>,
      existingId?: string,
      updateAccountBalance = false,
      targetAccountId?: string
    ): Promise<boolean> => {
      const clean = {
        type: payload.type,
        title: payload.title.trim().slice(0, FIELD_LIMITS.txTitle),
        amount: Math.max(1, Number(payload.amount) || 0),
        categoryName: payload.categoryName.trim().slice(0, 60) || 'Lainnya',
        accountName: payload.accountName.trim().slice(0, FIELD_LIMITS.accountName),
        memberName: payload.memberName.trim().slice(0, FIELD_LIMITS.memberName),
        date: payload.date,
        note: payload.note.trim().slice(0, FIELD_LIMITS.note),
      };
      const id = existingId || sanitizeIdSegment('tx');
      const isAutoCreditCardRequest =
        !existingId &&
        clean.type === 'pengeluaran' &&
        targetAccountId === AUTO_CREDIT_CARD_ACCOUNT_ID;

      const matchedAccount =
        !existingId && (updateAccountBalance || isAutoCreditCardRequest)
          ? isAutoCreditCardRequest
            ? accounts.find(
                (a) => isCreditCardAccount(a) && /kartu kredit/i.test(a.name)
              )
            : (targetAccountId
                ? accounts.find(
                    (a) =>
                      a.id === targetAccountId &&
                      (a.kind !== 'kewajiban' || isCreditCardAccount(a))
                  )
                : undefined) ||
              accounts.find(
                (a) =>
                  a.name === clean.accountName &&
                  (a.kind !== 'kewajiban' || isCreditCardAccount(a))
              )
          : undefined;

      const matchedIsCreditCard = Boolean(matchedAccount && isCreditCardAccount(matchedAccount));
      const willAutoCreateCreditCard = isAutoCreditCardRequest && !matchedAccount;

      let creditCardPatch:
        | {
            balance: number;
            principalAmount?: number;
            paidAmount?: number;
            debtKind: 'utang';
            installmentHistory: DebtInstallmentEntry[];
          }
        | undefined;

      if (matchedAccount && matchedIsCreditCard) {
        const prevRemaining = Math.max(0, Number(matchedAccount.balance) || 0);
        const prevPaid = Math.max(0, Number(matchedAccount.paidAmount) || 0);
        const prevPrincipal =
          typeof matchedAccount.principalAmount === 'number' &&
          Number.isFinite(matchedAccount.principalAmount)
            ? Math.max(0, matchedAccount.principalAmount)
            : prevRemaining + prevPaid;

        if (clean.type === 'pengeluaran') {
          const nextBalance = prevRemaining + clean.amount;
          const nextPrincipal = prevPrincipal + clean.amount;
          const entry: DebtInstallmentEntry = {
            id: sanitizeIdSegment('cicil'),
            action: 'tambah',
            amount: clean.amount,
            date: clean.date,
            note: (clean.title || 'Transaksi Kartu Kredit').slice(0, FIELD_LIMITS.note),
            balanceAfter: nextBalance,
          };
          creditCardPatch = {
            balance: nextBalance,
            principalAmount: nextPrincipal,
            debtKind: 'utang',
            installmentHistory: [entry, ...(matchedAccount.installmentHistory || [])].slice(0, 30),
          };
        } else {
          const nextBalance = Math.max(0, prevRemaining - clean.amount);
          const nextPaid = prevPaid + Math.min(prevRemaining, clean.amount);
          const entry: DebtInstallmentEntry = {
            id: sanitizeIdSegment('cicil'),
            action: 'bayar',
            amount: clean.amount,
            date: clean.date,
            note: (clean.title || 'Pembayaran / Refund Kartu Kredit').slice(0, FIELD_LIMITS.note),
            balanceAfter: nextBalance,
          };
          creditCardPatch = {
            balance: nextBalance,
            paidAmount: nextPaid,
            debtKind: 'utang',
            installmentHistory: [entry, ...(matchedAccount.installmentHistory || [])].slice(0, 30),
          };
        }
      }

      const newCreditCardId = sanitizeIdSegment('acc');
      const newCreditCardPayload: Omit<FinanceAccount, 'id' | 'ownerId'> | undefined =
        willAutoCreateCreditCard
          ? {
              kind: 'kewajiban',
              name: 'Kartu Kredit',
              institution: 'Kartu Kredit',
              accountNumber: '',
              balance: clean.amount,
              note: 'Jenis Rekening: Kartu Kredit',
              color: '#FF3B30',
              debtKind: 'utang',
              principalAmount: clean.amount,
              paidAmount: 0,
              installmentHistory: [
                {
                  id: sanitizeIdSegment('cicil'),
                  action: 'tambah',
                  amount: clean.amount,
                  date: clean.date,
                  note: (clean.title || 'Transaksi Kartu Kredit').slice(0, FIELD_LIMITS.note),
                  balanceAfter: clean.amount,
                },
              ],
            }
          : undefined;

      const isCreditCardExpenseSuccess =
        !existingId &&
        clean.type === 'pengeluaran' &&
        (matchedIsCreditCard || willAutoCreateCreditCard);

      if (!uid) {
        setTransactions((prev) => {
          const next = existingId
            ? prev.map((t) => (t.id === existingId ? { ...t, ...clean } : t))
            : [{ id, ownerId: 'guest', ...clean }, ...prev];
          return next.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
        });
        if (matchedAccount && creditCardPatch) {
          setAccounts((prev) =>
            prev.map((a) =>
              a.id === matchedAccount.id ? { ...a, ...creditCardPatch } : a
            )
          );
        } else if (newCreditCardPayload) {
          setAccounts((prev) => [
            ...prev,
            { id: newCreditCardId, ownerId: 'guest', ...newCreditCardPayload },
          ]);
        } else if (matchedAccount) {
          const nextBalance = Math.max(
            0,
            matchedAccount.balance + (clean.type === 'pemasukan' ? clean.amount : -clean.amount)
          );
          setAccounts((prev) =>
            prev.map((a) => (a.id === matchedAccount.id ? { ...a, balance: nextBalance } : a))
          );
        }
        showToast(
          existingId
            ? 'Transaksi diperbarui'
            : isCreditCardExpenseSuccess
              ? 'Transaksi Kartu Kredit dicatat & otomatis menjadi utang'
              : 'Transaksi dicatat',
          'success'
        );
        return true;
      }

      const path = `users/${uid}/transactions/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          const batch = writeBatch(db);
          batch.set(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (matchedAccount && creditCardPatch) {
            batch.update(doc(db, `users/${uid}/accounts/${matchedAccount.id}`), {
              ...creditCardPatch,
              updatedAt: serverTimestamp(),
            });
          } else if (newCreditCardPayload) {
            batch.set(doc(db, `users/${uid}/accounts/${newCreditCardId}`), {
              ownerId: uid,
              ...newCreditCardPayload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else if (matchedAccount) {
            const nextBalance = Math.max(
              0,
              matchedAccount.balance + (clean.type === 'pemasukan' ? clean.amount : -clean.amount)
            );
            batch.update(doc(db, `users/${uid}/accounts/${matchedAccount.id}`), {
              balance: nextBalance,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
        showToast(
          existingId
            ? 'Transaksi diperbarui'
            : isCreditCardExpenseSuccess
              ? 'Transaksi Kartu Kredit dicatat & otomatis menjadi utang'
              : 'Transaksi dicatat',
          'success'
        );
        return true;
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        return false;
      }
    },
    [accounts, uid, showToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (!uid) {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
        showToast('Transaksi dihapus', 'info');
        return;
      }
      const path = `users/${uid}/transactions/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Transaksi dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Categories
  const saveCategory = useCallback(
    async (payload: Omit<CategoryItem, 'id' | 'ownerId'>, existingId?: string) => {
      const clean = {
        name: payload.name.trim().slice(0, FIELD_LIMITS.categoryName),
        type: payload.type,
        icon: payload.icon.trim().slice(0, 40) || 'Tag',
        color: /^#[0-9a-fA-F]{6}$/.test(payload.color) ? payload.color : '#0A84FF',
      };
      const id = existingId || sanitizeIdSegment('cat');
      if (!uid) {
        setCategories((prev) =>
          existingId
            ? prev.map((c) => (c.id === existingId ? { ...c, ...clean } : c))
            : [...prev, { id, ownerId: 'guest', ...clean }]
        );
        showToast(existingId ? 'Kategori diperbarui' : 'Kategori ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/categories/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Kategori diperbarui' : 'Kategori ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (!uid) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        showToast('Kategori dihapus', 'info');
        return;
      }
      const path = `users/${uid}/categories/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Kategori dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Members
  const saveMember = useCallback(
    async (payload: Omit<MemberItem, 'id' | 'ownerId'>, existingId?: string) => {
      const clean = {
        name: payload.name.trim().slice(0, FIELD_LIMITS.memberName),
        relation: payload.relation.trim().slice(0, FIELD_LIMITS.relation) || 'Keluarga',
        monthlyAllowance: Math.max(0, Number(payload.monthlyAllowance) || 0),
      };
      const id = existingId || sanitizeIdSegment('mem');
      if (!uid) {
        setMembers((prev) =>
          existingId
            ? prev.map((m) => (m.id === existingId ? { ...m, ...clean } : m))
            : [...prev, { id, ownerId: 'guest', ...clean }]
        );
        showToast(existingId ? 'Anggota diperbarui' : 'Anggota ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/members/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Anggota diperbarui' : 'Anggota ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const deleteMember = useCallback(
    async (id: string) => {
      if (!uid) {
        setMembers((prev) => prev.filter((m) => m.id !== id));
        showToast('Anggota dihapus', 'info');
        return;
      }
      const path = `users/${uid}/members/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Anggota dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Recurring Transactions
  const saveRecurring = useCallback(
    async (payload: Omit<RecurringItem, 'id' | 'ownerId'>, existingId?: string) => {
      const clean = {
        title: payload.title.trim().slice(0, FIELD_LIMITS.recurringTitle),
        type: payload.type,
        amount: Math.max(1, Number(payload.amount) || 0),
        categoryName: payload.categoryName.trim().slice(0, 60) || 'Lainnya',
        accountName: payload.accountName.trim().slice(0, FIELD_LIMITS.accountName),
        frequency: payload.frequency,
        nextDate: payload.nextDate,
        active: Boolean(payload.active),
      };
      const id = existingId || sanitizeIdSegment('rec');
      if (!uid) {
        setRecurring((prev) =>
          existingId
            ? prev.map((r) => (r.id === existingId ? { ...r, ...clean } : r))
            : [...prev, { id, ownerId: 'guest', ...clean }]
        );
        showToast(existingId ? 'Jadwal diperbarui' : 'Transaksi otomatis ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/recurring/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Jadwal diperbarui' : 'Transaksi otomatis ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const toggleRecurring = useCallback(
    async (item: RecurringItem) => {
      const nextActive = !item.active;
      if (!uid) {
        setRecurring((prev) =>
          prev.map((r) => (r.id === item.id ? { ...r, active: nextActive } : r))
        );
        showToast(nextActive ? 'Jadwal diaktifkan' : 'Jadwal dijeda', 'info');
        return;
      }
      const path = `users/${uid}/recurring/${item.id}`;
      try {
        await updateDoc(doc(db, path), {
          active: nextActive,
          nextDate: item.nextDate,
          updatedAt: serverTimestamp(),
        });
        showToast(nextActive ? 'Jadwal diaktifkan' : 'Jadwal dijeda', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid, showToast]
  );

  const runRecurringNow = useCallback(
    async (item: RecurringItem) => {
      const txId = sanitizeIdSegment('tx');
      const nextDate = advanceDate(item.nextDate, item.frequency);
      if (!uid) {
        setTransactions((prev) =>
          [
            {
              id: txId,
              ownerId: 'guest',
              type: item.type,
              title: item.title,
              amount: item.amount,
              categoryName: item.categoryName,
              accountName: item.accountName,
              memberName: profile.displayName,
              date: item.nextDate,
              note: 'Dicatat dari jadwal otomatis',
            },
            ...prev,
          ].sort((a, b) => b.date.localeCompare(a.date))
        );
        setRecurring((prev) => prev.map((r) => (r.id === item.id ? { ...r, nextDate } : r)));
        showToast(`${item.title} dicatat ke histori`, 'success');
        return;
      }
      const txPath = `users/${uid}/transactions/${txId}`;
      const recPath = `users/${uid}/recurring/${item.id}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, txPath), {
          ownerId: uid,
          type: item.type,
          title: item.title,
          amount: item.amount,
          categoryName: item.categoryName,
          accountName: item.accountName,
          memberName: profile.displayName,
          date: item.nextDate,
          note: 'Dicatat dari jadwal otomatis',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, recPath), {
          active: item.active,
          nextDate,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        showToast(`${item.title} dicatat ke histori`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, recPath);
      }
    },
    [uid, profile.displayName, showToast]
  );

  const deleteRecurring = useCallback(
    async (id: string) => {
      if (!uid) {
        setRecurring((prev) => prev.filter((r) => r.id !== id));
        showToast('Jadwal dihapus', 'info');
        return;
      }
      const path = `users/${uid}/recurring/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Jadwal dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Budgets
  const saveBudget = useCallback(
    async (payload: Omit<BudgetItem, 'id' | 'ownerId'>, existingId?: string) => {
      const clean = {
        categoryName: payload.categoryName.trim().slice(0, 60),
        limitAmount: Math.max(1, Number(payload.limitAmount) || 0),
        month: payload.month,
      };
      const id = existingId || sanitizeIdSegment('bud');
      if (!uid) {
        setBudgets((prev) =>
          existingId
            ? prev.map((b) => (b.id === existingId ? { ...b, ...clean } : b))
            : [...prev, { id, ownerId: 'guest', ...clean }]
        );
        showToast(existingId ? 'Anggaran diperbarui' : 'Anggaran ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/budgets/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Anggaran diperbarui' : 'Anggaran ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      if (!uid) {
        setBudgets((prev) => prev.filter((b) => b.id !== id));
        showToast('Anggaran dihapus', 'info');
        return;
      }
      const path = `users/${uid}/budgets/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Anggaran dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // CRUD: Savings Goals (Target Tabungan)
  const saveGoal = useCallback(
    async (payload: Omit<SavingsGoal, 'id' | 'ownerId'>, existingId?: string) => {
      const targetAmount = Math.max(1, Number(payload.targetAmount) || 0);
      const currentAmount = Math.min(targetAmount, Math.max(0, Number(payload.currentAmount) || 0));
      const clean = {
        name: payload.name.trim().slice(0, FIELD_LIMITS.goalName),
        targetAmount,
        currentAmount,
        targetDate: DATE_REGEX.test(payload.targetDate) ? payload.targetDate : todayISO(),
        accountName: payload.accountName.trim().slice(0, FIELD_LIMITS.accountName),
        color: HEX_COLOR_REGEX.test(payload.color) ? payload.color : '#30D158',
        status: (currentAmount >= targetAmount ? 'tercapai' : 'aktif') as GoalStatus,
        note: payload.note.trim().slice(0, FIELD_LIMITS.note),
      };
      if (!clean.name) return;
      const id = existingId || sanitizeIdSegment('goal');
      if (!uid) {
        setGoals((prev) => {
          const next = existingId
            ? prev.map((g) => (g.id === existingId ? { ...g, ...clean } : g))
            : [...prev, { id, ownerId: 'guest', ...clean }];
          return next.sort((a, b) => a.status.localeCompare(b.status) || a.targetDate.localeCompare(b.targetDate));
        });
        showToast(existingId ? 'Target diperbarui' : 'Target tabungan ditambahkan', 'success');
        return;
      }
      const path = `users/${uid}/goals/${id}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(existingId ? 'Target diperbarui' : 'Target tabungan ditambahkan', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  const contributeGoal = useCallback(
    async (goal: SavingsGoal, addAmount: number) => {
      const cleanAdd = Math.max(0, Number(addAmount) || 0);
      if (cleanAdd <= 0) return;
      const nextCurrent = Math.min(goal.targetAmount, goal.currentAmount + cleanAdd);
      const nextStatus: GoalStatus = nextCurrent >= goal.targetAmount ? 'tercapai' : 'aktif';
      if (!uid) {
        setGoals((prev) =>
          prev.map((g) =>
            g.id === goal.id ? { ...g, currentAmount: nextCurrent, status: nextStatus } : g
          )
        );
        showToast(
          nextStatus === 'tercapai' ? `Target "${goal.name}" tercapai!` : 'Setoran tabungan dicatat',
          'success'
        );
        return;
      }
      const path = `users/${uid}/goals/${goal.id}`;
      try {
        await updateDoc(doc(db, path), {
          currentAmount: nextCurrent,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        showToast(
          nextStatus === 'tercapai' ? `Target "${goal.name}" tercapai!` : 'Setoran tabungan dicatat',
          'success'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid, showToast]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      if (!uid) {
        setGoals((prev) => prev.filter((g) => g.id !== id));
        showToast('Target tabungan dihapus', 'info');
        return;
      }
      const path = `users/${uid}/goals/${id}`;
      try {
        await deleteDoc(doc(db, path));
        showToast('Target tabungan dihapus', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid, showToast]
  );

  // Batch Import Transactions (CSV / Excel Bank Statement)
  const importTransactionsBatch = useCallback(
    async (
      rows: Array<Omit<TransactionItem, 'id' | 'ownerId'>>,
      options?: { updateAccountBalance?: boolean; targetAccountName?: string }
    ): Promise<boolean> => {
      const sanitized = rows
        .filter((r) => r && r.title.trim().length > 0 && Number(r.amount) > 0)
        .slice(0, 200)
        .map((r, idx) => ({
          id: sanitizeIdSegment(`txi_${idx}`),
          ownerId: uid || 'guest',
          type: (r.type === 'pemasukan' ? 'pemasukan' : 'pengeluaran') as TransactionType,
          title: r.title.trim().slice(0, FIELD_LIMITS.txTitle),
          amount: Math.max(1, Math.round(Number(r.amount) || 0)),
          categoryName: (r.categoryName.trim() || 'Lainnya').slice(0, 60),
          accountName: (options?.targetAccountName || r.accountName || '').trim().slice(0, FIELD_LIMITS.accountName),
          memberName: (r.memberName || profile.displayName || '').trim().slice(0, FIELD_LIMITS.memberName),
          date: DATE_REGEX.test(r.date) ? r.date : todayISO(),
          note: (r.note || 'Diimpor dari mutasi bank').trim().slice(0, FIELD_LIMITS.note),
        }));

      if (sanitized.length === 0) {
        showToast('Tidak ada transaksi valid yang dipilih untuk diimpor', 'error');
        return false;
      }

      const balanceDeltas = new Map<string, number>();
      if (options?.updateAccountBalance) {
        sanitized.forEach((tx) => {
          if (!tx.accountName) return;
          const delta = tx.type === 'pemasukan' ? tx.amount : -tx.amount;
          balanceDeltas.set(tx.accountName, (balanceDeltas.get(tx.accountName) || 0) + delta);
        });
      }

      if (!uid) {
        setTransactions((prev) =>
          [...sanitized, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
        );
        if (options?.updateAccountBalance && balanceDeltas.size > 0) {
          setAccounts((prev) =>
            prev.map((a) => {
              if (a.kind === 'kewajiban') return a;
              const delta = balanceDeltas.get(a.name);
              if (!delta) return a;
              return { ...a, balance: Math.max(0, a.balance + delta) };
            })
          );
        }
        showToast(`${sanitized.length} transaksi berhasil diimpor`, 'success');
        return true;
      }

      try {
        const writes: Array<{
          type: 'set' | 'update';
          ref: DocumentReference;
          data: Record<string, unknown>;
        }> = sanitized.map((item) => ({
          type: 'set',
          ref: doc(db, `users/${uid}/transactions/${item.id}`),
          data: {
            ownerId: uid,
            type: item.type,
            title: item.title,
            amount: item.amount,
            categoryName: item.categoryName,
            accountName: item.accountName,
            memberName: item.memberName,
            date: item.date,
            note: item.note,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        }));

        if (options?.updateAccountBalance && balanceDeltas.size > 0) {
          balanceDeltas.forEach((delta, accName) => {
            const matched = accounts.find((a) => a.name === accName && a.kind !== 'kewajiban');
            if (!matched) return;
            writes.push({
              type: 'update',
              ref: doc(db, `users/${uid}/accounts/${matched.id}`),
              data: {
                balance: Math.max(0, matched.balance + delta),
                updatedAt: serverTimestamp(),
              },
            });
          });
        }

        for (let i = 0; i < writes.length; i += 400) {
          const batch = writeBatch(db);
          writes.slice(i, i + 400).forEach((w) => {
            if (w.type === 'set') batch.set(w.ref, w.data);
            else batch.update(w.ref, w.data);
          });
          await batch.commit();
        }
        showToast(`${sanitized.length} transaksi berhasil diimpor`, 'success');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/transactions`);
        return false;
      }
    },
    [uid, accounts, profile.displayName, showToast]
  );

  // Feedback
  const submitFeedback = useCallback(
    async (rating: number, topic: FeedbackTopic, message: string) => {
      const cleanMessage = message.trim().slice(0, FIELD_LIMITS.feedbackMessage);
      if (!cleanMessage) return;
      const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
      const id = sanitizeIdSegment('fb');
      if (!uid) {
        setFeedbackList((prev) => [
          { id, ownerId: 'guest', rating: clampedRating, topic, message: cleanMessage },
          ...prev,
        ]);
        showToast('Terima kasih atas masukan Anda', 'success');
        return;
      }
      const path = `users/${uid}/feedback/${id}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: uid,
          rating: clampedRating,
          topic,
          message: cleanMessage,
          createdAt: serverTimestamp(),
        });
        showToast('Terima kasih, masukan Anda tersimpan', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid, showToast]
  );

  // Computed financial summary
  const computed = useMemo(() => {
    const totalRekening = accounts
      .filter((a) => a.kind === 'rekening')
      .reduce((s, a) => s + a.balance, 0);
    const totalTabungan = accounts
      .filter((a) => a.kind === 'tabungan')
      .reduce((s, a) => s + a.balance, 0);
    const totalAsetFisik = accounts
      .filter((a) => a.kind === 'aset_fisik')
      .reduce((s, a) => s + a.balance, 0);
    const totalKewajibanAkun = accounts
      .filter((a) => a.kind === 'kewajiban' && a.debtKind !== 'piutang')
      .reduce((s, a) => s + a.balance, 0);
    const totalPiutangAkun = accounts
      .filter((a) => a.kind === 'kewajiban' && a.debtKind === 'piutang')
      .reduce((s, a) => s + a.balance, 0);
    const totalPiutang =
      debts
        .filter((d) => d.kind === 'piutang' && d.status === 'aktif')
        .reduce((s, d) => s + Math.max(0, d.amount - d.paidAmount), 0) + totalPiutangAkun;
    const totalHutangAktif = debts
      .filter((d) => d.kind === 'hutang' && d.status === 'aktif')
      .reduce((s, d) => s + Math.max(0, d.amount - d.paidAmount), 0);

    const totalKewajiban = totalKewajibanAkun + totalHutangAktif;
    const totalAset = totalRekening + totalTabungan + totalAsetFisik + totalPiutang;
    const netWorth = totalAset - totalKewajiban;

    const curMonth = currentMonthISO();
    const monthlyIncome = transactions
      .filter((t) => t.date.startsWith(curMonth) && t.type === 'pemasukan')
      .reduce((s, t) => s + t.amount, 0);
    const monthlyExpense = transactions
      .filter((t) => t.date.startsWith(curMonth) && t.type === 'pengeluaran')
      .reduce((s, t) => s + t.amount, 0);

    return {
      totalRekening,
      totalTabungan,
      totalAsetFisik,
      totalPiutang,
      totalKewajibanAkun,
      totalHutangAktif,
      totalKewajiban,
      totalAset,
      netWorth,
      monthlyIncome,
      monthlyExpense,
      monthlyNet: monthlyIncome - monthlyExpense,
    };
  }, [accounts, debts, transactions]);

  const getTrendData = useCallback(
    (monthsCount: 3 | 6 | 12): MonthlyTrendPoint[] => {
      const curMonth = currentMonthISO();
      const months: string[] = [];
      for (let i = monthsCount - 1; i >= 0; i--) {
        months.push(shiftMonthISO(curMonth, -i));
      }

      const raw = months.map((m) => {
        const pemasukan = transactions
          .filter((t) => t.date.startsWith(m) && t.type === 'pemasukan')
          .reduce((s, t) => s + t.amount, 0);
        const pengeluaran = transactions
          .filter((t) => t.date.startsWith(m) && t.type === 'pengeluaran')
          .reduce((s, t) => s + t.amount, 0);
        return { monthKey: m, label: formatMonthShort(m), pemasukan, pengeluaran };
      });

      // Walk backwards from current netWorth to reconstruct historical net worth curve
      const netSeries = new Array<number>(raw.length);
      netSeries[raw.length - 1] = computed.netWorth;
      for (let i = raw.length - 2; i >= 0; i--) {
        const deltaNext = raw[i + 1].pemasukan - raw[i + 1].pengeluaran;
        netSeries[i] = Math.max(0, netSeries[i + 1] - deltaNext);
      }

      return raw.map((r, i) => ({
        ...r,
        asetBersih: netSeries[i],
      }));
    },
    [transactions, computed.netWorth]
  );

  const value: FinanceContextValue = {
    user,
    authReady,
    dataLoading,
    isGuestMode,
    profile,
    accounts,
    debts,
    transactions,
    categories,
    members,
    recurring,
    budgets,
    goals,
    feedbackList,
    activeTab,
    setActiveTab,
    addTxModalOpen,
    addTxInitialMode,
    openAddTxModal,
    closeAddTxModal,
    profileSubView,
    openProfileSubView,
    closeProfileSubView,
    activeQuickMenu,
    openQuickMenu: setActiveQuickMenu,
    notificationsOpen,
    openNotifications,
    closeNotifications,
    financeFilterKind,
    setFinanceFilterKind,
    toast,
    showToast,
    dismissToast,
    ...computed,
    getTrendData,
    signInGoogle,
    signOutUser,
    updatePreferences,
    seedDemoData,
    resetAllData,
    restoreBackupData,
    saveAccount,
    convertAccountCash,
    transferBetweenAccounts,
    sellPhysicalAsset,
    deleteAccount,
    saveDebt,
    recordDebtPayment,
    deleteDebt,
    saveTransaction,
    deleteTransaction,
    saveCategory,
    deleteCategory,
    saveMember,
    deleteMember,
    saveRecurring,
    toggleRecurring,
    runRecurringNow,
    deleteRecurring,
    saveBudget,
    deleteBudget,
    saveGoal,
    contributeGoal,
    deleteGoal,
    importTransactionsBatch,
    submitFeedback,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
