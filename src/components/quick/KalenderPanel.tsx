import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID, formatMonthLong, todayISO } from '../../lib/format';
import { isCreditCardAccount } from '../../data/bankAccountTypes';
import type { RecurringItem } from '../../types/finance';

type CalendarEventKind = 'pemasukan' | 'pengeluaran' | 'rutin_masuk' | 'rutin_keluar' | 'jatuh_tempo';

interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  amount: number;
  kind: CalendarEventKind;
  subtitle: string;
}

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function expandRecurringIntoMonth(item: RecurringItem, year: number, monthIndex: number): string[] {
  if (!item.active || !item.nextDate) return [];
  const startStr = item.nextDate.slice(0, 10);
  const [sy, sm, sd] = startStr.split('-').map(Number);
  if (!sy || !sm || !sd) return [];

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const monthStart = `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`;
  const monthEnd = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;

  const out: string[] = [];
  if (item.frequency === 'bulanan') {
    const clampedDay = Math.min(sd, daysInMonth);
    const candidate = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    if (candidate >= startStr) out.push(candidate);
  } else if (item.frequency === 'tahunan') {
    if (sm - 1 === monthIndex && year >= sy) {
      const clampedDay = Math.min(sd, daysInMonth);
      out.push(`${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`);
    }
  } else if (item.frequency === 'mingguan') {
    const cur = new Date(sy, sm - 1, sd);
    const end = new Date(year, monthIndex, daysInMonth);
    let safety = 0;
    while (cur <= end && safety < 200) {
      const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      if (iso >= monthStart && iso <= monthEnd) out.push(iso);
      cur.setDate(cur.getDate() + 7);
      safety += 1;
    }
  } else if (item.frequency === 'harian') {
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (iso >= startStr) out.push(iso);
    }
  }
  return out;
}

