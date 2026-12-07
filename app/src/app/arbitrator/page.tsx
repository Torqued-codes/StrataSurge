"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Gavel,
  GitCompareArrows,
  KeyRound,
  LockKeyhole,
  RefreshCcw,
  Scale,
  ShieldCheck,
  Split,
} from "lucide-react";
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

function bytesToHex(bytes: number[]) {
  return bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function formatTimestamp(timestamp?: number) {
  if (!timestamp) return "Not recorded";
  return new Date(timestamp * 1000).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ArbitratorPage() {
  const { escrows, resolveDispute } = useEscrows();
  const { config } = useProtocolConfig();
  const disputedEscrows = useMemo(() => escrows.filter((e) => e.status === "Disputed"), [escrows]);
  const [selectedPubkey, setSelectedPubkey] = useState<string | null>(null);
  const [splitPercent, setSplitPercent] = useState(50);
  const [releaseKey, setReleaseKey] = useState(true);
  const [resolving, setResolving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const activeEscrow = disputedEscrows.find((e) => e.publicKey === selectedPubkey) ?? disputedEscrows[0] ?? null;
  const totalUsdc = activeEscrow ? activeEscrow.amount / USDC_BASE_UNIT : 0;
  const providerAwardUsdc = (totalUsdc * splitPercent) / 100;
  const protocolFeeUsdc = (providerAwardUsdc * config.feeBps) / BPS_DENOMINATOR;
  const providerNetUsdc = Math.max(0, providerAwardUsdc - protocolFeeUsdc);
  const clientRefundUsdc = Math.max(0, totalUsdc - providerAwardUsdc);
  const deliverableHash = activeEscrow ? bytesToHex(activeEscrow.deliverableHash) : "";
  const expectedHash = activeEscrow ? bytesToHex(activeEscrow.deliverableHash) : "";

  const handleResolve = async () => {
    if (!activeEscrow) return;
    setResolving(true);
    try {
      await resolveDispute({
        escrowPublicKey: activeEscrow.publicKey,
        providerAwardUsdc,
        releaseKey,
      });
      setConfirming(false);
    } finally {
      setResolving(false);
    }
  };

  const selectAction = (percent: number, release: boolean) => {
    setSplitPercent(percent);
    setReleaseKey(release);
    setConfirming(true);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#3BA7F2]">
            <Gavel className="h-4 w-4" />
            Protocol Arbitration Console
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B3D91]">Dispute Resolution Workspace</h1>
          <p className="mt-1 text-sm text-[#1E4E8C]">
            Arbitrator: <span className="font-mono font-semibold text-[#0B3D91]">{shortenAddress(config.arbitrator, 8)}</span> · Fee applied only to Provider award ({(config.feeBps / 100).toFixed(2)}%).
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[#3BA7F2]/20 bg-white/55 px-3 py-2 text-[11px] text-[#476C9B]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#3BA7F2]" />
          Vault evidence is read-only until resolution is confirmed
        </div>
      </div>

      {disputedEscrows.length === 0 ? (
        <Card elevated className="space-y-3 p-12 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#3BA7F2]" />
          <h2 className="text-base font-semibold text-[#0B3D91]">No Active Disputes</h2>
          <p className="text-xs text-[#476C9B]">All disputed vaults have been resolved and settled on-chain.</p>
          <div className="pt-2"><Link href="/dashboard"><Button variant="secondary" size="sm">Return to Dashboard</Button></Link></div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center justify-between px-1">
              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#476C9B]">Dispute queue</div>
              <span className="font-mono text-[10px] text-[#3BA7F2]">{disputedEscrows.length.toString().padStart(2, "0")} CASES</span>
            </div>
            {disputedEscrows.map((item) => {
              const selected = activeEscrow?.publicKey === item.publicKey;
              return (
                <button
                  key={item.publicKey}
                  type="button"
                  onClick={() => {
                    setSelectedPubkey(item.publicKey);
                    setConfirming(false);
                  }}
                  className={`w-full rounded-xl border p-4 text-left ss-card-shadow ss-card-shadow-interactive transition-all ${selected ? "border-[#0B3D91] bg-white" : "border-[#3BA7F2]/30 bg-white/75 hover:bg-white"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#476C9B]">#{item.escrowId}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#0B3D91]">{item.title}</div>
                  <div className="mt-3 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-[#0B3D91] tabular-nums">{formatUsdc(item.amount)} USDC</span>
                    <span className="text-[#476C9B]">Client {shortenAddress(item.client)}</span>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#3BA7F2]/10">
                    <div className="h-full w-2/3 rounded-full bg-[#F59E0B]" />
                  </div>
                  <div className="mt-2 text-[10px] font-medium text-[#92400E]">Evidence review required</div>
                </button>
              );
            })}
          </div>

          {activeEscrow && (
            <div className="space-y-5 lg:col-span-8">
              <Card elevated className="overflow-hidden p-0">
                <div className="border-b border-[#3BA7F2]/20 bg-white/35 px-6 py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Scale className="h-4 w-4 text-[#3BA7F2]" />
                        <h2 className="text-base font-semibold text-[#0B3D91]">{activeEscrow.title}</h2>
                        <StatusBadge status={activeEscrow.status} />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#1E4E8C]">{activeEscrow.disputeReason || "No dispute reason recorded."}</p>
                    </div>
                    <Link href={`/escrow/${activeEscrow.publicKey}`} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#3BA7F2] hover:text-[#0B3D91]">
                      Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="grid gap-4 p-6 md:grid-cols-2">
                  <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0B3D91]"><Clock3 className="h-3.5 w-3.5 text-[#3BA7F2]" />Vault lock timeline</div>
                    <div className="space-y-3 border-l border-[#3BA7F2]/30 pl-4">
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#3BA7F2]" />
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#476C9B]">Vault funded</div>
                        <div className="mt-0.5 font-mono text-xs text-[#0B3D91]">{formatTimestamp(activeEscrow.createdAt)}</div>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F59E0B]" />
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#476C9B]">Dispute state</div>
                        <div className="mt-0.5 font-mono text-xs text-[#0B3D91]">Awaiting arbitration</div>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#7FE7D6]" />
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#476C9B]">Deadline</div>
                        <div className="mt-0.5 font-mono text-xs text-[#0B3D91]">{formatTimestamp(activeEscrow.deadline)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/55 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0B3D91]"><GitCompareArrows className="h-3.5 w-3.5 text-[#3BA7F2]" />Deliverable evidence</div>
                    <div className="space-y-2.5 text-[10px]">
                      <div>
                        <div className="mb-1 font-bold uppercase tracking-wider text-[#476C9B]">Committed SHA-256 digest</div>
                        <div className="break-all rounded-md border border-[#3BA7F2]/15 bg-[#E8F6FF]/60 p-2 font-mono text-[#0B3D91]">{deliverableHash || "No digest"}</div>
                      </div>
                      <div>
                        <div className="mb-1 font-bold uppercase tracking-wider text-[#476C9B]">IPFS reference</div>
                        <div className="break-all rounded-md border border-[#3BA7F2]/15 bg-white p-2 font-mono text-[#0B3D91]">{activeEscrow.ipfsCid || "No CID recorded"}</div>
                      </div>
                      <div className="flex items-center gap-1.5 pt-1 font-semibold text-[#0B3D91]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#3BA7F2]" />
                        {expectedHash ? "On-chain digest is committed; IPFS reference is recorded for evidence review" : "No on-chain digest committed"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#3BA7F2]/20 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#476C9B]">Resolution controls</div>
                      <div className="mt-1 text-sm font-semibold text-[#0B3D91]">Choose the settlement instruction</div>
                    </div>
                    <span className="font-mono text-xs text-[#476C9B] tabular-nums">Vault {formatUsdc(activeEscrow.amount)} USDC</span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-3">
                    <button type="button" onClick={() => selectAction(100, true)} className={`rounded-lg border p-3 text-left transition-all ${splitPercent === 100 && releaseKey ? "border-[#0B3D91] bg-[#E8F6FF]" : "border-[#3BA7F2]/25 bg-white/65 hover:border-[#3BA7F2]/55"}`}>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3D91]"><KeyRound className="h-3.5 w-3.5 text-[#3BA7F2]" />Release to Provider</div>
                      <div className="mt-1 text-[10px] text-[#476C9B]">100% provider award · release key</div>
                    </button>
                    <button type="button" onClick={() => selectAction(50, true)} className={`rounded-lg border p-3 text-left transition-all ${splitPercent === 50 && releaseKey ? "border-[#0B3D91] bg-[#E8F6FF]" : "border-[#3BA7F2]/25 bg-white/65 hover:border-[#3BA7F2]/55"}`}>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3D91]"><Split className="h-3.5 w-3.5 text-[#3BA7F2]" />Split Settlement</div>
                      <div className="mt-1 text-[10px] text-[#476C9B]">50/50 allocation · release key</div>
                    </button>
                    <button type="button" onClick={() => selectAction(0, false)} className={`rounded-lg border p-3 text-left transition-all ${splitPercent === 0 && !releaseKey ? "border-[#0B3D91] bg-[#E8F6FF]" : "border-[#3BA7F2]/25 bg-white/65 hover:border-[#3BA7F2]/55"}`}>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3D91]"><RefreshCcw className="h-3.5 w-3.5 text-[#3BA7F2]" />Full Refund</div>
                      <div className="mt-1 text-[10px] text-[#476C9B]">0% provider award · retain key lock</div>
                    </button>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-[#1E4E8C]">Custom split allocation</span>
                      <span className="font-mono font-semibold text-[#0B3D91] tabular-nums">Provider {splitPercent}% / Client {100 - splitPercent}%</span>
                    </div>
                    <input type="range" min={0} max={100} step={5} value={splitPercent} onChange={(e) => { setSplitPercent(Number(e.target.value)); setConfirming(true); }} aria-label="Provider award percentage" className="w-full cursor-pointer accent-[#0B3D91]" />
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 p-3.5">
                      <div className="text-[11px] font-medium text-[#1E4E8C]">Provider Net Award</div>
                      <div className="mt-1 font-mono text-base font-bold text-[#0B3D91] tabular-nums">{providerNetUsdc.toFixed(2)} USDC</div>
                      <div className="font-mono text-[11px] text-[#476C9B]">≈ ₹{formatInrFromUsdc(providerNetUsdc)}</div>
                    </div>
                    <div className="rounded-lg border border-[#3BA7F2]/35 bg-[#E8F6FF] p-3.5">
                      <div className="text-[11px] font-medium text-[#1E4E8C]">Client Refund</div>
                      <div className="mt-1 font-mono text-base font-bold text-[#3BA7F2] tabular-nums">{clientRefundUsdc.toFixed(2)} USDC</div>
                      <div className="font-mono text-[11px] text-[#476C9B]">≈ ₹{formatInrFromUsdc(clientRefundUsdc)}</div>
                    </div>
                    <div className="rounded-lg border border-[#3BA7F2]/25 bg-white p-3.5">
                      <div className="text-[11px] font-medium text-[#476C9B]">Protocol Fee</div>
                      <div className="mt-1 font-mono text-base font-bold text-[#B45309] tabular-nums">{protocolFeeUsdc.toFixed(2)} USDC</div>
                      <div className="font-mono text-[11px] text-[#476C9B]">On Provider share</div>
                    </div>
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center justify-between rounded-lg border border-[#3BA7F2]/30 bg-[#E8F6FF]/65 px-4 py-3">
                    <div className="flex items-start gap-2.5">
                      <LockKeyhole className="mt-0.5 h-4 w-4 text-[#3BA7F2]" />
                      <div>
                        <div className="text-xs font-semibold text-[#0B3D91]">Release decryption key</div>
                        <div className="text-[11px] text-[#476C9B]">Unlocks the AES-256 key simultaneously with settlement.</div>
                      </div>
                    </div>
                    <input type="checkbox" checked={releaseKey} onChange={(e) => { setReleaseKey(e.target.checked); setConfirming(true); }} className="h-4 w-4 accent-[#0B3D91]" />
                  </label>

                  {confirming && (
                    <div className="mt-4 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                        <div className="flex-1">
                          <div className="text-xs font-bold text-[#92400E]">Confirm resolution instruction</div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#92400E]">This will resolve the selected dispute with a {splitPercent}% Provider award and {100 - splitPercent}% Client refund. The vault state will move to Resolved.</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button size="sm" loading={resolving} onClick={handleResolve}>Confirm & Settle</Button>
                            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {!confirming && (
                    <Button size="lg" className="mt-4 w-full" onClick={() => setConfirming(true)}>
                      <Gavel className="h-4 w-4" />Review & Confirm Atomic Resolution
                    </Button>
                  )}
                </div>
              </Card>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/55 p-3 text-[10px] text-[#476C9B]"><FileCheck2 className="mb-1.5 h-4 w-4 text-[#3BA7F2]" /><span className="font-semibold text-[#0B3D91]">Evidence</span><br />SHA-256 digest and IPFS reference remain visible for audit.</div>
                <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/55 p-3 text-[10px] text-[#476C9B]"><LockKeyhole className="mb-1.5 h-4 w-4 text-[#3BA7F2]" /><span className="font-semibold text-[#0B3D91]">Vault</span><br />Funds remain locked until the confirmed instruction executes.</div>
                <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/55 p-3 text-[10px] text-[#476C9B]"><Check className="mb-1.5 h-4 w-4 text-[#3BA7F2]" /><span className="font-semibold text-[#0B3D91]">Audit trail</span><br />Resolution metadata is retained with the escrow state.</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
