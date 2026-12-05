import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
}

export function Card({
  elevated = false,
  interactive = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[#1E2530] ${
        elevated ? "bg-[#161B24]" : "bg-[#11151C]"
      } ${
        interactive
          ? "transition-colors duration-150 hover:bg-[#161B24] hover:border-[#2A3444]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
