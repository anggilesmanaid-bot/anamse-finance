import React from 'react';
import { getAccountTypeCardBackground } from '../../data/bankAccountTypes';
import { getBankCardBackground } from './BankLogo';

export interface ResolvedCardDesign {
  background: string;
  motif:
    | 'bni_muda'
    | 'bni_wave'
    | 'bni_anak'
    | 'bca_arc'
    | 'bca_gold'
    | 'mandiri_ribbon'
    | 'mandiri_nusantara'
    | 'bri_orbit'
    | 'bri_muda'
    | 'bri_x'
    | 'bsi_lattice'
    | 'cimb_blade'
    | 'permata_urban'
    | 'ocbc_tri'
    | 'jago_blob'
    | 'jenius_mcard'
    | 'blu_bubble'
    | 'seabank_wave'
    | 'superbank_arc'
    | 'line_frost'
    | 'btn_stripe'
    | 'bnc_energy'
    | 'metallic'
    | 'ewallet_ring'
    | 'default';
  accent: string;
  accentAlt: string;
  accentThird?: string;
  showContactless?: boolean;
}

function inferProductKeyword(
  bankKey: string | undefined,
  accountType: string,
  name: string,
  note: string,
): string {
  const explicit = accountType.toLowerCase().trim();
  if (explicit) return explicit;
  const text = `${name} ${note}`.toLowerCase();
  const keywords = [
    'taplus muda',
    'taplus bisnis',
    'taplus anak',
    'taplus pegawai',
    'taplus',
    'tahapan xpresi',
    'xpresi',
    'tahapan gold',
    'tahapan berjangka',
    'tahapan bca',
    'britama muda',
    'britama bisnis',
    'britama x',
    'britama',
    'simpedes',
    'bri junio',
    'tabungan now',
    'tabungan bisnis',
    'tabungan rupiah',
    'tabungan rencana',
    'easy wadiah',
    'easy mudharabah',
    'tabungan haji',
    'octo savers',
    'tabungan xtra',
    'permata me',
    'kantong bayar',
    'kantong nabung',
    'kantong terkunci',
    'kantong bersama',
    'kantong utama',
    'flexi saver',
    'dream saver',
    'maxi saver',
    'saldo aktif',
    'bluaccount',
    'blusaving',
    'blugether',
    'bludeposit',
    'gold',
    'platinum',
    'prioritas',
    'premier',
    'bisnis',
    'syariah',
    'deposito',
    'valas',
    'dollar',
  ];
  for (const kw of keywords) {
    if (text.includes(kw)) return kw;
  }
  return '';
}

