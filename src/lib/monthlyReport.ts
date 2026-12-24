import { formatCurrency, formatDateID, formatMonthLong } from './format';
import { isCreditCardAccount } from '../data/bankAccountTypes';
import type {
  CurrencyCode,
  DebtItem,
  FinanceAccount,
  SavingsGoal,
  TransactionItem,
} from '../types/finance';

export interface MonthlyReportInput {
  monthISO: string;
  currency: CurrencyCode;
  displayName: string;
  accounts: FinanceAccount[];
  debts: DebtItem[];
  goals: SavingsGoal[];
  transactions: TransactionItem[];
  netWorth: number;
  totalAset: number;
  totalKewajiban: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates a clean print-ready A4 PDF report via a hidden iframe (no window.open popup traps).
 */
export function exportMonthlyReportPDF(data: MonthlyReportInput): boolean {
  if (typeof document === 'undefined') return false;

  const monthTx = data.transactions
    .filter((t) => t.date.startsWith(data.monthISO))
    .sort((a, b) => b.date.localeCompare(a.date));

  const income = monthTx
    .filter((t) => t.type === 'pemasukan')
    .reduce((s, t) => s + t.amount, 0);
  const expense = monthTx
    .filter((t) => t.type === 'pengeluaran')
    .reduce((s, t) => s + t.amount, 0);
  const net = income - expense;

  const catMap = new Map<string, number>();
  for (const tx of monthTx) {
    if (tx.type !== 'pengeluaran') continue;
    const key = tx.categoryName || 'Lainnya';
    catMap.set(key, (catMap.get(key) || 0) + tx.amount);
  }
  const topCats = Array.from(catMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);

  const fmt = (val: number) => formatCurrency(val, data.currency, { compact: false });
  const monthLabel = formatMonthLong(data.monthISO);

  const catRows = topCats.length
    ? topCats
        .map(([name, val]) => {
          const pct = expense > 0 ? Math.round((val / expense) * 100) : 0;
          return `
            <tr>
              <td>${escapeHtml(name)}</td>
              <td style="width:40%;">
                <div class="bar-bg"><div class="bar-fill" style="width:${Math.max(2, pct)}%;"></div></div>
              </td>
              <td class="num">${pct}%</td>
              <td class="num">${escapeHtml(fmt(val))}</td>
            </tr>`;
        })
        .join('')
    : `<tr><td colspan="4" class="empty">Belum ada pengeluaran pada periode ini.</td></tr>`;

  const accRows = data.accounts
    .filter((a) => a.kind !== 'kewajiban')
    .map(
      (a) => `
      <tr>
        <td>${escapeHtml(a.name)}</td>
        <td>${escapeHtml(a.institution || a.kind)}</td>
        <td class="num">${escapeHtml(fmt(a.balance))}</td>
      </tr>`
    )
    .join('') || `<tr><td colspan="3" class="empty">Belum ada rekening/aset.</td></tr>`;

  const liabRows = data.accounts
    .filter((a) => a.kind === 'kewajiban' && a.debtKind !== 'piutang' && a.balance > 0)
    .map(
      (a) => `
      <tr>
        <td>${escapeHtml(a.name)} ${isCreditCardAccount(a) ? '(Kartu Kredit)' : ''}</td>
        <td>${escapeHtml(a.dueDate ? formatDateID(a.dueDate) : '—')}</td>
        <td class="num red">${escapeHtml(fmt(a.balance))}</td>
      </tr>`
    )
    .join('');

  const debtRows = data.debts
    .filter((d) => d.status === 'aktif')
    .map((d) => {
      const rem = Math.max(0, d.amount - (d.paidAmount || 0));
      return `
      <tr>
        <td>${escapeHtml(d.personName)} (${d.kind === 'hutang' ? 'Hutang' : 'Piutang'})</td>
        <td>${escapeHtml(d.dueDate ? formatDateID(d.dueDate) : '—')}</td>
        <td class="num ${d.kind === 'hutang' ? 'red' : 'green'}">${escapeHtml(fmt(rem))}</td>
      </tr>`;
    })
    .join('');

  const goalRows = data.goals
    .map((g) => {
      const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
      return `
      <tr>
        <td>${escapeHtml(g.name)}</td>
        <td class="num">${pct}%</td>
        <td class="num">${escapeHtml(fmt(g.currentAmount))} / ${escapeHtml(fmt(g.targetAmount))}</td>
      </tr>`;
    })
    .join('');

  const txRows = monthTx.slice(0, 60)
    .map(
      (t) => `
      <tr>
        <td>${escapeHtml(formatDateID(t.date))}</td>
        <td>${escapeHtml(t.title)}</td>
        <td>${escapeHtml(t.categoryName)}</td>
        <td class="num ${t.type === 'pemasukan' ? 'green' : 'red'}">
          ${t.type === 'pemasukan' ? '+' : '−'}${escapeHtml(fmt(t.amount))}
        </td>
      </tr>`
    )
    .join('') || `<tr><td colspan="4" class="empty">Belum ada transaksi pada periode ini.</td></tr>`;

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Laporan Keuangan ${escapeHtml(monthLabel)} — ANAMSEL Finance</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
    color: #111827;
    background: #FFFFFF;
    margin: 0;
    padding: 28px 32px;
    font-size: 12px;
    line-height: 1.45;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 2px solid #9F0F16;
    padding-bottom: 12px;
    margin-bottom: 18px;
  }
  .brand { font-size: 18px; font-weight: 800; color: #9F0F16; letter-spacing: 0.04em; }
  .subtitle { font-size: 11px; color: #6B7280; margin-top: 2px; }
  .meta { text-align: right; font-size: 11px; color: #374151; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
  .kpi {
    border: 1px solid #E5E7EB;
    border-radius: 10px;
    padding: 10px 12px;
    background: #F9FAFB;
  }
  .kpi-label { font-size: 10px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.04em; }
  .kpi-value { font-size: 14px; font-weight: 700; margin-top: 4px; font-variant-numeric: tabular-nums; }
  .green { color: #059669; }
  .red { color: #DC2626; }
  h2 {
    font-size: 12.5px;
    font-weight: 700;
    margin: 18px 0 8px;
    color: #111827;
    border-left: 3px solid #9F0F16;
    padding-left: 8px;
  }
  table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  th, td { padding: 6px 8px; border-bottom: 1px solid #E5E7EB; text-align: left; }
  th { font-size: 10px; color: #6B7280; text-transform: uppercase; background: #F9FAFB; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .empty { color: #9CA3AF; text-align: center; padding: 12px; }
  .bar-bg { height: 7px; background: #F3F4F6; border-radius: 99px; overflow: hidden; }
  .bar-fill { height: 100%; background: #DC2626; border-radius: 99px; }
  .footer { margin-top: 24px; font-size: 10px; color: #9CA3AF; text-align: center; border-top: 1px solid #E5E7EB; padding-top: 10px; }
  @media print {
    body { padding: 12px 16px; }
    .kpi, tr { break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">ANAMSEL FINANCE</div>
      <div class="subtitle">Laporan Ringkasan Keuangan Bulanan</div>
    </div>
    <div class="meta">
      <div><strong>Periode:</strong> ${escapeHtml(monthLabel)}</div>
      <div><strong>Pemilik:</strong> ${escapeHtml(data.displayName)}</div>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi">
      <div class="kpi-label">Pemasukan</div>
      <div class="kpi-value green">${escapeHtml(fmt(income))}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Pengeluaran</div>
      <div class="kpi-value red">${escapeHtml(fmt(expense))}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Arus Kas Bersih</div>
      <div class="kpi-value ${net >= 0 ? 'green' : 'red'}">${escapeHtml(fmt(net))}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Aset Bersih</div>
      <div class="kpi-value">${escapeHtml(fmt(data.netWorth))}</div>
    </div>
  </div>

  <h2>Pengeluaran per Kategori</h2>
  <table>
    <thead><tr><th>Kategori</th><th>Porsi</th><th class="num">%</th><th class="num">Total</th></tr></thead>
    <tbody>${catRows}</tbody>
  </table>

  <h2>Daftar Rekening &amp; Aset</h2>
  <table>
    <thead><tr><th>Nama</th><th>Institusi / Jenis</th><th class="num">Saldo</th></tr></thead>
    <tbody>${accRows}</tbody>
  </table>

  ${
    liabRows || debtRows
      ? `<h2>Kewajiban &amp; Piutang Aktif</h2>
         <table>
           <thead><tr><th>Nama</th><th>Jatuh Tempo</th><th class="num">Sisa</th></tr></thead>
           <tbody>${liabRows}${debtRows}</tbody>
         </table>`
      : ''
  }

  ${
    goalRows
      ? `<h2>Target Tabungan</h2>
         <table>
           <thead><tr><th>Target</th><th class="num">Progres</th><th class="num">Terkumpul</th></tr></thead>
           <tbody>${goalRows}</tbody>
         </table>`
      : ''
  }

  <h2>Riwayat Transaksi (${monthTx.length}${monthTx.length > 60 ? ', menampilkan 60 terbaru' : ''})</h2>
  <table>
    <thead><tr><th>Tanggal</th><th>Judul</th><th>Kategori</th><th class="num">Nominal</th></tr></thead>
    <tbody>${txRows}</tbody>
  </table>

  <div class="footer">
    Dibuat oleh ANAMSEL Finance · Total Aset ${escapeHtml(fmt(data.totalAset))} · Total Kewajiban ${escapeHtml(fmt(data.totalKewajiban))}
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  let printed = false;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // ignore print errors in sandboxed frames
    } finally {
      cleanup();
    }
  };

  iframe.onload = triggerPrint;

  // Fallback in case onload already fired synchronously after doc.close()
  window.setTimeout(triggerPrint, 350);

  return true;
}
