import { useMemo } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert, TrendingUp } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { currentMonthISO, formatCurrency } from '../../lib/format';

interface HealthPillar {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  valueText: string;
  targetText: string;
  status: 'baik' | 'cukup' | 'kurang';
  barColor: string;
  hint: string;
}

export function KesehatanPanel() {
  const {
    profile,
    totalRekening,
    totalTabungan,
    totalAset,
    totalKewajiban,
    monthlyIncome,
    monthlyExpense,
    transactions,
    openQuickMenu,
    openProfileSubView,
  } = useFinance();

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const analysis = useMemo(() => {
    const thisMonth = currentMonthISO();
    const [yy, mm] = thisMonth.split('-').map(Number);

    // Build last 3 completed/active months
    const monthTotals = new Map<string, { income: number; expense: number }>();
    for (let i = 0; i < 3; i++) {
      const d = new Date(yy, mm - 1 - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthTotals.set(key, { income: 0, expense: 0 });
    }
    for (const tx of transactions) {
      const m = tx.date.slice(0, 7);
      const bucket = monthTotals.get(m);
      if (!bucket) continue;
      if (tx.type === 'pemasukan') bucket.income += tx.amount;
      else bucket.expense += tx.amount;
    }

    const activeMonths = Array.from(monthTotals.values()).filter(
      (b) => b.income > 0 || b.expense > 0
    );
    const expenseMonths = Array.from(monthTotals.values()).filter((b) => b.expense > 0);

    const avgMonthlyExpense =
      expenseMonths.length > 0
        ? expenseMonths.reduce((s, b) => s + b.expense, 0) / expenseMonths.length
        : monthlyExpense;

    const liquidCash = Math.max(0, totalRekening + totalTabungan);
    const emergencyMonths = avgMonthlyExpense > 0 ? liquidCash / avgMonthlyExpense : liquidCash > 0 ? 12 : 0;
    const emergencyTarget6 = avgMonthlyExpense * 6;
    const emergencyShortfall = Math.max(0, emergencyTarget6 - liquidCash);

    const savingRate =
      monthlyIncome > 0 ? ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100 : null;

    const debtToAsset = totalAset > 0 ? (totalKewajiban / totalAset) * 100 : totalKewajiban > 0 ? 100 : 0;

    const positiveMonths = activeMonths.filter((b) => b.income >= b.expense).length;

    // 1. Saving rate score (0 - 30)
    let savingScore = 10;
    if (savingRate === null) savingScore = monthlyExpense > 0 ? 0 : 15;
    else if (savingRate >= 20) savingScore = 30;
    else if (savingRate >= 10) savingScore = 22;
    else if (savingRate > 0) savingScore = 14;
    else savingScore = 0;

    // 2. Emergency fund score (0 - 30)
    let emergencyScore = 0;
    if (emergencyMonths >= 6) emergencyScore = 30;
    else if (emergencyMonths >= 3) emergencyScore = 20;
    else if (emergencyMonths >= 1) emergencyScore = 10;
    else emergencyScore = 0;

    // 3. Debt-to-asset ratio score (0 - 25)
    let debtScore = 25;
    if (debtToAsset <= 20) debtScore = 25;
    else if (debtToAsset <= 35) debtScore = 18;
    else if (debtToAsset <= 50) debtScore = 10;
    else debtScore = 0;

    // 4. Positive cashflow consistency (0 - 15)
    const consistencyScore =
      activeMonths.length === 0
        ? 8
        : Math.round((positiveMonths / activeMonths.length) * 15);

    const totalScore = Math.max(
      0,
      Math.min(100, savingScore + emergencyScore + debtScore + consistencyScore)
    );

    const grade =
      totalScore >= 80
        ? { label: 'Sangat Sehat', color: '#30D158', desc: 'Kondisi keuangan Anda sangat stabil dan siap menghadapi kebutuhan tak terduga.' }
        : totalScore >= 60
          ? { label: 'Sehat', color: '#0A84FF', desc: 'Pondasi keuangan cukup baik. Sedikit penguatan akan membuatnya makin tangguh.' }
          : totalScore >= 40
            ? { label: 'Waspada', color: '#FF9F0A', desc: 'Ada beberapa pos yang perlu dioptimalkan agar arus kas lebih aman.' }
            : { label: 'Perlu Perhatian', color: '#FF453A', desc: 'Fokus stabilkan pengeluaran bulanan dan siapkan bantalan dana darurat.' };

    const pillars: HealthPillar[] = [
      {
        key: 'saving',
        label: 'Rasio Tabungan Bulan Ini',
        score: savingScore,
        maxScore: 30,
        valueText: savingRate === null ? '—' : `${Math.round(savingRate)}%`,
        targetText: 'Target ≥ 20%',
        status: savingScore >= 25 ? 'baik' : savingScore >= 14 ? 'cukup' : 'kurang',
        barColor: savingScore >= 25 ? '#30D158' : savingScore >= 14 ? '#FF9F0A' : '#FF453A',
        hint:
          savingRate === null
            ? 'Catat pemasukan bulan ini untuk mengukur rasio simpan secara akurat.'
            : savingRate >= 20
              ? 'Porsi sisa pendapatan Anda sudah memenuhi standar ideal.'
              : 'Coba pangkas pos pengeluaran tidak wajib agar sisa bulanan minimal 20%.',
      },
      {
        key: 'emergency',
        label: 'Ketahanan Dana Darurat',
        score: emergencyScore,
        maxScore: 30,
        valueText: avgMonthlyExpense > 0 ? `${emergencyMonths.toFixed(1)} bln` : '—',
        targetText: 'Target ≥ 6 bln',
        status: emergencyScore >= 30 ? 'baik' : emergencyScore >= 20 ? 'cukup' : 'kurang',
        barColor: emergencyScore >= 30 ? '#30D158' : emergencyScore >= 20 ? '#0A84FF' : '#FF453A',
        hint:
          emergencyShortfall > 0
            ? `Kurang sekitar ${fmt(emergencyShortfall)} untuk mencapai 6 bulan rata-rata pengeluaran.`
            : 'Dana likuid (rekening + tabungan) sudah menutup minimal 6 bulan kebutuhan.',
      },
      {
        key: 'debt',
        label: 'Rasio Kewajiban terhadap Aset',
        score: debtScore,
        maxScore: 25,
        valueText: `${Math.round(debtToAsset)}%`,
        targetText: 'Ideal ≤ 30%',
        status: debtScore >= 25 ? 'baik' : debtScore >= 18 ? 'cukup' : 'kurang',
        barColor: debtScore >= 25 ? '#30D158' : debtScore >= 18 ? '#FF9F0A' : '#FF453A',
        hint:
          totalKewajiban === 0
            ? 'Tidak ada beban hutang atau tagihan kartu kredit aktif saat ini.'
            : debtToAsset <= 30
              ? 'Total kewajiban masih dalam batas aman dibandingkan aset Anda.'
              : 'Prioritaskan pelunasan kewajiban berbunga tinggi sebelum menambah cicilan baru.',
      },
      {
        key: 'consistency',
        label: 'Konsistensi Arus Kas Surplus',
        score: consistencyScore,
        maxScore: 15,
        valueText:
          activeMonths.length > 0 ? `${positiveMonths}/${activeMonths.length} bln` : '—',
        targetText: 'Target 3/3 bln',
        status: consistencyScore >= 12 ? 'baik' : consistencyScore >= 8 ? 'cukup' : 'kurang',
        barColor: consistencyScore >= 12 ? '#30D158' : consistencyScore >= 8 ? '#FF9F0A' : '#FF453A',
        hint:
          activeMonths.length === 0
            ? 'Belum cukup riwayat transaksi 3 bulan terakhir.'
            : `Arus kas bersih positif pada ${positiveMonths} dari ${activeMonths.length} bulan terakhir.`,
      },
    ];

    const recommendations: { text: string; actionLabel: string; onClick: () => void }[] = [];
    if (savingRate !== null && savingRate < 20) {
      recommendations.push({
        text: 'Atur batas pengeluaran per kategori agar sisa pendapatan naik ke ≥ 20%.',
        actionLabel: 'Buka Anggaran',
        onClick: () => openQuickMenu('anggaran'),
      });
    }
    if (emergencyShortfall > 0 && avgMonthlyExpense > 0) {
      recommendations.push({
        text: `Buat target dana darurat sebesar ${fmt(emergencyTarget6)} (6× rata-rata pengeluaran).`,
        actionLabel: 'Target Tabungan',
        onClick: () => openQuickMenu('target_tabungan'),
      });
    }
    if (debtToAsset > 30) {
      recommendations.push({
        text: 'Tinjau daftar cicilan & tagihan kartu kredit untuk rencana pelunasan lebih cepat.',
        actionLabel: 'Lihat Kewajiban',
        onClick: () => {
          openQuickMenu(null);
          openProfileSubView('kewajiban', 'beranda');
        },
      });
    }
    if (recommendations.length === 0) {
      recommendations.push({
        text: 'Pertahankan disiplin mencatat transaksi dan evaluasi target tabungan Anda secara berkala.',
        actionLabel: 'Cek Target',
        onClick: () => openQuickMenu('target_tabungan'),
      });
    }

    return {
      totalScore,
      grade,
      pillars,
      liquidCash,
      avgMonthlyExpense,
      emergencyMonths,
      emergencyTarget6,
      emergencyShortfall,
      recommendations,
    };
  }, [
    totalRekening,
    totalTabungan,
    totalAset,
    totalKewajiban,
    monthlyIncome,
    monthlyExpense,
    transactions,
    profile.currency,
    profile.hideBalances,
    profile.compactNumbers,
    openQuickMenu,
    openProfileSubView,
  ]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (analysis.totalScore / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Main radial score summary */}
      <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-5 flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-[132px] h-[132px] shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="12"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={analysis.grade.color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 600ms ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-bold text-[#F5F5F7] tabular-nums leading-none">
              {analysis.totalScore}
            </span>
            <span className="text-[11px] text-[#8E8E93] mt-1">dari 100</span>
          </div>
        </div>

        <div className="min-w-0 text-center sm:text-left space-y-2">
          <div>
            <p className="text-xs text-[#8E8E93]">Status Keuangan</p>
            <h3
              className="text-xl font-bold tracking-tight mt-0.5"
              style={{ color: analysis.grade.color }}
            >
              {analysis.grade.label}
            </h3>
          </div>
          <p className="text-xs text-[#A1A1A6] leading-relaxed">{analysis.grade.desc}</p>
          <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs text-[#8E8E93] tabular-nums">
            <span>
              Dana Likuid: <strong className="text-[#F5F5F7]">{fmt(analysis.liquidCash)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Rata-rata Keluar:{' '}
              <strong className="text-[#F5F5F7]">{fmt(analysis.avgMonthlyExpense)}/bln</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 4 Health Pillars */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-[#A1A1A6]">Rincian Indikator Utama</p>
        <div className="space-y-2.5">
          {analysis.pillars.map((pillar) => {
            const pct = Math.round((pillar.score / pillar.maxScore) * 100);
            return (
              <div
                key={pillar.key}
                className="rounded-2xl bg-[#242426] border border-white/[0.06] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F5F5F7]">{pillar.label}</p>
                    <p className="text-[11px] text-[#8E8E93] mt-0.5">
                      {pillar.targetText} · Poin {pillar.score}/{pillar.maxScore}
                    </p>
                  </div>
                  <span
                    className="text-sm font-bold tabular-nums shrink-0"
                    style={{ color: pillar.barColor }}
                  >
                    {pillar.valueText}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, pct)}%`, backgroundColor: pillar.barColor }}
                  />
                </div>
                <p className="text-[11.5px] text-[#A1A1A6] leading-snug">{pillar.hint}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Practical Recommendations */}
      <div className="rounded-2xl bg-[#242426] border border-white/[0.06] p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F5F7]">
          {analysis.totalScore >= 80 ? (
            <CheckCircle2 className="w-4 h-4 text-[#30D158]" />
          ) : analysis.totalScore >= 50 ? (
            <TrendingUp className="w-4 h-4 text-[#0A84FF]" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-[#FF9F0A]" />
          )}
          <span>Langkah Prioritas yang Disarankan</span>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {analysis.recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <p className="text-xs text-[#A1A1A6] leading-relaxed flex-1">{rec.text}</p>
              <button
                type="button"
                onClick={rec.onClick}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A84FF] hover:opacity-80 cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-center"
              >
                <span>{rec.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
