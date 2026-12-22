import React from 'react';

export const CATEGORY_ICON_NAMES = [
  'Briefcase',
  'Laptop',
  'TrendingUp',
  'Wallet',
  'Utensils',
  'Coffee',
  'Car',
  'Zap',
  'ShoppingBag',
  'HeartPulse',
  'Film',
  'Home',
  'GraduationCap',
  'Plane',
  'Tag',
] as const;

/**
 * iOS 27 / SF Symbols 7 inspired Category Icons (duotone / hierarchical glass fill).
 */
export function CategoryIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Briefcase':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="7" width="18" height="13" rx="3.2" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
          <path d="M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M3 12.2h18" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.7" />
        </svg>
      );
    case 'Laptop':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4.5" width="16" height="11.5" rx="2.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
          <path d="M2.2 18.8h19.6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'TrendingUp':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 16.5l5.5-5.5 4 4 7.5-7.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 7.5h5v5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Wallet':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="6" width="18" height="13.5" rx="3.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
          <path d="M5.5 6V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="16.2" cy="12.8" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'Utensils':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6.5 3.5v6.2a2.8 2.8 0 0 0 2.8 2.8V20.5M6.5 3.5V9M9.3 3.5V9M12.1 3.5v6.2a2.8 2.8 0 0 1-2.8 2.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M17.5 3.5v17M17.5 3.5c-2 0-3 2-3 4.8s1 3.7 3 3.7" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Coffee':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 9h12v6.2a4.8 4.8 0 0 1-4.8 4.8H9.3a4.8 4.8 0 0 1-4.8-4.8V9z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
          <path d="M16.5 10h2a2.5 2.5 0 0 1 0 5h-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M8.5 3.8v2.4M12.5 3.8v2.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Car':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 11.2l1.8-4.5A2 2 0 0 1 8.7 5.5h6.6a2 2 0 0 1 1.9 1.2l1.8 4.5H5z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <rect x="3" y="11" width="18" height="6.5" rx="2.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" />
          <circle cx="7.2" cy="18.2" r="1.6" fill="currentColor" />
          <circle cx="16.8" cy="18.2" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'Zap':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M13.2 2.8L5.2 13.2h6.2l-1 8 8.4-10.6h-6.2l.6-7.8z"
            fill="currentColor"
            fillOpacity="0.34"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ShoppingBag':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 8h14l1 11.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2L5 8z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M8.8 8V6.2a3.2 3.2 0 0 1 6.4 0V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'HeartPulse':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20.5s-8.2-5-8.2-10.7C3.8 6.8 6.1 4.5 8.8 4.5c1.5 0 2.7.7 3.2 1.8.5-1.1 1.7-1.8 3.2-1.8 2.7 0 5 2.3 5 5.3 0 5.7-8.2 10.7-8.2 10.7z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M7.5 11.8h2.2l1.2-2.4 2 4.6 1.2-2.2h2.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Film':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="currentColor" fillOpacity="0.26" stroke="currentColor" strokeWidth="2" />
          <path d="M8 4.5v15M16 4.5v15M3.5 9.5h4.5M16 9.5h4.5M3.5 14.5h4.5M16 14.5h4.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'Home':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 10.5L12 3.8l8 6.7v8.3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8.3z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M9.8 20.8v-5.6a2.2 2.2 0 0 1 4.4 0v5.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'GraduationCap':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M2.8 9.5L12 4.8l9.2 4.7L12 14.2 2.8 9.5z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6.5 11.6v4.6c0 1.7 2.5 3.1 5.5 3.1s5.5-1.4 5.5-3.1v-4.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M21.2 9.5v5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Plane':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M20.5 3.5l-5.2 17-2.6-6.2-6.2-2.6 14-8.2z"
            fill="currentColor"
            fillOpacity="0.3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Tag':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 6a2 2 0 0 1 2-2h5.2c.6 0 1.2.2 1.6.7l7 7a2.2 2.2 0 0 1 0 3.1l-4.5 4.5a2.2 2.2 0 0 1-3.1 0l-7-7c-.5-.4-.7-1-.7-1.6V6z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" />
        </svg>
      );
  }
}

export function OneUICategoryBadge({
  iconName,
  color,
  sizeClass = 'w-10 h-10',
  iconClass = 'w-4 h-4',
}: {
  iconName: string;
  color: string;
  sizeClass?: string;
  iconClass?: string;
}) {
  return (
    <span
      className={`${sizeClass} relative overflow-hidden flex items-center justify-center shrink-0 text-white`}
      style={{
        borderRadius: '26.5%',
        background: `linear-gradient(155deg, ${color} 0%, ${color}C4 100%)`,
        border: '1px solid rgba(255, 255, 255, 0.34)',
        boxShadow: `0 6px 14px ${color}4D, inset 0 1px 1px rgba(255,255,255,0.62), inset 0 -1px 1.5px rgba(0,0,0,0.2)`,
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(150deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 40%, transparent 58%)',
        }}
      />
      <span
        className="relative z-10 flex items-center justify-center"
        style={{ filter: 'drop-shadow(0 1px 2.5px rgba(0, 0, 0, 0.25))' }}
      >
        <CategoryIcon name={iconName} className={iconClass} />
      </span>
    </span>
  );
}
