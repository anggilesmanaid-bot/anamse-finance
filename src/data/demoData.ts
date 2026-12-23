import type {
  BudgetItem,
  CategoryItem,
  DebtItem,
  FinanceAccount,
  MemberItem,
  RecurringItem,
  SavingsGoal,
  TransactionItem,
} from '../types/finance';
import { currentMonthISO, shiftMonthISO } from '../lib/format';

export function buildDemoDataset(ownerId: string) {
  const curMonth = currentMonthISO();
  const prev1 = shiftMonthISO(curMonth, -1);
  const prev2 = shiftMonthISO(curMonth, -2);
  const prev3 = shiftMonthISO(curMonth, -3);
  const prev4 = shiftMonthISO(curMonth, -4);
  const prev5 = shiftMonthISO(curMonth, -5);

  const accounts: FinanceAccount[] = [
    {
      id: 'acc_bca',
      ownerId,
      kind: 'rekening',
      name: 'BCA Tahapan',
      institution: 'Bank BCA',
      accountNumber: '8271 0492 3110',
      balance: 28500000,
      note: 'Rekening operasional harian & gaji',
      color: '#0088FF',
    },
    {
      id: 'acc_mandiri',
      ownerId,
      kind: 'rekening',
      name: 'Livin Mandiri',
      institution: 'Bank Mandiri',
      accountNumber: '1320 0084 7712 9',
      balance: 14250000,
      note: 'Pembayaran tagihan & e-wallet',
      color: '#32ADE6',
    },
    {
      id: 'acc_darurat',
      ownerId,
      kind: 'tabungan',
      name: 'Dana Darurat',
      institution: 'Bibit RDPU',
      balance: 65000000,
      note: 'Target 6x pengeluaran bulanan',
      color: '#34C759',
    },
    {
      id: 'acc_liburan',
      ownerId,
      kind: 'tabungan',
      name: 'Deposito Rumah',
      institution: 'Jago Kantong',
      balance: 48000000,
      note: 'Dana muka renovasi 2027',
      color: '#5856D6',
    },
    {
      id: 'acc_emas',
      ownerId,
      kind: 'aset_fisik',
      name: 'Emas Antam 25g',
      institution: 'Logam Mulia',
      balance: 41250000,
      note: 'Disimpan di brankas pribadi',
      color: '#FF9500',
    },
    {
      id: 'acc_motor',
      ownerId,
      kind: 'aset_fisik',
      name: 'Honda ADV 160',
      institution: 'Kendaraan',
      balance: 32000000,
      note: 'Estimasi nilai pasar tahun ini',
      color: '#AF52DE',
    },
    {
      id: 'acc_cc',
      ownerId,
      kind: 'kewajiban',
      name: 'Kartu Kredit',
      institution: 'BCA Card',
      balance: 4650000,
      note: 'Tagihan jatuh tempo tanggal 25',
      color: '#FF3B30',
      debtKind: 'utang',
      principalAmount: 6500000,
      paidAmount: 1850000,
      dueDate: `${curMonth}-25`,
      installmentHistory: [
        {
          id: 'hist_cc_1',
          action: 'bayar',
          amount: 1850000,
          date: `${curMonth}-05`,
          note: 'Pembayaran tagihan minimum + cicilan',
          balanceAfter: 4650000,
        },
      ],
    },
    {
      id: 'acc_cicilan',
      ownerId,
      kind: 'kewajiban',
      name: 'Cicilan Laptop',
      institution: '0% 12 Bulan',
      balance: 12000000,
      note: 'Sisa 6x angsuran bulanan',
      color: '#FF2D55',
      debtKind: 'utang',
      principalAmount: 24000000,
      paidAmount: 12000000,
      dueDate: `${shiftMonthISO(curMonth, 1)}-10`,
      installmentHistory: [
        {
          id: 'hist_lap_2',
          action: 'bayar',
          amount: 2000000,
          date: `${curMonth}-10`,
          note: 'Angsuran bulan ke-6',
          balanceAfter: 12000000,
        },
        {
          id: 'hist_lap_1',
          action: 'bayar',
          amount: 2000000,
          date: `${prev1}-10`,
          note: 'Angsuran bulan ke-5',
          balanceAfter: 14000000,
        },
      ],
    },
  ];

  const debts: DebtItem[] = [
    {
      id: 'debt_piutang_1',
      ownerId,
      kind: 'piutang',
      personName: 'Raka Pratama',
      amount: 7500000,
      paidAmount: 2500000,
      dueDate: `${shiftMonthISO(curMonth, 1)}-15`,
      status: 'aktif',
      note: 'Talangan tiket & hotel trip Bali',
    },
    {
      id: 'debt_piutang_2',
      ownerId,
      kind: 'piutang',
      personName: 'Dina Kusuma',
      amount: 3200000,
      paidAmount: 0,
      dueDate: `${curMonth}-28`,
      status: 'aktif',
      note: 'Pinjaman modal usaha kecil',
    },
    {
      id: 'debt_hutang_1',
      ownerId,
      kind: 'hutang',
      personName: 'Hendra Wijaya',
      amount: 4000000,
      paidAmount: 1500000,
      dueDate: `${shiftMonthISO(curMonth, 1)}-05`,
      status: 'aktif',
      note: 'Sisa patungan servis kendaraan',
    },
  ];

  const categories: CategoryItem[] = [
    { id: 'cat_gaji', ownerId, name: 'Gaji', type: 'pemasukan', icon: 'Briefcase', color: '#34C759' },
    { id: 'cat_freelance', ownerId, name: 'Proyek', type: 'pemasukan', icon: 'Laptop', color: '#32ADE6' },
    { id: 'cat_makan', ownerId, name: 'Makanan', type: 'pengeluaran', icon: 'Utensils', color: '#FF9500' },
    { id: 'cat_transport', ownerId, name: 'Transportasi', type: 'pengeluaran', icon: 'Car', color: '#0088FF' },
    { id: 'cat_tagihan', ownerId, name: 'Tagihan', type: 'pengeluaran', icon: 'Zap', color: '#FF3B30' },
    { id: 'cat_belanja', ownerId, name: 'Belanja', type: 'pengeluaran', icon: 'ShoppingBag', color: '#AF52DE' },
    { id: 'cat_kesehatan', ownerId, name: 'Kesehatan', type: 'pengeluaran', icon: 'HeartPulse', color: '#FF2D55' },
    { id: 'cat_hiburan', ownerId, name: 'Hiburan', type: 'pengeluaran', icon: 'Film', color: '#5856D6' },
  ];

  const members: MemberItem[] = [
    { id: 'mem_self', ownerId, name: 'Siti Nazila', relation: 'Diri Sendiri', monthlyAllowance: 0 },
    { id: 'mem_partner', ownerId, name: 'Arif Santoso', relation: 'Pasangan', monthlyAllowance: 3500000 },
    { id: 'mem_parent', ownerId, name: 'Ibu', relation: 'Orang Tua', monthlyAllowance: 2000000 },
  ];

  const recurring: RecurringItem[] = [
    {
      id: 'rec_gaji',
      ownerId,
      title: 'Gaji Bulanan',
      type: 'pemasukan',
      amount: 16500000,
      categoryName: 'Gaji',
      accountName: 'BCA Tahapan',
      frequency: 'bulanan',
      nextDate: `${shiftMonthISO(curMonth, 1)}-01`,
      active: true,
    },
    {
      id: 'rec_internet',
      ownerId,
      title: 'Internet Fiber & Cloud',
      type: 'pengeluaran',
      amount: 485000,
      categoryName: 'Tagihan',
      accountName: 'Livin Mandiri',
      frequency: 'bulanan',
      nextDate: `${shiftMonthISO(curMonth, 1)}-10`,
      active: true,
    },
    {
      id: 'rec_gym',
      ownerId,
      title: 'Keanggotaan Kebugaran',
      type: 'pengeluaran',
      amount: 450000,
      categoryName: 'Kesehatan',
      accountName: 'Kartu Kredit',
      frequency: 'bulanan',
      nextDate: `${shiftMonthISO(curMonth, 1)}-15`,
      active: true,
    },
  ];

  const budgets: BudgetItem[] = [
    { id: 'bud_makan', ownerId, categoryName: 'Makanan', limitAmount: 3500000, month: curMonth },
    { id: 'bud_transport', ownerId, categoryName: 'Transportasi', limitAmount: 1500000, month: curMonth },
    { id: 'bud_belanja', ownerId, categoryName: 'Belanja', limitAmount: 2500000, month: curMonth },
    { id: 'bud_tagihan', ownerId, categoryName: 'Tagihan', limitAmount: 2000000, month: curMonth },
  ];

  const transactions: TransactionItem[] = [
    // Current month
    { id: 'tx_c1', ownerId, type: 'pemasukan', title: 'Gaji Bulanan', amount: 16500000, categoryName: 'Gaji', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${curMonth}-01`, note: 'Transfer payroll' },
    { id: 'tx_c2', ownerId, type: 'pemasukan', title: 'Desain Antarmuka Proyek', amount: 4200000, categoryName: 'Proyek', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${curMonth}-08`, note: 'Termin pelunasan' },
    { id: 'tx_c3', ownerId, type: 'pengeluaran', title: 'Belanja Bulanan Supermarket', amount: 1420000, categoryName: 'Makanan', accountName: 'Livin Mandiri', memberName: 'Siti Nazila', date: `${curMonth}-04`, note: 'Kebutuhan dapur' },
    { id: 'tx_c4', ownerId, type: 'pengeluaran', title: 'Listrik & Internet Fiber', amount: 1185000, categoryName: 'Tagihan', accountName: 'Livin Mandiri', memberName: 'Siti Nazila', date: `${curMonth}-10`, note: 'Auto debit bulanan' },
    { id: 'tx_c5', ownerId, type: 'pengeluaran', title: 'Bahan Bakar & Tol', amount: 640000, categoryName: 'Transportasi', accountName: 'BCA Tahapan', memberName: 'Arif Santoso', date: `${curMonth}-12`, note: 'Perjalanan dalam kota' },
    { id: 'tx_c6', ownerId, type: 'pengeluaran', title: 'Makan Malam Keluarga', amount: 580000, categoryName: 'Makanan', accountName: 'Kartu Kredit', memberName: 'Siti Nazila', date: `${curMonth}-16`, note: 'Akhir pekan bersama' },
    { id: 'tx_c7', ownerId, type: 'pengeluaran', title: 'Peralatan Kerja & Buku', amount: 890000, categoryName: 'Belanja', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${curMonth}-19`, note: 'Ergonomi meja kerja' },
    { id: 'tx_c8', ownerId, type: 'pengeluaran', title: 'Kopi & Sarapan', amount: 165000, categoryName: 'Makanan', accountName: 'Livin Mandiri', memberName: 'Siti Nazila', date: `${curMonth}-21`, note: 'Meeting pagi' },
    // Previous 5 months for rich realistic trend chart
    { id: 'tx_p1_in', ownerId, type: 'pemasukan', title: 'Gaji & Bonus Proyek', amount: 19200000, categoryName: 'Gaji', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${prev1}-02`, note: '' },
    { id: 'tx_p1_out', ownerId, type: 'pengeluaran', title: 'Pengeluaran Rutin Bulan Lalu', amount: 9400000, categoryName: 'Tagihan', accountName: 'Livin Mandiri', memberName: 'Siti Nazila', date: `${prev1}-18`, note: '' },
    { id: 'tx_p2_in', ownerId, type: 'pemasukan', title: 'Gaji Bulanan', amount: 16500000, categoryName: 'Gaji', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${prev2}-02`, note: '' },
    { id: 'tx_p2_out', ownerId, type: 'pengeluaran', title: 'Pengeluaran & Perjalanan', amount: 11200000, categoryName: 'Hiburan', accountName: 'Kartu Kredit', memberName: 'Arif Santoso', date: `${prev2}-20`, note: '' },
    { id: 'tx_p3_in', ownerId, type: 'pemasukan', title: 'Gaji & Konsultasi', amount: 18100000, categoryName: 'Proyek', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${prev3}-03`, note: '' },
    { id: 'tx_p3_out', ownerId, type: 'pengeluaran', title: 'Kebutuhan Rumah Tangga', amount: 8800000, categoryName: 'Makanan', accountName: 'Livin Mandiri', memberName: 'Siti Nazila', date: `${prev3}-17`, note: '' },
    { id: 'tx_p4_in', ownerId, type: 'pemasukan', title: 'Gaji Bulanan', amount: 16500000, categoryName: 'Gaji', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${prev4}-02`, note: '' },
    { id: 'tx_p4_out', ownerId, type: 'pengeluaran', title: 'Servis & Tagihan Rutin', amount: 10300000, categoryName: 'Transportasi', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${prev4}-14`, note: '' },
    { id: 'tx_p5_in', ownerId, type: 'pemasukan', title: 'Gaji Bulanan', amount: 15800000, categoryName: 'Gaji', accountName: 'BCA Tahapan', memberName: 'Siti Nazila', date: `${prev5}-02`, note: '' },
    { id: 'tx_p5_out', ownerId, type: 'pengeluaran', title: 'Pengeluaran Rutin', amount: 9150000, categoryName: 'Belanja', accountName: 'Livin Mandiri', memberName: 'Siti Nazila', date: `${prev5}-19`, note: '' },
  ];

  const goals: SavingsGoal[] = [
    {
      id: 'goal_darurat',
      ownerId,
      name: 'Dana Darurat 6 Bulan',
      targetAmount: 90000000,
      currentAmount: 65000000,
      targetDate: `${shiftMonthISO(curMonth, 5)}-30`,
      accountName: 'Dana Darurat',
      color: '#30D158',
      status: 'aktif',
      note: 'Buffer aman untuk kebutuhan tak terduga keluarga',
    },
    {
      id: 'goal_liburan',
      ownerId,
      name: 'Liburan Keluarga',
      targetAmount: 25000000,
      currentAmount: 14500000,
      targetDate: `${shiftMonthISO(curMonth, 3)}-20`,
      accountName: 'BCA Tahapan',
      color: '#0A84FF',
      status: 'aktif',
      note: 'Tiket pesawat, penginapan & akomodasi',
    },
    {
      id: 'goal_renovasi',
      ownerId,
      name: 'Renovasi Rumah 2027',
      targetAmount: 120000000,
      currentAmount: 48000000,
      targetDate: `${shiftMonthISO(curMonth, 11)}-15`,
      accountName: 'Deposito Rumah',
      color: '#5E5CE6',
      status: 'aktif',
      note: 'Perbaikan dapur & kanopi teras',
    },
  ];

  return { accounts, debts, categories, members, recurring, budgets, goals, transactions };
}
