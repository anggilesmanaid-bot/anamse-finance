import React, { useEffect, useState } from 'react';
import {
  Bell,
  Home,
  LogIn,
  Plus,
  User,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import type { MainTab } from '../types/finance';
import { PWAInstallButton } from './ui/PWAInstallButton';
import { NotificationsPage, useSmartNotifications } from './NotificationsModal';
import { todayISO } from '../lib/format';
import {
  DEVICE_NOTIF_CHANGED_EVENT,
  getDeviceNotificationPermission,
  isSourceEnabledInDeviceNotifs,
  readDeviceNotificationSettings,
  readSentDeviceNotifMap,
  showDeviceNotification,
  writeSentDeviceNotifMap,
} from '../lib/deviceNotifications';
import avatarFallback from '../assets/images/avatar_user_minimal_1797947967183.jpg';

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

const AVATAR_FALLBACK = avatarFallback;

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
    notificationsOpen,
    openNotifications,
    closeNotifications,
  } = useFinance();

  const photoSrc = profile.photoURL || user?.photoURL || AVATAR_FALLBACK;
  const { notifications, unreadCount, readIds, markRead, markAllRead } = useSmartNotifications();
  const [deviceNotifSettings, setDeviceNotifSettings] = useState(() =>
    readDeviceNotificationSettings()
  );

  useEffect(() => {
    const sync = () => setDeviceNotifSettings(readDeviceNotificationSettings());
    window.addEventListener(DEVICE_NOTIF_CHANGED_EVENT, sync);
    return () => window.removeEventListener(DEVICE_NOTIF_CHANGED_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!deviceNotifSettings.enabled) return;
    if (getDeviceNotificationPermission() !== 'granted') return;

    const todayKey = todayISO();
    const sentToday = readSentDeviceNotifMap(todayKey);
    const pending = notifications.filter(
      (n) =>
        (n.severity === 'urgent' || n.severity === 'warning') &&
        !readIds.has(n.id) &&
        !sentToday.has(n.id) &&
        isSourceEnabledInDeviceNotifs(n.source, deviceNotifSettings)
    );

    if (pending.length === 0) return;

    const toSend = pending.slice(0, 3);
    toSend.forEach((n) => {
      sentToday.add(n.id);
      void showDeviceNotification({
        title: n.title,
        body: `${n.badgeText} · ${n.subtitle}`,
        tag: n.id,
      });
    });
    writeSentDeviceNotifMap(todayKey, sentToday);
  }, [notifications, readIds, deviceNotifSettings]);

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
          <img
            src="/assets/aistudio/logo_anamsel_transparent.png"
            alt="Logo ANAMSEL"
            className="h-[26px] w-auto object-contain shrink-0 select-none pointer-events-none"
          />
          <span className="flex flex-col justify-center gap-[1.5px] min-w-0">
            <img
              src="/assets/aistudio/Salinan_dari_COMING_2_829f2b0c.PNG"
              alt="ANAMSEL"
              className="h-[17px] w-auto object-contain object-left invert dark:invert-0 select-none pointer-events-none"
            />
            <span className="font-samsung-sharp text-[8px] font-semibold tracking-[0.34em] uppercase text-[#1C1C1E]/80 dark:text-white/80 leading-none whitespace-nowrap pl-[2px]">
              FINANCE
            </span>
          </span>
        </button>

        <nav className="flex flex-col gap-1 flex-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !notificationsOpen && (activeTab === item.key || (item.key === 'tambah' && addTxModalOpen));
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
                  <Icon className={`w-[18px] h-[18px] shrink-0 text-white transition-transform duration-200 ${active ? 'scale-[1.15]' : ''}`} />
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
                    ? 'text-[#FF3B30]'
                    : 'text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-white/[0.05]'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${active ? 'text-[#FF3B30] scale-[1.15]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom user summary */}
        <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
          <PWAInstallButton variant="sidebar" />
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
        {/* Compact Top Bar — clears device status bar / notch when installed on iOS & Android */}
        <header className="sticky top-0 z-30 apple-glass pt-safe">
          <div className="h-[50px] lg:h-[58px] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 min-w-0 min-h-[28.5px] shrink-0">
              <img
                src="/assets/aistudio/logo_anamsel_transparent.png"
                alt="Logo ANAMSEL"
                className="lg:hidden h-[20px] sm:h-[22px] w-auto object-contain shrink-0 select-none pointer-events-none"
              />
              <h1 className="flex flex-col justify-center gap-[1.5px] min-w-0">
                <img
                  src="/assets/aistudio/Salinan_dari_COMING_2_829f2b0c.PNG"
                  alt="ANAMSEL"
                  className="h-[14px] sm:h-[15px] w-auto object-contain object-left invert dark:invert-0 select-none pointer-events-none"
                />
                <span className="font-samsung-sharp text-[7.5px] sm:text-[8px] font-semibold tracking-[0.34em] uppercase text-[#1C1C1E]/80 dark:text-white/80 leading-none whitespace-nowrap pl-[2px]">
                  FINANCE
                </span>
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton variant="header" />
              <button
                type="button"
                onClick={() => (notificationsOpen ? closeNotifications() : openNotifications())}
                aria-label={unreadCount > 0 ? `Notifikasi (${unreadCount} belum dibaca)` : 'Notifikasi'}
                aria-current={notificationsOpen ? 'page' : undefined}
                title="Notifikasi"
                className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-[0.94] ${
                  notificationsOpen
                    ? 'accent-bg text-white shadow-[0_4px_12px_rgba(221,25,34,0.35)]'
                    : 'bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/[0.07] dark:hover:bg-white/[0.13] text-[#1C1C1E] dark:text-[#F5F5F7]'
                }`}
              >
                <Bell className="w-[17px] h-[17px]" />
                {unreadCount > 0 && !notificationsOpen && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF3B30] text-white text-[9.5px] font-bold flex items-center justify-center leading-none tabular-nums shadow-[0_2px_6px_rgba(255,59,48,0.45)]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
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
                  aria-label={profile.displayName || 'Profil'}
                  title={profile.displayName || 'Profil'}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden p-0 transition-transform duration-200 cursor-pointer shrink-0 active:scale-[0.94] hover:brightness-105 ${
                    !notificationsOpen && activeTab === 'profil'
                      ? 'ring-2 ring-[#FF3B30] ring-offset-1 ring-offset-transparent'
                      : 'ring-1 ring-black/10 dark:ring-white/15'
                  }`}
                >
                  <img
                    src={photoSrc}
                    alt={profile.displayName || 'Profil'}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = AVATAR_FALLBACK;
                    }}
                    className="w-full h-full object-cover bg-[#2C2C2E]"
                  />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 w-full max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-6 pb-[calc(6.75rem+env(safe-area-inset-bottom,0px))] lg:pb-10">
          {notificationsOpen ? (
            <NotificationsPage
              onBack={closeNotifications}
              notifications={notifications}
              unreadCount={unreadCount}
              readIds={readIds}
              onMarkRead={markRead}
              onMarkAllRead={markAllRead}
            />
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Floating Liquid Glass Bottom Navbar */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-safe-float left-4 right-4 max-w-[344px] mx-auto z-40 rounded-full liquid-glass-nav overflow-hidden"
      >
        <div className="relative grid grid-cols-5 items-center h-[62px] p-[5px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !notificationsOpen && (activeTab === item.key || (item.key === 'tambah' && addTxModalOpen));

            const renderNavIcon = () => {
              if (item.key === 'beranda' && active) {
                return <SolidHomeIcon className="w-[21px] h-[21px] text-[#FF3B30] transition-all duration-200 scale-[1.16]" />;
              }
              if (item.key === 'histori') {
                return (
                  <TransactionReceiptIcon
                    className={`w-[20px] h-[20px] transition-all duration-200 ${
                      active ? 'text-[#FF3B30] scale-[1.16]' : 'text-[#6C6C70] dark:text-white/80'
                    }`}
                    strokeWidth={active ? 2.25 : 1.9}
                  />
                );
              }
              if (item.key === 'tambah') {
                return (
                  <Plus
                    className={`w-[22px] h-[22px] text-white transition-transform duration-200 ${
                      active ? 'scale-[1.14]' : ''
                    }`}
                    strokeWidth={2.5}
                  />
                );
              }
              if (item.key === 'profil') {
                return (
                  <User
                    className={`w-[20px] h-[20px] transition-all duration-200 ${
                      active ? 'text-[#FF3B30] scale-[1.16]' : 'text-[#6C6C70] dark:text-white/80'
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
                      active ? 'text-[#FF3B30] scale-[1.16]' : 'text-[#6C6C70] dark:text-white/80'
                    }`}
                    fill={active ? 'currentColor' : 'none'}
                    fillOpacity={active ? 0.18 : 0}
                    strokeWidth={active ? 2.2 : 1.9}
                  />
                );
              }
              return (
                <Icon
                  className={`w-[20px] h-[20px] transition-all duration-200 ${
                    active ? 'text-[#FF3B30] scale-[1.16]' : 'text-[#6C6C70] dark:text-white/80'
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
                className={`relative z-10 flex items-center justify-center h-[52px] min-w-[40px] rounded-full cursor-pointer transition-all duration-200 active:scale-[0.92] ${
                  isAdd
                    ? `bg-gradient-to-br from-[#DD1922] via-[#9F0F16] to-[#6E0A0E] text-white shadow-[0_4px_16px_rgba(159,15,22,0.48),inset_0_1px_0.5px_rgba(255,255,255,0.3)] hover:brightness-110 ${
                        active ? 'ring-2 ring-white/65' : ''
                      }`
                    : active
                      ? 'text-[#FF3B30]'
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
