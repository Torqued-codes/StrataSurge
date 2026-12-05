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
          className="block text-xs font-medium uppercase tracking-wider text-[#94A3B8]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={inputId}
          className={`w-full rounded-lg border bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] transition-colors focus:outline-none focus:ring-1 ${
            error
              ? "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]"
              : "border-[#1E2530] focus:border-[#38BDF8] focus:ring-[#38BDF8]"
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
        <p className="text-xs text-[#EF4444]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}
