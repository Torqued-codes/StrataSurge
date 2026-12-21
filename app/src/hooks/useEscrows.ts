"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { BN } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  CreateEscrowInput,
  EscrowState,
  EscrowStatus,
  ResolveDisputeInput,
  SubmitDeliverableInput,
} from "@/types/escrow";
import {
  USDC_BASE_UNIT,
  USDC_MINT,
  PROTOCOL_FEE_BPS,
  PROGRAM_ID,
  DEMO_CLIENT_PUBKEY,
  DEMO_PROVIDER_PUBKEY,
} from "@/lib/constants";
import {
  encryptDeliverable,
  padEncryptedKey64,
  bytesToHex,
} from "@/lib/crypto";
import {
  getEscrowStatePda,
  getProtocolConfigPda,
  getVaultPda,
  safePublicKey,
} from "@/lib/pda";
import { useStratasurgeProgram } from "./useStratasurgeProgram";

const STORAGE_KEY = "stratasurge_escrows_v1";
const TRACKED_PDA_STORAGE_KEY = "stratasurge_tracked_escrow_pdas_v1";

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

function readTrackedPdas(): Set<string> {
  try {
    const raw = localStorage.getItem(TRACKED_PDA_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : []
    );
  } catch {
    return new Set();
  }
}

function trackPda(publicKey: string) {
  try {
    const tracked = readTrackedPdas();
    tracked.add(publicKey);
    localStorage.setItem(TRACKED_PDA_STORAGE_KEY, JSON.stringify(Array.from(tracked)));
  } catch {
    // Tracking is only a client-side continuity aid; chain state remains authoritative.
  }
}

