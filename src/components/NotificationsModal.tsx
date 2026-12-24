import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCheck,
  PieChart,
  Play,
  Target,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  currentMonthISO,
  formatCurrency,
  formatDateID,
  formatDayMonthID,
  todayISO,
} from '../lib/format';
import { IOS27ArrowLeft } from './ui/IOS27Icon';

export type NotificationSeverity = 'urgent' | 'warning' | 'info';
export type NotificationSource = 'debt' | 'liability' | 'recurring' | 'budget' | 'goal';

export interface SmartNotification {
  id: string;
  severity: NotificationSeverity;
  source: NotificationSource;
  title: string;
  subtitle: string;
  badgeText: string;
  sortOrder: number;
  actionLabel: string;
  onAction: () => void;
}

const READ_NOTIFS_KEY = 'anamsel_read_notifications_v1';

function loadReadIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(READ_NOTIFS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    return new Set(Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function saveReadIds(set: Set<string>) {
  try {
    window.localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(Array.from(set).slice(-120)));
  } catch {
    // ignore storage errors
  }
}

function diffDaysFromToday(isoDate: string): number | null {
  if (!isoDate || isoDate.length < 10) return null;
  const todayStr = todayISO();
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!ty || !tm || !td || !y || !m || !d) return null;
  const t0 = new Date(ty, tm - 1, td).getTime();
  const t1 = new Date(y, m - 1, d).getTime();
  return Math.round((t1 - t0) / (1000 * 60 * 60 * 24));
}

function formatDueBadge(days: number): string {
  if (days < 0) return `Telat ${Math.abs(days)} hari`;
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  return `${days} hari lagi`;
}

