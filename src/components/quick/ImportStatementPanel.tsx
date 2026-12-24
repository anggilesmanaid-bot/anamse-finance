import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckSquare, FileSpreadsheet, Square, Upload } from 'lucide-react';
import { IOS27Download } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDateID } from '../../lib/format';
import {
  downloadStatementTemplateCSV,
  parseStatementFile,
  type ParsedStatementRow,
} from '../../lib/statementImport';
import type { TransactionType } from '../../types/finance';

export function ImportStatementPanel() {
  const {
    accounts,
    categories,
    transactions,
    profile,
    importTransactionsBatch,
    openQuickMenu,
    showToast,
  } = useFinance();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const selectableAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'rekening' || a.kind === 'tabungan'),
    [accounts]
  );

  const [selectedAccount, setSelectedAccount] = useState(selectableAccounts[0]?.name || '');
  const [updateBalance, setUpdateBalance] = useState(true);
  const [rows, setRows] = useState<ParsedStatementRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setParsing(true);
    setErrorMsg('');
    setRows([]);
    setFileName(file.name);
    try {
      const res = await parseStatementFile(file, {
        defaultAccountName: selectedAccount,
        categories,
        existingTransactions: transactions,
      });
      setRows(res.rows);
      const dupCount = res.rows.filter((r) => r.isDuplicate).length;
      showToast(
        dupCount > 0
          ? `${res.rows.length} mutasi terbaca (${dupCount} terdeteksi duplikat)`
          : `${res.rows.length} mutasi berhasil dibaca`,
        'info'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'File tidak dapat dibaca. Gunakan CSV atau Excel (.xlsx).'
      );
    } finally {
      setParsing(false);
    }
  };

  const toggleRow = (rowId: string) => {
    setRows((prev) =>
      prev.map((r) => (r.rowId === rowId ? { ...r, selected: !r.selected } : r))
    );
  };

  const updateRowCategory = (rowId: string, categoryName: string) => {
    setRows((prev) =>
      prev.map((r) => (r.rowId === rowId ? { ...r, categoryName } : r))
    );
  };

  const updateRowType = (rowId: string, type: TransactionType) => {
    setRows((prev) =>
      prev.map((r) => (r.rowId === rowId ? { ...r, type } : r))
    );
  };

  const allSelected = rows.length > 0 && rows.every((r) => r.selected);
  const toggleAll = () => {
    const next = !allSelected;
    setRows((prev) => prev.map((r) => ({ ...r, selected: next })));
  };

  const stats = useMemo(() => {
    const picked = rows.filter((r) => r.selected);
    const totalIn = picked.filter((r) => r.type === 'pemasukan').reduce((s, r) => s + r.amount, 0);
    const totalOut = picked.filter((r) => r.type === 'pengeluaran').reduce((s, r) => s + r.amount, 0);
    return { count: picked.length, totalIn, totalOut };
  }, [rows]);

  const handleImport = async () => {
    const picked = rows.filter((r) => r.selected);
    if (picked.length === 0) return;
    setImporting(true);
    try {
      const ok = await importTransactionsBatch(
        picked.map((r) => ({
          type: r.type,
          title: r.title,
          amount: r.amount,
          categoryName: r.categoryName,
          accountName: selectedAccount || r.accountName,
          memberName: profile.displayName,
          date: r.date,
          note: r.note,
        })),
        {
          updateAccountBalance: updateBalance,
          targetAccountName: selectedAccount || undefined,
        }
      );
      if (ok) {
        setRows([]);
        setFileName('');
        openQuickMenu(null);
      }
    } finally {
      setImporting(false);
    }
  };

  const categoryNames = useMemo(() => {
    const names = new Set(categories.map((c) => c.name));
    names.add('Lainnya');
    return Array.from(names);
  }, [categories]);

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.tsv,.txt,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        onChange={(e) => void handleFileChange(e)}
        className="sr-only"
      />

      {/* Upload Dropzone */}
      <div className="rounded-2xl border border-dashed border-white/[0.18] bg-[#242426]/80 p-5 text-center space-y-3">
        <span className="w-11 h-11 rounded-2xl bg-[#34C759]/18 text-[#34C759] flex items-center justify-center mx-auto">
          <FileSpreadsheet className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#F5F5F7]">
            {fileName || 'Unggah File Mutasi Bank'}
          </p>
          <p className="text-[11.5px] text-[#8E8E93] mt-0.5">
            Mendukung format <strong>CSV, TSV, Excel (.xlsx / .xls)</strong> dari BCA, Mandiri, BRI, BNI, Jago, SeaBank, atau template Anamsel.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
          <button
            type="button"
            disabled={parsing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{parsing ? 'Membaca File...' : rows.length > 0 ? 'Ganti File' : 'Pilih File'}</span>
          </button>
          <button
            type="button"
            onClick={downloadStatementTemplateCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] text-xs font-medium cursor-pointer"
          >
            <IOS27Download className="w-3.5 h-3.5" />
            <span>Template CSV</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-[#FF453A]/14 border border-[#FF453A]/28 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#FF6961]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Target Account & Options */}
      <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <div>
            <label htmlFor="imp-acc" className="block text-[11px] text-[#8E8E93] mb-1">
              Simpan ke Rekening
            </label>
            <select
              id="imp-acc"
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="apple-input w-full rounded-xl px-3 py-2 text-xs sm:text-sm"
            >
              <option value="" className="bg-[#1C1C1E]">Sesuai file / Tidak ditentukan</option>
              {selectableAccounts.map((a) => (
                <option key={a.id} value={a.name} className="bg-[#1C1C1E]">
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2.5 pt-2 sm:pt-4 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={updateBalance}
              onChange={(e) => setUpdateBalance(e.target.checked)}
              className="w-4 h-4 rounded accent-[#DD1922] cursor-pointer"
            />
            <span className="text-xs text-[#F5F5F7]">
              Sesuaikan saldo rekening otomatis
            </span>
          </label>
        </div>
      </div>

      {/* Preview Table */}
      {rows.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={toggleAll}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F5F7] cursor-pointer"
            >
              {allSelected ? (
                <CheckSquare className="w-4 h-4 accent-text" />
              ) : (
                <Square className="w-4 h-4 text-[#8E8E93]" />
              )}
              <span>Pilih Semua ({stats.count}/{rows.length})</span>
            </button>
            <div className="flex items-center gap-2 text-[11px] tabular-nums">
              <span className="text-[#30D158]">+{fmt(stats.totalIn)}</span>
              <span className="text-[#FF453A]">−{fmt(stats.totalOut)}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#242426] border border-white/[0.06] divide-y divide-white/[0.06] max-h-[270px] overflow-y-auto">
            {rows.map((r) => (
              <div
                key={r.rowId}
                className={`p-3 space-y-2 transition-opacity ${r.selected ? 'opacity-100' : 'opacity-55'}`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleRow(r.rowId)}
                    aria-label={`Pilih ${r.title}`}
                    className="mt-0.5 shrink-0 cursor-pointer"
                  >
                    {r.selected ? (
                      <CheckSquare className="w-4 h-4 accent-text" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8E8E93]" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-[#F5F5F7] leading-snug truncate">
                        {r.title}
                      </p>
                      <span
                        className={`text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                          r.type === 'pemasukan' ? 'text-[#30D158]' : 'text-[#F5F5F7]'
                        }`}
                      >
                        {r.type === 'pemasukan' ? '+' : '−'}
                        {fmt(r.amount)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mt-1">
                      <span className="text-[10.5px] text-[#8E8E93]">{formatDateID(r.date)}</span>
                      {r.isDuplicate && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#FF9F0A]/18 text-[#FF9F0A]">
                          Mungkin duplikat
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-6">
                  <button
                    type="button"
                    onClick={() =>
                      updateRowType(r.rowId, r.type === 'pemasukan' ? 'pengeluaran' : 'pemasukan')
                    }
                    className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold capitalize cursor-pointer shrink-0 ${
                      r.type === 'pemasukan'
                        ? 'bg-[#30D158]/16 text-[#30D158]'
                        : 'bg-[#FF453A]/16 text-[#FF453A]'
                    }`}
                  >
                    {r.type}
                  </button>
                  <select
                    aria-label={`Kategori untuk ${r.title}`}
                    value={r.categoryName}
                    onChange={(e) => updateRowCategory(r.rowId, e.target.value)}
                    className="apple-input flex-1 rounded-lg px-2 py-1 text-[11px]"
                  >
                    {categoryNames.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#1C1C1E]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={importing || stats.count === 0}
            onClick={() => void handleImport()}
            className="w-full py-3 rounded-xl accent-bg text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50 hover:brightness-110 transition-all"
          >
            {importing
              ? 'Mengimpor Transaksi...'
              : `Impor ${stats.count} Transaksi ke Riwayat`}
          </button>
        </div>
      )}
    </div>
  );
}
