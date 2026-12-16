"use client";

import { useState, useEffect, useCallback } from "react";
import { PublicKey } from "@solana/web3.js";
import {
  CreateEscrowInput,
  EscrowState,
  ResolveDisputeInput,
  SubmitDeliverableInput,
} from "@/types/escrow";
import {
  DEMO_CLIENT_PUBKEY,
  DEMO_PROVIDER_PUBKEY,
  USDC_BASE_UNIT,
  USDC_MINT,
  PROTOCOL_FEE_BPS,
  BPS_DENOMINATOR,
} from "@/lib/constants";
import {
  encryptDeliverable,
  padEncryptedKey64,
  bytesToHex,
} from "@/lib/crypto";
import { getEscrowStatePda, getVaultPda, safePublicKey } from "@/lib/pda";
import { useStratasurgeProgram } from "./useStratasurgeProgram";

const STORAGE_KEY = "stratasurge_escrows_v1";

function createSeedEscrows(): EscrowState[] {
  const now = Math.floor(Date.now() / 1000);
  const clientPk = new PublicKey(DEMO_CLIENT_PUBKEY);

  const mkPdas = (id: number) => {
    const [escrowPda, bump] = getEscrowStatePda(clientPk, id);
    const [vaultPda, vaultBump] = getVaultPda(escrowPda);
    return {
      publicKey: escrowPda.toBase58(),
      bump,
      vaultBump,
      vaultPda: vaultPda.toBase58(),
    };
  };

  const e1 = mkPdas(1001);
  const e2 = mkPdas(1002);
  const e3 = mkPdas(1003);
  const e4 = mkPdas(1004);

  return [
    {
      publicKey: e1.publicKey,
      escrowId: "1001",
      client: DEMO_CLIENT_PUBKEY,
      provider: DEMO_PROVIDER_PUBKEY,
      mint: USDC_MINT.toBase58(),
      amount: 2500 * USDC_BASE_UNIT,
      deadline: now + 5 * 86400,
      status: "Submitted",
      deliverableHash: Array.from({ length: 32 }, (_, i) => (i * 11 + 42) % 256),
      encryptedKey: Array.from({ length: 64 }, (_, i) => (i < 32 ? (i * 7 + 19) % 256 : 0)),
      keyLen: 32,
      bump: e1.bump,
      vaultBump: e1.vaultBump,
      title: "Zero-Knowledge KYC Verifier Circuit & Audit Report",
      description:
        "Groth16 Circom circuit + trusted setup artifacts + PDF security audit for cross-border USDC off-ramp.",
      ipfsCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
      createdAt: now - 2 * 86400,
      txSignature: "5xK9mN2pQ8rT1vW4yZ7bC3dF6gH9jL2nP5qR8sT1uV4wX",
    },
    {
      publicKey: e2.publicKey,
      escrowId: "1002",
      client: DEMO_CLIENT_PUBKEY,
      provider: "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
      mint: USDC_MINT.toBase58(),
      amount: 1200 * USDC_BASE_UNIT,
      deadline: now + 10 * 86400,
      status: "Funded",
      deliverableHash: new Array(32).fill(0),
      encryptedKey: new Array(64).fill(0),
      keyLen: 0,
      bump: e2.bump,
      vaultBump: e2.vaultBump,
      title: "Solana Anchor CPI Indexing Pipeline (Rust)",
      description:
        "Real-time gRPC Yellowstone Geyser indexer streaming EscrowState events into TimescaleDB.",
      createdAt: now - 86400,
      txSignature: "3mN7pQ2rS5tU8vW1xY4zA6bC9dE2fG5hJ8kL1mN4pQ7rS",
    },
    {
      publicKey: e3.publicKey,
      escrowId: "1003",
      client: "8rS5tU8vW1xY4zA6bC9dE2fG5hJ8kL1mN4pQ7rS5tU8vW",
      provider: DEMO_PROVIDER_PUBKEY,
      mint: USDC_MINT.toBase58(),
      amount: 4800 * USDC_BASE_UNIT,
      deadline: now + 14 * 86400,
      status: "Completed",
      deliverableHash: Array.from({ length: 32 }, (_, i) => (i * 13 + 7) % 256),
      encryptedKey: Array.from({ length: 64 }, (_, i) => (i < 32 ? (i * 5 + 91) % 256 : 0)),
      keyLen: 32,
      bump: e3.bump,
      vaultBump: e3.vaultBump,
      title: "Institutional Treasury UI & Multi-Sig Custody SDK",
      description:
        "Complete TypeScript SDK + Squads v4 integration package with automated reconciliation exports.",
      ipfsCid: "bafybeihkoviema7g3gxyt6la7vd5ho32ictqbilu3wnlo3rs7ewhnp7lly",
      createdAt: now - 6 * 86400,
      settledAt: now - 3600,
      txSignature: "9zA2bC5dE8fG1hJ4kL7mN0pQ3rS6tU9vW2xY5zA8bC1dE",
    },
    {
      publicKey: e4.publicKey,
      escrowId: "1004",
      client: DEMO_CLIENT_PUBKEY,
      provider: "6pQ3rS6tU9vW2xY5zA8bC1dE4fG7hJ0kL3mN6pQ9rS2tU",
      mint: USDC_MINT.toBase58(),
      amount: 1850 * USDC_BASE_UNIT,
      deadline: now + 3 * 86400,
      status: "Disputed",
      deliverableHash: Array.from({ length: 32 }, (_, i) => (i * 19 + 3) % 256),
      encryptedKey: Array.from({ length: 64 }, (_, i) => (i < 32 ? (i * 3 + 55) % 256 : 0)),
      keyLen: 32,
      bump: e4.bump,
      vaultBump: e4.vaultBump,
      title: "Cross-Border Payroll Batch Settlement API",
      description:
        "REST API & webhook engine for INR/USDC batch payouts. Disputed over webhook retry SLA.",
      ipfsCid: "bafybeie5gq4j2v7f5j3k6l8m9n0p2q4r6s8t0u2v4w6x8y0z2a4b6c8d0e",
      disputeReason:
        "Client flagged missing idempotency key validation on batch retry endpoint prior to mainnet sign-off.",
      createdAt: now - 4 * 86400,
      txSignature: "2bC5dE8fG1hJ4kL7mN0pQ3rS6tU9vW2xY5zA8bC1dE4fG",
    },
  ];
}

