import React from 'react';
import {
  IOS27Banknote,
  IOS27Building,
  IOS27CreditCard,
  IOS27Landmark,
  IOS27PiggyBank,
} from './IOS27Icon';
import type { AccountKind } from '../../types/finance';

export interface BankPreset {
  key: string;
  label: string;
  institution: string;
  shortMark: string;
  logoSrc?: string;
  iconSrc?: string;
  bg: string;
  text: string;
  accent?: string;
  keywords: string[];
  defaultColor: string;
}

export const BANK_PRESETS: BankPreset[] = [
  {
    key: 'tunai',
    label: 'Tunai',
    institution: 'Tunai',
    shortMark: 'Tunai',
    bg: '#30D158',
    text: '#FFFFFF',
    keywords: ['tunai', 'cash', 'dompet tunai', 'uang tunai'],
    defaultColor: '#30D158',
  },
  {
    key: 'bca',
    label: 'BCA',
    institution: 'Bank BCA',
    shortMark: 'BCA',
    logoSrc: '/assets/banks/bca.png',
    iconSrc: '/assets/banks/icons/bca.png',
    bg: '#005FAA',
    text: '#FFFFFF',
    accent: '#4DA3FF',
    keywords: ['bca', 'tahapan', 'mybca'],
    defaultColor: '#0A84FF',
  },
  {
    key: 'bri',
    label: 'BRI',
    institution: 'Bank BRI',
    shortMark: 'BRI',
    logoSrc: '/assets/banks/bri.png',
    iconSrc: '/assets/banks/icons/bri.png',
    bg: '#00529C',
    text: '#FFFFFF',
    accent: '#F37021',
    keywords: ['bri', 'brimo', 'britama'],
    defaultColor: '#0A66C2',
  },
  {
    key: 'mandiri',
    label: 'Mandiri',
    institution: 'Bank Mandiri',
    shortMark: 'mandiri',
    logoSrc: '/assets/banks/mandiri.png',
    iconSrc: '/assets/banks/icons/mandiri.png',
    bg: '#003D79',
    text: '#FFFFFF',
    accent: '#FFB81C',
    keywords: ['mandiri', 'livin'],
    defaultColor: '#0057A8',
  },
  {
    key: 'bni',
    label: 'BNI',
    institution: 'Bank BNI',
    shortMark: 'BNI',
    logoSrc: '/assets/banks/bni.png',
    iconSrc: '/assets/banks/icons/bni.png',
    bg: '#005E6A',
    text: '#FFFFFF',
    accent: '#F15A24',
    keywords: ['bni', 'wondr'],
    defaultColor: '#0A7E8C',
  },
  {
    key: 'bnc',
    label: 'BNC (Neo)',
    institution: 'Bank Neo Commerce',
    shortMark: 'BNC',
    logoSrc: '/assets/banks/bnc.png',
    iconSrc: '/assets/banks/icons/bnc.png',
    bg: '#F5B800',
    text: '#111111',
    accent: '#111111',
    keywords: ['bnc', 'bank neo', 'neo commerce', 'neobank'],
    defaultColor: '#EAB308',
  },
  {
    key: 'cimb',
    label: 'CIMB Niaga',
    institution: 'CIMB Niaga',
    shortMark: 'CIMB',
    logoSrc: '/assets/banks/cimb.png',
    iconSrc: '/assets/banks/icons/cimb.png',
    bg: '#A6192E',
    text: '#FFFFFF',
    accent: '#FFFFFF',
    keywords: ['cimb', 'niaga', 'octo'],
    defaultColor: '#C8102E',
  },
  {
    key: 'bsi',
    label: 'BSI',
    institution: 'Bank BSI',
    shortMark: 'BSI',
    logoSrc: '/assets/banks/bsi.png',
    iconSrc: '/assets/banks/icons/bsi.png',
    bg: '#00A39D',
    text: '#FFFFFF',
    accent: '#F7941D',
    keywords: ['bsi', 'byond', 'syariah indonesia'],
    defaultColor: '#00A39D',
  },
  {
    key: 'permata',
    label: 'PermataBank',
    institution: 'PermataBank',
    shortMark: 'Permata',
    logoSrc: '/assets/banks/permata.png',
    iconSrc: '/assets/banks/icons/permata.png',
    bg: '#009B4D',
    text: '#FFFFFF',
    keywords: ['permata'],
    defaultColor: '#30D158',
  },
  {
    key: 'jago',
    label: 'Jago',
    institution: 'Bank Jago',
    shortMark: 'Jago',
    logoSrc: '/assets/banks/jago.png',
    iconSrc: '/assets/banks/icons/jago.png',
    bg: '#FFB800',
    text: '#1C1427',
    accent: '#7D3C98',
    keywords: ['jago', 'kantong'],
    defaultColor: '#FF9F0A',
  },
  {
    key: 'gopay',
    label: 'GoPay',
    institution: 'GoPay',
    shortMark: 'GoPay',
    logoSrc: '/assets/banks/gopay.png',
    iconSrc: '/assets/banks/icons/gopay.png',
    bg: '#00AED6',
    text: '#FFFFFF',
    keywords: ['gopay', 'go-pay'],
    defaultColor: '#00AED6',
  },
  {
    key: 'dana',
    label: 'DANA',
    institution: 'DANA',
    shortMark: 'DANA',
    logoSrc: '/assets/banks/dana.png',
    iconSrc: '/assets/banks/icons/dana.png',
    bg: '#118EEA',
    text: '#FFFFFF',
    keywords: ['dana'],
    defaultColor: '#0A84FF',
  },
  {
    key: 'ovo',
    label: 'OVO',
    institution: 'OVO',
    shortMark: 'OVO',
    logoSrc: '/assets/banks/ovo.png',
    iconSrc: '/assets/banks/icons/ovo.png',
    bg: '#4C3494',
    text: '#FFFFFF',
    keywords: ['ovo'],
    defaultColor: '#5E5CE6',
  },
  {
    key: 'linkaja',
    label: 'LinkAja',
    institution: 'LinkAja',
    shortMark: 'LinkAja',
    logoSrc: '/assets/banks/linkaja.png',
    iconSrc: '/assets/banks/icons/linkaja.png',
    bg: '#E52421',
    text: '#FFFFFF',
    keywords: ['linkaja', 'link aja'],
    defaultColor: '#E52421',
  },
  {
    key: 'shopeepay',
    label: 'ShopeePay',
    institution: 'ShopeePay',
    shortMark: 'SPay',
    logoSrc: '/assets/banks/shopeepay.png',
    iconSrc: '/assets/banks/icons/shopeepay.png',
    bg: '#EE4D2D',
    text: '#FFFFFF',
    keywords: ['shopeepay', 'spay', 'shopee pay'],
    defaultColor: '#FF453A',
  },
  {
    key: 'seabank',
    label: 'SeaBank',
    institution: 'SeaBank',
    shortMark: 'Sea',
    bg: '#FF5722',
    text: '#FFFFFF',
    accent: '#FFD166',
    keywords: ['seabank', 'sea bank'],
    defaultColor: '#FF5722',
  },
  {
    key: 'blu',
    label: 'blu',
    institution: 'blu by BCA Digital',
    shortMark: 'blu',
    bg: '#00A0A8',
    text: '#FFFFFF',
    keywords: ['blu', 'bca digital'],
    defaultColor: '#00A0A8',
  },
  {
    key: 'jenius',
    label: 'Jenius',
    institution: 'Jenius / BTPN',
    shortMark: 'Jenius',
    bg: '#00AEEF',
    text: '#FFFFFF',
    keywords: ['jenius', 'btpn', 'smbc'],
    defaultColor: '#00AEEF',
  },
  {
    key: 'btn',
    label: 'BTN',
    institution: 'Bank BTN',
    shortMark: 'BTN',
    bg: '#0060AF',
    text: '#FFFFFF',
    accent: '#E31E24',
    keywords: ['btn'],
    defaultColor: '#0060AF',
  },
  {
    key: 'ocbc',
    label: 'OCBC',
    institution: 'OCBC',
    shortMark: 'OCBC',
    bg: '#ED1C24',
    text: '#FFFFFF',
    keywords: ['ocbc', 'nyala'],
    defaultColor: '#E11D48',
  },
  {
    key: 'danamon',
    label: 'Danamon',
    institution: 'Bank Danamon',
    shortMark: 'BDN',
    bg: '#F58220',
    text: '#FFFFFF',
    keywords: ['danamon'],
    defaultColor: '#F58220',
  },
  {
    key: 'bibit',
    label: 'Bibit',
    institution: 'Bibit RDPU',
    shortMark: 'Bibit',
    bg: '#00AB6B',
    text: '#FFFFFF',
    keywords: ['bibit', 'reksa', 'rdpu'],
    defaultColor: '#30D158',
  },
  {
    key: 'antam',
    label: 'Antam / Emas',
    institution: 'Logam Mulia',
    shortMark: 'Au',
    bg: '#D4A017',
    text: '#1C1400',
    accent: '#FFF3B0',
    keywords: ['antam', 'logam mulia', 'emas', 'gold'],
    defaultColor: '#FF9F0A',
  },
];

