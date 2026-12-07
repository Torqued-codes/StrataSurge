"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clipboard,
  Download,
  FileText,
  Printer,
  Share2,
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

export function SettlementReceipt({
  escrow,
  open,
  onClose,
  animated = false,
}: SettlementReceiptProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (open && animated) {
      navigator.vibrate?.(15);
    }
  }, [open, animated]);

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
    const demoMode = !txSignature || txSignature.startsWith("ss") || txSignature.length < 80;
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
      amountInr: formatInrFromRaw(escrow.amount),
      customerFeeInr: "0.00",
      providerFeePercent: breakdown.feePercent,
      providerFeeUsdc: breakdown.protocolFeeUsdc,
      providerNetRaw,
      providerNetUsdc: providerNetRaw / USDC_BASE_UNIT,
      providerNetInr: formatInrFromUsdc(providerNetRaw / USDC_BASE_UNIT),
      status: escrow.status.toUpperCase(),
      timestamp,
    };
  }, [escrow]);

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

  if (!open) return null;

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
        await navigator.share({ title: `StrataSurge Receipt #${escrow.escrowId}`, text });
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
      className="ss-printable-receipt w-full max-w-2xl rounded-xl border border-[#3BA7F2]/25 bg-white text-[#0B3D91] shadow-xl"
      aria-label="Settlement receipt"
    >
      <div className="border-b border-[#3BA7F2]/20 px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#3BA7F2]">
              StrataSurge / Settlement Ledger
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight">Settlement Receipt & Tax Invoice</h2>
            <p className="mt-1 text-xs text-[#476C9B]">Escrow #{escrow.escrowId}</p>
          </div>
          <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 px-3 py-2 text-right">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Status</div>
            <div className="mt-0.5 font-mono text-xs font-bold text-[#0B3D91]">{receipt.status}</div>
          </div>
        </div>
      </div>

      <div className="max-h-[64vh] overflow-y-auto px-6 py-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/55 p-3.5">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Client / Payer</div>
            <div className="mt-1 break-all font-mono text-[11px] text-[#0B3D91]">{receipt.client}</div>
          </div>
          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/55 p-3.5">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Provider / Merchant</div>
            <div className="mt-1 break-all font-mono text-[11px] text-[#0B3D91]">{receipt.provider}</div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#3BA7F2]/20 bg-white p-4">
          <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Deliverable</div>
          <div className="mt-1 text-sm font-semibold text-[#0B3D91]">{receipt.title}</div>
          <p className="mt-1 text-xs leading-relaxed text-[#1E4E8C]">{receipt.description}</p>
          {(receipt.ipfsCid || receipt.deliverableHash) && (
            <div className="mt-3 space-y-2 border-t border-[#3BA7F2]/15 pt-3">
              {receipt.ipfsCid && (
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">IPFS CID</div>
                  <div className="mt-1 break-all font-mono text-[10px] text-[#0B3D91]">{receipt.ipfsCid}</div>
                </div>
              )}
              {receipt.deliverableHash && (
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Cryptographic SHA-256 proof</div>
                  <div className="mt-1 break-all font-mono text-[10px] text-[#0B3D91]">{receipt.deliverableHash}</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-[#3BA7F2]/20">
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#3BA7F2]/15 bg-[#E8F6FF]/55 px-4 py-2 text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">
            <span>Settlement line item</span>
            <span>Amount</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#3BA7F2]/15 px-4 py-3 text-xs">
            <span className="text-[#1E4E8C]">Locked principal</span>
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">{formatUsdc(receipt.amountRaw)} USDC</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#3BA7F2]/15 px-4 py-3 text-xs">
            <span className="text-[#1E4E8C]">INR equivalent</span>
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">₹{receipt.amountInr}</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#3BA7F2]/15 px-4 py-3 text-xs">
            <span className="text-[#1E4E8C]">Customer fee</span>
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">₹{receipt.customerFeeInr} / 0.00%</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#3BA7F2]/15 px-4 py-3 text-xs">
            <span className="text-[#1E4E8C]">Provider settlement fee ({receipt.providerFeePercent}%)</span>
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">-{receipt.providerFeeUsdc.toFixed(2)} USDC</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 bg-[#7FE7D6]/20 px-4 py-3 text-xs">
            <span className="font-semibold text-[#0B3D91]">Net provider payout</span>
            <span className="text-right font-mono font-bold tabular-nums text-[#0B3D91]">
              {receipt.providerNetUsdc.toFixed(2)} USDC
              <span className="block text-[10px] font-medium">≈ ₹{receipt.providerNetInr}</span>
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-3.5">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Vault PDA</div>
            <div className="mt-1 break-all font-mono text-[10px] text-[#0B3D91]">{receipt.vaultPda || "Unavailable from current escrow state"}</div>
          </div>
          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-3.5">
            <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Escrow PDA</div>
            <div className="mt-1 break-all font-mono text-[10px] text-[#0B3D91]">{receipt.escrowPda}</div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#3BA7F2]/20 bg-white p-3.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-[#476C9B]">Transaction proof</div>
          {receipt.txSignature ? (
            <div className="mt-1 break-all font-mono text-[10px] text-[#0B3D91]">{receipt.txSignature}</div>
          ) : (
            <div className="mt-1 font-mono text-[10px] text-[#0B3D91]">Demo Mode — no transaction signature stored</div>
          )}
          {receipt.demoMode && receipt.txSignature && (
            <div className="mt-1 text-[10px] font-semibold text-[#476C9B]">Demo Mode indicator: stored transaction reference is local/demo state.</div>
          )}
          <div className="mt-3 border-t border-[#3BA7F2]/15 pt-3 text-xs text-[#1E4E8C]">
            Recorded: <span className="font-mono text-[#0B3D91]">{formatTimestamp(receipt.timestamp)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-[10px] text-[#476C9B]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#3BA7F2]" />
          Generated entirely client-side from the current StrataSurge escrow state. No additional transaction or backend call is made.
        </div>
      </div>
    </section>
  );

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#0B3D91]/25 px-3 py-4 backdrop-blur-sm sm:px-6 sm:py-8 ${
        animated ? "ss-receipt-overlay" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={animated ? "Settlement confirmation receipt" : "Settlement invoice"}
    >
      {animated && (
        <div className="ss-receipt-printer" aria-hidden="true">
          <div className="ss-receipt-printer-top">STRATASURGE THERMAL LEDGER</div>
          <div className="ss-receipt-slot" />
        </div>
      )}

      <div className={`relative w-full max-w-2xl ${animated ? "ss-receipt-paper-wrap" : "pt-4 sm:pt-8"}`}>
        <div className="mb-3 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2 rounded-full border border-[#3BA7F2]/25 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0B3D91] shadow-sm">
            <FileText className="h-3.5 w-3.5 text-[#3BA7F2]" />
            {animated ? "Confirmed settlement receipt" : "Invoice / Bill"}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3BA7F2]/25 bg-white/90 text-[#0B3D91] shadow-sm transition hover:border-[#3BA7F2]"
            aria-label="Close receipt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {receiptBody}

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 print:hidden">
          <button type="button" onClick={shareReceipt} className="ss-receipt-action">
            <Share2 className="h-3.5 w-3.5" /> {shared ? "Shared" : "Share / Copy"}
          </button>
          <button type="button" onClick={copyAudit} className="ss-receipt-action">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Clipboard className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy Audit"}
          </button>
          <button type="button" onClick={downloadAudit} className="ss-receipt-action">
            <Download className="h-3.5 w-3.5" /> Download JSON
          </button>
          <button type="button" onClick={() => window.print()} className="ss-receipt-action ss-receipt-action-primary">
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>

        {animated && (
          <div className="mt-2 text-center text-[10px] font-mono text-[#476C9B] print:hidden">
            Confirmation received · {shortHash(receipt.txSignature || "Demo Mode")}
          </div>
        )}
      </div>
    </div>
  );
}
