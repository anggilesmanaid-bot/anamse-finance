import {
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  IOS27ArrowLeft,
  IOS27Camera,
  IOS27Check,
  IOS27Fingerprint,
  IOS27Lock,
  IOS27Moon,
  IOS27Pencil,
  IOS27Plus,
  IOS27RotateCcw,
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
import mascotDarkWaveUrl from '../assets/images/mascot_dark_wave_cutout.png';

type AuthPopupMode = 'none' | 'pin' | 'face' | 'touch';
type MascotPose = 'idle' | 'blink' | 'wave';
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
  const screenBg = isLight ? '#F5F6FA' : '#0B0B0E';
  const titleInk = isLight ? '#1C1C1E' : '#F5F5F7';
  const mutedInk = isLight ? '#6B7280' : '#9CA3AF';
  const navBg = isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(30, 30, 34, 0.92)';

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
          <stop offset="0%" stopColor="#30D158" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#30D158" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="phoneChartRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF453A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FF453A" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* App Viewport Base */}
      <rect x="0" y="0" width="120" height="258" fill={screenBg} />

      {/* Top App Header (below Dynamic Island / Speaker) */}
      <g transform="translate(8, 22)">
        {/* Tiny Red Ribbon Mark */}
        <path
          d="M0 9 C2 3, 4.5 3, 6.2 7 C7.6 10.2, 8.6 10.2, 9.8 6 C11 1.8, 13.4 2, 15.6 9 L13.4 9 C12 4.8, 11 4.8, 10 8 C8.8 11.6, 7 11.6, 5.8 8.2 C4.5 4.8, 3.2 4.8, 2 9 Z"
          fill="#DD1922"
        />
        <text
          x="19"
          y="7"
          fill={titleInk}
          fontSize="6.5"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          letterSpacing="0.4"
        >
          ANAMSEL
        </text>
        <text
          x="19.3"
          y="12.5"
          fill={mutedInk}
          fontSize="3.4"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          letterSpacing="1.2"
        >
          FINANCE
        </text>
        {/* User Avatar Dot */}
        <circle cx="99" cy="6.5" r="5" fill="#DD1922" fillOpacity="0.16" />
        <circle cx="99" cy="5.5" r="1.9" fill="#DD1922" />
        <path d="M95.6 10 C96.4 8.2, 101.6 8.2, 102.4 10" fill="#DD1922" />
      </g>

      {/* 1. Hero Net Worth Card ("Aset Bersih") */}
      <g transform="translate(8, 41)">
        <rect width="104" height="74" rx="11" fill="url(#phoneHeroGrad)" />
        <circle cx="92" cy="10" r="22" fill="#FFFFFF" fillOpacity="0.11" />
        <text
          x="9"
          y="14"
          fill="#FFFFFF"
          fillOpacity="0.92"
          fontSize="6.8"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          Aset Bersih
        </text>
        <text
          x="9"
          y="33"
          fill="#FFFFFF"
          fontSize="12.5"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          letterSpacing="-0.3"
        >
          Rp 125,8 Jt
        </text>
        {/* Asset vs Liability Ratio Bar */}
        <text
          x="9"
          y="45"
          fill="#FFFFFF"
          fillOpacity="0.78"
          fontSize="4.6"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
        >
          Rasio Kekayaan
        </text>
        <text
          x="95"
          y="45"
          textAnchor="end"
          fill="#FFFFFF"
          fontSize="4.6"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          82% Aset
        </text>
        <rect x="9" y="48.5" width="86" height="3.5" rx="1.75" fill="#FFFFFF" fillOpacity="0.2" />
        <rect x="9" y="48.5" width="70" height="3.5" rx="1.75" fill="#30D158" />
        <rect x="79" y="48.5" width="16" height="3.5" rx="1.75" fill="#FF453A" />
        <line x1="9" y1="58" x2="95" y2="58" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.7" />
        <text
          x="9"
          y="66.5"
          fill="#FFFFFF"
          fillOpacity="0.86"
          fontSize="4.8"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
        >
          Aset Rp 152 Jt − Hutang Rp 26 Jt
        </text>
      </g>

      {/* 2. Quick Menu Card ("Menu Lainnya") */}
      <g transform="translate(8, 121)">
        <rect
          width="104"
          height="50"
          rx="10"
          fill={cardBg}
          stroke={cardBorder}
          strokeWidth="0.8"
        />
        <text
          x="8"
          y="12"
          fill={titleInk}
          fontSize="6.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          Menu Lainnya
        </text>

        {/* 4 Colorful App Tiles */}
        <g transform="translate(8, 17.5)">
          <rect x="0" y="0" width="18" height="18" rx="5" fill="#FF5A36" />
          <circle cx="9" cy="9" r="3.8" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="9" y="25.5" textAnchor="middle" fill={mutedInk} fontSize="4.2" fontWeight="600" fontFamily="system-ui, sans-serif">
            Kategori
          </text>

          <rect x="23" y="0" width="18" height="18" rx="5" fill="#F59E0B" />
          <rect x="28.5" y="5.5" width="7" height="7" rx="1.5" fill="none" stroke="#FFFFFF" strokeWidth="1.3" />
          <text x="32" y="25.5" textAnchor="middle" fill={mutedInk} fontSize="4.2" fontWeight="600" fontFamily="system-ui, sans-serif">
            Aset
          </text>

          <rect x="46" y="0" width="18" height="18" rx="5" fill="#3B82F6" />
          <path d="M51 9 H59 M55 5 V13" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
          <text x="55" y="25.5" textAnchor="middle" fill={mutedInk} fontSize="4.2" fontWeight="600" fontFamily="system-ui, sans-serif">
            Hutang
          </text>

          <rect x="69" y="0" width="18" height="18" rx="5" fill="#10B981" />
          <path d="M74 11 L77 8 L79.5 10.5 L82.5 6.5" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="78" y="25.5" textAnchor="middle" fill={mutedInk} fontSize="4.2" fontWeight="600" fontFamily="system-ui, sans-serif">
            Anggaran
          </text>
        </g>
      </g>

      {/* 3. Trend Chart Card ("Arus Kas") */}
      <g transform="translate(8, 177)">
        <rect
          width="104"
          height="46"
          rx="10"
          fill={cardBg}
          stroke={cardBorder}
          strokeWidth="0.8"
        />
        <text
          x="8"
          y="11.5"
          fill={titleInk}
          fontSize="6.2"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
        >
          Arus Kas
        </text>
        <circle cx="88" cy="9.5" r="2" fill="#30D158" />
        <circle cx="94" cy="9.5" r="2" fill="#FF453A" />

        {/* Mini Gridlines */}
        <line x1="8" y1="22" x2="96" y2="22" stroke={cardBorder} strokeWidth="0.6" />
        <line x1="8" y1="31" x2="96" y2="31" stroke={cardBorder} strokeWidth="0.6" />

        {/* Green Income Curve + Area */}
        <path
          d="M8 35 C24 31, 36 23, 52 25 C68 27, 80 17, 96 15 L96 40 L8 40 Z"
          fill="url(#phoneChartGreen)"
        />
        <path
          d="M8 35 C24 31, 36 23, 52 25 C68 27, 80 17, 96 15"
          fill="none"
          stroke="#30D158"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Red Expense Curve + Area */}
        <path
          d="M8 38 C24 36, 40 32, 56 33 C72 34, 84 29, 96 27 L96 40 L8 40 Z"
          fill="url(#phoneChartRed)"
        />
        <path
          d="M8 38 C24 36, 40 32, 56 33 C72 34, 84 29, 96 27"
          fill="none"
          stroke="#FF453A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* 4. Floating Liquid Glass Bottom Pill Nav */}
      <g transform="translate(12, 229)">
        <rect
          width="96"
          height="19"
          rx="9.5"
          fill={navBg}
          stroke={cardBorder}
          strokeWidth="0.8"
        />
        <circle cx="13" cy="9.5" r="3" fill={titleInk} />
        <circle cx="30" cy="9.5" r="2.6" fill={mutedInk} fillOpacity="0.6" />
        {/* Center Glowing Red Add Button */}
        <circle cx="48" cy="9.5" r="6.8" fill="url(#phoneNavAddGrad)" />
        <path d="M45 9.5 H51 M48 6.5 V12.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="66" cy="9.5" r="2.6" fill={mutedInk} fillOpacity="0.6" />
        <circle cx="83" cy="9.5" r="2.6" fill={mutedInk} fillOpacity="0.6" />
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
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<EditableTargetId>('mascot');
  const [stageLayout, setStageLayout] = useState<LoginStageLayout>(() => loadSavedStageLayout());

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

  const dragSessionRef = useRef<{
    target: EditableTargetId;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const isLight = profile.themeMode === 'light';

  useEffect(() => {
    try {
      window.localStorage.setItem(LOGIN_LAYOUT_STORAGE_KEY, JSON.stringify(stageLayout));
    } catch {
      // Ignore storage quota errors
    }
  }, [stageLayout]);

  useEffect(() => {
    if (!loginScreenOpen) {
      stopLoginCamera();
      return;
    }
    clearBioTimers();
    stopLoginCamera();
    setAuthPopup('none');
    setIsEditMode(false);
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

  // Subtle living character animation: periodic blinking and friendly wave (dark mode)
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

    const runCycle = (step: number) => {
      if (cancelled) return;
      if (!isLight && step % 2 === 0) {
        // Friendly smooth wave gesture
        setMascotPose('wave');
        schedule(() => {
          setMascotPose('idle');
          schedule(() => runCycle(step + 1), 2400);
        }, 2350);
      } else {
        // Quick natural blink
        setMascotPose('blink');
        schedule(() => {
          setMascotPose('idle');
          schedule(() => runCycle(step + 1), 2900);
        }, 165);
      }
    };

    schedule(() => {
      if (!isLight) {
        runCycle(0);
      } else {
        runCycle(1);
      }
    }, 850);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [loginScreenOpen, authPopup, isLight]);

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
      await signInGoogle();
      if (!pinEnabled && !securityConfig.faceIdEnabled && !securityConfig.touchIdEnabled) {
        closeLoginScreen();
      }
    } finally {
      setSigningInGoogle(false);
    }
  };

  const updateTargetTransform = useCallback(
    (target: EditableTargetId, patch: Partial<ObjectTransform>) => {
      const bounds = SCALE_BOUNDS[target];
      setStageLayout((prev) => {
        const current = prev[target];
        return {
          ...prev,
          [target]: {
            x: patch.x !== undefined ? Math.round(clampNumber(patch.x, -160, 160)) : current.x,
            y: patch.y !== undefined ? Math.round(clampNumber(patch.y, -150, 150)) : current.y,
            scale:
              patch.scale !== undefined
                ? Number(clampNumber(patch.scale, bounds.min, bounds.max).toFixed(2))
                : current.scale,
          },
        };
      });
    },
    []
  );

  const handleTargetPointerDown = (
    target: EditableTargetId,
    e: ReactPointerEvent<HTMLElement>
  ) => {
    if (!isEditMode) return;
    e.stopPropagation();
    e.preventDefault();
    setSelectedTarget(target);
    e.currentTarget.setPointerCapture(e.pointerId);
    const current = stageLayout[target];
    dragSessionRef.current = {
      target,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: current.x,
      originY: current.y,
    };
  };

  const handleTargetPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const drag = dragSessionRef.current;
    if (!isEditMode || !drag) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    updateTargetTransform(drag.target, {
      x: drag.originX + dx,
      y: drag.originY + dy,
    });
  };

  const handleTargetPointerEnd = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragSessionRef.current = null;
  };

  const handleTargetWheel = (target: EditableTargetId, e: ReactWheelEvent<HTMLElement>) => {
    if (!isEditMode) return;
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    setSelectedTarget(target);
    updateTargetTransform(target, { scale: stageLayout[target].scale + delta });
  };

  const handleResetLayout = () => {
    setStageLayout(DEFAULT_LOGIN_LAYOUT);
    showToast('Posisi & ukuran objek dikembalikan ke bawaan', 'info');
  };

  if (!loginScreenOpen) return null;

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
  const hasAnyBiometric = securityConfig.faceIdEnabled || securityConfig.touchIdEnabled;

  const brandLockup = (
    <div className="inline-flex items-center justify-center gap-2.5">
      <img
        src="/assets/aistudio/logo_anamsel_transparent.png"
        alt="Logo ANAMSEL"
        className={`h-[24px] w-auto object-contain shrink-0 select-none pointer-events-none ${
          isLight
            ? 'drop-shadow-[0_2px_6px_rgba(221,25,34,0.16)]'
            : 'drop-shadow-[0_2px_8px_rgba(221,25,34,0.32)]'
        }`}
      />
      <div className="flex flex-col items-start justify-center gap-[3px] min-w-0">
        <img
          src="/assets/aistudio/Salinan_dari_COMING_2_829f2b0c.PNG"
          alt="ANAMSEL"
          className={`h-[13px] w-auto object-contain object-left select-none pointer-events-none ${
            isLight ? 'brightness-0 opacity-90' : 'opacity-95'
          }`}
        />
        <span
          className={`font-samsung-sharp text-[7.5px] font-bold tracking-[0.44em] uppercase leading-none pl-[1px] ${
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
        aria-hidden={!isEditMode}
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

        {/* Top-anchored fluted / reeded glass arch curtain (editable in Edit Mode) */}
        <div
          onPointerDown={(e) => handleTargetPointerDown('arch', e)}
          onPointerMove={handleTargetPointerMove}
          onPointerUp={handleTargetPointerEnd}
          onPointerCancel={handleTargetPointerEnd}
          onWheel={(e) => handleTargetWheel('arch', e)}
          className={`absolute top-0 left-1/2 w-[92%] max-w-[390px] sm:max-w-[460px] lg:max-w-[540px] h-[48dvh] min-h-[260px] max-h-[460px] rounded-b-[115px] sm:rounded-b-[140px] overflow-hidden origin-top ${
            isEditMode && selectedTarget === 'arch'
              ? `pointer-events-auto touch-none cursor-grab active:cursor-grabbing ring-2 ring-dashed z-20 ${
                  isLight ? 'ring-[#DD1922]/80' : 'ring-white/80'
                }`
              : ''
          }`}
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
        {/* Top Bar: Theme Toggle + Edit Button on Left */}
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

            <button
              type="button"
              onClick={() => setIsEditMode((prev) => !prev)}
              aria-label={isEditMode ? 'Selesai edit halaman login' : 'Edit halaman login'}
              aria-pressed={isEditMode}
              title={isEditMode ? 'Selesai mengedit' : 'Edit posisi & ukuran objek'}
              className={`h-9 rounded-full flex items-center justify-center gap-1.5 transition-all active:scale-90 cursor-pointer ${
                isEditMode
                  ? isLight
                    ? 'px-3 bg-[#B8111B] text-white ring-2 ring-[#DD1922]/25 font-bold text-[11.5px] shadow-[0_6px_18px_rgba(221,25,34,0.26)]'
                    : 'px-3 bg-white text-[#B8111B] ring-2 ring-white/50 font-bold text-[11.5px] shadow-[0_6px_18px_rgba(65,3,8,0.28)]'
                  : isLight
                    ? 'w-9 bg-white hover:bg-[#FAF7F8] border border-black/[0.08] text-[#1C1416] shadow-[0_6px_18px_rgba(15,23,42,0.08)]'
                    : 'w-9 bg-white/18 hover:bg-white/28 border border-white/30 text-white backdrop-blur-md shadow-[0_6px_18px_rgba(65,3,8,0.28)]'
              }`}
            >
              {isEditMode ? (
                <>
                  <IOS27Check className="w-3.5 h-3.5" />
                  <span>Selesai</span>
                </>
              ) : (
                <IOS27Pencil className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </header>

        {/* Reference Asymmetric Hero Stage: Bold Left Copy + Badges & Right 3D Mascot */}
        <div
          className={`relative w-full flex-1 flex items-center my-2 sm:my-4 min-h-[250px] sm:min-h-[340px] lg:min-h-[410px] ${
            isEditMode && selectedTarget === 'arch' ? 'pointer-events-none' : ''
          }`}
        >
          {/* Left Hero Copy + White Highlight Card + Accent Pill (Draggable & Zoomable) */}
          <div
            onPointerDown={(e) => handleTargetPointerDown('copy', e)}
            onPointerMove={handleTargetPointerMove}
            onPointerUp={handleTargetPointerEnd}
            onPointerCancel={handleTargetPointerEnd}
            onWheel={(e) => handleTargetWheel('copy', e)}
            className={`relative z-20 w-[60%] sm:w-[56%] lg:w-[52%] space-y-2.5 sm:space-y-3.5 text-left pr-1 origin-left ${
              isEditMode
                ? `touch-none cursor-grab active:cursor-grabbing rounded-2xl p-2 -m-2 transition-shadow ${
                    selectedTarget === 'copy'
                      ? isLight
                        ? 'ring-2 ring-dashed ring-[#DD1922]/85 bg-[#DD1922]/[0.04] shadow-[0_0_0_4px_rgba(221,25,34,0.08)]'
                        : 'ring-2 ring-dashed ring-white/90 bg-white/[0.08] shadow-[0_0_0_4px_rgba(255,255,255,0.12)]'
                      : isLight
                        ? 'ring-1 ring-black/15 hover:ring-black/30'
                        : 'ring-1 ring-white/30 hover:ring-white/60'
                  }`
                : ''
            }`}
            style={{
              transform: `translate3d(${stageLayout.copy.x}px, ${stageLayout.copy.y}px, 0) scale(${stageLayout.copy.scale})`,
            }}
          >
            {isEditMode && selectedTarget === 'copy' && (
              <span
                className={`pointer-events-none inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold shadow-sm ${
                  isLight ? 'bg-[#B8111B] text-white' : 'bg-white text-[#B8111B]'
                }`}
              >
                Teks · {Math.round(stageLayout.copy.scale * 100)}%
              </span>
            )}
            <h1
              className={`font-samsung-sharp text-[clamp(26px,7.2vw,33px)] sm:text-[clamp(34px,4.6vw,44px)] lg:text-[48px] font-extrabold leading-[1.05] tracking-tight ${
                isLight
                  ? 'text-[#1C1416]'
                  : 'text-white drop-shadow-[0_3px_12px_rgba(75,4,10,0.38)]'
              }`}
            >
              <span className="whitespace-nowrap">Selamat Datang,</span>
              <br />
              <span className={isLight ? 'text-[#B8111B]' : ''}>{greetingName}!</span>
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

          {/* Right Zoomed-In 3D Character fading into the lower gradient (Draggable & Zoomable) */}
          <div
            onPointerDown={(e) => handleTargetPointerDown('mascot', e)}
            onPointerMove={handleTargetPointerMove}
            onPointerUp={handleTargetPointerEnd}
            onPointerCancel={handleTargetPointerEnd}
            onWheel={(e) => handleTargetWheel('mascot', e)}
            className={`z-10 absolute right-[-26px] sm:right-[-8px] lg:right-2 bottom-[-18px] sm:bottom-[-12px] w-[clamp(218px,58vw,272px)] sm:w-[clamp(270px,38vw,336px)] lg:w-[380px] h-[clamp(286px,40dvh,356px)] sm:h-[clamp(340px,45dvh,426px)] lg:h-[clamp(380px,50dvh,470px)] flex items-end justify-center ${
              isEditMode
                ? `pointer-events-auto touch-none cursor-grab active:cursor-grabbing rounded-3xl ${
                    selectedTarget === 'mascot'
                      ? isLight
                        ? 'ring-2 ring-dashed ring-[#DD1922]/85 bg-[#DD1922]/[0.04] z-30'
                        : 'ring-2 ring-dashed ring-white/90 bg-white/[0.06] z-30'
                      : isLight
                        ? 'ring-1 ring-black/15 hover:ring-black/30'
                        : 'ring-1 ring-white/30 hover:ring-white/60'
                  }`
                : 'pointer-events-none'
            }`}
            style={{
              transform: `translate3d(${stageLayout.mascot.x}px, ${stageLayout.mascot.y}px, 0)`,
            }}
          >
            {isEditMode && selectedTarget === 'mascot' && (
              <span
                className={`pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-30 inline-flex items-center px-2.5 py-0.5 rounded-full text-[9.5px] font-bold shadow-md whitespace-nowrap ${
                  isLight ? 'bg-[#B8111B] text-white' : 'bg-white text-[#B8111B]'
                }`}
              >
                Karakter · {Math.round(stageLayout.mascot.scale * 100)}%
              </span>
            )}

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
                maskImage: isEditMode
                  ? 'linear-gradient(to bottom, black 82%, transparent 100%)'
                  : 'linear-gradient(to bottom, black 74%, transparent 100%)',
                WebkitMaskImage: isEditMode
                  ? 'linear-gradient(to bottom, black 82%, transparent 100%)'
                  : 'linear-gradient(to bottom, black 74%, transparent 100%)',
              }}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  !isLight && mascotPose === 'wave' ? 'login-mascot-wave' : ''
                }`}
              >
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
                            left: '75.44%',
                            top: '49.73%',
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
                          className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-opacity duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            mascotPose === 'wave' ? 'opacity-0' : 'opacity-100'
                          }`}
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
                        <img
                          src={mascotDarkWaveUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-opacity duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            mascotPose === 'wave' ? 'opacity-100' : 'opacity-0'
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
          <h2
            className={`font-samsung-sharp text-[clamp(17px,4.5vw,20px)] font-semibold leading-[1.26] tracking-tight px-2 ${
              isLight ? 'text-[#1C1416]' : 'text-white'
            }`}
          >
            Apa yang kamu butuhkan hari ini?
          </h2>

          <div className="space-y-2 pt-0.5">
            <button
              type="button"
              onClick={handlePrimaryLogin}
              className={`w-full py-3.5 sm:py-3 px-5 rounded-full font-bold text-[14px] tracking-tight transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer flex items-center justify-center gap-2 ${
                isLight
                  ? 'shadow-[0_12px_26px_rgba(221,25,34,0.28)]'
                  : 'shadow-[0_10px_24px_rgba(0,0,0,0.25)]'
              }`}
              style={
                isLight
                  ? {
                      background: 'linear-gradient(135deg, #DD1922 0%, #9F0F16 100%)',
                      color: '#FFFFFF',
                    }
                  : {
                      backgroundColor: '#FFFFFF',
                      color: '#B8111B',
                    }
              }
            >
              {securityConfig.faceIdEnabled ? (
                <IOS27ScanFace className="w-4 h-4 shrink-0" />
              ) : securityConfig.touchIdEnabled ? (
                <IOS27Fingerprint className="w-4 h-4 shrink-0" />
              ) : (
                <IOS27Lock className="w-4 h-4 shrink-0" />
              )}
              <span>Log In</span>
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
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                      <path
                        fill={isLight ? '#48484A' : '#FFFFFF'}
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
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

      {/* Floating Frosted Glass Object Editor Panel (visible when Edit Mode is ON) */}
      {isEditMode && (
        <div
          className="fixed bottom-[max(1rem,calc(env(safe-area-inset-bottom,0px)+0.5rem))] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[366px] rounded-[24px] bg-[#140407]/82 backdrop-blur-2xl border border-white/25 p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] space-y-3 ios-sheet-enter"
          role="region"
          aria-label="Editor Posisi dan Ukuran Objek"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[12px] font-bold text-white leading-tight">
                Edit Objek Halaman Login
              </p>
              <p className="text-[10px] text-white/70 mt-0.5">
                Geser objek langsung di layar atau atur ukuran
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleResetLayout}
                aria-label="Reset posisi dan ukuran"
                title="Reset ke bawaan"
                className="w-8 h-8 rounded-full bg-white/12 hover:bg-white/22 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
              >
                <IOS27RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsEditMode(false)}
                className="h-8 px-3 rounded-full bg-white text-[#B8111B] text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
              >
                <IOS27Check className="w-3.5 h-3.5" />
                <span>Simpan</span>
              </button>
            </div>
          </div>

          {/* Target Object Selector */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-white/10">
            {(
              [
                { id: 'mascot', label: 'Karakter' },
                { id: 'copy', label: 'Teks' },
                { id: 'arch', label: 'Lengkung' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedTarget(item.id)}
                className={`py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  selectedTarget === item.id
                    ? 'bg-white text-[#B8111B] shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Zoom Slider + Fine Controls */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10.5px] text-white/80 font-medium">
              <span>Ukuran (Zoom)</span>
              <span className="tabular-nums font-bold text-white">
                {Math.round(stageLayout[selectedTarget].scale * 100)}% · X:{stageLayout[selectedTarget].x} Y:{stageLayout[selectedTarget].y}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Perkecil objek"
                onClick={() =>
                  updateTargetTransform(selectedTarget, {
                    scale: stageLayout[selectedTarget].scale - 0.06,
                  })
                }
                className="w-7 h-7 rounded-full bg-white/14 hover:bg-white/24 text-white text-sm font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-90"
              >
                -
              </button>
              <input
                type="range"
                aria-label="Atur skala objek"
                min={SCALE_BOUNDS[selectedTarget].min}
                max={SCALE_BOUNDS[selectedTarget].max}
                step={0.02}
                value={stageLayout[selectedTarget].scale}
                onChange={(e) =>
                  updateTargetTransform(selectedTarget, { scale: Number(e.target.value) })
                }
                className="w-full accent-white cursor-pointer"
              />
              <button
                type="button"
                aria-label="Perbesar objek"
                onClick={() =>
                  updateTargetTransform(selectedTarget, {
                    scale: stageLayout[selectedTarget].scale + 0.06,
                  })
                }
                className="w-7 h-7 rounded-full bg-white/14 hover:bg-white/24 text-white flex items-center justify-center shrink-0 cursor-pointer active:scale-90"
              >
                <IOS27Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-screen Passcode / PIN Entry Page */}
      {authPopup === 'pin' && (
        <div
          className={`fixed inset-0 z-[75] h-dvh flex flex-col overflow-y-auto overscroll-contain ios-page-enter pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] ${
            isLight
              ? 'text-[#1C1C1E]'
              : 'text-[#F5F5F7]'
          }`}
          style={{
            background: isLight
              ? 'linear-gradient(160deg, rgba(255,255,255,0.92) 0%, rgba(236,236,240,0.9) 52%, rgba(215,215,222,0.92) 100%)'
              : 'linear-gradient(160deg, rgba(39,39,43,0.92) 0%, rgba(20,20,23,0.93) 48%, rgba(7,7,9,0.95) 82%, rgba(0,0,0,0.97) 100%)',
            backdropFilter: 'blur(40px) saturate(160%)',
            WebkitBackdropFilter: 'blur(40px) saturate(160%)',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Halaman Masukkan PIN"
        >
          {/* Subtle monochrome radial depth behind frosted glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden"
          >
            <div
              className="absolute top-[-16%] left-1/2 -translate-x-1/2 w-[clamp(300px,78vw,640px)] h-[clamp(220px,42dvh,420px)] rounded-full blur-[110px]"
              style={{
                background: isLight
                  ? 'radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, transparent 72%)',
              }}
            />
            <div
              className="absolute bottom-[-18%] right-[-10%] w-[clamp(260px,62vw,520px)] h-[clamp(200px,40dvh,380px)] rounded-full blur-[110px]"
              style={{
                background: isLight
                  ? 'radial-gradient(circle, rgba(0, 0, 0, 0.08) 0%, transparent 74%)'
                  : 'radial-gradient(circle, rgba(160, 160, 170, 0.1) 0%, transparent 74%)',
              }}
            />
          </div>

          {/* Responsive top bar */}
          <div className="relative z-10 w-full max-w-[460px] md:max-w-[720px] mx-auto px-1 sm:px-2 pt-2 sm:pt-3 pb-1 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => setAuthPopup('none')}
              aria-label="Kembali ke halaman login"
              className={`inline-flex items-center gap-1 h-9 pl-2.5 pr-3.5 rounded-full text-[13px] font-medium transition-all active:scale-95 cursor-pointer backdrop-blur-2xl touch-manipulation ${
                isLight
                  ? 'bg-black/[0.06] hover:bg-black/[0.1] text-[#1C1C1E]'
                  : 'bg-white/[0.1] hover:bg-white/[0.16] text-white/92'
              }`}
            >
              <IOS27ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
          </div>

          {/* Centered device-adaptive PIN layout (full-bleed on phones, refined glass panel on tablet/desktop, side-by-side on short landscape) */}
          <div className="relative z-10 flex-1 w-full flex items-center justify-center py-[clamp(8px,2.2dvh,28px)]">
            <div
              className={`w-full max-w-[400px] sm:max-w-[420px] [@media(max-height:540px)]:max-w-[660px] px-3 sm:px-8 [@media(max-height:540px)]:px-6 py-[clamp(8px,2.4dvh,24px)] sm:py-9 [@media(max-height:540px)]:py-5 flex flex-col [@media(max-height:540px)]:flex-row items-center justify-center gap-[clamp(16px,3.2dvh,30px)] [@media(max-height:540px)]:gap-8 sm:rounded-[32px] transition-colors ${
                isLight
                  ? 'sm:bg-white/48 sm:shadow-[0_24px_64px_rgba(0,0,0,0.08)] sm:backdrop-blur-3xl'
                  : 'sm:bg-white/[0.05] sm:shadow-[0_24px_64px_rgba(0,0,0,0.48)] sm:backdrop-blur-3xl'
              }`}
            >
              {/* Lock icon + title */}
              <div className="flex flex-col items-center text-center gap-[clamp(8px,1.6dvh,14px)] [@media(max-height:540px)]:max-w-[220px] shrink-0">
                <div
                  className={`w-[clamp(46px,6.4dvh,58px)] h-[clamp(46px,6.4dvh,58px)] rounded-[22.5%] flex items-center justify-center backdrop-blur-2xl ${
                    pinError
                      ? 'bg-[#FF3B30]/18 text-[#FF3B30]'
                      : isLight
                        ? 'bg-white/75 text-[#1C1C1E] shadow-[0_6px_20px_rgba(0,0,0,0.08)]'
                        : 'bg-white/[0.11] text-[#F5F5F7] shadow-[0_6px_20px_rgba(0,0,0,0.3)]'
                  }`}
                >
                  <IOS27Lock className="w-[clamp(20px,2.7dvh,24px)] h-[clamp(20px,2.7dvh,24px)]" />
                </div>

                <div className="space-y-1">
                  <h2 className="text-[clamp(19px,2.6vw,23px)] font-semibold tracking-tight leading-tight">
                    Masukkan Kode Sandi
                  </h2>
                  <p
                    className={`text-[clamp(12px,1.8vw,13.5px)] leading-relaxed min-h-[18px] transition-colors max-w-[260px] mx-auto ${
                      pinMessage
                        ? isLight
                          ? 'text-[#C9151E] font-medium'
                          : 'text-[#FF6961] font-medium'
                        : isLight
                          ? 'text-[#6E6E73]'
                          : 'text-white/60'
                    }`}
                  >
                    {pinMessage
                      ? pinMessage
                      : usingTempPin
                        ? `PIN sementara pratinjau: ${TEMP_PREVIEW_PIN}`
                        : 'Masukkan 6 digit kunci sandi Anda'}
                  </p>
                </div>
              </div>

              {/* Passcode Dots + Glass Keypad */}
              <div className="w-full max-w-[300px] [@media(max-height:540px)]:max-w-[250px]">
                <PinKeypad
                  variant="ios27"
                  value={pinInput}
                  length={6}
                  error={pinError}
                  lightSurface={isLight}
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
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer touch-manipulation ${
                          isLight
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
                      className={`px-2.5 py-1.5 rounded-full text-[clamp(13px,2vw,15px)] font-medium tracking-tight transition-all active:scale-90 cursor-pointer touch-manipulation whitespace-nowrap ${
                        isLight
                          ? 'text-[#1C1C1E]/80 hover:bg-black/[0.06]'
                          : 'text-white/82 hover:bg-white/[0.1]'
                      }`}
                    >
                      Batal
                    </button>
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}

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
