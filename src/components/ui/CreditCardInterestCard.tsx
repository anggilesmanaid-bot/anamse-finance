import React, { useEffect, useMemo, useState } from 'react';
import { IOS27Plus, IOS27Trash } from './IOS27Icon';
import { CurrencyInput } from './CurrencyInput';
import {
  computeCreditCardBilling,
  getCreditCardRule,
  parseCreditCardMetaFromNote,
  type CreditCardAdminMode,
} from '../../data/creditCardRules';
import { formatCurrency } from '../../lib/format';
import type { CurrencyCode, FinanceAccount } from '../../types/finance';

interface SimulatedMonthRow {
  id: string;
  label: string;
  principal: string;
  interestPct: string;
  adminMode: CreditCardAdminMode;
  adminValue: string;
}

function makeInitialRow(
  account: FinanceAccount,
  bankKey?: string | null,
): SimulatedMonthRow {
  const rule = getCreditCardRule(bankKey);
  const meta = parseCreditCardMetaFromNote(account.note);
  const adminMode: CreditCardAdminMode =
    meta.adminMode ?? (rule.adminMode === 'none' ? 'percent' : rule.adminMode);
  const adminValue =
    meta.adminValue !== null
      ? String(meta.adminValue)
      : adminMode === 'fixed'
        ? String(rule.defaultAdminFixed)
        : String(rule.defaultAdminPct);

  return {
    id: 'm1',
    label: 'Bulan 1',
    principal: String(Math.max(0, Math.round(account.balance))),
    interestPct: String(meta.interestPct ?? rule.monthlyInterestPct),
    adminMode,
    adminValue,
  };
}

