import type { ArtaBackupPayload, CurrencyCode, RecurringFrequency, TransactionItem } from '../types/finance';

const CURRENCY_CONFIG: Record<CurrencyCode, { locale: string; symbol: string; rate: number }> = {
  IDR: { locale: 'id-ID', symbol: 'Rp.', rate: 1 },
  USD: { locale: 'en-US', symbol: '$', rate: 1 / 16000 },
  SGD: { locale: 'en-SG', symbol: 'S$', rate: 1 / 12000 },
};

export function formatCurrency(
  amountIdr: number,
  currency: CurrencyCode = 'IDR',
  options?: { compact?: boolean; hidden?: boolean; showSign?: boolean }
): string {
  if (options?.hidden) {
    return `${CURRENCY_CONFIG[currency].symbol} ••••••`;
  }
  const cfg = CURRENCY_CONFIG[currency];
  const converted = amountIdr * cfg.rate;
  const abs = Math.abs(converted);
  const sign = converted < 0 ? '−' : options?.showSign && converted > 0 ? '+' : '';

  if (options?.compact && currency === 'IDR') {
    if (abs >= 1_000_000_000) {
      return `${sign}Rp. ${(abs / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
    }
    if (abs >= 1_000_000) {
      return `${sign}Rp. ${(abs / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
    }
    if (abs >= 1_000) {
      return `${sign}Rp. ${(abs / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`;
    }
  }

  if (options?.compact && currency !== 'IDR') {
    if (abs >= 1_000_000) {
      return `${sign}${cfg.symbol}${(abs / 1_000_000).toFixed(2)}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${cfg.symbol}${(abs / 1_000).toFixed(1)}k`;
    }
  }

  if (currency === 'IDR') {
    return `${sign}Rp. ${abs.toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  }

  return `${sign}${cfg.symbol}${abs.toLocaleString(cfg.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Extracts a clean numeric string (integer or decimal using '.') from a raw
 * or formatted Indonesian currency string such as "Rp. 5.000" -> "5000".
 */
export function parseCurrencyInput(raw: string): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';

  // Remove currency prefix and spaces
  const cleaned = trimmed.replace(/rp\.?\s*/gi, '').trim();
  if (!cleaned) return '';

  // If string contains Indonesian comma decimal separator
  if (cleaned.includes(',')) {
    const [intRaw, decRaw = ''] = cleaned.split(',');
    const intDigits = intRaw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    const decDigits = decRaw.replace(/\D/g, '').slice(0, 2);
    if (!intDigits && !decDigits) return '';
    if (!decDigits || /^0+$/.test(decDigits)) return intDigits || '0';
    return `${intDigits || '0'}.${decDigits}`;
  }

  // Raw numeric string with JS dot decimal (only when <= 2 decimals and no multiple dots)
  const dotParts = cleaned.split('.');
  if (dotParts.length === 2 && /^\d+$/.test(dotParts[0]) && /^\d{1,2}$/.test(dotParts[1])) {
    const intDigits = dotParts[0].replace(/^0+(?=\d)/, '') || '0';
    if (/^0+$/.test(dotParts[1])) return intDigits;
    return `${intDigits}.${dotParts[1]}`;
  }

  const digits = cleaned.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return digits;
}

/**
 * Formats a numeric string or number as Indonesian currency display for inputs:
 * 5000 -> "Rp. 5.000", "" -> "".
 */
export function formatCurrencyInput(value: string | number): string {
  if (value === '' || value === null || value === undefined) return '';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '';
    return `Rp. ${Math.max(0, value).toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  }
  const parsed = parseCurrencyInput(value);
  if (!parsed) return '';
  const num = Number(parsed);
  if (!Number.isFinite(num)) return '';
  return `Rp. ${Math.max(0, num).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatShortAxis(value: number, currency: CurrencyCode = 'IDR'): string {
  const cfg = CURRENCY_CONFIG[currency];
  const converted = value * cfg.rate;
  const abs = Math.abs(converted);
  if (currency === 'IDR') {
    if (abs >= 1_000_000_000) return `${(converted / 1_000_000_000).toFixed(1)}M`;
    if (abs >= 1_000_000) return `${(converted / 1_000_000).toFixed(0)}jt`;
    if (abs >= 1_000) return `${(converted / 1_000).toFixed(0)}rb`;
    return `${Math.round(converted)}`;
  }
  if (abs >= 1_000) return `${(converted / 1_000).toFixed(0)}k`;
  return `${Math.round(converted)}`;
}

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const MONTHS_FULL_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7);
}

export function shiftMonthISO(baseYYYYMM: string, offset: number): string {
  const [yStr, mStr] = baseYYYYMM.split('-');
  const date = new Date(Number(yStr), Number(mStr) - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function formatDayNameID(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return '';
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '';
  return DAYS_ID[new Date(y, m - 1, d).getDay()] ?? '';
}

export function formatDateID(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return isoDate;
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d} ${MONTHS_ID[m - 1] ?? ''} ${y}`;
}

export function formatDayMonthID(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return isoDate;
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d} ${MONTHS_ID[m - 1] ?? ''}`;
}

export function formatDayMonthLongID(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return isoDate;
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d} ${MONTHS_FULL_ID[m - 1] ?? ''}`;
}

export function parseDayMonthFromISO(isoDate?: string): { day: string; month: string; year: number | null } {
  if (!isoDate || isoDate.length < 10) return { day: '', month: '', year: null };
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) {
    return { day: '', month: '', year: null };
  }
  return { day: String(d), month: String(m), year: y };
}

function getDaysInMonth(year: number, month1To12: number): number {
  return new Date(year, month1To12, 0).getDate();
}

export function buildDueDateFromDayMonth(
  day: number,
  month: number,
  options?: { preferredYear?: number | null; rollForwardIfPast?: boolean }
): string {
  if (!Number.isFinite(day) || !Number.isFinite(month) || month < 1 || month > 12 || day < 1) {
    return '';
  }
  const now = new Date();
  let year =
    options?.preferredYear && options.preferredYear >= 2000 && options.preferredYear <= 2100
      ? options.preferredYear
      : now.getFullYear();

  const build = (y: number) => {
    const safeDay = Math.min(Math.round(day), getDaysInMonth(y, month));
    return `${y}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
  };

  let candidate = build(year);
  if (options?.rollForwardIfPast && !options?.preferredYear && candidate < todayISO()) {
    year += 1;
    candidate = build(year);
  }
  return candidate;
}

export function advanceDueDateByMonths(isoDate: string, months = 1): string {
  if (!isoDate || isoDate.length < 10) return '';
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '';
  const totalMonths = y * 12 + (m - 1) + Math.max(0, Math.round(months));
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12) + 1;
  const safeDay = Math.min(d, getDaysInMonth(nextYear, nextMonth));
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export function formatMonthShort(yyyyMM: string): string {
  const [, m] = yyyyMM.split('-').map(Number);
  return MONTHS_ID[(m || 1) - 1] ?? yyyyMM;
}

export function formatMonthLong(yyyyMM: string): string {
  const [y, m] = yyyyMM.split('-').map(Number);
  return `${MONTHS_FULL_ID[(m || 1) - 1] ?? ''} ${y}`;
}

export function advanceDate(isoDate: string, frequency: RecurringFrequency): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  if (frequency === 'harian') dt.setDate(dt.getDate() + 1);
  else if (frequency === 'mingguan') dt.setDate(dt.getDate() + 7);
  else if (frequency === 'bulanan') dt.setMonth(dt.getMonth() + 1);
  else if (frequency === 'tahunan') dt.setFullYear(dt.getFullYear() + 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

export function sanitizeIdSegment(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function exportTransactionsCSV(transactions: TransactionItem[], filename?: string): void {
  const headers = ['Tanggal', 'Tipe', 'Judul', 'Kategori', 'Akun', 'Anggota', 'Jumlah (IDR)', 'Catatan'];
  const escapeCell = (v: string | number) => {
    const str = String(v ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const rows = transactions.map((t) =>
    [t.date, t.type, t.title, t.categoryName, t.accountName, t.memberName, t.amount, t.note]
      .map(escapeCell)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `anamsel-mutasi-${todayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportBackupJSON(payload: ArtaBackupPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `anamsel-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