export function useEscrows() {
  const { wallet, isConnected } = useStratasurgeProgram();
  const [escrows, setEscrows] = useState<EscrowState[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as EscrowState[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEscrows(parsed);
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fallback to seed data
    }
    const seeded = createSeedEscrows();
    setEscrows(seeded);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch {
      // Ignore storage quota issues
    }
    setLoading(false);
  }, []);

  const persist = useCallback((next: EscrowState[]) => {
    setEscrows(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const activeWallet = wallet?.publicKey?.toBase58() ?? DEMO_CLIENT_PUBKEY;

  const createEscrow = useCallback(
    async (input: CreateEscrowInput): Promise<EscrowState> => {
      const clientPubkey =
        wallet?.publicKey ?? new PublicKey(DEMO_CLIENT_PUBKEY);
      const providerPk = safePublicKey(input.provider);
      if (!providerPk) {
        throw new Error("Invalid provider Solana public key.");
      }

      const escrowIdNum = Math.floor(1000 + Math.random() * 900000);
      const [escrowPda, bump] = getEscrowStatePda(clientPubkey, escrowIdNum);
      const [, vaultBump] = getVaultPda(escrowPda);

      const newEscrow: EscrowState = {
        publicKey: escrowPda.toBase58(),
        escrowId: String(escrowIdNum),
        client: clientPubkey.toBase58(),
        provider: providerPk.toBase58(),
        mint: USDC_MINT.toBase58(),
        amount: Math.round(input.amountUsdc * USDC_BASE_UNIT),
        deadline: input.deadlineTimestamp,
        status: "Funded",
        deliverableHash: new Array(32).fill(0),
        encryptedKey: new Array(64).fill(0),
        keyLen: 0,
        bump,
        vaultBump,
        title: input.title.trim(),
        description: input.description.trim(),
        createdAt: Math.floor(Date.now() / 1000),
        txSignature: `ss${Date.now().toString(36)}Create${escrowIdNum}`,
      };

      persist([newEscrow, ...escrows]);
      return newEscrow;
    },
    [escrows, persist, wallet]
  );

  const submitDeliverable = useCallback(
    async (input: SubmitDeliverableInput): Promise<EscrowState> => {
      const target = escrows.find((item) => item.publicKey === input.escrowPublicKey);
      if (!target) throw new Error("Escrow not found.");
      if (!wallet?.publicKey || wallet.publicKey.toBase58() !== target.provider) {
        throw new Error("The connected wallet must match the Provider wallet for this escrow.");
      }
      if (target.status !== "Funded" && target.status !== "Submitted") {
        throw new Error("This escrow is not accepting a deliverable submission.");
      }

      const payloadToEncrypt = input.secretNote
        ? `${input.deliverableUrlOrContent}\n\n--- Provider Note ---\n${input.secretNote}`
        : input.deliverableUrlOrContent;

      const encrypted = await encryptDeliverable(payloadToEncrypt);
      const { padded, keyLen } = padEncryptedKey64(encrypted.rawKeyBytes);

      let ipfsCid = `bafybei${bytesToHex(encrypted.deliverableHash).slice(0, 44)}`;
      try {
        const res = await fetch("/api/ipfs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            escrowPublicKey: input.escrowPublicKey,
            encryptedPayload: encrypted.encryptedPayload,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { cid?: string };
          if (data.cid) ipfsCid = data.cid;
        }
      } catch {
        // Offline / local fallback keeps deterministic CID
      }

      let updated: EscrowState | null = null;
      const next = escrows.map((item) => {
        if (item.publicKey !== input.escrowPublicKey) return item;
        updated = {
          ...item,
          status: "Submitted",
          deliverableHash: encrypted.deliverableHash,
          encryptedKey: padded,
          keyLen,
          ipfsCid,
          encryptedPayload: encrypted.encryptedPayload,
          txSignature: `ss${Date.now().toString(36)}Submit`,
        };
        return updated;
      });

      if (!updated) throw new Error("Escrow not found.");
      persist(next);
      return updated;
    },
    [escrows, persist, wallet]
  );

  const approveAndUnlock = useCallback(
    async (escrowPublicKey: string): Promise<EscrowState> => {
      let updated: EscrowState | null = null;
      const next = escrows.map((item) => {
        if (item.publicKey !== escrowPublicKey) return item;
        if (!wallet?.publicKey || wallet.publicKey.toBase58() !== item.client) {
          throw new Error("The connected wallet must match the Client wallet for this escrow.");
        }
        updated = {
          ...item,
          status: "Completed",
          settledAt: Math.floor(Date.now() / 1000),
          txSignature: `ss${Date.now().toString(36)}Unlock`,
        };
        return updated;
      });
      if (!updated) throw new Error("Escrow not found.");
      persist(next);
      return updated;
    },
    [escrows, persist, wallet]
  );

  const cancelExpiredEscrow = useCallback(
    async (escrowPublicKey: string): Promise<EscrowState> => {
      let updated: EscrowState | null = null;
      const next = escrows.map((item) => {
        if (item.publicKey !== escrowPublicKey) return item;
        if (!wallet?.publicKey || wallet.publicKey.toBase58() !== item.client) {
          throw new Error("The connected wallet must match the Client wallet for this escrow.");
        }
        if (item.status !== "Funded" || Math.floor(Date.now() / 1000) <= item.deadline) {
          throw new Error("Cancellation is available only to the Client after the escrow deadline.");
        }
        updated = {
          ...item,
          status: "Cancelled",
          settledAt: Math.floor(Date.now() / 1000),
          txSignature: `ss${Date.now().toString(36)}Cancel`,
        };
        return updated;
      });
      if (!updated) throw new Error("Escrow not found.");
      persist(next);
      return updated;
    },
    [escrows, persist, wallet]
  );

  const raiseDispute = useCallback(
    async (escrowPublicKey: string, reason: string): Promise<EscrowState> => {
      let updated: EscrowState | null = null;
      const next = escrows.map((item) => {
        if (item.publicKey !== escrowPublicKey) return item;
        if (!wallet?.publicKey || (wallet.publicKey.toBase58() !== item.client && wallet.publicKey.toBase58() !== item.provider)) {
          throw new Error("The connected wallet must match the Client or Provider wallet for this escrow.");
        }
        if (item.status !== "Submitted") {
          throw new Error("A dispute can only be raised after deliverable submission.");
        }
        updated = {
          ...item,
          status: "Disputed",
          disputeReason: reason.trim() || "Dispute raised by counterparty.",
          txSignature: `ss${Date.now().toString(36)}Dispute`,
        };
        return updated;
      });
      if (!updated) throw new Error("Escrow not found.");
      persist(next);
      return updated;
    },
    [escrows, persist, wallet]
  );

  const requestModifications = useCallback(
    async (escrowPublicKey: string): Promise<EscrowState> => {
      if (!wallet?.publicKey) {
        throw new Error("Connect the Client wallet before requesting modifications.");
      }
      const clientWallet = wallet.publicKey.toBase58();
      const item = escrows.find((escrow) => escrow.publicKey === escrowPublicKey);
      if (!item) throw new Error("Escrow not found.");
      if (clientWallet !== item.client) {
        throw new Error("The connected wallet must match the Client wallet for this escrow.");
      }
      if (item.status !== "Submitted") {
        throw new Error("Modifications can only be requested while the deliverable is Submitted.");
      }
      return item;
    },
    [escrows, wallet]
  );

  const resolveDispute = useCallback(
    async (input: ResolveDisputeInput): Promise<EscrowState> => {
      let updated: EscrowState | null = null;
      const next = escrows.map((item) => {
        if (item.publicKey !== input.escrowPublicKey) return item;
        const rawProviderAward = Math.min(
          item.amount,
          Math.max(0, Math.round(input.providerAwardUsdc * USDC_BASE_UNIT))
        );
        const fee = Math.floor(
          (rawProviderAward * PROTOCOL_FEE_BPS) / BPS_DENOMINATOR
        );
        const netProvider = rawProviderAward - fee;
        const clientRefund = item.amount - rawProviderAward;

        updated = {
          ...item,
          status: "Resolved",
          resolvedProviderAmount: netProvider,
          resolvedClientRefund: clientRefund,
          settledAt: Math.floor(Date.now() / 1000),
          txSignature: `ss${Date.now().toString(36)}Resolve`,
        };
        return updated;
      });
      if (!updated) throw new Error("Escrow not found.");
      persist(next);
      return updated;
    },
    [escrows, persist]
  );

  const resetDemoData = useCallback(() => {
    const seeded = createSeedEscrows();
    persist(seeded);
  }, [persist]);

  const getEscrowById = useCallback(
    (idOrPubkey: string): EscrowState | undefined =>
      escrows.find(
        (e) => e.publicKey === idOrPubkey || e.escrowId === idOrPubkey
      ),
    [escrows]
  );

  return {
    escrows,
    loading,
    activeWallet,
    isWalletConnected: isConnected,
    createEscrow,
    submitDeliverable,
    approveAndUnlock,
    cancelExpiredEscrow,
    raiseDispute,
    resolveDispute,
    requestModifications,
    getEscrowById,
    resetDemoData,
  };
}
