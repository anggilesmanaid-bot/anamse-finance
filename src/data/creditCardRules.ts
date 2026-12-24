export type CreditCardAdminMode = 'percent' | 'fixed' | 'none';

export interface CreditCardInterestRule {
  key: string;
  issuerLabel: string;
  monthlyInterestPct: number;
  adminMode: CreditCardAdminMode;
  defaultAdminPct: number;
  defaultAdminFixed: number;
  minPaymentPct: number;
  lateFeePct: number;
  lateFeeCap: number;
  waivedIfPaidFull: boolean;
  variablePerMonth?: boolean;
  ruleSummary: string;
}

const BI_STANDARD_RULE: CreditCardInterestRule = {
  key: 'default',
  issuerLabel: 'Standar BI',
  monthlyInterestPct: 1.75,
  adminMode: 'none',
  defaultAdminPct: 0,
  defaultAdminFixed: 0,
  minPaymentPct: 5,
  lateFeePct: 1,
  lateFeeCap: 100000,
  waivedIfPaidFull: true,
  ruleSummary:
    'Batas maksimum BI: bunga 1,75%/bulan (21%/tahun) jika tidak lunas, min. bayar 5%, denda telat maks. 1% atau Rp 100.000.',
};

export const CREDIT_CARD_RULES: Record<string, CreditCardInterestRule> = {
  honest: {
    key: 'honest',
    issuerLabel: 'Honest Card',
    monthlyInterestPct: 1.75,
    adminMode: 'percent',
    defaultAdminPct: 6.49,
    defaultAdminFixed: 0,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    variablePerMonth: true,
    ruleSummary:
      'Bunga 1,75%/bulan + biaya admin variabel per bulan (0%–9,99%, default 6,49%). Gratis bunga & admin kembali 100% jika dibayar lunas tepat waktu.',
  },
  skorcard: {
    key: 'skorcard',
    issuerLabel: 'Skorcard',
    monthlyInterestPct: 1.75,
    adminMode: 'percent',
    defaultAdminPct: 6.49,
    defaultAdminFixed: 0,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    variablePerMonth: true,
    ruleSummary:
      'Bunga 1,75%/bulan + biaya admin bulanan variabel (0%–6,49% dari tagihan pokok). Biaya admin 0% jika dibayar penuh tepat waktu.',
  },
  yup: {
    key: 'yup',
    issuerLabel: 'Yup',
    monthlyInterestPct: 1.75,
    adminMode: 'percent',
    defaultAdminPct: 3,
    defaultAdminFixed: 0,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    variablePerMonth: true,
    ruleSummary:
      'Bunga 0% jika lunas ≤ 40 hari. Jika cicilan/tidak lunas: bunga mulai 1,75%/bulan (hingga 2,5%) + biaya admin maks. 3% (dapat disesuaikan).',
  },
  nex: {
    key: 'nex',
    issuerLabel: 'Nex Card',
    monthlyInterestPct: 1.75,
    adminMode: 'fixed',
    defaultAdminPct: 0,
    defaultAdminFixed: 15000,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    variablePerMonth: false,
    ruleSummary:
      'Bunga 1,75%/bulan + biaya admin bulanan sesuai tier limit (mulai Rp 15.000). Cashback 100% biaya admin & bebas bunga jika lunas tepat waktu.',
  },
  paper: {
    key: 'paper',
    issuerLabel: 'Paper.id',
    monthlyInterestPct: 1.75,
    adminMode: 'percent',
    defaultAdminPct: 1.5,
    defaultAdminFixed: 0,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    variablePerMonth: true,
    ruleSummary:
      'Bunga 1,75%/bulan (mengikuti bank penerbit) + estimasi biaya layanan transaksi digital (default 1,5%, dapat disesuaikan).',
  },
  tokopedia: {
    key: 'tokopedia',
    issuerLabel: 'Tokopedia Card',
    monthlyInterestPct: 1.75,
    adminMode: 'none',
    defaultAdminPct: 0,
    defaultAdminFixed: 0,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    ruleSummary:
      'Co-brand BRI mengikuti aturan BI: bunga 1,75%/bulan jika tidak lunas, tanpa biaya admin bulanan, denda telat 1% maks. Rp 100.000.',
  },
  aeon: {
    key: 'aeon',
    issuerLabel: 'AEON Credit Card',
    monthlyInterestPct: 1.75,
    adminMode: 'none',
    defaultAdminPct: 0,
    defaultAdminFixed: 0,
    minPaymentPct: 5,
    lateFeePct: 1,
    lateFeeCap: 100000,
    waivedIfPaidFull: true,
    ruleSummary:
      'Mengikuti batas BI: bunga 1,75%/bulan jika tidak lunas, min. pembayaran 5%, denda telat 1% maks. Rp 100.000.',
  },
  bankmayapada: {
    ...BI_STANDARD_RULE,
    key: 'bankmayapada',
    issuerLabel: 'Bank Mayapada',
  },
  mnc: {
    ...BI_STANDARD_RULE,
    key: 'mnc',
    issuerLabel: 'MNC Bank',
  },
};

