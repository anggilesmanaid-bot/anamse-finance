import React from 'react';
import {
  Home,
  LogIn,
  Plus,
  User,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import type { MainTab } from '../types/finance';

function TransactionReceiptIcon({ className, strokeWidth = 2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 3.5h15A1.5 1.5 0 0 1 21 5v14.2Q19.5 21.4 18 19.2T15 19.2T12 19.2T9 19.2T6 19.2T3 19.2V5A1.5 1.5 0 0 1 4.5 3.5Z" />
      <path d="m7 8 1.2 1.2 2.3-2.3" />
      <path d="M13 8h4" />
      <path d="m7 12 1.2 1.2 2.3-2.3" />
      <path d="M13 12h4" />
      <path d="m7 16 1.2 1.2 2.3-2.3" />
      <path d="M13 16h4" />
    </svg>
  );
}

function SolidHomeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.75 3.45a2 2 0 0 1 2.5 0l6.5 5.2A2 2 0 0 1 20.5 10.2V19a2 2 0 0 1-2 2h-4.25v-4.5a2.25 2.25 0 0 0-4.5 0V21H5.5a2 2 0 0 1-2-2v-8.8a2 2 0 0 1 .75-1.55l6.5-5.2Z"
      />
    </svg>
  );
}

const AVATAR_FALLBACK = '/src/assets/images/avatar_user_minimal_1797947967183.jpg';

