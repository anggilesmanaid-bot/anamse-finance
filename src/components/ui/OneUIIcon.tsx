import React, { useId } from 'react';
import type { MainTab, QuickMenuKey } from '../../types/finance';

// Authentic Samsung One UI continuous-curvature squircle SVG path (48x48 viewBox)
const SQUIRCLE_PATH =
  'M24,1.5 C39.2,1.5 46.5,8.8 46.5,24 C46.5,39.2 39.2,46.5 24,46.5 C8.8,46.5 1.5,39.2 1.5,24 C1.5,8.8 8.8,1.5 24,1.5 Z';

export function OneUISquircle({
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
  const uid = useId().replace(/:/g, '');
  const gradId = `oneui-grad-${uid}`;
  const shineId = `oneui-shine-${uid}`;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClass}`}
      style={{ filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.18))' }}
    >
      <svg
        viewBox="0 0 48 48"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={gradientFrom} />
            <stop offset="100%" stopColor={gradientTo} />
          </linearGradient>
          <linearGradient id={shineId} x1="50%" y1="0%" x2="50%" y2="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={SQUIRCLE_PATH} fill={`url(#${gradId})`} />
        <path d={SQUIRCLE_PATH} fill={`url(#${shineId})`} />
        <g>{children}</g>
      </svg>
    </span>
  );
}

export type OneUIAppIconName =
  | QuickMenuKey
  | 'info'
  | 'security'
  | 'aset_fisik'
  | 'kewajiban'
  | 'ekspor'
  | 'seed';

const ONE_UI_GRADIENTS: Record<OneUIAppIconName, [string, string]> = {
  panduan: ['#4CC3FF', '#0072E5'],
  kategori: ['#C77DFF', '#7B2CBF'],
  anggota: ['#4E9BFF', '#1D4ED8'],
  otomatis: ['#3BE08E', '#059669'],
  hutang_piutang: ['#FFC145', '#EA580C'],
  anggaran: ['#FF6B8B', '#E11D48'],
  personalisasi: ['#818CF8', '#C026D3'],
  feedback: ['#FF758F', '#D91B4A'],
  info: ['#38BDF8', '#0284C7'],
  security: ['#34D399', '#0D9488'],
  aset_fisik: ['#FBBF24', '#D97706'],
  kewajiban: ['#FF6E65', '#DC2626'],
  ekspor: ['#2DD4BF', '#059669'],
  seed: ['#A78BFA', '#6D28D9'],
  target_tabungan: ['#34D399', '#0D9488'],
  impor_mutasi: ['#38BDF8', '#059669'],
  kalender: ['#FF5E54', '#D70015'],
  split_bill: ['#5E5CE6', '#3634A3'],
  kesehatan: ['#30D158', '#0A84FF'],
  kalkulator: ['#FF9F0A', '#FF6B00'],
};

