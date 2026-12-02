"use client";

import { useEffect, useRef } from "react";

interface OtpInputProps {
  label?: string;
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
}

export default function OtpInput({
  label = "Mã OTP",
  length = 6,
  value,
  onChange,
  disabled = false,
  hasError = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (autoFocus && !disabled) inputsRef.current[0]?.focus();
  }, [autoFocus, disabled]);

  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focusAt = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputsRef.current[clamped]?.focus();
    inputsRef.current[clamped]?.select();
  };

  const setDigit = (index: number, char: string) => {
    const next = value.split("");
    while (next.length < length) next.push("");
    next[index] = char;
    onChange(next.join("").slice(0, length));
  };

  const handleChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;
    // Fill sequentially from current index (supports paste of multiple chars)
    const chars = clean.slice(0, length - index).split("");
    const next = value.split("");
    while (next.length < length) next.push("");
    chars.forEach((c, offset) => {
      next[index + offset] = c;
    });
    onChange(next.join("").slice(0, length));
    focusAt(Math.min(index + chars.length, length - 1));
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        setDigit(index, "");
      } else if (index > 0) {
        setDigit(index - 1, "");
        focusAt(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (text) {
      onChange(text);
      focusAt(Math.min(text.length, length - 1));
    }
  };

  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-2 justify-between"
      onPaste={handlePaste}
    >
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          aria-label={`${label} chữ số ${i + 1}`}
          aria-invalid={hasError || undefined}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          className={`min-w-0 flex-1 w-full max-w-11 h-12 text-center text-lg font-bold border rounded-xl focus:outline-none focus:ring-2 transition disabled:opacity-50 disabled:bg-gray-50 ${
            hasError
              ? "border-red-400 focus:ring-red-500"
              : "border-gray-300 focus:ring-black"
          }`}
        />
      ))}
    </div>
  );
}
