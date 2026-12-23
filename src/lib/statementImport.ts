import * as XLSX from 'xlsx';
import {
  DATE_REGEX,
  FIELD_LIMITS,
  type CategoryItem,
  type TransactionItem,
  type TransactionType,
} from '../types/finance';
import { todayISO } from './format';

export interface ParsedStatementRow {
  rowId: string;
  selected: boolean;
  date: string;
  type: TransactionType;
  title: string;
  amount: number;
  categoryName: string;
  accountName: string;
  note: string;
  isDuplicate: boolean;
  rawLine?: number;
}

const MONTH_MAP: Record<string, string> = {
  jan: '01',
  januari: '01',
  feb: '02',
  februari: '02',
  mar: '03',
  maret: '03',
  apr: '04',
  april: '04',
  mei: '05',
  may: '05',
  jun: '06',
  juni: '06',
  jul: '07',
  juli: '07',
  agu: '08',
  ags: '08',
  aug: '08',
  agustus: '08',
  sep: '09',
  sept: '09',
  september: '09',
  okt: '10',
  oct: '10',
  oktober: '10',
  nov: '11',
  november: '11',
  des: '12',
  dec: '12',
  desember: '12',
};

const AUTO_CATEGORY_RULES: Array<{ type: TransactionType; regex: RegExp; hints: string[] }> = [
  {
    type: 'pemasukan',
    regex: /\b(gaji|payroll|salary|thr|bonus|tunjangan|honor)\b/i,
    hints: ['Gaji'],
  },
  {
    type: 'pemasukan',
    regex: /\b(proyek|project|freelance|fee|termin|invoice|komisi|dividen|bunga bank|cashback)\b/i,
    hints: ['Proyek', 'Bonus', 'Lainnya'],
  },
  {
    type: 'pengeluaran',
    regex: /\b(gofood|grabfood|shopeefood|kopi|starbucks|resto|warung|makan|cafe|bakery|indomaret|alfamart|supermarket|hypermart|superindo|dapur|kfc|mcd)\b/i,
    hints: ['Makanan'],
  },
  {
    type: 'pengeluaran',
    regex: /\b(spbu|pertamina|shell|bensin|bbm|tol|etoll|flazz|parkir|gojek|grab|maxim|bluebird|kai|kereta|mrt|tj|transjakarta|bus|tiket pesawat|garuda|citilink)\b/i,
    hints: ['Transportasi'],
  },
  {
    type: 'pengeluaran',
    regex: /\b(pln|listrik|token|pdam|air|indihome|biznet|myrepublic|firstmedia|wifi|internet|pulsa|paket data|telkomsel|indosat|xl|byu|bpjs|asuransi|cicilan|kpr|iuran|pajak)\b/i,
    hints: ['Tagihan'],
  },
  {
    type: 'pengeluaran',
    regex: /\b(shopee|tokopedia|lazada|blibli|tiktok shop|zalora|uniqlo|ikea|ace hardware|belanja|mall|marketplace)\b/i,
    hints: ['Belanja'],
  },
  {
    type: 'pengeluaran',
    regex: /\b(apotek|kimia farma|guardian|century|rs |rumah sakit|klinik|dokter|gigi|obat|gym|fitness|kesehatan|lab)\b/i,
    hints: ['Kesehatan'],
  },
  {
    type: 'pengeluaran',
    regex: /\b(netflix|spotify|youtube|disney|bioskop|xxi|cgv|game|steam|playstation|hotel|villa|liburan|wisata|hiburan)\b/i,
    hints: ['Hiburan'],
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function normalizeHeader(cell: unknown): string {
  return String(cell ?? '')
    .trim()
    .toLowerCase()
    .replace(/[_./()-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function parseExcelSerialDate(serial: number): string | null {
  if (!Number.isFinite(serial) || serial < 25000 || serial > 90000) return null;
  const parsed = XLSX.SSF.parse_date_code(serial);
  if (!parsed || !parsed.y || !parsed.m || !parsed.d) return null;
  return `${parsed.y}-${pad2(parsed.m)}-${pad2(parsed.d)}`;
}

export function parseFlexibleDate(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return `${raw.getFullYear()}-${pad2(raw.getMonth() + 1)}-${pad2(raw.getDate())}`;
  }
  if (typeof raw === 'number') {
    return parseExcelSerialDate(raw);
  }
  const str = String(raw).trim().replace(/^'+/, '');
  if (!str) return null;

  // YYYY-MM-DD or YYYY/MM/DD (with optional time)
  let m = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${y}-${pad2(mo)}-${pad2(d)}`;
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY or DD/MM/YY
  m = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    let y = Number(m[3]);
    if (y < 100) y += y >= 70 ? 1900 : 2000;
    let d = a;
    let mo = b;
    // Handle MM/DD/YYYY if second part exceeds 12
    if (mo > 12 && d <= 12) {
      d = b;
      mo = a;
    }
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${y}-${pad2(mo)}-${pad2(d)}`;
    }
  }

  // DD/MM (BCA KlikBCA style, assume current year)
  m = str.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (m) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    const y = Number(todayISO().slice(0, 4));
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${y}-${pad2(mo)}-${pad2(d)}`;
    }
  }

  // DD MMM YYYY (e.g. "12 Okt 2026" or "12-Oct-2026")
  m = str.match(/^(\d{1,2})[\s\-/]+([a-zA-Z]+)[\s\-/,]+(\d{2,4})/);
  if (m) {
    const d = Number(m[1]);
    const moStr = MONTH_MAP[m[2].toLowerCase()];
    let y = Number(m[3]);
    if (y < 100) y += y >= 70 ? 1900 : 2000;
    if (moStr && d >= 1 && d <= 31) {
      return `${y}-${moStr}-${pad2(d)}`;
    }
  }

  return null;
}

export function parseFlexibleAmount(raw: unknown): { value: number; hintType?: TransactionType } {
  if (raw === null || raw === undefined) return { value: 0 };
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    if (raw === 0) return { value: 0 };
    return {
      value: Math.abs(raw),
      hintType: raw < 0 ? 'pengeluaran' : undefined,
    };
  }
  let s = String(raw).trim();
  if (!s || s === '-' || s === '—') return { value: 0 };

  let hintType: TransactionType | undefined;
  if (/\b(db|dr|debit|debet|out|keluar)\b/i.test(s)) hintType = 'pengeluaran';
  else if (/\b(cr|credit|kredit|in|masuk)\b/i.test(s)) hintType = 'pemasukan';

  // Negative sign or accounting parentheses
  if (/^\(.*\)$/.test(s) || /^[-−]/.test(s)) {
    hintType = 'pengeluaran';
  } else if (/^\+/.test(s)) {
    hintType = 'pemasukan';
  }

  s = s.replace(/[^0-9.,]/g, '');
  if (!s) return { value: 0, hintType };

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');

  let normalized = s;
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      // Indonesian style: 1.250.000,50
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else {
      // US/BCA style: 1,250,000.50
      normalized = s.replace(/,/g, '');
    }
  } else if (lastComma > -1) {
    const after = s.length - lastComma - 1;
    if (after === 2 || after === 1) {
      normalized = s.replace(',', '.');
    } else {
      normalized = s.replace(/,/g, '');
    }
  } else if (lastDot > -1) {
    const after = s.length - lastDot - 1;
    const dotCount = (s.match(/\./g) || []).length;
    if (dotCount > 1 || after === 3) {
      normalized = s.replace(/\./g, '');
    }
  }

  const num = Number(normalized);
  if (!Number.isFinite(num) || num <= 0) return { value: 0, hintType };
  return { value: Math.round(num), hintType };
}

function guessCategory(
  title: string,
  type: TransactionType,
  categories: CategoryItem[],
  explicitCategory?: string
): string {
  const cleanExplicit = explicitCategory?.trim();
  if (cleanExplicit) {
    const found = categories.find(
      (c) => c.name.toLowerCase() === cleanExplicit.toLowerCase()
    );
    return (found?.name || cleanExplicit).slice(0, FIELD_LIMITS.categoryName);
  }

  const sameTypeCats = categories.filter((c) => c.type === type);
  for (const rule of AUTO_CATEGORY_RULES) {
    if (rule.type === type && rule.regex.test(title)) {
      for (const hint of rule.hints) {
        const match = sameTypeCats.find((c) => c.name.toLowerCase() === hint.toLowerCase());
        if (match) return match.name;
      }
      return rule.hints[0];
    }
  }
  return sameTypeCats[0]?.name || (type === 'pemasukan' ? 'Gaji' : 'Lainnya');
}

function detectDuplicate(
  date: string,
  amount: number,
  title: string,
  existing: TransactionItem[]
): boolean {
  const norm = title.trim().toLowerCase().slice(0, 16);
  return existing.some((tx) => {
    if (tx.date !== date || Math.round(tx.amount) !== Math.round(amount)) return false;
    const txNorm = tx.title.trim().toLowerCase().slice(0, 16);
    if (!norm || !txNorm) return true;
    return txNorm === norm || txNorm.includes(norm.slice(0, 8)) || norm.includes(txNorm.slice(0, 8));
  });
}

interface ColumnMap {
  headerIndex: number;
  dateCol: number;
  titleCol: number;
  typeCol: number;
  amountCol: number;
  debitCol: number;
  creditCol: number;
  categoryCol: number;
  accountCol: number;
  noteCol: number;
}

function findHeaderMapping(rows: unknown[][]): ColumnMap | null {
  const maxScan = Math.min(rows.length, 25);
  for (let i = 0; i < maxScan; i++) {
    const rawRow = rows[i];
    if (!Array.isArray(rawRow) || rawRow.length < 2) continue;
    const cols = rawRow.map(normalizeHeader);

    const findIdx = (patterns: RegExp[]) =>
      cols.findIndex((c) => c && patterns.some((p) => p.test(c)));

    const dateCol = findIdx([/^tanggal/, /^tgl/, /\bdate\b/, /posting date/, /trx date/, /waktu/]);
    const titleCol = findIdx([
      /^keterangan/,
      /^judul/,
      /^deskripsi/,
      /^uraian/,
      /^berita/,
      /\bdescription\b/,
      /\bdetail\b/,
      /\bremark\b/,
      /\bmerchant\b/,
      /^transaksi/,
      /^nama transaksi/,
    ]);
    const typeCol = findIdx([/^tipe/, /^type/, /^jenis/, /^db cr/, /^d k/, /^mutasi tipe/]);
    const debitCol = findIdx([/\bdebet\b/, /\bdebit\b/, /\bkeluar\b/, /\bwithdrawal\b/, /\bdr\b/]);
    const creditCol = findIdx([/\bkredit\b/, /\bcredit\b/, /\bmasuk\b/, /\bdeposit\b/, /\bcr\b/]);
    const amountCol = findIdx([
      /^jumlah/,
      /^nominal/,
      /^amount/,
      /^total/,
      /^nilai/,
      /^mutasi$/,
      /^mutasi /,
    ]);
    const categoryCol = findIdx([/^kategori/, /^category/, /^pos$/]);
    const accountCol = findIdx([/^akun/, /^rekening/, /^account/, /^sumber/, /^dompet/]);
    const noteCol = findIdx([/^catatan/, /^note/, /^memo/]);

    const hasAmountSource =
      amountCol >= 0 || debitCol >= 0 || creditCol >= 0;

    if (dateCol >= 0 && hasAmountSource) {
      return {
        headerIndex: i,
        dateCol,
        titleCol,
        typeCol,
        amountCol,
        debitCol,
        creditCol,
        categoryCol,
        accountCol,
        noteCol,
      };
    }
  }
  return null;
}

function detectCsvTextRows(text: string): unknown[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const sampleLines = cleaned.split(/\r?\n/).slice(0, 12);
  let commaScore = 0;
  let semiScore = 0;
  let tabScore = 0;
  for (const line of sampleLines) {
    commaScore += (line.match(/,/g) || []).length;
    semiScore += (line.match(/;/g) || []).length;
    tabScore += (line.match(/\t/g) || []).length;
  }
  const delimiter =
    tabScore > semiScore && tabScore > commaScore
      ? '\t'
      : semiScore > commaScore
        ? ';'
        : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

export async function parseStatementFile(
  file: File,
  options: {
    defaultAccountName: string;
    categories: CategoryItem[];
    existingTransactions: TransactionItem[];
  }
): Promise<{ rows: ParsedStatementRow[]; detectedHeader: boolean; totalRawRows: number }> {
  const lowerName = file.name.toLowerCase();
  let matrix: unknown[][] = [];

  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array', cellDates: true });
    const firstSheetName = wb.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('File Excel tidak memiliki sheet yang dapat dibaca.');
    }
    const ws = wb.Sheets[firstSheetName];
    matrix = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }) as unknown[][];
  } else {
    const text = await file.text();
    matrix = detectCsvTextRows(text);
  }

  if (matrix.length === 0) {
    throw new Error('File kosong atau tidak berisi data transaksi.');
  }

  const map = findHeaderMapping(matrix);
  if (!map) {
    throw new Error(
      'Kolom Tanggal dan Nominal/Debet/Kredit tidak ditemukan. Pastikan file memiliki baris header yang jelas atau gunakan template CSV.'
    );
  }

  const parsed: ParsedStatementRow[] = [];
  const dataRows = matrix.slice(map.headerIndex + 1);

  dataRows.forEach((rawRow, idx) => {
    if (!Array.isArray(rawRow)) return;
    const rawDate = rawRow[map.dateCol];
    const date = parseFlexibleDate(rawDate);
    if (!date || !DATE_REGEX.test(date)) return;

    const rawTitle =
      map.titleCol >= 0 ? String(rawRow[map.titleCol] ?? '').trim() : '';
    const rawNote = map.noteCol >= 0 ? String(rawRow[map.noteCol] ?? '').trim() : '';
    const rawTypeStr = map.typeCol >= 0 ? String(rawRow[map.typeCol] ?? '').trim().toLowerCase() : '';
    const rawCat = map.categoryCol >= 0 ? String(rawRow[map.categoryCol] ?? '').trim() : '';
    const rawAcc = map.accountCol >= 0 ? String(rawRow[map.accountCol] ?? '').trim() : '';

    let amount = 0;
    let type: TransactionType = 'pengeluaran';

    if (map.debitCol >= 0 || map.creditCol >= 0) {
      const deb = map.debitCol >= 0 ? parseFlexibleAmount(rawRow[map.debitCol]).value : 0;
      const cred = map.creditCol >= 0 ? parseFlexibleAmount(rawRow[map.creditCol]).value : 0;
      if (cred > 0 && deb === 0) {
        amount = cred;
        type = 'pemasukan';
      } else if (deb > 0) {
        amount = deb;
        type = 'pengeluaran';
      } else if (map.amountCol >= 0) {
        const res = parseFlexibleAmount(rawRow[map.amountCol]);
        amount = res.value;
        type = res.hintType || 'pengeluaran';
      }
    } else if (map.amountCol >= 0) {
      const res = parseFlexibleAmount(rawRow[map.amountCol]);
      amount = res.value;
      if (res.hintType) type = res.hintType;
    }

    if (amount <= 0) return;

    if (rawTypeStr) {
      if (/(pemasukan|income|kredit|credit|\bcr\b|\bk\b|masuk)/.test(rawTypeStr)) {
        type = 'pemasukan';
      } else if (/(pengeluaran|expense|debit|debet|\bdb\b|\bdr\b|\bd\b|keluar)/.test(rawTypeStr)) {
        type = 'pengeluaran';
      }
    }

    const title = (rawTitle || rawNote || 'Mutasi Bank')
      .replace(/\s+/g, ' ')
      .slice(0, FIELD_LIMITS.txTitle);
    const categoryName = guessCategory(title, type, options.categories, rawCat);
    const accountName = (options.defaultAccountName || rawAcc).slice(0, FIELD_LIMITS.accountName);
    const note = (rawNote || 'Diimpor dari mutasi bank').slice(0, FIELD_LIMITS.note);
    const isDuplicate = detectDuplicate(date, amount, title, options.existingTransactions);

    parsed.push({
      rowId: `imp_${idx}_${Date.now().toString(36)}`,
      selected: !isDuplicate,
      date,
      type,
      title,
      amount: Math.round(amount),
      categoryName,
      accountName,
      note,
      isDuplicate,
      rawLine: map.headerIndex + 2 + idx,
    });
  });

  if (parsed.length === 0) {
    throw new Error('Tidak ada baris transaksi valid yang dapat diimpor dari file ini.');
  }

  return {
    rows: parsed.sort((a, b) => b.date.localeCompare(a.date)),
    detectedHeader: true,
    totalRawRows: dataRows.length,
  };
}

export function downloadStatementTemplateCSV(): void {
  const today = todayISO();
  const headers = ['Tanggal', 'Keterangan', 'Tipe', 'Jumlah', 'Kategori', 'Catatan'];
  const sampleRows = [
    [today, 'Gaji Bulanan', 'pemasukan', '15000000', 'Gaji', 'Transfer payroll'],
    [today, 'Belanja Supermarket', 'pengeluaran', '450000', 'Makanan', 'Kebutuhan mingguan'],
    [today, 'Tagihan Internet Fiber', 'pengeluaran', '385000', 'Tagihan', 'Auto debit'],
  ];
  const csv = [headers.join(','), ...sampleRows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'template-mutasi-anamsel.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