export function OneUIAppIcon({
  name,
  sizeClass = 'w-11 h-11',
}: {
  name: OneUIAppIconName;
  sizeClass?: string;
}) {
  const [from, to] = ONE_UI_GRADIENTS[name];

  const renderGlyph = () => {
    switch (name) {
      case 'panduan':
        return (
          <>
            <path
              d="M12.5 16.5C12.5 14.8 13.8 13.5 15.5 13.5H23V33.5H15.5C13.8 33.5 12.5 34.4 12.5 35.5V16.5Z"
              fill="#FFFFFF"
            />
            <path
              d="M35.5 16.5C35.5 14.8 34.2 13.5 32.5 13.5H25V33.5H32.5C34.2 33.5 35.5 34.4 35.5 35.5V16.5Z"
              fill="#BAE6FD"
            />
            <path d="M28.5 13.5H32V23L30.25 21.5L28.5 23V13.5Z" fill="#FDE047" />
          </>
        );
      case 'kategori':
        return (
          <>
            <path
              d="M20 13.5H30.5C32.2 13.5 33.5 14.8 33.5 16.5V27L24 36.5L13.5 26L20 13.5Z"
              fill="#E9D5FF"
              opacity="0.72"
            />
            <path
              d="M14.5 14.5H23.2C24.2 14.5 25.1 14.9 25.8 15.6L34.2 24C35.3 25.1 35.3 26.9 34.2 28L27.5 34.7C26.4 35.8 24.6 35.8 23.5 34.7L15.1 26.3C14.4 25.6 14 24.7 14 23.7V15C14 14.7 14.2 14.5 14.5 14.5Z"
              fill="#FFFFFF"
            />
            <circle cx="19.5" cy="20" r="2.3" fill="#FB7185" />
          </>
        );
      case 'anggota':
        return (
          <>
            <circle cx="30" cy="18.5" r="4.2" fill="#BAE6FD" />
            <path
              d="M24 33C24 29 26.7 26.2 30.5 26.2C34.3 26.2 37 29 37 33V34.2H24V33Z"
              fill="#BAE6FD"
            />
            <circle cx="19.5" cy="17.5" r="5.2" fill="#FFFFFF" />
            <path
              d="M11 33.5C11 28.4 14.8 25 19.5 25C24.2 25 28 28.4 28 33.5V35H11V33.5Z"
              fill="#FFFFFF"
            />
          </>
        );
      case 'otomatis':
        return (
          <>
            <path
              d="M15.5 21.5C16.8 16.8 21.1 13.5 26 13.5C29.3 13.5 32.3 15 34.2 17.4"
              stroke="#FFFFFF"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M35.5 13V19H29.5" fill="#FFFFFF" />
            <path
              d="M32.5 26.5C31.2 31.2 26.9 34.5 22 34.5C18.7 34.5 15.7 33 13.8 30.6"
              stroke="#D1FAE5"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M12.5 35V29H18.5" fill="#D1FAE5" />
            <circle cx="24" cy="24" r="3.4" fill="#FDE047" />
          </>
        );
      case 'hutang_piutang':
        return (
          <>
            <rect x="22.3" y="13.5" width="3.4" height="20.5" rx="1.7" fill="#FFFFFF" />
            <rect x="16" y="32.5" width="16" height="3.2" rx="1.6" fill="#FEF3C7" />
            <path d="M13 18H35" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M14.5 18.5L11 26.5H18L14.5 18.5Z" fill="#FEF08A" />
            <circle cx="14.5" cy="26.5" r="3.4" fill="#FFFFFF" />
            <path d="M33.5 18.5L30 26.5H37L33.5 18.5Z" fill="#FEF08A" />
            <circle cx="33.5" cy="26.5" r="3.4" fill="#BBF7D0" />
          </>
        );
      case 'anggaran':
        return (
          <>
            <circle cx="24" cy="24" r="11.5" fill="#FFFFFF" />
            <circle cx="24" cy="24" r="7.4" fill="#FDA4AF" />
            <circle cx="24" cy="24" r="3.6" fill="#FFFFFF" />
            <path
              d="M24 24L34.5 13.5"
              stroke="#FDE047"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="24" cy="24" r="2.2" fill="#FACC15" />
          </>
        );
      case 'personalisasi':
        return (
          <>
            <path
              d="M24 12.5C17.4 12.5 12 17.6 12 24C12 30.2 16.8 35 22.8 35C24.4 35 25.5 33.9 25.5 32.4C25.5 31.7 25.2 31.1 24.8 30.6C24.4 30.1 24.2 29.5 24.2 28.8C24.2 27.3 25.4 26.2 26.9 26.2H30C33.4 26.2 36 23.6 36 20.4C36 15.8 30.7 12.5 24 12.5Z"
              fill="#FFFFFF"
            />
            <circle cx="17.5" cy="22" r="2.2" fill="#FB7185" />
            <circle cx="21" cy="17.2" r="2.2" fill="#FACC15" />
            <circle cx="27" cy="17.2" r="2.2" fill="#34D399" />
            <circle cx="30.5" cy="21.5" r="2.2" fill="#38BDF8" />
          </>
        );
      case 'feedback':
        return (
          <>
            <path
              d="M13 16.5C13 14.3 14.8 12.5 17 12.5H31C33.2 12.5 35 14.3 35 16.5V27.5C35 29.7 33.2 31.5 31 31.5H21.5L15 36.2V31.5H17C14.8 31.5 13 29.7 13 27.5V16.5Z"
              fill="#FFFFFF"
            />
            <path
              d="M24 27.2C24 27.2 18.5 23.8 18.5 19.9C18.5 18.1 19.9 16.8 21.6 16.8C22.7 16.8 23.6 17.4 24 18.3C24.4 17.4 25.3 16.8 26.4 16.8C28.1 16.8 29.5 18.1 29.5 19.9C29.5 23.8 24 27.2 24 27.2Z"
              fill="#FB7185"
            />
          </>
        );
      case 'info':
        return (
          <>
            <rect x="11.5" y="15" width="25" height="18" rx="4" fill="#FFFFFF" />
            <circle cx="19" cy="22" r="2.6" fill="#0284C7" />
            <path d="M14.8 29C15.4 26.6 17 25.5 19 25.5C21 25.5 22.6 26.6 23.2 29Z" fill="#0284C7" />
            <rect x="26" y="19.5" width="7.2" height="2.4" rx="1.2" fill="#38BDF8" />
            <rect x="26" y="24" width="5.5" height="2.4" rx="1.2" fill="#7DD3FC" />
          </>
        );
      case 'security':
        return (
          <>
            <path
              d="M24 11.5L34.5 15.8V23.2C34.5 29.6 30 34.7 24 36.5C18 34.7 13.5 29.6 13.5 23.2V15.8L24 11.5Z"
              fill="#FFFFFF"
            />
            <path
              d="M20 24L22.8 26.8L28.5 20.8"
              stroke="#059669"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </>
        );
      case 'aset_fisik':
        return (
          <>
            <rect x="14" y="14" width="13" height="21" rx="2.5" fill="#FFFFFF" />
            <rect x="25" y="20" width="9" height="15" rx="2" fill="#FEF3C7" />
            <rect x="17.5" y="18" width="2.5" height="2.5" rx="0.6" fill="#D97706" />
            <rect x="21.5" y="18" width="2.5" height="2.5" rx="0.6" fill="#D97706" />
            <rect x="17.5" y="22.5" width="2.5" height="2.5" rx="0.6" fill="#D97706" />
            <rect x="21.5" y="22.5" width="2.5" height="2.5" rx="0.6" fill="#D97706" />
            <rect x="19" y="29" width="3.5" height="6" rx="1" fill="#F59E0B" />
          </>
        );
      case 'kewajiban':
        return (
          <>
            <rect x="11.5" y="15.5" width="25" height="17" rx="3.5" fill="#FFFFFF" />
            <rect x="11.5" y="19.5" width="25" height="4" fill="#FCA5A5" />
            <rect x="15" y="26.5" width="7" height="2.5" rx="1.2" fill="#EF4444" />
          </>
        );
      case 'ekspor':
        return (
          <>
            <path
              d="M24 13V26.5"
              stroke="#FFFFFF"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M18.5 21.5L24 27L29.5 21.5"
              stroke="#FFFFFF"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M14 29V32.5C14 33.9 15.1 35 16.5 35H31.5C32.9 35 34 33.9 34 32.5V29"
              stroke="#CCFBF1"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          </>
        );
      case 'seed':
        return (
          <>
            <ellipse cx="24" cy="16.5" rx="10" ry="3.8" fill="#FFFFFF" />
            <path
              d="M14 16.5V23.5C14 25.6 18.5 27.3 24 27.3C29.5 27.3 34 25.6 34 23.5V16.5"
              fill="#DDD6FE"
            />
            <path
              d="M14 23.5V31C14 33.1 18.5 34.8 24 34.8C29.5 34.8 34 33.1 34 31V23.5"
              fill="#FFFFFF"
              opacity="0.92"
            />
          </>
        );
      case 'target_tabungan':
        return (
          <>
            <circle cx="24" cy="24" r="11.5" fill="#FFFFFF" />
            <circle cx="24" cy="24" r="7.2" fill="#0D9488" />
            <circle cx="24" cy="24" r="3.2" fill="#FFFFFF" />
            <path
              d="M24 24L34.5 13.5"
              stroke="#FDE047"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="24" cy="24" r="2" fill="#FACC15" />
          </>
        );
      case 'impor_mutasi':
        return (
          <>
            <rect x="13" y="11.5" width="22" height="25" rx="4" fill="#FFFFFF" />
            <rect x="17" y="16" width="14" height="2.8" rx="1.4" fill="#6EE7B7" />
            <path
              d="M24 21.5V31"
              stroke="#059669"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M19.5 27L24 31.5L28.5 27"
              stroke="#059669"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </>
        );
      case 'kalender':
        return (
          <>
            <rect x="12" y="14" width="24" height="22" rx="4" fill="#FFFFFF" />
            <rect x="17" y="11" width="3" height="6" rx="1.5" fill="#FFFFFF" />
            <rect x="28" y="11" width="3" height="6" rx="1.5" fill="#FFFFFF" />
            <rect x="16" y="23" width="5" height="4" rx="1" fill={to} />
            <rect x="23" y="23" width="5" height="4" rx="1" fill={to} opacity="0.45" />
            <rect x="16" y="29" width="5" height="4" rx="1" fill={to} opacity="0.45" />
            <rect x="23" y="29" width="5" height="4" rx="1" fill={to} />
          </>
        );
      case 'split_bill':
        return (
          <>
            <rect x="14" y="11" width="20" height="26" rx="4" fill="#FFFFFF" />
            <circle cx="20" cy="20" r="2.2" fill={to} />
            <circle cx="28" cy="28" r="2.2" fill={to} />
            <path d="M29 18 19 30" stroke={to} strokeWidth="2.8" strokeLinecap="round" />
          </>
        );
      case 'kesehatan':
        return (
          <>
            <path
              d="M24 37.5s-11.5-7-14.2-14.2C8 18.2 11.1 13 16.4 13c3 0 5.7 1.5 7.6 3.9 1.9-2.4 4.6-3.9 7.6-3.9 5.3 0 8.4 5.2 6.6 10.3C35.5 30.5 24 37.5 24 37.5Z"
              fill="#FFFFFF"
            />
            <path
              d="M14.5 24.5h4l2.2-4.6 3.4 8.8 2.4-5.2h7"
              stroke={to}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </>
        );
      case 'kalkulator':
        return (
          <>
            <rect x="13" y="10" width="22" height="28" rx="4.5" fill="#FFFFFF" />
            <rect x="17" y="14" width="14" height="6" rx="2" fill={to} />
            <circle cx="19" cy="24.5" r="2" fill={to} opacity="0.6" />
            <circle cx="24" cy="24.5" r="2" fill={to} opacity="0.6" />
            <circle cx="29" cy="24.5" r="2" fill={to} />
            <circle cx="19" cy="30" r="2" fill={to} opacity="0.6" />
            <circle cx="24" cy="30" r="2" fill={to} opacity="0.6" />
            <circle cx="29" cy="30" r="2" fill={to} />
          </>
        );
    }
  };

  return (
    <OneUISquircle gradientFrom={from} gradientTo={to} sizeClass={sizeClass}>
      {renderGlyph()}
    </OneUISquircle>
  );
}

