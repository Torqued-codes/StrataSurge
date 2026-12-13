"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  Download,
  FileCheck2,
  FileText,
  Printer,
  ReceiptText,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import type { EscrowState } from "@/types/escrow";
import {
  calculateFeeBreakdown,
  formatInrFromRaw,
  formatInrFromUsdc,
  formatUsdc,
  PROTOCOL_FEE_BPS,
  USDC_BASE_UNIT,
} from "@/lib/constants";
import { getVaultPda, safePublicKey } from "@/lib/pda";
import { useFxRate } from "@/context/FxRateContext";

interface SettlementReceiptProps {
  escrow: EscrowState;
  open: boolean;
  onClose: () => void;
  animated?: boolean;
}

function shortHash(value: string, chars = 18) {
  if (value.length <= chars * 2 + 3) return value;
  return `${value.slice(0, chars)}...${value.slice(-chars)}`;
}

function formatTimestamp(unixSeconds: number) {
  return new Date(unixSeconds * 1000).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

function shortAddress(value: string) {
  if (!value) return "Unavailable";
  return value.length > 22 ? `${value.slice(0, 10)}…${value.slice(-8)}` : value;
}

export function SettlementReceipt({
  escrow,
  open,
  onClose,
  animated = false,
}: SettlementReceiptProps) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const { usdcInrRate, status: fxStatus } = useFxRate();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (open && animated) navigator.vibrate?.(15);
  }, [open, animated]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const receipt = useMemo(() => {
    const escrowPk = safePublicKey(escrow.publicKey);
    const vaultPda = escrowPk ? getVaultPda(escrowPk)[0].toBase58() : "";
    const breakdown = calculateFeeBreakdown(
      escrow.amount / USDC_BASE_UNIT,
      PROTOCOL_FEE_BPS
    );
    const providerNetRaw =
      escrow.resolvedProviderAmount ??
      Math.round(breakdown.providerReceivesUsdc * USDC_BASE_UNIT);
    const timestamp = escrow.settledAt ?? escrow.createdAt;
    const txSignature = escrow.txSignature ?? "";
    const demoMode =
      !txSignature || txSignature.startsWith("ss") || txSignature.length < 80;
    const deliverableHash =
      escrow.keyLen > 0
        ? `0x${Array.from(escrow.deliverableHash)
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join("")}`
        : null;

    return {
      escrowPda: escrow.publicKey,
      vaultPda,
      txSignature,
      demoMode,
      client: escrow.client,
      provider: escrow.provider,
      title: escrow.title,
      description: escrow.description,
      ipfsCid: escrow.ipfsCid ?? null,
      deliverableHash,
      amountRaw: escrow.amount,
      amountUsdc: escrow.amount / USDC_BASE_UNIT,
      amountInr: formatInrFromRaw(escrow.amount, usdcInrRate),
      customerFeeInr: "0.00",
      providerFeePercent: breakdown.feePercent,
      providerFeeUsdc: breakdown.protocolFeeUsdc,
      providerNetRaw,
      providerNetUsdc: providerNetRaw / USDC_BASE_UNIT,
      providerNetInr: formatInrFromUsdc(providerNetRaw / USDC_BASE_UNIT, usdcInrRate),
      fxRate: usdcInrRate,
      fxStatus,
      status: escrow.status.toUpperCase(),
      timestamp,
    };
  }, [escrow, fxStatus, usdcInrRate]);

  const auditPayload = useMemo(
    () => ({
      documentType: "StrataSurge Settlement Receipt / Tax Invoice",
      generatedFrom: "client-side escrow state",
      network: process.env.NEXT_PUBLIC_SOLANA_NETWORK ?? "devnet",
      escrow: {
        ...escrow,
        escrowPda: receipt.escrowPda,
        vaultPda: receipt.vaultPda,
      },
      settlement: {
        status: receipt.status,
        timestamp: receipt.timestamp,
        timestampIso: new Date(receipt.timestamp * 1000).toISOString(),
        lockedUsdc: receipt.amountUsdc,
        lockedInr: receipt.amountInr,
        customerFeeInr: receipt.customerFeeInr,
        customerFeePercent: "0.00",
        providerSettlementFeePercent: receipt.providerFeePercent,
        providerSettlementFeeUsdc: receipt.providerFeeUsdc,
        providerNetPayoutUsdc: receipt.providerNetUsdc,
        providerNetPayoutInr: receipt.providerNetInr,
        fxReferenceUsdcInr: receipt.fxRate,
        fxReferenceStatus: receipt.fxStatus,
      },
      proof: {
        transactionSignature: receipt.txSignature || null,
        demoMode: receipt.demoMode,
        ipfsCid: receipt.ipfsCid,
        deliverableSha256: receipt.deliverableHash,
      },
    }),
    [escrow, receipt]
  );

  if (!open || !mounted) return null;

  const copyValue = async (label: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1200);
    } catch {
      setCopiedField(null);
    }
  };

  const copyAudit = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(auditPayload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const downloadAudit = () => {
    const blob = new Blob([JSON.stringify(auditPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `stratasurge-settlement-${escrow.escrowId}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const shareReceipt = async () => {
    const text = `StrataSurge settlement receipt #${escrow.escrowId} — ${receipt.amountUsdc.toFixed(
      2
    )} USDC · ${receipt.status}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `StrataSurge Receipt #${escrow.escrowId}`,
          text,
        });
      } else {
        await navigator.clipboard.writeText(text);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 1400);
    } catch {
      // Share cancellation is intentionally silent.
    }
  };

  const receiptBody = (
    <section
      id="settlement-receipt-print-root"
      className="ss-printable-receipt flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/20 bg-[#121215] text-white shadow-2xl"
      style={{
        backgroundColor: "#121215",
        backgroundImage:
          "radial-gradient(circle at 85% 6%, rgba(198, 244, 50, 0.08), transparent 42%)",
        color: "#FFFFFF",
      }}
      aria-label="Settlement receipt"
    >
      <div className="relative shrink-0 border-b border-white/15 px-5 py-5 sm:px-7">
        <div
          className="ss-receipt-perforation ss-receipt-perforation-top opacity-35"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div
              className="ss-receipt-ledger-heading flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#C6F432]"
              style={{ color: "#C6F432" }}
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#C6F432]/30 bg-[#18181C] text-[#C6F432]">
                <ReceiptText className="h-3.5 w-3.5" style={{ color: "#C6F432" }} />
              </span>
              StrataSurge / Settlement Ledger
            </div>
            <h2
              className="mt-1.5 text-xl font-bold tracking-tight text-white sm:text-2xl"
              style={{ color: "#FFFFFF" }}
            >
              Settlement Receipt & Tax Invoice
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className="font-mono text-xs font-semibold tabular-nums text-zinc-300"
                style={{ color: "#D4D4D8" }}
              >
                Escrow #{escrow.escrowId}
              </span>
              <span className="h-1 w-1 rounded-full bg-zinc-500" />
              <span
                className="font-mono text-[10px] text-zinc-400"
                style={{ color: "#A1A1AA" }}
              >
                {formatTimestamp(receipt.timestamp)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            <div
              className="ss-receipt-stamp hidden sm:flex"
              style={{
                backgroundColor: "#18181C",
                borderColor: "rgba(255, 255, 255, 0.16)",
                color: "#FFFFFF",
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: "#C6F432" }} />
              VERIFIED ON-CHAIN LEDGER
            </div>
            <span
              className="ss-receipt-status rounded-full border border-[#C6F432]/35 bg-[#18181C] px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide text-[#C6F432]"
              style={{
                backgroundColor: "#18181C",
                borderColor: "rgba(198, 244, 50, 0.35)",
                color: "#C6F432",
              }}
            >
              {receipt.status}
            </span>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
        <div
          className="mb-4 flex items-center gap-2 rounded-lg border border-white/15 bg-[#18181C] px-3 py-2 text-[10px] font-semibold text-white sm:hidden"
          style={{ backgroundColor: "#18181C", color: "#FFFFFF" }}
        >
          <ShieldCheck className="h-3.5 w-3.5" style={{ color: "#C6F432" }} />
          VERIFIED ON-CHAIN LEDGER
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { label: "Client / Payer", key: "client", value: receipt.client },
            { label: "Provider / Merchant", key: "provider", value: receipt.provider },
          ].map((party) => (
            <div
              key={party.key}
              className="ss-receipt-dark-card rounded-lg border border-white/15 bg-[#18181C] p-3.5"
              style={{ backgroundColor: "#18181C" }}
            >
              <div
                className="text-[9px] font-bold uppercase tracking-wider text-zinc-400"
                style={{ color: "#A1A1AA" }}
              >
                {party.label}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className="min-w-0 flex-1 truncate font-mono text-[11px] font-medium text-white"
                  style={{ color: "#FFFFFF" }}
                  title={party.value}
                >
                  {shortAddress(party.value)}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(party.key, party.value)}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#121215] text-[#C6F432] transition hover:border-[#C6F432]"
                  style={{ backgroundColor: "#121215", color: "#C6F432" }}
                  aria-label={`Copy ${party.label} wallet address`}
                  title={party.value}
                >
                  {copiedField === party.key ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div
          className="ss-receipt-dark-card mt-4 rounded-lg border border-white/15 bg-[#18181C] p-4"
          style={{ backgroundColor: "#18181C" }}
        >
          <div className="flex items-start gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#121215] text-[#C6F432]"
              style={{ backgroundColor: "#121215", color: "#C6F432" }}
            >
              <FileCheck2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="text-[9px] font-bold uppercase tracking-wider text-zinc-400"
                style={{ color: "#A1A1AA" }}
              >
                Deliverable
              </div>
              <div
                className="mt-1 text-sm font-semibold text-white"
                style={{ color: "#FFFFFF" }}
              >
                {receipt.title}
              </div>
              <p
                className="mt-1 text-xs leading-relaxed text-zinc-300"
                style={{ color: "#D4D4D8" }}
              >
                {receipt.description}
              </p>
            </div>
          </div>
          {(receipt.ipfsCid || receipt.deliverableHash) && (
            <div className="mt-4 grid gap-2 border-t border-white/10 pt-3 sm:grid-cols-2">
              {receipt.ipfsCid && (
                <div className="min-w-0">
                  <div
                    className="text-[9px] font-bold uppercase tracking-wider text-zinc-400"
                    style={{ color: "#A1A1AA" }}
                  >
                    IPFS CID
                  </div>
                  <div
                    className="mt-1 break-all font-mono text-[10px] text-white"
                    style={{ color: "#FFFFFF" }}
                  >
                    {receipt.ipfsCid}
                  </div>
                </div>
              )}
              {receipt.deliverableHash && (
                <div className="min-w-0">
                  <div
                    className="text-[9px] font-bold uppercase tracking-wider text-zinc-400"
                    style={{ color: "#A1A1AA" }}
                  >
                    SHA-256 proof
                  </div>
                  <div
                    className="mt-1 break-all font-mono text-[10px] text-white"
                    style={{ color: "#FFFFFF" }}
                  >
                    {receipt.deliverableHash}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          className="mt-4 overflow-hidden rounded-lg border border-white/15 bg-[#18181C]"
          style={{ backgroundColor: "#18181C" }}
        >
          <div
            className="ss-receipt-line-header grid grid-cols-[1fr_auto] gap-4 border-b border-white/15 bg-[#0B0B0C] px-4 py-2.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400"
            style={{ backgroundColor: "#0B0B0C", color: "#A1A1AA" }}
          >
            <span>Settlement line item</span>
            <span>Amount</span>
          </div>
          <div
            className="ss-receipt-line-item grid grid-cols-[1fr_auto] gap-4 border-b border-white/10 bg-[#18181C] px-4 py-3 text-xs"
            style={{ backgroundColor: "#18181C" }}
          >
            <span
              className="ss-receipt-line-label font-medium text-zinc-300"
              style={{ color: "#D4D4D8" }}
            >
              Principal
            </span>
            <span
              className="ss-receipt-line-amount font-mono font-bold tabular-nums text-white"
              style={{ color: "#FFFFFF" }}
            >
              {formatUsdc(receipt.amountRaw)} USDC
            </span>
          </div>
          <div
            className="ss-receipt-line-item grid grid-cols-[1fr_auto] gap-4 border-b border-white/10 bg-[#18181C] px-4 py-3 text-xs"
            style={{ backgroundColor: "#18181C" }}
          >
            <span
              className="ss-receipt-line-label font-medium text-zinc-300"
              style={{ color: "#D4D4D8" }}
            >
              INR equivalent
            </span>
            <span
              className="ss-receipt-line-amount font-mono font-bold tabular-nums text-white"
              style={{ color: "#FFFFFF" }}
            >
              ₹{receipt.amountInr}
            </span>
          </div>
          <div
            className="ss-receipt-line-item grid grid-cols-[1fr_auto] gap-4 border-b border-white/10 bg-[#18181C] px-4 py-3 text-xs"
            style={{ backgroundColor: "#18181C" }}
          >
            <span
              className="ss-receipt-line-label font-medium text-zinc-300"
              style={{ color: "#D4D4D8" }}
            >
              FX reference
            </span>
            <span
              className="ss-receipt-line-amount font-mono font-bold tabular-nums text-[#C6F432]"
              style={{ color: "#C6F432" }}
            >
              1 USDC ≈ ₹{receipt.fxRate.toFixed(2)}
            </span>
          </div>
          <div
            className="ss-receipt-line-item grid grid-cols-[1fr_auto] gap-4 border-b border-white/10 bg-[#18181C] px-4 py-3 text-xs"
            style={{ backgroundColor: "#18181C" }}
          >
            <span
              className="ss-receipt-line-label font-medium text-zinc-300"
              style={{ color: "#D4D4D8" }}
            >
              Customer fee
            </span>
            <span
              className="ss-receipt-line-amount font-mono font-bold tabular-nums text-white"
              style={{ color: "#FFFFFF" }}
            >
              ₹{receipt.customerFeeInr} / 0.00%
            </span>
          </div>
          <div
            className="ss-receipt-line-item grid grid-cols-[1fr_auto] gap-4 border-b border-white/15 bg-[#18181C] px-4 py-3 text-xs"
            style={{ backgroundColor: "#18181C" }}
          >
            <span
              className="ss-receipt-line-label font-medium text-zinc-300"
              style={{ color: "#D4D4D8" }}
            >
              Provider settlement fee ({receipt.providerFeePercent}%)
            </span>
            <span
              className="ss-receipt-line-amount font-mono font-bold tabular-nums text-zinc-300"
              style={{ color: "#D4D4D8" }}
            >
              -{receipt.providerFeeUsdc.toFixed(2)} USDC
            </span>
          </div>
          <div
            className="ss-receipt-dark-card grid grid-cols-[1fr_auto] gap-4 bg-[#0B0B0C] px-4 py-3.5 text-xs"
            style={{ backgroundColor: "#0B0B0C", color: "#FFFFFF" }}
          >
            <span className="font-semibold text-white" style={{ color: "#FFFFFF" }}>
              Net provider payout
            </span>
            <span
              className="text-right font-mono font-bold tabular-nums text-white"
              style={{ color: "#FFFFFF" }}
            >
              {receipt.providerNetUsdc.toFixed(2)} USDC
              <span
                className="block text-[10px] font-medium text-[#C6F432]"
                style={{ color: "#C6F432" }}
              >
                ≈ ₹{receipt.providerNetInr}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            { label: "Vault PDA", value: receipt.vaultPda, key: "vault" },
            { label: "Escrow PDA", value: receipt.escrowPda, key: "escrow" },
          ].map((item) => (
            <div
              key={item.key}
              className="ss-receipt-dark-card rounded-lg border border-white/15 bg-[#18181C] p-3.5"
              style={{ backgroundColor: "#18181C" }}
            >
              <div
                className="text-[9px] font-bold uppercase tracking-wider text-zinc-400"
                style={{ color: "#A1A1AA" }}
              >
                {item.label}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className="min-w-0 flex-1 truncate font-mono text-[10px] font-medium text-white"
                  style={{ color: "#FFFFFF" }}
                  title={item.value}
                >
                  {shortAddress(item.value)}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(item.key, item.value)}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#121215] text-[#C6F432] transition hover:border-[#C6F432]"
                  style={{ backgroundColor: "#121215", color: "#C6F432" }}
                  aria-label={`Copy ${item.label}`}
                >
                  {copiedField === item.key ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div
          className="mt-4 rounded-lg border border-white/15 bg-[#18181C] p-3.5"
          style={{ backgroundColor: "#18181C" }}
        >
          <div className="flex items-center justify-between gap-3">
            <div
              className="text-[9px] font-bold uppercase tracking-wider text-zinc-400"
              style={{ color: "#A1A1AA" }}
            >
              Transaction signature
            </div>
            <span
              className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#C6F432]"
              style={{ color: "#C6F432" }}
            >
              {receipt.demoMode ? "Demo Mode" : "Confirmed"}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className="min-w-0 flex-1 truncate font-mono text-[10px] text-white"
              style={{ color: "#FFFFFF" }}
              title={receipt.txSignature || "Demo Mode — no transaction signature stored"}
            >
              {receipt.txSignature
                ? shortHash(receipt.txSignature, 20)
                : "Demo Mode — no transaction signature stored"}
            </span>
            {receipt.txSignature && (
              <button
                type="button"
                onClick={() => copyValue("tx", receipt.txSignature)}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#121215] text-[#C6F432] transition hover:border-[#C6F432]"
                style={{ backgroundColor: "#121215", color: "#C6F432" }}
                aria-label="Copy transaction signature"
              >
                {copiedField === "tx" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
          <div
            className="mt-3 border-t border-white/10 pt-3 text-xs text-zinc-400"
            style={{ color: "#A1A1AA" }}
          >
            Recorded:{" "}
            <span
              className="font-mono font-semibold text-white"
              style={{ color: "#FFFFFF" }}
            >
              {formatTimestamp(receipt.timestamp)}
            </span>
          </div>
        </div>

        <div
          className="mt-4 flex items-center gap-2 text-[10px] text-zinc-400"
          style={{ color: "#A1A1AA" }}
        >
          <CheckCircle2
            className="h-3.5 w-3.5 shrink-0 text-[#C6F432]"
            style={{ color: "#C6F432" }}
          />
          FX reference is captured from the shared{" "}
          {receipt.fxStatus === "live"
            ? "live WebSocket"
            : receipt.fxStatus === "polling"
              ? "live-rate polling"
              : "safe fallback"}{" "}
          feed at render time. No additional settlement transaction or backend call is made.
        </div>
      </div>

      <div
        className="ss-receipt-perforation ss-receipt-perforation-bottom opacity-35"
        style={{ backgroundColor: "#121215" }}
        aria-hidden="true"
      />
    </section>
  );

  const overlay = (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 px-3 py-8 backdrop-blur-sm sm:px-6 sm:py-10"
      role="dialog"
      aria-modal="true"
      aria-label={animated ? "Settlement confirmation receipt" : "Settlement invoice"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[calc(100vh-4.5rem)] w-full max-w-2xl flex-col pt-8 sm:pt-10">
        {animated && (
          <div className="ss-receipt-printer" aria-hidden="true">
            <div className="ss-receipt-printer-top">STRATASURGE THERMAL LEDGER</div>
            <div className="ss-receipt-slot" />
          </div>
        )}

        <div
          className={`relative flex min-h-0 flex-1 flex-col ${
            animated ? "ss-receipt-paper-wrap" : "pt-1"
          }`}
        >
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3 print:hidden">
            <div
              className="ss-receipt-invoice-pill flex items-center gap-2 rounded-full border border-white/20 bg-[#121215] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: "#121215", color: "#FFFFFF" }}
            >
              <FileText
                className="h-3.5 w-3.5 text-[#C6F432]"
                style={{ color: "#C6F432" }}
              />
              {animated ? "Confirmed settlement receipt" : "Invoice / Bill"}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#121215] text-white shadow-sm transition hover:border-white/40"
              style={{ backgroundColor: "#121215", color: "#FFFFFF" }}
              aria-label="Close receipt"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {receiptBody}

          <div
            className="ss-receipt-action-bar mt-3 shrink-0 rounded-xl border border-white/20 bg-[#121215] px-3.5 py-3 shadow-lg print:hidden sm:px-4"
            style={{ backgroundColor: "#121215" }}
          >
            <div className="grid grid-cols-2 items-center gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={shareReceipt}
                className="ss-receipt-action flex h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-[#18181C] px-3 text-xs font-semibold text-white transition hover:border-white/40"
                style={{ backgroundColor: "#18181C", color: "#FFFFFF" }}
              >
                <Share2 className="h-3.5 w-3.5 shrink-0" />{" "}
                {shared ? "Shared" : "Share / Copy"}
              </button>
              <button
                type="button"
                onClick={copyAudit}
                className="ss-receipt-action flex h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-[#18181C] px-3 text-xs font-semibold text-white transition hover:border-white/40"
                style={{ backgroundColor: "#18181C", color: "#FFFFFF" }}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Clipboard className="h-3.5 w-3.5 shrink-0" />
                )}{" "}
                {copied ? "Copied" : "Copy Audit"}
              </button>
              <button
                type="button"
                onClick={downloadAudit}
                className="ss-receipt-action flex h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-[#18181C] px-3 text-xs font-semibold text-white transition hover:border-white/40"
                style={{ backgroundColor: "#18181C", color: "#FFFFFF" }}
              >
                <Download className="h-3.5 w-3.5 shrink-0" /> Download JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="ss-receipt-action ss-receipt-action-primary flex h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C6F432] bg-[#C6F432] px-3 text-xs font-bold text-[#0B0B0C] transition hover:bg-[#D4FF4D]"
                style={{
                  backgroundColor: "#C6F432",
                  borderColor: "#C6F432",
                  color: "#0B0B0C",
                }}
              >
                <Printer className="h-3.5 w-3.5 shrink-0" /> Print / Save PDF
              </button>
            </div>
          </div>

          {animated && (
            <div className="mt-2 shrink-0 text-center font-mono text-[10px] text-white/80 print:hidden">
              Confirmation received · {shortHash(receipt.txSignature || "Demo Mode")}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
}