export function getCreditCardRule(bankKey?: string | null): CreditCardInterestRule {
  if (!bankKey) return BI_STANDARD_RULE;
  return CREDIT_CARD_RULES[bankKey] || BI_STANDARD_RULE;
}

export interface CreditCardBillingBreakdown {
  principal: number;
  interestPct: number;
  interestAmount: number;
  adminMode: CreditCardAdminMode;
  adminValue: number;
  adminAmount: number;
  totalBill: number;
  minPayment: number;
  lateFee: number;
  paidFull: boolean;
}

export function computeCreditCardBilling(params: {
  principal: number;
  interestPct: number;
  adminMode: CreditCardAdminMode;
  adminValue: number;
  paidFull?: boolean;
  minPaymentPct?: number;
  lateFeePct?: number;
  lateFeeCap?: number;
}): CreditCardBillingBreakdown {
  const principal = Math.max(0, Number(params.principal) || 0);
  const interestPct = Math.max(0, Number(params.interestPct) || 0);
  const adminValue = Math.max(0, Number(params.adminValue) || 0);
  const paidFull = Boolean(params.paidFull);
  const minPaymentPct = params.minPaymentPct ?? 5;
  const lateFeePct = params.lateFeePct ?? 1;
  const lateFeeCap = params.lateFeeCap ?? 100000;

  const interestAmount = paidFull ? 0 : Math.round(principal * (interestPct / 100));
  const adminAmount = paidFull
    ? 0
    : params.adminMode === 'percent'
      ? Math.round(principal * (adminValue / 100))
      : params.adminMode === 'fixed'
        ? Math.round(adminValue)
        : 0;

  const totalBill = principal + interestAmount + adminAmount;
  const minPayment =
    totalBill === 0
      ? 0
      : Math.min(totalBill, Math.max(50000, Math.round(totalBill * (minPaymentPct / 100))));
  const lateFee =
    principal === 0 ? 0 : Math.min(lateFeeCap, Math.round(principal * (lateFeePct / 100)));

  return {
    principal,
    interestPct,
    interestAmount,
    adminMode: params.adminMode,
    adminValue,
    adminAmount,
    totalBill,
    minPayment,
    lateFee,
    paidFull,
  };
}

const CC_INTEREST_RE = /Bunga:\s*(\d+(?:\.\d{1,2})?)%/i;
const CC_ADMIN_PCT_RE = /Admin:\s*(\d+(?:\.\d{1,2})?)%/i;
const CC_ADMIN_FIXED_RE = /Admin:\s*Rp\s*(\d+(?:\.\d{1,2})?)/i;
const CC_LIMIT_RE = /Limit:\s*(\d+(?:\.\d{1,2})?)/i;

