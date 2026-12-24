import React from 'react';
import { IOS27CreditCard, IOS27UserRound } from './IOS27Icon';

export type LenderCategory = 'pribadi' | 'paylater' | 'pinjaman';

export interface LenderPreset {
  key: string;
  label: string;
  institution: string;
  category: LenderCategory;
  bg: string;
  defaultColor: string;
  iconPng?: string;
  svgWhite?: string;
  keywords: string[];
}

export const LENDER_PRESETS: LenderPreset[] = [
  // Pribadi
  {
    key: 'pribadi',
    label: 'Pribadi',
    institution: 'Pribadi',
    category: 'pribadi',
    bg: '#5E5CE6',
    defaultColor: '#5E5CE6',
    keywords: ['pribadi', 'personal', 'teman', 'keluarga', 'saudara', 'orang'],
  },

  // Aplikasi PayLater & Cicilan
  {
    key: 'spaylater',
    label: 'SPayLater',
    institution: 'SPayLater',
    category: 'paylater',
    bg: '#EE4D2D',
    defaultColor: '#EE4D2D',
    iconPng: '/assets/lenders/shopee.png',
    keywords: ['spaylater', 'shopee paylater', 'spay later'],
  },
  {
    key: 'gopaylater',
    label: 'GoPay Later',
    institution: 'GoPay Later',
    category: 'paylater',
    bg: '#00AED6',
    defaultColor: '#00AED6',
    iconPng: '/assets/mbanking/gopay.png',
    keywords: ['gopay later', 'gopaylater', 'go-paylater', 'go pay later'],
  },
  {
    key: 'kredivo',
    label: 'Kredivo',
    institution: 'Kredivo',
    category: 'paylater',
    bg: '#FF8F00',
    defaultColor: '#FF8F00',
    iconPng: '/assets/lenders/kredivo.png',
    keywords: ['kredivo'],
  },
  {
    key: 'akulaku',
    label: 'Akulaku',
    institution: 'Akulaku',
    category: 'paylater',
    bg: '#E53935',
    defaultColor: '#E53935',
    iconPng: '/assets/lenders/akulaku.png',
    keywords: ['akulaku'],
  },
  {
    key: 'indodana',
    label: 'Indodana',
    institution: 'Indodana',
    category: 'paylater',
    bg: '#33CC00',
    defaultColor: '#30D158',
    iconPng: '/assets/lenders/indodana.png',
    keywords: ['indodana'],
  },
  {
    key: 'atome',
    label: 'Atome',
    institution: 'Atome',
    category: 'paylater',
    bg: '#D81B60',
    defaultColor: '#E11D48',
    iconPng: '/assets/lenders/atome.png',
    keywords: ['atome'],
  },
  {
    key: 'homecredit',
    label: 'Home Credit',
    institution: 'Home Credit',
    category: 'paylater',
    bg: '#E1192D',
    defaultColor: '#E1192D',
    iconPng: '/assets/lenders/homecredit.png',
    keywords: ['home credit', 'homecredit', 'hci'],
  },
  {
    key: 'danacicil',
    label: 'DANA Cicil',
    institution: 'DANA Cicil',
    category: 'paylater',
    bg: '#008CEB',
    defaultColor: '#0A84FF',
    iconPng: '/assets/mbanking/dana.png',
    keywords: ['dana cicil', 'danacicil', 'dana paylater'],
  },
  {
    key: 'ovopaylater',
    label: 'OVO PayLater',
    institution: 'OVO PayLater',
    category: 'paylater',
    bg: '#5726D7',
    defaultColor: '#5E5CE6',
    iconPng: '/assets/mbanking/ovo.png',
    keywords: ['ovo paylater', 'ovopaylater'],
  },
  {
    key: 'travelokapaylater',
    label: 'Traveloka PayLater',
    institution: 'Traveloka PayLater',
    category: 'paylater',
    bg: '#0194F3',
    defaultColor: '#0A84FF',
    iconPng: '/assets/lenders/traveloka.png',
    keywords: ['traveloka paylater', 'traveloka'],
  },
  {
    key: 'bliblipaylater',
    label: 'Blibli Tiket PayLater',
    institution: 'Blibli Tiket PayLater',
    category: 'paylater',
    bg: '#0095DA',
    defaultColor: '#0A84FF',
    iconPng: '/assets/lenders/blibli.png',
    keywords: ['blibli', 'tiket paylater'],
  },
  {
    key: 'allopaylater',
    label: 'Allo PayLater',
    institution: 'Allo PayLater',
    category: 'paylater',
    bg: '#E83C8A',
    defaultColor: '#E83C8A',
    iconPng: '/assets/mbanking/allo.png',
    keywords: ['allo paylater', 'allopaylater'],
  },
  {
    key: 'bcapaylater',
    label: 'Paylater BCA',
    institution: 'Paylater BCA',
    category: 'paylater',
    bg: '#0060AF',
    defaultColor: '#0A84FF',
    iconPng: '/assets/mbanking/bca.png',
    keywords: ['paylater bca', 'bca card', 'bca paylater'],
  },
  {
    key: 'livinpaylater',
    label: "Livin' Paylater",
    institution: "Livin' Paylater",
    category: 'paylater',
    bg: '#003A70',
    defaultColor: '#0057A8',
    iconPng: '/assets/mbanking/mandiri.png',
    keywords: ["livin' paylater", 'livin paylater', 'mandiri paylater'],
  },
  {
    key: 'briceria',
    label: 'BRI Ceria',
    institution: 'BRI Ceria',
    category: 'paylater',
    bg: '#00529C',
    defaultColor: '#0A66C2',
    iconPng: '/assets/mbanking/bri.png',
    keywords: ['bri ceria', 'ceria'],
  },

  // Aplikasi Pinjaman Online
  {
    key: 'adapundi',
    label: 'AdaPundi',
    institution: 'AdaPundi',
    category: 'pinjaman',
    bg: '#05D600',
    defaultColor: '#30D158',
    iconPng: '/assets/lenders/adapundi.png',
    keywords: ['adapundi', 'ada pundi'],
  },
  {
    key: 'spinjam',
    label: 'SPinjam',
    institution: 'SPinjam',
    category: 'pinjaman',
    bg: '#EE4D2D',
    defaultColor: '#EE4D2D',
    iconPng: '/assets/lenders/shopee.png',
    keywords: ['spinjam', 'shopee pinjam', 's pinjam'],
  },
  {
    key: 'gopaypinjam',
    label: 'GoPay Pinjam',
    institution: 'GoPay Pinjam',
    category: 'pinjaman',
    bg: '#00AED6',
    defaultColor: '#00AED6',
    iconPng: '/assets/mbanking/gopay.png',
    keywords: ['gopay pinjam', 'gopaypinjam'],
  },
  {
    key: 'kreditpintar',
    label: 'Kredit Pintar',
    institution: 'Kredit Pintar',
    category: 'pinjaman',
    bg: '#0066CC',
    defaultColor: '#0A84FF',
    iconPng: '/assets/lenders/kreditpintar.png',
    keywords: ['kredit pintar', 'kreditpintar'],
  },
  {
    key: 'easycash',
    label: 'Easycash',
    institution: 'Easycash',
    category: 'pinjaman',
    bg: '#1E88E5',
    defaultColor: '#0A84FF',
    iconPng: '/assets/lenders/easycash.png',
    keywords: ['easycash', 'easy cash'],
  },
  {
    key: 'adakami',
    label: 'AdaKami',
    institution: 'AdaKami',
    category: 'pinjaman',
    bg: '#00A859',
    defaultColor: '#30D158',
    iconPng: '/assets/lenders/adakami.png',
    keywords: ['adakami', 'ada kami'],
  },
  {
    key: 'julo',
    label: 'JULO',
    institution: 'JULO',
    category: 'pinjaman',
    bg: '#00AEEF',
    defaultColor: '#00AEEF',
    iconPng: '/assets/lenders/julo.png',
    keywords: ['julo'],
  },
  {
    key: 'rupiahcepat',
    label: 'Rupiah Cepat',
    institution: 'Rupiah Cepat',
    category: 'pinjaman',
    bg: '#E65100',
    defaultColor: '#FF9F0A',
    iconPng: '/assets/lenders/rupiahcepat.png',
    keywords: ['rupiah cepat', 'rupiahcepat'],
  },
  {
    key: 'uangme',
    label: 'UangMe',
    institution: 'UangMe',
    category: 'pinjaman',
    bg: '#673AB7',
    defaultColor: '#5E5CE6',
    iconPng: '/assets/lenders/uangme.png',
    keywords: ['uangme', 'uang me'],
  },
  {
    key: 'neopinjam',
    label: 'Neo Pinjam',
    institution: 'Neo Pinjam',
    category: 'pinjaman',
    bg: '#EAB308',
    defaultColor: '#EAB308',
    iconPng: '/assets/mbanking/bnc.png',
    keywords: ['neo pinjam', 'neopinjam', 'bnc pinjam'],
  },
];

