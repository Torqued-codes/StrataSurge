"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  KeyRound,
  UploadCloud,
  XCircle,
  ExternalLink,
  ClipboardEdit,
  FileCheck2,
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
import { RequestModificationsModal } from "@/components/escrow/RequestModificationsModal";
import { useStratasurgeProgram } from "@/hooks/useStratasurgeProgram";
import { useProtocolConfig } from "@/hooks/useProtocolConfig";
import {
  getDeliverableMetadata,
  getLatestDeliverableMetadata,
  requestDeliverableModifications,
  saveDeliverableSubmissionMetadata,
} from "@/lib/deliverableMetadata";
import { useFxRate } from "@/context/FxRateContext";

const STEPPER = [
  { label: "Funded", icon: "/fun.png" },
  { label: "Submitted", icon: "/seb.png" },
  { label: "Review / Dispute", icon: "/rev.png" },
  { label: "Settled", icon: "/set.png" },
] as const;

type DisplayCurrency = "USDC" | "SOL" | "ETH";

export default function EscrowDetailPage() {
  const params = useParams<{ id: string }>();
  const escrowIdParam = decodeURIComponent(params.id);

  const {
    getEscrowById,
    submitDeliverable,
    requestModifications,
    approveAndUnlock,
    cancelExpiredEscrow,
    raiseDispute,
  } = useEscrows();
  const { usdcInrRate } = useFxRate();
  const { wallet } = useStratasurgeProgram();
  const { config } = useProtocolConfig();
  const connectedWallet = wallet?.publicKey?.toBase58() ?? null;

  const escrow = getEscrowById(escrowIdParam);

  const [currency, setCurrency] = useState<DisplayCurrency>("USDC");
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [metadataVersion, setMetadataVersion] = useState(0);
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

  const hashHex = escrow ? bytesToHex(escrow.deliverableHash) : "";
  const [currentMetadata, setCurrentMetadata] = useState<
    ReturnType<typeof getDeliverableMetadata> | null
  >(null);
  const [latestMetadata, setLatestMetadata] = useState<
    ReturnType<typeof getLatestDeliverableMetadata> | null
  >(null);

  useEffect(() => {
    if (!escrow) {
      setCurrentMetadata(null);
      setLatestMetadata(null);
      return;
    }
    setCurrentMetadata(getDeliverableMetadata(escrow.escrowId, hashHex));
    setLatestMetadata(getLatestDeliverableMetadata(escrow.escrowId));
  }, [escrow?.escrowId, hashHex, metadataVersion]);

  if (!escrow) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#0B3D91]">Escrow Not Found</h1>
        <p className="text-sm text-[#1E4E8C] break-all">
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
  const keyHex = bytesToHex(escrow.encryptedKey.slice(0, escrow.keyLen || 32));
  const breakdown = calculateFeeBreakdown(escrow.amount / USDC_BASE_UNIT);
  const isRawClient = Boolean(
    connectedWallet && connectedWallet === escrow.client
  );
  const isProviderView = Boolean(
    connectedWallet && connectedWallet === escrow.provider
  );
  const isClientView = isRawClient && !isProviderView;
  const isObserverView = !isClientView && !isProviderView;
  const isArbitratorView = Boolean(
    connectedWallet && connectedWallet === config.arbitrator
  );
  const isRevisionRequested = Boolean(
    escrow.status === "Submitted" &&
      latestMetadata?.revisionRequests.length &&
      latestMetadata.timeline.at(-1)?.type === "revision_requested"
  );
  const isPastDeadline = Math.floor(Date.now() / 1000) > escrow.deadline;

  const formatInSelectedCurrency = (rawAmount: number) => {
    const usdcValue = Number(formatUsdc(rawAmount).replace(/,/g, ""));
    if (!Number.isFinite(usdcValue)) {
      return { value: formatUsdc(rawAmount), unit: "USDC" };
    }
    if (currency === "SOL") {
      return { value: (usdcValue / 180).toFixed(3), unit: "SOL" };
    }
    if (currency === "ETH") {
      return { value: (usdcValue / 3400).toFixed(4), unit: "ETH" };
    }
    return { value: formatUsdc(rawAmount), unit: "USDC" };
  };

  const principalDisplay = formatInSelectedCurrency(escrow.amount);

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
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 py-6 sm:py-10 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/dashboard"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#1E4E8C] hover:text-[#0B3D91]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <span className="truncate font-mono text-xs text-[#476C9B]">
          Escrow #{escrow.escrowId}
        </span>
      </div>

      {/* Title & Status */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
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
          <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-[#0B3D91] break-words">
            {escrow.title}
          </h1>
          <p className="mt-1 max-w-3xl text-xs sm:text-sm text-[#1E4E8C] break-words">
            {escrow.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 shrink-0 w-full sm:w-auto">
          <div
            className="inline-flex w-fit rounded-lg border border-white/[0.14] bg-[#121215] p-1"
            role="group"
            aria-label="Select display currency"
          >
            {(["USDC", "SOL", "ETH"] as const).map((unit) => {
              const active = currency === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setCurrency(unit)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C6F432] text-[#0B0B0C] font-bold"
                      : "text-[#D4D4D8] hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {unit}
                </button>
              );
            })}
          </div>

          <Card elevated className="w-full sm:w-auto px-4 sm:px-5 py-3 sm:py-3.5 shrink-0 text-left sm:text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#476C9B]">
              Vaulted Principal
            </div>
            <div className="mt-1 font-mono text-xl sm:text-2xl font-bold text-[#0B3D91] tabular-nums">
              {principalDisplay.value}{" "}
              <span className="text-xs text-[#476C9B]">
                {principalDisplay.unit}
              </span>
            </div>
            <div className="font-mono text-xs font-semibold text-[#3BA7F2] tabular-nums">
              ≈ ₹{formatInrFromRaw(escrow.amount, usdcInrRate)} INR
            </div>
          </Card>
        </div>
      </div>

      {/* 4-Step Visual State Stepper */}
      <Card elevated className="p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4">
          {STEPPER.map((step, idx) => {
            const done = idx < activeStepIndex || isSettled;
            const current = idx === activeStepIndex && !isSettled;
            return (
              <div
                key={step.label}
                className={`min-w-0 rounded-lg border px-3 py-2.5 sm:px-3.5 sm:py-3 ${
                  done
                    ? "border-[#7FE7D6] bg-[#7FE7D6]/25"
                    : current
                    ? "border-[#3BA7F2] bg-[#E8F6FF]"
                    : "border-[#3BA7F2]/20 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider">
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
                  <div className="flex items-center gap-1.5 shrink-0">
                    {done && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0B3D91]" />
                    )}
                    <img
                      src={step.icon}
                      alt={step.label}
                      className="h-5 w-5 object-contain"
                    />
                  </div>
                </div>
                <div className="mt-1.5 text-xs font-semibold text-[#0B3D91] truncate">
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Left: On-Chain Metadata Inspector + Unlocked Key Vault */}
        <div className="min-w-0 lg:col-span-7 space-y-5 sm:space-y-6">
          <Card elevated className="min-w-0 p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#3BA7F2]/20 pb-3">
              <img
                src="/insp.png"
                alt="On-Chain Account & Cryptographic Inspector"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <h2 className="text-sm font-semibold text-[#0B3D91]">
                On-Chain Account & Cryptographic Inspector
              </h2>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                <span className="shrink-0 text-[#476C9B]">Escrow State PDA</span>
                <span className="font-mono font-medium text-[#3BA7F2] break-all sm:truncate sm:max-w-[65%]">
                  {escrow.publicKey}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                <span className="shrink-0 text-[#476C9B]">Token Vault PDA</span>
                <span className="font-mono text-[#0B3D91] break-all sm:truncate sm:max-w-[65%]">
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
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                <span className="shrink-0 text-[#476C9B]">Deliverable SHA-256</span>
                <span className="font-mono text-[#1E4E8C] break-all sm:truncate sm:max-w-xs">
                  {escrow.keyLen > 0 ? `0x${hashHex}` : "Not committed yet"}
                </span>
              </div>
            </div>
          </Card>

          {!isProviderView && (
            <>
              {/* Unlocked Decryption Key Vault */}
              <Card
                elevated
                className={`min-w-0 p-4 sm:p-6 pb-6 sm:pb-8 space-y-4 overflow-visible ${
                  isSettled ? "border-[#7FE7D6]" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <img
                      src="/lock.png"
                      alt="Locked vault"
                      className="h-5 w-5 shrink-0 object-contain"
                    />
                    <h2 className="text-sm font-semibold text-[#0B3D91]">
                      Decryption Key Vault
                    </h2>
                  </div>
                  <span className="rounded bg-[#E8F6FF] px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase text-[#0B3D91]">
                    {isSettled ? "ATOMICALLY UNLOCKED" : "GATE LOCKED"}
                  </span>
                </div>

                {isClientView && (
                  <div className="space-y-4 overflow-visible">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C6F432]">
                      <img
                        src="/vault.png"
                        alt="Tactile Vault Gate"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                      <span>TACTILE VAULT GATE</span>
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
                          if (!isClientView) {
                            throw new Error(
                              "Only the connected Client wallet can authorize and unlock this vault."
                            );
                          }

                          const updated = await approveAndUnlock(
                            escrow.publicKey
                          );
                          if (updated.status !== "Completed") {
                            throw new Error(
                              "Settlement authorization did not reach the confirmed Completed state."
                            );
                          }

                          if (typeof window !== "undefined") {
                            const openReceipt = () => setReceiptEscrow(updated);
                            if (
                              window.matchMedia(
                                "(prefers-reduced-motion: reduce)"
                              ).matches
                            ) {
                              openReceipt();
                            } else {
                              window.setTimeout(openReceipt, 520);
                            }
                          }
                          return;
                        }

                        if (currentStatus === "Completed") {
                          if (
                            !isClientView &&
                            !isProviderView &&
                            !isArbitratorView
                          ) {
                            throw new Error(
                              "This completed vault is read-only for observer wallets."
                            );
                          }
                          return;
                        }

                        throw new Error(
                          "The vault is not currently eligible for secure unseal. Protected key material remains sealed."
                        );
                      }}
                      protectedContent={
                        <div className="space-y-4 w-full overflow-visible">
                          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C6F432]">
                            <img
                              src="/se.png"
                              alt="Secure authorization confirmed"
                              className="h-4 w-4 shrink-0 object-contain"
                            />
                            <span>SECURE AUTHORIZATION CONFIRMED</span>
                          </div>

                          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 px-3 py-2.5 w-full">
                            <div className="flex items-center gap-2 overflow-hidden min-w-0 flex-1">
                              <KeyRound className="h-4 w-4 shrink-0 text-[#0B3D91]" />
                              <span className="font-mono text-xs font-semibold text-[#0B3D91] truncate">
                                {keyHex}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={handleCopyKey}
                              className="inline-flex items-center gap-1 rounded border border-[#3BA7F2]/35 bg-white px-2 py-1 text-[11px] font-semibold text-[#0B3D91] hover:border-[#3BA7F2] cursor-pointer shrink-0"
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
                              className="block rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/70 px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#0B3D91] transition hover:border-[#3BA7F2] hover:bg-white w-full"
                            >
                              <span className="block text-[9px] uppercase tracking-wider text-[#476C9B]">
                                Unlocked IPFS Deliverable
                              </span>
                              <span className="mt-1 block break-all">
                                ipfs://{escrow.ipfsCid}
                              </span>
                            </a>
                          )}

                          <div className="rounded-xl border border-white/20 bg-[#121215] p-4 pb-5 mb-2 w-full overflow-visible">
                            {!decryptedText ? (
                              <Button
                                variant="secondary"
                                size="md"
                                loading={decrypting}
                                onClick={handleDecrypt}
                                className="w-full"
                              >
                                Decrypt Deliverable Payload
                              </Button>
                            ) : (
                              <div className="rounded-lg border border-[#3BA7F2]/30 bg-[#E8F6FF] p-4 font-mono text-xs text-[#0B3D91] whitespace-pre-wrap break-all w-full">
                                {decryptedText}
                              </div>
                            )}
                          </div>
                        </div>
                      }
                    />
                  </div>
                )}
                {!isClientView && (
                  <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/70 p-3.5 text-xs text-[#476C9B]">
                    Observer view: protected key material and client settlement
                    controls remain gated.
                  </div>
                )}
              </Card>
            </>
          )}
        </div>

        {/* Right: Role-Aware Action Panels */}
        <div className="min-w-0 lg:col-span-5 space-y-5 sm:space-y-6">
          {isClientView && escrow.status === "Submitted" && (
            <Card elevated className="min-w-0 p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#3BA7F2]/20 pb-3">
                <FileCheck2 className="h-4 w-4 shrink-0 text-[#3BA7F2]" />
                <h2 className="text-sm font-semibold text-[#0B3D91]">
                  Pre-Unlock Verification Preview
                </h2>
              </div>
              {currentMetadata ? (
                <div className="space-y-3">
                  <div className="rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/70 p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#476C9B]">
                      Staging / Preview
                    </div>
                    {currentMetadata.stagingUrl ? (
                      <a
                        href={currentMetadata.stagingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 break-all text-xs font-semibold text-[#0B3D91] hover:text-[#3BA7F2]"
                      >
                        Test Staging{" "}
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <p className="mt-2 text-xs text-[#476C9B]">
                        No staging URL was supplied by the Provider.
                      </p>
                    )}
                  </div>
                  <div className="rounded-lg border border-[#3BA7F2]/20 bg-white p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#476C9B]">
                      Release Notes / Test Checklist
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-[#1E4E8C]">
                      {currentMetadata.releaseNotes ||
                        "No release notes were supplied."}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#3BA7F2]/20 bg-white p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#476C9B]">
                      Deliverable Metadata
                    </div>
                    <div className="mt-2 space-y-1.5 text-xs text-[#1E4E8C]">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[#476C9B]">Escrow</span>
                        <span className="font-mono font-semibold">
                          #{currentMetadata.escrowId}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="shrink-0 text-[#476C9B]">SHA-256</span>
                        <span className="max-w-[70%] break-all text-right font-mono font-semibold">
                          0x{currentMetadata.deliverableHash}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3.5 text-xs text-[#92400E]">
                  No client-side staging metadata was recorded for this
                  submission. Verify the encrypted deliverable details before
                  unlocking.
                </div>
              )}
            </Card>
          )}

          {escrow.status === "Disputed" && (
            <Card elevated className="min-w-0 p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />
                <h2 className="text-sm font-semibold text-[#0B3D91]">
                  Vault Frozen in Dispute
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-[#1E4E8C] break-words">
                {escrow.disputeReason}
              </p>
              {isArbitratorView && (
                <Link href="/arbitrator" className="block pt-1">
                  <Button variant="secondary" size="md" className="w-full">
                    Open Arbitrator Console
                  </Button>
                </Link>
              )}
            </Card>
          )}

          <Card elevated className="min-w-0 p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#3BA7F2]/20 pb-3">
              <img
                src="/lo.png"
                alt="Settlement & Action Controls"
                className="h-5 w-5 shrink-0 object-contain"
              />
              <h2 className="text-sm font-semibold text-[#0B3D91]">
                Settlement & Action Controls
              </h2>
            </div>

            <div className="rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#1E4E8C]">Provider Net Payout (98%)</span>
                <span className="font-mono font-semibold text-[#0B3D91] tabular-nums">
                  {breakdown.providerReceivesUsdc.toFixed(2)} USDC
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#1E4E8C]">Protocol Fee (2.00%)</span>
                <span className="font-mono text-[#476C9B] tabular-nums">
                  {breakdown.protocolFeeUsdc.toFixed(2)} USDC
                </span>
              </div>
            </div>

            {isProviderView &&
              (escrow.status === "Funded" || isRevisionRequested) && (
                <div className="space-y-3">
                  <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 p-3.5 text-xs text-[#1E4E8C]">
                    <div className="font-semibold text-[#0B3D91]">
                      {isRevisionRequested
                        ? "Revision Requested — Resubmit for Client Review"
                        : "Provider Submission Window"}
                    </div>
                    <p className="mt-1 leading-relaxed">
                      AES-256-GCM encryption and IPFS staging remain unchanged.
                      Add a live preview URL and release/test checklist so the
                      Client can verify before unlocking.
                    </p>
                  </div>
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => setSubmitModalOpen(true)}
                  >
                    <UploadCloud className="h-4 w-4" />
                    Provider: Encrypt & Submit Deliverable
                  </Button>
                </div>
              )}

            {isClientView && escrow.status === "Funded" && isPastDeadline && (
              <Button
                variant="outline"
                size="md"
                className="w-full"
                onClick={() => void cancelExpiredEscrow(escrow.publicKey)}
              >
                <XCircle className="h-4 w-4" />
                Cancel & Reclaim Funds
              </Button>
            )}

            {isClientView && escrow.status === "Submitted" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 p-3.5 text-xs text-[#1E4E8C]">
                  <div className="font-semibold text-[#0B3D91]">
                    Client authorization required
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Verify the staging preview and release checklist above, then
                    use the existing 3-turn AES-256 key unseal dial to authorize
                    the 98% Provider payout / 2% protocol fee settlement.
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {!isPastDeadline && (
                    <Button
                      variant="outline"
                      size="md"
                      className="w-full"
                      onClick={() => setRevisionModalOpen(true)}
                    >
                      <ClipboardEdit className="h-4 w-4" />
                      Request Modifications
                    </Button>
                  )}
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
              </div>
            )}

            {isProviderView && escrow.status === "Submitted" && (
              <Button
                variant="danger"
                size="md"
                className="w-full"
                onClick={() => setDisputeModalOpen(true)}
              >
                <AlertTriangle className="h-4 w-4" />
                Raise Dispute & Freeze Vault
              </Button>
            )}

            {isObserverView && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/70 p-3.5 text-xs text-[#476C9B]">
                  Read-only observer mode. Client and Provider transaction
                  controls are hidden until the connected wallet matches an
                  on-chain escrow role.
                </div>
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => setReceiptEscrow(escrow)}
                >
                  View Settlement Receipt
                </Button>
              </div>
            )}

            {(escrow.status === "Completed" ||
              escrow.status === "Resolved" ||
              escrow.status === "Cancelled") && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 p-3.5 text-xs font-semibold text-[#0B3D91]">
                  Finality reached. State is immutable on-chain.
                </div>
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => setReceiptEscrow(escrow)}
                >
                  View Settlement Receipt
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>

      <SubmitDeliverableModal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onSubmit={async (payload) => {
          const updated = await submitDeliverable({
            escrowPublicKey: escrow.publicKey,
            deliverableUrlOrContent: payload.deliverableUrlOrContent,
            secretNote: payload.secretNote,
          });
          saveDeliverableSubmissionMetadata({
            escrowId: updated.escrowId,
            deliverableHash: bytesToHex(updated.deliverableHash),
            stagingUrl: payload.stagingUrl,
            releaseNotes: payload.releaseNotes,
          });
          setMetadataVersion((version) => version + 1);
        }}
      />

      <RequestModificationsModal
        open={revisionModalOpen}
        onClose={() => setRevisionModalOpen(false)}
        onSubmit={async (notes) => {
          if (
            !isClientView ||
            escrow.status !== "Submitted" ||
            isPastDeadline
          ) {
            throw new Error(
              "Only the Client can request modifications before the escrow deadline."
            );
          }
          await requestModifications(escrow.publicKey);
          requestDeliverableModifications({
            escrowId: escrow.escrowId,
            deliverableHash: hashHex,
            notes,
          });
          setMetadataVersion((version) => version + 1);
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
