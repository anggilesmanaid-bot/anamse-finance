import { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../lib/format';
import { CurrencyInput } from '../ui/CurrencyInput';

type CalcTab = 'cicilan' | 'nabung' | 'zakat';

export function KalkulatorPanel() {
  const {
    profile,
    totalRekening,
    totalTabungan,
    totalAsetFisik,
    totalKewajiban,
    monthlyIncome,
    openAddTxModal,
    openQuickMenu,
  } = useFinance();

  const [tab, setTab] = useState<CalcTab>('cicilan');

  // Cicilan / KPR state
  const [principal, setPrincipal] = useState('150000000');
  const [annualRate, setAnnualRate] = useState('8.5');
  const [tenorMonths, setTenorMonths] = useState('36');
  const [interestType, setInterestType] = useState<'efektif' | 'flat'>('efektif');

  // Target Nabung state
  const [goalTarget, setGoalTarget] = useState('50000000');
  const [goalInitial, setGoalInitial] = useState(() =>
    String(Math.max(0, Math.round(totalTabungan)))
  );
  const [goalMonths, setGoalMonths] = useState('24');
  const [goalReturnRate, setGoalReturnRate] = useState('4');

  // Zakat state
  const [zakatMode, setZakatMode] = useState<'mal' | 'penghasilan'>('mal');
  const [goldPricePerGram, setGoldPricePerGram] = useState('1550000');
  const [zakatWealth, setZakatWealth] = useState(() =>
    String(Math.max(0, Math.round(totalRekening + totalTabungan + totalAsetFisik - totalKewajiban)))
  );
  const [zakatIncome, setZakatIncome] = useState(() =>
    String(Math.max(0, Math.round(monthlyIncome)))
  );

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: false,
    });

  const loanResult = useMemo(() => {
    const P = Math.max(0, Number(principal) || 0);
    const n = Math.max(1, Math.round(Number(tenorMonths) || 1));
    const rYear = Math.max(0, Number(annualRate) || 0) / 100;
    const rMonth = rYear / 12;

    if (P <= 0) {
      return { monthly: 0, totalPayment: 0, totalInterest: 0, interestRatio: 0 };
    }

    let monthly = 0;
    let totalPayment = 0;

    if (interestType === 'flat') {
      const totalInterestFlat = P * rYear * (n / 12);
      totalPayment = P + totalInterestFlat;
      monthly = totalPayment / n;
    } else if (rMonth === 0) {
      monthly = P / n;
      totalPayment = P;
    } else {
      const factor = Math.pow(1 + rMonth, n);
      monthly = (P * rMonth * factor) / (factor - 1);
      totalPayment = monthly * n;
    }

    const totalInterest = Math.max(0, totalPayment - P);
    const interestRatio = totalPayment > 0 ? Math.round((totalInterest / totalPayment) * 100) : 0;

    return { monthly, totalPayment, totalInterest, interestRatio };
  }, [principal, annualRate, tenorMonths, interestType]);

  const savingResult = useMemo(() => {
    const target = Math.max(0, Number(goalTarget) || 0);
    const init = Math.max(0, Number(goalInitial) || 0);
    const n = Math.max(1, Math.round(Number(goalMonths) || 1));
    const rMonth = Math.max(0, Number(goalReturnRate) || 0) / 100 / 12;

    if (target <= init) {
      return { monthlyDeposit: 0, totalDeposit: 0, estimatedYield: 0, alreadyReached: true };
    }

    let monthlyDeposit = 0;
    if (rMonth === 0) {
      monthlyDeposit = (target - init) / n;
    } else {
      const fvInit = init * Math.pow(1 + rMonth, n);
      const remaining = Math.max(0, target - fvInit);
      const annuityFactor = (Math.pow(1 + rMonth, n) - 1) / rMonth;
      monthlyDeposit = annuityFactor > 0 ? remaining / annuityFactor : remaining / n;
    }

    const totalDeposit = monthlyDeposit * n;
    const estimatedYield = Math.max(0, target - init - totalDeposit);

    return { monthlyDeposit, totalDeposit, estimatedYield, alreadyReached: false };
  }, [goalTarget, goalInitial, goalMonths, goalReturnRate]);

  const zakatResult = useMemo(() => {
    const goldPrice = Math.max(0, Number(goldPricePerGram) || 0);
    const nisabMal = goldPrice * 85;
    const nisabMonthly = nisabMal / 12;

    if (zakatMode === 'mal') {
      const wealth = Math.max(0, Number(zakatWealth) || 0);
      const wajib = wealth >= nisabMal && nisabMal > 0;
      return {
        nisab: nisabMal,
        baseAmount: wealth,
        wajib,
        due: wajib ? wealth * 0.025 : 0,
        periodLabel: 'per tahun (85 gr emas)',
      };
    }

    const inc = Math.max(0, Number(zakatIncome) || 0);
    const wajib = inc >= nisabMonthly && nisabMonthly > 0;
    return {
      nisab: nisabMonthly,
      baseAmount: inc,
      wajib,
      due: wajib ? inc * 0.025 : 0,
      periodLabel: 'per bulan (setara 85 gr emas / 12)',
    };
  }, [zakatMode, goldPricePerGram, zakatWealth, zakatIncome]);

  return (
    <div className="space-y-4">
      {/* Segmented tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#242426] border border-white/[0.08]">
        {(
          [
            { key: 'cicilan', label: 'Cicilan / KPR' },
            { key: 'nabung', label: 'Target Nabung' },
            { key: 'zakat', label: 'Zakat 2,5%' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.key
                ? 'bg-[#3A3A3C] text-[#F5F5F7]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Cicilan / KPR */}
      {tab === 'cicilan' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/35">
              {(['efektif', 'flat'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setInterestType(t)}
                  className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    interestType === t ? 'bg-[#3A3A3C] text-[#F5F5F7]' : 'text-[#8E8E93]'
                  }`}
                >
                  {t === 'efektif' ? 'Bunga Anuitas / Efektif' : 'Bunga Flat'}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="calc-principal" className="block text-xs text-[#A1A1A6] mb-1">
                Pokok Pinjaman
              </label>
              <CurrencyInput
                id="calc-principal"
                value={principal}
                onValueChange={setPrincipal}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-rate" className="block text-xs text-[#A1A1A6] mb-1">
                  Bunga / Tahun (%)
                </label>
                <input
                  id="calc-rate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="calc-tenor" className="block text-xs text-[#A1A1A6] mb-1">
                  Tenor (Bulan)
                </label>
                <input
                  id="calc-tenor"
                  type="number"
                  min={1}
                  max={480}
                  value={tenorMonths}
                  onChange={(e) => setTenorMonths(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {[12, 24, 36, 60, 120, 180].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTenorMonths(String(m))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium tabular-nums cursor-pointer transition-colors ${
                    Number(tenorMonths) === m
                      ? 'accent-soft-bg accent-text'
                      : 'bg-white/[0.06] text-[#A1A1A6] hover:text-[#F5F5F7]'
                  }`}
                >
                  {m >= 12 && m % 12 === 0 ? `${m / 12} thn` : `${m} bln`}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3">
            <div>
              <p className="text-xs text-[#8E8E93]">Estimasi Cicilan per Bulan</p>
              <p className="text-2xl font-bold text-[#F5F5F7] tabular-nums mt-0.5">
                {fmt(Math.round(loanResult.monthly))}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.07] text-xs">
              <div>
                <p className="text-[#8E8E93]">Total Bunga ({loanResult.interestRatio}%)</p>
                <p className="text-sm font-semibold text-[#FF9F0A] tabular-nums mt-0.5">
                  {fmt(Math.round(loanResult.totalInterest))}
                </p>
              </div>
              <div>
                <p className="text-[#8E8E93]">Total Pembayaran</p>
                <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums mt-0.5">
                  {fmt(Math.round(loanResult.totalPayment))}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Target Nabung */}
      {tab === 'nabung' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3">
            <div>
              <label htmlFor="calc-goal-target" className="block text-xs text-[#A1A1A6] mb-1">
                Target Dana yang Diinginkan
              </label>
              <CurrencyInput
                id="calc-goal-target"
                value={goalTarget}
                onValueChange={setGoalTarget}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="calc-goal-init" className="text-xs text-[#A1A1A6]">
                  Dana Saat Ini
                </label>
                <button
                  type="button"
                  onClick={() => setGoalInitial(String(Math.max(0, Math.round(totalTabungan))))}
                  className="text-[11px] font-medium text-[#0A84FF] hover:underline cursor-pointer"
                >
                  Pakai Saldo Tabungan
                </button>
              </div>
              <CurrencyInput
                id="calc-goal-init"
                value={goalInitial}
                onValueChange={setGoalInitial}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-goal-months" className="block text-xs text-[#A1A1A6] mb-1">
                  Jangka Waktu (Bulan)
                </label>
                <input
                  id="calc-goal-months"
                  type="number"
                  min={1}
                  max={600}
                  value={goalMonths}
                  onChange={(e) => setGoalMonths(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="calc-goal-return" className="block text-xs text-[#A1A1A6] mb-1">
                  Estimasi Imbal Hasil / Thn (%)
                </label>
                <input
                  id="calc-goal-return"
                  type="number"
                  min={0}
                  max={50}
                  step="0.5"
                  value={goalReturnRate}
                  onChange={(e) => setGoalReturnRate(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3">
            {savingResult.alreadyReached ? (
              <p className="text-sm font-semibold text-[#30D158]">
                Selamat! Dana saat ini sudah mencapai target tersebut.
              </p>
            ) : (
              <>
                <div>
                  <p className="text-xs text-[#8E8E93]">Setoran Rutin yang Dibutuhkan</p>
                  <p className="text-2xl font-bold text-[#30D158] tabular-nums mt-0.5">
                    {fmt(Math.round(savingResult.monthlyDeposit))}
                    <span className="text-xs font-normal text-[#8E8E93]"> / bulan</span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.07] text-xs">
                  <div>
                    <p className="text-[#8E8E93]">Total Setoran Anda</p>
                    <p className="text-sm font-semibold text-[#F5F5F7] tabular-nums mt-0.5">
                      {fmt(Math.round(savingResult.totalDeposit))}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#8E8E93]">Estimasi Pertumbuhan</p>
                    <p className="text-sm font-semibold text-[#30D158] tabular-nums mt-0.5">
                      +{fmt(Math.round(savingResult.estimatedYield))}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Zakat 2,5% */}
      {tab === 'zakat' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/35">
              {(
                [
                  { key: 'mal', label: 'Zakat Mal (Harta)' },
                  { key: 'penghasilan', label: 'Zakat Penghasilan' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setZakatMode(t.key)}
                  className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    zakatMode === t.key ? 'bg-[#3A3A3C] text-[#F5F5F7]' : 'text-[#8E8E93]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {zakatMode === 'mal' ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="calc-zakat-wealth" className="text-xs text-[#A1A1A6]">
                    Total Harta Bersih (Rekening + Tabungan + Aset − Utang)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setZakatWealth(
                        String(
                          Math.max(
                            0,
                            Math.round(totalRekening + totalTabungan + totalAsetFisik - totalKewajiban)
                          )
                        )
                      )
                    }
                    className="text-[11px] font-medium text-[#0A84FF] hover:underline cursor-pointer shrink-0 ml-2"
                  >
                    Sync
                  </button>
                </div>
                <CurrencyInput
                  id="calc-zakat-wealth"
                  value={zakatWealth}
                  onValueChange={setZakatWealth}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="calc-zakat-income" className="text-xs text-[#A1A1A6]">
                    Penghasilan Bulan Ini
                  </label>
                  <button
                    type="button"
                    onClick={() => setZakatIncome(String(Math.max(0, Math.round(monthlyIncome))))}
                    className="text-[11px] font-medium text-[#0A84FF] hover:underline cursor-pointer shrink-0 ml-2"
                  >
                    Sync
                  </button>
                </div>
                <CurrencyInput
                  id="calc-zakat-income"
                  value={zakatIncome}
                  onValueChange={setZakatIncome}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
            )}

            <div>
              <label htmlFor="calc-gold-price" className="block text-xs text-[#A1A1A6] mb-1">
                Harga Emas Acuan / gram (untuk nisab 85 gr)
              </label>
              <CurrencyInput
                id="calc-gold-price"
                value={goldPricePerGram}
                onValueChange={setGoldPricePerGram}
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#8E8E93]">
                  Nisab {zakatResult.periodLabel}: {fmt(Math.round(zakatResult.nisab))}
                </p>
                <p className="text-2xl font-bold tabular-nums mt-1 text-[#F5F5F7]">
                  {zakatResult.wajib ? fmt(Math.round(zakatResult.due)) : 'Belum Wajib Zakat'}
                </p>
                <p
                  className={`text-xs mt-1 ${
                    zakatResult.wajib ? 'text-[#30D158]' : 'text-[#8E8E93]'
                  }`}
                >
                  {zakatResult.wajib
                    ? 'Nominal telah mencapai nisab · Tarif zakat 2,5%.'
                    : `Kurang ${fmt(Math.max(0, Math.round(zakatResult.nisab - zakatResult.baseAmount)))} untuk mencapai nisab.`}
                </p>
              </div>
            </div>

            {zakatResult.wajib && (
              <button
                type="button"
                onClick={() => {
                  openQuickMenu(null);
                  openAddTxModal('pengeluaran');
                }}
                className="w-full py-2.5 rounded-xl accent-bg text-white text-xs font-semibold cursor-pointer"
              >
                Catat Pembayaran Zakat
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
