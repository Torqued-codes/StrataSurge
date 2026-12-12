import React from "react";
import { EscrowStatus } from "@/types/escrow";

interface StatusBadgeProps {
  status: EscrowStatus;
}

const statusStyles: Record<
  EscrowStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Funded: {
    bg: "bg-[#3BA7F2]/15",
    text: "text-[#0B3D91]",
    dot: "bg-[#3BA7F2]",
    border: "border-[#3BA7F2]/40",
  },
  Submitted: {
    bg: "bg-[#3BA7F2]/20",
    text: "text-[#0B3D91]",
    dot: "bg-[#3BA7F2] animate-pulse",
    border: "border-[#3BA7F2]/50",
  },
  Completed: {
    bg: "bg-[#7FE7D6]/45",
    text: "text-[#0B3D91]",
    dot: "bg-[#0B3D91]",
    border: "border-[#7FE7D6]",
  },
  Cancelled: {
    bg: "bg-[#0B3D91]/5",
    text: "text-[#476C9B]",
    dot: "bg-[#476C9B]",
    border: "border-[#0B3D91]/20",
  },
  Disputed: {
    bg: "bg-[#F59E0B]/15",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B] animate-pulse",
    border: "border-[#F59E0B]/45",
  },
  Resolved: {
    bg: "bg-[#7FE7D6]/35",
    text: "text-[#0B3D91]",
    dot: "bg-[#0B3D91]",
    border: "border-[#7FE7D6]/80",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const s = statusStyles[status];
  return (
    <span
      data-status={status}
      className={`ss-status-badge inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}
