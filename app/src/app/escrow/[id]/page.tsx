"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  Unlock,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import type { EscrowState } from "@/types/escrow";
import {
  calculateFeeBreakdown,
  formatInrFromRaw,
  formatUsdc,
  shortenAddress,
  USDC_BASE_UNIT,
} from "@/lib/constants";
import { bytesToHex, decryptDeliverable } from "@/lib/crypto";
import { getVaultPda, safePublicKey } from "@/lib/pda";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/escrow/StatusBadge";
import { SubmitDeliverableModal } from "@/components/escrow/SubmitDeliverableModal";
import { SettlementReceipt } from "@/components/escrow/SettlementReceipt";
import { VaultDial } from "@/components/escrow/VaultDial";
import { DisputeModal } from "@/components/escrow/DisputeModal";
import { useFxRate } from "@/context/FxRateContext";

const STEPPER = ["Funded", "Submitted", "Review / Dispute", "Settled"] as const;

export default function EscrowDetailPage() {
  const params = useParams<{ id: string }>();
  const escrowIdParam = decodeURIComponent(params.id);

  const {
    getEscrowById,
    submitDeliverable,
    approveAndUnlock,
    cancelExpiredEscrow,
    raiseDispute,
    activeWallet,
    isWalletConnected,
  } = useEscrows();
  const { usdcInrRate } = useFxRate();

  const escrow = getEscrowById(escrowIdParam);

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [decryptedText, setDecryptedText] = useState<string | null>(null);
  const [decrypting, setDecrypting] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [receiptEscrow, setReceiptEscrow] = useState<EscrowState | null>(null);

  const vaultAddress = useMemo(() => {
    if (!escrow) return "";
    const pk = safePublicKey(escrow.publicKey);
    if (!pk) return "";
    return getVaultPda(pk)[0].toBase58();
  }, [escrow]);

  if (!escrow) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#0B3D91]">Escrow Not Found</h1>
        <p className="text-sm text-[#1E4E8C]">
          No vault matched identifier{" "}
          <span className="font-mono text-[#3BA7F2]">{escrowIdParam}</span>.
        </p>
        <Link href="/dashboard">
          <Button variant="secondary">Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const activeStepIndex =
    escrow.status === "Funded"
      ? 0
      : escrow.status === "Submitted"
      ? 1
      : escrow.status === "Disputed"
      ? 2
      : 3;

  const isSettled =
    escrow.status === "Completed" || escrow.status === "Resolved";
  const hashHex = bytesToHex(escrow.deliverableHash);
  const keyHex = bytesToHex(escrow.encryptedKey.slice(0, escrow.keyLen || 32));
  const breakdown = calculateFeeBreakdown(escrow.amount / USDC_BASE_UNIT);

  const handleDecrypt = async () => {
    setDecrypting(true);
    try {
      if (escrow.encryptedPayload && escrow.keyLen > 0) {
        const plain = await decryptDeliverable(
          escrow.encryptedPayload,
          escrow.encryptedKey.slice(0, escrow.keyLen)
        );
        setDecryptedText(plain);
      } else {
        setDecryptedText(
          `https://ipfs.io/ipfs/${escrow.ipfsCid ?? "bafybei..."}\n\n[Demo Decrypted Artifact Verified via On-Chain Key ${keyHex.slice(0, 16)}...]`
        );
      }
    } finally {
      setDecrypting(false);
    }
  };

  const isSeededDemoEscrow = ["1001", "1002", "1003", "1004"].includes(escrow.escrowId);

  const handleCopyKey = async () => {
    await navigator.clipboard.writeText(keyHex);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E4E8C] hover:text-[#0B3D91]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <span className="font-mono text-xs text-[#476C9B]">
          Escrow #{escrow.escrowId}
        </span>
      </div>

      {/* Title & Status */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <StatusBadge status={escrow.status} />
            <span className="font-mono text-xs text-[#476C9B]">
              Deadline:{" "}
              {new Date(escrow.deadline * 1000).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B3D91]">
            {escrow.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[#1E4E8C]">
            {escrow.description}
          </p>
        </div>

        <Card elevated className="px-5 py-3.5 shrink-0 text-right">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#476C9B]">
            Vaulted Principal
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            {formatUsdc(escrow.amount)}{" "}
            <span className="text-xs text-[#476C9B]">USDC</span>
          </div>
          <div className="font-mono text-xs font-semibold text-[#3BA7F2] tabular-nums">
            ≈ ₹{formatInrFromRaw(escrow.amount, usdcInrRate)} INR
          </div>
        </Card>
      </div>

      {/* 4-Step Visual State Stepper */}
      <Card elevated className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPPER.map((step, idx) => {
            const done = idx < activeStepIndex || isSettled;
            const current = idx === activeStepIndex && !isSettled;
            return (
              <div
                key={step}
                className={`rounded-lg border px-3.5 py-3 ${
                  done
                    ? "border-[#7FE7D6] bg-[#7FE7D6]/25"
                    : current
                    ? "border-[#3BA7F2] bg-[#E8F6FF]"
                    : "border-[#3BA7F2]/20 bg-white"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider">
                  <span
                    className={
                      done
                        ? "text-[#0B3D91]"
                        : current
                        ? "text-[#3BA7F2]"
                        : "text-[#476C9B]"
                    }
                  >
                    Step 0{idx + 1}
                  </span>
                  {done && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0B3D91]" />
                  )}
                </div>
                <div className="mt-1 text-xs font-semibold text-[#0B3D91]">
                  {step}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: On-Chain Metadata Inspector + Unlocked Key Vault */}
        <div className="lg:col-span-7 space-y-6">
          <Card elevated className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#0B3D91] border-b border-[#3BA7F2]/20 pb-3">
              On-Chain Account & Cryptographic Inspector
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#476C9B]">Escrow State PDA</span>
                <span className="font-mono font-medium text-[#3BA7F2] truncate">
                  {escrow.publicKey}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#476C9B]">Token Vault PDA</span>
                <span className="font-mono text-[#0B3D91] truncate">
                  {vaultAddress}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#476C9B]">Client (Payer)</span>
                <span className="font-mono text-[#0B3D91]">
                  {shortenAddress(escrow.client, 8)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#476C9B]">Provider (Payee)</span>
                <span className="font-mono text-[#0B3D91]">
                  {shortenAddress(escrow.provider, 8)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#476C9B]">Deliverable SHA-256</span>
                <span className="font-mono text-[#1E4E8C] truncate max-w-xs">
                  {escrow.keyLen > 0 ? `0x${hashHex}` : "Not committed yet"}
                </span>
              </div>

            </div>
          </Card>

          {/* Unlocked Decryption Key Vault */}
          <Card
            elevated
            className={`p-6 space-y-4 ${
              isSettled ? "border-[#7FE7D6]" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isSettled ? (
                  <Unlock className="h-4 w-4 text-[#0B3D91]" />
                ) : (
                  <Lock className="h-4 w-4 text-[#476C9B]" />
                )}
                <h2 className="text-sm font-semibold text-[#0B3D91]">
                  Decryption Key Vault
                </h2>
              </div>
              <span className="rounded bg-[#E8F6FF] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#0B3D91]">
                {isSettled ? "ATOMICALLY UNLOCKED" : "GATE LOCKED"}
              </span>
            </div>

            <VaultDial
              mode={escrow.status === "Submitted" ? "authorize" : "unseal"}
              disabledReason={
                escrow.status === "Funded"
                  ? "Awaiting Provider Deliverable — Vault dial activates once an encrypted deliverable is submitted."
                  : escrow.status === "Disputed"
                  ? "Vault is frozen while this escrow is disputed. Settlement or release must be resolved before the vault can be opened."
                  : undefined
              }
              onAuthorize={async () => {
                const currentStatus = escrow.status;

                if (currentStatus === "Submitted") {
                  if (!isSeededDemoEscrow && isWalletConnected && activeWallet !== escrow.client) {
                    throw new Error("The connected wallet does not match the Client (Payer) wallet for this escrow.");
                  }

                  const updated = await approveAndUnlock(escrow.publicKey);
                  if (updated.status !== "Completed") {
                    throw new Error("Settlement authorization did not reach the confirmed Completed state.");
                  }

                  if (typeof window !== "undefined") {
                    const openReceipt = () => setReceiptEscrow(updated);
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                      openReceipt();
                    } else {
                      window.setTimeout(openReceipt, 520);
                    }
                  }
                  return;
                }

                if (currentStatus === "Completed") {
                  const demoMode = !isWalletConnected;
                  const liveAuthorizedWallet =
                    activeWallet === escrow.client || activeWallet === escrow.provider;

                  if (!demoMode && !isSeededDemoEscrow && !liveAuthorizedWallet) {
                    throw new Error("The connected wallet must match the Client (Payer) or Provider (Merchant) wallet for this completed escrow.");
                  }
                  return;
                }

                throw new Error("The vault is not currently eligible for secure unseal. Protected key material remains sealed.");
              }}
              protectedContent={
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <KeyRound className="h-4 w-4 shrink-0 text-[#0B3D91]" />
                      <span className="font-mono text-xs font-semibold text-[#0B3D91] truncate">
                        {keyHex}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyKey}
                      className="inline-flex items-center gap-1 rounded border border-[#3BA7F2]/35 bg-white px-2 py-1 text-[11px] font-semibold text-[#0B3D91] hover:border-[#3BA7F2] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedKey ? "Copied" : "Copy"}
                    </button>
                  </div>

                  {escrow.ipfsCid && (
                    <a
                      href={`https://ipfs.io/ipfs/${escrow.ipfsCid}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/70 px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#0B3D91] transition hover:border-[#3BA7F2] hover:bg-white"
                    >
                      <span className="block text-[9px] uppercase tracking-wider text-[#476C9B]">Unlocked IPFS Deliverable</span>
                      <span className="mt-1 block break-all">ipfs://{escrow.ipfsCid}</span>
                    </a>
                  )}

                  {!decryptedText ? (
                    <Button
                      variant="secondary"
                      size="md"
                      loading={decrypting}
                      onClick={handleDecrypt}
                    >
                      Decrypt Deliverable Payload
                    </Button>
                  ) : (
                    <div className="rounded-lg border border-[#3BA7F2]/30 bg-[#E8F6FF] p-3.5 font-mono text-xs text-[#0B3D91] whitespace-pre-wrap break-all">
                      {decryptedText}
                    </div>
                  )}
                </div>
              }
            />
          </Card>

        </div>

        {/* Right: Role-Aware Action Panels */}
        <div className="lg:col-span-5 space-y-6">
          <Card elevated className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#0B3D91] border-b border-[#3BA7F2]/20 pb-3">
              Settlement & Action Controls
            </h2>

            <div className="rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#1E4E8C]">Provider Net Payout (98%)</span>
                <span className="font-mono font-semibold text-[#0B3D91] tabular-nums">
                  {breakdown.providerReceivesUsdc.toFixed(2)} USDC
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1E4E8C]">Protocol Fee (2.00%)</span>
                <span className="font-mono text-[#476C9B] tabular-nums">
                  {breakdown.protocolFeeUsdc.toFixed(2)} USDC
                </span>
              </div>
            </div>

            {escrow.status === "Funded" && (
              <div className="space-y-3">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => setSubmitModalOpen(true)}
                >
                  <UploadCloud className="h-4 w-4" />
                  Provider: Encrypt & Submit Deliverable
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  className="w-full"
                  onClick={() => cancelExpiredEscrow(escrow.publicKey)}
                >
                  <XCircle className="h-4 w-4" />
                  Client: Cancel & Refund (If Expired)
                </Button>
              </div>
            )}

            {escrow.status === "Submitted" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 p-3.5 text-xs text-[#1E4E8C]">
                  <div className="font-semibold text-[#0B3D91]">Client authorization required</div>
                  <p className="mt-1 leading-relaxed">
                    Use the tactile vault dial in the Decryption Key Vault. The existing settlement authorization remains the only action that can move this escrow to Completed.
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="md"
                  className="w-full"
                  onClick={() => setDisputeModalOpen(true)}
                >
                  <AlertTriangle className="h-4 w-4" />
                  Raise Dispute & Freeze Vault
                </Button>
              </div>
            )}

            {escrow.status === "Disputed" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#F59E0B]/45 bg-[#F59E0B]/15 p-3.5 text-xs text-[#92400E]">
                  <div className="font-semibold">Vault Frozen in Dispute</div>
                  <p className="mt-1 text-[#0B3D91]">{escrow.disputeReason}</p>
                </div>
                <Link href="/arbitrator" className="block">
                  <Button variant="secondary" size="md" className="w-full">
                    Open Arbitrator Console
                  </Button>
                </Link>
              </div>
            )}

            {(escrow.status === "Completed" ||
              escrow.status === "Resolved" ||
              escrow.status === "Cancelled") && (
              <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 p-3.5 text-xs font-semibold text-[#0B3D91]">
                Finality reached. State is immutable on-chain.
              </div>
            )}
          </Card>
        </div>
      </div>

      <SubmitDeliverableModal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onSubmit={async (payload) => {
          await submitDeliverable({
            escrowPublicKey: escrow.publicKey,
            ...payload,
          });
        }}
      />

      <DisputeModal
        open={disputeModalOpen}
        onClose={() => setDisputeModalOpen(false)}
        onRaiseDispute={async (reason) => {
          await raiseDispute(escrow.publicKey, reason);
        }}
      />

      {receiptEscrow && (
        <SettlementReceipt
          escrow={receiptEscrow}
          open
          animated
          onClose={() => setReceiptEscrow(null)}
        />
      )}
    </div>
  );
}
