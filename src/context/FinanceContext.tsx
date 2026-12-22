import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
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
} from '../lib/format';
import {
  FIELD_LIMITS,
  type AccentColor,
  type AccountKind,
  type BudgetItem,
  type CategoryItem,
  type CurrencyCode,
  type DebtInstallmentAction,
  type DebtItem,
  type DebtKind,
  type FeedbackItem,
  type FeedbackTopic,
  type FinanceAccount,
  type LiabilityDebtKind,
  type MainTab,
  type MemberItem,
  type QuickMenuKey,
  type RecurringFrequency,
  type RecurringItem,
  type ThemeMode,
  type TransactionItem,
  type TransactionType,
  type UserProfile,
} from '../types/finance';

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
  feedbackList: FeedbackItem[];
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  activeQuickMenu: QuickMenuKey | null;
  openQuickMenu: (key: QuickMenuKey | null) => void;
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
  signInGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updatePreferences: (patch: Partial<Pick<UserProfile, 'displayName' | 'email' | 'phoneNumber' | 'photoURL' | 'accentColor' | 'themeMode' | 'hideBalances' | 'compactNumbers' | 'monthlyTarget' | 'currency'>>) => Promise<void>;
  seedDemoData: () => Promise<void>;

  // CRUD actions
  saveAccount: (payload: Omit<FinanceAccount, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  saveDebt: (payload: Omit<DebtItem, 'id' | 'ownerId'>, existingId?: string) => Promise<void>;
  recordDebtPayment: (debt: DebtItem, addAmount: number) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  saveTransaction: (payload: Omit<TransactionItem, 'id' | 'ownerId'>, existingId?: string, updateAccountBalance?: boolean) => Promise<void>;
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
    displayName: (name?.trim() || 'Pengguna Arta').slice(0, FIELD_LIMITS.displayName),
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
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);

  const [activeTab, setActiveTab] = useState<MainTab>('beranda');
  const [activeQuickMenu, setActiveQuickMenu] = useState<QuickMenuKey | null>(null);
  const [financeFilterKind, setFinanceFilterKind] = useState<AccountKind | 'semua'>('semua');
  const [toast, setToast] = useState<ToastMessage | null>(null);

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
      metaTheme.setAttribute('content', profile.themeMode === 'light' ? '#F4F6FB' : '#080A10');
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
            displayName: String(d.displayName || user?.displayName || 'Pengguna Arta'),
            email: typeof d.email === 'string' ? d.email : user?.email || undefined,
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
  const signInGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk dengan akun Google', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Gagal masuk dengan Google. Silakan coba lagi.', 'error');
      }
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
        displayName: (patch.displayName ?? profile.displayName).trim().slice(0, FIELD_LIMITS.displayName) || 'Pengguna Arta',
        email: patch.email !== undefined ? patch.email.trim() : profile.email,
        phoneNumber: patch.phoneNumber !== undefined ? patch.phoneNumber.trim() : profile.phoneNumber,
        photoURL: patch.photoURL !== undefined ? patch.photoURL.trim() : profile.photoURL,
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
      updateAccountBalance = false
    ) => {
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
      const matchedAccount =
        !existingId && updateAccountBalance
          ? accounts.find((a) => a.name === clean.accountName && a.kind !== 'kewajiban')
          : undefined;

      if (!uid) {
        setTransactions((prev) => {
          const next = existingId
            ? prev.map((t) => (t.id === existingId ? { ...t, ...clean } : t))
            : [{ id, ownerId: 'guest', ...clean }, ...prev];
          return next.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
        });
        if (matchedAccount) {
          const nextBalance = Math.max(
            0,
            matchedAccount.balance + (clean.type === 'pemasukan' ? clean.amount : -clean.amount)
          );
          setAccounts((prev) =>
            prev.map((a) => (a.id === matchedAccount.id ? { ...a, balance: nextBalance } : a))
          );
        }
        showToast(existingId ? 'Transaksi diperbarui' : 'Transaksi dicatat', 'success');
        return;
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
          if (matchedAccount) {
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
        showToast(existingId ? 'Transaksi diperbarui' : 'Transaksi dicatat', 'success');
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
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
    feedbackList,
    activeTab,
    setActiveTab,
    activeQuickMenu,
    openQuickMenu: setActiveQuickMenu,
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
    saveAccount,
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
    submitFeedback,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
