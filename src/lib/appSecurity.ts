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

export function isRealWebAuthnCredentialId(id?: string | null): boolean {
  return Boolean(id && !id.startsWith('app-face:') && !id.startsWith('app-touch:'));
}

export function readSecurityConfig(): AppSecurityConfig {
  try {
    const raw = window.localStorage.getItem(SECURITY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AppSecurityConfig>;
    const rawCredId =
      typeof parsed.webAuthnCredentialId === 'string' ? parsed.webAuthnCredentialId : '';
    const hasRealCred = isRealWebAuthnCredentialId(rawCredId);
    return {
      pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : '',
      pinSalt: typeof parsed.pinSalt === 'string' ? parsed.pinSalt : '',
      pinLength: 6,
      touchIdEnabled: hasRealCred ? Boolean(parsed.touchIdEnabled) : false,
      faceIdEnabled: hasRealCred ? Boolean(parsed.faceIdEnabled) : false,
      webAuthnCredentialId: hasRealCred ? rawCredId : '',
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

function base64UrlToUint8Array(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (base64.length % 4)) % 4;
  const padded = base64 + '='.repeat(padLen);
  const binary = window.atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function createRandomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(length);
  const bytes = new Uint8Array(buffer);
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
  if (typeof window === 'undefined') return false;
  if (!window.PublicKeyCredential || !navigator.credentials?.create || !navigator.credentials?.get) {
    return false;
  }
  try {
    if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return true;
  } catch {
    return false;
  }
}

function isRunningInsideIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function mapWebAuthnError(err: unknown, label: 'Touch ID' | 'Face ID', isRegistration: boolean): string {
  const name = (err as { name?: string })?.name || '';
  if (name === 'SecurityError' || (isRunningInsideIframe() && (name === 'NotAllowedError' || name === 'SecurityError'))) {
    return `Sensor ${label} tidak dapat diakses di dalam jendela pratinjau. Buka aplikasi langsung di browser atau instal aplikasi ke perangkat untuk memakai sensor asli.`;
  }
  if (name === 'NotAllowedError' || name === 'AbortError') {
    return isRegistration
      ? `Aktivasi ${label} dibatalkan atau waktu pemindaian habis.`
      : `Verifikasi ${label} dibatalkan atau gagal dikenali.`;
  }
  if (name === 'NotSupportedError') {
    return `Perangkat atau browser ini belum mendukung sensor ${label}.`;
  }
  if (name === 'InvalidStateError') {
    return `${label} sudah terdaftar pada perangkat ini.`;
  }
  return isRegistration
    ? `Gagal mengaktifkan sensor ${label} pada perangkat ini.`
    : `Gagal memverifikasi ${label}. Silakan coba lagi atau gunakan PIN.`;
}

export async function registerPlatformBiometric(
  displayName: string,
  label: 'Touch ID' | 'Face ID'
): Promise<{ ok: true; credentialId: string } | { ok: false; message: string }> {
  const supported = await isPlatformBiometricSupported();
  if (!supported) {
    return {
      ok: false,
      message: `Sensor ${label} tidak tersedia pada perangkat atau browser ini.`,
    };
  }

  try {
    const cleanName = (displayName || 'pengguna').trim();
    const publicKey: PublicKeyCredentialCreationOptions = {
      challenge: createRandomBytes(32),
      rp: {
        name: 'ANAMSEL Finance',
        id: window.location.hostname,
      },
      user: {
        id: createRandomBytes(16),
        name: cleanName,
        displayName: cleanName,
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
    };

    const credential = (await navigator.credentials.create({
      publicKey,
    })) as PublicKeyCredential | null;

    if (!credential || !credential.rawId || credential.rawId.byteLength === 0) {
      return {
        ok: false,
        message: `Sensor ${label} tidak mengembalikan kredensial yang valid.`,
      };
    }

    return {
      ok: true,
      credentialId: bufferToBase64Url(credential.rawId),
    };
  } catch (err) {
    return {
      ok: false,
      message: mapWebAuthnError(err, label, true),
    };
  }
}

export async function authenticatePlatformBiometric(
  credentialId: string,
  label: 'Touch ID' | 'Face ID'
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!isRealWebAuthnCredentialId(credentialId)) {
    return {
      ok: false,
      message: `Sensor ${label} belum terdaftar pada perangkat ini. Aktifkan ulang di Masuk & Keamanan atau gunakan PIN.`,
    };
  }

  const supported = await isPlatformBiometricSupported();
  if (!supported) {
    return {
      ok: false,
      message: `Sensor ${label} tidak tersedia pada perangkat ini. Silakan gunakan PIN.`,
    };
  }

  try {
    const publicKey: PublicKeyCredentialRequestOptions = {
      challenge: createRandomBytes(32),
      rpId: window.location.hostname,
      allowCredentials: [
        {
          type: 'public-key',
          id: base64UrlToUint8Array(credentialId),
          transports: ['internal'],
        },
      ],
      userVerification: 'required',
      timeout: 60000,
    };

    const assertion = (await navigator.credentials.get({
      publicKey,
    })) as PublicKeyCredential | null;

    if (!assertion || !assertion.rawId || assertion.rawId.byteLength === 0) {
      return {
        ok: false,
        message: `Verifikasi ${label} gagal. Silakan coba lagi atau gunakan PIN.`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: mapWebAuthnError(err, label, false),
    };
  }
}
