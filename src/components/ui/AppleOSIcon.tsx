import React from 'react';
import type { QuickMenuKey } from '../../types/finance';

// iOS 18 classic continuous-curvature squircle container
export function AppleOSSquircle({
  gradientFrom,
  gradientTo,
  sizeClass = 'w-11 h-11',
  children,
}: {
  gradientFrom: string;
  gradientTo: string;
  sizeClass?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none overflow-hidden ${sizeClass}`}
      style={{
        borderRadius: '22.5%',
        background: `linear-gradient(180deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.16)',
      }}
    >
      <span className="relative z-10 text-white flex items-center justify-center w-[56%] h-[56%]">
        {children}
      </span>
    </span>
  );
}

export type AppleOSIconName =
  | QuickMenuKey
  | 'info'
  | 'security'
  | 'aset_fisik'
  | 'kewajiban'
  | 'penyimpanan'
  | 'ekspor'
  | 'seed'
  | 'kalender'
  | 'split_bill'
  | 'kesehatan'
  | 'kalkulator';

const APPLEOS_GRADIENTS: Record<AppleOSIconName, [string, string]> = {
  panduan: ['#FFB340', '#FF6B00'],      // Apple Books / Tips Amber-Orange
  kategori: ['#BF5AF2', '#5856D6'],     // Apple Purple -> Indigo
  anggota: ['#5AC8FA', '#0088FF'],      // Apple Sky Cyan -> System Blue
  otomatis: ['#2CE6C8', '#009E96'],     // Apple Mint-Teal
  hutang_piutang: ['#FF8A3D', '#E8440A'], // Apple Coral-Tangerine
  anggaran: ['#FF4F7B', '#D7003A'],     // Apple Fitness Crimson-Pink
  personalisasi: ['#7D7AFF', '#4438CA'], // Apple Iris-Indigo
  feedback: ['#FF6496', '#E01850'],     // Apple Heart Rose-Pink
  info: ['#64D2FF', '#0070E0'],         // Apple Account Sky-Azure
  security: ['#34C759', '#198C3C'],     // Apple Security System Green
  aset_fisik: ['#FFE042', '#D48C00'],   // Apple Bullion Gold
  kewajiban: ['#FF453A', '#C91D14'],    // Apple Wallet System Red
  penyimpanan: ['#5AC8FA', '#007AFF'],  // Apple Storage / iCloud Sky-Blue
  ekspor: ['#5AC8FA', '#0088FF'],       // Apple Files / AirDrop Cyan-Blue
  seed: ['#CA72FF', '#7B32D0'],         // Apple Developer Royal Purple
  target_tabungan: ['#30D158', '#0D9488'], // Apple Savings Emerald-Teal
  impor_mutasi: ['#34C759', '#007AFF'],    // Apple Numbers/Import Green-Blue
  kalender: ['#FF5E54', '#D70015'],        // Apple Calendar Red
  split_bill: ['#5E5CE6', '#3634A3'],      // Apple Indigo Split
  kesehatan: ['#30D158', '#0A84FF'],       // Apple Health Emerald-Blue
  kalkulator: ['#FF9F0A', '#FF6B00'],      // Apple Calculator Amber-Orange
};