const NAV_ITEMS: { key: MainTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'beranda', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
  { key: 'keuangan', label: 'Keuangan', shortLabel: 'Keuangan', icon: Wallet },
  { key: 'tambah', label: 'Tambah Transaksi', shortLabel: 'Tambah', icon: Plus },
  { key: 'histori', label: 'Transaksi', shortLabel: 'Transaksi', icon: TransactionReceiptIcon },
  { key: 'profil', label: 'Profil', shortLabel: 'Profil', icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeTab,
    setActiveTab,
    addTxModalOpen,
    profile,
    user,
    isGuestMode,
    signInGoogle,
  } = useFinance();

  const photoSrc = profile.photoURL || user?.photoURL || AVATAR_FALLBACK;

  return (
    <>
      <div aria-hidden="true" className="app-ambient-bg" />
      <div className="relative z-10 min-h-dvh bg-transparent text-[#1C1C1E] dark:text-[#F5F5F7] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-[236px] shrink-0 sticky top-0 h-dvh bg-[#0D0D0F] px-3.5 py-5">
        <button
          type="button"
          onClick={() => setActiveTab('beranda')}
          className="flex items-center gap-2 px-2 mb-7 text-left cursor-pointer group"
        >
          <span className="w-[32px] h-[20px] flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/logo_anamsel_transparent.png"
              alt="Logo Finance"
              className="w-full h-full object-contain select-none pointer-events-none"
            />
          </span>
          <span className="font-samsung-sharp text-[18px] font-bold tracking-tight text-[#F5F5F7] whitespace-nowrap shrink-0">
            Finance
          </span>
        </button>

        <nav className="flex flex-col gap-1 flex-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key || (item.key === 'tambah' && addTxModalOpen);
            if (item.key === 'tambah') {
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`mt-2 mb-2 flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer bg-gradient-to-br from-[#DD1922] via-[#9F0F16] to-[#6E0A0E] shadow-[0_6px_20px_rgba(159,15,22,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.28)] hover:brightness-110 active:scale-[0.96] ${
                    active ? 'ring-2 ring-white/50' : ''
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0 text-white" />
                  <span>{item.label}</span>
                </button>
              );
            }
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] ${
                  active
                    ? 'bg-white/[0.1] text-[#F5F5F7]'
                    : 'text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-white/[0.05]'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${active ? 'accent-text scale-105' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom user summary */}
        <div className="pt-4 border-t border-white/[0.08]">
          {isGuestMode ? (
            <button
              type="button"
              onClick={() => void signInGoogle()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Masuk Google</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('profil')}
              className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/[0.05] transition-colors text-left cursor-pointer"
            >
              <img
                src={photoSrc}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = AVATAR_FALLBACK;
                }}
                className="w-9 h-9 rounded-full object-cover bg-[#2C2C2E] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#F5F5F7] truncate">{profile.displayName}</p>
                <p className="text-xs text-[#8E8E93] truncate">{user?.email || 'Tersinkron'}</p>
              </div>
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Bar — 3 clean zones, single line */}
        <header className="sticky top-0 z-30 h-[50px] lg:h-[58px] apple-glass px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="lg:hidden w-[32px] h-[20px] flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/logo_anamsel_transparent.png"
                alt="Logo Finance"
                className="w-full h-full object-contain select-none pointer-events-none"
              />
            </span>
            <h1 className="font-samsung-sharp text-[17px] lg:text-[19px] font-bold tracking-tight text-[#F5F5F7] truncate whitespace-nowrap">
              Finance
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isGuestMode ? (
              <button
                type="button"
                onClick={() => void signInGoogle()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl accent-bg text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>Masuk</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('profil')}
                className="hidden sm:flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <img
                  src={photoSrc}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = AVATAR_FALLBACK;
                  }}
                  className="w-7 h-7 rounded-full object-cover bg-[#2C2C2E]"
                />
                <span className="text-xs font-medium text-[#F5F5F7] max-w-[120px] truncate">
                  {profile.displayName}
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 w-full max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Floating Liquid Glass Bottom Navbar */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-safe-float left-4 right-4 max-w-[344px] mx-auto z-40 rounded-full liquid-glass-nav overflow-hidden"
      >
        <div className="relative grid grid-cols-5 items-center h-[54px] p-[5px]">
          {/* Gliding iOS 27 Liquid Glass active pill */}
          <div aria-hidden="true" className="absolute inset-[5px] pointer-events-none">
            <div
              className={`w-1/5 h-full rounded-full liquid-glass-active-pill ios-nav-indicator ${
                addTxModalOpen ? 'opacity-0' : 'opacity-100'
              }`}
              style={{
                transform: `translate3d(${Math.max(
                  0,
                  NAV_ITEMS.findIndex((i) => i.key === activeTab)
                ) * 100}%, 0, 0)`,
              }}
            />
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key || (item.key === 'tambah' && addTxModalOpen);

            const renderNavIcon = () => {
              if (item.key === 'beranda' && active) {
                return <SolidHomeIcon className="w-[21px] h-[21px] text-[#1C1C1E] dark:text-white transition-transform duration-200 scale-105" />;
              }
              if (item.key === 'histori') {
                return (
                  <TransactionReceiptIcon
                    className={`w-[20px] h-[20px] transition-all duration-200 ${
                      active ? 'text-[#1C1C1E] dark:text-white scale-105' : 'text-[#6C6C70] dark:text-white/80'
                    }`}
                    strokeWidth={active ? 2.25 : 1.9}
                  />
                );
              }
              if (item.key === 'tambah') {
                return (
                  <Plus
                    className="w-[22px] h-[22px] text-white transition-transform duration-200"
                    strokeWidth={2.5}
                  />
                );
              }
              if (item.key === 'profil') {
                return (
                  <User
                    className={`w-[20px] h-[20px] transition-all duration-200 ${
                      active ? 'text-[#1C1C1E] dark:text-white scale-105' : 'text-[#6C6C70] dark:text-white/80'
                    }`}
                    fill={active ? 'currentColor' : 'none'}
                    strokeWidth={active ? 1.8 : 1.9}
                  />
                );
              }
              if (item.key === 'keuangan') {
                return (
                  <Wallet
                    className={`w-[20px] h-[20px] transition-all duration-200 ${
                      active ? 'text-[#1C1C1E] dark:text-white scale-105' : 'text-[#6C6C70] dark:text-white/80'
                    }`}
                    fill={active ? 'currentColor' : 'none'}
                    fillOpacity={active ? 0.2 : 0}
                    strokeWidth={active ? 2.2 : 1.9}
                  />
                );
              }
              return (
                <Icon
                  className={`w-[20px] h-[20px] transition-transform duration-200 ${
                    active ? 'text-[#1C1C1E] dark:text-white scale-105' : 'text-[#6C6C70] dark:text-white/80'
                  }`}
                />
              );
            };

            const isAdd = item.key === 'tambah';

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={`relative z-10 flex items-center justify-center h-[44px] min-w-[40px] rounded-full cursor-pointer transition-all duration-200 active:scale-[0.92] ${
                  isAdd
                    ? `bg-gradient-to-br from-[#DD1922] via-[#9F0F16] to-[#6E0A0E] text-white shadow-[0_4px_16px_rgba(159,15,22,0.48),inset_0_1px_0.5px_rgba(255,255,255,0.3)] hover:brightness-110 ${
                        active ? 'ring-2 ring-white/65' : ''
                      }`
                    : active
                      ? 'text-[#1C1C1E] dark:text-white'
                      : 'text-[#6C6C70] dark:text-white/80 hover:text-[#1C1C1E] dark:hover:text-white'
                }`}
              >
                {renderNavIcon()}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
    </>
  );
}
