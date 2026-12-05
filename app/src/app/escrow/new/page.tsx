"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Receipt, Shield } from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import { useProtocolConfig } from "@/hooks/useProtocolConfig";
import {
  DEMO_PROVIDER_PUBKEY,
  calculateFeeBreakdown,
  formatInrFromUsdc,
  shortenAddress,
} from "@/lib/constants";
import { getEscrowStatePda, safePublicKey } from "@/lib/pda";
import { Card } from "@/components/ui/Card";
import { CreateEscrowForm } from "@/components/escrow/CreateEscrowForm";

export default function NewEscrowPage() {
  const { activeWallet, createEscrow } = useEscrows();
  const { config } = useProtocolConfig();

  const [preview, setPreview] = useState({
    provider: DEMO_PROVIDER_PUBKEY,
    title: "New Milestone Vault",
    amountUsdc: 1500,
    deadlineDays: 7,
  });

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
          Create Atomic Escrow Vault
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Deposit USDC into an on-chain PDA. Customer pays ₹0 extra fee;
          protocol fee is deducted from Provider settlement only upon release.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CreateEscrowForm
            onCreate={createEscrow}
            onChangePreview={setPreview}
          />
        </div>

        {/* Live Atomic Escrow Breakdown & Fee Receipt */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#1E2530] pb-4">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="text-sm font-semibold text-[#F8FAFC]">
                  Atomic Escrow Breakdown & Fee Receipt
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#10B981]">
                LIVE PREVIEW
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">Customer Locks</span>
                <div className="text-right font-mono tabular-nums">
                  <div className="font-semibold text-[#F8FAFC]">
                    {breakdown.customerPaysUsdc.toFixed(2)} USDC
                  </div>
                  <div className="text-xs text-[#64748B]">
                    ≈ ₹{formatInrFromUsdc(breakdown.customerPaysUsdc)} INR
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">Customer Extra Fee</span>
                <span className="font-mono text-xs font-semibold text-[#10B981] tabular-nums">
                  ₹0.00 (0.00%)
                </span>
              </div>

              <div className="border-t border-dashed border-[#1E2530] my-2" />

              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">
                  Protocol Fee ({breakdown.feePercent}%)
                </span>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-xs text-[#F59E0B]">
                    -{breakdown.protocolFeeUsdc.toFixed(2)} USDC
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Deducted from Provider
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                  Provider Net Settlement
                </span>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-base font-bold text-[#F8FAFC]">
                    {breakdown.providerReceivesUsdc.toFixed(2)} USDC
                  </div>
                  <div className="text-xs text-[#10B981]">
                    ≈ ₹{formatInrFromUsdc(breakdown.providerReceivesUsdc)} INR
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-[#1E2530] bg-[#090B0E] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Client (Signer)</span>
                <span className="font-mono text-[#94A3B8]">
                  {shortenAddress(activeWallet, 6)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Provider</span>
                <span className="font-mono text-[#94A3B8]">
                  {shortenAddress(preview.provider, 6)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Preview Escrow PDA</span>
                <span className="font-mono text-[#38BDF8]">
                  {shortenAddress(derivedPda, 6)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Expiration Window</span>
                <span className="font-mono text-[#94A3B8] tabular-nums">
                  {preview.deadlineDays} days
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#64748B]">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
              <span>
                Zero custody risk: Vault PDA only releases funds upon Client
                approval, Arbitrator resolution, or deadline expiry refund.
              </span>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-3">
            <Shield className="h-5 w-5 shrink-0 text-[#38BDF8]" />
            <p className="text-xs text-[#94A3B8]">
              Once funded, share the Escrow URL with your Provider so they can
              encrypt and commit the deliverable hash.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
