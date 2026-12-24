import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  BellRing,
  CalendarClock,
  PieChart,
  Send,
  Target,
  Wallet,
} from 'lucide-react';
import { IOS27ArrowLeft, IOS27ChevronRight } from '../ui/IOS27Icon';
import { AppleOSSquircle } from '../ui/AppleOSIcon';
import { useFinance } from '../../context/FinanceContext';
import { useSmartNotifications } from '../NotificationsModal';
import {
  type DeviceNotificationPermission,
  type DeviceNotificationSettings,
  getDeviceNotificationPermission,
  readDeviceNotificationSettings,
  requestDeviceNotificationPermission,
  showDeviceNotification,
  writeDeviceNotificationSettings,
} from '../../lib/deviceNotifications';

export function NotificationsSettingsView({ onBack }: { onBack: () => void }) {
  const { openNotifications, showToast } = useFinance();
  const { notifications, unreadCount } = useSmartNotifications();

  const [settings, setSettings] = useState<DeviceNotificationSettings>(() =>
    readDeviceNotificationSettings()
  );
  const [permission, setPermission] = useState<DeviceNotificationPermission>(() =>
    getDeviceNotificationPermission()
  );
  const [requesting, setRequesting] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const syncPermissionState = useCallback(() => {
    const nextPerm = getDeviceNotificationPermission();
    setPermission(nextPerm);
    if (nextPerm === 'denied' || nextPerm === 'unsupported') {
      setSettings((prev) => {
        if (!prev.enabled) return prev;
        const updated = { ...prev, enabled: false };
        writeDeviceNotificationSettings(updated);
        return updated;
      });
    }
  }, []);

  useEffect(() => {
    syncPermissionState();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPermissionState();
      }
    };
    window.addEventListener('focus', syncPermissionState);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', syncPermissionState);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncPermissionState]);

  const updateSettings = (patch: Partial<DeviceNotificationSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      writeDeviceNotificationSettings(next);
      return next;
    });
  };

  const handleToggleDeviceNotifications = async () => {
    if (requesting) return;

    if (settings.enabled) {
      updateSettings({ enabled: false });
      showToast('Notifikasi perangkat dinonaktifkan', 'info');
      return;
    }

    const currentPerm = getDeviceNotificationPermission();
    setPermission(currentPerm);

    if (currentPerm === 'unsupported') {
      showToast('Browser atau perangkat ini belum mendukung notifikasi sistem.', 'error');
      return;
    }

    if (currentPerm === 'denied') {
      showToast('Izin notifikasi diblokir browser. Aktifkan lewat pengaturan situs perangkat.', 'error');
      return;
    }

    setRequesting(true);
    try {
      const result =
        currentPerm === 'granted'
          ? 'granted'
          : await requestDeviceNotificationPermission();
      setPermission(result);

      if (result === 'granted') {
        updateSettings({ enabled: true });
        showToast('Notifikasi perangkat berhasil diaktifkan', 'success');
        void showDeviceNotification({
          title: 'Notifikasi ANAMSEL Aktif',
          body: 'Pengingat tagihan jatuh tempo, transaksi rutin, dan anggaran kini akan dikirim ke perangkat Anda.',
          tag: 'anamsel-notif-enabled',
        });
      } else if (result === 'denied') {
        updateSettings({ enabled: false });
        showToast('Izin notifikasi ditolak pada perangkat.', 'error');
      } else {
        showToast('Permintaan izin notifikasi dibatalkan.', 'info');
      }
    } finally {
      setRequesting(false);
    }
  };

  const handleSendTestNotification = async () => {
    if (sendingTest) return;
    if (permission !== 'granted' || !settings.enabled) {
      showToast('Aktifkan notifikasi perangkat terlebih dahulu.', 'info');
      return;
    }
    setSendingTest(true);
    try {
      const ok = await showDeviceNotification({
        title: 'Tes Notifikasi Perangkat',
        body:
          notifications.length > 0
            ? `Ada ${notifications.length} pengingat aktif yang perlu diperhatikan hari ini.`
            : 'Notifikasi perangkat berfungsi dengan baik untuk pengingat keuangan Anda.',
        tag: `anamsel-test-${Date.now()}`,
      });
      if (ok) {
        showToast('Notifikasi tes dikirim ke perangkat', 'success');
      } else {
        showToast('Browser membatasi tampilan notifikasi pada mode pratinjau ini.', 'error');
      }
    } finally {
      setSendingTest(false);
    }
  };

  const isDeviceActive = settings.enabled && permission === 'granted';

  const statusLabel =
    permission === 'unsupported'
      ? 'Tidak Didukung'
      : permission === 'denied'
        ? 'Diblokir'
        : isDeviceActive
          ? 'Aktif'
          : 'Nonaktif';

  const statusBadgeClass =
    permission === 'denied' || permission === 'unsupported'
      ? 'bg-[#FF453A]/16 text-[#FF453A]'
      : isDeviceActive
        ? 'bg-[#30D158]/16 text-[#30D158]'
        : 'bg-white/[0.07] text-[#8E8E93]';

  const statusDescription =
    permission === 'unsupported'
      ? 'Browser atau tampilan saat ini tidak mendukung notifikasi perangkat.'
      : permission === 'denied'
        ? 'Izin notifikasi diblokir. Buka Pengaturan Situs di browser (ikon gembok di bilah alamat) lalu ubah Notifikasi ke Izinkan.'
        : isDeviceActive
          ? 'Perangkat siap menerima pengingat tagihan, utang, jadwal rutin, dan anggaran.'
          : 'Aktifkan untuk menerima pengingat penting langsung di perangkat Anda.';

  const preferenceItems: Array<{
    key: keyof Omit<DeviceNotificationSettings, 'enabled'>;
    label: string;
    subtitle: string;
    gradientFrom: string;
    gradientTo: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: 'dueBillsAndDebts',
      label: 'Jatuh Tempo Utang & Tagihan',
      subtitle: 'Pengingat cicilan, kartu kredit, utang & piutang mendekati tenggat',
      gradientFrom: '#FF6B6B',
      gradientTo: '#E0241A',
      Icon: Wallet,
    },
    {
      key: 'recurringSchedule',
      label: 'Jadwal Transaksi Rutin',
      subtitle: 'Pengingat pemasukan atau tagihan rutin yang segera jatuh tempo',
      gradientFrom: '#40C4DC',
      gradientTo: '#0A84FF',
      Icon: CalendarClock,
    },
    {
      key: 'budgetAlerts',
      label: 'Peringatan Anggaran',
      subtitle: 'Pemberitahuan saat pemakaian kategori mencapai 80% atau melebihi batas',
      gradientFrom: '#FFB340',
      gradientTo: '#FF8C00',
      Icon: PieChart,
    },
    {
      key: 'goalDeadlines',
      label: 'Tenggat Target Tabungan',
      subtitle: 'Pengingat target tabungan yang waktunya semakin dekat',
      gradientFrom: '#3CD065',
      gradientTo: '#24A148',
      Icon: Target,
    },
  ];

  return (
    <div key="subview-notifikasi" className="max-w-[540px] mx-auto space-y-5 pt-2 pb-6 ios-page-enter">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Profil"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] transition-colors cursor-pointer shrink-0"
          >
            <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-[#F5F5F7] truncate">
              Notifikasi
            </h1>
            <p className="text-xs text-[#8E8E93] truncate">
              Pengaturan notifikasi perangkat &amp; pengingat
            </p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${statusBadgeClass}`}>
          {statusLabel}
        </span>
      </div>

      {/* Status Card */}
      <section className="rounded-2xl bg-[#1C1C1E] border border-white/[0.08] p-4 flex items-start gap-3.5">
        <span
          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
            permission === 'denied' || permission === 'unsupported'
              ? 'bg-[#FF453A]/18 text-[#FF453A]'
              : isDeviceActive
                ? 'bg-[#30D158]/18 text-[#30D158]'
                : 'bg-white/[0.08] text-[#A1A1A6]'
          }`}
        >
          {permission === 'denied' || permission === 'unsupported' ? (
            <BellOff className="w-5 h-5" />
          ) : isDeviceActive ? (
            <BellRing className="w-5 h-5" />
          ) : (
            <Bell className="w-5 h-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#F5F5F7]">
            {isDeviceActive
              ? 'Notifikasi Perangkat Aktif'
              : permission === 'denied'
                ? 'Izin Notifikasi Diblokir Browser'
                : permission === 'unsupported'
                  ? 'Perangkat Tidak Mendukung'
                  : 'Notifikasi Perangkat Belum Aktif'}
          </p>
          <p className="text-xs text-[#8E8E93] mt-1 leading-relaxed">
            {statusDescription}
          </p>
        </div>
      </section>

      {/* Main Device Switch */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
          Izin Perangkat
        </h2>
        <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden divide-y divide-white/[0.08]">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <AppleOSSquircle gradientFrom="#FF453A" gradientTo="#D70015" sizeClass="w-[36px] h-[36px]">
              <Bell className="w-[18px] h-[18px]" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">
                Aktifkan Notifikasi Perangkat
              </p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {requesting
                  ? 'Meminta izin notifikasi dari perangkat...'
                  : isDeviceActive
                    ? 'Izin diberikan · Ketuk untuk menonaktifkan'
                    : 'Minta izin browser untuk menampilkan notifikasi'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDeviceActive}
              aria-label="Aktifkan Notifikasi Perangkat"
              disabled={requesting}
              onClick={() => void handleToggleDeviceNotifications()}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 cursor-pointer disabled:opacity-50 ${
                isDeviceActive ? 'bg-[#30D158] justify-end' : 'bg-[#3A3A3C] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>

          {permission === 'denied' && (
            <div className="px-4 py-3 bg-[#FF453A]/10 flex items-start gap-2.5 text-xs text-[#FF8A80]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#FF453A]" />
              <p className="leading-relaxed">
                Untuk mengizinkan kembali, ketuk ikon pengaturan/gembok di bilah alamat browser Anda, buka bagian{' '}
                <strong className="font-semibold text-[#F5F5F7]">Izin / Notifikasi</strong>, lalu pilih{' '}
                <strong className="font-semibold text-[#F5F5F7]">Izinkan</strong>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Granular Categories */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
          Jenis Pengingat
        </h2>
        <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden divide-y divide-white/[0.08]">
          {preferenceItems.map((item) => {
            const Icon = item.Icon;
            const checked = settings[item.key];
            return (
              <div key={item.key} className="flex items-center gap-3 px-4 py-3">
                <AppleOSSquircle
                  gradientFrom={item.gradientFrom}
                  gradientTo={item.gradientTo}
                  sizeClass="w-[36px] h-[36px]"
                >
                  <Icon className="w-[18px] h-[18px]" />
                </AppleOSSquircle>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-[#F5F5F7]">{item.label}</p>
                  <p className="text-xs text-[#8E8E93] mt-0.5 leading-snug">{item.subtitle}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.label}
                  onClick={() => updateSettings({ [item.key]: !checked })}
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 cursor-pointer ${
                    checked ? 'bg-[#30D158] justify-end' : 'bg-[#3A3A3C] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Actions: Test Notification & View Active Alerts */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
          Uji &amp; Daftar Pengingat
        </h2>
        <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden divide-y divide-white/[0.08]">
          <button
            type="button"
            disabled={sendingTest || !isDeviceActive}
            onClick={() => void handleSendTestNotification()}
            className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <AppleOSSquircle gradientFrom="#0A84FF" gradientTo="#0056B3" sizeClass="w-[36px] h-[36px]">
              <Send className="w-[17px] h-[17px]" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">
                {sendingTest ? 'Mengirim Tes Notifikasi...' : 'Kirim Tes Notifikasi'}
              </p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {isDeviceActive
                  ? 'Uji apakah notifikasi muncul di perangkat Anda sekarang'
                  : 'Aktifkan notifikasi perangkat di atas untuk menguji'}
              </p>
            </div>
            <IOS27ChevronRight className="w-4 h-4 text-[#8E8E93] shrink-0" />
          </button>

          <button
            type="button"
            onClick={openNotifications}
            className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors text-left cursor-pointer"
          >
            <AppleOSSquircle gradientFrom="#5856D6" gradientTo="#3634A3" sizeClass="w-[36px] h-[36px]">
              <BellRing className="w-[17px] h-[17px]" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">Buka Pusat Notifikasi</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {notifications.length > 0
                  ? `${notifications.length} pengingat aktif (${unreadCount} belum dibaca)`
                  : 'Belum ada pengingat mendesak saat ini'}
              </p>
            </div>
            <IOS27ChevronRight className="w-4 h-4 text-[#8E8E93] shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
}
