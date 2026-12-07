import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  FileCheck2,
  Lock,
  Receipt,
  Unlock,
} from "lucide-react";
import { EscrowState } from "@/types/escrow";
import {
  formatInrFromRaw,
  formatUsdc,
  shortenAddress,
} from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "./StatusBadge";
import { SettlementReceipt } from "./SettlementReceipt";

interface EscrowCardProps {
  escrow: EscrowState;
  activeWallet?: string;
}

const MILESTONES = [
  { key: "Funded", label: "Funded" },
  { key: "Submitted", label: "Submitted" },
  { key: "Completed", label: "Unlocked" },
] as const;

function getMilestoneIndex(status: EscrowState["status"]) {
  if (status === "Funded") return 0;
  if (status === "Submitted") return 1;
  if (status === "Completed" || status === "Resolved") return 2;
  if (status === "Disputed") return 1;
  return -1;
}

function CopyPill({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={`Copy ${label}`}
      className="group/copy inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 px-2 py-1 font-mono text-[10px] font-medium text-[#0B3D91] transition-all hover:border-[#3BA7F2]/55 hover:bg-white"
    >
      <span className="shrink-0 text-[#476C9B]">{label}</span>
      <span className="truncate">{shortenAddress(value, 5)}</span>
      {copied ? (
        <Check className="h-3 w-3 shrink-0 text-[#0B3D91]" />
      ) : (
        <Copy className="h-3 w-3 shrink-0 text-[#3BA7F2]" />
      )}
    </button>
  );
}

export function EscrowCard({ escrow, activeWallet }: EscrowCardProps) {
  const isClient = activeWallet === escrow.client;
  const isProvider = activeWallet === escrow.provider;
  const isUnlocked = escrow.status === "Completed" || escrow.status === "Resolved";
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const secondsLeft = escrow.deadline - now;
  const daysLeft = Math.max(0, Math.ceil(secondsLeft / 86400));
  const milestoneIndex = getMilestoneIndex(escrow.status);
  const progress = milestoneIndex < 0 ? 0 : (milestoneIndex / 2) * 100;

  const deadlineLabel = useMemo(() => {
    if (secondsLeft <= 0) return "Expired";
    if (secondsLeft < 3600) return `${Math.max(1, Math.ceil(secondsLeft / 60))}m left`;
    if (secondsLeft < 86400) return `${Math.ceil(secondsLeft / 3600)}h left`;
    return `${daysLeft}d left`;
  }, [secondsLeft, daysLeft]);

  return (
    <Card
      interactive
      className="group flex h-full flex-col justify-between overflow-hidden p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3BA7F2]/10"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-mono text-xs text-[#476C9B] tabular-nums">
              #{escrow.escrowId}
            </span>
            {isClient && (
              <span className="rounded border border-[#3BA7F2]/30 bg-[#E8F6FF] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B3D91]">
                Client
              </span>
            )}
            {isProvider && (
              <span className="rounded border border-[#7FE7D6] bg-[#7FE7D6]/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B3D91]">
                Provider
              </span>
            )}
          </div>
          <StatusBadge status={escrow.status} />
        </div>

        <h3 className="mt-3 line-clamp-1 text-base font-semibold text-[#0B3D91] transition-colors group-hover:text-[#3BA7F2]">
          {escrow.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1E4E8C]">
          {escrow.description}
        </p>

        <div className="mt-4 space-y-2 rounded-lg border border-[#3BA7F2]/20 bg-white/55 p-3">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]">
            <span>Settlement lifecycle</span>
            <span className="font-mono tabular-nums text-[#0B3D91]">
              {milestoneIndex >= 0 ? `${milestoneIndex + 1}/3` : "—"}
            </span>
          </div>
          <div className="relative px-1 py-1.5">
            <div className="absolute left-1 right-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#3BA7F2]/15" />
            <div
              className="absolute left-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#3BA7F2] transition-all duration-300"
              style={{ width: `calc(${progress}% - ${progress === 0 ? 0 : 2}px)` }}
            />
            <div className="relative flex justify-between">
              {MILESTONES.map((milestone, index) => {
                const complete = milestoneIndex >= index;
                return (
                  <span
                    key={milestone.key}
                    className={`flex h-4 w-4 items-center justify-center rounded-full border bg-white transition-all ${
                      complete
                        ? "border-[#0B3D91] bg-[#0B3D91] text-white"
                        : "border-[#3BA7F2]/30 text-transparent"
                    }`}
                  >
                    {complete && <Check className="h-2.5 w-2.5" />}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-3 text-[9px] font-semibold uppercase tracking-wide text-[#476C9B]">
            {MILESTONES.map((milestone) => (
              <span key={milestone.key} className="text-center first:text-left last:text-right">
                {milestone.label}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <CopyPill label="PDA" value={escrow.publicKey} />
          <CopyPill label="Wallet" value={escrow.provider} />
        </div>
      </div>

      <div className="mt-5 space-y-3 border-t border-[#3BA7F2]/20 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <div className="font-mono text-lg font-bold text-[#0B3D91] tabular-nums">
              {formatUsdc(escrow.amount)} <span className="text-xs font-medium text-[#476C9B]">USDC</span>
            </div>
            <div className="font-mono text-xs text-[#476C9B] tabular-nums">
              ≈ ₹{formatInrFromRaw(escrow.amount)}
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-md border border-[#3BA7F2]/20 bg-[#E8F6FF] px-2 py-1 text-xs text-[#0B3D91]">
            {isUnlocked ? (
              <Unlock className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-[#3BA7F2]" />
            )}
            <span className="font-mono text-[11px] font-medium">{isUnlocked ? "Key Unlocked" : "Gate Locked"}</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#476C9B]">
          <span className="flex items-center gap-1.5 font-mono">
            <FileCheck2 className="h-3 w-3 text-[#3BA7F2]" />
            {escrow.ipfsCid ? "IPFS committed" : "Deliverable pending"}
          </span>
          <span className="flex items-center gap-1 font-mono tabular-nums">
            <Clock className="h-3 w-3 text-[#3BA7F2]" />
            {deadlineLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/escrow/${escrow.publicKey}`}
            className="flex items-center text-xs font-semibold text-[#0B3D91] transition-colors hover:text-[#3BA7F2]"
          >
            Inspect Vault
            <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {(escrow.status === "Funded" || escrow.status === "Completed") && (
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setInvoiceOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#3BA7F2]/25 bg-white/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#0B3D91] transition-all hover:-translate-y-0.5 hover:border-[#3BA7F2]/60 hover:bg-[#E8F6FF]"
              aria-label={`Open invoice for escrow #${escrow.escrowId}`}
            >
              <Receipt className="h-3 w-3 text-[#3BA7F2]" />
              Invoice / Bill
            </button>
          )}
        </div>

        <SettlementReceipt
          escrow={escrow}
          open={invoiceOpen}
          onClose={() => setInvoiceOpen(false)}
        />
      </div>
    </Card>
  );
}
