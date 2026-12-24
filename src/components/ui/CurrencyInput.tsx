import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { formatCurrencyInput } from '../../lib/format';

export interface CurrencyInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'onChange' | 'inputMode'
  > {
  /** Raw numeric string value (e.g. "5000" or "") */
  value: string;
  /** Callback receiving the raw numeric digits string (e.g. "5000" or "") */
  onValueChange: (raw: string) => void;
  /** Optional minimum numeric value for native form validation */
  min?: number | string;
}

/**
 * Formats integer digits strictly (strips non-digits and leading zeros).
 */
function extractIntDigits(text: string): string {
  const withoutDec = text.includes(',') ? text.split(',')[0] : text;
  const digits = withoutDec.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/^0+(?=\d)/, '');
}

/**
 * Finds the caret index in a formatted "Rp. 5.000,00" string right after the
 * given count of integer digits (never moving past the comma).
 */
function caretIndexAfterDigits(formatted: string, digitCount: number): number {
  const commaIdx = formatted.indexOf(',');
  const endIdx = commaIdx >= 0 ? commaIdx : formatted.length;
  const prefixLen = formatted.startsWith('Rp. ') ? 4 : 0;
  if (digitCount <= 0) return prefixLen;
  let seen = 0;
  for (let i = prefixLen; i < endIdx; i++) {
    if (/\d/.test(formatted[i])) {
      seen += 1;
      if (seen === digitCount) return i + 1;
    }
  }
  return endIdx;
}

export function CurrencyInput({
  value,
  onValueChange,
  placeholder = 'Rp. 0,00',
  min,
  required,
  ...rest
}: CurrencyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingDigitCaretRef = useRef<number | null>(null);

  const displayValue = formatCurrencyInput(value);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    if (required && value.trim() === '') {
      el.setCustomValidity('Masukkan nominal terlebih dahulu.');
      return;
    }
    if (min !== undefined && value.trim() !== '') {
      const minNum = Number(min);
      const valNum = Number(value);
      if (Number.isFinite(minNum) && Number.isFinite(valNum) && valNum < minNum) {
        el.setCustomValidity(`Nominal minimal ${formatCurrencyInput(minNum)}.`);
        return;
      }
    }
    el.setCustomValidity('');
  }, [value, min, required]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    const targetDigits = pendingDigitCaretRef.current;
    if (!el || targetDigits === null) return;
    pendingDigitCaretRef.current = null;
    if (document.activeElement !== el || !displayValue) return;
    const pos = caretIndexAfterDigits(displayValue, targetDigits);
    try {
      el.setSelectionRange(pos, pos);
    } catch {
      // Ignore selection range errors on unsupported input states
    }
  }, [displayValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    const raw = el.value;
    const selStart = el.selectionStart ?? raw.length;

    // Count integer digits to the left of the caret before re-formatting
    const commaIdx = raw.indexOf(',');
    const intPartBeforeCaret = commaIdx >= 0 && selStart > commaIdx ? raw.slice(0, commaIdx) : raw.slice(0, selStart);
    const digitsBeforeCaret = intPartBeforeCaret.replace(/\D/g, '').length;

    const nextDigits = extractIntDigits(raw);
    if (!nextDigits) {
      pendingDigitCaretRef.current = 0;
      onValueChange('');
      return;
    }

    pendingDigitCaretRef.current = Math.min(digitsBeforeCaret, nextDigits.length);
    onValueChange(nextDigits);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    if (e.key === 'Backspace' && el.selectionStart === el.selectionEnd && displayValue) {
      const pos = el.selectionStart ?? 0;
      const commaIdx = displayValue.indexOf(',');
      // If caret sits inside or after ",00", delete the last integer digit cleanly
      if (commaIdx >= 0 && pos > commaIdx) {
        e.preventDefault();
        const intDigits = extractIntDigits(displayValue);
        const nextDigits = intDigits.slice(0, -1);
        pendingDigitCaretRef.current = nextDigits.length;
        onValueChange(nextDigits);
        return;
      }
      // If caret sits right after a thousands dot, delete the digit before that dot
      if (pos > 4 && displayValue[pos - 1] === '.') {
        e.preventDefault();
        const digitsLeft = displayValue.slice(0, pos - 1).replace(/\D/g, '').length;
        const intDigits = extractIntDigits(displayValue);
        if (digitsLeft > 0) {
          const nextDigits = intDigits.slice(0, digitsLeft - 1) + intDigits.slice(digitsLeft);
          pendingDigitCaretRef.current = Math.max(0, digitsLeft - 1);
          onValueChange(nextDigits.replace(/^0+(?=\d)/, ''));
        }
        return;
      }
    }
    rest.onKeyDown?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    if (displayValue) {
      const commaIdx = displayValue.indexOf(',');
      const endPos = commaIdx >= 0 ? commaIdx : displayValue.length;
      window.requestAnimationFrame(() => {
        if (document.activeElement === el && el.selectionStart === el.selectionEnd) {
          try {
            el.setSelectionRange(endPos, endPos);
          } catch {
            // ignore
          }
        }
      });
    }
    rest.onFocus?.(e);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted) {
      e.preventDefault();
      const cleaned = pasted.replace(/rp\.?\s*/gi, '').trim();
      const intDigits = extractIntDigits(cleaned);
      pendingDigitCaretRef.current = intDigits.length;
      onValueChange(intDigits);
      return;
    }
    rest.onPaste?.(e);
  };

  return (
    <input
      {...rest}
      ref={inputRef}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={displayValue}
      placeholder={placeholder}
      required={required}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onPaste={handlePaste}
    />
  );
}
