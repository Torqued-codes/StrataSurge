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
import { StatusBadge } from "./StatusBadge";

interface EscrowCardProps {
  escrow: EscrowState;
  activeWallet?: string;
}

export function EscrowCard({ escrow, activeWallet }: EscrowCardProps) {
  const isClient = activeWallet === escrow.client;
  const isProvider = activeWallet === escrow.provider;
  const isUnlocked =
    escrow.status === "Completed" || escrow.status === "Resolved";

  const now = Math.floor(Date.now() / 1000);
  const secondsLeft = escrow.deadline - now;
  const daysLeft = Math.max(0, Math.ceil(secondsLeft / 86400));

  return (
    <Link href={`/escrow/${escrow.publicKey}`} className="block group">
      <Card interactive className="flex h-full flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#64748B] tabular-nums">
                #{escrow.escrowId}
              </span>
              {isClient && (
                <span className="rounded bg-[#1E2530] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#94A3B8]">
                  Client
                </span>
              )}
              {isProvider && (
                <span className="rounded bg-[#38BDF8]/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#38BDF8]">
                  Provider
                </span>
              )}
            </div>
            <StatusBadge status={escrow.status} />
          </div>

          <h3 className="mt-3 line-clamp-1 text-base font-semibold text-[#F8FAFC] group-hover:text-[#10B981] transition-colors">
            {escrow.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
            {escrow.description}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-[#1E2530] pt-4">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="font-mono text-lg font-bold text-[#F8FAFC] tabular-nums">
                {formatUsdc(escrow.amount)}{" "}
                <span className="text-xs font-medium text-[#94A3B8]">USDC</span>
              </div>
              <div className="font-mono text-xs text-[#64748B] tabular-nums">
                ≈ ₹{formatInrFromRaw(escrow.amount)}
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
              {isUnlocked ? (
                <Unlock className="h-3.5 w-3.5 text-[#10B981]" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#64748B]" />
              )}
              <span className="font-mono text-[11px]">
                {isUnlocked ? "Key Unlocked" : "Gate Locked"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#64748B]">
            <span className="font-mono">
              Provider: {shortenAddress(escrow.provider)}
            </span>
            <span className="flex items-center gap-1 font-mono tabular-nums">
              <Clock className="h-3 w-3" />
              {secondsLeft > 0 ? `${daysLeft}d left` : "Expired"}
            </span>
          </div>

          <div className="flex items-center justify-end text-xs font-medium text-[#38BDF8] opacity-80 group-hover:opacity-100">
            Inspect Vault
            <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </Card>
    </Link>
  );
}
