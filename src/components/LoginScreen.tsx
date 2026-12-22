import { type CSSProperties, useCallback, useEffect, useState } from 'react';
import {
  IOS27ArrowLeft,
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
import { authenticatePlatformBiometric, verifyStoredPin } from '../lib/appSecurity';
import mascotLightIdleUrl from '../assets/images/mascot_light_idle_cutout.png';
import mascotLightBlinkUrl from '../assets/images/mascot_light_blink_cutout.png';
import mascotDarkIdleUrl from '../assets/images/mascot_dark_idle_cutout.png';
import mascotDarkBlinkUrl from '../assets/images/mascot_dark_blink_cutout.png';
import mascotDarkWaveUrl from '../assets/images/mascot_dark_wave_cutout.png';

type AuthPopupMode = 'none' | 'pin' | 'face' | 'touch';
type MascotPose = 'idle' | 'blink' | 'wave';

export function LoginScreen() {
  const {
    isGuestMode,
    profile,
    updatePreferences,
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
  const [bioStatus, setBioStatus] = useState<'idle' | 'scanning' | 'error'>('idle');
  const [bioMessage, setBioMessage] = useState('');
  const [mascotPose, setMascotPose] = useState<MascotPose>('idle');

  const isLight = profile.themeMode === 'light';

  useEffect(() => {
    if (!loginScreenOpen) return;
    setAuthPopup('none');
    setPinInput('');
    setPinError(false);
    setPinMessage('');
    setBioStatus('idle');
    setBioMessage('');
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [loginScreenOpen]);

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
        // Friendly wave gesture
        setMascotPose('wave');
        schedule(() => {
          setMascotPose('idle');
          schedule(() => runCycle(step + 1), 2400);
        }, 1550);
      } else {
        // Quick natural blink
        setMascotPose('blink');
        schedule(() => {
          setMascotPose('idle');
          schedule(() => runCycle(step + 1), 2900);
        }, 155);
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

  const runBiometricCheck = useCallback(
    async (kind: 'face' | 'touch') => {
      const label = kind === 'face' ? 'Face ID' : 'Touch ID';
      setBioStatus('scanning');
      setBioMessage(`Memverifikasi ${label}...`);
      const res = await authenticatePlatformBiometric(
        securityConfig.webAuthnCredentialId,
        label
      );
      if (!res.ok) {
        setBioStatus('error');
        setBioMessage(res.message);
        return;
      }
      setBioStatus('idle');
      setBioMessage('');
      setAuthPopup('none');
      showToast(`Masuk dengan ${label} berhasil`, 'success');
      closeLoginScreen();
    },
    [securityConfig.webAuthnCredentialId, showToast, closeLoginScreen]
  );

  const openBiometricPopup = (kind: 'face' | 'touch') => {
    setPinInput('');
    setPinError(false);
    setPinMessage('');
    setAuthPopup(kind);
    void runBiometricCheck(kind);
  };

  const openPinPopup = () => {
    setPinInput('');
    setPinError(false);
    setPinMessage('');
    setBioStatus('idle');
    setBioMessage('');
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

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto ios-backdrop-enter text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Halaman Login"
    >
      {/* Rich full-bleed crimson / ruby curved backdrop inspired by reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            background: isLight
              ? 'linear-gradient(180deg, #B9131B 0%, #9E0F15 48%, #730A10 100%)'
              : 'linear-gradient(180deg, #2D070C 0%, #1F0508 50%, #120305 100%)',
          }}
        />

        {/* Clean smooth crimson backdrop without dark circles behind the character */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="refHaloTop" cx="50%" cy="20%" r="60%">
              <stop offset="0%" stopColor={isLight ? '#E63940' : '#8F111B'} stopOpacity={isLight ? '0.32' : '0.26'} />
              <stop offset="100%" stopColor={isLight ? '#9E0F15' : '#120305'} stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="1440" height="900" fill="url(#refHaloTop)" />

          {/* Lower sweeping wave band */}
          <path
            d="M-80 560C240 490 540 600 860 540C1150 486 1320 400 1520 440L1520 940L-80 940Z"
            fill={isLight ? '#66080E' : '#0D0204'}
            opacity={isLight ? '0.26' : '0.34'}
          />
        </svg>
      </div>

      {/* Main Centered Reference Layout Container (exact vertical rhythm of reference) */}
      <div className="relative z-10 w-full max-w-[356px] mx-auto my-auto min-h-[min(100%,660px)] max-h-[780px] flex flex-col justify-between px-5 pt-4 pb-5">
        {/* Top bar: Circular white button at top-left, 2-line centered welcome heading below */}
        <header className="relative shrink-0">
          <button
            type="button"
            onClick={() => void updatePreferences({ themeMode: isLight ? 'dark' : 'light' })}
            aria-label="Ubah tema"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-md"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.96)',
              color: '#B8111B',
            }}
          >
            {isLight ? <IOS27Moon className="w-3.5 h-3.5" /> : <IOS27Sun className="w-3.5 h-3.5" />}
          </button>

          <div className="text-center mt-5 px-2">
            <h1 className="font-samsung-sharp text-[24px] sm:text-[26px] font-bold leading-[1.18] tracking-tight text-white">
              Selamat Datang,
              <br />
              <span>{greetingName}</span>
            </h1>
          </div>
        </header>

        {/* Center Hero Stage: Transparent 3D character centered cleanly in screen */}
        <main className="relative flex-1 flex items-center justify-center py-2 overflow-visible">
          {/* Fixed-proportion stage keeps bubbles & sparkles locked cleanly to the character */}
          <div className="relative w-full h-[278px] sm:h-[298px] flex items-center justify-center">
            {/* Subtle 4-point sparkles & soft accent dots matching reference */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-[20%] left-[25%] w-3 h-3 text-white/80 z-20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 1L13.6 10.4L23 12L13.6 13.6L12 23L10.4 13.6L1 12L10.4 10.4L12 1Z" />
            </svg>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[36%] left-[19%] w-2.5 h-2.5 text-white/75 z-20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 1L13.6 10.4L23 12L13.6 13.6L12 23L10.4 13.6L1 12L10.4 10.4L12 1Z" />
            </svg>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-[32%] right-[13%] w-3 h-3 text-white/80 z-20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 1L13.6 10.4L23 12L13.6 13.6L12 23L10.4 13.6L1 12L10.4 10.4L12 1Z" />
            </svg>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[45%] left-[23%] w-1 h-1 rounded-full bg-white/75 z-20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[55%] left-[15%] w-1.5 h-1.5 rounded-full bg-rose-300/75 z-20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[28%] right-[21%] w-1 h-1 rounded-full bg-white/75 z-20"
            />

            {/* 3D Animated Human Character — true transparent cutout, centered cleanly */}
            <div className="relative z-0 w-full flex items-center justify-center leading-none">
              <div
                className="login-mascot-float relative w-[278px] h-[278px] sm:w-[298px] sm:h-[298px] flex items-center justify-center"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)',
                }}
              >
                <div
                  className={`relative w-full h-full transition-transform duration-300 ${
                    !isLight && mascotPose === 'wave' ? 'login-mascot-wave' : ''
                  }`}
                >
                  <div className="relative w-full h-full scale-[1.06] origin-center">
                    {isLight ? (
                      <>
                        <img
                          src={mascotLightIdleUrl}
                          alt={`Ilustrasi 3D ${greetingName}`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none"
                        />
                        <img
                          src={mascotLightBlinkUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none transition-opacity duration-100 ${
                            mascotPose === 'blink' ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </>
                    ) : (
                      <>
                        <img
                          src={mascotDarkIdleUrl}
                          alt={`Ilustrasi 3D ${greetingName}`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none"
                        />
                        <img
                          src={mascotDarkBlinkUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none transition-opacity duration-100 ${
                            mascotPose === 'blink' ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                        <img
                          src={mascotDarkWaveUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`absolute inset-0 w-full h-full object-contain object-center select-none pointer-events-none transition-opacity duration-200 ${
                            mascotPose === 'wave' ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Floating Frosted Callout Bubbles locked proportionally around the character */}
            <div
              className="login-bubble-float z-10 backdrop-blur-md absolute top-[11%] left-0 max-w-[116px] rounded-[13px] px-2.5 py-1.5 text-center shadow-[0_8px_22px_rgba(0,0,0,0.2)] border pointer-events-none"
              style={{
                '--bubble-tilt': '-1deg',
                animationDelay: '0s',
                backgroundColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)',
                borderColor: 'rgba(255,255,255,0.38)',
              } as CSSProperties}
            >
              <p className="text-[9.5px] leading-[1.28] font-medium text-white">
                Catat transaksi dalam hitungan detik
              </p>
              <span
                aria-hidden="true"
                className="absolute -bottom-[5px] right-4 w-2.5 h-2.5 rotate-45 border-r border-b"
                style={{
                  backgroundColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.38)',
                }}
              />
            </div>

            <div
              className="login-bubble-float z-10 backdrop-blur-md absolute top-[14%] right-0 max-w-[118px] rounded-[13px] px-2.5 py-1.5 text-center shadow-[0_8px_22px_rgba(0,0,0,0.2)] border pointer-events-none"
              style={{
                '--bubble-tilt': '1.5deg',
                animationDelay: '0.8s',
                backgroundColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)',
                borderColor: 'rgba(255,255,255,0.38)',
              } as CSSProperties}
            >
              <p className="text-[9.5px] leading-[1.28] font-medium text-white">
                Pantau rekening &amp; tabungan harian
              </p>
              <span
                aria-hidden="true"
                className="absolute -bottom-[5px] left-4 w-2.5 h-2.5 rotate-45 border-r border-b"
                style={{
                  backgroundColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.38)',
                }}
              />
            </div>

            <div
              className="login-bubble-float z-10 backdrop-blur-md absolute bottom-[11%] -left-1 max-w-[126px] rounded-[14px] px-2.5 py-1.5 text-center shadow-[0_8px_22px_rgba(0,0,0,0.2)] border pointer-events-none"
              style={{
                '--bubble-tilt': '-2.5deg',
                animationDelay: '1.5s',
                backgroundColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)',
                borderColor: 'rgba(255,255,255,0.38)',
              } as CSSProperties}
            >
              <p className="text-[9.5px] leading-[1.28] font-medium text-white">
                Kelola aset fisik lengkap dengan foto
              </p>
            </div>

            <div
              className="login-bubble-float z-10 backdrop-blur-md absolute bottom-[15%] -right-1 max-w-[118px] rounded-[14px] px-2.5 py-1.5 text-center shadow-[0_8px_22px_rgba(0,0,0,0.2)] border pointer-events-none"
              style={{
                '--bubble-tilt': '2deg',
                animationDelay: '2.2s',
                backgroundColor: isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.14)',
                borderColor: 'rgba(255,255,255,0.38)',
              } as CSSProperties}
            >
              <p className="text-[9.5px] leading-[1.28] font-medium text-white">
                Aman dengan PIN, Touch ID &amp; Face ID
              </p>
            </div>
          </div>
        </main>

        {/* Bottom Section: Left-aligned 2-line prompt + 2 stacked pills + centered logo */}
        <footer className="relative z-10 shrink-0 pt-2.5 space-y-4">
          <h2 className="font-samsung-sharp text-[19px] sm:text-[20px] font-semibold leading-[1.26] tracking-tight text-white max-w-[270px]">
            Apa yang kamu butuhkan hari ini?
          </h2>

          <div className="pt-1">
            <button
              type="button"
              onClick={handlePrimaryLogin}
              className="w-full h-[44px] rounded-full font-bold text-[13.5px] tracking-tight shadow-[0_10px_24px_rgba(0,0,0,0.22)] transition-all active:scale-[0.985] cursor-pointer"
              style={{
                backgroundColor: '#FFFFFF',
                color: '#B8111B',
              }}
            >
              Masuk ke Finance
            </button>
          </div>

          {/* Centered Bottom Brand Mark */}
          <div className="flex items-center justify-center gap-1.5 pt-5 pb-1">
            <img
              src="/assets/aistudio/logo_anamsel_transparent.png"
              alt="Logo Finance"
              className="w-5 h-3.5 object-contain select-none pointer-events-none brightness-0 invert"
            />
            <span className="font-samsung-sharp text-[15px] font-bold tracking-tight text-white">
              Finance
            </span>
          </div>
        </footer>
      </div>

      {/* Full-screen iOS 27 Passcode / PIN Entry Page */}
      {authPopup === 'pin' && (
        <div
          className={`fixed inset-0 z-[75] flex flex-col justify-between overflow-y-auto ios-page-enter ${
            isLight
              ? 'bg-[#F7F1F2]/80 text-[#1C1415]'
              : 'bg-[#0C0708]/78 text-[#FBF9F9]'
          }`}
          style={{
            backdropFilter: 'blur(48px) saturate(185%)',
            WebkitBackdropFilter: 'blur(48px) saturate(185%)',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Halaman Masukkan PIN"
        >
          {/* Ambient red glow depth behind frosted glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden"
          >
            <div
              className="absolute top-[-14%] left-1/2 -translate-x-1/2 w-[520px] h-[360px] rounded-full blur-[110px]"
              style={{
                background: isLight
                  ? 'radial-gradient(circle, rgba(221, 25, 34, 0.22) 0%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(221, 25, 34, 0.34) 0%, transparent 72%)',
              }}
            />
            <div
              className="absolute bottom-[-16%] right-[-10%] w-[420px] h-[360px] rounded-full blur-[110px]"
              style={{
                background: isLight
                  ? 'radial-gradient(circle, rgba(255, 112, 108, 0.2) 0%, transparent 74%)'
                  : 'radial-gradient(circle, rgba(168, 18, 28, 0.26) 0%, transparent 74%)',
              }}
            />
          </div>

          {/* Minimal top bar */}
          <div className="relative z-10 w-full max-w-[360px] mx-auto px-4 pt-4 pb-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setAuthPopup('none')}
              aria-label="Kembali ke halaman login"
              className={`inline-flex items-center gap-1 h-8 pl-2 pr-3 rounded-full text-[12px] font-medium transition-all active:scale-95 cursor-pointer backdrop-blur-xl ${
                isLight
                  ? 'bg-black/[0.05] hover:bg-black/[0.09] text-[#1C1415]'
                  : 'bg-white/[0.09] hover:bg-white/[0.15] text-white/92'
              }`}
            >
              <IOS27ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          </div>

          {/* Centered iOS 27 Lock Screen PIN layout */}
          <div className="relative z-10 flex-1 w-full max-w-[360px] mx-auto px-5 py-3 flex flex-col items-center justify-center gap-6">
            {/* Lock icon + title */}
            <div className="flex flex-col items-center text-center gap-2">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center backdrop-blur-xl ${
                  pinError
                    ? 'bg-[#FF3B30]/20 text-[#FF3B30] ring-1 ring-[#FF453A]/35'
                    : isLight
                      ? 'bg-[#DD1922]/12 text-[#DD1922] ring-1 ring-[#DD1922]/20'
                      : 'bg-[#FF4B55]/15 text-[#FF4B55] ring-1 ring-[#FF4B55]/25'
                }`}
              >
                <IOS27Lock className="w-[18px] h-[18px]" />
              </div>

              <div className="space-y-1">
                <h2 className="text-[19px] sm:text-[21px] font-semibold tracking-tight leading-tight">
                  Masukkan Kode Sandi
                </h2>
                <p
                  className={`text-[12.5px] leading-relaxed min-h-[18px] transition-colors ${
                    pinMessage
                      ? isLight
                        ? 'text-[#C9151E] font-medium'
                        : 'text-[#FF6961] font-medium'
                      : isLight
                        ? 'text-[#6E5C5E]'
                        : 'text-white/62'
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

            {/* iOS 27 Passcode Dots + Glass Keypad */}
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
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                      isLight
                        ? 'text-[#DD1922] hover:bg-black/[0.06]'
                        : 'text-[#FF4B55] hover:bg-white/[0.1]'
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
                  className={`px-2.5 py-1.5 rounded-full text-[14.5px] font-medium tracking-tight transition-all active:scale-90 cursor-pointer ${
                    isLight
                      ? 'text-[#1C1415]/82 hover:bg-black/[0.06]'
                      : 'text-white/85 hover:bg-white/[0.1]'
                  }`}
                >
                  Batal
                </button>
              }
            />
          </div>

          {/* Bottom home indicator safe spacing */}
          <div className="relative z-10 w-full flex items-center justify-center pb-safe pt-2">
            <div
              aria-hidden="true"
              className={`w-28 h-1 rounded-full mb-2 ${
                isLight ? 'bg-black/18' : 'bg-white/24'
              }`}
            />
          </div>
        </div>
      )}

      {/* Centered Biometric Verification Popup Overlay (Face ID / Touch ID) */}
      {(authPopup === 'face' || authPopup === 'touch') && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 ios-modal-backdrop ios-backdrop-enter"
          onClick={() => setAuthPopup('none')}
          role="dialog"
          aria-modal="true"
          aria-label={authPopup === 'face' ? 'Verifikasi Face ID' : 'Verifikasi Touch ID'}
        >
          <div
            className="w-full max-w-[320px] rounded-[24px] ios-modal-surface p-5 space-y-4 ios-sheet-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Popup Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold tracking-tight text-[#F5F5F7]">
                  {authPopup === 'face' ? 'Verifikasi Face ID' : 'Verifikasi Touch ID'}
                </h2>
                <p className="text-[11.5px] text-[#A1A1A6] mt-0.5 leading-relaxed">
                  {authPopup === 'face'
                    ? 'Pindai wajah Anda untuk membuka aplikasi.'
                    : 'Tempelkan sidik jari Anda untuk membuka aplikasi.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthPopup('none')}
                aria-label="Tutup verifikasi"
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#F5F5F7] flex items-center justify-center shrink-0 transition-all active:scale-90 cursor-pointer"
              >
                <IOS27X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center py-2 space-y-4">
              <button
                type="button"
                disabled={bioStatus === 'scanning'}
                onClick={() => void runBiometricCheck(authPopup)}
                aria-label={
                  authPopup === 'face' ? 'Pindai ulang Face ID' : 'Pindai ulang Touch ID'
                }
                className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                  bioStatus === 'scanning'
                    ? 'bg-[#DD1922]/20 border border-[#FF4B55]/50 text-[#FF4B55] animate-pulse shadow-[0_0_28px_rgba(221,25,34,0.36)]'
                    : bioStatus === 'error'
                      ? 'bg-[#FF453A]/14 border border-[#FF453A]/45 text-[#FF453A]'
                      : 'bg-[#DD1922]/16 border border-[#DD1922]/35 text-[#DD1922] hover:bg-[#DD1922]/24 shadow-[0_8px_24px_rgba(221,25,34,0.26)]'
                }`}
              >
                {authPopup === 'face' ? (
                  <IOS27ScanFace className="w-10 h-10" />
                ) : (
                  <IOS27Fingerprint className="w-10 h-10" />
                )}
              </button>

              <p
                className={`text-[11.5px] leading-relaxed px-2 ${
                  bioStatus === 'error' ? 'text-[#FF453A] font-medium' : 'text-[#A1A1A6]'
                }`}
              >
                {bioMessage ||
                  `Ketuk ikon ${authPopup === 'face' ? 'Face ID' : 'Touch ID'} untuk memulai verifikasi.`}
              </p>

              <div className="w-full flex flex-col gap-2 pt-1">
                {bioStatus === 'error' && (
                  <button
                    type="button"
                    onClick={() => void runBiometricCheck(authPopup)}
                    className="w-full py-2.5 rounded-full bg-gradient-to-br from-[#DD1922] via-[#9F0F16] to-[#6E0A0E] shadow-[0_8px_20px_rgba(159,15,22,0.42)] hover:brightness-110 text-white text-sm font-semibold transition-all cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                )}

                <div className="flex items-center justify-center gap-4 pt-1">
                  {authPopup === 'face' && securityConfig.touchIdEnabled && (
                    <button
                      type="button"
                      onClick={() => openBiometricPopup('touch')}
                      className="text-xs font-semibold text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      Gunakan Touch ID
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
        </div>
      )}
    </div>
  );
}