export const LENDER_GROUPS: Array<{ category: LenderCategory; title: string }> = [
  { category: 'pribadi', title: 'Pribadi' },
  { category: 'paylater', title: 'PayLater & Cicilan' },
  { category: 'pinjaman', title: 'Aplikasi Pinjaman' },
];

export function matchLenderPreset(institution?: string): LenderPreset | null {
  const raw = (institution || '').toLowerCase().trim();
  if (!raw) return null;

  const exact = LENDER_PRESETS.find(
    (p) => p.institution.toLowerCase() === raw || p.label.toLowerCase() === raw,
  );
  if (exact) return exact;

  for (const preset of LENDER_PRESETS) {
    if (preset.keywords.some((kw) => raw.includes(kw))) {
      return preset;
    }
  }
  return null;
}

export function isLoanAppInstitution(institution?: string): boolean {
  const preset = matchLenderPreset(institution);
  if (!preset) return false;
  return preset.category === 'paylater' || preset.category === 'pinjaman';
}

export type LiabilityEntryType = 'pinjam' | 'cicilan';

const TENOR_PREFIX_RE = /^Tenor:\s*(\d{1,3})\s*bulan(?:\s*·\s*|\s*$)/i;
const CICILAN_PREFIX_RE = /^Cicilan:\s*(\d+(?:\.\d{1,2})?)\s*\/bln(?:\s*·\s*|\s*$)/i;
const TIPE_PREFIX_RE = /^Tipe:\s*(pinjam|cicilan)(?:\s*·\s*|\s*$)/i;
const BARANG_PREFIX_RE = /^Barang:\s*([^·]+?)(?:\s*·\s*|\s*$)/i;
const POKOK_PREFIX_RE = /^Pokok:\s*(\d+(?:\.\d{1,2})?)(?:\s*·\s*|\s*$)/i;

