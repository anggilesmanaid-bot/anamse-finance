export type MainTab = 'beranda' | 'keuangan' | 'tambah' | 'histori' | 'profil';

export type QuickMenuKey =
  | 'panduan'
  | 'kategori'
  | 'anggota'
  | 'otomatis'
  | 'hutang_piutang'
  | 'anggaran'
  | 'target_tabungan'
  | 'impor_mutasi'
  | 'personalisasi'
  | 'feedback'
  | 'kalender'
  | 'split_bill'
  | 'kesehatan'
  | 'kalkulator';

export type ProfileSubView =
  | 'aset_fisik'
  | 'kewajiban'
  | 'penyimpanan'
  | 'keamanan'
  | 'notifikasi';
export type AddTransactionMode = 'pengeluaran' | 'pemasukan' | 'konversi';

export type AccentColor = 'red' | 'blue' | 'emerald' | 'indigo' | 'amber' | 'rose';
export type ThemeMode = 'dark' | 'light';
export type CurrencyCode = 'IDR' | 'USD' | 'SGD';
export type AccountKind = 'rekening' | 'tabungan' | 'aset_fisik' | 'kewajiban';
export type DebtKind = 'hutang' | 'piutang';
export type DebtStatus = 'aktif' | 'lunas';
export type GoalStatus = 'aktif' | 'tercapai';
export type TransactionType = 'pemasukan' | 'pengeluaran';
export type RecurringFrequency = 'harian' | 'mingguan' | 'bulanan' | 'tahunan';
export type FeedbackTopic = 'fitur' | 'tampilan' | 'bug' | 'lainnya';

export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
export const MONTH_REGEX = /^[0-9]{4}-[0-9]{2}$/;
export const ACCOUNT_NUMBER_REGEX = /^[0-9\s-]*$/;

export const FIELD_LIMITS = {
  displayName: 80,
  email: 120,
  phoneNumber: 30,
  photoURL: 100000,
  accountName: 80,
  accountNumber: 40,
  institution: 60,
  note: 240,
  personName: 80,
  txTitle: 100,
  categoryName: 50,
  memberName: 60,
  relation: 40,
  recurringTitle: 80,
  goalName: 80,
  feedbackMessage: 500,
} as const;

export const ACCENT_OPTIONS: { key: AccentColor; label: string; hex: string }[] = [
  { key: 'red', label: 'Merah', hex: '#DD1922' },
  { key: 'blue', label: 'Biru', hex: '#0A84FF' },
  { key: 'emerald', label: 'Zamrud', hex: '#30D158' },
  { key: 'indigo', label: 'Indigo', hex: '#5E5CE6' },
  { key: 'amber', label: 'Amber', hex: '#FF9F0A' },
  { key: 'rose', label: 'Mawar', hex: '#FF375F' },
];

export const ACCOUNT_COLORS = [
  '#0088FF',
  '#34C759',
  '#5856D6',
  '#FF9500',
  '#FF3B30',
  '#32ADE6',
  '#AF52DE',
  '#FF2D55',
];

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email?: string;
  phoneNumber?: string;
  photoURL?: string;
  accentColor: AccentColor;
  themeMode: ThemeMode;
  hideBalances: boolean;
  compactNumbers: boolean;
  monthlyTarget: number;
  currency: CurrencyCode;
  seeded: boolean;
}

export type LiabilityDebtKind = 'utang' | 'piutang';
export type DebtInstallmentAction = 'bayar' | 'tambah' | 'sesuaikan';

export interface DebtInstallmentEntry {
  id: string;
  action: DebtInstallmentAction;
  amount: number;
  date: string;
  note: string;
  balanceAfter: number;
}

export interface FinanceAccount {
  id: string;
  ownerId: string;
  kind: AccountKind;
  name: string;
  institution: string;
  accountNumber?: string;
  balance: number;
  note: string;
  color: string;
  photoURL?: string;
  debtKind?: LiabilityDebtKind;
  principalAmount?: number;
  paidAmount?: number;
  dueDate?: string;
  installmentHistory?: DebtInstallmentEntry[];
}

export interface DebtItem {
  id: string;
  ownerId: string;
  kind: DebtKind;
  personName: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: DebtStatus;
  note: string;
}

export interface TransactionItem {
  id: string;
  ownerId: string;
  type: TransactionType;
  title: string;
  amount: number;
  categoryName: string;
  accountName: string;
  memberName: string;
  date: string;
  note: string;
}

export interface CategoryItem {
  id: string;
  ownerId: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface MemberItem {
  id: string;
  ownerId: string;
  name: string;
  relation: string;
  monthlyAllowance: number;
}

export interface RecurringItem {
  id: string;
  ownerId: string;
  title: string;
  type: TransactionType;
  amount: number;
  categoryName: string;
  accountName: string;
  frequency: RecurringFrequency;
  nextDate: string;
  active: boolean;
}

export interface BudgetItem {
  id: string;
  ownerId: string;
  categoryName: string;
  limitAmount: number;
  month: string;
}

export interface SavingsGoal {
  id: string;
  ownerId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  accountName: string;
  color: string;
  status: GoalStatus;
  note: string;
}

export interface FeedbackItem {
  id: string;
  ownerId: string;
  rating: number;
  topic: FeedbackTopic;
  message: string;
  createdAtLabel?: string;
}

export const ACCOUNT_KIND_LABELS: Record<AccountKind, string> = {
  rekening: 'Rekening',
  tabungan: 'Tabungan',
  aset_fisik: 'Aset Fisik',
  kewajiban: 'Kewajiban',
};

export const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  harian: 'Harian',
  mingguan: 'Mingguan',
  bulanan: 'Bulanan',
  tahunan: 'Tahunan',
};

export const FEEDBACK_TOPIC_LABELS: Record<FeedbackTopic, string> = {
  fitur: 'Usulan Fitur',
  tampilan: 'Tampilan & UI',
  bug: 'Laporan Bug',
  lainnya: 'Lainnya',
};

export interface ArtaBackupPayload {
  version: number;
  exportedAt: string;
  profile?: Partial<Pick<UserProfile, 'accentColor' | 'themeMode' | 'currency' | 'monthlyTarget' | 'compactNumbers'>>;
  accounts: FinanceAccount[];
  debts: DebtItem[];
  transactions: TransactionItem[];
  categories: CategoryItem[];
  members: MemberItem[];
  recurring: RecurringItem[];
  budgets: BudgetItem[];
  goals?: SavingsGoal[];
}