export function parseCreditCardMetaFromNote(note?: string): {
  interestPct: number | null;
  adminMode: CreditCardAdminMode | null;
  adminValue: number | null;
  creditLimit: number | null;
  cleanNote: string;
} {
  let text = (note || '').trim();
  let interestPct: number | null = null;
  let adminMode: CreditCardAdminMode | null = null;
  let adminValue: number | null = null;
  let creditLimit: number | null = null;

  const segments = text
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  const kept: string[] = [];

  for (const seg of segments) {
    const lMatch = seg.match(/^Limit:\s*(\d+(?:\.\d{1,2})?)$/i);
    if (lMatch) {
      const parsed = Number(lMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) creditLimit = parsed;
      continue;
    }
    const iMatch = seg.match(/^Bunga:\s*(\d+(?:\.\d{1,2})?)%$/i);
    if (iMatch) {
      interestPct = Number(iMatch[1]);
      continue;
    }
    const apMatch = seg.match(/^Admin:\s*(\d+(?:\.\d{1,2})?)%$/i);
    if (apMatch) {
      adminMode = 'percent';
      adminValue = Number(apMatch[1]);
      continue;
    }
    const afMatch = seg.match(/^Admin:\s*Rp\s*(\d+(?:\.\d{1,2})?)$/i);
    if (afMatch) {
      adminMode = 'fixed';
      adminValue = Number(afMatch[1]);
      continue;
    }
    kept.push(seg);
  }

  // Fallback loose match if user edited note manually
  if (creditLimit === null) {
    const ml = text.match(CC_LIMIT_RE);
    if (ml) {
      const parsed = Number(ml[1]);
      if (Number.isFinite(parsed) && parsed > 0) creditLimit = parsed;
    }
  }
  if (interestPct === null) {
    const m = text.match(CC_INTEREST_RE);
    if (m) interestPct = Number(m[1]);
  }
  if (adminMode === null) {
    const mp = text.match(CC_ADMIN_PCT_RE);
    const mf = text.match(CC_ADMIN_FIXED_RE);
    if (mp) {
      adminMode = 'percent';
      adminValue = Number(mp[1]);
    } else if (mf) {
      adminMode = 'fixed';
      adminValue = Number(mf[1]);
    }
  }

  return {
    interestPct,
    adminMode,
    adminValue,
    creditLimit,
    cleanNote: kept.join(' · '),
  };
}

export function composeCreditCardRatesNote(params: {
  accountType: string;
  creditLimit?: number | null;
  interestPct?: number | null;
  adminMode?: CreditCardAdminMode;
  adminValue?: number | null;
  cleanNote: string;
}): string {
  const parts: string[] = [];
  const trimmedType = params.accountType.trim();
  if (trimmedType) {
    parts.push(`Jenis Rekening: ${trimmedType}`);
  }
  if (typeof params.creditLimit === 'number' && Number.isFinite(params.creditLimit) && params.creditLimit > 0) {
    parts.push(`Limit: ${Math.round(params.creditLimit)}`);
  }
  if (typeof params.interestPct === 'number' && Number.isFinite(params.interestPct) && params.interestPct > 0) {
    const rounded = Math.round(params.interestPct * 100) / 100;
    parts.push(`Bunga: ${rounded}%`);
  }
  if (
    params.adminMode === 'percent' &&
    typeof params.adminValue === 'number' &&
    Number.isFinite(params.adminValue) &&
    params.adminValue > 0
  ) {
    const rounded = Math.round(params.adminValue * 100) / 100;
    parts.push(`Admin: ${rounded}%`);
  } else if (
    params.adminMode === 'fixed' &&
    typeof params.adminValue === 'number' &&
    Number.isFinite(params.adminValue) &&
    params.adminValue > 0
  ) {
    parts.push(`Admin: Rp${Math.round(params.adminValue)}`);
  }
  const userNote = params.cleanNote.trim();
  if (userNote) {
    parts.push(userNote);
  }
  return parts.join(' · ').slice(0, 240);
}