export function useSmartNotifications() {
  const {
    debts,
    accounts,
    recurring,
    budgets,
    transactions,
    goals,
    profile,
    openQuickMenu,
    openProfileSubView,
    runRecurringNow,
  } = useFinance();

  const [readIds, setReadIds] = useState<Set<string>>(() => loadReadIds());

  useEffect(() => {
    saveReadIds(readIds);
  }, [readIds]);

  const notifications = useMemo<SmartNotification[]>(() => {
    const list: SmartNotification[] = [];
    const curMonth = currentMonthISO();
    const fmt = (val: number) =>
      formatCurrency(val, profile.currency, {
        hidden: profile.hideBalances,
        compact: profile.compactNumbers,
      });

    // 1. Active Debts & Receivables nearing due date (<= 14 days or overdue)
    debts
      .filter((d) => d.status === 'aktif' && d.dueDate)
      .forEach((d) => {
        const days = diffDaysFromToday(d.dueDate);
        if (days === null || days > 14) return;
        const remaining = Math.max(0, d.amount - d.paidAmount);
        const severity: NotificationSeverity =
          days <= 0 ? 'urgent' : days <= 7 ? 'warning' : 'info';
        list.push({
          id: `debt_${d.id}_${d.dueDate}`,
          severity,
          source: 'debt',
          title: `${d.kind === 'hutang' ? 'Jatuh Tempo Hutang' : 'Tagihan Piutang'}: ${d.personName}`,
          subtitle: `Sisa ${fmt(remaining)} · ${formatDateID(d.dueDate)}`,
          badgeText: formatDueBadge(days),
          sortOrder: days,
          actionLabel: 'Lihat Hutang',
          onAction: () => openQuickMenu('hutang_piutang'),
        });
      });

    // 2. Fixed Liabilities with dueDate (<= 14 days or overdue)
    accounts
      .filter((a) => a.kind === 'kewajiban' && a.balance > 0 && a.dueDate)
      .forEach((a) => {
        const days = diffDaysFromToday(a.dueDate || '');
        if (days === null || days > 14) return;
        const severity: NotificationSeverity =
          days <= 0 ? 'urgent' : days <= 7 ? 'warning' : 'info';
        list.push({
          id: `liab_${a.id}_${a.dueDate}`,
          severity,
          source: 'liability',
          title: `Tagihan ${a.name}`,
          subtitle: `Sisa ${fmt(a.balance)} · Jatuh tempo ${formatDayMonthID(a.dueDate || '')}`,
          badgeText: formatDueBadge(days),
          sortOrder: days,
          actionLabel: 'Buka Kewajiban',
          onAction: () => openProfileSubView('kewajiban', 'beranda'),
        });
      });

    // 3. Active Recurring transactions due within 10 days or overdue
    recurring
      .filter((r) => r.active && r.nextDate)
      .forEach((r) => {
        const days = diffDaysFromToday(r.nextDate);
        if (days === null || days > 10) return;
        const severity: NotificationSeverity =
          days <= 0 ? 'urgent' : days <= 5 ? 'warning' : 'info';
        list.push({
          id: `rec_${r.id}_${r.nextDate}`,
          severity,
          source: 'recurring',
          title: `Jadwal Rutin: ${r.title}`,
          subtitle: `${r.type === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'} ${fmt(r.amount)} · ${formatDateID(r.nextDate)}`,
          badgeText: formatDueBadge(days),
          sortOrder: days,
          actionLabel: 'Catat Sekarang',
          onAction: () => void runRecurringNow(r),
        });
      });

    // 4. Current-month Budget alerts (>= 80% used)
    const spentByCategory = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'pengeluaran' && t.date.startsWith(curMonth))
      .forEach((t) => {
        spentByCategory.set(t.categoryName, (spentByCategory.get(t.categoryName) || 0) + t.amount);
      });

    budgets
      .filter((b) => b.month === curMonth && b.limitAmount > 0)
      .forEach((b) => {
        const spent = spentByCategory.get(b.categoryName) || 0;
        const pct = Math.round((spent / b.limitAmount) * 100);
        if (pct < 80) return;
        const severity: NotificationSeverity = pct >= 100 ? 'urgent' : 'warning';
        list.push({
          id: `bud_${b.id}_${curMonth}_${pct >= 100 ? 'over' : 'warn'}`,
          severity,
          source: 'budget',
          title:
            pct >= 100
              ? `Anggaran ${b.categoryName} Melewati Batas`
              : `Anggaran ${b.categoryName} Hampir Habis`,
          subtitle: `Terpakai ${fmt(spent)} dari ${fmt(b.limitAmount)}`,
          badgeText: `${pct}%`,
          sortOrder: pct >= 100 ? -2 : 2,
          actionLabel: 'Atur Anggaran',
          onAction: () => openQuickMenu('anggaran'),
        });
      });

    // 5. Savings Goals approaching deadline (<= 30 days)
    goals
      .filter((g) => g.status === 'aktif' && g.currentAmount < g.targetAmount && g.targetDate)
      .forEach((g) => {
        const days = diffDaysFromToday(g.targetDate);
        if (days === null || days > 30) return;
        const pct = Math.round((g.currentAmount / g.targetAmount) * 100);
        const severity: NotificationSeverity = days <= 0 ? 'urgent' : 'info';
        list.push({
          id: `goal_${g.id}_${g.targetDate}`,
          severity,
          source: 'goal',
          title: `Target Tabungan: ${g.name}`,
          subtitle: `Terkumpul ${pct}% (${fmt(g.currentAmount)} / ${fmt(g.targetAmount)})`,
          badgeText: formatDueBadge(days),
          sortOrder: days <= 0 ? 0 : 12,
          actionLabel: 'Lihat Target',
          onAction: () => openQuickMenu('target_tabungan'),
        });
      });

    const sevRank: Record<NotificationSeverity, number> = { urgent: 0, warning: 1, info: 2 };
    return list.sort((a, b) => sevRank[a.severity] - sevRank[b.severity] || a.sortOrder - b.sortOrder);
  }, [
    debts,
    accounts,
    recurring,
    budgets,
    transactions,
    goals,
    profile.currency,
    profile.hideBalances,
    profile.compactNumbers,
    openQuickMenu,
    openProfileSubView,
    runRecurringNow,
  ]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readIds.has(n.id)).length,
    [notifications, readIds]
  );

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setReadIds((prev) => {
      const next = new Set(prev);
      notifications.forEach((n) => next.add(n.id));
      return next;
    });
  }, [notifications]);

  return { notifications, unreadCount, readIds, markRead, markAllRead };
}