export const BANK_DROPDOWN_PRESETS: BankPreset[] = BANK_PRESETS.filter(
  (p) => p.key !== 'antam'
);

function matchesKeyword(haystack: string, kw: string): boolean {
  if (kw.length <= 3 && /^[a-z0-9]+$/.test(kw)) {
    const re = new RegExp(`\\b${kw}\\b`, 'i');
    return re.test(haystack);
  }
  return haystack.includes(kw);
}

export function matchBankPreset(institution?: string, name?: string): BankPreset | null {
  const nameText = (name || '').toLowerCase().trim();
  const instText = (institution || '').toLowerCase().trim();
  const combined = `${nameText} ${instText}`.trim();
  if (!combined) return null;

  // Prefer explicit match against account name first, then institution
  for (const preset of BANK_PRESETS) {
    if (nameText && preset.keywords.some((kw) => matchesKeyword(nameText, kw))) {
      return preset;
    }
  }
  for (const preset of BANK_PRESETS) {
    if (instText && preset.keywords.some((kw) => matchesKeyword(instText, kw))) {
      return preset;
    }
  }
  return null;
}

const BANK_CARD_GRADIENTS: Record<string, string> = {
  tunai: 'linear-gradient(135deg, #24A148 0%, #15692E 48%, #0C1810 100%)',
  bca: 'linear-gradient(135deg, #005FAA 0%, #003F75 48%, #0B1422 100%)',
  bri: 'linear-gradient(135deg, #00529C 0%, #00366B 48%, #101624 100%)',
  mandiri: 'linear-gradient(135deg, #003D79 0%, #0A2E5C 48%, #2E240B 100%)',
  bni: 'linear-gradient(135deg, #005E6A 0%, #00424B 48%, #2B170F 100%)',
  bnc: 'linear-gradient(135deg, #C98E00 0%, #6E4D04 48%, #151411 100%)',
  cimb: 'linear-gradient(135deg, #A6192E 0%, #6B0E1D 48%, #170B0E 100%)',
  bsi: 'linear-gradient(135deg, #009992 0%, #005E5A 48%, #0D1919 100%)',
  permata: 'linear-gradient(135deg, #009148 0%, #00592C 48%, #0B1710 100%)',
  jago: 'linear-gradient(135deg, #D98600 0%, #6D28D9 52%, #190E2B 100%)',
  gopay: 'linear-gradient(135deg, #009EC4 0%, #006782 48%, #0B161C 100%)',
  dana: 'linear-gradient(135deg, #118EEA 0%, #095999 48%, #0B1522 100%)',
  ovo: 'linear-gradient(135deg, #563AA8 0%, #372270 48%, #140E24 100%)',
  linkaja: 'linear-gradient(135deg, #DC221F 0%, #8C1311 48%, #1A0B0B 100%)',
  shopeepay: 'linear-gradient(135deg, #EE4D2D 0%, #9E2C15 48%, #1C0E0B 100%)',
  seabank: 'linear-gradient(135deg, #E84E1B 0%, #962E0D 48%, #1B0E0A 100%)',
  blu: 'linear-gradient(135deg, #0098A0 0%, #005F66 48%, #0B1719 100%)',
  jenius: 'linear-gradient(135deg, #009BD6 0%, #005E87 48%, #0B151E 100%)',
  btn: 'linear-gradient(135deg, #0060AF 0%, #003D73 48%, #0C1320 100%)',
  ocbc: 'linear-gradient(135deg, #D91B22 0%, #850E13 48%, #190B0C 100%)',
  danamon: 'linear-gradient(135deg, #DF7216 0%, #8C4408 48%, #1A1109 100%)',
  bibit: 'linear-gradient(135deg, #009E62 0%, #00613B 48%, #0B1712 100%)',
};