export function KalenderPanel() {
  const {
    profile,
    transactions,
    recurring,
    debts,
    accounts,
    totalRekening,
    totalTabungan,
  } = useFinance();

  const today = todayISO();
  const [nowY, nowM] = today.split('-').map(Number);
  const [viewYear, setViewYear] = useState(nowY);
  const [viewMonthIdx, setViewMonthIdx] = useState(nowM - 1);
  const [selectedDate, setSelectedDate] = useState(today);

  const monthKey = `${viewYear}-${String(viewMonthIdx + 1).padStart(2, '0')}`;
  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: true,
    });

  const { eventsByDate, monthIncome, monthExpense, upcomingDueTotal, projectedEndBalance } = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    const push = (ev: CalendarEvent) => {
      const arr = map.get(ev.date) || [];
      arr.push(ev);
      map.set(ev.date, arr);
    };

    let mIncome = 0;
    let mExpense = 0;
    let futureRecIn = 0;
    let futureRecOut = 0;
    let dueOut = 0;

    // 1. Actual transactions in displayed month
    for (const tx of transactions) {
      if (!tx.date.startsWith(monthKey)) continue;
      if (tx.type === 'pemasukan') mIncome += tx.amount;
      else mExpense += tx.amount;
      push({
        id: `tx-${tx.id}`,
        date: tx.date,
        title: tx.title,
        amount: tx.amount,
        kind: tx.type,
        subtitle: `${tx.categoryName} · ${tx.accountName || 'Rekening'}`,
      });
    }

    // 2. Recurring scheduled items in displayed month
    for (const rec of recurring) {
      const dates = expandRecurringIntoMonth(rec, viewYear, viewMonthIdx);
      for (const d of dates) {
        if (d >= today) {
          if (rec.type === 'pemasukan') futureRecIn += rec.amount;
          else futureRecOut += rec.amount;
        }
        push({
          id: `rec-${rec.id}-${d}`,
          date: d,
          title: rec.title,
          amount: rec.amount,
          kind: rec.type === 'pemasukan' ? 'rutin_masuk' : 'rutin_keluar',
          subtitle: `Otomatis (${rec.frequency}) · ${rec.accountName || rec.categoryName}`,
        });
      }
    }

    // 3. Active Debts (Hutang/Piutang) due dates
    for (const debt of debts) {
      if (debt.status !== 'aktif' || !debt.dueDate?.startsWith(monthKey)) continue;
      const remaining = Math.max(0, debt.amount - (debt.paidAmount || 0));
      if (remaining <= 0) continue;
      if (debt.kind === 'hutang' && debt.dueDate >= today) dueOut += remaining;
      push({
        id: `debt-${debt.id}`,
        date: debt.dueDate,
        title: `${debt.kind === 'hutang' ? 'Jatuh Tempo Hutang' : 'Tagih Piutang'}: ${debt.personName}`,
        amount: remaining,
        kind: 'jatuh_tempo',
        subtitle: debt.note || (debt.kind === 'hutang' ? 'Kewajiban aktif' : 'Piutang aktif'),
      });
    }

    // 4. Credit Cards & Liability Accounts due dates
    for (const acc of accounts) {
      if (acc.kind !== 'kewajiban' || !acc.dueDate?.startsWith(monthKey) || acc.balance <= 0) continue;
      if (acc.debtKind === 'piutang') continue;
      if (acc.dueDate >= today) dueOut += acc.balance;
      push({
        id: `acc-${acc.id}`,
        date: acc.dueDate,
        title: isCreditCardAccount(acc)
          ? `Jatuh Tempo KK: ${acc.name}`
          : `Jatuh Tempo: ${acc.name}`,
        amount: acc.balance,
        kind: 'jatuh_tempo',
        subtitle: acc.institution || 'Tagihan aktif',
      });
    }

    const liquidNow = totalRekening + totalTabungan;
    const projected = liquidNow + futureRecIn - futureRecOut - dueOut;

    return {
      eventsByDate: map,
      monthIncome: mIncome,
      monthExpense: mExpense,
      upcomingDueTotal: dueOut,
      projectedEndBalance: projected,
    };
  }, [transactions, recurring, debts, accounts, monthKey, viewYear, viewMonthIdx, today, totalRekening, totalTabungan]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonthIdx, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonthIdx + 1, 0).getDate();
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ iso: null, day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, day: d });
    }
    return cells;
  }, [viewYear, viewMonthIdx]);

  const selectedEvents = eventsByDate.get(selectedDate) || [];

  const goPrevMonth = () => {
    if (viewMonthIdx === 0) {
      setViewYear((y) => y - 1);
      setViewMonthIdx(11);
    } else {
      setViewMonthIdx((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonthIdx === 11) {
      setViewYear((y) => y + 1);
      setViewMonthIdx(0);
    } else {
      setViewMonthIdx((m) => m + 1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Month Switcher */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={goPrevMonth}
          aria-label="Bulan sebelumnya"
          className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center text-[#F5F5F7] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <p className="text-sm font-semibold text-[#F5F5F7]">{formatMonthLong(monthKey)}</p>
          <button
            type="button"
            onClick={() => {
              setViewYear(nowY);
              setViewMonthIdx(nowM - 1);
              setSelectedDate(today);
            }}
            className="text-[11px] font-medium text-[#0A84FF] hover:underline cursor-pointer"
          >
            Hari Ini
          </button>
        </div>
        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Bulan berikutnya"
          className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center text-[#F5F5F7] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Compact Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-xl bg-white/[0.05] p-2.5">
          <p className="text-[10px] text-[#8E8E93]">Masuk</p>
          <p className="text-xs font-semibold text-[#30D158] tabular-nums mt-0.5">{fmt(monthIncome)}</p>
        </div>
        <div className="rounded-xl bg-white/[0.05] p-2.5">
          <p className="text-[10px] text-[#8E8E93]">Keluar</p>
          <p className="text-xs font-semibold text-[#FF453A] tabular-nums mt-0.5">{fmt(monthExpense)}</p>
        </div>
        <div className="rounded-xl bg-white/[0.05] p-2.5">
          <p className="text-[10px] text-[#8E8E93]">Jatuh Tempo</p>
          <p className="text-xs font-semibold text-[#FF9F0A] tabular-nums mt-0.5">{fmt(upcomingDueTotal)}</p>
        </div>
        <div className="rounded-xl bg-white/[0.05] p-2.5">
          <p className="text-[10px] text-[#8E8E93]">Proyeksi Saldo</p>
          <p
            className={`text-xs font-semibold tabular-nums mt-0.5 ${
              projectedEndBalance >= 0 ? 'text-[#F5F5F7]' : 'text-[#FF453A]'
            }`}
          >
            {fmt(projectedEndBalance)}
          </p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-2xl bg-white/[0.04] p-3">
        <div className="grid grid-cols-7 gap-1 mb-1.5">
          {WEEKDAYS.map((w) => (
            <span key={w} className="text-[10px] font-semibold text-[#8E8E93] text-center py-1">
              {w}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell, idx) => {
            if (!cell.iso || !cell.day) {
              return <div key={`empty-${idx}`} className="h-10" />;
            }
            const evs = eventsByDate.get(cell.iso) || [];
            const hasIn = evs.some((e) => e.kind === 'pemasukan' || e.kind === 'rutin_masuk');
            const hasOut = evs.some((e) => e.kind === 'pengeluaran' || e.kind === 'rutin_keluar');
            const hasDue = evs.some((e) => e.kind === 'jatuh_tempo');
            const isSelected = selectedDate === cell.iso;
            const isToday = today === cell.iso;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(cell.iso!)}
                className={`h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'accent-bg text-white font-semibold'
                    : isToday
                      ? 'bg-white/[0.12] text-[#F5F5F7] font-semibold'
                      : 'hover:bg-white/[0.08] text-[#F5F5F7]'
                }`}
              >
                <span className="leading-none tabular-nums">{cell.day}</span>
                <span className="flex items-center gap-0.5 h-1.5">
                  {hasIn && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-[#30D158]'}`} />}
                  {hasOut && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white/85' : 'bg-[#FF453A]'}`} />}
                  {hasDue && <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#FFD60A]' : 'bg-[#FF9F0A]'}`} />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-4 text-[10px] text-[#8E8E93] pt-2.5 mt-2 border-t border-white/[0.06]">
          <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#30D158]" />Pemasukan</span>
          <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#FF453A]" />Pengeluaran</span>
          <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A]" />Jatuh Tempo</span>
        </div>
      </div>

      {/* Selected Day Agenda */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F7]">
          <CalendarDays className="w-3.5 h-3.5 text-[#0A84FF]" />
          <span>{formatDateID(selectedDate)}</span>
        </div>

        {selectedEvents.length === 0 ? (
          <div className="rounded-xl bg-white/[0.04] p-4 text-center text-xs text-[#8E8E93]">
            Tidak ada transaksi, jadwal rutin, atau jatuh tempo di tanggal ini.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
            {selectedEvents.map((ev) => {
              const colorClass =
                ev.kind === 'pemasukan' || ev.kind === 'rutin_masuk'
                  ? 'text-[#30D158]'
                  : ev.kind === 'jatuh_tempo'
                    ? 'text-[#FF9F0A]'
                    : 'text-[#FF453A]';
              return (
                <div
                  key={ev.id}
                  className="rounded-xl bg-white/[0.05] px-3 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5F5F7] truncate">{ev.title}</p>
                    <p className="text-[11px] text-[#8E8E93] truncate">{ev.subtitle}</p>
                  </div>
                  <span className={`text-xs font-semibold tabular-nums shrink-0 ${colorClass}`}>
                    {ev.kind === 'pemasukan' || ev.kind === 'rutin_masuk' ? '+' : ev.kind === 'pengeluaran' || ev.kind === 'rutin_keluar' ? '−' : ''}
                    {formatCurrency(ev.amount, profile.currency, { hidden: profile.hideBalances })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
