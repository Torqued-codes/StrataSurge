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
    bg: "bg-[#38BDF8]/10",
    text: "text-[#38BDF8]",
    dot: "bg-[#38BDF8]",
    border: "border-[#38BDF8]/30",
  },
  Submitted: {
    bg: "bg-[#38BDF8]/15",
    text: "text-[#7DD3FC]",
    dot: "bg-[#38BDF8] animate-pulse",
    border: "border-[#38BDF8]/40",
  },
  Completed: {
    bg: "bg-[#10B981]/15",
    text: "text-[#10B981]",
    dot: "bg-[#10B981]",
    border: "border-[#10B981]/40",
  },
  Cancelled: {
    bg: "bg-[#64748B]/15",
    text: "text-[#94A3B8]",
    dot: "bg-[#64748B]",
    border: "border-[#64748B]/30",
  },
  Disputed: {
    bg: "bg-[#F59E0B]/15",
    text: "text-[#F59E0B]",
    dot: "bg-[#F59E0B] animate-pulse",
    border: "border-[#F59E0B]/40",
  },
  Resolved: {
    bg: "bg-[#10B981]/10",
    text: "text-[#34D399]",
    dot: "bg-[#10B981]",
    border: "border-[#10B981]/30",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const s = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}
