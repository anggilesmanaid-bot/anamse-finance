import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

/**
 * Pixel-verified 3D crease fold polygons matched directly against logo_anamsel_transparent.png (253x152)
 * so every strand/fold unfurls along its true physical axis with zero cuts, spikes, or missing pixels.
 */
const FOLD_1_POLY = '-4,158 -4,52 60,52 54,60 47,68 43,75 49,74 58,76 66,83 72,94 76,108 78,120 78,158';
const FOLD_2_POLY =
  '43,75 47,68 54,60 60,52 95,52 98,60 103,64 106,68 108,72 111,76 112,80 114,84 116,88 118,92 120,96 121,100 123,104 125,108 127,112 129,116 131,120 133,124 136,128 140,132 149,136 159,134 162,158 84,158 76,108 72,94 66,83 58,76 49,74';
const FOLD_3_POLY =
  '94,20 99,25 104,22 110,20 116,22 122,28 125,32 128,36 130,40 133,44 135,48 137,52 139,56 141,60 142,64 144,68 146,72 148,76 150,80 152,84 154,88 156,92 157,96 160,100 161,106 162,124 161,134 159,134 149,136 140,132 136,128 133,124 131,120 129,116 127,112 125,108 123,104 121,100 120,96 118,92 116,88 114,84 112,80 111,76 108,72 106,68 103,64 98,60 94,54';
const FOLD_4_POLY =
  '94,-6 258,-6 258,158 161,158 161,106 160,100 157,96 156,92 154,88 152,84 150,80 148,76 146,72 144,68 142,64 141,60 139,56 137,52 135,48 133,44 130,40 128,36 125,32 122,28 116,22 110,20 104,22 99,25 94,20';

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
              <linearGradient id="splashLtrSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="46%" stopColor="rgba(255,255,255,0.58)" />
                <stop offset="56%" stopColor="rgba(255,255,255,0.14)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>

              {/* Soft contour feathering so the moving ribbon tip stays smooth like silk */}
              <filter id="splashTipSoft" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="1.4" />
              </filter>

              <clipPath id="splashFold1">
                <polygon points={FOLD_1_POLY} />
              </clipPath>
              <clipPath id="splashFold2">
                <polygon points={FOLD_2_POLY} />
              </clipPath>
              <clipPath id="splashFold3">
                <polygon points={FOLD_3_POLY} />
              </clipPath>
              <clipPath id="splashFold4">
                <polygon points={FOLD_4_POLY} />
              </clipPath>

              <mask id="splashLtrMask" maskUnits="userSpaceOnUse" x="-40" y="-40" width="340" height="240">
                <rect x="-40" y="-40" width="340" height="240" fill="#000" />

                {/* Fold 1: Starts from the real pointed bottom-left ribbon tip and glides smoothly up-right */}
                <g clipPath="url(#splashFold1)">
                  <g transform="rotate(-66.5)">
                    <g className="splash-fold-1" filter="url(#splashTipSoft)">
                      <path
                        d="M -460 -240 L -102 -240 L -102 60 C -104 78, -110 96, -120 115 L -120 280 L -460 280 Z"
                        fill="#FFFFFF"
                      />
                    </g>
                  </g>
                </g>

                {/* Fold 2: Left crest flowing seamlessly down-right with a tapered curved ribbon tip */}
                <g clipPath="url(#splashFold2)">
                  <g transform="rotate(58.5)">
                    <g className="splash-fold-2" filter="url(#splashTipSoft)">
                      <path
                        d="M -280 -240 L 72 -240 L 72 -66 C 68 -48, 60 -32, 52 -15 L 52 240 L -280 240 Z"
                        fill="#FFFFFF"
                      />
                    </g>
                  </g>
                </g>

                {/* Fold 3: Inner dark arch rising smoothly behind Fold 2 to the tall crest */}
                <g clipPath="url(#splashFold3)">
                  <g transform="rotate(-109.9)">
                    <g className="splash-fold-3" filter="url(#splashTipSoft)">
                      <path
                        d="M -520 -240 L -182 -240 L -182 74 C -186 88, -192 102, -200 118 L -200 280 L -520 280 Z"
                        fill="#FFFFFF"
                      />
                    </g>
                  </g>
                </g>

                {/* Fold 4: Wide glossy front-right ribbon sweeping smoothly to the final curved tail tip */}
                <g clipPath="url(#splashFold4)">
                  <g transform="rotate(47)">
                    <g className="splash-fold-4" filter="url(#splashTipSoft)">
                      <path
                        d="M -280 -240 L 76 -240 L 76 -112 C 72 -90, 64 -68, 56 -45 L 56 260 L -280 260 Z"
                        fill="#FFFFFF"
                      />
                    </g>
                  </g>
                </g>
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

            {/* Real 3D shaded ANAMSEL ribbon logo revealed seamlessly fold by fold */}
            <image
              href="/assets/aistudio/logo_anamsel_transparent.png"
              x="0"
              y="0"
              width="253"
              height="152"
              preserveAspectRatio="xMidYMid meet"
              mask="url(#splashLtrMask)"
            />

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
