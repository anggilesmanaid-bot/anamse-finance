import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

/**
 * Exact continuous 3D ribbon centerline traced LEFT -> RIGHT across logo_anamsel_transparent.png (253x152):
 * 1. Bottom-left tip -> climbs over the left crest
 * 2. Curves down into the center valley
 * 3. Curves smoothly back up along the inner strap to the tall right crest
 * 4. Curves out and down to the bottom-right tip
 */
const RIBBON_PATH_LTR =
  'M 0 154 C 4 150, 11 142, 18 128 C 32 96, 46 65, 62 68 C 82 72, 92 104, 106 124 C 120 144, 142 140, 144 118 C 146 92, 114 66, 114 42 C 114 18, 132 10, 150 18 C 170 26, 182 62, 194 88 C 208 118, 226 134, 252 134';

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const exitDelay = prefersReduced ? 450 : 3450;
    const doneDelay = prefersReduced ? 750 : 4000;

    const exitTimer = window.setTimeout(() => setExiting(true), exitDelay);
    const doneTimer = window.setTimeout(() => onFinish(), doneDelay);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => onFinish(), 320);
  };

  return (
    <div
      role="status"
      aria-label="Membuka ANAMSEL Finance"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer splash-surface transition-opacity duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Centered logo stage on pure white background */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="relative w-[clamp(98px,24vw,132px)] aspect-[253/152]">
          <svg
            viewBox="0 0 253 152"
            overflow="visible"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="splashLtrGloss" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(221,25,34,0)" />
                <stop offset="45%" stopColor="rgba(255,75,84,0.65)" />
                <stop offset="85%" stopColor="rgba(255,235,236,0.9)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              <linearGradient id="splashLtrSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="46%" stopColor="rgba(255,255,255,0.62)" />
                <stop offset="56%" stopColor="rgba(255,255,255,0.16)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              <mask id="splashLtrMask">
                <rect x="-12" y="-12" width="277" height="176" fill="#000" />
                {/* Tight smooth stroke unveils strictly the active ribbon fold left -> right */}
                <path
                  d={RIBBON_PATH_LTR}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="42"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={100}
                  className="splash-ltr-mask-draw"
                />
                {/* Ensures every outer edge pixel finishes razor-sharp */}
                <rect
                  x="0"
                  y="0"
                  width="253"
                  height="152"
                  fill="#FFFFFF"
                  className="splash-ltr-mask-lock"
                />
              </mask>

              <mask id="splashLtrLogoShape">
                <image
                  href="/assets/aistudio/logo_anamsel_transparent.png"
                  x="0"
                  y="0"
                  width="253"
                  height="152"
                  preserveAspectRatio="xMidYMid meet"
                />
              </mask>
            </defs>

            {/* Real 3D shaded ANAMSEL ribbon logo revealed seamlessly left -> right */}
            <image
              href="/assets/aistudio/logo_anamsel_transparent.png"
              x="0"
              y="0"
              width="253"
              height="152"
              preserveAspectRatio="xMidYMid meet"
              mask="url(#splashLtrMask)"
            />

            {/* Clean subtle specular ribbon tip gliding smoothly along the curve */}
            <g mask="url(#splashLtrLogoShape)">
              <path
                d={RIBBON_PATH_LTR}
                fill="none"
                stroke="url(#splashLtrGloss)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                className="splash-ltr-lead"
              />
            </g>

            {/* Elegant left-to-right sheen gliding across the completed 3D logo */}
            <g mask="url(#splashLtrLogoShape)">
              <rect
                x="-88"
                y="-8"
                width="82"
                height="168"
                fill="url(#splashLtrSheenGrad)"
                className="splash-ltr-sheen"
              />
            </g>
          </svg>
        </div>

        {/* Zoomed-in ANAMSEL FINANCE wordmark below the centered logo */}
        <div className="mt-4 flex flex-col items-center gap-1.5 splash-wordmark-zoom">
          <img
            src="/assets/aistudio/Salinan_dari_COMING_2_829f2b0c.PNG"
            alt="ANAMSEL"
            className="h-[clamp(19px,4.6vw,25px)] w-auto object-contain invert select-none pointer-events-none"
          />
          <span className="font-samsung-sharp text-[clamp(9.5px,2.3vw,11.5px)] font-bold tracking-[0.44em] uppercase text-[#1C1C1E]/75 leading-none pl-[0.44em]">
            FINANCE
          </span>
        </div>
      </div>
    </div>
  );
}
