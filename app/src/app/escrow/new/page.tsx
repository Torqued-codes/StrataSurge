"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Copy,
  KeyRound,
  Receipt,
  Shield,
  Vault,
} from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import { useProtocolConfig } from "@/hooks/useProtocolConfig";
import {
  DEMO_PROVIDER_PUBKEY,
  calculateFeeBreakdown,
  formatInrFromUsdc,
  shortenAddress,
} from "@/lib/constants";
import { getEscrowStatePda, getVaultPda, safePublicKey } from "@/lib/pda";
import { Card } from "@/components/ui/Card";
import { CreateEscrowForm } from "@/components/escrow/CreateEscrowForm";

function PreviewRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="text-xs text-[#476C9B]">{label}</span>
      <span className={`text-right text-xs font-semibold text-[#0B3D91] ${mono ? "font-mono tabular-nums" : ""}`}>{value}</span>
    </div>
  );
}

export default function NewEscrowPage() {
  const { activeWallet, createEscrow } = useEscrows();
  const { config } = useProtocolConfig();
  const [preview, setPreview] = useState({
    provider: DEMO_PROVIDER_PUBKEY,
    title: "New Milestone Vault",
    amountUsdc: 1500,
    deadlineDays: 7,
  });
  const [now, setNow] = useState(() => Date.now());
  const [previewDeadlineAt, setPreviewDeadlineAt] = useState(
    () => Date.now() + 7 * 86400 * 1000
  );
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setPreviewDeadlineAt(Date.now() + preview.deadlineDays * 86400 * 1000);
  }, [preview.deadlineDays]);

  const breakdown = useMemo(
    () => calculateFeeBreakdown(preview.amountUsdc, config.feeBps),
    [preview.amountUsdc, config.feeBps]
  );

  const derivedPda = useMemo(() => {
    const clientPk = safePublicKey(activeWallet);
    if (!clientPk) return "Invalid client key";
    const [pda] = getEscrowStatePda(clientPk, 1005);
    return pda.toBase58();
  }, [activeWallet]);

  const vaultPda = useMemo(() => {
    const clientPk = safePublicKey(activeWallet);
    if (!clientPk) return "Invalid client key";
    const [escrowPda] = getEscrowStatePda(clientPk, 1005);
    const [vault] = getVaultPda(escrowPda);
    return vault.toBase58();
  }, [activeWallet]);

  const remainingMs = Math.max(0, previewDeadlineAt - now);
  const hours = Math.floor(remainingMs / 3600000);
  const minutes = Math.floor((remainingMs % 3600000) / 60000);
  const seconds = Math.floor((remainingMs % 60000) / 1000);
  const countdown = `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1200);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E4E8C] hover:text-[#0B3D91]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#3BA7F2]">
          <Vault className="h-3.5 w-3.5" />
          Vault Provisioning / Atomic Settlement
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0B3D91]">Create Atomic Escrow Vault</h1>
        <p className="mt-1 text-sm text-[#1E4E8C]">
          Deposit USDC into an on-chain PDA. Customer pays ₹0 extra fee; protocol fee is deducted from Provider settlement only upon release.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <CreateEscrowForm onCreate={createEscrow} onChangePreview={setPreview} />
        </div>

        <div className="space-y-5 lg:col-span-5">
          <Card elevated className="overflow-hidden p-0">
            <div className="border-b border-[#3BA7F2]/20 bg-white/35 px-6 py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[#3BA7F2]" />
                  <div>
                    <h2 className="text-sm font-semibold text-[#0B3D91]">Vault & Atomic Settlement Preview</h2>
                    <p className="mt-0.5 text-[11px] text-[#476C9B]">Updates as you configure the escrow.</p>
                  </div>
                </div>
                <span className="rounded border border-[#7FE7D6] bg-[#7FE7D6]/35 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B3D91]">LIVE</span>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl border border-[#3BA7F2]/25 bg-[#E8F6FF]/55 p-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#476C9B]">Client lock</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">{breakdown.customerPaysUsdc.toFixed(2)} USDC</div>
                    <div className="mt-1 font-mono text-xs text-[#476C9B]">≈ ₹{formatInrFromUsdc(breakdown.customerPaysUsdc)} INR</div>
                  </div>
                  <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/40 px-3 py-2 text-right">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]">Customer fee</div>
                    <div className="font-mono text-sm font-bold text-[#0B3D91] tabular-nums">₹0.00</div>
                  </div>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#3BA7F2]/15">
                  <div className="h-full w-[98%] rounded-full bg-[#3BA7F2]" />
                </div>
                <div className="mt-2 flex justify-between text-[10px] font-mono text-[#476C9B]">
                  <span>Provider net {breakdown.providerReceivesUsdc.toFixed(2)} USDC</span>
                  <span>Fee {breakdown.feePercent}%</span>
                </div>
              </div>

              <div className="divide-y divide-[#3BA7F2]/15 rounded-lg border border-[#3BA7F2]/20 bg-white/50 px-3">
                <PreviewRow label="Milestone" value={preview.title || "Untitled milestone"} />
                <PreviewRow label="Provider" value={shortenAddress(preview.provider, 6)} mono />
                <PreviewRow label="INR reference rate" value={`₹${formatInrFromUsdc(1)} / USDC`} mono />
                <PreviewRow label="Protocol fee" value={`-${breakdown.protocolFeeUsdc.toFixed(2)} USDC`} mono />
                <PreviewRow label="Provider settlement" value={`${breakdown.providerReceivesUsdc.toFixed(2)} USDC`} mono />
              </div>

              <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3D91]">
                    <KeyRound className="h-3.5 w-3.5 text-[#3BA7F2]" />
                    PDA derivation preview
                  </div>
                  <span className="font-mono text-[10px] text-[#476C9B]">client → escrow → vault</span>
                </div>
                <div className="space-y-2">
                  {[
                    ["Escrow PDA", derivedPda, "escrow"],
                    ["Vault PDA", vaultPda, "vault"],
                  ].map(([label, value, key]) => (
                    <div key={key} className="flex items-center justify-between gap-3 rounded-md border border-[#3BA7F2]/15 bg-white/65 px-2.5 py-2">
                      <span className="text-[10px] font-semibold text-[#476C9B]">{label}</span>
                      <button
                        type="button"
                        onClick={() => copyValue(key, value)}
                        className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] font-semibold text-[#0B3D91] hover:text-[#3BA7F2]"
                      >
                        <span className="truncate">{shortenAddress(value, 6)}</span>
                        {copied === key ? <CheckCircle2 className="h-3 w-3 text-[#0B3D91]" /> : <Copy className="h-3 w-3 text-[#3BA7F2]" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3D91]">
                    <Clock3 className="h-4 w-4 text-[#3BA7F2]" />
                    Deadline countdown
                  </div>
                  <span className="font-mono text-sm font-bold text-[#0B3D91] tabular-nums">{countdown}</span>
                </div>
                <div className="mt-2 text-[10px] text-[#476C9B]">
                  Preview anchored to {new Date(previewDeadlineAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}. Final timestamp is written when the vault is created.
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-[#476C9B]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3BA7F2]" />
                <span>Vault PDA only releases funds through Client approval, Arbitrator resolution, or deadline-expiry refund.</span>
              </div>
            </div>
          </Card>

          <Card elevated className="flex items-center gap-3 p-4">
            <Shield className="h-5 w-5 shrink-0 text-[#3BA7F2]" />
            <p className="text-xs text-[#1E4E8C]">Once funded, share the Escrow URL with your Provider so they can encrypt and commit the deliverable hash.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
