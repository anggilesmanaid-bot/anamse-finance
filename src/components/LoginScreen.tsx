import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  IOS27Camera,
  IOS27Check,
  IOS27Fingerprint,
  IOS27Lock,
  IOS27Moon,
  IOS27ScanFace,
  IOS27Sun,
  IOS27X,
} from './ui/IOS27Icon';
import { PinKeypad } from './ui/PinKeypad';
import { useFinance } from '../context/FinanceContext';
import { TEMP_PREVIEW_PIN, useSecurity } from '../context/SecurityContext';
import {
  analyzeCameraFaceFrame,
  compareFaceSignatures,
  verifyStoredPin,
} from '../lib/appSecurity';
import mascotLightIdleUrl from '../assets/images/mascot_light_idle_cutout.png';
import mascotLightBlinkUrl from '../assets/images/mascot_light_blink_cutout.png';
import mascotDarkIdleUrl from '../assets/images/mascot_dark_idle_cutout.png';
import mascotDarkBlinkUrl from '../assets/images/mascot_dark_blink_cutout.png';

type AuthPopupMode = 'none' | 'pin' | 'face' | 'touch';
type MascotPose = 'idle' | 'blink';
type EditableTargetId = 'mascot' | 'copy' | 'arch';

interface ObjectTransform {
  x: number;
  y: number;
  scale: number;
}

interface LoginStageLayout {
  mascot: ObjectTransform;
  copy: ObjectTransform;
  arch: ObjectTransform;
}

const LOGIN_LAYOUT_STORAGE_KEY = 'anamsel_login_stage_layout_v1';

const DEFAULT_LOGIN_LAYOUT: LoginStageLayout = {
  mascot: { x: 0, y: 0, scale: 1.22 },
  copy: { x: 0, y: 0, scale: 1 },
  arch: { x: 0, y: 0, scale: 1 },
};

const SCALE_BOUNDS: Record<EditableTargetId, { min: number; max: number }> = {
  mascot: { min: 0.7, max: 1.85 },
  copy: { min: 0.75, max: 1.4 },
  arch: { min: 0.7, max: 1.55 },
};

const clampNumber = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

function loadSavedStageLayout(): LoginStageLayout {
  if (typeof window === 'undefined') return DEFAULT_LOGIN_LAYOUT;
  try {
    const raw = window.localStorage.getItem(LOGIN_LAYOUT_STORAGE_KEY);
    if (!raw) return DEFAULT_LOGIN_LAYOUT;
    const parsed = JSON.parse(raw) as Partial<LoginStageLayout>;
    const sanitize = (
      item: Partial<ObjectTransform> | undefined,
      fallback: ObjectTransform,
      bounds: { min: number; max: number }
    ): ObjectTransform => ({
      x: typeof item?.x === 'number' && Number.isFinite(item.x) ? clampNumber(item.x, -160, 160) : fallback.x,
      y: typeof item?.y === 'number' && Number.isFinite(item.y) ? clampNumber(item.y, -150, 150) : fallback.y,
      scale:
        typeof item?.scale === 'number' && Number.isFinite(item.scale)
          ? clampNumber(item.scale, bounds.min, bounds.max)
          : fallback.scale,
    });
    return {
      mascot: sanitize(parsed.mascot, DEFAULT_LOGIN_LAYOUT.mascot, SCALE_BOUNDS.mascot),
      copy: sanitize(parsed.copy, DEFAULT_LOGIN_LAYOUT.copy, SCALE_BOUNDS.copy),
      arch: sanitize(parsed.arch, DEFAULT_LOGIN_LAYOUT.arch, SCALE_BOUNDS.arch),
    };
  } catch {
    return DEFAULT_LOGIN_LAYOUT;
  }
}