export function parseLiabilityMetaFromNote(note?: string): {
  tenor: number | null;
  monthlyInstallment: number | null;
  basePrincipal: number | null;
  liabilityType: LiabilityEntryType;
  productName: string;
  cleanNote: string;
} {
  let rest = (note || '').trim();
  let tenor: number | null = null;
  let monthlyInstallment: number | null = null;
  let basePrincipal: number | null = null;
  let liabilityType: LiabilityEntryType = 'pinjam';
  let productName = '';

  for (let i = 0; i < 8 && rest; i += 1) {
    const tipeMatch = rest.match(TIPE_PREFIX_RE);
    if (tipeMatch) {
      liabilityType = tipeMatch[1].toLowerCase() === 'cicilan' ? 'cicilan' : 'pinjam';
      rest = rest.slice(tipeMatch[0].length).trim();
      continue;
    }
    const barangMatch = rest.match(BARANG_PREFIX_RE);
    if (barangMatch) {
      productName = barangMatch[1].trim();
      rest = rest.slice(barangMatch[0].length).trim();
      continue;
    }
    const pokokMatch = rest.match(POKOK_PREFIX_RE);
    if (pokokMatch) {
      const parsed = Number(pokokMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) basePrincipal = parsed;
      rest = rest.slice(pokokMatch[0].length).trim();
      continue;
    }
    const tenorMatch = rest.match(TENOR_PREFIX_RE);
    if (tenorMatch) {
      const parsed = Number(tenorMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) tenor = parsed;
      rest = rest.slice(tenorMatch[0].length).trim();
      continue;
    }
    const cicilanMatch = rest.match(CICILAN_PREFIX_RE);
    if (cicilanMatch) {
      const parsed = Number(cicilanMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) monthlyInstallment = parsed;
      rest = rest.slice(cicilanMatch[0].length).trim();
      continue;
    }
    break;
  }

  return { tenor, monthlyInstallment, basePrincipal, liabilityType, productName, cleanNote: rest };
}