export function AppleOSAppIcon({
  name,
  sizeClass = 'w-11 h-11',
  tone = 'default',
}: {
  name: AppleOSIconName;
  sizeClass?: string;
  tone?: 'default' | 'gray';
}) {
  const [defaultFrom, defaultTo] = APPLEOS_GRADIENTS[name];
  const from = tone === 'gray' ? '#98989D' : defaultFrom;
  const to = tone === 'gray' ? '#636366' : defaultTo;

  const renderGlyph = () => {
    switch (name) {
      case 'panduan':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M3.5 5.5C3.5 4.1 4.6 3 6 3h5.5v16.5H6c-1.4 0-2.5.7-2.5 1.5V5.5z"
              fill="#FFFFFF"
            />
            <path
              d="M20.5 5.5C20.5 4.1 19.4 3 18 3h-5.5v16.5H18c1.4 0 2.5.7 2.5 1.5V5.5z"
              fill="#FFFFFF"
              fillOpacity="0.62"
            />
            <path d="M14.8 3h3.2v7.8l-1.6-1.2-1.6 1.2V3z" fill="#FFE566" />
          </svg>
        );
      case 'kategori':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M9.5 3.5H18a2.5 2.5 0 0 1 2.5 2.5v8.5L13 21.5 5.5 14l4-10.5z"
              fill="#FFFFFF"
              fillOpacity="0.45"
            />
            <path
              d="M3.5 5.5A2 2 0 0 1 5.5 3.5h5.8c.7 0 1.4.3 1.9.8l7 7a2.2 2.2 0 0 1 0 3.1l-4.8 4.8a2.2 2.2 0 0 1-3.1 0l-7-7c-.5-.5-.8-1.2-.8-1.9V5.5z"
              fill="#FFFFFF"
            />
            <circle cx="8.2" cy="8.2" r="1.65" fill={to} />
          </svg>
        );
      case 'anggota':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <circle cx="16.5" cy="8.2" r="3.1" fill="#FFFFFF" fillOpacity="0.58" />
            <path
              d="M12.2 19.5c0-2.9 2.1-4.8 4.8-4.8s4.5 1.9 4.5 4.8v.5h-9.3v-.5z"
              fill="#FFFFFF"
              fillOpacity="0.58"
            />
            <circle cx="9.2" cy="7.5" r="3.8" fill="#FFFFFF" />
            <path
              d="M2.8 19.8c0-3.6 2.8-6 6.4-6s6.4 2.4 6.4 6v.7H2.8v-.7z"
              fill="#FFFFFF"
            />
          </svg>
        );
      case 'otomatis':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M4.8 10.4A7.6 7.6 0 0 1 17.5 6.8"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path d="M18.6 3.5v4.8h-4.8l4.8-4.8z" fill="#FFFFFF" />
            <path
              d="M19.2 13.6A7.6 7.6 0 0 1 6.5 17.2"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path d="M5.4 20.5v-4.8h4.8l-4.8 4.8z" fill="#FFFFFF" fillOpacity="0.72" />
            <circle cx="12" cy="12" r="2.3" fill="#FFF394" />
          </svg>
        );
      case 'hutang_piutang':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <rect x="3" y="6.5" width="18" height="11" rx="3" fill="#FFFFFF" fillOpacity="0.38" />
            <rect x="2.5" y="5" width="19" height="12" rx="3.2" fill="#FFFFFF" />
            <circle cx="12" cy="11" r="3" fill={to} />
            <circle cx="6.2" cy="11" r="1.1" fill={to} fillOpacity="0.55" />
            <circle cx="17.8" cy="11" r="1.1" fill={to} fillOpacity="0.55" />
            <rect x="6" y="18.2" width="12" height="2.2" rx="1.1" fill="#FFFFFF" fillOpacity="0.82" />
          </svg>
        );
      case 'anggaran':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <circle cx="12" cy="12" r="9.5" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="6" fill={to} fillOpacity="0.75" />
            <circle cx="12" cy="12" r="3" fill="#FFFFFF" />
            <path d="M12 12L20 4" stroke="#FFE566" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="12" cy="12" r="1.6" fill="#FFE566" />
          </svg>
        );
      case 'personalisasi':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 2.8C6.9 2.8 2.8 6.8 2.8 11.8c0 4.8 3.7 8.6 8.4 8.6 1.3 0 2.2-.9 2.2-2.1 0-.6-.2-1.1-.6-1.5-.3-.4-.5-.9-.5-1.4 0-1.2 1-2.1 2.2-2.1h2.4c2.7 0 4.8-2 4.8-4.6C21.7 5.3 17.5 2.8 12 2.8z"
              fill="#FFFFFF"
            />
            <circle cx="7" cy="10.5" r="1.65" fill="#FF3B30" />
            <circle cx="10" cy="6.6" r="1.65" fill="#FFCC00" />
            <circle cx="14.8" cy="6.6" r="1.65" fill="#34C759" />
            <circle cx="17.5" cy="10" r="1.65" fill="#32ADE6" />
          </svg>
        );
      case 'feedback':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M3.5 6.8A3.3 3.3 0 0 1 6.8 3.5h10.4a3.3 3.3 0 0 1 3.3 3.3v7.4a3.3 3.3 0 0 1-3.3 3.3H10L5.5 21v-3.5h1.3A3.3 3.3 0 0 1 3.5 14.2V6.8z"
              fill="#FFFFFF"
            />
            <path
              d="M12 14.2s-4-2.5-4-5.2c0-1.3 1-2.3 2.2-2.3.8 0 1.4.4 1.8 1.1.4-.7 1-1.1 1.8-1.1 1.2 0 2.2 1 2.2 2.3 0 2.7-4 5.2-4 5.2z"
              fill={to}
            />
          </svg>
        );
      case 'info':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <rect x="2.5" y="4.5" width="19" height="15" rx="3.8" fill="#FFFFFF" />
            <circle cx="8.4" cy="10.4" r="2.2" fill={to} />
            <path d="M5 16c.5-1.9 1.8-2.8 3.4-2.8s2.9.9 3.4 2.8H5z" fill={to} />
            <rect x="13.5" y="9" width="5.2" height="2" rx="1" fill={to} fillOpacity="0.65" />
            <rect x="13.5" y="13" width="4" height="2" rx="1" fill={to} fillOpacity="0.45" />
          </svg>
        );
      case 'security':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 2.2l8.5 3.6v6c0 5.4-3.6 9.5-8.5 11-4.9-1.5-8.5-5.6-8.5-11v-6L12 2.2z"
              fill="#FFFFFF"
            />
            <path
              d="M8.5 12.2l2.4 2.4 4.8-5"
              stroke={to}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'aset_fisik':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M14 9.5h5.2c1 0 1.8.8 1.8 1.8V20H14V9.5z"
              fill="#FFFFFF"
              fillOpacity="0.62"
            />
            <rect x="3.5" y="3.5" width="11.5" height="16.5" rx="2.5" fill="#FFFFFF" />
            <rect x="6.5" y="6.8" width="2.2" height="2.2" rx="0.5" fill={to} />
            <rect x="10" y="6.8" width="2.2" height="2.2" rx="0.5" fill={to} />
            <rect x="6.5" y="10.8" width="2.2" height="2.2" rx="0.5" fill={to} />
            <rect x="10" y="10.8" width="2.2" height="2.2" rx="0.5" fill={to} />
            <rect x="7.8" y="15.2" width="3" height="4.8" rx="0.9" fill={to} />
          </svg>
        );
      case 'kewajiban':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <rect x="2.5" y="4.8" width="19" height="14.4" rx="3.4" fill="#FFFFFF" />
            <rect x="2.5" y="8.2" width="19" height="3.2" fill={to} fillOpacity="0.55" />
            <rect x="5.5" y="14" width="5.5" height="2.2" rx="1" fill={to} />
          </svg>
        );
      case 'penyimpanan':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M4.2 12.8l2-6.3A2.4 2.4 0 0 1 8.5 4.8h7a2.4 2.4 0 0 1 2.3 1.7l2 6.3H4.2z"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />
            <rect x="3" y="12.2" width="18" height="7" rx="2.6" fill="#FFFFFF" />
            <rect x="5.8" y="14.7" width="6.2" height="2" rx="1" fill={to} fillOpacity="0.75" />
            <circle cx="17.2" cy="15.7" r="1.25" fill={to} />
          </svg>
        );
      case 'ekspor':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path d="M12 3.2v11.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M7.6 10.6L12 15l4.4-4.4"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4.2 15.8v2.5A2.5 2.5 0 0 0 6.7 20.8h10.6a2.5 2.5 0 0 0 2.5-2.5v-2.5"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'seed':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <ellipse cx="12" cy="6.2" rx="8" ry="3.2" fill="#FFFFFF" />
            <path
              d="M4 6.2v5.4c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2V6.2"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />
            <path
              d="M4 11.8v5.8c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2v-5.8"
              fill="#FFFFFF"
              fillOpacity="0.88"
            />
          </svg>
        );
      case 'target_tabungan':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <circle cx="12" cy="12" r="9" fill="#FFFFFF" fillOpacity="0.92" />
            <circle cx="12" cy="12" r="5.5" fill={to} fillOpacity="0.82" />
            <circle cx="12" cy="12" r="2.4" fill="#FFFFFF" />
            <path d="M12 12L19.5 4.5" stroke="#FFE566" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M17.5 3.5h3v3" stroke="#FFE566" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'impor_mutasi':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <rect x="4" y="3.5" width="16" height="17" rx="3" fill="#FFFFFF" fillOpacity="0.9" />
            <rect x="6.5" y="7" width="11" height="2" rx="1" fill={to} fillOpacity="0.45" />
            <path d="M12 10.2v7.2" stroke={to} strokeWidth="2.4" strokeLinecap="round" />
            <path
              d="M8.8 14.3L12 17.5l3.2-3.2"
              stroke={to}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'kalender':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#FFFFFF" />
            <path d="M3.5 8a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v2h-17V8Z" fill="#FFD1CE" />
            <rect x="7" y="2.8" width="2.2" height="4.2" rx="1.1" fill="#FFFFFF" />
            <rect x="14.8" y="2.8" width="2.2" height="4.2" rx="1.1" fill="#FFFFFF" />
            <rect x="6.5" y="12.5" width="2.8" height="2.4" rx="0.7" fill={to} />
            <rect x="10.6" y="12.5" width="2.8" height="2.4" rx="0.7" fill={to} opacity="0.45" />
            <rect x="14.7" y="12.5" width="2.8" height="2.4" rx="0.7" fill={to} opacity="0.45" />
            <rect x="6.5" y="16.2" width="2.8" height="2.4" rx="0.7" fill={to} opacity="0.45" />
            <rect x="10.6" y="16.2" width="2.8" height="2.4" rx="0.7" fill={to} />
          </svg>
        );
      case 'split_bill':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M5 4h14a1 1 0 0 1 1 1v14.5l-2.4-1.5-2.4 1.5-2.4-1.5-2.4 1.5-2.4-1.5L4 19.5V5a1 1 0 0 1 1-1Z"
              fill="#FFFFFF"
            />
            <circle cx="9.2" cy="9.5" r="1.5" fill={to} />
            <circle cx="14.8" cy="13.5" r="1.5" fill={to} />
            <path d="M15.3 8.2 8.7 14.8" stroke={to} strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'kesehatan':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 20.2s-7.2-4.35-8.9-8.8C1.9 8.25 3.9 5 7.2 5c1.9 0 3.6.95 4.8 2.45C13.2 5.95 14.9 5 16.8 5c3.3 0 5.3 3.25 4.1 6.4-1.7 4.45-8.9 8.8-8.9 8.8Z"
              fill="#FFFFFF"
            />
            <path
              d="M6.2 12.2h2.4l1.4-2.8 2.1 5.4 1.5-3.2h4.2"
              stroke={to}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'kalkulator':
        return (
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <rect x="4.5" y="3" width="15" height="18" rx="3" fill="#FFFFFF" />
            <rect x="7" y="5.5" width="10" height="4" rx="1.2" fill={to} />
            <circle cx="8.2" cy="12.5" r="1.2" fill={to} opacity="0.6" />
            <circle cx="12" cy="12.5" r="1.2" fill={to} opacity="0.6" />
            <circle cx="15.8" cy="12.5" r="1.2" fill={to} />
            <circle cx="8.2" cy="16.2" r="1.2" fill={to} opacity="0.6" />
            <circle cx="12" cy="16.2" r="1.2" fill={to} opacity="0.6" />
            <rect x="14.6" y="15" width="2.4" height="3.8" rx="1.2" fill={to} />
            <circle cx="8.2" cy="18.6" r="1.05" fill={to} opacity="0.45" />
            <circle cx="12" cy="18.6" r="1.05" fill={to} opacity="0.45" />
          </svg>
        );
    }
  };

  return (
    <AppleOSSquircle gradientFrom={from} gradientTo={to} sizeClass={sizeClass}>
      {renderGlyph()}
    </AppleOSSquircle>
  );
}

export function AppleOSCategoryBadge({
  color,
  sizeClass = 'w-10 h-10',
}: {
  iconName: string;
  color: string;
  sizeClass?: string;
}) {
  return (
    <span
      className={`${sizeClass} relative overflow-hidden flex items-center justify-center text-white shrink-0`}
      style={{
        borderRadius: '22.5%',
        background: `linear-gradient(180deg, ${color} 0%, ${color}DD 100%)`,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.14)',
      }}
    >
      <span className="relative z-10 w-4 h-4 flex items-center justify-center">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <circle cx="12" cy="12" r="7" />
        </svg>
      </span>
    </span>
  );
}