type AnchorEscrowAccount = Record<string, unknown> & {
  escrowId?: BN | number | string;
  escrow_id?: BN | number | string;
  client?: PublicKey | string;
  provider?: PublicKey | string;
  arbitrator?: PublicKey | string;
  buyer?: PublicKey | string;
  seller?: PublicKey | string;
  amount?: BN | number | string;
  deadline?: BN | number | string;
  status?: unknown;
  deliverableHash?: Uint8Array | number[];
  deliverable_hash?: Uint8Array | number[];
  encryptedKey?: Uint8Array | number[];
  encrypted_key?: Uint8Array | number[];
  keyLen?: number;
  key_len?: number;
  bump?: number;
  vaultBump?: number;
  vault_bump?: number;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnchorMethodsClient = Record<string, (...args: unknown[]) => any>;

function asPublicKey(value: unknown): PublicKey | null {
  if (value instanceof PublicKey) return value;
  if (typeof value !== "string") return null;
  return safePublicKey(value);
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  if (value && typeof value === "object" && "toString" in value) {
    const parsed = Number((value as { toString: () => string }).toString());
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function asBytes(value: unknown, length: number): number[] {
  if (value instanceof Uint8Array) return Array.from(value).slice(0, length);
  if (Array.isArray(value)) return value.map(Number).slice(0, length);
  return new Array(length).fill(0);
}

function anchorStatus(value: unknown): EscrowStatus {
  const key =
    typeof value === "string"
      ? value
      : value && typeof value === "object"
        ? Object.keys(value as Record<string, unknown>)[0]
        : undefined;
  switch ((key ?? "").toLowerCase()) {
    case "submitted":
      return "Submitted";
    case "completed":
      return "Completed";
    case "cancelled":
    case "canceled":
      return "Cancelled";
    case "disputed":
      return "Disputed";
    case "resolved":
      return "Resolved";
    default:
      return "Funded";
  }
}

function readMetadata(): EscrowState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EscrowState[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMetadata(items: EscrowState[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // LocalStorage is only a metadata/cache layer; chain state remains authoritative.
  }
}

function extractAnchorErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const errObj = error as {
      logs?: string[];
      error?: { errorMessage?: string; errorCode?: { code?: string; number?: number } };
      message?: string;
    };

    if (errObj.error?.errorMessage) {
      const code = errObj.error.errorCode?.code ? ` (${errObj.error.errorCode.code})` : "";
      return `${errObj.error.errorMessage}${code}`;
    }

    if (Array.isArray(errObj.logs)) {
      const anchorLine = errObj.logs.find(
        (l) => l.includes("Error Message:") || l.includes("AnchorError") || l.includes("failed:")
      );
      if (anchorLine) return anchorLine;
    }

    if (errObj.message) return errObj.message;
  }
  return String(error);
}

export function useEscrows() {
  const { program, connection, wallet, isConnected } = useStratasurgeProgram();
  const [escrows, setEscrows] = useState<EscrowState[]>([]);
  const [loading, setLoading] = useState(true);

  const programRef = useRef(program);
  programRef.current = program;
  const inFlightRef = useRef(false);
  const lastFetchedWalletRef = useRef<string | null>(null);

  const activeWallet = wallet?.publicKey?.toBase58() ?? "";

  const persist = useCallback((next: EscrowState[]) => {
    setEscrows(next);
    writeMetadata(next);
  }, []);

  const requireWallet = useCallback(() => {
    if (!program || !wallet?.publicKey || !isConnected) {
      throw new Error("Connect your Phantom wallet on Devnet first.");
    }
    return wallet.publicKey;
  }, [isConnected, program, wallet]);

  const ensureProtocolConfig = useCallback(async () => {
    const client = requireWallet();
    if (!program) throw new Error("Connect your Phantom wallet on Devnet first.");

    const [configPda] = getProtocolConfigPda(PROGRAM_ID);
    const accountNamespace = program.account as unknown as {
      protocolConfig?: {
        fetchNullable: (pda: PublicKey) => Promise<Record<string, unknown> | null>;
      };
    };
    const config = await accountNamespace.protocolConfig?.fetchNullable(configPda);

    if (!config) {
      const methods = program.methods as unknown as AnchorMethodsClient;
      try {
        await methods
          .initializeConfig(PROTOCOL_FEE_BPS)
          .accountsPartial({
            admin: client,
            arbitrator: client,
            treasury: client,
            usdcMint: USDC_MINT,
            config: configPda,
            systemProgram: SystemProgram.programId,
          })
          .rpc({ commitment: "confirmed" });
      } catch (error) {
        throw new Error(
          `ProtocolConfig is not initialized on Devnet and automatic initialization failed. ` +
            `Connect the intended admin wallet and retry. ${extractAnchorErrorMessage(error)}`
        );
      }

      const initialized = await accountNamespace.protocolConfig?.fetchNullable(configPda);
      if (!initialized) {
        throw new Error("ProtocolConfig initialization was submitted but could not be fetched from Devnet yet.");
      }
      return { pda: configPda, config: initialized };
    }

    const configuredMint = asPublicKey(config.usdcMint ?? config.usdc_mint);
    if (!configuredMint || !configuredMint.equals(USDC_MINT)) {
      throw new Error(
        `Devnet ProtocolConfig uses USDC mint ${configuredMint?.toBase58() ?? "unknown"}, ` +
          `but StrataSurge requires ${USDC_MINT.toBase58()}.`
      );
    }

    return { pda: configPda, config };
  }, [program, requireWallet]);

  const refreshFromChain = useCallback(async () => {
    const baseline = createSeedEscrows();
    const trackedPdas = readTrackedPdas();
    const currentProgram = programRef.current;

    if (!currentProgram || (!activeWallet && trackedPdas.size === 0)) {
      const local = readMetadata();
      const byPda = new Map<string, EscrowState>();
      baseline.forEach((item) => byPda.set(item.publicKey, item));
      local.forEach((item) => {
        if (trackedPdas.has(item.publicKey)) byPda.set(item.publicKey, item);
      });
      const merged = Array.from(byPda.values());
      setEscrows(merged);
      writeMetadata(merged);
      setLoading(false);
      return merged;
    }

    if (inFlightRef.current) {
      return escrows;
    }
    inFlightRef.current = true;
    setLoading(true);

    try {
      const local = readMetadata();
      const metadataByPublicKey = new Map(local.map((item) => [item.publicKey, item]));
      const accountNamespace = currentProgram.account as unknown as {
        escrowState?: {
          all: (
            filters?: Array<{ memcmp: { offset: number; bytes: string } }>
          ) => Promise<Array<{ publicKey: PublicKey; account: AnchorEscrowAccount }>>;
          fetchMultiple: (
            pubkeys: PublicKey[]
          ) => Promise<Array<AnchorEscrowAccount | null>>;
        };
      };
      const escrowAccountNs = accountNamespace.escrowState;

      const rowMap = new Map<string, { publicKey: PublicKey; account: AnchorEscrowAccount }>();

      if (escrowAccountNs) {
        if (activeWallet) {
          const [clientRows, providerRows] = await Promise.all([
            escrowAccountNs
              .all([{ memcmp: { offset: 8, bytes: activeWallet } }])
              .catch(() => []),
            escrowAccountNs
              .all([{ memcmp: { offset: 40, bytes: activeWallet } }])
              .catch(() => []),
          ]);

          for (const row of [...clientRows, ...providerRows]) {
            rowMap.set(row.publicKey.toBase58(), row);
          }
        }

        const missingTrackedKeys = Array.from(trackedPdas)
          .filter((pda) => !rowMap.has(pda))
          .map((pda) => safePublicKey(pda))
          .filter((pk): pk is PublicKey => pk !== null);

        if (missingTrackedKeys.length > 0 && typeof escrowAccountNs.fetchMultiple === "function") {
          const fetchedAccounts = await escrowAccountNs
            .fetchMultiple(missingTrackedKeys)
            .catch(() => []);
          fetchedAccounts.forEach((account, idx) => {
            if (account) {
              const pk = missingTrackedKeys[idx];
              rowMap.set(pk.toBase58(), { publicKey: pk, account });
            }
          });
        }
      }

      const now = Math.floor(Date.now() / 1000);
      const mapped = Array.from(rowMap.values()).map(({ publicKey, account }) => {
        const publicKeyString = publicKey.toBase58();
        const existing = metadataByPublicKey.get(publicKeyString);
        const client =
          asPublicKey(account.client ?? account.buyer)?.toBase58() ?? existing?.client ?? "";
        const provider =
          asPublicKey(account.provider ?? account.seller)?.toBase58() ?? existing?.provider ?? "";
        const escrowId = asNumber(
          account.escrowId ?? account.escrow_id,
          Number(existing?.escrowId ?? 0)
        );
        const deadline = asNumber(account.deadline, existing?.deadline ?? now);
        const status = anchorStatus(account.status);

        return {
          publicKey: publicKeyString,
          escrowId: String(escrowId),
          client,
          provider,
          mint: USDC_MINT.toBase58(),
          amount: asNumber(account.amount, existing?.amount ?? 0),
          deadline,
          status,
          deliverableHash: asBytes(account.deliverableHash ?? account.deliverable_hash, 32),
          encryptedKey: asBytes(account.encryptedKey ?? account.encrypted_key, 64),
          keyLen: asNumber(account.keyLen ?? account.key_len, existing?.keyLen ?? 0),
          bump: asNumber(account.bump, existing?.bump ?? 0),
          vaultBump: asNumber(account.vaultBump ?? account.vault_bump, existing?.vaultBump ?? 0),
          title: existing?.title ?? `Escrow #${escrowId}`,
          description: existing?.description ?? "On-chain StrataSurge escrow.",
          ipfsCid: existing?.ipfsCid,
          encryptedPayload: existing?.encryptedPayload,
          disputeReason: existing?.disputeReason,
          resolvedProviderAmount: existing?.resolvedProviderAmount,
          resolvedClientRefund: existing?.resolvedClientRefund,
          createdAt: existing?.createdAt ?? now,
          settledAt: existing?.settledAt,
          txSignature: existing?.txSignature,
        } satisfies EscrowState;
      });

      const byPda = new Map<string, EscrowState>();
      baseline.forEach((item) => byPda.set(item.publicKey, item));
      mapped.forEach((item) => byPda.set(item.publicKey, item));
      const merged = Array.from(byPda.values());

      setEscrows(merged);
      writeMetadata(merged);
      return merged;
    } catch {
      const local = readMetadata();
      const byPda = new Map<string, EscrowState>();
      baseline.forEach((item) => byPda.set(item.publicKey, item));
      local.forEach((item) => byPda.set(item.publicKey, item));
      const fallback = Array.from(byPda.values());
      setEscrows(fallback);
      return fallback;
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, [activeWallet]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const fetchKey = `${activeWallet}:${Boolean(program)}`;
    if (lastFetchedWalletRef.current === fetchKey) return;
    lastFetchedWalletRef.current = fetchKey;
    void refreshFromChain();
  }, [activeWallet, program, refreshFromChain]);

  const saveTransactionMetadata = useCallback((updated: EscrowState) => {
    const current = readMetadata().filter((item) => item.publicKey !== updated.publicKey);
    writeMetadata([updated, ...current]);
  }, []);

  const createEscrow = useCallback(
    async (input: CreateEscrowInput): Promise<EscrowState> => {
      const client = requireWallet();
      if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");

      const providerPk = safePublicKey(input.provider);
      if (!providerPk) throw new Error("Invalid provider Solana public key.");
      if (providerPk.equals(client)) {
        throw new Error(
          "Provider (Payee) wallet must be different from your connected Client (Payer) wallet"
        );
      }

      const { pda: configPda } = await ensureProtocolConfig();
      const methods = program.methods as unknown as AnchorMethodsClient;
      const escrowIdNum = Math.floor(Date.now() % 900000000);
      const [escrowPda, bump] = getEscrowStatePda(client, escrowIdNum);
      const [vaultPda, vaultBump] = getVaultPda(escrowPda);
      const clientUsdc = getAssociatedTokenAddressSync(USDC_MINT, client);
      const amountRaw = Math.round(input.amountUsdc * USDC_BASE_UNIT);
      const preInstructions = [];

      if (!(await connection.getAccountInfo(clientUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(client, clientUsdc, client, USDC_MINT)
        );
      }

      let txSignature: string;
      try {
        const tx = await methods
          .createEscrow(
            new BN(escrowIdNum),
            new BN(amountRaw),
            new BN(Math.floor(input.deadlineTimestamp))
          )
          .accountsPartial({
            client,
            provider: providerPk,
            config: configPda,
            escrowState: escrowPda,
            escrowVault: vaultPda,
            clientUsdc,
            usdcMint: USDC_MINT,
            tokenProgram: TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
            rent: SYSVAR_RENT_PUBKEY,
          })
          .preInstructions(preInstructions)
          .transaction();

        tx.feePayer = client;
        const { blockhash } = await connection.getLatestBlockhash("confirmed");
        tx.recentBlockhash = blockhash;

        const sim = await connection.simulateTransaction(tx);
        if (sim.value.err) {
          console.error("Devnet createEscrow simulation logs:", sim.value.logs);
          const logDetail =
            sim.value.logs?.find(
              (l) => l.includes("Error Message:") || l.includes("AnchorError") || l.includes("failed:")
            ) ?? JSON.stringify(sim.value.err);
          throw new Error(logDetail);
        }

        if (!program.provider.sendAndConfirm) {
          throw new Error("Wallet provider does not support sendAndConfirm.");
        }

        txSignature = await program.provider.sendAndConfirm(tx, [], {
          commitment: "confirmed",
          skipPreflight: true,
        });
      } catch (error) {
        throw new Error(
          `Create escrow transaction failed on Devnet: ${extractAnchorErrorMessage(error)}`
        );
      }

      const metadata: EscrowState = {
        publicKey: escrowPda.toBase58(),
        escrowId: String(escrowIdNum),
        client: client.toBase58(),
        provider: providerPk.toBase58(),
        mint: USDC_MINT.toBase58(),
        amount: amountRaw,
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
        txSignature,
      };
      trackPda(metadata.publicKey);
      saveTransactionMetadata(metadata);

      try {
        const fresh = await refreshFromChain();
        return fresh.find((item) => item.publicKey === metadata.publicKey) ?? metadata;
      } catch {
        persist([metadata, ...escrows.filter((item) => item.publicKey !== metadata.publicKey)]);
        return metadata;
      }
    },
    [
      connection,
      ensureProtocolConfig,
      escrows,
      persist,
      program,
      refreshFromChain,
      requireWallet,
      saveTransactionMetadata,
    ]
  );

  const submitDeliverable = useCallback(
    async (input: SubmitDeliverableInput): Promise<EscrowState> => {
      const client = requireWallet();
      if (!program) throw new Error("Connect your Phantom wallet on Devnet first.");
      const target = escrows.find((item) => item.publicKey === input.escrowPublicKey);
      if (!target) throw new Error("Escrow not found.");
      if (client.toBase58() !== target.provider) {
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
        // IPFS is auxiliary metadata; the escrow state transition below remains on-chain.
      }

      const { pda: configPda } = await ensureProtocolConfig();
      const methods = program.methods as unknown as AnchorMethodsClient;
      let txSignature: string;
      try {
        txSignature = await methods
          .submitDeliverable(encrypted.deliverableHash, padded, keyLen)
          .accountsPartial({
            provider: client,
            config: configPda,
            escrowState: new PublicKey(target.publicKey),
          })
          .rpc({ commitment: "confirmed", skipPreflight: true });
      } catch (error) {
        throw new Error(
          `Submit deliverable transaction failed on Devnet: ${extractAnchorErrorMessage(error)}`
        );
      }

      const metadata = {
        ...target,
        status: "Submitted" as const,
        deliverableHash: Array.from(encrypted.deliverableHash),
        encryptedKey: padded,
        keyLen,
        ipfsCid,
        encryptedPayload: encrypted.encryptedPayload,
        txSignature,
      };
      saveTransactionMetadata(metadata);
      try {
        const fresh = await refreshFromChain();
        return fresh.find((item) => item.publicKey === target.publicKey) ?? metadata;
      } catch {
        persist(escrows.map((item) => (item.publicKey === target.publicKey ? metadata : item)));
        return metadata;
      }
    },
    [
      ensureProtocolConfig,
      escrows,
      persist,
      program,
      refreshFromChain,
      requireWallet,
      saveTransactionMetadata,
    ]
  );

  const approveAndUnlock = useCallback(
    async (escrowPublicKey: string): Promise<EscrowState> => {
      const client = requireWallet();
      if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
      const target = escrows.find((item) => item.publicKey === escrowPublicKey);
      if (!target) throw new Error("Escrow not found.");
      if (client.toBase58() !== target.client) {
        throw new Error("The connected wallet must match the Client wallet for this escrow.");
      }

      const { pda: configPda, config } = await ensureProtocolConfig();
      const methods = program.methods as unknown as AnchorMethodsClient;
      const escrowPk = new PublicKey(target.publicKey);
      const vaultPda = getVaultPda(escrowPk)[0];
      const providerPk = new PublicKey(target.provider);
      const treasuryPk = asPublicKey(config.treasury);
      if (!treasuryPk) throw new Error("Devnet ProtocolConfig treasury is invalid.");

      const providerUsdc = getAssociatedTokenAddressSync(USDC_MINT, providerPk);
      const treasuryUsdc = getAssociatedTokenAddressSync(USDC_MINT, treasuryPk);
      const preInstructions = [];
      if (!(await connection.getAccountInfo(providerUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(client, providerUsdc, providerPk, USDC_MINT)
        );
      }
      if (!(await connection.getAccountInfo(treasuryUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(client, treasuryUsdc, treasuryPk, USDC_MINT)
        );
      }

      let txSignature: string;
      try {
        txSignature = await methods
          .approveAndUnlock()
          .accountsPartial({
            client,
            config: configPda,
            escrowState: escrowPk,
            escrowVault: vaultPda,
            providerUsdc,
            treasuryUsdc,
            usdcMint: USDC_MINT,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .preInstructions(preInstructions)
          .rpc({ commitment: "confirmed", skipPreflight: true });
      } catch (error) {
        throw new Error(
          `Unlock transaction failed on Devnet: ${extractAnchorErrorMessage(error)}`
        );
      }

      const metadata = {
        ...target,
        status: "Completed" as const,
        settledAt: Math.floor(Date.now() / 1000),
        txSignature,
      };
      saveTransactionMetadata(metadata);
      try {
        const fresh = await refreshFromChain();
        return fresh.find((item) => item.publicKey === target.publicKey) ?? metadata;
      } catch {
        persist(escrows.map((item) => (item.publicKey === target.publicKey ? metadata : item)));
        return metadata;
      }
    },
    [
      connection,
      ensureProtocolConfig,
      escrows,
      persist,
      program,
      refreshFromChain,
      requireWallet,
      saveTransactionMetadata,
    ]
  );

  const cancelExpiredEscrow = useCallback(
    async (escrowPublicKey: string): Promise<EscrowState> => {
      const client = requireWallet();
      if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
      const target = escrows.find((item) => item.publicKey === escrowPublicKey);
      if (!target) throw new Error("Escrow not found.");
      if (client.toBase58() !== target.client) {
        throw new Error("The connected wallet must match the Client wallet for this escrow.");
      }
      if (Math.floor(Date.now() / 1000) <= target.deadline) {
        throw new Error("Cancellation is available only to the Client after the escrow deadline.");
      }

      const { pda: configPda } = await ensureProtocolConfig();
      const methods = program.methods as unknown as AnchorMethodsClient;
      const escrowPk = new PublicKey(target.publicKey);
      const vaultPda = getVaultPda(escrowPk)[0];
      const clientUsdc = getAssociatedTokenAddressSync(USDC_MINT, client);
      const preInstructions = [];
      if (!(await connection.getAccountInfo(clientUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(client, clientUsdc, client, USDC_MINT)
        );
      }

      let txSignature: string;
      try {
        txSignature = await methods
          .cancelExpiredEscrow()
          .accountsPartial({
            client,
            config: configPda,
            escrowState: escrowPk,
            escrowVault: vaultPda,
            clientUsdc,
            usdcMint: USDC_MINT,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .preInstructions(preInstructions)
          .rpc({ commitment: "confirmed", skipPreflight: true });
      } catch (error) {
        throw new Error(
          `Cancel transaction failed on Devnet: ${extractAnchorErrorMessage(error)}`
        );
      }

      const metadata = {
        ...target,
        status: "Cancelled" as const,
        settledAt: Math.floor(Date.now() / 1000),
        txSignature,
      };
      saveTransactionMetadata(metadata);
      try {
        const fresh = await refreshFromChain();
        return fresh.find((item) => item.publicKey === target.publicKey) ?? metadata;
      } catch {
        persist(escrows.map((item) => (item.publicKey === target.publicKey ? metadata : item)));
        return metadata;
      }
    },
    [
      connection,
      ensureProtocolConfig,
      escrows,
      persist,
      program,
      refreshFromChain,
      requireWallet,
      saveTransactionMetadata,
    ]
  );

  const raiseDispute = useCallback(
    async (escrowPublicKey: string, reason: string): Promise<EscrowState> => {
      const caller = requireWallet();
      if (!program) throw new Error("Connect your Phantom wallet on Devnet first.");
      const target = escrows.find((item) => item.publicKey === escrowPublicKey);
      if (!target) throw new Error("Escrow not found.");
      if (caller.toBase58() !== target.client && caller.toBase58() !== target.provider) {
        throw new Error("The connected wallet must match the Client or Provider wallet for this escrow.");
      }
      if (target.status !== "Submitted") {
        throw new Error("A dispute can only be raised after deliverable submission.");
      }

      const methods = program.methods as unknown as AnchorMethodsClient;
      let txSignature: string;
      try {
        txSignature = await methods
          .raiseDispute()
          .accountsPartial({
            caller,
            escrowState: new PublicKey(target.publicKey),
          })
          .rpc({ commitment: "confirmed", skipPreflight: true });
      } catch (error) {
        throw new Error(
          `Dispute transaction failed on Devnet: ${extractAnchorErrorMessage(error)}`
        );
      }

      const metadata = {
        ...target,
        status: "Disputed" as const,
        disputeReason: reason.trim() || "Dispute raised by counterparty.",
        txSignature,
      };
      saveTransactionMetadata(metadata);
      try {
        const fresh = await refreshFromChain();
        return fresh.find((item) => item.publicKey === target.publicKey) ?? metadata;
      } catch {
        persist(escrows.map((item) => (item.publicKey === target.publicKey ? metadata : item)));
        return metadata;
      }
    },
    [escrows, persist, program, refreshFromChain, requireWallet, saveTransactionMetadata]
  );

  const requestModifications = useCallback(
    async (escrowPublicKey: string): Promise<EscrowState> => {
      const client = requireWallet();
      const item = escrows.find((escrow) => escrow.publicKey === escrowPublicKey);
      if (!item) throw new Error("Escrow not found.");
      if (client.toBase58() !== item.client) {
        throw new Error("The connected wallet must match the Client wallet for this escrow.");
      }
      if (item.status !== "Submitted") {
        throw new Error("Modifications can only be requested while the deliverable is Submitted.");
      }
      return item;
    },
    [escrows, requireWallet]
  );

  const resolveDispute = useCallback(
    async (input: ResolveDisputeInput): Promise<EscrowState> => {
      const arbitrator = requireWallet();
      if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
      const target = escrows.find((item) => item.publicKey === input.escrowPublicKey);
      if (!target) throw new Error("Escrow not found.");

      const { pda: configPda, config } = await ensureProtocolConfig();
      const methods = program.methods as unknown as AnchorMethodsClient;
      const configuredArbitrator = asPublicKey(config.arbitrator);
      if (!configuredArbitrator || !configuredArbitrator.equals(arbitrator)) {
        throw new Error("The connected wallet is not the configured Devnet arbitrator for this escrow.");
      }

      const escrowPk = new PublicKey(target.publicKey);
      const vaultPda = getVaultPda(escrowPk)[0];
      const providerPk = new PublicKey(target.provider);
      const clientPk = new PublicKey(target.client);
      const treasuryPk = asPublicKey(config.treasury);
      if (!treasuryPk) throw new Error("Devnet ProtocolConfig treasury is invalid.");

      const rawProviderAward = Math.min(
        target.amount,
        Math.max(0, Math.round(input.providerAwardUsdc * USDC_BASE_UNIT))
      );
      const clientRefund = target.amount - rawProviderAward;
      const providerUsdc = getAssociatedTokenAddressSync(USDC_MINT, providerPk);
      const clientUsdc = getAssociatedTokenAddressSync(USDC_MINT, clientPk);
      const treasuryUsdc = getAssociatedTokenAddressSync(USDC_MINT, treasuryPk);
      const preInstructions = [];

      if (!(await connection.getAccountInfo(providerUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(arbitrator, providerUsdc, providerPk, USDC_MINT)
        );
      }
      if (!(await connection.getAccountInfo(clientUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(arbitrator, clientUsdc, clientPk, USDC_MINT)
        );
      }
      if (!(await connection.getAccountInfo(treasuryUsdc))) {
        preInstructions.push(
          createAssociatedTokenAccountInstruction(arbitrator, treasuryUsdc, treasuryPk, USDC_MINT)
        );
      }

      let txSignature: string;
      try {
        txSignature = await methods
          .resolveDispute(new BN(rawProviderAward), new BN(clientRefund), input.releaseKey)
          .accountsPartial({
            arbitrator,
            client: clientPk,
            config: configPda,
            escrowState: escrowPk,
            escrowVault: vaultPda,
            providerUsdc,
            clientUsdc,
            treasuryUsdc,
            usdcMint: USDC_MINT,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .preInstructions(preInstructions)
          .rpc({ commitment: "confirmed", skipPreflight: true });
      } catch (error) {
        throw new Error(
          `Resolve dispute transaction failed on Devnet: ${extractAnchorErrorMessage(error)}`
        );
      }

      const fee = Math.floor((rawProviderAward * PROTOCOL_FEE_BPS) / 10_000);
      const metadata = {
        ...target,
        status: "Resolved" as const,
        resolvedProviderAmount: rawProviderAward - fee,
        resolvedClientRefund: clientRefund,
        settledAt: Math.floor(Date.now() / 1000),
        txSignature,
      };
      saveTransactionMetadata(metadata);
      try {
        const fresh = await refreshFromChain();
        return fresh.find((item) => item.publicKey === target.publicKey) ?? metadata;
      } catch {
        persist(escrows.map((item) => (item.publicKey === target.publicKey ? metadata : item)));
        return metadata;
      }
    },
    [
      connection,
      ensureProtocolConfig,
      escrows,
      persist,
      program,
      refreshFromChain,
      requireWallet,
      saveTransactionMetadata,
    ]
  );

  const resetDemoData = useCallback(async () => {
    if (!program) {
      persist([]);
      return;
    }
    await refreshFromChain();
  }, [persist, program, refreshFromChain]);

  const getEscrowById = useCallback(
    (idOrPubkey: string): EscrowState | undefined =>
      escrows.find((e) => e.publicKey === idOrPubkey || e.escrowId === idOrPubkey),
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
    refreshEscrows: refreshFromChain,
  };
}



