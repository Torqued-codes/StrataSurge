import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  mono?: boolean;
  rightAddon?: React.ReactNode;
}

export function Input({
  label,
  hint,
  error,
  mono = false,
  rightAddon,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={inputId}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 ss-tactile transition-colors focus:outline-none focus:ring-2 ${
            error
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/25"
              : "border-[#3BA7F2]/35 focus:border-[#3BA7F2] focus:ring-[#3BA7F2]/25"
          } ${mono ? "font-mono tabular-nums" : ""} ${
            rightAddon ? "pr-24" : ""
          } ${className}`}
          {...props}
        />
        {rightAddon && (
          <div className="absolute right-2.5 flex items-center">{rightAddon}</div>
        )}
      </div>
      {error ? (
        <p className="text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#476C9B]">{hint}</p>
      ) : null}
    </div>
  );
}
