import React from 'react';

interface IconProps {
  className?: string;
  strokeWidth?: number;
}

/**
 * iOS 27 / SF Symbols 7 inspired UI icons:
 * - Rounded geometry, hierarchical translucent inner fills, optical stroke weight.
 */
export function IOS27ArrowLeft({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M15.25 4.75L8 12l7.25 7.25"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27ChevronRight({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M9.25 5.25L15.75 12l-6.5 6.75"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27ChevronDown({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.25 9.25L12 15.75l6.75-6.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27Plus({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 4.5v15M4.5 12h15"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IOS27PlusCircle({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8.2v7.6M8.2 12h7.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27X({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.5 6.5l11 11M17.5 6.5l-11 11"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IOS27Check({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 12.6l4.4 4.4L19 7.4"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27CheckCheck({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 13l3.6 3.6L15 8.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 13.5l3.2 3.1L20.5 8.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeOpacity="0.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27CheckCircle({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 12.3l2.3 2.3 4.8-4.9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IOS27AlertCircle({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.8v5.2" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="12" cy="16.2" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function IOS27AlertTriangle({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M10.4 4.4c.7-1.2 2.5-1.2 3.2 0l7.2 12.8c.7 1.2-.2 2.8-1.6 2.8H4.8c-1.4 0-2.3-1.6-1.6-2.8L10.4 4.4z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 9.2v4.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function IOS27Info({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11.2v5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="7.9" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function IOS27Pencil({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M15.4 4.2a2.1 2.1 0 0 1 3 0l1.4 1.4a2.1 2.1 0 0 1 0 3L8.7 19.7l-4.7 1 1-4.7L15.4 4.2z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M13.6 6l4.4 4.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Trash({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.5 7.5h13l-1 11.4a2.2 2.2 0 0 1-2.2 2.1H8.7a2.2 2.2 0 0 1-2.2-2.1L5.5 7.5z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M3.8 7h16.4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M9.2 7V4.8A1.3 1.3 0 0 1 10.5 3.5h3a1.3 1.3 0 0 1 1.3 1.3V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Search({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" />
      <path d="M16 16l4.3 4.3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Eye({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 12s3.6-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.6 6.2-9.5 6.2S2.5 12 2.5 12z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.8" fill="currentColor" />
    </svg>
  );
}

export function IOS27EyeOff({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.2 12s3.3-5.8 8.8-5.8c1.5 0 2.9.4 4.1 1M20.8 12s-3.3 5.8-8.8 5.8c-1.5 0-2.9-.4-4.1-1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" fillOpacity="0.35" />
      <path d="M4.2 4.2l15.6 15.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Copy({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="8.5" y="8.5" width="11.5" height="12" rx="3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 8.5V6.2A2.7 2.7 0 0 0 12.8 3.5H6.2A2.7 2.7 0 0 0 3.5 6.2v6.6a2.7 2.7 0 0 0 2.7 2.7h2.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Upload({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 15.5V4.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M7.5 8.8L12 4.2l4.5 4.6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 15.5v2.2A2.8 2.8 0 0 0 7.3 20.5h9.4a2.8 2.8 0 0 0 2.8-2.8v-2.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Download({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 4.2v11" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M7.5 10.8L12 15.4l4.5-4.6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 15.5v2.2A2.8 2.8 0 0 0 7.3 20.5h9.4a2.8 2.8 0 0 0 2.8-2.8v-2.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27HardDrive({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.2 13.5l2.2-6.8A2.4 2.4 0 0 1 8.7 5h6.6a2.4 2.4 0 0 1 2.3 1.7l2.2 6.8"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="3.2"
        y="13"
        width="17.6"
        height="6.2"
        rx="2.4"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="16.8" cy="16.1" r="1.15" fill="currentColor" />
      <path d="M6.8 16.1h4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Calendar({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
      <path d="M3.5 10h17" stroke="currentColor" strokeWidth="2" />
      <path d="M8 3.2v3.3M16 3.2v3.3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="8.5" cy="14" r="1.15" fill="currentColor" />
      <circle cx="12" cy="14" r="1.15" fill="currentColor" />
      <circle cx="15.5" cy="14" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function IOS27ArrowUpRight({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.2 15.8L15.8 8.2M9.5 8.2h6.3v6.3" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IOS27ArrowDownRight({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.2 8.2l7.6 7.6M15.8 9.5v6.3H9.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IOS27ArrowDownLeft({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.16" />
      <path d="M15.8 8.2l-7.6 7.6M14.5 15.8H8.2V9.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IOS27ArrowLeftRight({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.5 8.5h14.5m0 0l-3.4-3.4m3.4 3.4l-3.4 3.4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 15.5H5m0 0l3.4-3.4M5 15.5l3.4 3.4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27UserRound({ className = 'w-4 h-4', strokeWidth = 1.8 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="8.2" r="4.1" fill="currentColor" fillOpacity="0.88" stroke="currentColor" strokeWidth={strokeWidth * 0.4} />
      <path
        d="M4.5 19.8c0-3.8 3.3-6.4 7.5-6.4s7.5 2.6 7.5 6.4"
        fill="currentColor"
        fillOpacity="0.88"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.4}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IOS27Wallet({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.8" y="6" width="18.4" height="13.5" rx="3.8" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M5 6V5.2A2.2 2.2 0 0 1 7.2 3h9.6A2.2 2.2 0 0 1 19 5.2V6" stroke="currentColor" strokeWidth="2" />
      <rect x="14.5" y="10.5" width="6.7" height="4.5" rx="1.8" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16.8" cy="12.75" r="1" fill="currentColor" />
    </svg>
  );
}

export function IOS27Landmark({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.2l8.5 4.6H3.5L12 3.2z"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M6 10.5v6.5M10 10.5v6.5M14 10.5v6.5M18 10.5v6.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M3.5 19.8h17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27PiggyBank({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M19.5 11.5c0-3.6-3.1-6.2-7.3-6.2-3.8 0-6.8 2.2-7.3 5.2H3.2v3h1.7c.4 1.6 1.5 2.9 3 3.7V20h2.6v-2h3.5v2h2.6v-2.6c1.8-1 2.9-2.8 2.9-5.9z"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M10.2 8.2h3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="15.8" cy="10.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function IOS27Building({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4.5" y="3.5" width="11" height="17" rx="2.5" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 9.5h2.8a1.7 1.7 0 0 1 1.7 1.7v9.3h-4.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M8 7.5h1.5M11.5 7.5H13M8 11h1.5M11.5 11H13M9.5 20.5v-4h2v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27CreditCard({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.8" y="5.2" width="18.4" height="13.6" rx="3.4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path d="M2.8 9.8h18.4" stroke="currentColor" strokeWidth="2.3" />
      <rect x="6" y="13.2" width="4.8" height="2.4" rx="1" fill="currentColor" />
    </svg>
  );
}

export function IOS27Banknote({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.8" y="6" width="18.4" height="12" rx="3.2" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="2.8" fill="currentColor" fillOpacity="0.38" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="6.2" cy="12" r="1" fill="currentColor" />
      <circle cx="17.8" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

export function IOS27History({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4.2 12a7.8 7.8 0 1 0 2.3-5.5L4 9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 4.8V9h4.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8.2v4.1l2.8 1.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IOS27Sliders({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="9" cy="7" r="2.4" fill="currentColor" />
      <circle cx="15.5" cy="12" r="2.4" fill="currentColor" />
      <circle cx="10.5" cy="17" r="2.4" fill="currentColor" />
    </svg>
  );
}

export function IOS27RotateCcw({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 11.5a7.8 7.8 0 1 0 2.2-5.4L4 8.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 4.5v4.3h4.3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IOS27Play({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7.5 5.4c0-1.1 1.2-1.8 2.2-1.2l9.5 6.1c.9.6.9 1.9 0 2.5l-9.5 6.1c-1 .6-2.2-.1-2.2-1.2V5.4z"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27Send({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M20.5 3.8L3.7 10.6c-.9.4-.8 1.7.1 2l6.6 2.1 2.1 6.6c.3.9 1.6 1 2 .1l6-17.6z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M10.4 14.7l9.8-10.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27Star({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.2l2.65 5.36 5.92.86-4.28 4.18 1.01 5.9L12 16.71l-5.3 2.79 1.01-5.9-4.28-4.18 5.92-.86L12 3.2z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27Sun({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IOS27Moon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M19.8 14.3A8 8 0 0 1 9.7 4.2a8.2 8.2 0 1 0 10.1 10.1z"
        fill="currentColor"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27Camera({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.2 8.2A2.4 2.4 0 0 1 6.6 5.8h1.8l1.2-1.9A1.8 1.8 0 0 1 11.1 3h1.8a1.8 1.8 0 0 1 1.5.9l1.2 1.9h1.8a2.4 2.4 0 0 1 2.4 2.4v8.4a2.4 2.4 0 0 1-2.4 2.4H6.6a2.4 2.4 0 0 1-2.4-2.4V8.2z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.5" r="3.4" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  );
}

export function IOS27Lock({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7.5 10.5V7.8a4.5 4.5 0 0 1 9 0v2.7"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <rect
        x="4.5"
        y="10.2"
        width="15"
        height="10.8"
        rx="3.2"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="15.2" r="1.4" fill="currentColor" />
      <path d="M12 16.5v1.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27KeyRound({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="8.5"
        cy="12"
        r="4.5"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="7.4" cy="12" r="1.1" fill="currentColor" />
      <path
        d="M13 12h7.5M17.5 12v3M20.2 12v2.4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27Fingerprint({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.5a8.5 8.5 0 0 0-8.2 6.3M18.2 6.3A8.5 8.5 0 0 1 20.5 12"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M6.6 9.8a5.6 5.6 0 0 1 10.8 0v2.4c0 3.2-1.2 6-3.2 8"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M9.3 10.2a2.8 2.8 0 0 1 5.4 0v2.1c0 2.6-.9 5.1-2.5 7"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M12 10.5v2.2c0 2.1-.6 4.1-1.7 5.8"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M4.2 13.4c.1 2.2.8 4.2 2 5.9M6.8 12.8c.1 2.3.7 4.4 1.8 6.1"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IOS27ScanFace({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 8.5V6.5A2.5 2.5 0 0 1 6.5 4h2M15.5 4h2A2.5 2.5 0 0 1 20 6.5v2M20 15.5v2a2.5 2.5 0 0 1-2.5 2.5h-2M8.5 20h-2A2.5 2.5 0 0 1 4 17.5v-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M9 9.2v1.6M15 9.2v1.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M12 9.4v3.4l-1 .6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.8 15.4a4.2 4.2 0 0 0 6.4 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IOS27ShieldCheck({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3L4.5 6.2v5.4c0 4.6 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5.3 7.5-9.9V6.2L12 3z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 12.2l2.2 2.2 4.4-4.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IOS27Backspace({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M9.2 6h10.3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.2a2 2 0 0 1-1.5-.7L3 12l4.7-5.3A2 2 0 0 1 9.2 6z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 9.8l4.4 4.4M16.6 9.8l-4.4 4.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
