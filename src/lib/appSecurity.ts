export const SECURITY_STORAGE_KEY = 'arta_security_v1';

export interface AppSecurityConfig {
  pinHash: string;
  pinSalt: string;
  pinLength: number;
  touchIdEnabled: boolean;
  faceIdEnabled: boolean;
  webAuthnCredentialId: string;
  faceEnrolledMode?: 'camera' | 'hold';
  faceSignature?: number[];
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
    const sig = Array.isArray(parsed.faceSignature)
      ? parsed.faceSignature.filter((n) => typeof n === 'number' && Number.isFinite(n))
      : undefined;
    return {
      pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : '',
      pinSalt: typeof parsed.pinSalt === 'string' ? parsed.pinSalt : '',
      pinLength: 6,
      touchIdEnabled: Boolean(parsed.touchIdEnabled),
      faceIdEnabled: Boolean(parsed.faceIdEnabled),
      webAuthnCredentialId:
        typeof parsed.webAuthnCredentialId === 'string' ? parsed.webAuthnCredentialId : '',
      faceEnrolledMode:
        parsed.faceEnrolledMode === 'camera' || parsed.faceEnrolledMode === 'hold'
          ? parsed.faceEnrolledMode
          : undefined,
      faceSignature: sig && sig.length === 16 ? sig : undefined,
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

export async function createInAppBiometricToken(
  displayName: string,
  label: 'Touch ID' | 'Face ID'
): Promise<string> {
  const entropy = bytesToHex(createRandomBytes(16));
  const prefix = label === 'Face ID' ? 'app-face' : 'app-touch';
  const rawSeed = `${prefix}:${displayName || 'finance'}:${entropy}`;
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(rawSeed)
    );
    return `${prefix}:${bufferToBase64Url(digest)}`;
  }
  return `${prefix}:${entropy}`;
}

export interface FaceFrameAnalysis {
  ok: boolean;
  reason?: string;
  signature: number[];
}

/**
 * Samples the center region of a video element into a 4x4 normalized luminance
 * signature and verifies there is visible lighting/contrast (not covered/black).
 */
export function analyzeCameraFaceFrame(video: HTMLVideoElement): FaceFrameAnalysis {
  if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return {
      ok: false,
      reason: 'Kamera masih memuat tampilan wajah. Tunggu sebentar...',
      signature: [],
    };
  }

  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { ok: false, reason: 'Tidak dapat memproses gambar kamera.', signature: [] };
  }

  // Crop central square region where user's face is framed
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cropSide = Math.min(vw, vh) * 0.65;
  const sx = (vw - cropSide) / 2;
  const sy = (vh - cropSide) / 2;
  ctx.drawImage(video, sx, sy, cropSide, cropSide, 0, 0, size, size);

  const img = ctx.getImageData(0, 0, size, size).data;
  const lumas = new Float32Array(size * size);
  let sum = 0;
  for (let i = 0; i < size * size; i += 1) {
    const offset = i * 4;
    const y = 0.299 * img[offset] + 0.587 * img[offset + 1] + 0.114 * img[offset + 2];
    lumas[i] = y;
    sum += y;
  }

  const avg = sum / (size * size);
  if (avg < 18) {
    return {
      ok: false,
      reason: 'Wajah tidak terlihat jelas. Pastikan kamera tidak tertutup dan cahaya cukup.',
      signature: [],
    };
  }

  let varianceSum = 0;
  for (let i = 0; i < lumas.length; i += 1) {
    const d = lumas[i] - avg;
    varianceSum += d * d;
  }
  const stdDev = Math.sqrt(varianceSum / lumas.length);
  if (stdDev < 5) {
    return {
      ok: false,
      reason: 'Objek wajah belum terdeteksi di dalam lingkaran kamera.',
      signature: [],
    };
  }

  // Build 4x4 block normalized luminance vector (16 values)
  const signature: number[] = [];
  for (let by = 0; by < 4; by += 1) {
    for (let bx = 0; bx < 4; bx += 1) {
      let blockSum = 0;
      for (let py = by * 8; py < (by + 1) * 8; py += 1) {
        for (let px = bx * 8; px < (bx + 1) * 8; px += 1) {
          blockSum += lumas[py * size + px];
        }
      }
      const blockAvg = blockSum / 64;
      signature.push(Number(Math.min(1, Math.max(0, blockAvg / 255)).toFixed(4)));
    }
  }

  return { ok: true, signature };
}

export function compareFaceSignatures(enrolled: number[], candidate: number[]): boolean {
  if (enrolled.length !== 16 || candidate.length !== 16) return true;
  let diffSum = 0;
  for (let i = 0; i < 16; i += 1) {
    diffSum += Math.abs(enrolled[i] - candidate[i]);
  }
  const meanDiff = diffSum / 16;
  return meanDiff < 0.36;
}
