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
      ? 'bg-white/68 hover:bg-white/86 active:bg-white text-[#1C1C1E] shadow-[0_8px_22px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl'
      : 'bg-white/[0.1] hover:bg-white/[0.17] active:bg-white/[0.28] text-[#F5F5F7] shadow-[0_8px_24px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl';

    const iosSubLabelClass = lightSurface ? 'text-[#6E6E73]' : 'text-white/55';
    const keySizeClass =
      'w-[clamp(52px,min(18.5vw,9.2dvh),74px)] h-[clamp(52px,min(18.5vw,9.2dvh),74px)] [@media(max-height:540px)]:w-[clamp(44px,11dvh,54px)] [@media(max-height:540px)]:h-[clamp(44px,11dvh,54px)]';

    return (
      <div className="flex flex-col items-center justify-center gap-[clamp(14px,2.8dvh,26px)] [@media(max-height:540px)]:gap-3 w-full select-none">
        {/* Passcode Dots */}
        <div
          className={`flex items-center justify-center gap-[clamp(12px,3vw,18px)] ${error ? 'ios-shake' : ''}`}
          aria-label={`PIN ${value.length} dari ${length} digit`}
        >
          {Array.from({ length }).map((_, idx) => {
            const filled = idx < value.length;
            return (
              <span
                key={idx}
                className={`w-[clamp(11px,1.5dvh,13px)] h-[clamp(11px,1.5dvh,13px)] rounded-full transition-all duration-180 ${
                  error
                    ? 'bg-[#FF3B30] border-[1.5px] border-[#FF453A] scale-110 shadow-[0_0_12px_rgba(255,59,48,0.55)]'
                    : filled
                      ? lightSurface
                        ? 'bg-[#1C1C1E] border-[1.5px] border-[#1C1C1E] scale-110 shadow-[0_2px_10px_rgba(0,0,0,0.2)]'
                        : 'bg-[#F5F5F7] border-[1.5px] border-white/90 scale-110 shadow-[0_0_12px_rgba(255,255,255,0.3)]'
                      : lightSurface
                        ? 'bg-transparent border-[1.5px] border-[#1C1C1E]/28'
                        : 'bg-transparent border-[1.5px] border-white/42'
                }`}
              />
            );
          })}
        </div>

        {/* Fluid Responsive Glass Circular Keypad */}
        <div className="grid grid-cols-3 gap-x-[clamp(12px,4.5vw,24px)] gap-y-[clamp(10px,2dvh,18px)] [@media(max-height:540px)]:gap-x-3.5 [@media(max-height:540px)]:gap-y-2 place-items-center w-full max-w-[clamp(208px,76vw,292px)]">
          {KEYS.map(({ digit, letters }) => (
            <button
              key={digit}
              type="button"
              disabled={disabled}
              onClick={() => pressDigit(digit)}
              aria-label={`Angka ${digit}`}
              className={`${keySizeClass} rounded-full flex flex-col items-center justify-center transition-all duration-150 active:scale-[0.93] cursor-pointer disabled:opacity-40 touch-manipulation ${iosKeyClass}`}
            >
              <span className="text-[clamp(21px,min(6vw,3.4dvh),29px)] [@media(max-height:540px)]:text-[18px] leading-[1] font-normal tabular-nums tracking-tight">
                {digit}
              </span>
              {letters ? (
                <span
                  className={`text-[clamp(7.5px,1.1dvh,9px)] [@media(max-height:540px)]:hidden leading-none font-semibold tracking-[0.14em] mt-0.5 ${iosSubLabelClass}`}
                >
                  {letters}
                </span>
              ) : (
                <span
                  className="h-[clamp(7.5px,1.1dvh,9px)] [@media(max-height:540px)]:hidden mt-0.5"
                  aria-hidden="true"
                />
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
            <span className="text-[clamp(21px,min(6vw,3.4dvh),29px)] [@media(max-height:540px)]:text-[18px] leading-none font-normal tabular-nums tracking-tight">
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
                    ? 'text-[#1C1C1E]/85 hover:bg-black/[0.06]'
                    : 'text-white/85 hover:bg-white/[0.1]'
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
                  lightSurface ? 'text-[#1C1C1E]' : 'text-white'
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
