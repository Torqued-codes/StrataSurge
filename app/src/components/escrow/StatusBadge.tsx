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
    bg: "bg-[#E0F2FE]",
    text: "text-[#0369A1]",
    dot: "bg-[#0284C7]",
    border: "border-[#7DD3FC]",
  },
  Submitted: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#B45309]",
    dot: "bg-[#F59E0B] animate-pulse",
    border: "border-[#FCD34D]",
  },
  Completed: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#047857]",
    dot: "bg-[#10B981]",
    border: "border-[#6EE7B7]",
  },
  Cancelled: {
    bg: "bg-[#0B3D91]/5",
    text: "text-[#476C9B]",
    dot: "bg-[#476C9B]",
    border: "border-[#0B3D91]/20",
  },
  Disputed: {
    bg: "bg-[#FFE4E6]",
    text: "text-[#BE123C]",
    dot: "bg-[#F43F5E] animate-pulse",
    border: "border-[#FDA4AF]",
  },
  Resolved: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#047857]",
    dot: "bg-[#10B981]",
    border: "border-[#6EE7B7]",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const s = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}