export function OneUINavIcon({
  tab,
  active = false,
  className = 'w-6 h-6',
}: {
  tab: MainTab;
  active?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  const renderIcon = () => {
    switch (tab) {
      case 'beranda':
        return (
          <>
            <defs>
              <linearGradient id={`nav-home-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                <stop offset="0%" stopColor="#FF964F" />
                <stop offset="100%" stopColor="#FF4B3A" />
              </linearGradient>
            </defs>
            <path
              d="M10.4 3.8C11.35 3.05 12.65 3.05 13.6 3.8L20.3 9.1C21.05 9.7 21.5 10.6 21.5 11.55V18.8C21.5 20.3 20.3 21.5 18.8 21.5H5.2C3.7 21.5 2.5 20.3 2.5 18.8V11.55C2.5 10.6 2.95 9.7 3.7 9.1L10.4 3.8Z"
              fill={`url(#nav-home-${uid})`}
            />
            <rect x="9.3" y="13.2" width="5.4" height="8.3" rx="2.4" fill="#FFF4EC" />
          </>
        );
      case 'keuangan':
        return (
          <>
            <defs>
              <linearGradient id={`nav-wal-${uid}`} x1="10%" y1="0%" x2="90%" y2="100%">
                <stop offset="0%" stopColor="#3EE896" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
            <rect x="4.5" y="4" width="13.5" height="6" rx="2.2" fill="#FDE047" />
            <rect x="2.5" y="6.8" width="19" height="13.7" rx="4.2" fill={`url(#nav-wal-${uid})`} />
            <rect x="14.5" y="11.2" width="7.2" height="5" rx="2.2" fill="#D1FAE5" />
            <circle cx="17.2" cy="13.7" r="1.25" fill="#047857" />
          </>
        );
      case 'tambah':
        return (
          <>
            <defs>
              <linearGradient id={`nav-add-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                <stop offset="0%" stopColor="#4DB5FF" />
                <stop offset="100%" stopColor="#1D6BFF" />
              </linearGradient>
            </defs>
            <path
              d="M12,2.2 C18.5,2.2 21.8,5.5 21.8,12 C21.8,18.5 18.5,21.8 12,21.8 C5.5,21.8 2.2,18.5 2.2,12 C2.2,5.5 5.5,2.2 12,2.2 Z"
              fill={`url(#nav-add-${uid})`}
            />
            <path
              d="M12 7.5V16.5M7.5 12H16.5"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        );
      case 'histori':
        return (
          <>
            <defs>
              <linearGradient id={`nav-his-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                <stop offset="0%" stopColor="#58AEFF" />
                <stop offset="100%" stopColor="#5E5CE6" />
              </linearGradient>
            </defs>
            <path
              d="M4.5 4.2C4.5 3.1 5.4 2.2 6.5 2.2H17.5C18.6 2.2 19.5 3.1 19.5 4.2V19.6C19.5 20.5 18.4 21 17.7 20.4L16 18.9L14.2 20.4C13.6 20.9 12.8 20.9 12.2 20.4L12 20.2L11.8 20.4C11.2 20.9 10.4 20.9 9.8 20.4L8 18.9L6.3 20.4C5.6 21 4.5 20.5 4.5 19.6V4.2Z"
              fill={`url(#nav-his-${uid})`}
            />
            <path d="M7.5 7.8L8.8 9.1L11.1 6.8" stroke="#6EE7B7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 8H16.6" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M7.5 11.8L8.8 13.1L11.1 10.8" stroke="#6EE7B7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 12H16.6" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M7.5 15.8L8.8 17.1L11.1 14.8" stroke="#6EE7B7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 16H16.6" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
          </>
        );
      case 'profil':
        return (
          <>
            <defs>
              <linearGradient id={`nav-prof-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            <circle cx="12" cy="7.6" r="4.1" fill={`url(#nav-prof-${uid})`} />
            <path
              d="M4.5 19.5C4.5 15.4 7.8 12.8 12 12.8C16.2 12.8 19.5 15.4 19.5 19.5C19.5 20.5 18.7 21.2 17.7 21.2H6.3C5.3 21.2 4.5 20.5 4.5 19.5Z"
              fill={`url(#nav-prof-${uid})`}
            />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} transition-transform duration-200 ${active ? 'scale-105' : 'opacity-90'}`}
      aria-hidden="true"
    >
      {renderIcon()}
    </svg>
  );
}
