import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
}

export function Card({
  elevated = false,
  interactive = false,
  className = "",
  style,
  children,
  ...props
}: CardProps) {
  return (
    <div
      style={{
        backgroundColor: elevated
          ? "var(--ss-surface-elevated)"
          : "var(--ss-surface)",
        borderColor: "var(--ss-border)",
        ...style,
      }}
      className={`rounded-xl border backdrop-blur-md ${
        interactive
          ? "transition-all duration-150 hover:border-[var(--ss-accent-cyan)]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