export function CreditCardInterestCard({
  account,
  bankKey,
  currency,
  hideBalances,
}: {
  account: FinanceAccount;
  bankKey?: string | null;
  currency: CurrencyCode;
  hideBalances: boolean;
}) {
  const rule = useMemo(() => getCreditCardRule(bankKey), [bankKey]);
  const [paidFull, setPaidFull] = useState(false);
  const [rows, setRows] = useState<SimulatedMonthRow[]>(() => [
    makeInitialRow(account, bankKey),
  ]);

  useEffect(() => {
    setRows([makeInitialRow(account, bankKey)]);
    setPaidFull(false);
  }, [account.id, account.balance, account.note, bankKey]);

  const fmt = (val: number) =>
    formatCurrency(val, currency, { hidden: hideBalances, compact: false });

  const updateRow = (id: string, patch: Partial<SimulatedMonthRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addMonth = () => {
    setRows((prev) => {
      const last = prev[prev.length - 1];
      const nextIdx = prev.length + 1;
      return [
        ...prev,
        {
          id: `m${Date.now()}_${nextIdx}`,
          label: `Bulan ${nextIdx}`,
          principal: last?.principal || '0',
          interestPct: last?.interestPct || String(rule.monthlyInterestPct),
          adminMode:
            last?.adminMode ??
            (rule.adminMode === 'none' ? 'percent' : rule.adminMode),
          adminValue:
            last?.adminValue ??
            (rule.adminMode === 'fixed'
              ? String(rule.defaultAdminFixed)
              : String(rule.defaultAdminPct)),
        },
      ];
    });
  };

  const removeMonth = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, label: `Bulan ${idx + 1}` }));
    });
  };

  const computedRows = useMemo(
    () =>
      rows.map((row) => ({
        row,
        calc: computeCreditCardBilling({
          principal: Number(row.principal) || 0,
          interestPct: Number(row.interestPct) || 0,
          adminMode: row.adminMode,
          adminValue: Number(row.adminValue) || 0,
          paidFull,
          minPaymentPct: rule.minPaymentPct,
          lateFeePct: rule.lateFeePct,
          lateFeeCap: rule.lateFeeCap,
        }),
      })),
    [rows, paidFull, rule],
  );

  const totals = useMemo(
    () =>
      computedRows.reduce(
        (acc, { calc }) => ({
          principal: acc.principal + calc.principal,
          interest: acc.interest + calc.interestAmount,
          admin: acc.admin + calc.adminAmount,
          total: acc.total + calc.totalBill,
        }),
        { principal: 0, interest: 0, admin: 0, total: 0 },
      ),
    [computedRows],
  );

  const firstCalc = computedRows[0]?.calc;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93]">
            Hitungan Bunga &amp; Admin
          </h3>
        </div>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/[0.08] text-[#F5F5F7] shrink-0">
          {rule.issuerLabel}
        </span>
      </div>

      <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden">
        {/* Rule Summary + Payment Mode Toggle */}
        <div className="p-4 space-y-3 border-b border-white/[0.08]">
          <p className="text-xs text-[#A1A1A6] leading-relaxed">
            {rule.ruleSummary}
          </p>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/40">
            <button
              type="button"
              onClick={() => setPaidFull(false)}
              className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                !paidFull
                  ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                  : 'text-[#8E8E93] hover:text-[#F5F5F7]'
              }`}
            >
              Tidak Lunas (Kena Biaya)
            </button>
            <button
              type="button"
              onClick={() => setPaidFull(true)}
              className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                paidFull
                  ? 'bg-[#30D158]/20 text-[#30D158]'
                  : 'text-[#8E8E93] hover:text-[#F5F5F7]'
              }`}
            >
              Bayar Lunas (0%)
            </button>
          </div>
        </div>

        {/* Editable Monthly Breakdown Rows */}
        <div>
          {computedRows.map(({ row, calc }, idx) => {
            const isLast = idx === computedRows.length - 1;
            const inputId = `cc-sim-${row.id}`;
            return (
              <div
                key={row.id}
                className="relative p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F5F5F7]">
                    {row.label}
                  </span>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMonth(row.id)}
                      aria-label={`Hapus ${row.label}`}
                      className="w-7 h-7 rounded-lg bg-[#FF453A]/15 hover:bg-[#FF453A]/25 text-[#FF453A] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <IOS27Trash className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Principal + Interest % + Admin %/Rp */}
                <div className="grid grid-cols-1 sm:grid-cols-[1.25fr_0.7fr_1fr] gap-2.5">
                  <div className="min-w-0">
                    <label
                      htmlFor={`${inputId}-bill`}
                      className="block text-[11px] text-[#8E8E93] mb-1"
                    >
                      Tagihan Pokok
                    </label>
                    <CurrencyInput
                      id={`${inputId}-bill`}
                      min={0}
                      value={row.principal}
                      onValueChange={(v) => updateRow(row.id, { principal: v })}
                      placeholder="Rp. 0"
                      className="apple-input w-full h-[38px] rounded-xl px-3 text-xs sm:text-sm tabular-nums"
                    />
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor={`${inputId}-int`}
                      className="block text-[11px] text-[#8E8E93] mb-1"
                    >
                      Bunga (%/bln)
                    </label>
                    <input
                      id={`${inputId}-int`}
                      type="number"
                      min={0}
                      max={100}
                      step="0.01"
                      value={row.interestPct}
                      onChange={(e) =>
                        updateRow(row.id, { interestPct: e.target.value })
                      }
                      className="apple-input w-full h-[38px] rounded-xl px-3 text-xs sm:text-sm tabular-nums"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <label
                        htmlFor={`${inputId}-adm`}
                        className="text-[11px] text-[#8E8E93]"
                      >
                        Biaya Admin
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateRow(row.id, {
                            adminMode:
                              row.adminMode === 'percent' ? 'fixed' : 'percent',
                            adminValue: '0',
                          })
                        }
                        className="text-[10px] font-semibold text-[#0088FF] hover:opacity-80 cursor-pointer"
                      >
                        {row.adminMode === 'percent' ? 'Ubah ke Rp' : 'Ubah ke %'}
                      </button>
                    </div>
                    {row.adminMode === 'fixed' ? (
                      <CurrencyInput
                        id={`${inputId}-adm`}
                        min={0}
                        value={row.adminValue}
                        onValueChange={(v) => updateRow(row.id, { adminValue: v })}
                        placeholder="Rp. 0"
                        className="apple-input w-full h-[38px] rounded-xl px-3 text-xs sm:text-sm tabular-nums"
                      />
                    ) : (
                      <input
                        id={`${inputId}-adm`}
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        value={row.adminValue}
                        onChange={(e) =>
                          updateRow(row.id, { adminValue: e.target.value })
                        }
                        placeholder="0"
                        className="apple-input w-full h-[38px] rounded-xl px-3 text-xs sm:text-sm tabular-nums"
                      />
                    )}
                  </div>
                </div>

                {/* Live Calculated Breakdown */}
                <div className="rounded-xl bg-[#242426] px-3 py-2.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8E8E93]">
                      Bunga ({paidFull ? '0%' : `${calc.interestPct}%`})
                    </span>
                    <span className="tabular-nums font-medium text-[#F5F5F7]">
                      {fmt(calc.interestAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8E8E93]">
                      Admin (
                      {paidFull
                        ? '0% · kembali 100%'
                        : row.adminMode === 'fixed'
                          ? 'nominal tetap'
                          : `${calc.adminValue}%`}
                      )
                    </span>
                    <span className="tabular-nums font-medium text-[#F5F5F7]">
                      {fmt(calc.adminAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.06]">
                    <span className="font-semibold text-[#F5F5F7]">
                      Total {row.label}
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        paidFull ? 'text-[#30D158]' : 'text-[#FF453A]'
                      }`}
                    >
                      {fmt(calc.totalBill)}
                    </span>
                  </div>
                </div>

                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-4 right-4 border-b border-white/[0.08]"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Add Month Button */}
        <div className="px-4 py-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={addMonth}
            className="w-full py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-[#F5F5F7] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <IOS27Plus className="w-3.5 h-3.5" />
            <span>Tambah Bulan Simulasi (Bulan {rows.length + 1})</span>
          </button>
        </div>

        {/* Totals & BI Fee Summary */}
        <div className="px-4 py-3.5 bg-[#242426]/65 border-t border-white/[0.08] space-y-2 text-xs">
          {rows.length > 1 && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#8E8E93]">Total Pokok ({rows.length} bln)</span>
                <span className="tabular-nums font-medium text-[#F5F5F7]">
                  {fmt(totals.principal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#8E8E93]">Total Bunga</span>
                <span className="tabular-nums font-medium text-[#FF9500]">
                  {fmt(totals.interest)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#8E8E93]">Total Admin</span>
                <span className="tabular-nums font-medium text-[#FF9500]">
                  {fmt(totals.admin)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.08]">
                <span className="font-semibold text-[#F5F5F7]">
                  Akumulasi {rows.length} Bulan
                </span>
                <span
                  className={`text-sm font-semibold tabular-nums ${
                    paidFull ? 'text-[#30D158]' : 'text-[#FF453A]'
                  }`}
                >
                  {fmt(totals.total)}
                </span>
              </div>
            </>
          )}

          {firstCalc && (
            <div
              className={`grid grid-cols-2 gap-2 ${
                rows.length > 1 ? 'pt-2 border-t border-white/[0.06]' : ''
              }`}
            >
              <div>
                <p className="text-[11px] text-[#8E8E93]">
                  Min. Bayar ({rule.minPaymentPct}%)
                </p>
                <p className="text-xs font-semibold text-[#F5F5F7] tabular-nums mt-0.5">
                  {fmt(firstCalc.minPayment)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#8E8E93]">
                  Est. Denda Telat ({rule.lateFeePct}%)
                </p>
                <p className="text-xs font-semibold text-[#F5F5F7] tabular-nums mt-0.5">
                  {fmt(firstCalc.lateFee)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