export function resolveBankCardDesign({
  bankKey,
  institution,
  name,
  accountType,
  rawNote,
  fallbackColor,
}: {
  bankKey?: string;
  institution?: string;
  name?: string;
  accountType?: string;
  rawNote?: string;
  fallbackColor?: string;
}): ResolvedCardDesign {
  const inferredType = inferProductKeyword(bankKey, accountType || '', name || '', rawNote || '');
  const background =
    getAccountTypeCardBackground(bankKey, inferredType) ||
    getBankCardBackground(institution, name, fallbackColor);

  // Tier-specific metallic designs
  if (
    inferredType.includes('gold') ||
    inferredType.includes('platinum') ||
    inferredType.includes('prioritas') ||
    inferredType.includes('premier') ||
    inferredType.includes('bisnis') ||
    inferredType.includes('diamond') ||
    inferredType.includes('deposito')
  ) {
    if (bankKey === 'mandiri' && inferredType.includes('gold')) {
      return {
        background,
        motif: 'mandiri_nusantara',
        accent: '#FDE68A',
        accentAlt: '#B45309',
        showContactless: true,
      };
    }
    if (bankKey === 'bca' && inferredType.includes('gold')) {
      return {
        background,
        motif: 'bca_gold',
        accent: '#FEF08A',
        accentAlt: '#92400E',
        showContactless: true,
      };
    }
    return {
      background,
      motif: 'metallic',
      accent:
        inferredType.includes('platinum') || inferredType.includes('prioritas')
          ? '#E5E7EB'
          : '#FCD34D',
      accentAlt: '#FFFFFF',
      showContactless: true,
    };
  }

  // Islamic / Syariah banks & products
  if (
    inferredType.includes('syariah') ||
    inferredType.includes('wadiah') ||
    inferredType.includes('mudharabah') ||
    inferredType.includes('haji') ||
    inferredType.includes('mabrur') ||
    bankKey === 'bsi' ||
    bankKey === 'bcasyariah' ||
    bankKey === 'muamalat' ||
    bankKey === 'aladin'
  ) {
    return {
      background,
      motif: 'bsi_lattice',
      accent: '#F8AD3C',
      accentAlt: '#7CF2E6',
      showContactless: true,
    };
  }

  if (bankKey === 'bni') {
    if (inferredType.includes('anak')) {
      return {
        background,
        motif: 'bni_anak',
        accent: '#38BDF8',
        accentAlt: '#FB923C',
        accentThird: '#FDE047',
        showContactless: true,
      };
    }
    if (inferredType.includes('muda')) {
      return {
        background,
        motif: 'bni_muda',
        accent: '#F15A23',
        accentAlt: '#00A3AD',
        accentThird: '#FDE68A',
        showContactless: true,
      };
    }
    return {
      background,
      motif: 'bni_wave',
      accent: '#F15A23',
      accentAlt: '#4FD1C5',
      showContactless: true,
    };
  }

  if (bankKey === 'bca') {
    return {
      background,
      motif: 'bca_arc',
      accent: '#38BDF8',
      accentAlt: '#BAE6FD',
      showContactless: true,
    };
  }

  if (bankKey === 'mandiri') {
    return {
      background,
      motif: 'mandiri_ribbon',
      accent: '#FACC15',
      accentAlt: '#60A5FA',
      showContactless: true,
    };
  }

  if (bankKey === 'bri' || bankKey === 'bankraya') {
    if (inferredType.includes('x')) {
      return {
        background,
        motif: 'bri_x',
        accent: '#EC4899',
        accentAlt: '#38BDF8',
        showContactless: true,
      };
    }
    if (inferredType.includes('muda')) {
      return {
        background,
        motif: 'bri_muda',
        accent: '#38BDF8',
        accentAlt: '#FB923C',
        showContactless: true,
      };
    }
    return {
      background,
      motif: 'bri_orbit',
      accent: '#FB923C',
      accentAlt: '#7DD3FC',
      showContactless: true,
    };
  }

  if (bankKey === 'cimb' || bankKey === 'sinarmas' || bankKey === 'hsbc') {
    return {
      background,
      motif: 'cimb_blade',
      accent: '#FDA4AF',
      accentAlt: '#FFFFFF',
      showContactless: true,
    };
  }

  if (bankKey === 'ocbc') {
    return {
      background,
      motif: 'ocbc_tri',
      accent: '#FFFFFF',
      accentAlt: '#FCA5A5',
      showContactless: true,
    };
  }

  if (bankKey === 'permata') {
    return {
      background,
      motif: 'permata_urban',
      accent: '#38BDF8',
      accentAlt: '#FDE047',
      showContactless: true,
    };
  }

  if (bankKey === 'jago') {
    return {
      background,
      motif: 'jago_blob',
      accent: '#C4B5FD',
      accentAlt: '#FDE047',
      showContactless: true,
    };
  }

  if (bankKey === 'jenius') {
    return {
      background,
      motif: 'jenius_mcard',
      accent: '#FED7AA',
      accentAlt: '#FFFFFF',
      showContactless: true,
    };
  }

  if (bankKey === 'blu') {
    return {
      background,
      motif: 'blu_bubble',
      accent: '#99F6E4',
      accentAlt: '#FFFFFF',
      showContactless: true,
    };
  }

  if (bankKey === 'linebank') {
    return {
      background,
      motif: 'line_frost',
      accent: '#FFFFFF',
      accentAlt: '#DCFCE7',
      showContactless: true,
    };
  }

  if (bankKey === 'btn') {
    return {
      background,
      motif: 'btn_stripe',
      accent: '#EF4444',
      accentAlt: '#93C5FD',
      showContactless: true,
    };
  }

  if (bankKey === 'bnc') {
    return {
      background,
      motif: 'bnc_energy',
      accent: '#FDE047',
      accentAlt: '#FB923C',
      showContactless: true,
    };
  }

  if (bankKey === 'seabank' || bankKey === 'flip' || bankKey === 'danamon' || bankKey === 'mega') {
    return {
      background,
      motif: 'seabank_wave',
      accent: '#FDBA74',
      accentAlt: '#FFFFFF',
      showContactless: bankKey === 'seabank' || bankKey === 'danamon' || bankKey === 'mega',
    };
  }

  if (bankKey === 'superbank') {
    return {
      background,
      motif: 'superbank_arc',
      accent: '#BEF264',
      accentAlt: '#2DD4BF',
      showContactless: true,
    };
  }

  if (
    bankKey === 'gopay' ||
    bankKey === 'dana' ||
    bankKey === 'ovo' ||
    bankKey === 'shopeepay' ||
    bankKey === 'linkaja' ||
    bankKey === 'astrapay' ||
    bankKey === 'doku' ||
    bankKey === 'isaku' ||
    bankKey === 'grabpay' ||
    bankKey === 'wise' ||
    bankKey === 'paypal'
  ) {
    return {
      background,
      motif: 'ewallet_ring',
      accent: '#FFFFFF',
      accentAlt: '#E0F2FE',
    };
  }

  return {
    background,
    motif: 'default',
    accent: '#FFFFFF',
    accentAlt: '#E2E8F0',
  };
}