function MiniHomePhoneScreen({ isLight }: { isLight: boolean }) {
  const cardBg = isLight ? '#FFFFFF' : '#1C1C1E';
  const cardBorder = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.1)';
  const hairline = isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.07)';
  const screenBg = isLight ? '#F3F3F6' : '#0B0B0E';
  const titleInk = isLight ? '#1C1C1E' : '#F5F5F7';
  const mutedInk = isLight ? '#6B7280' : '#9CA3AF';
  const navBg = isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(28, 28, 32, 0.94)';

  return (
    <svg
      viewBox="0 0 120 258"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="w-full h-full block select-none pointer-events-none"
    >
      <defs>
        <linearGradient id="phoneHeroGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DD1922" />
          <stop offset="55%" stopColor="#9F0F16" />
          <stop offset="100%" stopColor="#5D060B" />
        </linearGradient>
        <linearGradient id="phoneNavAddGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DD1922" />
          <stop offset="100%" stopColor="#7A0B10" />
        </linearGradient>
        <linearGradient id="phoneChartGreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#30D158" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#30D158" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="phoneChartRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF453A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FF453A" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* App Viewport Base */}
      <rect x="0" y="0" width="120" height="258" fill={screenBg} />

      {/* Top App Header (below Dynamic Island / Notch) */}
      <g transform="translate(8, 20.5)">
        {/* Tiny Red Ribbon Mark */}
        <path
          d="M0 9.5 C2 3.2, 4.5 3.2, 6.2 7.4 C7.6 10.6, 8.6 10.6, 9.8 6.4 C11 2, 13.4 2.2, 15.6 9.5 L13.4 9.5 C12 5.1, 11 5.1, 10 8.3 C8.8 11.8, 7 11.8, 5.8 8.5 C4.5 5.1, 3.2 5.1, 2 9.5 Z"
          fill="#DD1922"
        />
        <text
          x="18.5"
          y="5.8"
          fill={titleInk}
          fontSize="6.2"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          letterSpacing="0.35"
        >
          ANAMSEL
        </text>
        <text
          x="18.8"
          y="10.8"
          fill={mutedInk}
          fontSize="3.1"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          letterSpacing="1.15"
        >
          FINANCE
        </text>
        {/* Notification Bell Icon (matches real header) */}
        <g transform="translate(91.5, 1)">
          <circle cx="5.5" cy="5.5" r="5.5" fill={cardBg} stroke={cardBorder} strokeWidth="0.6" />
          <path
            d="M5.5 2.7a1.9 1.9 0 0 0-1.9 1.9v1.1l-.6.8h5l-.6-.8V4.6a1.9 1.9 0 0 0-1.9-1.9Z"
            fill="none"
            stroke={titleInk}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path d="M4.8 7.5a.8.8 0 0 0 1.4 0" fill="none" stroke={titleInk} strokeWidth="0.8" strokeLinecap="round" />
          <circle cx="8" cy="3" r="1.1" fill="#DD1922" />
        </g>
      </g>

      {/* 1. Hero Net Worth Card ("Aset Bersih") */}
      <g transform="translate(8, 37)">
        <rect width="102" height="69" rx="10" fill="url(#phoneHeroGrad)" />
        <circle cx="90" cy="8" r="20" fill="#FFFFFF" fillOpacity="0.12" />
        {/* Card header: Title + white ribbon badge */}
        <text
          x="8"
          y="12.5"
          fill="#FFFFFF"
          fontSize="6.4"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          Aset Bersih
        </text>
        <path
          d="M84 12 C85.2 8.2, 86.7 8.2, 87.8 10.8 C88.7 12.8, 89.4 12.8, 90.2 10.2 C91 7.6, 92.4 7.7, 93.8 12 L92.4 12 C91.5 9.3, 90.9 9.3, 90.3 11.4 C89.5 13.6, 88.4 13.6, 87.6 11.5 C86.7 9.3, 85.9 9.3, 85.2 12 Z"
          fill="#FFFFFF"
          fillOpacity="0.88"
        />
        {/* Main Net Worth + subtle Eye icon */}
        <text
          x="8"
          y="29.5"
          fill="#FFFFFF"
          fontSize="11.8"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          letterSpacing="-0.25"
        >
          Rp 125,8 Jt
        </text>
        <g transform="translate(74, 22.8)" opacity="0.82">
          <path d="M0.5 3 C1.8 1, 4.7 1, 6 3 C4.7 5, 1.8 5, 0.5 3 Z" fill="none" stroke="#FFFFFF" strokeWidth="0.75" />
          <circle cx="3.25" cy="3" r="0.9" fill="#FFFFFF" />
        </g>

        {/* Ratio bar */}
        <text
          x="8"
          y="41.5"
          fill="#FFFFFF"
          fillOpacity="0.78"
          fontSize="4.4"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
        >
          Rasio Kekayaan
        </text>
        <text
          x="94"
          y="41.5"
          textAnchor="end"
          fill="#FFFFFF"
          fontSize="4.4"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          82% Aset
        </text>
        <rect x="8" y="45" width="86" height="3.2" rx="1.6" fill="#FFFFFF" fillOpacity="0.2" />
        <rect x="8" y="45" width="70" height="3.2" rx="1.6" fill="#30D158" />
        <rect x="78" y="45" width="16" height="3.2" rx="1.6" fill="#FF453A" />

        <line x1="8" y1="54.5" x2="94" y2="54.5" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.65" />
        <text
          x="8"
          y="62.5"
          fill="#FFFFFF"
          fillOpacity="0.86"
          fontSize="4.5"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
        >
          Aset Rp 152 Jt − Kewajiban Rp 26 Jt
        </text>
      </g>

      {/* Carousel Dots */}
      <g transform="translate(46, 109.5)">
        <rect x="0" y="0" width="8" height="2.2" rx="1.1" fill="#DD1922" />
        <circle cx="11.5" cy="1.1" r="1.1" fill={mutedInk} fillOpacity="0.45" />
        <circle cx="16" cy="1.1" r="1.1" fill={mutedInk} fillOpacity="0.45" />
        <circle cx="20.5" cy="1.1" r="1.1" fill={mutedInk} fillOpacity="0.45" />
        <circle cx="25" cy="1.1" r="1.1" fill={mutedInk} fillOpacity="0.45" />
      </g>

      {/* 2. Quick Menu Card ("Menu Lainnya" — 4 evenly centered squircle tiles) */}
      <g transform="translate(8, 115.5)">
        <rect
          width="102"
          height="47.5"
          rx="10"
          fill={cardBg}
          stroke={cardBorder}
          strokeWidth="0.75"
        />
        <text
          x="7"
          y="11"
          fill={titleInk}
          fontSize="6.1"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          Menu Lainnya
        </text>

        <g transform="translate(7, 16)">
          {/* Kategori */}
          <rect x="0" y="0" width="17" height="17" rx="4.2" fill="#FF5A36" />
          <rect x="4.5" y="4.5" width="3.3" height="3.3" rx="0.8" fill="#FFFFFF" />
          <rect x="9.2" y="4.5" width="3.3" height="3.3" rx="0.8" fill="#FFFFFF" fillOpacity="0.75" />
          <rect x="4.5" y="9.2" width="3.3" height="3.3" rx="0.8" fill="#FFFFFF" fillOpacity="0.75" />
          <rect x="9.2" y="9.2" width="3.3" height="3.3" rx="0.8" fill="#FFFFFF" />
          <text x="8.5" y="24" textAnchor="middle" fill={mutedInk} fontSize="4.1" fontWeight="600" fontFamily="system-ui, sans-serif">
            Kategori
          </text>

          {/* Aset Fisik */}
          <rect x="23.5" y="0" width="17" height="17" rx="4.2" fill="#F59E0B" />
          <path d="M32 4.2 L36.5 6.8 V10.6 L32 13.2 L27.5 10.6 V6.8 Z" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
          <text x="32" y="24" textAnchor="middle" fill={mutedInk} fontSize="4.1" fontWeight="600" fontFamily="system-ui, sans-serif">
            Aset
          </text>

          {/* Hutang/Piutang */}
          <rect x="47" y="0" width="17" height="17" rx="4.2" fill="#3B82F6" />
          <path d="M51.5 7 H59.5 M57 4.8 L59.5 7 L57 9.2 M59.5 10.8 H51.5 M54 8.6 L51.5 10.8 L54 13" fill="none" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
          <text x="55.5" y="24" textAnchor="middle" fill={mutedInk} fontSize="4.1" fontWeight="600" fontFamily="system-ui, sans-serif">
            Hutang
          </text>

          {/* Anggaran */}
          <rect x="70.5" y="0" width="17" height="17" rx="4.2" fill="#10B981" />
          <circle cx="79" cy="8.5" r="4" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M79 4.5 V8.5 H83" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="79" y="24" textAnchor="middle" fill={mutedInk} fontSize="4.1" fontWeight="600" fontFamily="system-ui, sans-serif">
            Anggaran
          </text>
        </g>
      </g>

      {/* 3. Pemasukan / Pengeluaran Summary + Trend Chart Card */}
      <g transform="translate(8, 168)">
        <rect
          width="102"
          height="55"
          rx="10"
          fill={cardBg}
          stroke={cardBorder}
          strokeWidth="0.75"
        />
        {/* 2-col Monthly Summary */}
        <text x="7" y="9.5" fill={mutedInk} fontSize="3.9" fontWeight="600" fontFamily="system-ui, sans-serif">
          Pemasukan
        </text>
        <text x="7" y="16.8" fill="#30D158" fontSize="5.6" fontWeight="700" fontFamily="system-ui, sans-serif">
          +Rp 14,2 Jt
        </text>

        <line x1="51" y1="5" x2="51" y2="19" stroke={hairline} strokeWidth="0.7" />

        <text x="56" y="9.5" fill={mutedInk} fontSize="3.9" fontWeight="600" fontFamily="system-ui, sans-serif">
          Pengeluaran
        </text>
        <text x="56" y="16.8" fill="#FF453A" fontSize="5.6" fontWeight="700" fontFamily="system-ui, sans-serif">
          −Rp 4,8 Jt
        </text>

        <line x1="7" y1="22.5" x2="95" y2="22.5" stroke={hairline} strokeWidth="0.7" />

        {/* Trend Header */}
        <text x="7" y="30.5" fill={titleInk} fontSize="5.4" fontWeight="700" fontFamily="system-ui, sans-serif">
          Grafik Tren Keuangan
        </text>
        <circle cx="87.5" cy="28.7" r="1.6" fill="#30D158" />
        <circle cx="93" cy="28.7" r="1.6" fill="#FF453A" />

        {/* Subtle Chart Grid */}
        <line x1="7" y1="39.5" x2="95" y2="39.5" stroke={hairline} strokeWidth="0.55" />

        {/* Green Income Curve + Area */}
        <path
          d="M7 46.5 C23 43, 36 37.5, 51 39 C67 40.5, 79 34, 95 32.5 L95 49.5 L7 49.5 Z"
          fill="url(#phoneChartGreen)"
        />
        <path
          d="M7 46.5 C23 43, 36 37.5, 51 39 C67 40.5, 79 34, 95 32.5"
          fill="none"
          stroke="#30D158"
          strokeWidth="1.45"
          strokeLinecap="round"
        />

        {/* Red Expense Curve + Area */}
        <path
          d="M7 48.5 C24 47, 40 44.5, 56 45.5 C72 46.2, 83 43, 95 41.5 L95 49.5 L7 49.5 Z"
          fill="url(#phoneChartRed)"
        />
        <path
          d="M7 48.5 C24 47, 40 44.5, 56 45.5 C72 46.2, 83 43, 95 41.5"
          fill="none"
          stroke="#FF453A"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>

      {/* 4. Floating Liquid Glass Bottom Pill Nav (matches AppShell mobile dock) */}
      <g transform="translate(11, 229)">
        <rect
          width="96"
          height="19"
          rx="9.5"
          fill={navBg}
          stroke={cardBorder}
          strokeWidth="0.8"
        />
        {/* Active Home Icon */}
        <path
          d="M12.5 6.4 L16 9.1 V12.8 H13.8 V10.5 H11.2 V12.8 H9 V9.1 Z"
          fill="#DD1922"
        />
        {/* Keuangan / Wallet Icon */}
        <rect
          x="26.8"
          y="7"
          width="6.4"
          height="5"
          rx="1.2"
          fill="none"
          stroke={mutedInk}
          strokeWidth="1"
        />
        {/* Center Glowing Red Add Button */}
        <circle cx="48" cy="9.5" r="6.8" fill="url(#phoneNavAddGrad)" />
        <path d="M45.2 9.5 H50.8 M48 6.7 V12.3" stroke="#FFFFFF" strokeWidth="1.45" strokeLinecap="round" />
        {/* Transaksi / Receipt Icon */}
        <path
          d="M63.8 7 H68.6 M63.8 9.5 H68.6 M63.8 12 H67"
          stroke={mutedInk}
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        {/* Profil / User Icon */}
        <circle cx="83" cy="7.8" r="1.45" fill="none" stroke={mutedInk} strokeWidth="0.95" />
        <path
          d="M80.2 12.2 C80.7 10.6, 85.3 10.6, 85.8 12.2"
          fill="none"
          stroke={mutedInk}
          strokeWidth="0.95"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function LoginScreen() {
  const {
    isGuestMode,
    profile,
    updatePreferences,
    signInGoogle,
    showToast,
  } = useFinance();
  const {
    securityConfig,
    pinEnabled,
    usingTempPin,
    loginScreenOpen,
    closeLoginScreen,
  } = useSecurity();

  const [authPopup, setAuthPopup] = useState<AuthPopupMode>('none');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinMessage, setPinMessage] = useState('');
  const [bioStatus, setBioStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [bioMessage, setBioMessage] = useState('');
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'loading' | 'ready' | 'unavailable'>('idle');
  const [cameraError, setCameraError] = useState('');
  const [cameraRetryNonce, setCameraRetryNonce] = useState(0);
  const [mascotPose, setMascotPose] = useState<MascotPose>('idle');
  const [signingInGoogle, setSigningInGoogle] = useState(false);
  const stageLayout = useMemo<LoginStageLayout>(() => loadSavedStageLayout(), []);

  const bioTimerRef = useRef<number | null>(null);
  const bioUnlockTimerRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const faceScanTimerRef = useRef<number | null>(null);
  const loginFaceVideoRef = useRef<HTMLVideoElement | null>(null);
  const loginFaceStreamRef = useRef<MediaStream | null>(null);
  const bioSessionIdRef = useRef(0);

  const stopLoginCamera = useCallback(() => {
    if (loginFaceStreamRef.current) {
      loginFaceStreamRef.current.getTracks().forEach((track) => track.stop());
      loginFaceStreamRef.current = null;
    }
    if (loginFaceVideoRef.current) {
      loginFaceVideoRef.current.srcObject = null;
    }
  }, []);

  const clearBioTimers = useCallback(() => {
    bioSessionIdRef.current += 1;
    if (bioTimerRef.current !== null) {
      window.clearTimeout(bioTimerRef.current);
      bioTimerRef.current = null;
    }
    if (bioUnlockTimerRef.current !== null) {
      window.clearTimeout(bioUnlockTimerRef.current);
      bioUnlockTimerRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    if (faceScanTimerRef.current !== null) {
      window.clearTimeout(faceScanTimerRef.current);
      faceScanTimerRef.current = null;
    }
  }, []);

  const isLight = profile.themeMode === 'light';

  const devicePlatform = useMemo<'ios' | 'android' | 'desktop'>(() => {
    if (typeof window === 'undefined') return 'desktop';
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    if (isIOS) return 'ios';
    if (/android/.test(ua)) return 'android';
    return 'desktop';
  }, []);

  const [deviceIsLight, setDeviceIsLight] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: light)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    setDeviceIsLight(mq.matches);
    const handleChange = (e: MediaQueryListEvent) => setDeviceIsLight(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!loginScreenOpen) {
      stopLoginCamera();
      return;
    }
    clearBioTimers();
    stopLoginCamera();
    setAuthPopup('none');
    setPinInput('');
    setPinError(false);
    setPinMessage('');
    setBioStatus('idle');
    setBioMessage('');
    setHoldProgress(0);
    setIsHolding(false);
    setCameraStatus('idle');
    setCameraError('');
    document.body.style.overflow = 'hidden';
    return () => {
      clearBioTimers();
      stopLoginCamera();
      document.body.style.overflow = '';
    };
  }, [loginScreenOpen, clearBioTimers, stopLoginCamera]);

  // Manage live front camera lifecycle ONLY when Face ID login popup is active and configured for camera
  useEffect(() => {
    const shouldUseCamera =
      loginScreenOpen &&
      authPopup === 'face' &&
      securityConfig.faceEnrolledMode !== 'hold' &&
      bioStatus !== 'success';

    if (!shouldUseCamera) {
      stopLoginCamera();
      if (authPopup !== 'face') {
        setCameraStatus('idle');
        setCameraError('');
      }
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('unavailable');
      setCameraError('Kamera tidak tersedia. Gunakan verifikasi tahan-pindai di bawah.');
      return;
    }

    let cancelled = false;
    setCameraStatus('loading');
    setCameraError('');

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 480 },
          height: { ideal: 480 },
        },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        loginFaceStreamRef.current = stream;
        if (loginFaceVideoRef.current) {
          loginFaceVideoRef.current.srcObject = stream;
          void loginFaceVideoRef.current.play().catch(() => {});
        }
        setCameraStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setCameraStatus('unavailable');
        setCameraError(
          'Akses kamera tidak aktif. Tahan ikon Face ID di bawah untuk verifikasi masuk.'
        );
      });

    return () => {
      cancelled = true;
      stopLoginCamera();
    };
  }, [loginScreenOpen, authPopup, securityConfig.faceEnrolledMode, bioStatus, cameraRetryNonce, stopLoginCamera]);

  // Subtle living character animation: periodic natural blink
  useEffect(() => {
    if (!loginScreenOpen || authPopup !== 'none') {
      setMascotPose('idle');
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setMascotPose('idle');
      return;
    }

    let cancelled = false;
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    const runBlinkCycle = () => {
      if (cancelled) return;
      setMascotPose('blink');
      schedule(() => {
        setMascotPose('idle');
        schedule(runBlinkCycle, 2900);
      }, 165);
    };

    schedule(runBlinkCycle, 1100);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [loginScreenOpen, authPopup]);

  useEffect(() => {
    if (!loginScreenOpen || authPopup !== 'pin' || pinInput.length < 6) return;
    let cancelled = false;
    const checkPin = async () => {
      const ok = pinEnabled
        ? await verifyStoredPin(pinInput)
        : pinInput === TEMP_PREVIEW_PIN;
      if (cancelled) return;
      if (ok) {
        setPinInput('');
        setPinMessage('');
        setAuthPopup('none');
        showToast('Berhasil membuka kunci aplikasi', 'success');
        closeLoginScreen();
      } else {
        setPinError(true);
        setPinMessage(
          usingTempPin
            ? `PIN salah. Gunakan PIN sementara ${TEMP_PREVIEW_PIN}.`
            : 'PIN yang Anda masukkan salah. Coba lagi.'
        );
        window.setTimeout(() => {
          setPinError(false);
          setPinInput('');
        }, 520);
      }
    };
    void checkPin();
    return () => {
      cancelled = true;
    };
  }, [loginScreenOpen, authPopup, pinInput, pinEnabled, usingTempPin, closeLoginScreen, showToast]);

  // Allow keyboard digits, Backspace, and Escape on the full-screen iOS 27 PIN page
  useEffect(() => {
    if (!loginScreenOpen || authPopup !== 'pin') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAuthPopup('none');
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        setPinError(false);
        setPinMessage('');
        setPinInput((prev) => prev.slice(0, -1));
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        setPinError(false);
        setPinMessage('');
        setPinInput((prev) => (prev.length < 6 ? prev + e.key : prev));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loginScreenOpen, authPopup]);

  const closeAuthPopup = useCallback(() => {
    clearBioTimers();
    stopLoginCamera();
    setBioStatus('idle');
    setBioMessage('');
    setHoldProgress(0);
    setIsHolding(false);
    setCameraStatus('idle');
    setCameraError('');
    setAuthPopup('none');
  }, [clearBioTimers, stopLoginCamera]);

  const completeBiometricUnlock = useCallback(
    (kind: 'face' | 'touch', sessionId: number) => {
      if (bioSessionIdRef.current !== sessionId) return;
      const label = kind === 'face' ? 'Face ID' : 'Touch ID';
      stopLoginCamera();
      setBioStatus('success');
      setBioMessage(`${label} Terverifikasi`);
      bioUnlockTimerRef.current = window.setTimeout(() => {
        if (bioSessionIdRef.current !== sessionId) return;
        setBioStatus('idle');
        setBioMessage('');
        setHoldProgress(0);
        setIsHolding(false);
        setAuthPopup('none');
        showToast(`Masuk dengan ${label} berhasil`, 'success');
        closeLoginScreen();
      }, 360);
    },
    [stopLoginCamera, showToast, closeLoginScreen]
  );

  const startHoldVerification = useCallback(
    (kind: 'face' | 'touch') => {
      if (bioStatus === 'success') return;
      clearBioTimers();
      const sessionId = bioSessionIdRef.current;
      const label = kind === 'face' ? 'Face ID' : 'Touch ID';
      setIsHolding(true);
      setHoldProgress(0);
      setBioStatus('scanning');
      setBioMessage(
        kind === 'touch'
          ? 'Memindai sidik jari... tetap tahan hingga lingkaran penuh'
          : 'Memindai Face ID... tetap tahan hingga lingkaran penuh'
      );

      const startedAt = performance.now();
      const holdDurationMs = 850;
      holdIntervalRef.current = window.setInterval(() => {
        if (bioSessionIdRef.current !== sessionId) {
          if (holdIntervalRef.current !== null) {
            window.clearInterval(holdIntervalRef.current);
            holdIntervalRef.current = null;
          }
          return;
        }
        const pct = Math.min(100, ((performance.now() - startedAt) / holdDurationMs) * 100);
        setHoldProgress(pct);
        if (pct >= 100) {
          if (holdIntervalRef.current !== null) {
            window.clearInterval(holdIntervalRef.current);
            holdIntervalRef.current = null;
          }
          setIsHolding(false);
          if (!securityConfig.webAuthnCredentialId) {
            setBioStatus('error');
            setBioMessage(`${label} belum terdaftar. Silakan masuk dengan PIN.`);
            setHoldProgress(0);
            return;
          }
          completeBiometricUnlock(kind, sessionId);
        }
      }, 16);
    },
    [bioStatus, clearBioTimers, securityConfig.webAuthnCredentialId, completeBiometricUnlock]
  );

  const stopHoldVerification = useCallback(
    (kind: 'face' | 'touch') => {
      if (holdIntervalRef.current !== null) {
        window.clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
      }
      if (isHolding && bioStatus !== 'success') {
        setIsHolding(false);
        setHoldProgress(0);
        setBioStatus('error');
        setBioMessage(
          `Tahan ikon ${kind === 'face' ? 'Face ID' : 'Touch ID'} lebih lama hingga pemindaian selesai.`
        );
      }
    },
    [isHolding, bioStatus]
  );

  const handleCameraFaceVerify = useCallback(() => {
    if (
      cameraStatus !== 'ready' ||
      bioStatus === 'scanning' ||
      bioStatus === 'success' ||
      !loginFaceVideoRef.current
    ) {
      return;
    }
    clearBioTimers();
    const sessionId = bioSessionIdRef.current;
    setBioStatus('scanning');
    setBioMessage('Memindai wajah Anda...');

    faceScanTimerRef.current = window.setTimeout(() => {
      if (bioSessionIdRef.current !== sessionId) return;
      const video = loginFaceVideoRef.current;
      if (!video) {
        setBioStatus('error');
        setBioMessage('Kamera terputus. Coba pindai lagi atau gunakan PIN.');
        return;
      }
      const analysis = analyzeCameraFaceFrame(video);
      if (!analysis.ok) {
        setBioStatus('error');
        setBioMessage(analysis.reason || 'Wajah belum terlihat jelas. Coba lagi.');
        return;
      }
      if (
        securityConfig.faceSignature &&
        !compareFaceSignatures(securityConfig.faceSignature, analysis.signature)
      ) {
        setBioStatus('error');
        setBioMessage('Wajah tidak cocok dengan data yang terdaftar. Coba pindai ulang.');
        return;
      }
      completeBiometricUnlock('face', sessionId);
    }, 550);
  }, [
    cameraStatus,
    bioStatus,
    clearBioTimers,
    securityConfig.faceSignature,
    completeBiometricUnlock,
  ]);

  const openBiometricPopup = (kind: 'face' | 'touch') => {
    clearBioTimers();
    stopLoginCamera();
    setPinInput('');
    setPinError(false);
    setPinMessage('');
    setBioStatus('idle');
    setBioMessage('');
    setHoldProgress(0);
    setIsHolding(false);
    setCameraError('');
    if (kind === 'face' && securityConfig.faceEnrolledMode !== 'hold') {
      setCameraRetryNonce((n) => n + 1);
    }
    setAuthPopup(kind);
  };

  const openPinPopup = () => {
    clearBioTimers();
    stopLoginCamera();
    setPinInput('');
    setPinError(false);
    setPinMessage('');
    setBioStatus('idle');
    setBioMessage('');
    setHoldProgress(0);
    setIsHolding(false);
    setAuthPopup('pin');
  };

  const handlePrimaryLogin = () => {
    // Priority: if both Face ID and Touch ID are enabled, Face ID appears first.
    if (securityConfig.faceIdEnabled) {
      openBiometricPopup('face');
      return;
    }
    if (securityConfig.touchIdEnabled) {
      openBiometricPopup('touch');
      return;
    }
    openPinPopup();
  };

  const handleGoogleLogin = async () => {
    setSigningInGoogle(true);
    try {
      const ok = await signInGoogle();
      if (ok && !pinEnabled && !securityConfig.faceIdEnabled && !securityConfig.touchIdEnabled) {
        closeLoginScreen();
      }
    } finally {
      setSigningInGoogle(false);
    }
  };

  const formatTitleCase = (value: string) =>
    value
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

  const rawDisplayName = (profile.displayName || '').trim();
  const shortDisplayName = rawDisplayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .join(' ');
  const greetingName = shortDisplayName
    ? formatTitleCase(shortDisplayName)
    : !isGuestMode && profile.email
      ? formatTitleCase(profile.email.split('@')[0].replace(/[._-]+/g, ' '))
      : 'Pengguna';
  const greetingTitleRef = useRef<HTMLHeadingElement | null>(null);
  const greetingNameRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    if (!loginScreenOpen) return;
    const titleEl = greetingTitleRef.current;
    const nameEl = greetingNameRef.current;
    if (!titleEl || !nameEl) return;

    const fitNameToLine = () => {
      nameEl.style.fontSize = '';
      const availableWidth = titleEl.clientWidth;
      const neededWidth = nameEl.scrollWidth;
      if (availableWidth > 0 && neededWidth > availableWidth) {
        const baseFontSize = parseFloat(window.getComputedStyle(titleEl).fontSize);
        const scaledPx = Math.max(
          13,
          Math.floor(((baseFontSize * availableWidth) / neededWidth) * 10) / 10
        );
        nameEl.style.fontSize = `${scaledPx}px`;
      }
    };

    fitNameToLine();

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) fitNameToLine();
      });
    }

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        cancelled = true;
      };
    }
    const observer = new ResizeObserver(fitNameToLine);
    observer.observe(titleEl);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [loginScreenOpen, greetingName, stageLayout.copy.scale]);

  if (!loginScreenOpen) return null;

  const hasAnyBiometric = securityConfig.faceIdEnabled || securityConfig.touchIdEnabled;

  const brandLockup = (
    <div className="inline-flex items-center justify-center gap-[6px]">
      <img
        src="/assets/aistudio/logo_anamsel_transparent.png"
        alt="Logo ANAMSEL"
        className={`h-[18px] w-auto object-contain shrink-0 select-none pointer-events-none ${
          isLight
            ? 'drop-shadow-[0_2px_5px_rgba(221,25,34,0.16)]'
            : 'drop-shadow-[0_2px_6px_rgba(221,25,34,0.32)]'
        }`}
      />
      <div className="flex flex-col items-start justify-between h-[18px] min-w-0">
        <div className="h-[9.4px] w-[78.4px] overflow-hidden shrink-0">
          <img
            src="/assets/aistudio/Salinan_dari_COMING_2_829f2b0c.PNG"
            alt="ANAMSEL"
            className={`h-[13.8px] w-auto max-w-none -mt-[3.3px] -ml-[2.8px] select-none pointer-events-none ${
              isLight ? 'brightness-0 opacity-90' : 'opacity-95'
            }`}
          />
        </div>
        <span
          className={`font-samsung-sharp text-[7px] font-bold tracking-[0.47em] uppercase leading-[0.74] block ${
            isLight ? 'text-[#525866]' : 'text-white/85'
          }`}
        >
          FINANCE
        </span>
      </div>
    </div>
  );

  return (
    <div
      className={`fixed inset-0 z-[70] h-dvh w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto overscroll-contain ios-backdrop-enter ${
        isLight ? 'text-[#1C1416]' : 'text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Halaman Login"
    >
      {/* Full-bleed backdrop: crisp dominant white in Light Mode, deep crimson-garnet in Dark Mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        {/* Base vertical gradient */}
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background: isLight
              ? 'linear-gradient(180deg, #FFFFFF 0%, #FDFBFC 34%, #F7F3F5 70%, #EFE9EC 100%)'
              : 'linear-gradient(180deg, #4B0810 0%, #2E040A 36%, #180205 70%, #090102 100%)',
          }}
        />

        {/* Soft luminous center glow */}
        <div
          className="login-aurora-slow absolute -top-[10%] left-1/2 -translate-x-1/2 w-[125%] max-w-[680px] h-[420px] rounded-full blur-[85px]"
          style={{
            background: isLight
              ? 'radial-gradient(circle, rgba(255, 255, 255, 0.96) 0%, rgba(255, 232, 235, 0.34) 52%, transparent 78%)'
              : 'radial-gradient(circle, rgba(221, 25, 34, 0.36) 0%, rgba(140, 12, 24, 0.16) 52%, transparent 78%)',
          }}
        />

        {/* Top-anchored fluted / reeded glass arch curtain */}
        <div
          className="absolute top-0 left-1/2 w-[92%] max-w-[390px] sm:max-w-[460px] lg:max-w-[540px] h-[48dvh] min-h-[260px] max-h-[460px] rounded-b-[115px] sm:rounded-b-[140px] overflow-hidden origin-top"
          style={{
            transform: `translate3d(calc(-50% + ${stageLayout.arch.x}px), ${stageLayout.arch.y}px, 0) scale(${stageLayout.arch.scale})`,
            background: isLight
              ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(247, 242, 244, 0.82) 65%, rgba(255, 255, 255, 0.28) 100%)'
              : 'linear-gradient(180deg, rgba(112, 12, 22, 0.48) 0%, rgba(168, 22, 34, 0.38) 65%, rgba(78, 6, 14, 0.14) 100%)',
            boxShadow: isLight
              ? 'inset 0 -14px 28px rgba(255,255,255,0.85), inset 0 0 24px rgba(15,23,42,0.04)'
              : 'inset 0 -14px 28px rgba(255,130,140,0.12), inset 0 0 24px rgba(0,0,0,0.28)',
            maskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 100%)',
          }}
        >
          {/* Vertical fluted glass ridges */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: isLight
                ? 'repeating-linear-gradient(90deg, rgba(255,255,255,0.95) 0px, rgba(244,238,241,0.5) 7px, rgba(212,202,207,0.24) 14px, rgba(255,255,255,0.92) 17px)'
                : 'repeating-linear-gradient(90deg, rgba(255,165,172,0.14) 0px, rgba(255,255,255,0.02) 7px, rgba(25,0,5,0.26) 14px, rgba(255,165,172,0.12) 17px)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, transparent 18%, transparent 82%, rgba(255,255,255,0.18) 100%)',
            }}
          />
        </div>

        {/* Deep lower gradient anchor */}
        <div
          className="absolute inset-x-0 bottom-0 h-[44%]"
          style={{
            background: isLight
              ? 'linear-gradient(180deg, transparent 0%, rgba(250, 248, 249, 0.86) 55%, #FFFFFF 100%)'
              : 'linear-gradient(180deg, transparent 0%, rgba(24, 2, 5, 0.78) 55%, rgba(9, 1, 2, 0.98) 100%)',
          }}
        />
      </div>

      {/* Main Container: stretches edge-to-edge across the full device height & adapts cleanly across mobile, tablet, and desktop */}
      <div className="relative z-10 w-full max-w-[460px] sm:max-w-[580px] md:max-w-[740px] lg:max-w-[920px] mx-auto min-h-full flex flex-col justify-between pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-8 lg:px-12 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+0.625rem))] pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+0.75rem))]">
        {/* Top Bar: Theme Toggle on Left */}
        <header className="flex items-center justify-between shrink-0 relative z-30">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void updatePreferences({ themeMode: isLight ? 'dark' : 'light' })}
              aria-label="Ubah tema"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                isLight
                  ? 'bg-white border border-black/[0.08] shadow-[0_6px_18px_rgba(15,23,42,0.08)]'
                  : 'shadow-[0_6px_18px_rgba(65,3,8,0.28)]'
              }`}
              style={{
                backgroundColor: isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.94)',
                color: '#B8111B',
              }}
            >
              {isLight ? <IOS27Moon className="w-4 h-4" /> : <IOS27Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Reference Asymmetric Hero Stage: Bold Left Copy + Badges & Right 3D Mascot */}
        <div className="relative w-full flex-1 flex items-center my-2 sm:my-4 min-h-[250px] sm:min-h-[340px] lg:min-h-[410px]">
          {/* Left Hero Copy + White Highlight Card + Accent Pill */}
          <div
            className="relative z-20 w-[60%] sm:w-[56%] lg:w-[52%] space-y-2.5 sm:space-y-3.5 text-left pr-1 origin-left"
            style={{
              transform: `translate3d(${stageLayout.copy.x}px, ${stageLayout.copy.y}px, 0) scale(${stageLayout.copy.scale})`,
            }}
          >
            <h1
              ref={greetingTitleRef}
              className={`font-samsung-sharp text-[clamp(23px,6.4vw,33px)] sm:text-[clamp(32px,4.5vw,44px)] lg:text-[48px] font-extrabold leading-[1.05] tracking-tight ${
                isLight
                  ? 'text-[#1C1416]'
                  : 'text-white drop-shadow-[0_3px_12px_rgba(75,4,10,0.38)]'
              }`}
            >
              <span className="whitespace-nowrap">Selamat Datang,</span>
              <br />
              <span
                ref={greetingNameRef}
                className={`whitespace-nowrap inline-block ${isLight ? 'text-[#B8111B]' : ''}`}
              >
                {greetingName}!
              </span>
            </h1>

            <p
              className={`text-[11px] sm:text-xs lg:text-sm max-w-[34ch] leading-[1.4] font-medium ${
                isLight
                  ? 'text-[#525866]'
                  : 'text-white/95 drop-shadow-[0_1px_5px_rgba(75,4,10,0.28)]'
              }`}
            >
              Catat transaksi, pantau rekening &amp; kelola aset fisik harian.
            </p>

            {/* White Rounded Card Badge */}
            <div
              className={`inline-flex flex-col rounded-[16px] px-3 py-2 ${
                isLight
                  ? 'bg-white border border-black/[0.06] shadow-[0_10px_24px_rgba(15,23,42,0.08)]'
                  : 'bg-white/95 shadow-[0_12px_24px_rgba(75,4,10,0.24)]'
              }`}
            >
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#DD1922]">
                Keuangan Pribadi
              </span>
              <span className="font-samsung-sharp text-[16px] sm:text-[17px] font-black leading-tight tracking-tight text-[#9F0F16]">
                100% Aman
              </span>
            </div>

            {/* Accent Pill */}
            <div>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-[9.5px] font-bold tracking-tight text-white ${
                  isLight
                    ? 'bg-gradient-to-r from-[#DD1922] to-[#B8111B] shadow-[0_6px_16px_rgba(221,25,34,0.26)]'
                    : 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] shadow-[0_6px_16px_rgba(234,88,12,0.36)]'
                }`}
              >
                PIN, Touch ID &amp; Face ID
              </span>
            </div>
          </div>

          {/* Right Zoomed-In 3D Character fading into the lower gradient */}
          <div
            className="pointer-events-none z-10 absolute right-[-26px] sm:right-[-8px] lg:right-2 bottom-[-18px] sm:bottom-[-12px] w-[clamp(218px,58vw,272px)] sm:w-[clamp(270px,38vw,336px)] lg:w-[380px] h-[clamp(286px,40dvh,356px)] sm:h-[clamp(340px,45dvh,426px)] lg:h-[clamp(380px,50dvh,470px)] flex items-end justify-center"
            style={{
              transform: `translate3d(${stageLayout.mascot.x}px, ${stageLayout.mascot.y}px, 0)`,
            }}
          >
            {/* Subtle sparkles around mascot */}
            <svg
              aria-hidden="true"
              className={`pointer-events-none absolute top-[10%] left-[14%] w-3 h-3 z-20 ${
                isLight ? 'text-[#DD1922]/35' : 'text-white/85'
              }`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 1L13.6 10.4L23 12L13.6 13.6L12 23L10.4 13.6L1 12L10.4 10.4L12 1Z" />
            </svg>
            <svg
              aria-hidden="true"
              className={`pointer-events-none absolute top-[25%] right-[14%] w-2.5 h-2.5 z-20 ${
                isLight ? 'text-[#DD1922]/30' : 'text-white/80'
              }`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 1L13.6 10.4L23 12L13.6 13.6L12 23L10.4 13.6L1 12L10.4 10.4L12 1Z" />
            </svg>

            <div
              className="login-mascot-float relative w-full h-full flex items-center justify-center"
              style={{
                maskImage: 'linear-gradient(to bottom, black 74%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 74%, transparent 100%)',
              }}
            >
              <div className="relative w-full h-full">
                <div
                  className="relative w-full h-full origin-[60%_85%]"
                  style={{
                    transform: `scale(${stageLayout.mascot.scale})`,
                  }}
                >
                  {/* Square stage anchored to bottom so 1:1 cutout coordinates align identically across breakpoints */}
                  <div className="absolute inset-x-0 bottom-0 aspect-square">
                    {isLight ? (
                      <>
                        {/* Live Beranda UI inside Light Mode phone screen */}
                        <div
                          aria-hidden="true"
                          className="absolute overflow-hidden pointer-events-none select-none"
                          style={{
                            left: '44.5%',
                            top: '65.5%',
                            width: '10.9%',
                            height: '22.3%',
                            borderRadius: '11% / 5.5%',
                          }}
                        >
                          <MiniHomePhoneScreen isLight />
                        </div>
                        <img
                          src={mascotLightIdleUrl}
                          alt={`Ilustrasi 3D ${greetingName}`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
                        />
                        <img
                          src={mascotLightBlinkUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-opacity duration-150 ${
                            mascotPose === 'blink' ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </>
                    ) : (
                      <>
                        {/* Live Beranda UI inside Dark Mode tilted phone screen */}
                        <div
                          aria-hidden="true"
                          className="absolute overflow-hidden pointer-events-none select-none"
                          style={{
                            left: '75.45%',
                            top: '49.9%',
                            width: '8.75%',
                            height: '18.75%',
                            transform: 'translate(-50%, -50%) rotate(10.5deg)',
                            borderRadius: '13% / 6%',
                          }}
                        >
                          <MiniHomePhoneScreen isLight={false} />
                        </div>
                        <img
                          src={mascotDarkIdleUrl}
                          alt={`Ilustrasi 3D ${greetingName}`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
                        />
                        <img
                          src={mascotDarkBlinkUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-opacity duration-150 ${
                            mascotPose === 'blink' ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA Section */}
        <footer className="relative z-10 w-full max-w-[420px] mx-auto shrink-0 text-center space-y-3 mt-1">
          <div className="space-y-2.5 pt-0.5">
            <button
              type="button"
              onClick={handlePrimaryLogin}
              aria-label={
                securityConfig.faceIdEnabled
                  ? 'Masuk dengan Face ID'
                  : securityConfig.touchIdEnabled
                    ? 'Masuk dengan Touch ID'
                    : 'Masuk dengan PIN'
              }
              title={
                securityConfig.faceIdEnabled
                  ? 'Masuk dengan Face ID'
                  : securityConfig.touchIdEnabled
                    ? 'Masuk dengan Touch ID'
                    : 'Masuk dengan PIN'
              }
              className={
                securityConfig.faceIdEnabled || securityConfig.touchIdEnabled
                  ? `mx-auto inline-flex items-center justify-center p-1.5 transition-all active:scale-90 hover:scale-105 cursor-pointer ${
                      isLight
                        ? 'text-[#1C1416] hover:text-[#B8111B]'
                        : 'text-white hover:text-white/85 drop-shadow-[0_4px_12px_rgba(65,3,8,0.35)]'
                    }`
                  : `w-14 h-14 sm:w-[58px] sm:h-[58px] mx-auto rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                      isLight
                        ? 'bg-white hover:bg-[#FAF7F8] border border-black/[0.08] text-[#1C1416] shadow-[0_6px_18px_rgba(15,23,42,0.08)]'
                        : 'bg-white/18 hover:bg-white/28 border border-white/30 text-white backdrop-blur-md shadow-[0_6px_18px_rgba(65,3,8,0.28)]'
                    }`
              }
            >
              {securityConfig.faceIdEnabled ? (
                <IOS27ScanFace className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
              ) : securityConfig.touchIdEnabled ? (
                <IOS27Fingerprint className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
              ) : (
                <IOS27Lock className="w-6 h-6 shrink-0" />
              )}
            </button>

            {(hasAnyBiometric || isGuestMode) && (
              <div className="flex items-center justify-center gap-4 pt-0.5">
                {hasAnyBiometric && (
                  <button
                    type="button"
                    onClick={openPinPopup}
                    className={`text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      isLight
                        ? 'text-[#48484A] hover:text-[#1C1416]'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    Pakai PIN
                  </button>
                )}
                {isGuestMode && (
                  <button
                    type="button"
                    disabled={signingInGoogle}
                    onClick={() => void handleGoogleLogin()}
                    className={`text-[11.5px] font-semibold transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5 ${
                      isLight
                        ? 'text-[#48484A] hover:text-[#1C1416]'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>{signingInGoogle ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Centered Bottom Brand Mark */}
          <div className="pt-2 pb-1 flex items-center justify-center">{brandLockup}</div>
        </footer>
      </div>

      {/* Full-screen Device-Native Passcode / PIN Screen */}
      {authPopup === 'pin' && (() => {
        const pinVariant =
          devicePlatform === 'ios'
            ? 'ios27'
            : devicePlatform === 'android'
              ? 'android'
              : 'desktop';

        const deviceSurfaceStyle =
          devicePlatform === 'android'
            ? {
                backgroundColor: deviceIsLight ? '#F4F6FA' : '#0E1015',
              }
            : {
                background: deviceIsLight
                  ? 'linear-gradient(180deg, rgba(242,242,247,0.9) 0%, rgba(232,233,240,0.92) 100%)'
                  : 'linear-gradient(180deg, rgba(20,20,24,0.88) 0%, rgba(10,10,13,0.94) 100%)',
                backdropFilter: 'blur(48px) saturate(180%)',
                WebkitBackdropFilter: 'blur(48px) saturate(180%)',
              };

        return (
          <div
            className={`fixed inset-0 z-[75] h-dvh flex flex-col overflow-y-auto overscroll-contain ios-page-enter pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] ${
              deviceIsLight ? 'text-[#1C1C1E]' : 'text-[#F5F5F7]'
            }`}
            style={deviceSurfaceStyle}
            role="dialog"
            aria-modal="true"
            aria-label="Halaman Masukkan Kode Sandi"
          >
            {/* Full-bleed Device Lock Screen Layout */}
            <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-center py-[clamp(12px,3dvh,32px)]">
              <div className="w-full max-w-[360px] [@media(max-height:540px)]:max-w-[620px] flex flex-col [@media(max-height:540px)]:flex-row items-center justify-center gap-[clamp(18px,3.4dvh,32px)] [@media(max-height:540px)]:gap-8">
                {/* Native Bare Lock Icon + Prompt */}
                <div className="flex flex-col items-center text-center gap-[clamp(10px,1.8dvh,16px)] [@media(max-height:540px)]:max-w-[220px] shrink-0">
                  <IOS27Lock
                    className={`w-[clamp(24px,3.4dvh,30px)] h-[clamp(24px,3.4dvh,30px)] transition-colors ${
                      pinError
                        ? 'text-[#FF3B30] ios-shake'
                        : deviceIsLight
                          ? 'text-[#1C1C1E]'
                          : 'text-white'
                    }`}
                  />

                  <div className="space-y-1">
                    <h2 className="text-[clamp(19px,4.6vw,22px)] font-semibold tracking-tight leading-tight">
                      Masukkan Kode Sandi
                    </h2>
                    <p
                      className={`text-[clamp(12px,3vw,13.5px)] leading-relaxed min-h-[18px] transition-colors max-w-[270px] mx-auto ${
                        pinMessage
                          ? deviceIsLight
                            ? 'text-[#C9151E] font-medium'
                            : 'text-[#FF6961] font-medium'
                          : deviceIsLight
                            ? 'text-[#6E6E73]'
                            : 'text-white/62'
                      }`}
                    >
                      {pinMessage
                        ? pinMessage
                        : usingTempPin
                          ? `PIN sementara pratinjau: ${TEMP_PREVIEW_PIN}`
                          : 'Masukkan 6 digit kode sandi Anda'}
                    </p>
                  </div>
                </div>

                {/* Passcode Dots + Device Keypad */}
                <div className="w-full max-w-[300px] [@media(max-height:540px)]:max-w-[250px] flex flex-col items-center gap-3">
                  <PinKeypad
                    variant={pinVariant}
                    value={pinInput}
                    length={6}
                    error={pinError}
                    lightSurface={deviceIsLight}
                    onChange={(next) => {
                      setPinError(false);
                      setPinMessage('');
                      setPinInput(next);
                    }}
                    leftAction={
                      hasAnyBiometric ? (
                        <button
                          type="button"
                          onClick={() =>
                            openBiometricPopup(securityConfig.faceIdEnabled ? 'face' : 'touch')
                          }
                          aria-label={
                            securityConfig.faceIdEnabled ? 'Gunakan Face ID' : 'Gunakan Touch ID'
                          }
                          className={`min-w-[44px] min-h-[44px] w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer touch-manipulation ${
                            deviceIsLight
                              ? 'text-[#1C1C1E] hover:bg-black/[0.06]'
                              : 'text-white/90 hover:bg-white/[0.1]'
                          }`}
                        >
                          {securityConfig.faceIdEnabled ? (
                            <IOS27ScanFace className="w-6 h-6" />
                          ) : (
                            <IOS27Fingerprint className="w-6 h-6" />
                          )}
                        </button>
                      ) : null
                    }
                    rightEmptyAction={
                      <button
                        type="button"
                        onClick={() => setAuthPopup('none')}
                        className={`min-w-[44px] min-h-[44px] px-2.5 py-1.5 rounded-full text-[clamp(13.5px,2.2vw,15px)] font-medium tracking-tight transition-all active:scale-90 cursor-pointer touch-manipulation whitespace-nowrap ${
                          deviceIsLight
                            ? 'text-[#1C1C1E]/82 hover:bg-black/[0.06]'
                            : 'text-white/85 hover:bg-white/[0.1]'
                        }`}
                      >
                        Batal
                      </button>
                    }
                  />

                  {pinInput.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAuthPopup('none')}
                      className={`min-h-[44px] px-4 text-[13px] font-medium transition-colors cursor-pointer touch-manipulation ${
                        deviceIsLight
                          ? 'text-[#6E6E73] hover:text-[#1C1C1E]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      Batal
                    </button>
                  )}

                  {devicePlatform === 'desktop' && pinInput.length === 0 && (
                    <p
                      className={`text-[11.5px] pt-1 text-center ${
                        deviceIsLight ? 'text-[#6E6E73]' : 'text-white/50'
                      }`}
                    >
                      Ketik angka di keyboard · Esc untuk batal
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Centered Biometric Verification Popup Overlay (In-App Face ID / Touch ID — Never Auto-Unlocks) */}
      {(authPopup === 'face' || authPopup === 'touch') && (() => {
        const useFaceCameraView =
          authPopup === 'face' &&
          securityConfig.faceEnrolledMode !== 'hold' &&
          cameraStatus !== 'unavailable';

        return (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center px-4 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-[max(1rem,env(safe-area-inset-bottom,0px))] ios-modal-backdrop ios-backdrop-enter"
            onClick={closeAuthPopup}
            role="dialog"
            aria-modal="true"
            aria-label={authPopup === 'face' ? 'Verifikasi Face ID' : 'Verifikasi Touch ID'}
          >
            <div
              className="w-full max-w-[336px] rounded-[26px] ios-modal-surface p-5 space-y-4 ios-sheet-enter"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Popup Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2
                    className={`text-base font-bold tracking-tight ${
                      isLight ? 'text-[#1C1C1E]' : 'text-[#F5F5F7]'
                    }`}
                  >
                    {authPopup === 'face' ? 'Face ID' : 'Touch ID'}
                  </h2>
                  <p
                    className={`text-[11.5px] mt-0.5 leading-relaxed ${
                      isLight ? 'text-[#6E6E73]' : 'text-[#A1A1A6]'
                    }`}
                  >
                    {useFaceCameraView
                      ? 'Posisikan wajah di dalam lingkaran lalu tekan Pindai'
                      : authPopup === 'face'
                        ? 'Tahan ikon Face ID untuk verifikasi masuk'
                        : 'Tempel dan tahan jari pada sensor untuk masuk'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeAuthPopup}
                  aria-label="Tutup verifikasi"
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 cursor-pointer ${
                    isLight
                      ? 'bg-black/[0.06] hover:bg-black/[0.12] text-[#1C1C1E]'
                      : 'bg-white/[0.08] hover:bg-white/[0.15] text-[#F5F5F7]'
                  }`}
                >
                  <IOS27X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-col items-center text-center py-2 space-y-4">
                {useFaceCameraView ? (
                  <>
                    <button
                      type="button"
                      disabled={cameraStatus !== 'ready' || bioStatus === 'scanning' || bioStatus === 'success'}
                      onClick={handleCameraFaceVerify}
                      aria-label="Pindai wajah untuk masuk"
                      className={`relative w-32 h-32 rounded-full overflow-hidden border-2 flex items-center justify-center bg-black/55 transition-all duration-300 cursor-pointer disabled:cursor-default ${
                        bioStatus === 'success'
                          ? 'border-[#30D158] shadow-[0_0_28px_rgba(48,209,88,0.36)]'
                          : bioStatus === 'scanning'
                            ? 'border-[#64D2FF] shadow-[0_0_28px_rgba(100,210,255,0.34)]'
                            : bioStatus === 'error'
                              ? 'border-[#FF453A]'
                              : 'border-white/25'
                      }`}
                    >
                      <video
                        ref={loginFaceVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="-scale-x-100 w-full h-full object-cover"
                      />
                      {cameraStatus === 'loading' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#1C1C1E]/85 text-[#A1A1A6]">
                          <IOS27Camera className="w-6 h-6 animate-pulse" />
                          <span className="text-[11px]">Membuka kamera...</span>
                        </div>
                      )}
                      {bioStatus === 'scanning' && (
                        <span
                          aria-hidden="true"
                          className="biometric-scan-beam pointer-events-none absolute inset-x-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#64D2FF] to-transparent"
                        />
                      )}
                      {bioStatus === 'success' && (
                        <div className="absolute inset-0 bg-[#30D158]/25 backdrop-blur-[2px] flex items-center justify-center">
                          <IOS27Check className="w-11 h-11 text-[#30D158] ios-check-pop" />
                        </div>
                      )}
                    </button>

                    <p
                      className={`text-xs leading-relaxed px-2 font-medium ${
                        bioStatus === 'success'
                          ? 'text-[#30D158]'
                          : bioStatus === 'error'
                            ? 'text-[#FF453A]'
                            : isLight
                              ? 'text-[#6E6E73]'
                              : 'text-[#A1A1A6]'
                      }`}
                    >
                      {bioMessage ||
                        (cameraStatus === 'loading'
                          ? 'Menyiapkan kamera Face ID...'
                          : 'Tekan tombol Pindai Face ID di bawah untuk masuk.')}
                    </p>

                    <div className="w-full flex flex-col gap-2 pt-1">
                      {bioStatus !== 'success' && (
                        <button
                          type="button"
                          disabled={cameraStatus !== 'ready' || bioStatus === 'scanning'}
                          onClick={handleCameraFaceVerify}
                          className="w-full py-2.5 rounded-full bg-gradient-to-br from-[#DD1922] via-[#9F0F16] to-[#6E0A0E] shadow-[0_8px_20px_rgba(159,15,22,0.42)] hover:brightness-110 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
                        >
                          {bioStatus === 'scanning'
                            ? 'Memindai Wajah...'
                            : bioStatus === 'error'
                              ? 'Pindai Ulang'
                              : 'Pindai Face ID'}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {authPopup === 'face' && cameraError && (
                      <p className="text-[11px] text-[#FF9F0A] bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 rounded-xl px-3 py-1.5 leading-relaxed">
                        {cameraError}
                      </p>
                    )}

                    <button
                      type="button"
                      onPointerDown={() => startHoldVerification(authPopup)}
                      onPointerUp={() => stopHoldVerification(authPopup)}
                      onPointerLeave={() => stopHoldVerification(authPopup)}
                      onPointerCancel={() => stopHoldVerification(authPopup)}
                      onContextMenu={(e) => e.preventDefault()}
                      disabled={bioStatus === 'success'}
                      aria-label={
                        authPopup === 'face'
                          ? 'Tahan ikon Face ID untuk verifikasi'
                          : 'Tahan sensor Touch ID untuk verifikasi'
                      }
                      className={`relative w-28 h-28 rounded-full flex items-center justify-center select-none touch-none transition-transform duration-200 cursor-pointer ${
                        isHolding ? 'scale-95' : 'hover:scale-[1.02]'
                      }`}
                    >
                      <svg
                        viewBox="0 0 120 120"
                        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                      >
                        <circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke={isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.12)'}
                          strokeWidth="6"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke={
                            bioStatus === 'success'
                              ? '#30D158'
                              : authPopup === 'face'
                                ? '#0A84FF'
                                : '#DD1922'
                          }
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 52}
                          strokeDashoffset={
                            (2 * Math.PI * 52) *
                            (1 - (bioStatus === 'success' ? 100 : holdProgress) / 100)
                          }
                        />
                      </svg>

                      <div
                        className={`w-22 h-22 rounded-full flex items-center justify-center transition-colors ${
                          bioStatus === 'success'
                            ? 'bg-[#30D158]/20 text-[#30D158]'
                            : isHolding
                              ? authPopup === 'face'
                                ? 'bg-[#0A84FF]/20 text-[#0A84FF]'
                                : 'bg-[#DD1922]/20 text-[#DD1922]'
                              : bioStatus === 'error'
                                ? 'bg-[#FF453A]/15 text-[#FF453A]'
                                : isLight
                                  ? 'bg-black/[0.05] text-[#1C1C1E]'
                                  : 'bg-white/[0.07] text-[#F5F5F7]'
                        }`}
                      >
                        {bioStatus === 'success' ? (
                          <IOS27Check className="w-10 h-10 ios-check-pop" />
                        ) : authPopup === 'face' ? (
                          <IOS27ScanFace className="w-11 h-11" />
                        ) : (
                          <IOS27Fingerprint className="w-11 h-11" />
                        )}
                      </div>
                    </button>

                    <p
                      className={`text-xs leading-relaxed px-2 font-medium ${
                        bioStatus === 'success'
                          ? 'text-[#30D158]'
                          : bioStatus === 'error'
                            ? 'text-[#FF453A]'
                            : isLight
                              ? 'text-[#6E6E73]'
                              : 'text-[#A1A1A6]'
                      }`}
                    >
                      {bioMessage ||
                        (authPopup === 'face'
                          ? 'Tekan dan tahan ikon Face ID hingga lingkaran penuh.'
                          : 'Tekan dan tahan sensor Touch ID hingga lingkaran penuh.')}
                    </p>
                  </>
                )}

                <div className="flex items-center justify-center gap-4 pt-1 flex-wrap">
                  {authPopup === 'face' &&
                    securityConfig.faceEnrolledMode !== 'hold' &&
                    cameraStatus === 'unavailable' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCameraError('');
                          setCameraRetryNonce((n) => n + 1);
                        }}
                        className="text-xs font-semibold text-[#0A84FF] hover:underline cursor-pointer"
                      >
                        Coba Kamera
                      </button>
                    )}
                  {authPopup === 'face' && securityConfig.touchIdEnabled && (
                    <button
                      type="button"
                      onClick={() => openBiometricPopup('touch')}
                      className={`text-xs font-semibold transition-colors cursor-pointer ${
                        isLight
                          ? 'text-[#6E6E73] hover:text-[#1C1C1E]'
                          : 'text-[#A1A1A6] hover:text-[#F5F5F7]'
                      }`}
                    >
                      Gunakan Touch ID
                    </button>
                  )}
                  {authPopup === 'touch' && securityConfig.faceIdEnabled && (
                    <button
                      type="button"
                      onClick={() => openBiometricPopup('face')}
                      className={`text-xs font-semibold transition-colors cursor-pointer ${
                        isLight
                          ? 'text-[#6E6E73] hover:text-[#1C1C1E]'
                          : 'text-[#A1A1A6] hover:text-[#F5F5F7]'
                      }`}
                    >
                      Gunakan Face ID
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openPinPopup}
                    className={`text-xs font-semibold transition-colors cursor-pointer ${
                      isLight
                        ? 'text-[#DD1922] hover:text-[#B8121B]'
                        : 'text-[#FF4B55] hover:text-[#FF7078]'
                    }`}
                  >
                    Gunakan PIN
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
