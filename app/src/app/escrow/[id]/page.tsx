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
import { ApproveUnlockButton } from "@/components/escrow/ApproveUnlockButton";
import { DisputeModal } from "@/components/escrow/DisputeModal";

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
  } = useEscrows();

  const escrow = getEscrowById(escrowIdParam);

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [decryptedText, setDecryptedText] = useState<string | null>(null);
  const [decrypting, setDecrypting] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const vaultAddress = useMemo(() => {
    if (!escrow) return "";
    const pk = safePublicKey(escrow.publicKey);
    if (!pk) return "";
    return getVaultPda(pk)[0].toBase58();
  }, [escrow]);

  if (!escrow) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#F8FAFC]">Escrow Not Found</h1>
        <p className="text-sm text-[#94A3B8]">
          No vault matched identifier{" "}
          <span className="font-mono text-[#38BDF8]">{escrowIdParam}</span>.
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
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <span className="font-mono text-xs text-[#64748B]">
          Escrow #{escrow.escrowId}
        </span>
      </div>

      {/* Title & Status */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <StatusBadge status={escrow.status} />
            <span className="font-mono text-xs text-[#64748B]">
              Deadline:{" "}
              {new Date(escrow.deadline * 1000).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F8FAFC]">
            {escrow.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[#94A3B8]">
            {escrow.description}
          </p>
        </div>

        <Card className="px-5 py-3.5 shrink-0 text-right">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Vaulted Principal
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            {formatUsdc(escrow.amount)}{" "}
            <span className="text-xs text-[#94A3B8]">USDC</span>
          </div>
          <div className="font-mono text-xs text-[#10B981] tabular-nums">
            ≈ ₹{formatInrFromRaw(escrow.amount)} INR
          </div>
        </Card>
      </div>

      {/* 4-Step Visual State Stepper */}
      <Card className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPPER.map((step, idx) => {
            const done = idx < activeStepIndex || isSettled;
            const current = idx === activeStepIndex && !isSettled;
            return (
              <div
                key={step}
                className={`rounded-lg border px-3.5 py-3 ${
                  done
                    ? "border-[#10B981]/40 bg-[#10B981]/10"
                    : current
                    ? "border-[#38BDF8]/50 bg-[#38BDF8]/10"
                    : "border-[#1E2530] bg-[#090B0E]"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                  <span
                    className={
                      done
                        ? "text-[#10B981]"
                        : current
                        ? "text-[#38BDF8]"
                        : "text-[#64748B]"
                    }
                  >
                    Step 0{idx + 1}
                  </span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />}
                </div>
                <div className="mt-1 text-xs font-semibold text-[#F8FAFC]">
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
          <Card className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#F8FAFC] border-b border-[#1E2530] pb-3">
              On-Chain Account & Cryptographic Inspector
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Escrow State PDA</span>
                <span className="font-mono text-[#38BDF8] truncate">
                  {escrow.publicKey}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Token Vault PDA</span>
                <span className="font-mono text-[#94A3B8] truncate">
                  {vaultAddress}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Client (Payer)</span>
                <span className="font-mono text-[#F8FAFC]">
                  {shortenAddress(escrow.client, 8)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Provider (Payee)</span>
                <span className="font-mono text-[#F8FAFC]">
                  {shortenAddress(escrow.provider, 8)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#64748B]">Deliverable SHA-256</span>
                <span className="font-mono text-[#94A3B8] truncate max-w-xs">
                  {escrow.keyLen > 0 ? `0x${hashHex}` : "Not committed yet"}
                </span>
              </div>
              {escrow.ipfsCid && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">IPFS CID</span>
                  <span className="font-mono text-[#38BDF8] truncate max-w-xs">
                    {escrow.ipfsCid}
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* Unlocked Decryption Key Vault */}
          <Card
            className={`p-6 space-y-4 ${
              isSettled ? "border-[#10B981]/50" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isSettled ? (
                  <Unlock className="h-4 w-4 text-[#10B981]" />
                ) : (
                  <Lock className="h-4 w-4 text-[#64748B]" />
                )}
                <h2 className="text-sm font-semibold text-[#F8FAFC]">
                  Decryption Key Vault
                </h2>
              </div>
              <span className="font-mono text-[11px] uppercase text-[#64748B]">
                {isSettled ? "ATOMICALY UNLOCKED" : "GATE LOCKED"}
              </span>
            </div>

            {isSettled ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#10B981]/30 bg-[#090B0E] px-3.5 py-2.5">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <KeyRound className="h-4 w-4 shrink-0 text-[#10B981]" />
                    <span className="font-mono text-xs text-[#10B981] truncate">
                      {keyHex}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="inline-flex items-center gap-1 rounded border border-[#1E2530] bg-[#161B24] px-2 py-1 text-[11px] text-[#F8FAFC] hover:border-[#10B981]/50 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey ? "Copied" : "Copy"}
                  </button>
                </div>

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
                  <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3.5 font-mono text-xs text-[#F8FAFC] whitespace-pre-wrap break-all">
                    {decryptedText}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-[#94A3B8]">
                The AES-256-GCM decryption key remains sealed on-chain until{" "}
                <span className="font-mono text-[#F8FAFC]">
                  approve_and_unlock
                </span>{" "}
                settles the USDC payout to the Provider.
              </p>
            )}
          </Card>
        </div>

        {/* Right: Role-Aware Action Panels */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#F8FAFC] border-b border-[#1E2530] pb-3">
              Settlement & Action Controls
            </h2>

            <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Provider Net Payout (98%)</span>
                <span className="font-mono text-[#10B981] tabular-nums">
                  {breakdown.providerReceivesUsdc.toFixed(2)} USDC
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Protocol Fee (2.00%)</span>
                <span className="font-mono text-[#94A3B8] tabular-nums">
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
                <ApproveUnlockButton
                  amountRaw={escrow.amount}
                  onApprove={async () => {
                    await approveAndUnlock(escrow.publicKey);
                  }}
                />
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
                <div className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs text-[#F59E0B]">
                  <div className="font-semibold">Vault Frozen in Dispute</div>
                  <p className="mt-1 text-[#F8FAFC]/80">
                    {escrow.disputeReason}
                  </p>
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
              <div className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 p-3.5 text-xs text-[#10B981]">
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
    </div>
  );
}