export function BankCardArtwork({ design }: { design: ResolvedCardDesign }) {
  const { motif, accent, accentAlt, accentThird } = design;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 w-full h-full select-none"
    >
      {/* Full-bleed rich geometric BNI Taplus Muda artwork */}
      {motif === 'bni_muda' && (
        <>
          <polygon points="0,0 165,0 60,240 0,240" fill={accentAlt} fillOpacity="0.34" />
          <polygon points="165,0 290,0 155,240 60,240" fill="#0B3B46" fillOpacity="0.55" />
          <polygon points="245,0 355,0 220,240 120,240" fill={accent} fillOpacity="0.52" />
          <polygon points="325,0 400,0 400,240 205,240" fill={accentAlt} fillOpacity="0.42" />
          <polygon points="300,120 400,0 400,240" fill={accentThird || '#FDE68A'} fillOpacity="0.22" />
          <circle cx="290" cy="80" r="95" fill="#FFFFFF" fillOpacity="0.06" />
          <path d="M-10,205 L125,85 L215,175 L340,52 L420,115" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="2.5" fill="none" />
          <circle cx="340" cy="52" r="5" fill="#FDE68A" fillOpacity="0.85" />
        </>
      )}

      {motif === 'bni_anak' && (
        <>
          <circle cx="320" cy="55" r="88" fill={accent} fillOpacity="0.32" />
          <circle cx="85" cy="200" r="96" fill={accentAlt} fillOpacity="0.34" />
          <circle cx="235" cy="180" r="64" fill={accentThird || '#FDE047'} fillOpacity="0.26" />
          <path d="M-20,130 Q100,60 220,135 T420,90" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="6" fill="none" />
        </>
      )}

      {motif === 'bni_wave' && (
        <>
          <path d="M-20,135 C90,70 230,195 420,55 L420,250 L-20,250 Z" fill="#000000" fillOpacity="0.18" />
          <path d="M-20,175 C105,110 250,220 420,88" stroke={accent} strokeOpacity="0.56" strokeWidth="18" fill="none" />
          <path d="M-20,196 C110,132 255,240 420,112" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="4" fill="none" />
          <path d="M-20,132 C125,65 260,175 420,38" stroke={accentAlt} strokeOpacity="0.28" strokeWidth="24" fill="none" />
          <circle cx="345" cy="48" r="64" fill="#FFFFFF" fillOpacity="0.08" />
        </>
      )}

      {motif === 'bca_arc' && (
        <>
          <polygon points="0,0 400,0 400,240 0,240" fill="none" />
          <path d="M165,-30 Q300,120 120,270 L420,270 L420,-30 Z" fill={accent} fillOpacity="0.16" />
          <path d="M210,-25 Q350,120 185,265" stroke={accentAlt} strokeOpacity="0.28" strokeWidth="32" fill="none" />
          <path d="M268,-25 Q405,120 250,270" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="12" fill="none" />
          <circle cx="70" cy="215" r="88" fill="#0EA5E9" fillOpacity="0.14" />
          <path d="M-10,175 Q180,95 420,165" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="2.5" fill="none" />
        </>
      )}

      {motif === 'bca_gold' && (
        <>
          <g stroke="#FEF08A" strokeOpacity="0.1" strokeWidth="1">
            {Array.from({ length: 24 }).map((_, i) => (
              <line key={i} x1="0" y1={i * 11} x2="400" y2={i * 11} />
            ))}
          </g>
          <polygon points="150,0 290,0 130,240 -10,240" fill="#FFFFFF" fillOpacity="0.12" />
          <path d="M190,-20 Q320,120 175,260" stroke={accent} strokeOpacity="0.32" strokeWidth="18" fill="none" />
          <circle cx="340" cy="60" r="68" stroke={accent} strokeOpacity="0.28" strokeWidth="2" fill="none" />
        </>
      )}

      {motif === 'mandiri_ribbon' && (
        <>
          <path d="M-30,185 C95,88 235,232 430,68" stroke={accent} strokeOpacity="0.58" strokeWidth="22" fill="none" strokeLinecap="round" />
          <path d="M-30,210 C105,115 250,255 430,96" stroke="#FEF08A" strokeOpacity="0.26" strokeWidth="6" fill="none" />
          <path d="M-20,65 C140,148 270,-8 420,42 L420,-10 L-20,-10 Z" fill={accentAlt} fillOpacity="0.16" />
          <circle cx="335" cy="195" r="78" fill="#FACC15" fillOpacity="0.1" />
        </>
      )}

      {motif === 'mandiri_nusantara' && (
        <>
          <g stroke={accent} strokeOpacity="0.14" strokeWidth="1.2" fill="none">
            {[200, 260, 320, 380].map((cx) =>
              [35, 95, 155, 215].map((cy) => (
                <path key={`${cx}-${cy}`} d={`M${cx - 30},${cy} Q${cx},${cy - 28} ${cx + 30},${cy} Q${cx},${cy + 28} ${cx - 30},${cy}`} />
              )),
            )}
          </g>
          <path d="M-30,185 C100,95 245,230 430,72" stroke={accent} strokeOpacity="0.42" strokeWidth="16" fill="none" />
          <polygon points="180,0 320,0 165,240 40,240" fill="#FFFFFF" fillOpacity="0.08" />
        </>
      )}

      {motif === 'bri_orbit' && (
        <>
          <circle cx="340" cy="128" r="132" stroke="#FFFFFF" strokeOpacity="0.13" strokeWidth="2" fill="none" />
          <circle cx="340" cy="128" r="96" stroke={accentAlt} strokeOpacity="0.24" strokeWidth="18" fill="none" />
          <circle cx="340" cy="128" r="60" stroke={accent} strokeOpacity="0.42" strokeWidth="6" fill="none" />
          <path d="M-20,218 C120,160 230,215 415,150" stroke={accent} strokeOpacity="0.48" strokeWidth="10" fill="none" />
        </>
      )}

      {motif === 'bri_muda' && (
        <>
          <polygon points="190,0 400,0 400,240 120,240" fill={accent} fillOpacity="0.18" />
          <path d="M-15,215 L155,95 L235,155 L395,20" stroke={accent} strokeOpacity="0.52" strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M-15,230 L165,115 L245,175 L410,45" stroke={accentAlt} strokeOpacity="0.4" strokeWidth="4" fill="none" />
          <circle cx="340" cy="60" r="68" fill="#00AEEF" fillOpacity="0.15" />
        </>
      )}

      {motif === 'bri_x' && (
        <>
          <polygon points="120,0 215,0 390,240 295,240" fill={accent} fillOpacity="0.26" />
          <polygon points="300,0 395,0 215,240 120,240" fill={accentAlt} fillOpacity="0.24" />
          <circle cx="255" cy="120" r="78" fill="#FFFFFF" fillOpacity="0.06" />
        </>
      )}

      {motif === 'bsi_lattice' && (
        <>
          <g opacity="0.2" stroke={accentAlt} strokeWidth="1.25" fill="none">
            {[210, 270, 330, 390].map((cx) =>
              [30, 90, 150, 210].map((cy) => (
                <g key={`${cx}-${cy}`} transform={`translate(${cx},${cy})`}>
                  <rect x="-20" y="-20" width="40" height="40" />
                  <rect x="-20" y="-20" width="40" height="40" transform="rotate(45)" />
                </g>
              )),
            )}
          </g>
          <path d="M-20,205 C120,120 265,220 420,82" stroke={accent} strokeOpacity="0.52" strokeWidth="14" fill="none" />
          <path d="M-20,226 C130,145 275,240 420,112" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="2.5" fill="none" />
        </>
      )}

      {motif === 'cimb_blade' && (
        <>
          <polygon points="170,240 310,0 400,0 400,240" fill="#000000" fillOpacity="0.22" />
          <polygon points="212,240 330,0 368,0 250,240" fill={accent} fillOpacity="0.24" />
          <polygon points="274,240 375,0 400,0 308,240" fill={accentAlt} fillOpacity="0.16" />
          <line x1="140" y1="240" x2="285" y2="0" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="2" />
        </>
      )}

      {motif === 'ocbc_tri' && (
        <>
          <polygon points="230,0 400,0 400,240 160,240" fill="#000000" fillOpacity="0.14" />
          <polygon points="265,240 400,85 400,240" fill={accent} fillOpacity="0.18" />
          <polygon points="205,0 330,0 245,140" fill={accentAlt} fillOpacity="0.22" />
        </>
      )}

      {motif === 'permata_urban' && (
        <>
          <circle cx="330" cy="55" r="88" fill={accent} fillOpacity="0.24" />
          <circle cx="290" cy="210" r="92" fill={accentAlt} fillOpacity="0.18" />
          <polygon points="175,0 295,0 165,240 50,240" fill="#FFFFFF" fillOpacity="0.08" />
        </>
      )}

      {motif === 'jago_blob' && (
        <>
          <circle cx="345" cy="50" r="88" fill={accent} fillOpacity="0.28" />
          <circle cx="285" cy="205" r="78" fill={accentAlt} fillOpacity="0.24" />
          <circle cx="65" cy="185" r="60" fill="#FFFFFF" fillOpacity="0.09" />
          <circle cx="340" cy="155" r="18" fill="#FFFFFF" fillOpacity="0.16" />
        </>
      )}

      {motif === 'jenius_mcard' && (
        <>
          <g fill={accent} fillOpacity="0.26">
            {Array.from({ length: 7 }).map((_, row) =>
              Array.from({ length: 7 }).map((__, col) => (
                <circle key={`${row}-${col}`} cx={225 + col * 26} cy={18 + row * 28} r="2.5" />
              )),
            )}
          </g>
          <circle cx="330" cy="140" r="82" stroke={accentAlt} strokeOpacity="0.24" strokeWidth="3" fill="none" />
          <circle cx="295" cy="110" r="54" stroke={accentAlt} strokeOpacity="0.18" strokeWidth="2" fill="none" />
          <rect x="0" y="218" width="400" height="22" fill="#FFFFFF" fillOpacity="0.12" />
        </>
      )}

      {motif === 'blu_bubble' && (
        <>
          <circle cx="330" cy="58" r="82" fill={accent} fillOpacity="0.26" />
          <circle cx="370" cy="195" r="72" fill={accentAlt} fillOpacity="0.16" />
          <circle cx="215" cy="212" r="42" fill={accent} fillOpacity="0.22" />
          <circle cx="268" cy="105" r="18" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2.5" fill="none" />
        </>
      )}

      {motif === 'seabank_wave' && (
        <>
          <path d="M-20,165 Q90,105 200,162 T420,118 L420,250 L-20,250 Z" fill="#FFFFFF" fillOpacity="0.1" />
          <path d="M-20,196 Q105,145 215,195 T420,152" stroke={accent} strokeOpacity="0.46" strokeWidth="12" fill="none" />
          <circle cx="330" cy="48" r="62" fill={accent} fillOpacity="0.22" />
        </>
      )}

      {motif === 'superbank_arc' && (
        <>
          <path d="M155,260 A220,220 0 0 1 420,25" stroke={accent} strokeOpacity="0.42" strokeWidth="18" fill="none" />
          <path d="M205,260 A170,170 0 0 1 420,82" stroke={accentAlt} strokeOpacity="0.26" strokeWidth="7" fill="none" />
          <circle cx="360" cy="190" r="64" fill={accent} fillOpacity="0.16" />
        </>
      )}

      {motif === 'bnc_energy' && (
        <>
          <polygon points="180,0 400,0 400,240 90,240" fill={accentAlt} fillOpacity="0.22" />
          <polygon points="260,0 365,0 225,240 120,240" fill={accent} fillOpacity="0.28" />
          <circle cx="340" cy="52" r="56" fill="#FFFFFF" fillOpacity="0.12" />
        </>
      )}

      {motif === 'metallic' && (
        <>
          <g stroke={accentAlt} strokeOpacity="0.08" strokeWidth="1">
            {Array.from({ length: 20 }).map((_, i) => (
              <line key={i} x1={i * 26 - 80} y1="0" x2={i * 26 + 140} y2="240" />
            ))}
          </g>
          <path d="M-20,188 C120,140 245,215 420,82" stroke={accent} strokeOpacity="0.44" strokeWidth="3" fill="none" />
          <polygon points="185,0 320,0 165,240 50,240" fill="#FFFFFF" fillOpacity="0.08" />
          <circle cx="335" cy="65" r="56" stroke={accent} strokeOpacity="0.28" strokeWidth="1.5" fill="none" />
        </>
      )}

      {motif === 'line_frost' && (
        <>
          <rect x="0" y="160" width="400" height="80" fill="#FFFFFF" fillOpacity="0.18" />
          <line x1="0" y1="160" x2="400" y2="160" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.5" />
          <circle cx="330" cy="70" r="72" fill={accentAlt} fillOpacity="0.22" />
          <circle cx="285" cy="115" r="32" fill={accent} fillOpacity="0.14" />
        </>
      )}

      {motif === 'btn_stripe' && (
        <>
          <polygon points="235,0 400,0 400,240 160,240" fill="#000000" fillOpacity="0.18" />
          <polygon points="282,0 328,0 188,240 142,240" fill={accent} fillOpacity="0.42" />
          <polygon points="342,0 374,0 240,240 208,240" fill={accentAlt} fillOpacity="0.22" />
        </>
      )}

      {motif === 'ewallet_ring' && (
        <>
          <circle cx="345" cy="55" r="98" stroke={accent} strokeOpacity="0.16" strokeWidth="22" fill="none" />
          <circle cx="345" cy="55" r="54" stroke={accentAlt} strokeOpacity="0.22" strokeWidth="3.5" fill="none" />
          <path d="M-20,210 C115,155 245,220 420,128" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="12" fill="none" />
        </>
      )}

      {motif === 'default' && (
        <>
          <circle cx="340" cy="50" r="92" fill={accent} fillOpacity="0.1" />
          <path d="M-20,190 C130,125 250,225 420,102" stroke={accentAlt} strokeOpacity="0.2" strokeWidth="14" fill="none" />
        </>
      )}

      {design.showContactless && (
        <g transform="translate(296, 24)" stroke="#FFFFFF" strokeOpacity="0.42" strokeWidth="1.9" fill="none" strokeLinecap="round">
          <path d="M0,4 A7,7 0 0 1 0,16" />
          <path d="M4.5,1.5 A11,11 0 0 1 4.5,18.5" />
          <path d="M9,-1 A15,15 0 0 1 9,21" />
        </g>
      )}
    </svg>
  );
}
