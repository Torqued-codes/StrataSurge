"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Receipt } from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import { useProtocolConfig } from "@/hooks/useProtocolConfig";
import { useCryptoSpotPrices } from "@/hooks/useCryptoSpotPrices";
import {
  DEMO_PROVIDER_PUBKEY,
  USDC_INR_FALLBACK_RATE,
  calculateFeeBreakdown,
  formatInrFromUsdc,
  shortenAddress,
} from "@/lib/constants";
import { getEscrowStatePda, safePublicKey } from "@/lib/pda";
import { Card } from "@/components/ui/Card";
import { useFxRate } from "@/context/FxRateContext";
import { CreateEscrowForm } from "@/components/escrow/CreateEscrowForm";

export type EscrowCurrency = "USDC" | "SOL" | "ETH" | "INR";

export default function NewEscrowPage() {
  const { activeWallet, createEscrow } = useEscrows();
  const { usdcInrRate } = useFxRate();
  const { config } = useProtocolConfig();
  const spot = useCryptoSpotPrices();

  const effectiveInrRate =
    typeof usdcInrRate === "number" &&
    Number.isFinite(usdcInrRate) &&
    usdcInrRate > 0
      ? usdcInrRate
      : USDC_INR_FALLBACK_RATE;

  const [preview, setPreview] = useState<{
    provider: string;
    title: string;
    amountUsdc: number;
    deadlineDays: number;
    currency?: EscrowCurrency;
    inputAmount?: number;
  }>({
    provider: DEMO_PROVIDER_PUBKEY,
    title: "New Milestone Vault",
    amountUsdc: 1500,
    deadlineDays: 7,
    currency: "USDC",
    inputAmount: 1500,
  });

  const activeCurrency: EscrowCurrency = preview.currency ?? "USDC";

  const breakdown = useMemo(
    () => calculateFeeBreakdown(preview.amountUsdc, config.feeBps),
    [preview.amountUsdc, config.feeBps]
  );

  const formatInSelectedCurrency = (usdcValue: number) => {
    switch (activeCurrency) {
      case "SOL":
        return `${(usdcValue / spot.solUsd).toFixed(4)} SOL`;
      case "ETH":
        return `${(usdcValue / spot.ethUsd).toFixed(5)} ETH`;
      case "INR":
        return `₹${formatInrFromUsdc(usdcValue, effectiveInrRate)} INR`;
      case "USDC":
      default:
        return `${(usdcValue / spot.usdcUsd).toFixed(2)} USDC`;
    }
  };

  const derivedPda = useMemo(() => {
    const clientPk = safePublicKey(activeWallet);
    if (!clientPk) return "Invalid client key";
    const [pda] = getEscrowStatePda(clientPk, 1005);
    return pda.toBase58();
  }, [activeWallet]);

  return (
    <div className="ss-operational-view mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E4E8C] hover:text-[#0B3D91]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0B3D91]">
          Create Atomic Escrow Vault
        </h1>
        <p className="mt-1 text-sm text-[#1E4E8C]">
          Deposit USDC into an on-chain PDA. Customer pays ₹0 extra fee;
          protocol fee is deducted from Provider settlement only upon release.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CreateEscrowForm
            onCreate={createEscrow}
            onChangePreview={setPreview}
            headerIcon={
              <img
                src="/mil.png"
                alt="Milestone Parameters"
                className="h-10 w-10 shrink-0 object-contain"
              />
            }
          />
        </div>

        {/* Live Atomic Escrow Breakdown & Fee Receipt */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Card elevated className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#3BA7F2]/20 pb-4">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#3BA7F2]" />
                <h2 className="text-sm font-semibold text-[#0B3D91]">
                  Atomic Escrow Breakdown & Fee Receipt
                </h2>
              </div>
              <span className="rounded bg-[#7FE7D6]/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B3D91]">
                {spot.isLive ? "WS LIVE" : "WS SYNC"} · {activeCurrency}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#1E4E8C]">Customer Locks</span>
                <div className="text-right font-mono tabular-nums">
                  <div className="font-semibold text-[#0B3D91]">
                    {formatInSelectedCurrency(breakdown.customerPaysUsdc)}
                  </div>
                  <div className="text-xs text-[#476C9B]">
                    {activeCurrency === "INR"
                      ? `≈ ${breakdown.customerPaysUsdc.toFixed(2)} USDC`
                      : `≈ ₹${formatInrFromUsdc(
                          breakdown.customerPaysUsdc,
                          effectiveInrRate
                        )} INR`}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#1E4E8C]">Customer Extra Fee</span>
                <span className="font-mono text-xs font-semibold text-[#0B3D91] bg-[#7FE7D6]/40 px-2 py-0.5 rounded tabular-nums">
                  {activeCurrency === "USDC"
                    ? "0.00 USDC"
                    : activeCurrency === "SOL"
                    ? "0.0000 SOL"
                    : activeCurrency === "ETH"
                    ? "0.00000 ETH"
                    : "₹0.00"}{" "}
                  (0.00%)
                </span>
              </div>

              <div className="border-t border-dashed border-[#3BA7F2]/25 my-2" />

              <div className="flex items-center justify-between">
                <span className="text-[#1E4E8C]">
                  Protocol Fee ({breakdown.feePercent}%)
                </span>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-xs font-semibold text-[#B45309]">
                    -{formatInSelectedCurrency(breakdown.protocolFeeUsdc)}
                  </div>
                  <div className="text-[11px] text-[#476C9B]">
                    Deducted from Provider
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 px-3.5 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0B3D91]">
                  Provider Net Settlement
                </span>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-base font-bold text-[#0B3D91]">
                    {formatInSelectedCurrency(breakdown.providerReceivesUsdc)}
                  </div>
                  <div className="text-xs font-medium text-[#1E4E8C]">
                    {activeCurrency === "INR"
                      ? `≈ ${breakdown.providerReceivesUsdc.toFixed(2)} USDC`
                      : `≈ ₹${formatInrFromUsdc(
                          breakdown.providerReceivesUsdc,
                          effectiveInrRate
                        )} INR`}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#476C9B]">Client (Signer)</span>
                <span className="font-mono text-[#0B3D91]">
                  {shortenAddress(activeWallet, 6)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#476C9B]">Provider</span>
                <span className="font-mono text-[#0B3D91]">
                  {shortenAddress(preview.provider, 6)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#476C9B]">Preview Escrow PDA</span>
                <span className="font-mono font-semibold text-[#3BA7F2]">
                  {shortenAddress(derivedPda, 6)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#476C9B]">Expiration Window</span>
                <span className="font-mono text-[#0B3D91] tabular-nums">
                  {preview.deadlineDays} days
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#476C9B]">
              <img
                src="/set.png"
                alt="Zero custody risk"
                className="mt-0.5 h-4 w-4 shrink-0 object-contain"
              />
              <span>
                Zero custody risk: Vault PDA only releases funds upon Client
                approval, Arbitrator resolution, or deadline expiry refund.
              </span>
            </div>
          </Card>

          <Card elevated className="p-4 flex items-center gap-3">
            <img
              src="/fun.png"
              alt="Share Escrow URL"
              className="h-5 w-5 shrink-0 object-contain"
            />
            <p className="text-xs text-[#1E4E8C]">
              Once funded, share the Escrow URL with your Provider so they can
              encrypt and commit the deliverable hash.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