export function composeLiabilityNote(params: {
  cleanNote: string;
  tenorValue?: string;
  monthlyInstallmentValue?: string;
  basePrincipalValue?: string;
  liabilityType?: LiabilityEntryType;
  productName?: string;
  includeTenor?: boolean;
}): string {
  const parts: string[] = [];

  if (params.liabilityType === 'cicilan') {
    parts.push('Tipe: cicilan');
    const cleanProduct = (params.productName || '').replace(/·/g, ' ').trim().slice(0, 60);
    if (cleanProduct) {
      parts.push(`Barang: ${cleanProduct}`);
    }
  }

  if (params.basePrincipalValue) {
    const cleaned = params.basePrincipalValue.replace(/[^\d.]/g, '');
    const parsedPokok = Number(cleaned);
    if (Number.isFinite(parsedPokok) && parsedPokok > 0) {
      const rounded = Math.round(parsedPokok * 100) / 100;
      parts.push(`Pokok: ${rounded}`);
    }
  }

  if (params.includeTenor && params.tenorValue) {
    const digits = params.tenorValue.replace(/\D/g, '');
    const parsedTenor = Number(digits);
    if (Number.isFinite(parsedTenor) && parsedTenor > 0) {
      parts.push(`Tenor: ${Math.min(120, Math.round(parsedTenor))} bulan`);
    }
  }

  if (params.monthlyInstallmentValue) {
    const cleaned = params.monthlyInstallmentValue.replace(/[^\d.]/g, '');
    const parsedMonthly = Number(cleaned);
    if (Number.isFinite(parsedMonthly) && parsedMonthly > 0) {
      const rounded = Math.round(parsedMonthly * 100) / 100;
      parts.push(`Cicilan: ${rounded}/bln`);
    }
  }

  const trimmedNote = params.cleanNote.trim();
  const prefix = parts.join(' · ');
  if (!prefix) return trimmedNote.slice(0, 240);
  if (!trimmedNote) return prefix.slice(0, 240);
  const maxNoteLen = Math.max(0, 240 - prefix.length - 3);
  return maxNoteLen > 0 ? `${prefix} · ${trimmedNote.slice(0, maxNoteLen)}` : prefix.slice(0, 240);
}

export function parseTenorFromNote(note?: string): { tenor: number | null; cleanNote: string } {
  const { tenor, cleanNote } = parseLiabilityMetaFromNote(note);
  return { tenor, cleanNote };
}

export function composeNoteWithTenor(
  cleanNote: string,
  tenorValue: string,
  includeTenor: boolean,
): string {
  return composeLiabilityNote({ cleanNote, tenorValue, includeTenor });
}

export function LenderLogo({
  institution,
  size = 'menu',
  fallbackColor = '#FF453A',
}: {
  institution?: string;
  size?: 'menu' | 'list';
  fallbackColor?: string;
}) {
  const preset = matchLenderPreset(institution);
  const boxClass = size === 'menu' ? 'w-8 h-8' : 'w-11 h-11';
  const radiusStyle = { borderRadius: '22.5%' };

  if (preset?.iconPng) {
    return (
      <span
        className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 bg-white ${boxClass}`}
        style={{
          ...radiusStyle,
          boxShadow: size === 'menu' ? '0 1px 2px rgba(0,0,0,0.18)' : '0 2px 6px rgba(0,0,0,0.18)',
        }}
        title={preset.label}
      >
        <img
          src={preset.iconPng}
          alt={preset.label}
          className="w-full h-full object-cover select-none pointer-events-none"
          loading="lazy"
        />
      </span>
    );
  }

  if (preset?.svgWhite) {
    return (
      <span
        className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 ${boxClass}`}
        style={{
          ...radiusStyle,
          background: `linear-gradient(180deg, ${preset.bg} 0%, ${preset.bg}CC 100%)`,
          boxShadow: size === 'menu' ? '0 1px 2px rgba(0,0,0,0.18)' : '0 2px 6px rgba(0,0,0,0.18)',
        }}
        title={preset.label}
      >
        <img
          src={preset.svgWhite}
          alt={preset.label}
          className={`object-contain select-none pointer-events-none ${
            size === 'menu' ? 'max-w-[21px] max-h-[21px]' : 'max-w-[28px] max-h-[28px]'
          }`}
          loading="lazy"
        />
      </span>
    );
  }

  if (preset?.key === 'pribadi') {
    return (
      <span
        className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 text-white ${boxClass}`}
        style={{
          ...radiusStyle,
          background: 'linear-gradient(180deg, #7C7AEF 0%, #5E5CE6 100%)',
          boxShadow: size === 'menu' ? '0 1px 2px rgba(0,0,0,0.18)' : '0 2px 6px rgba(0,0,0,0.18)',
        }}
        title="Pribadi"
      >
        <IOS27UserRound className={size === 'menu' ? 'w-4 h-4' : 'w-5 h-5'} />
      </span>
    );
  }

  return (
    <span
      className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 text-white ${boxClass}`}
      style={{
        ...radiusStyle,
        background: `linear-gradient(180deg, ${fallbackColor} 0%, ${fallbackColor}DD 100%)`,
        boxShadow: size === 'menu' ? '0 1px 2px rgba(0,0,0,0.18)' : '0 2px 6px rgba(0,0,0,0.18)',
      }}
    >
      <IOS27CreditCard className={size === 'menu' ? 'w-4 h-4' : 'w-5 h-5'} />
    </span>
  );
}
