import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, Lock, Unlock } from "lucide-react";
import { EscrowState } from "@/types/escrow";
import {
  formatInrFromRaw,
  formatUsdc,
  shortenAddress,
} from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { useFxRate } from "@/context/FxRateContext";
import { StatusBadge } from "./StatusBadge";

interface EscrowCardProps {
  escrow: EscrowState;
  activeWallet?: string;
}

export function EscrowCard({ escrow, activeWallet }: EscrowCardProps) {
  const { usdcInrRate } = useFxRate();
  const isClient = activeWallet === escrow.client;
  const isProvider = activeWallet === escrow.provider;
  const isUnlocked =
    escrow.status === "Completed" || escrow.status === "Resolved";
  const milestoneIndex =
    escrow.status === "Funded"
      ? 0
      : escrow.status === "Submitted"
      ? 1
      : escrow.status === "Disputed"
      ? 2
      : 3;
  const milestones = ["Funded", "Submitted", "Review", "Settled"] as const;

  const now = Math.floor(Date.now() / 1000);
  const secondsLeft = escrow.deadline - now;
  const daysLeft = Math.max(0, Math.ceil(secondsLeft / 86400));

  return (
    <Link href={`/escrow/${escrow.publicKey}`} className="block group">
      <Card
        interactive
        className="flex h-full flex-col justify-between p-5 hover:shadow-md hover:shadow-[#3BA7F2]/10"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#476C9B] tabular-nums">
                #{escrow.escrowId}
              </span>
              {isClient && (
                <span className="rounded bg-[#E8F6FF] border border-[#3BA7F2]/30 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B3D91]">
                  Client
                </span>
              )}
              {isProvider && (
                <span className="rounded bg-[#7FE7D6]/40 border border-[#7FE7D6] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B3D91]">
                  Provider
                </span>
              )}
            </div>
            <StatusBadge status={escrow.status} />
          </div>

          <h3 className="mt-3 line-clamp-1 text-base font-semibold text-[#0B3D91] group-hover:text-[#3BA7F2] transition-colors">
            {escrow.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1E4E8C]">
            {escrow.description}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-[#3BA7F2]/20 pt-4">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="font-mono text-lg font-bold text-[#0B3D91] tabular-nums">
                {formatUsdc(escrow.amount)}{" "}
                <span className="text-xs font-medium text-[#476C9B]">USDC</span>
              </div>
              <div className="font-mono text-xs text-[#476C9B] tabular-nums">
                ≈ ₹{formatInrFromRaw(escrow.amount, usdcInrRate)}
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-md bg-[#E8F6FF] px-2 py-1 text-xs text-[#0B3D91]">
              {isUnlocked ? (
                <Unlock className="h-3.5 w-3.5 text-[#0B3D91]" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#3BA7F2]" />
              )}
              <span className="font-mono text-[11px] font-medium">
                {isUnlocked ? "Key Unlocked" : "Gate Locked"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5" aria-label="Escrow milestone progress">
            {milestones.map((milestone, index) => (
              <div key={milestone} className="min-w-0 space-y-1">
                <div
                  className={`h-1 rounded-full ${
                    index <= milestoneIndex ? "bg-[#C6F432]" : "bg-white/[0.10]"
                  }`}
                />
                <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  {milestone}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#476C9B]">
            <span className="font-mono">
              Provider: {shortenAddress(escrow.provider)}
            </span>
            <span className="flex items-center gap-1 font-mono tabular-nums">
              <Clock className="h-3 w-3 text-[#3BA7F2]" />
              {secondsLeft > 0 ? `${daysLeft}d left` : "Expired"}
            </span>
          </div>

          <div className="flex items-center justify-end text-xs font-semibold text-[#0B3D91] group-hover:text-[#3BA7F2]">
            Inspect Vault
            <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </Card>
    </Link>
  );
}
