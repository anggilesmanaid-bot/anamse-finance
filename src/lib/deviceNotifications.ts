import type { NotificationSource } from '../components/NotificationsModal';

export const DEVICE_NOTIF_SETTINGS_KEY = 'anamsel_device_notifications_v1';
const SENT_DEVICE_NOTIFS_KEY = 'anamsel_sent_device_notifs_v1';
export const DEVICE_NOTIF_CHANGED_EVENT = 'anamsel:device-notif-changed';

export type DeviceNotificationPermission = NotificationPermission | 'unsupported';

export interface DeviceNotificationSettings {
  enabled: boolean;
  dueBillsAndDebts: boolean;
  recurringSchedule: boolean;
  budgetAlerts: boolean;
  goalDeadlines: boolean;
}

const DEFAULT_DEVICE_NOTIF_SETTINGS: DeviceNotificationSettings = {
  enabled: false,
  dueBillsAndDebts: true,
  recurringSchedule: true,
  budgetAlerts: true,
  goalDeadlines: true,
};

export function isDeviceNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getDeviceNotificationPermission(): DeviceNotificationPermission {
  if (!isDeviceNotificationSupported()) return 'unsupported';
  return window.Notification.permission;
}

export function readDeviceNotificationSettings(): DeviceNotificationSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_DEVICE_NOTIF_SETTINGS };
  try {
    const raw = window.localStorage.getItem(DEVICE_NOTIF_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_DEVICE_NOTIF_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<DeviceNotificationSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      dueBillsAndDebts: parsed.dueBillsAndDebts !== false,
      recurringSchedule: parsed.recurringSchedule !== false,
      budgetAlerts: parsed.budgetAlerts !== false,
      goalDeadlines: parsed.goalDeadlines !== false,
    };
  } catch {
    return { ...DEFAULT_DEVICE_NOTIF_SETTINGS };
  }
}

export function writeDeviceNotificationSettings(next: DeviceNotificationSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEVICE_NOTIF_SETTINGS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(DEVICE_NOTIF_CHANGED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export async function requestDeviceNotificationPermission(): Promise<DeviceNotificationPermission> {
  if (!isDeviceNotificationSupported()) return 'unsupported';
  if (window.Notification.permission === 'granted') return 'granted';
  try {
    const result = await window.Notification.requestPermission();
    return result;
  } catch {
    return window.Notification.permission;
  }
}

export async function showDeviceNotification(options: {
  title: string;
  body: string;
  tag?: string;
}): Promise<boolean> {
  if (!isDeviceNotificationSupported() || window.Notification.permission !== 'granted') {
    return false;
  }

  const icon = '/assets/aistudio/logo_anamsel_transparent.png';
  try {
    const notif = new window.Notification(options.title, {
      body: options.body,
      tag: options.tag,
      icon,
      badge: icon,
    });
    notif.onclick = () => {
      try {
        window.focus();
        notif.close();
      } catch {
        // ignore focus errors
      }
    };
    return true;
  } catch {
    // Fallback for mobile browsers (e.g. Android Chrome) that require ServiceWorkerRegistration
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          await reg.showNotification(options.title, {
            body: options.body,
            tag: options.tag,
            icon,
            badge: icon,
          });
          return true;
        }
      }
    } catch {
      // ignore SW fallback failure
    }
    return false;
  }
}

export function isSourceEnabledInDeviceNotifs(
  source: NotificationSource,
  settings: DeviceNotificationSettings
): boolean {
  if (!settings.enabled) return false;
  switch (source) {
    case 'debt':
    case 'liability':
      return settings.dueBillsAndDebts;
    case 'recurring':
      return settings.recurringSchedule;
    case 'budget':
      return settings.budgetAlerts;
    case 'goal':
      return settings.goalDeadlines;
    default:
      return true;
  }
}

export function readSentDeviceNotifMap(todayKey: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(SENT_DEVICE_NOTIFS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as { date?: string; ids?: unknown };
    if (parsed.date !== todayKey || !Array.isArray(parsed.ids)) {
      return new Set();
    }
    return new Set(parsed.ids.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function writeSentDeviceNotifMap(todayKey: string, ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SENT_DEVICE_NOTIFS_KEY,
      JSON.stringify({
        date: todayKey,
        ids: Array.from(ids).slice(-120),
      })
    );
  } catch {
    // Ignore storage errors
  }
}
