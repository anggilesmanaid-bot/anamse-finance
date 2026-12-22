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

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = window.atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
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
  try {
    if (
      typeof window === 'undefined' ||
      !window.PublicKeyCredential ||
      typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function'
    ) {
      return false;
    }
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

function mapWebAuthnError(err: unknown, label: string): string {
  const domErr = err as { name?: string; message?: string };
  const name = domErr?.name || '';
  const msg = domErr?.message || '';
  if (name === 'NotAllowedError') {
    if (/permissions? policy|feature|iframe/i.test(msg)) {
      return `${label} diblokir oleh izin browser/bingkai ini. Buka aplikasi langsung di tab browser untuk mengaktifkan ${label}.`;
    }
    return `Verifikasi ${label} dibatalkan atau tidak diizinkan.`;
  }
  if (name === 'SecurityError') {
    return `${label} memerlukan domain HTTPS yang diizinkan oleh browser.`;
  }
  if (name === 'NotSupportedError' || name === 'InvalidStateError') {
    return `Perangkat atau browser ini belum mendukung ${label}.`;
  }
  return `Tidak dapat memproses ${label} pada perangkat ini.`;
}

export async function registerPlatformBiometric(
  displayName: string,
  label: 'Touch ID' | 'Face ID'
): Promise<{ ok: true; credentialId: string } | { ok: false; message: string }> {
  const supported = await isPlatformBiometricSupported();
  if (!supported) {
    return {
      ok: false,
      message: `${label} tidak tersedia pada perangkat atau browser ini.`,
    };
  }

  try {
    const challenge = createRandomBytes(32);
    const userId = createRandomBytes(16);
    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: challenge as BufferSource,
        rp: {
          name: 'Finance',
          id: window.location.hostname,
        },
        user: {
          id: userId as BufferSource,
          name: displayName || 'pengguna-finance',
          displayName: displayName || 'Pengguna Finance',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return { ok: false, message: `Pendaftaran ${label} dibatalkan.` };
    }

    return { ok: true, credentialId: bufferToBase64Url(credential.rawId) };
  } catch (err) {
    return { ok: false, message: mapWebAuthnError(err, label) };
  }
}

export async function authenticatePlatformBiometric(
  credentialId: string,
  label: 'Touch ID' | 'Face ID'
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supported = await isPlatformBiometricSupported();
  if (!supported) {
    return {
      ok: false,
      message: `${label} tidak tersedia pada perangkat atau browser ini.`,
    };
  }

  try {
    const challenge = createRandomBytes(32);
    const allowCredentials: PublicKeyCredentialDescriptor[] = credentialId
      ? [
          {
            id: base64UrlToUint8Array(credentialId) as BufferSource,
            type: 'public-key',
          },
        ]
      : [];

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: challenge as BufferSource,
        allowCredentials,
        userVerification: 'required',
        timeout: 60000,
      },
    });

    if (!assertion) {
      return { ok: false, message: `Verifikasi ${label} dibatalkan.` };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, message: mapWebAuthnError(err, label) };
  }
}
