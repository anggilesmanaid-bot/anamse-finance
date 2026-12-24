import { type PointerEvent as ReactPointerEvent, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  IOS27ArrowDownLeft,
  IOS27ArrowDownRight,
  IOS27ArrowUpRight,
  IOS27ChevronRight,
  IOS27CreditCard,
  IOS27Eye,
  IOS27EyeOff,
  IOS27Landmark,
} from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { currentMonthISO, formatCurrency, formatDateID, formatMonthLong, formatShortAxis } from '../../lib/format';
import { ACCENT_OPTIONS, type ProfileSubView, type QuickMenuKey } from '../../types/finance';
import { OneUICategoryBadge } from '../ui/CategoryIcon';
import { AppleOSAppIcon, type AppleOSIconName } from '../ui/AppleOSIcon';
import { getBankCardBackground } from '../ui/BankLogo';
import { isCreditCardAccount, parseAccountTypeFromNote } from '../../data/bankAccountTypes';
import { parseCreditCardMetaFromNote } from '../../data/creditCardRules';

const QUICK_MENUS: {
  key: string;
  icon: AppleOSIconName;
  label: string;
  desc: string;
  quickMenu?: QuickMenuKey;
  subView?: ProfileSubView;
}[] = [
  { key: 'kalender', icon: 'kalender', label: 'Kalender', desc: 'Arus kas & tempo', quickMenu: 'kalender' },
  { key: 'split_bill', icon: 'split_bill', label: 'Split Bill', desc: 'Bagi tagihan', quickMenu: 'split_bill' },
  { key: 'kategori', icon: 'kategori', label: 'Kategori', desc: 'Atur pos', quickMenu: 'kategori' },
  { key: 'aset_fisik', icon: 'aset_fisik', label: 'Aset Fisik', desc: 'Emas & properti', subView: 'aset_fisik' },
  { key: 'hutang_piutang', icon: 'hutang_piutang', label: 'Hutang Piutang', desc: 'Kewajiban & cicilan', subView: 'kewajiban' },
  { key: 'anggaran', icon: 'anggaran', label: 'Anggaran', desc: 'Batas bulan', quickMenu: 'anggaran' },
];

const HERO_SLIDE_LABELS = [
  'Aset Bersih',
  'Rekening',
  'Limit KK',
  'Utang',
  'Piutang',
] as const;

