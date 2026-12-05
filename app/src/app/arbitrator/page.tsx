"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Gavel, Scale, CheckCircle2, ArrowUpRight } from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import { useProtocolConfig } from "@/hooks/useProtocolConfig";
import {
  BPS_DENOMINATOR,
  USDC_BASE_UNIT,
  formatInrFromUsdc,
  formatUsdc,
  shortenAddress,
} from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/escrow/StatusBadge";

export default function ArbitratorPage() {
  const { escrows, resolveDispute } = useEscrows();
  const { config } = useProtocolConfig();

  const disputedEscrows = useMemo(
    () => escrows.filter((e) => e.status === "Disputed"),
    [escrows]
  );

  const [selectedPubkey, setSelectedPubkey] = useState<string | null>(null);
  const activeEscrow =
    disputedEscrows.find((e) => e.publicKey === selectedPubkey) ??
    disputedEscrows[0] ??
    null;

  const totalUsdc = activeEscrow ? activeEscrow.amount / USDC_BASE_UNIT : 0;
  const [splitPercent, setSplitPercent] = useState(50);
  const [releaseKey, setReleaseKey] = useState(true);
  const [resolving, setResolving] = useState(false);

  const providerAwardUsdc = (totalUsdc * splitPercent) / 100;
  const protocolFeeUsdc =
    (providerAwardUsdc * config.feeBps) / BPS_DENOMINATOR;
  const providerNetUsdc = Math.max(0, providerAwardUsdc - protocolFeeUsdc);
  const clientRefundUsdc = Math.max(0, totalUsdc - providerAwardUsdc);

  const handleResolve = async () => {
    if (!activeEscrow) return;
    setResolving(true);
    try {
      await resolveDispute({
        escrowPublicKey: activeEscrow.publicKey,
        providerAwardUsdc,
        releaseKey,
      });
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#F59E0B]">
            <Gavel className="h-4 w-4" />
            Protocol Arbitration Console
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Dispute Resolution & Split Settlement
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Arbitrator:{" "}
            <span className="font-mono text-[#F8FAFC]">
              {shortenAddress(config.arbitrator, 8)}
            </span>{" "}
            · Fee applied only to Provider award ({(config.feeBps / 100).toFixed(2)}%).
          </p>
        </div>
      </div>

      {disputedEscrows.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#10B981]" />
          <h2 className="text-base font-semibold text-[#F8FAFC]">
            No Active Disputes
          </h2>
          <p className="text-xs text-[#94A3B8]">
            All disputed vaults have been resolved and settled on-chain.
          </p>
          <div className="pt-2">
            <Link href="/dashboard">
              <Button variant="secondary" size="sm">
                Return to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Disputed Queue */}
          <div className="lg:col-span-5 space-y-3">
            {disputedEscrows.map((item) => {
              const selected = activeEscrow?.publicKey === item.publicKey;
              return (
                <button
                  key={item.publicKey}
                  type="button"
                  onClick={() => setSelectedPubkey(item.publicKey)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                    selected
                      ? "border-[#F59E0B]/60 bg-[#161B24]"
                      : "border-[#1E2530] bg-[#11151C] hover:bg-[#161B24]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#64748B]">
                      #{item.escrowId}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#F8FAFC]">
                    {item.title}
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-xs">
                    <span className="text-[#F8FAFC] tabular-nums">
                      {formatUsdc(item.amount)} USDC
                    </span>
                    <span className="text-[#64748B]">
                      Client: {shortenAddress(item.client)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Split Settlement Console */}
          {activeEscrow && (
            <div className="lg:col-span-7">
              <Card className="p-6 space-y-6">
                <div className="flex items-start justify-between border-b border-[#1E2530] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Scale className="h-4 w-4 text-[#F59E0B]" />
                      <h2 className="text-base font-semibold text-[#F8FAFC]">
                        {activeEscrow.title}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      {activeEscrow.disputeReason}
                    </p>
                  </div>
                  <Link
                    href={`/escrow/${activeEscrow.publicKey}`}
                    className="inline-flex items-center gap-1 text-xs text-[#38BDF8] hover:underline shrink-0"
                  >
                    Inspect
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Split Settlement Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium uppercase tracking-wider text-[#94A3B8]">
                      Split Settlement Allocation
                    </span>
                    <span className="font-mono text-[#F8FAFC] tabular-nums">
                      Provider {splitPercent}% / Client {100 - splitPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={splitPercent}
                    onChange={(e) => setSplitPercent(Number(e.target.value))}
                    aria-label="Provider award percentage"
                    className="w-full accent-[#10B981] cursor-pointer"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3.5">
                    <div className="text-[11px] text-[#64748B]">
                      Provider Net Award
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#10B981] tabular-nums">
                      {providerNetUsdc.toFixed(2)} USDC
                    </div>
                    <div className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      ≈ ₹{formatInrFromUsdc(providerNetUsdc)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3.5">
                    <div className="text-[11px] text-[#64748B]">
                      Client Refund
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#38BDF8] tabular-nums">
                      {clientRefundUsdc.toFixed(2)} USDC
                    </div>
                    <div className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      ≈ ₹{formatInrFromUsdc(clientRefundUsdc)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3.5">
                    <div className="text-[11px] text-[#64748B]">
                      Protocol Fee (2%)
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#F59E0B] tabular-nums">
                      {protocolFeeUsdc.toFixed(2)} USDC
                    </div>
                    <div className="font-mono text-[11px] text-[#64748B]">
                      On Provider share
                    </div>
                  </div>
                </div>

                <label className="flex items-center justify-between rounded-lg border border-[#1E2530] bg-[#090B0E] px-4 py-3 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-[#F8FAFC]">
                      Release Decryption Key to Client (`release_key`)
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Unlocks the on-chain AES-256 key simultaneously with split
                      payout.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={releaseKey}
                    onChange={(e) => setReleaseKey(e.target.checked)}
                    className="h-4 w-4 accent-[#10B981]"
                  />
                </label>

                <Button
                  size="lg"
                  loading={resolving}
                  onClick={handleResolve}
                  className="w-full"
                >
                  Execute Atomic Split Settlement
                </Button>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
