import React from 'react';
import { IOS27Backspace } from './IOS27Icon';

interface PinKeypadProps {
  value: string;
  length?: number;
  error?: boolean;
  disabled?: boolean;
  onChange: (next: string) => void;
  leftAction?: React.ReactNode;
  rightEmptyAction?: React.ReactNode;
  lightSurface?: boolean;
  variant?: 'default' | 'ios27';
}

const KEYS: Array<{ digit: string; letters?: string }> = [
  { digit: '1' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
];

export function PinKeypad({
  value,
  length = 6,
  error = false,
  disabled = false,
  onChange,
  leftAction,
  rightEmptyAction,
  lightSurface = false,
  variant = 'default',
}: PinKeypadProps) {
  const pressDigit = (digit: string) => {
    if (disabled || value.length >= length) return;
    onChange(value + digit);
  };

  const pressBackspace = () => {
    if (disabled || value.length === 0) return;
    onChange(value.slice(0, -1));
  };

  if (variant === 'ios27') {
    const iosKeyClass = lightSurface
      ? 'bg-white/62 hover:bg-white/80 active:bg-white/95 text-[#1C1415] border border-black/[0.06] shadow-[0_6px_20px_rgba(32,12,14,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl'
      : 'bg-white/[0.11] hover:bg-white/[0.19] active:bg-white/[0.34] text-[#FBF9F9] border border-white/[0.12] shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl';

    const iosSubLabelClass = lightSurface ? 'text-[#6E5C5E]' : 'text-white/62';
    const keySizeClass =
      'w-[clamp(56px,min(18vw,9.4dvh),78px)] h-[clamp(56px,min(18vw,9.4dvh),78px)]';

    return (
      <div className="flex flex-col items-center justify-center gap-[clamp(14px,2.8dvh,28px)] w-full select-none">
        {/* Passcode Dots */}
        <div
          className={`flex items-center justify-center gap-[clamp(12px,2.8vw,18px)] ${error ? 'ios-shake' : ''}`}
          aria-label={`PIN ${value.length} dari ${length} digit`}
        >
          {Array.from({ length }).map((_, idx) => {
            const filled = idx < value.length;
            return (
              <span
                key={idx}
                className={`w-[clamp(11px,1.5dvh,14px)] h-[clamp(11px,1.5dvh,14px)] rounded-full transition-all duration-180 ${
                  error
                    ? 'bg-[#FF3B30] border-[1.5px] border-[#FF453A] scale-110 shadow-[0_0_12px_rgba(255,59,48,0.6)]'
                    : filled
                      ? lightSurface
                        ? 'bg-[#1C1415] border-[1.5px] border-[#1C1415] scale-110 shadow-[0_2px_10px_rgba(28,20,21,0.22)]'
                        : 'bg-[#FBF9F9] border-[1.5px] border-white/90 scale-110 shadow-[0_0_12px_rgba(255,255,255,0.35)]'
                      : lightSurface
                        ? 'bg-transparent border-[1.5px] border-[#1C1415]/32'
                        : 'bg-transparent border-[1.5px] border-white/55'
                }`}
              />
            );
          })}
        </div>

        {/* Fluid Responsive Glass Circular Keypad */}
        <div className="grid grid-cols-3 gap-x-[clamp(12px,4.2vw,24px)] gap-y-[clamp(10px,2dvh,18px)] place-items-center w-full max-w-[clamp(210px,74vw,292px)]">
          {KEYS.map(({ digit, letters }) => (
            <button
              key={digit}
              type="button"
              disabled={disabled}
              onClick={() => pressDigit(digit)}
              aria-label={`Angka ${digit}`}
              className={`${keySizeClass} rounded-full flex flex-col items-center justify-center transition-all duration-150 active:scale-[0.93] cursor-pointer disabled:opacity-40 touch-manipulation ${iosKeyClass}`}
            >
              <span className="text-[clamp(22px,min(6vw,3.5dvh),30px)] leading-[1] font-normal tabular-nums tracking-tight">
                {digit}
              </span>
              {letters ? (
                <span
                  className={`text-[clamp(7.5px,1.15dvh,9.5px)] leading-none font-semibold tracking-[0.14em] mt-0.5 ${iosSubLabelClass}`}
                >
                  {letters}
                </span>
              ) : (
                <span className="h-[clamp(7.5px,1.15dvh,9.5px)] mt-0.5" aria-hidden="true" />
              )}
            </button>
          ))}

          {/* Bottom-left slot */}
          <div className={`${keySizeClass} flex items-center justify-center`}>
            {leftAction || null}
          </div>

          {/* Zero key */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => pressDigit('0')}
            aria-label="Angka 0"
            className={`${keySizeClass} rounded-full flex items-center justify-center transition-all duration-150 active:scale-[0.93] cursor-pointer disabled:opacity-40 touch-manipulation ${iosKeyClass}`}
          >
            <span className="text-[clamp(22px,min(6vw,3.5dvh),30px)] leading-none font-normal tabular-nums tracking-tight">
              0
            </span>
          </button>

          {/* Bottom-right slot: Delete when typing, optional Cancel when empty */}
          <div className={`${keySizeClass} flex items-center justify-center`}>
            {value.length > 0 ? (
              <button
                type="button"
                disabled={disabled}
                onClick={pressBackspace}
                aria-label="Hapus digit"
                className={`px-2.5 py-1.5 rounded-full text-[clamp(13px,2vw,15px)] font-medium tracking-tight transition-all duration-150 active:scale-90 cursor-pointer disabled:opacity-30 touch-manipulation whitespace-nowrap ${
                  lightSurface
                    ? 'text-[#1C1415]/85 hover:bg-black/[0.06]'
                    : 'text-white/88 hover:bg-white/[0.1]'
                }`}
              >
                Hapus
              </button>
            ) : rightEmptyAction ? (
              rightEmptyAction
            ) : (
              <button
                type="button"
                disabled
                aria-label="Hapus digit"
                className={`p-2 rounded-full opacity-28 cursor-default ${
                  lightSurface ? 'text-[#1C1415]' : 'text-white'
                }`}
              >
                <IOS27Backspace className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const keyClass = lightSurface
    ? 'bg-black/[0.05] hover:bg-black/[0.09] active:bg-black/[0.14] text-[#1C1C1E]'
    : 'bg-white/[0.08] hover:bg-white/[0.14] active:bg-white/[0.2] text-[#F5F5F7]';

  return (
    <div className="flex flex-col items-center gap-[clamp(16px,2.8dvh,24px)] w-full select-none">
      {/* 6-dot PIN Indicator */}
      <div
        className={`flex items-center justify-center gap-[clamp(11px,3vw,15px)] ${error ? 'ios-shake' : ''}`}
        aria-label={`PIN ${value.length} dari ${length} digit`}
      >
        {Array.from({ length }).map((_, idx) => {
          const filled = idx < value.length;
          return (
            <span
              key={idx}
              className={`w-[clamp(12px,1.7dvh,14px)] h-[clamp(12px,1.7dvh,14px)] rounded-full transition-all duration-200 ${
                error
                  ? 'bg-[#FF3B30] ring-2 ring-[#FF453A]/45 scale-110 shadow-[0_0_12px_rgba(255,59,48,0.55)]'
                  : filled
                    ? 'bg-[#DD1922] scale-110 shadow-[0_0_12px_rgba(221,25,34,0.48)]'
                    : lightSurface
                      ? 'bg-black/[0.14] border border-black/[0.08]'
                      : 'bg-white/[0.14] border border-white/[0.12]'
              }`}
            />
          );
        })}
      </div>

      {/* Numeric Keypad */}
      <div className="grid grid-cols-3 gap-[clamp(10px,2.4vw,14px)] w-full max-w-[clamp(220px,76vw,276px)]">
        {KEYS.map(({ digit }) => (
          <button
            key={digit}
            type="button"
            disabled={disabled}
            onClick={() => pressDigit(digit)}
            className={`h-[clamp(50px,7.6dvh,60px)] rounded-full text-[clamp(20px,2.8dvh,23px)] font-semibold tabular-nums flex items-center justify-center transition-all duration-150 active:scale-90 cursor-pointer disabled:opacity-40 touch-manipulation ${keyClass}`}
          >
            {digit}
          </button>
        ))}

        <div className="h-[clamp(50px,7.6dvh,60px)] flex items-center justify-center">{leftAction || null}</div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => pressDigit('0')}
          className={`h-[clamp(50px,7.6dvh,60px)] rounded-full text-[clamp(20px,2.8dvh,23px)] font-semibold tabular-nums flex items-center justify-center transition-all duration-150 active:scale-90 cursor-pointer disabled:opacity-40 touch-manipulation ${keyClass}`}
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={pressBackspace}
          aria-label="Hapus digit"
          className={`h-[clamp(50px,7.6dvh,60px)] rounded-full flex items-center justify-center transition-all duration-150 active:scale-90 cursor-pointer disabled:opacity-30 touch-manipulation ${
            lightSurface
              ? 'text-[#1C1C1E] hover:bg-black/[0.06]'
              : 'text-[#F5F5F7] hover:bg-white/[0.1]'
          }`}
        >
          <IOS27Backspace className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