export function HomeView() {
  const {
    profile,
    accounts,
    debts,
    totalRekening,
    totalTabungan,
    totalPiutang,
    totalKewajiban,
    totalAset,
    netWorth,
    monthlyIncome,
    monthlyExpense,
    monthlyNet,
    getTrendData,
    transactions,
    categories,
    setActiveTab,
    setFinanceFilterKind,
    openQuickMenu,
    openProfileSubView,
    updatePreferences,
  } = useFinance();

  const toggleHideBalances = () => {
    void updatePreferences({ hideBalances: !profile.hideBalances });
  };

  const [range, setRange] = useState<3 | 6 | 12>(6);
  const [chartMode, setChartMode] = useState<'arus_kas' | 'aset_bersih'>('arus_kas');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isMouseDragging, setIsMouseDragging] = useState(false);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const mouseDragRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
  }>({ active: false, startX: 0, startScrollLeft: 0 });

  const accentHex = ACCENT_OPTIONS.find((a) => a.key === profile.accentColor)?.hex || '#DD1922';
  const isRedHeroBackground = profile.accentColor === 'red' || profile.accentColor === 'rose';

  const fmt = (val: number, opts?: { showSign?: boolean; forceFull?: boolean }) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: opts?.forceFull ? false : profile.compactNumbers,
      showSign: opts?.showSign,
    });

  const trendData = useMemo(() => getTrendData(range), [getTrendData, range]);

  const monthAnalytics = useMemo(() => {
    const thisMonth = currentMonthISO();
    const [yy, mm] = thisMonth.split('-').map(Number);
    const prevDate = new Date(yy, mm - 2, 1);
    const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    let prevIncome = 0;
    let prevExpense = 0;
    const catTotals = new Map<string, number>();

    for (const tx of transactions) {
      const m = tx.date.slice(0, 7);
      if (m === prevMonth) {
        if (tx.type === 'pemasukan') prevIncome += tx.amount;
        else prevExpense += tx.amount;
      }
      if (m === thisMonth && tx.type === 'pengeluaran') {
        const key = tx.categoryName || 'Lainnya';
        catTotals.set(key, (catTotals.get(key) || 0) + tx.amount);
      }
    }

    const FALLBACK_COLORS = ['#FF453A', '#FF9F0A', '#0A84FF', '#30D158', '#BF5AF2', '#5AC8FA', '#FF375F'];
    const totalExpenseThisMonth = Array.from(catTotals.values()).reduce((s, v) => s + v, 0);
    const sorted = Array.from(catTotals.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value], idx) => {
        const catObj = categories.find((c) => c.name === name);
        return {
          name,
          value,
          color: catObj?.color || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
          pct: totalExpenseThisMonth > 0 ? Math.round((value / totalExpenseThisMonth) * 100) : 0,
        };
      });

    const otherValue = totalExpenseThisMonth - sorted.reduce((s, x) => s + x.value, 0);
    if (otherValue > 0) {
      sorted.push({
        name: 'Lainnya',
        value: otherValue,
        color: '#8E8E93',
        pct: totalExpenseThisMonth > 0 ? Math.round((otherValue / totalExpenseThisMonth) * 100) : 0,
      });
    }

    const pctDelta = (curr: number, prev: number): number | null => {
      if (prev <= 0) return null;
      return Math.round(((curr - prev) / prev) * 100);
    };

    return {
      incomeDelta: pctDelta(monthlyIncome, prevIncome),
      expenseDelta: pctDelta(monthlyExpense, prevExpense),
      categoryBreakdown: sorted,
      totalExpenseThisMonth,
    };
  }, [transactions, categories, monthlyIncome, monthlyExpense]);

  const assetSharePct =
    totalAset + totalKewajiban > 0
      ? Math.round((totalAset / (totalAset + totalKewajiban)) * 100)
      : 100;

  const heroMetrics = useMemo(() => {
    const rekeningAccounts = accounts.filter((a) => a.kind === 'rekening');
    const tabunganAccounts = accounts.filter((a) => a.kind === 'tabungan');
    const totalRekTab = totalRekening + totalTabungan;
    const rekeningSharePct =
      totalRekTab > 0 ? Math.round((totalRekening / totalRekTab) * 100) : 100;

    const creditCards = accounts.filter((a) => isCreditCardAccount(a));
    let totalCcLimit = 0;
    let totalCcUsed = 0;
    let totalCcRemaining = 0;
    for (const card of creditCards) {
      const parsed = parseAccountTypeFromNote(card.note);
      const ccMeta = parseCreditCardMetaFromNote(parsed.cleanNote);
      const limit = ccMeta.creditLimit ?? 0;
      const used = Math.max(0, Number(card.balance) || 0);
      totalCcLimit += limit;
      totalCcUsed += used;
      if (limit > 0) {
        totalCcRemaining += Math.max(0, limit - used);
      }
    }
    const ccUsagePct =
      totalCcLimit > 0 ? Math.min(100, Math.round((totalCcUsed / totalCcLimit) * 100)) : 0;

    const utangAccounts = accounts.filter(
      (a) => a.kind === 'kewajiban' && a.debtKind !== 'piutang'
    );
    const utangDebts = debts.filter((d) => d.kind === 'hutang');
    const totalUtangPaid =
      utangAccounts.reduce((s, a) => s + Math.max(0, Number(a.paidAmount) || 0), 0) +
      utangDebts.reduce((s, d) => s + Math.max(0, Number(d.paidAmount) || 0), 0);
    const totalUtangRemaining = totalKewajiban;
    const totalUtangNonCc = Math.max(0, totalUtangRemaining - totalCcUsed);
    const totalUtangGross = totalUtangRemaining + totalUtangPaid;
    const utangPaidPct =
      totalUtangGross > 0
        ? Math.min(100, Math.round((totalUtangPaid / totalUtangGross) * 100))
        : 0;
    const utangActiveCount =
      utangAccounts.filter((a) => a.balance > 0).length +
      utangDebts.filter((d) => d.status === 'aktif').length;

    const piutangAccounts = accounts.filter(
      (a) => a.kind === 'kewajiban' && a.debtKind === 'piutang'
    );
    const piutangDebts = debts.filter((d) => d.kind === 'piutang');
    const totalPiutangPaid =
      piutangAccounts.reduce((s, a) => s + Math.max(0, Number(a.paidAmount) || 0), 0) +
      piutangDebts.reduce((s, d) => s + Math.max(0, Number(d.paidAmount) || 0), 0);
    const totalPiutangGross = totalPiutang + totalPiutangPaid;
    const piutangCollectedPct =
      totalPiutangGross > 0
        ? Math.min(100, Math.round((totalPiutangPaid / totalPiutangGross) * 100))
        : 0;
    const piutangActiveCount =
      piutangAccounts.filter((a) => a.balance > 0).length +
      piutangDebts.filter((d) => d.status === 'aktif').length;

    return {
      rekeningCount: rekeningAccounts.length + tabunganAccounts.length,
      totalRekTab,
      rekeningSharePct,
      ccCount: creditCards.length,
      totalCcLimit,
      totalCcUsed,
      totalCcRemaining,
      ccUsagePct,
      totalUtangRemaining,
      totalUtangNonCc,
      totalUtangPaid,
      utangPaidPct,
      utangActiveCount,
      totalPiutangPaid,
      piutangCollectedPct,
      piutangActiveCount,
    };
  }, [accounts, debts, totalRekening, totalTabungan, totalKewajiban, totalPiutang]);

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current;
    const clamped = Math.max(0, Math.min(HERO_SLIDE_LABELS.length - 1, index));
    setActiveSlide(clamped);
    if (!el) return;
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide && idx >= 0 && idx < HERO_SLIDE_LABELS.length) {
      setActiveSlide(idx);
    }
  };

  const handleCarouselPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    const el = carouselRef.current;
    if (!el) return;
    setIsMouseDragging(true);
    mouseDragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
  };

  const handleCarouselPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = mouseDragRef.current;
    const el = carouselRef.current;
    if (!drag.active || !el) return;
    const dx = e.clientX - drag.startX;
    el.scrollLeft = drag.startScrollLeft - dx;
  };

  const handleCarouselPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = mouseDragRef.current;
    const el = carouselRef.current;
    if (!drag.active || !el) return;
    mouseDragRef.current.active = false;
    setIsMouseDragging(false);
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 40) {
      const target = dx < 0 ? activeSlide + 1 : activeSlide - 1;
      scrollToSlide(target);
    } else {
      scrollToSlide(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    }
  };

  const savingRatePct =
    monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) : 0;

  const recentTx = transactions.slice(0, 4);

  const categoryColorMap = useMemo(() => {
    const map = new Map<string, { color: string; icon: string }>();
    categories.forEach((c) => map.set(c.name, { color: c.color, icon: c.icon }));
    return map;
  }, [categories]);

  const EyeToggleBtn = (
    <button
      type="button"
      onClick={toggleHideBalances}
      aria-label={profile.hideBalances ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
      title={profile.hideBalances ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
      className="p-1 text-white/85 hover:text-white flex items-center justify-center transition-opacity hover:opacity-80 cursor-pointer shrink-0"
    >
      {profile.hideBalances ? (
        <IOS27EyeOff className="w-[17px] h-[17px]" />
      ) : (
        <IOS27Eye className="w-[17px] h-[17px]" />
      )}
    </button>
  );

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* 1. Swipeable Hero Summary Cards */}
      <section aria-label="Kartu kalkulasi keuangan" className="space-y-2.5">
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          onPointerDown={handleCarouselPointerDown}
          onPointerMove={handleCarouselPointerMove}
          onPointerUp={handleCarouselPointerUp}
          onPointerCancel={handleCarouselPointerUp}
          className={`flex overflow-x-auto no-scrollbar rounded-[22px] shadow-[0_16px_40px_rgba(0,0,0,0.42)] select-none md:cursor-grab md:active:cursor-grabbing ${
            isMouseDragging ? 'snap-none' : 'snap-x snap-mandatory'
          }`}
        >
          {/* Slide 1: Aset Bersih */}
          <div
            className="w-full shrink-0 snap-center snap-always relative overflow-hidden rounded-[22px] border border-white/20 px-4 py-5 sm:px-6 sm:py-6 min-h-[178px] sm:min-h-[196px] flex flex-col justify-between"
            style={{
              background: getBankCardBackground('', 'Arta', accentHex),
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/10"
            />

            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  Aset Bersih
                </h2>
                <span aria-hidden="true" className="text-white/45 text-xs">·</span>
                <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/75 truncate">
                  {formatMonthLong(currentMonthISO())}
                </p>
              </div>

              <span className="h-8 sm:h-9 flex items-center justify-center shrink-0">
                <img
                  src={
                    isRedHeroBackground
                      ? '/assets/aistudio/Salinan_dari_COMING_3_e5a2ec92.PNG'
                      : '/assets/aistudio/logo_anamsel_transparent.png'
                  }
                  alt="Logo ANAMSEL Finance"
                  className="h-7 sm:h-8 w-auto object-contain select-none pointer-events-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
                />
              </span>
            </div>

            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="text-[24px] sm:text-[30px] font-semibold tracking-tight leading-none text-white tabular-nums break-words">
                    {fmt(netWorth)}
                  </div>
                  {EyeToggleBtn}
                </div>
              </div>

              <div className="w-full lg:w-[270px] shrink-0 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/75">Rasio Kekayaan</span>
                  <span className="text-white font-semibold tabular-nums">{assetSharePct}% Aset</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${assetSharePct}%`, backgroundColor: '#30D158' }}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${100 - assetSharePct}%`, backgroundColor: '#FF453A' }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/65">
                  <span>Aset + Piutang</span>
                  <span>Hutang & Kewajiban</span>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/15">
              <p className="text-[11px] sm:text-xs text-white/80 truncate">
                Total aset{' '}
                <span className="text-white font-semibold tabular-nums">{fmt(totalAset)}</span>
                <span aria-hidden="true" className="mx-1.5 text-white/55">−</span>
                kewajiban{' '}
                <span className="text-[#FFD1CE] font-semibold tabular-nums">{fmt(totalKewajiban)}</span>
              </p>
            </div>
          </div>

          {/* Slide 2: Kalkulasi Rekening */}
          <div
            className="w-full shrink-0 snap-center snap-always relative overflow-hidden rounded-[22px] border border-white/20 px-4 py-5 sm:px-6 sm:py-6 min-h-[178px] sm:min-h-[196px] flex flex-col justify-between"
            style={{
              background: 'linear-gradient(135deg, #0D47A1 0%, #0A66C2 48%, #071E3D 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/18 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/10"
            />

            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  Kalkulasi Rekening
                </h2>
                <span aria-hidden="true" className="text-white/45 text-xs">·</span>
                <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/75 truncate tabular-nums">
                  {heroMetrics.rekeningCount} Akun
                </p>
              </div>

              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-[22.5%] bg-white/15 flex items-center justify-center text-white shrink-0">
                <IOS27Landmark className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
            </div>

            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/75">Total Dana Cair &amp; Tabungan</p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <div className="text-[24px] sm:text-[30px] font-semibold tracking-tight leading-none text-white tabular-nums break-words">
                    {fmt(heroMetrics.totalRekTab)}
                  </div>
                  {EyeToggleBtn}
                </div>
              </div>

              <div className="w-full lg:w-[270px] shrink-0 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/75">Komposisi Dana</span>
                  <span className="text-white font-semibold tabular-nums">
                    {heroMetrics.rekeningSharePct}% Rekening
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${heroMetrics.rekeningSharePct}%`, backgroundColor: '#30D158' }}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${100 - heroMetrics.rekeningSharePct}%`,
                      backgroundColor: '#64D2FF',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/65">
                  <span>Rekening &amp; Tunai</span>
                  <span>Tabungan</span>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/15">
              <p className="text-[11px] sm:text-xs text-white/80 truncate">
                Rekening{' '}
                <span className="text-white font-semibold tabular-nums">{fmt(totalRekening)}</span>
                <span aria-hidden="true" className="mx-1.5 text-white/55">·</span>
                Tabungan{' '}
                <span className="text-[#BCEBFF] font-semibold tabular-nums">{fmt(totalTabungan)}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setFinanceFilterKind('rekening');
                  setActiveTab('keuangan');
                }}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-white/90 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Detail</span>
                <IOS27ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Slide 3: Kalkulasi Limit Kartu Kredit */}
          <div
            className="w-full shrink-0 snap-center snap-always relative overflow-hidden rounded-[22px] border border-white/20 px-4 py-5 sm:px-6 sm:py-6 min-h-[178px] sm:min-h-[196px] flex flex-col justify-between"
            style={{
              background: 'linear-gradient(135deg, #3A3A40 0%, #1F2024 54%, #0B0B0E 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/16 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/10"
            />

            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  Limit Kartu Kredit
                </h2>
                <span aria-hidden="true" className="text-white/45 text-xs">·</span>
                <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/75 truncate tabular-nums">
                  {heroMetrics.ccCount} Kartu
                </p>
              </div>

              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-[22.5%] bg-white/15 flex items-center justify-center text-white shrink-0">
                <IOS27CreditCard className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
            </div>

            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/75">
                  {heroMetrics.totalCcLimit > 0
                    ? 'Sisa Limit Tersedia'
                    : 'Total Tagihan Kartu Kredit'}
                </p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <div className="text-[24px] sm:text-[30px] font-semibold tracking-tight leading-none text-white tabular-nums break-words">
                    {fmt(
                      heroMetrics.totalCcLimit > 0
                        ? heroMetrics.totalCcRemaining
                        : heroMetrics.totalCcUsed
                    )}
                  </div>
                  {EyeToggleBtn}
                </div>
              </div>

              <div className="w-full lg:w-[270px] shrink-0 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/75">Pemakaian Limit</span>
                  <span className="text-white font-semibold tabular-nums">
                    {heroMetrics.ccUsagePct}% Terpakai
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${heroMetrics.ccUsagePct}%`,
                      backgroundColor: heroMetrics.ccUsagePct >= 80 ? '#FF453A' : '#FF9F0A',
                    }}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${100 - heroMetrics.ccUsagePct}%`,
                      backgroundColor: '#30D158',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/65">
                  <span>Terpakai</span>
                  <span>Tersisa</span>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/15">
              <p className="text-[11px] sm:text-xs text-white/80 truncate">
                Total limit{' '}
                <span className="text-white font-semibold tabular-nums">
                  {fmt(heroMetrics.totalCcLimit)}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-white/55">·</span>
                Terpakai{' '}
                <span className="text-[#FFD699] font-semibold tabular-nums">
                  {fmt(heroMetrics.totalCcUsed)}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setFinanceFilterKind('kewajiban');
                  setActiveTab('keuangan');
                }}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-white/90 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Detail</span>
                <IOS27ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Slide 4: Kalkulasi Utang */}
          <div
            className="w-full shrink-0 snap-center snap-always relative overflow-hidden rounded-[22px] border border-white/20 px-4 py-5 sm:px-6 sm:py-6 min-h-[178px] sm:min-h-[196px] flex flex-col justify-between"
            style={{
              background: 'linear-gradient(135deg, #7B1626 0%, #4E0C17 55%, #1D0409 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/16 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/10"
            />

            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  Kalkulasi Utang
                </h2>
                <span aria-hidden="true" className="text-white/45 text-xs">·</span>
                <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/75 truncate tabular-nums">
                  {heroMetrics.utangActiveCount} Pos Aktif
                </p>
              </div>

              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-[22.5%] bg-white/15 flex items-center justify-center text-white shrink-0">
                <IOS27ArrowUpRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
            </div>

            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/75">Total Utang &amp; Kewajiban</p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <div className="text-[24px] sm:text-[30px] font-semibold tracking-tight leading-none text-white tabular-nums break-words">
                    {fmt(heroMetrics.totalUtangRemaining)}
                  </div>
                  {EyeToggleBtn}
                </div>
              </div>

              <div className="w-full lg:w-[270px] shrink-0 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/75">Progres Pelunasan</span>
                  <span className="text-white font-semibold tabular-nums">
                    {heroMetrics.utangPaidPct}% Terbayar
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${heroMetrics.utangPaidPct}%`, backgroundColor: '#30D158' }}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${100 - heroMetrics.utangPaidPct}%`, backgroundColor: '#FF453A' }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/65">
                  <span>Sudah Dibayar</span>
                  <span>Sisa Tagihan</span>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/15">
              <p className="text-[11px] sm:text-xs text-white/80 truncate">
                Cicilan &amp; pribadi{' '}
                <span className="text-white font-semibold tabular-nums">
                  {fmt(heroMetrics.totalUtangNonCc)}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-white/55">·</span>
                Kartu kredit{' '}
                <span className="text-[#FFD1CE] font-semibold tabular-nums">
                  {fmt(heroMetrics.totalCcUsed)}
                </span>
              </p>
              <button
                type="button"
                onClick={() => openProfileSubView('kewajiban', 'beranda')}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-white/90 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Detail</span>
                <IOS27ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Slide 5: Kalkulasi Piutang */}
          <div
            className="w-full shrink-0 snap-center snap-always relative overflow-hidden rounded-[22px] border border-white/20 px-4 py-5 sm:px-6 sm:py-6 min-h-[178px] sm:min-h-[196px] flex flex-col justify-between"
            style={{
              background: 'linear-gradient(135deg, #0D5C43 0%, #073D2C 56%, #042118 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-white/16 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/10"
            />

            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
                  Kalkulasi Piutang
                </h2>
                <span aria-hidden="true" className="text-white/45 text-xs">·</span>
                <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/75 truncate tabular-nums">
                  {heroMetrics.piutangActiveCount} Tagihan
                </p>
              </div>

              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-[22.5%] bg-white/15 flex items-center justify-center text-white shrink-0">
                <IOS27ArrowDownLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
            </div>

            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/75">Total Piutang Aktif</p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <div className="text-[24px] sm:text-[30px] font-semibold tracking-tight leading-none text-white tabular-nums break-words">
                    {fmt(totalPiutang)}
                  </div>
                  {EyeToggleBtn}
                </div>
              </div>

              <div className="w-full lg:w-[270px] shrink-0 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/75">Progres Diterima</span>
                  <span className="text-white font-semibold tabular-nums">
                    {heroMetrics.piutangCollectedPct}% Terkumpul
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden flex">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${heroMetrics.piutangCollectedPct}%`,
                      backgroundColor: '#30D158',
                    }}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${100 - heroMetrics.piutangCollectedPct}%`,
                      backgroundColor: '#64D2FF',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-white/65">
                  <span>Sudah Diterima</span>
                  <span>Belum Masuk</span>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between gap-3 pt-2.5 mt-2.5 border-t border-white/15">
              <p className="text-[11px] sm:text-xs text-white/80 truncate">
                Sudah diterima{' '}
                <span className="text-white font-semibold tabular-nums">
                  {fmt(heroMetrics.totalPiutangPaid)}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-white/55">·</span>
                Belum masuk{' '}
                <span className="text-[#BCEBFF] font-semibold tabular-nums">{fmt(totalPiutang)}</span>
              </p>
              <button
                type="button"
                onClick={() => openProfileSubView('kewajiban', 'beranda')}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-white/90 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Detail</span>
                <IOS27ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Carousel Navigation Dots & Arrows */}
        <div className="flex items-center justify-between gap-3 px-1">
          <button
            type="button"
            onClick={() => scrollToSlide(activeSlide - 1)}
            disabled={activeSlide === 0}
            aria-label="Kartu sebelumnya"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
          >
            <IOS27ChevronRight className="w-3.5 h-3.5 rotate-180" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih kartu ringkasan">
            {HERO_SLIDE_LABELS.map((label, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Lihat kartu ${label}`}
                  title={label}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'w-6 accent-bg'
                      : 'w-1.5 bg-black/20 dark:bg-white/25 hover:bg-black/35 dark:hover:bg-white/45'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollToSlide(activeSlide + 1)}
            disabled={activeSlide === HERO_SLIDE_LABELS.length - 1}
            aria-label="Kartu berikutnya"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
          >
            <IOS27ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 2. Quick Action Icon Menus */}
      <section aria-label="Menu cepat" className="apple-card rounded-[24px] px-3.5 py-3 sm:px-5 sm:py-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">Menu Lainnya</h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-x-2 gap-y-3 sm:gap-x-3">
          {QUICK_MENUS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                if (item.subView) {
                  openProfileSubView(item.subView, 'beranda');
                } else if (item.quickMenu) {
                  openQuickMenu(item.quickMenu);
                }
              }}
              className="group flex flex-col items-center justify-start text-center gap-1.5 sm:gap-2 hover:opacity-90 active:scale-[0.96] transition-all cursor-pointer py-0.5"
            >
              <AppleOSAppIcon
                name={item.icon}
                sizeClass="w-[54px] h-[54px] sm:w-[64px] sm:h-[64px] lg:w-[70px] lg:h-[70px] transition-transform duration-200 group-hover:scale-[1.04]"
              />
              <div className="flex flex-col items-center min-w-0 max-w-full px-0.5">
                <span className="text-[11px] sm:text-[13px] font-medium text-[#F5F5F7] leading-tight line-clamp-2">
                  {item.label}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Monthly Income & Expense Summary + Financial Trend Chart */}
      <section className="apple-card rounded-[24px] p-4 sm:p-6 space-y-6">
        <div className="space-y-3 pb-4 border-b border-white/[0.08]">
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
              <span
                className="hidden sm:flex w-8 h-8 lg:w-9 lg:h-9 rounded-[22.5%] bg-[#34C759]/18 items-center justify-center shrink-0 mt-0.5 text-[#34C759]"
              >
                <IOS27ArrowDownRight className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-[#A1A1A6]">
                  <span className="sm:hidden">Pemasukan</span>
                  <span className="hidden sm:inline">Pemasukan Bulan Ini</span>
                </p>
                <p className="text-[15px] sm:text-lg lg:text-xl font-semibold tracking-tight leading-snug text-[#30D158] tabular-nums mt-0.5 break-words">
                  {fmt(monthlyIncome, { showSign: true })}
                </p>
                {monthAnalytics.incomeDelta !== null && (
                  <p
                    className={`text-[10.5px] font-medium mt-0.5 tabular-nums ${
                      monthAnalytics.incomeDelta >= 0 ? 'text-[#30D158]' : 'text-[#FF453A]'
                    }`}
                  >
                    {monthAnalytics.incomeDelta >= 0 ? '↑' : '↓'} {Math.abs(monthAnalytics.incomeDelta)}% vs bulan lalu
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 border-l border-black/[0.08] dark:border-white/[0.08] pl-3 sm:pl-6">
              <span
                className="hidden sm:flex w-8 h-8 lg:w-9 lg:h-9 rounded-[22.5%] bg-[#FF453A]/18 items-center justify-center shrink-0 mt-0.5 text-[#FF453A]"
              >
                <IOS27ArrowUpRight className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-[#A1A1A6]">
                  <span className="sm:hidden">Pengeluaran</span>
                  <span className="hidden sm:inline">Pengeluaran Bulan Ini</span>
                </p>
                <p className="text-[15px] sm:text-lg lg:text-xl font-semibold tracking-tight leading-snug text-[#FF453A] tabular-nums mt-0.5 break-words">
                  {profile.hideBalances ? fmt(monthlyExpense) : `−${fmt(monthlyExpense)}`}
                </p>
                {monthAnalytics.expenseDelta !== null && (
                  <p
                    className={`text-[10.5px] font-medium mt-0.5 tabular-nums ${
                      monthAnalytics.expenseDelta <= 0 ? 'text-[#30D158]' : 'text-[#FF453A]'
                    }`}
                  >
                    {monthAnalytics.expenseDelta >= 0 ? '↑' : '↓'} {Math.abs(monthAnalytics.expenseDelta)}% vs bulan lalu
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-black/[0.07] dark:border-white/[0.06] flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#A1A1A6]">
              <span>Selisih Arus Kas</span>
              <span aria-hidden="true" className="text-[#8E8E93]">·</span>
              <span className="text-[#8E8E93]">
                Rasio simpan {monthlyIncome > 0 ? `${savingRatePct}%` : '—'}
              </span>
            </div>
            <p
              className={`text-base sm:text-lg lg:text-xl font-semibold tracking-tight leading-snug tabular-nums mt-0.5 break-words ${
                monthlyNet >= 0 ? 'text-[#F5F5F7]' : 'text-[#FF453A]'
              }`}
            >
              {fmt(monthlyNet, { showSign: true })}
            </p>
          </div>
        </div>

        {/* Chart Header & Apple Segmented Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">
              Grafik Tren Keuangan
            </h2>
            <p className="text-xs text-[#8E8E93] mt-0.5">
              {chartMode === 'arus_kas'
                ? 'Perbandingan pemasukan dan pengeluaran bulanan'
                : 'Estimasi pertumbuhan aset bersih'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center p-1 rounded-xl bg-black/50 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setChartMode('arus_kas')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  chartMode === 'arus_kas'
                    ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                Arus Kas
              </button>
              <button
                type="button"
                onClick={() => setChartMode('aset_bersih')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  chartMode === 'aset_bersih'
                    ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                    : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                }`}
              >
                Aset Bersih
              </button>
            </div>

            <div className="flex items-center p-1 rounded-xl bg-black/50 border border-white/[0.06]">
              {([3, 6, 12] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRange(m)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    range === m
                      ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                      : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                  }`}
                >
                  {m === 12 ? '1T' : `${m}B`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Recharts Area Chart */}
        <div className="h-[210px] sm:h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#30D158" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#30D158" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF453A" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#FF453A" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="gradNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentHex} stopOpacity={0.36} />
                  <stop offset="95%" stopColor={accentHex} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={profile.themeMode === 'light' ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.06)'}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8E8E93', fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8E8E93', fontSize: 11 }}
                tickFormatter={(v) => (profile.hideBalances ? '••' : formatShortAxis(Number(v), profile.currency))}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: profile.themeMode === 'light' ? '#FFFFFF' : '#242426',
                  border:
                    profile.themeMode === 'light'
                      ? '1px solid rgba(0,0,0,0.1)'
                      : '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '14px',
                  fontSize: '12px',
                  color: profile.themeMode === 'light' ? '#1C1C1E' : '#F5F5F7',
                  boxShadow:
                    profile.themeMode === 'light'
                      ? '0 12px 32px rgba(0,0,0,0.12)'
                      : '0 12px 32px rgba(0,0,0,0.6)',
                }}
                formatter={(value, name) => {
                  const label =
                    name === 'pemasukan'
                      ? 'Pemasukan'
                      : name === 'pengeluaran'
                        ? 'Pengeluaran'
                        : 'Aset Bersih';
                  return [fmt(Number(value || 0), { forceFull: true }), label];
                }}
              />
              {chartMode === 'arus_kas' ? (
                <>
                  <Area
                    type="monotone"
                    dataKey="pemasukan"
                    stroke="#30D158"
                    strokeWidth={2.2}
                    fill="url(#gradIncome)"
                    activeDot={{ r: 5, strokeWidth: 0, fill: '#30D158' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pengeluaran"
                    stroke="#FF453A"
                    strokeWidth={2.2}
                    fill="url(#gradExpense)"
                    activeDot={{ r: 5, strokeWidth: 0, fill: '#FF453A' }}
                  />
                </>
              ) : (
                <Area
                  type="monotone"
                  dataKey="asetBersih"
                  stroke={accentHex}
                  strokeWidth={2.4}
                  fill="url(#gradNet)"
                  activeDot={{ r: 5, strokeWidth: 0, fill: accentHex }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Clean chart legend (unboxed text) */}
        <div className="flex items-center gap-5 text-xs text-[#A1A1A6]">
          {chartMode === 'arus_kas' ? (
            <>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-0.5 rounded-full bg-[#30D158]" />
                Pemasukan
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-0.5 rounded-full bg-[#FF453A]" />
                Pengeluaran
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: accentHex }} />
              Aset Bersih
            </span>
          )}
        </div>
      </section>

      {/* 3b. Expense Category Donut Analytics */}
      {monthAnalytics.categoryBreakdown.length > 0 && (
        <section className="apple-card rounded-[24px] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">
                Porsi Pengeluaran Bulan Ini
              </h2>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {formatMonthLong(currentMonthISO())} · {monthAnalytics.categoryBreakdown.length} kategori terbesar
              </p>
            </div>
            <button
              type="button"
              onClick={() => openQuickMenu('anggaran')}
              className="text-xs font-medium text-[#0A84FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Atur Anggaran
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] items-center gap-5">
            <div className="relative h-[180px] w-full max-w-[190px] mx-auto">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={monthAnalytics.categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={2.5}
                    strokeWidth={0}
                  >
                    {monthAnalytics.categoryBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: profile.themeMode === 'light' ? '#FFFFFF' : '#242426',
                      border:
                        profile.themeMode === 'light'
                          ? '1px solid rgba(0,0,0,0.1)'
                          : '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: profile.themeMode === 'light' ? '#1C1C1E' : '#F5F5F7',
                    }}
                    formatter={(value) => fmt(Number(value || 0), { forceFull: true })}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                <span className="text-[10px] text-[#8E8E93]">Total</span>
                <span className="text-[12.5px] font-bold text-[#F5F5F7] tabular-nums leading-tight truncate max-w-[96px]">
                  {fmt(monthAnalytics.totalExpenseThisMonth)}
                </span>
              </div>
            </div>

            <div className="space-y-3 min-w-0">
              {monthAnalytics.categoryBreakdown.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 min-w-0 text-[#F5F5F7] font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-[#A1A1A6]">
                      <strong className="text-[#F5F5F7] font-semibold">
                        {fmt(item.value)}
                      </strong>{' '}
                      · {item.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(3, item.pct)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Recent Transactions Peek */}
      <section className="apple-card rounded-[24px] overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/[0.08]">
          <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">Transaksi Terbaru</h2>
          <button
            type="button"
            onClick={() => setActiveTab('histori')}
            className="text-xs font-medium accent-text hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
          >
            Lihat Semua
          </button>
        </div>

        {recentTx.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-[#A1A1A6] mb-3">Belum ada transaksi tercatat.</p>
            <button
              type="button"
              onClick={() => setActiveTab('tambah')}
              className="px-4 py-2 rounded-xl accent-bg text-white text-xs font-medium cursor-pointer"
            >
              Catat Transaksi Pertama
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {recentTx.map((tx) => {
              const meta = categoryColorMap.get(tx.categoryName);
              const isIn = tx.type === 'pemasukan';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setActiveTab('histori')}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <OneUICategoryBadge
                      iconName={meta?.icon || 'Tag'}
                      color={meta?.color || (isIn ? '#30D158' : '#0A84FF')}
                      sizeClass="w-10 h-10"
                      iconClass="w-4 h-4"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F5F5F7] truncate">{tx.title}</p>
                      <p className="text-xs text-[#8E8E93] truncate mt-0.5">
                        {tx.categoryName} · {formatDateID(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      isIn ? 'text-[#30D158]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {profile.hideBalances
                      ? fmt(tx.amount)
                      : `${isIn ? '+' : '−'}${fmt(tx.amount)}`}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
