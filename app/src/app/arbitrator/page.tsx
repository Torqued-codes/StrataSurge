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
import { useFxRate } from "@/context/FxRateContext";
import { useStratasurgeProgram } from "@/hooks/useStratasurgeProgram";
import { getLatestDeliverableMetadata } from "@/lib/deliverableMetadata";
import { StatusBadge } from "@/components/escrow/StatusBadge";

export default function ArbitratorPage() {
  const { escrows, resolveDispute } = useEscrows();
  const { usdcInrRate } = useFxRate();
  const { config } = useProtocolConfig();
  const { wallet } = useStratasurgeProgram();
  const connectedWallet = wallet?.publicKey?.toBase58() ?? null;
  const isAuthorizedArbitrator = connectedWallet === config.arbitrator;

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
    if (!isAuthorizedArbitrator) {
      throw new Error(
        "Only the connected on-chain arbitrator wallet can resolve a dispute."
      );
    }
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

  if (!isAuthorizedArbitrator) {
    return (
      <div className="ss-operational-view mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <Card elevated className="p-10 text-center space-y-4">
          <Gavel className="mx-auto h-8 w-8 text-[#3BA7F2]" />
          <h1 className="text-xl font-bold text-[#0B3D91]">
            Arbitrator Console — Read Only
          </h1>
          <p className="text-sm text-[#476C9B]">
            This console is restricted to the connected wallet configured as the
            on-chain arbitrator.
          </p>
          <p className="font-mono text-xs text-[#1E4E8C]">
            Required: {shortenAddress(config.arbitrator, 8)}
          </p>
          <Link href="/vaults">
            <Button variant="secondary" size="sm">
              Return to Vaults
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="ss-operational-view mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#3BA7F2]">
            <Gavel className="h-4 w-4" />
            Protocol Arbitration Console
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0B3D91]">
            Dispute Resolution & Split Settlement
          </h1>
          <p className="mt-1 text-sm text-[#1E4E8C]">
            Arbitrator:{" "}
            <span className="font-mono font-semibold text-[#0B3D91]">
              {shortenAddress(config.arbitrator, 8)}
            </span>{" "}
            · Fee applied only to Provider award (
            {(config.feeBps / 100).toFixed(2)}%).
          </p>
        </div>
      </div>

      {disputedEscrows.length === 0 ? (
        <Card elevated className="p-12 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#3BA7F2]" />
          <h2 className="text-base font-semibold text-[#0B3D91]">
            No Active Disputes
          </h2>
          <p className="text-xs text-[#476C9B]">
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
                  className={`w-full text-left rounded-xl border p-4 ss-card-shadow ss-card-shadow-interactive cursor-pointer ${
                    selected
                      ? "border-[#0B3D91] bg-white"
                      : "border-[#3BA7F2]/30 bg-white/80 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#476C9B]">
                      #{item.escrowId}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#0B3D91]">
                    {item.title}
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-[#0B3D91] tabular-nums">
                      {formatUsdc(item.amount)} USDC
                    </span>
                    <span className="text-[#476C9B]">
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
              <Card elevated className="p-6 space-y-6">
                <div className="flex items-start justify-between border-b border-[#3BA7F2]/20 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Scale className="h-4 w-4 text-[#3BA7F2]" />
                      <h2 className="text-base font-semibold text-[#0B3D91]">
                        {activeEscrow.title}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-[#1E4E8C]">
                      {activeEscrow.disputeReason}
                    </p>
                  </div>
                  <Link
                    href={`/escrow/${activeEscrow.publicKey}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3BA7F2] hover:text-[#0B3D91] hover:underline shrink-0"
                  >
                    Inspect
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {(() => {
                  const metadata = getLatestDeliverableMetadata(
                    activeEscrow.escrowId
                  );
                  return (
                    <div className="space-y-3 rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/60 p-4">
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#476C9B]">
                        Dispute Context · Deliverable Metadata
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]">
                          Staging / Preview URL
                        </div>
                        {metadata?.stagingUrl ? (
                          <a
                            href={metadata.stagingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-semibold text-[#0B3D91] hover:text-[#3BA7F2]"
                          >
                            {metadata.stagingUrl}
                            <ArrowUpRight className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <p className="mt-1 text-xs text-[#476C9B]">
                            No staging URL logged.
                          </p>
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]">
                          Revision Request History
                        </div>
                        {metadata?.revisionRequests.length ? (
                          <div className="mt-2 space-y-2">
                            {metadata.revisionRequests.map((request, index) => (
                              <div
                                key={`${request.requestedAt}-${index}`}
                                className="rounded-md border border-[#3BA7F2]/20 bg-white/80 p-2.5"
                              >
                                <div className="font-mono text-[9px] uppercase tracking-wider text-[#476C9B]">
                                  Request {index + 1} ·{" "}
                                  {new Date(
                                    request.requestedAt * 1000
                                  ).toLocaleString()}
                                </div>
                                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[#1E4E8C]">
                                  {request.notes}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1 text-xs text-[#476C9B]">
                            No revision requests logged.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Split Settlement Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-[#1E4E8C]">
                      Split Settlement Allocation
                    </span>
                    <span className="font-mono font-semibold text-[#0B3D91] tabular-nums">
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
                    className="ss-split-range w-full cursor-pointer"
                    style={
                      { "--split": `${splitPercent}%` } as React.CSSProperties
                    }
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 p-3.5">
                    <div className="text-[11px] font-medium text-[#1E4E8C]">
                      Provider Net Award
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#0B3D91] tabular-nums">
                      {providerNetUsdc.toFixed(2)} USDC
                    </div>
                    <div className="font-mono text-[11px] text-[#476C9B] tabular-nums">
                      ≈ ₹{formatInrFromUsdc(providerNetUsdc, usdcInrRate)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#3BA7F2]/35 bg-[#E8F6FF] p-3.5">
                    <div className="text-[11px] font-medium text-[#1E4E8C]">
                      Client Refund
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#3BA7F2] tabular-nums">
                      {clientRefundUsdc.toFixed(2)} USDC
                    </div>
                    <div className="font-mono text-[11px] text-[#476C9B] tabular-nums">
                      ≈ ₹{formatInrFromUsdc(clientRefundUsdc, usdcInrRate)}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#3BA7F2]/25 bg-white p-3.5">
                    <div className="text-[11px] font-medium text-[#476C9B]">
                      Protocol Fee (2%)
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-[#B45309] tabular-nums">
                      {protocolFeeUsdc.toFixed(2)} USDC
                    </div>
                    <div className="font-mono text-[11px] text-[#476C9B]">
                      On Provider share
                    </div>
                  </div>
                </div>

                <label className="flex items-center justify-between rounded-lg border border-[#3BA7F2]/30 bg-[#E8F6FF]/65 px-4 py-3 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-[#0B3D91]">
                      Release Decryption Key to Client (`release_key`)
                    </div>
                    <div className="text-[11px] text-[#476C9B]">
                      Unlocks the on-chain AES-256 key simultaneously with split
                      payout.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={releaseKey}
                    onChange={(e) => setReleaseKey(e.target.checked)}
                    className="h-4 w-4 accent-[#0B3D91]"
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