function NotificationIcon({ source, severity }: { source: NotificationSource; severity: NotificationSeverity }) {
  const palette =
    severity === 'urgent'
      ? 'bg-[#FF453A]/18 text-[#FF453A]'
      : severity === 'warning'
        ? 'bg-[#FF9F0A]/18 text-[#FF9F0A]'
        : 'bg-[#0A84FF]/18 text-[#0A84FF]';

  const Icon =
    source === 'budget'
      ? PieChart
      : source === 'recurring'
        ? CalendarClock
        : source === 'goal'
          ? Target
          : source === 'liability'
            ? Wallet
            : AlertTriangle;

  return (
    <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${palette}`}>
      <Icon className="w-4 h-4" />
    </span>
  );
}

export function NotificationsPage({
  onBack,
  notifications,
  unreadCount,
  readIds,
  onMarkRead,
  onMarkAllRead,
}: {
  onBack: () => void;
  notifications: SmartNotification[];
  unreadCount: number;
  readIds: Set<string>;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const [filter, setFilter] = useState<'semua' | 'belum_dibaca' | 'mendesak'>('semua');

  const urgentCount = useMemo(
    () => notifications.filter((n) => n.severity === 'urgent').length,
    [notifications]
  );

  const filtered = useMemo(() => {
    if (filter === 'belum_dibaca') return notifications.filter((n) => !readIds.has(n.id));
    if (filter === 'mendesak') return notifications.filter((n) => n.severity === 'urgent');
    return notifications;
  }, [notifications, readIds, filter]);

  return (
    <div key="page-notifications" className="max-w-[640px] mx-auto space-y-5 pt-1 pb-6 ios-page-enter">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-[#F5F5F7] transition-colors cursor-pointer shrink-0"
          >
            <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
          </button>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#F5F5F7] leading-tight truncate">
              Notifikasi
            </h2>
            <p className="text-xs text-[#8E8E93] truncate">
              {notifications.length > 0
                ? `${notifications.length} pengingat · ${unreadCount} belum dibaca`
                : 'Semua pengingat Anda'}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-xs font-semibold accent-text transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <CheckCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Tandai semua dibaca</span>
            <span className="sm:hidden">Baca semua</span>
          </button>
        )}
      </div>

      {/* Summary & Filters */}
      <section className="apple-card rounded-[24px] p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] px-2 py-2.5">
            <p className="text-base font-semibold text-[#F5F5F7] tabular-nums">{notifications.length}</p>
            <p className="text-[11px] text-[#8E8E93] mt-0.5">Total</p>
          </div>
          <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] px-2 py-2.5">
            <p className="text-base font-semibold text-[#FF453A] tabular-nums">{urgentCount}</p>
            <p className="text-[11px] text-[#8E8E93] mt-0.5">Mendesak</p>
          </div>
          <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] px-2 py-2.5">
            <p className="text-base font-semibold text-[#0A84FF] tabular-nums">{unreadCount}</p>
            <p className="text-[11px] text-[#8E8E93] mt-0.5">Belum Dibaca</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/[0.05] dark:bg-black/45 border border-black/[0.06] dark:border-white/[0.06]">
          {([
            { key: 'semua', label: 'Semua' },
            { key: 'belum_dibaca', label: 'Belum Dibaca' },
            { key: 'mendesak', label: 'Mendesak' },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`py-1.5 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate min-w-0 ${
                filter === tab.key
                  ? 'bg-white dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-[#F5F5F7] shadow-sm'
                  : 'text-[#8E8E93] hover:text-[#1C1C1E] dark:hover:text-[#F5F5F7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Notification Feed */}
      {filtered.length === 0 ? (
        <section className="apple-card rounded-[24px] py-14 px-6 text-center space-y-2.5">
          <span className="w-12 h-12 rounded-2xl bg-[#30D158]/15 text-[#30D158] flex items-center justify-center mx-auto">
            <Bell className="w-6 h-6" />
          </span>
          <p className="text-sm sm:text-base font-semibold text-[#F5F5F7]">
            {filter === 'belum_dibaca'
              ? 'Semua notifikasi sudah dibaca'
              : filter === 'mendesak'
                ? 'Tidak ada pengingat mendesak'
                : 'Semua aman terkendali'}
          </p>
          <p className="text-xs text-[#8E8E93] max-w-xs mx-auto leading-relaxed">
            Tidak ada jatuh tempo hutang, tagihan rutin, atau anggaran yang perlu perhatian saat ini.
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => {
            const isRead = readIds.has(n.id);
            const badgePalette =
              n.severity === 'urgent'
                ? 'bg-[#FF453A]/18 text-[#FF453A]'
                : n.severity === 'warning'
                  ? 'bg-[#FF9F0A]/18 text-[#FF9F0A]'
                  : 'bg-[#0A84FF]/18 text-[#0A84FF]';

            return (
              <article
                key={n.id}
                onClick={() => onMarkRead(n.id)}
                className={`apple-card rounded-[22px] p-4 space-y-3 transition-all cursor-pointer ${
                  isRead ? 'opacity-75' : 'ring-1 ring-[#0A84FF]/20 dark:ring-white/[0.12]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <NotificationIcon source={n.source} severity={n.severity} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {!isRead && (
                          <span
                            aria-label="Belum dibaca"
                            className="w-2 h-2 rounded-full bg-[#0A84FF] shrink-0"
                          />
                        )}
                        <p className="text-sm font-semibold text-[#F5F5F7] leading-snug">
                          {n.title}
                        </p>
                      </div>
                      <span
                        className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${badgePalette}`}
                      >
                        {n.badgeText}
                      </span>
                    </div>
                    <p className="text-xs text-[#A1A1A6] mt-1 leading-relaxed">{n.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkRead(n.id);
                      if (n.source !== 'recurring') onBack();
                      n.onAction();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.09] dark:hover:bg-white/[0.15] text-xs font-semibold text-[#1C1C1E] dark:text-[#F5F5F7] transition-colors cursor-pointer"
                  >
                    {n.source === 'recurring' && <Play className="w-3.5 h-3.5" />}
                    <span>{n.actionLabel}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