export function getBankCardBackground(
  institution?: string,
  name?: string,
  fallbackColor = '#0A84FF'
): string {
  const preset = matchBankPreset(institution, name);
  if (preset && BANK_CARD_GRADIENTS[preset.key]) {
    return BANK_CARD_GRADIENTS[preset.key];
  }
  return `linear-gradient(135deg, ${fallbackColor} 0%, ${fallbackColor}B8 42%, #141418 100%)`;
}

const FALLBACK_ICON: Record<AccountKind, React.ComponentType<{ className?: string }>> = {
  rekening: IOS27Landmark,
  tabungan: IOS27PiggyBank,
  aset_fisik: IOS27Building,
  kewajiban: IOS27CreditCard,
};

const FALLBACK_COLOR: Record<AccountKind, [string, string]> = {
  rekening: ['#5AC8FA', '#0088FF'],
  tabungan: ['#4CD964', '#198C3C'],
  aset_fisik: ['#FFD426', '#D48C00'],
  kewajiban: ['#FF5A52', '#C91D14'],
};

export function BankLogo({
  institution,
  name,
  kind,
  variant = 'card',
}: {
  institution?: string;
  name?: string;
  kind: AccountKind;
  variant?: 'card' | 'list' | 'menu';
}) {
  const preset = matchBankPreset(institution, name);

  if (preset?.key === 'tunai') {
    const isCard = variant === 'card';
    const isMenu = variant === 'menu';
    const isList = variant === 'list';
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${
          isMenu ? 'w-11 h-6' : isCard ? 'h-9 px-1' : 'w-11 h-11'
        }`}
        aria-label="Tunai"
        title="Tunai"
      >
        <IOS27Banknote
          className={`text-[#34C759] ${isCard ? '!text-white' : isList ? '' : 'dark:text-[#34C759]'} ${
            isMenu ? 'w-5 h-5' : isCard ? 'w-7 h-7' : 'w-6 h-6'
          }`}
        />
      </span>
    );
  }

  if (preset?.logoSrc) {
    const isCard = variant === 'card';
    const isMenu = variant === 'menu';
    const isList = variant === 'list';
    
    const useIconOnly = isMenu && preset.key !== 'mandiri';
    const src = useIconOnly && preset.iconSrc ? preset.iconSrc : (isList && preset.iconSrc ? preset.iconSrc : preset.logoSrc);

    if (isCard) {
      return (
        <span
          className="inline-flex items-center justify-center shrink-0 h-9 max-w-[132px]"
          title={preset.label}
        >
          <img
            src={src}
            alt={preset.label}
            className="w-auto object-contain select-none pointer-events-none brightness-0 invert h-7 sm:h-8 max-w-[126px]"
            loading="lazy"
          />
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 bg-white ${
          isMenu ? 'w-9 h-9' : 'w-11 h-11'
        }`}
        style={{
          borderRadius: '26.5%',
          boxShadow: isMenu ? '0 4px 12px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.9)' : '0 8px 18px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.85)',
        }}
        title={preset.label}
      >
        <img
          src={src}
          alt={preset.label}
          className={`object-contain select-none pointer-events-none ${
            isMenu
              ? useIconOnly
                ? 'max-h-[24px] max-w-[24px]'
                : 'max-h-[16px] max-w-[34px]'
              : 'max-h-[25px] max-w-[30px]'
          }`}
          loading="lazy"
        />
      </span>
    );
  }

  if (preset) {
    const isCard = variant === 'card';
    const isMenu = variant === 'menu';
    const isList = variant === 'list';
    if (isCard) {
      return (
        <span
          className="inline-flex items-center justify-center font-extrabold select-none shrink-0 leading-none h-9 px-0.5 text-[17px] tracking-tight"
          aria-label={preset.label}
          title={preset.label}
        >
          <span className="!text-white" style={{ color: preset.bg }}>
            {preset.shortMark}
          </span>
        </span>
      );
    }
    const textSize = isMenu ? 'text-[10px] tracking-tight' : 'text-[12px] tracking-tight';

    return (
      <span
        className={`inline-flex items-center justify-center font-bold select-none shrink-0 leading-none ${
          isMenu ? 'w-11 h-6' : 'w-11 h-11'
        } ${textSize}`}
        style={{
          borderRadius: '26%',
          background: `linear-gradient(145deg, ${preset.bg} 0%, ${preset.bg}DD 100%)`,
          boxShadow: `0 6px 16px ${preset.bg}40, inset 0 1px 0 rgba(255,255,255,0.35)`,
          color: preset.text,
        }}
        aria-label={preset.label}
        title={preset.label}
      >
        {preset.shortMark}
      </span>
    );
  }

  const Icon = FALLBACK_ICON[kind];
  const [fbFrom, fbTo] = FALLBACK_COLOR[kind];
  if (variant === 'menu') {
    return (
      <span
        className="w-11 h-6 flex items-center justify-center shrink-0"
        style={{ color: fbTo }}
      >
        <Icon className="w-4 h-4" />
      </span>
    );
  }
  if (variant === 'card') {
    return (
      <span className="h-9 flex items-center justify-center text-white shrink-0">
        <Icon className="w-6 h-6" />
      </span>
    );
  }

  return (
    <span
      className="relative overflow-hidden w-11 h-11 flex items-center justify-center text-white shrink-0"
      style={{
        borderRadius: '26.5%',
        background: `linear-gradient(155deg, ${fbFrom} 0%, ${fbTo} 100%)`,
        border: '1px solid rgba(255, 255, 255, 0.34)',
        boxShadow: `0 6px 14px ${fbTo}4D, inset 0 1px 1px rgba(255,255,255,0.62)`,
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(150deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.08) 42%, transparent 60%)',
        }}
      />
      <Icon className="relative z-10 w-5 h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />
    </span>
  );
}
