import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { currentMonthISO, formatCurrency, formatDateID, formatMonthLong, formatShortAxis } from '../../lib/format';
import { ACCENT_OPTIONS, type QuickMenuKey } from '../../types/finance';
import { OneUICategoryBadge } from '../ui/CategoryIcon';
import { AppleOSAppIcon } from '../ui/AppleOSIcon';

const QUICK_MENUS: {
  key: QuickMenuKey;
  label: string;
  desc: string;
}[] = [
  { key: 'panduan', label: 'Panduan', desc: 'Cara pakai' },
  { key: 'kategori', label: 'Kategori', desc: 'Atur pos' },
  { key: 'anggota', label: 'Anggota', desc: 'Keluarga' },
  { key: 'otomatis', label: 'Transaksi Otomatis', desc: 'Jadwal rutin' },
  { key: 'hutang_piutang', label: 'Hutang Piutang', desc: 'Pinjaman' },
  { key: 'anggaran', label: 'Anggaran', desc: 'Batas bulan' },
  { key: 'personalisasi', label: 'Personalisasi', desc: 'Tema & format' },
  { key: 'feedback', label: 'Feedback', desc: 'Kirim saran' },
];

export function HomeView() {
  const {
    profile,
    isGuestMode,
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
    openQuickMenu,
    signInGoogle,
    updatePreferences,
  } = useFinance();

  const toggleHideBalances = () => {
    void updatePreferences({ hideBalances: !profile.hideBalances });
  };

  const [range, setRange] = useState<3 | 6 | 12>(6);
  const [chartMode, setChartMode] = useState<'arus_kas' | 'aset_bersih'>('arus_kas');
  const accentHex = ACCENT_OPTIONS.find((a) => a.key === profile.accentColor)?.hex || '#DD1922';

  const fmt = (val: number, opts?: { showSign?: boolean; forceFull?: boolean }) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: opts?.forceFull ? false : profile.compactNumbers,
      showSign: opts?.showSign,
    });

  const trendData = useMemo(() => getTrendData(range), [getTrendData, range]);

  const assetSharePct =
    totalAset + totalKewajiban > 0
      ? Math.round((totalAset / (totalAset + totalKewajiban)) * 100)
      : 100;

  const savingRatePct =
    monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) : 0;

  const recentTx = transactions.slice(0, 4);

  const categoryColorMap = useMemo(() => {
    const map = new Map<string, { color: string; icon: string }>();
    categories.forEach((c) => map.set(c.name, { color: c.color, icon: c.icon }));
    return map;
  }, [categories]);

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* 1. Hero Net Worth Card (Unified Liquid Glass Style) */}
      <section className="apple-card relative overflow-hidden rounded-[24px]">

        <div className="relative p-5 sm:p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1A6]">
              <span>Aset Bersih</span>
              <span aria-hidden="true">·</span>
              <span>{formatMonthLong(currentMonthISO())}</span>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="text-[28px] sm:text-[38px] font-semibold tracking-tight leading-none text-[#F5F5F7] tabular-nums break-words">
                {fmt(netWorth)}
              </div>
              <button
                type="button"
                onClick={toggleHideBalances}
                aria-label={profile.hideBalances ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                title={profile.hideBalances ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                className="min-h-[34px] min-w-[34px] rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-[#A1A1A6] hover:text-[#F5F5F7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                {profile.hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#A1A1A6] pt-1">
              Total aset{' '}
              <span className="text-[#F5F5F7] font-medium tabular-nums">{fmt(totalAset)}</span>
              <span aria-hidden="true" className="mx-2 text-[#8E8E93]">−</span>
              kewajiban{' '}
              <span className="text-[#FF453A] font-medium tabular-nums">{fmt(totalKewajiban)}</span>
            </p>
          </div>

          {/* Asset vs Liability Ratio Bar */}
          <div className="w-full lg:w-[300px] shrink-0 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A1A1A6]">Rasio Kekayaan</span>
              <span className="text-[#F5F5F7] font-medium tabular-nums">{assetSharePct}% Aset</span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.1] overflow-hidden flex">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${assetSharePct}%`, backgroundColor: '#30D158' }}
              />
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${100 - assetSharePct}%`, backgroundColor: '#FF453A' }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#8E8E93]">
              <span>Aset + Piutang</span>
              <span>Hutang & Kewajiban</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Monthly Income & Expense Summary + Financial Trend Chart */}
      <section className="apple-card rounded-[24px] p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-3 gap-2 sm:gap-6 pb-5 border-b border-white/[0.08]">
          <div className="flex items-start gap-2 sm:gap-3 min-w-0">
            <span className="hidden md:flex w-9 h-9 rounded-xl bg-white/[0.08] text-[#A1A1A6] items-center justify-center shrink-0 mt-0.5">
              <ArrowDownRight className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-[#A1A1A6]">
                <span className="sm:hidden">Pemasukan</span>
                <span className="hidden sm:inline">Pemasukan Bulan Ini</span>
              </p>
              <p className="text-[clamp(10.5px,2.9vw,14px)] sm:text-base lg:text-xl font-semibold tracking-tight text-[#30D158] tabular-nums mt-0.5 whitespace-nowrap">
                {fmt(monthlyIncome, { showSign: true }).replace('Rp ', 'Rp')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 sm:gap-3 min-w-0 border-l border-white/[0.08] pl-2 sm:border-l-0 sm:pl-0">
            <span className="hidden md:flex w-9 h-9 rounded-xl bg-white/[0.08] text-[#A1A1A6] items-center justify-center shrink-0 mt-0.5">
              <ArrowUpRight className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-[#A1A1A6]">
                <span className="sm:hidden">Pengeluaran</span>
                <span className="hidden sm:inline">Pengeluaran Bulan Ini</span>
              </p>
              <p className="text-[clamp(10.5px,2.9vw,14px)] sm:text-base lg:text-xl font-semibold tracking-tight text-[#FF453A] tabular-nums mt-0.5 whitespace-nowrap">
                {(profile.hideBalances ? fmt(monthlyExpense) : `−${fmt(monthlyExpense)}`).replace('Rp ', 'Rp')}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 sm:gap-3 min-w-0 border-l border-white/[0.08] pl-2 sm:pl-6">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-[#A1A1A6]">
                <span className="sm:hidden">Selisih</span>
                <span className="hidden sm:inline">Selisih Arus Kas</span>
              </p>
              <p
                className={`text-[clamp(10.5px,2.9vw,14px)] sm:text-base lg:text-xl font-semibold tracking-tight tabular-nums mt-0.5 whitespace-nowrap ${
                  monthlyNet >= 0 ? 'text-[#F5F5F7]' : 'text-[#FF453A]'
                }`}
              >
                {fmt(monthlyNet, { showSign: true }).replace('Rp ', 'Rp')}
              </p>
              <p className="text-[10px] sm:text-[11px] text-[#8E8E93] mt-0.5">
                <span className="sm:hidden">{monthlyIncome > 0 ? `Simpan ${savingRatePct}%` : '—'}</span>
                <span className="hidden sm:inline">Rasio simpan {monthlyIncome > 0 ? `${savingRatePct}%` : '—'}</span>
              </p>
            </div>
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

      {/* 4. Eight Quick Action Icon Menus */}
      <section aria-label="Menu cepat">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base font-semibold tracking-tight text-[#F5F5F7]">Menu Lainnya</h2>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
          {QUICK_MENUS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => openQuickMenu(item.key)}
              className="flex flex-col items-center justify-center text-center gap-1.5 hover:opacity-85 active:scale-[0.97] transition-all cursor-pointer py-1"
            >
              <AppleOSAppIcon name={item.key} sizeClass="w-12 h-12" />
              <span className="text-[11px] font-medium text-[#F5F5F7] leading-tight line-clamp-2">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Recent Transactions Peek */}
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
