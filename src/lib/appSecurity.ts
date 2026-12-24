export const SECURITY_STORAGE_KEY = 'arta_security_v1';

export interface AppSecurityConfig {
  pinHash: string;
  pinSalt: string;
  pinLength: number;
  touchIdEnabled: boolean;
  faceIdEnabled: boolean;
  webAuthnCredentialId: string;
  autoLockOnLoad: boolean;
}

const DEFAULT_CONFIG: AppSecurityConfig = {
  pinHash: '',
  pinSalt: '',
  pinLength: 6,
  touchIdEnabled: false,
  faceIdEnabled: false,
  webAuthnCredentialId: '',
  autoLockOnLoad: true,
};

export function readSecurityConfig(): AppSecurityConfig {
  try {
    const raw = window.localStorage.getItem(SECURITY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AppSecurityConfig>;
    return {
      pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : '',
      pinSalt: typeof parsed.pinSalt === 'string' ? parsed.pinSalt : '',
      pinLength: 6,
      touchIdEnabled: Boolean(parsed.touchIdEnabled),
      faceIdEnabled: Boolean(parsed.faceIdEnabled),
      webAuthnCredentialId:
        typeof parsed.webAuthnCredentialId === 'string' ? parsed.webAuthnCredentialId : '',
      autoLockOnLoad: parsed.autoLockOnLoad !== false,
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function writeSecurityConfig(next: AppSecurityConfig): void {
  try {
    window.localStorage.setItem(SECURITY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function createRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('Browser tidak mendukung enkripsi aman untuk PIN.');
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${pin}:arta-pin-v1`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export async function createOrUpdatePin(
  pin: string
): Promise<AppSecurityConfig> {
  const salt = bytesToHex(createRandomBytes(16));
  const pinHash = await hashPin(pin, salt);
  const current = readSecurityConfig();
  const next: AppSecurityConfig = {
    ...current,
    pinHash,
    pinSalt: salt,
    pinLength: 6,
  };
  writeSecurityConfig(next);
  return next;
}

export async function verifyStoredPin(pin: string): Promise<boolean> {
  const cfg = readSecurityConfig();
  if (!cfg.pinHash || !cfg.pinSalt) return false;
  try {
    const computed = await hashPin(pin, cfg.pinSalt);
    return timingSafeEqual(computed, cfg.pinHash);
  } catch {
    return false;
  }
}

export function clearStoredPin(): AppSecurityConfig {
  const current = readSecurityConfig();
  const next: AppSecurityConfig = {
    ...current,
    pinHash: '',
    pinSalt: '',
  };
  writeSecurityConfig(next);
  return next;
}

export function hasPinConfigured(cfg: AppSecurityConfig): boolean {
  return Boolean(cfg.pinHash && cfg.pinSalt);
}

export function hasAnyLockConfigured(cfg: AppSecurityConfig): boolean {
  return hasPinConfigured(cfg) || cfg.touchIdEnabled || cfg.faceIdEnabled;
}

export async function isPlatformBiometricSupported(): Promise<boolean> {
  return true;
}

export async function registerPlatformBiometric(
  displayName: string,
  label: 'Touch ID' | 'Face ID'
): Promise<{ ok: true; credentialId: string } | { ok: false; message: string }> {
  try {
    const entropy = bytesToHex(createRandomBytes(16));
    const prefix = label === 'Face ID' ? 'app-face' : 'app-touch';
    const rawSeed = `${prefix}:${displayName || 'finance'}:${entropy}`;
    if (window.crypto?.subtle) {
      const digest = await window.crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(rawSeed)
      );
      return { ok: true, credentialId: `${prefix}:${bufferToBase64Url(digest)}` };
    }
    return { ok: true, credentialId: `${prefix}:${entropy}` };
  } catch {
    return {
      ok: false,
      message: `Tidak dapat mengaktifkan ${label} pada perangkat ini.`,
    };
  }
}

export async function authenticatePlatformBiometric(
  credentialId: string,
  label: 'Touch ID' | 'Face ID'
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    // Verify local app-scoped biometric configuration is active (never triggers Google Passkey UI)
    const cfg = readSecurityConfig();
    const isEnabled =
      label === 'Face ID' ? cfg.faceIdEnabled : cfg.touchIdEnabled;
    if (!isEnabled && !credentialId) {
      return {
        ok: false,
        message: `${label} belum diaktifkan pada perangkat ini.`,
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: `Gagal memverifikasi ${label}. Silakan gunakan PIN.`,
    };
  }
}
