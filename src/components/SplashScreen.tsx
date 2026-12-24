import { useCallback, useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const VIDEO_SRC = '/assets/aistudio/anamsel_splash_dark.mp4?v=2';
const FALLBACK_LOGO_SRC = '/assets/aistudio/logo_anamsel_transparent.png';

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);
  const exitingRef = useRef(false);

  const triggerExit = useCallback(
    (fadeMs = 520) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      setExiting(true);
      window.setTimeout(() => {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFinish();
        }
      }, fadeMs);
    },
    [onFinish]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);

    if (prefersReduced) {
      const t = window.setTimeout(() => triggerExit(300), 450);
      return () => window.clearTimeout(t);
    }

    // Safety timer so splash always completes smoothly even if video buffers slowly
    const fallbackTimer = window.setTimeout(() => triggerExit(520), 4350);

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.playsInline = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If autoplay is strictly blocked by browser policy, fall back smoothly to the static logo
          setVideoFailed(true);
        });
      }
    }

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, [triggerExit]);

  const handleVideoEnded = () => {
    triggerExit(520);
  };

  const handleSkip = () => {
    triggerExit(300);
  };

  const showStaticFallback = reducedMotion || videoFailed;

  return (
    <div
      role="status"
      aria-label="Membuka ANAMSEL Finance"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer splash-surface transition-opacity duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Centered 3D ribbon logo on pure OLED black */}
      <div
        className={`relative z-10 flex items-center justify-center w-full transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          exiting ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        {showStaticFallback ? (
          <div className="relative w-[clamp(94px,23vw,124px)] aspect-[253/152]">
            <img
              src={FALLBACK_LOGO_SRC}
              alt="ANAMSEL Finance"
              className="relative z-10 w-full h-full object-contain select-none pointer-events-none"
            />
          </div>
        ) : (
          <div className="relative w-[clamp(172px,min(46vw,38vh),228px)] aspect-[2/1] shrink-0">
            <video
              ref={videoRef}
              src={VIDEO_SRC}
              autoPlay
              muted
              playsInline
              preload="auto"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onEnded={handleVideoEnded}
              onError={() => setVideoFailed(true)}
              aria-hidden="true"
              className={`w-full h-full object-contain block pointer-events-none mix-blend-screen transition-opacity duration-200 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        )}
      </div>

      {/* White ANAMSEL FINANCE wordmark anchored at bottom center */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(env(safe-area-inset-bottom),2.5rem)] z-10 flex flex-col items-center px-6">
        <div className="splash-wordmark-lift">
          <img
            src="/assets/aistudio/Salinan_dari_COMING_2_829f2b0c.PNG"
            alt="ANAMSEL"
            className="h-[clamp(16px,3.9vw,21px)] w-auto object-contain select-none pointer-events-none"
          />
        </div>

        <div
          aria-hidden="true"
          className="mt-1.5 h-px w-11 bg-gradient-to-r from-transparent via-[#E11D2E]/80 to-transparent splash-hairline"
        />

        <span className="mt-1.5 font-samsung-sharp text-[clamp(8.5px,2vw,10.5px)] font-bold uppercase text-white/85 leading-none splash-subtitle">
          FINANCE
        </span>
      </div>
    </div>
  );
}
