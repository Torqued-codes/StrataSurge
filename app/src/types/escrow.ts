export type EscrowStatus =
  | "Funded"
  | "Submitted"
  | "Completed"
  | "Cancelled"
  | "Disputed"
  | "Resolved";

export interface ProtocolConfig {
  authority: string;
  arbitrator: string;
  treasury: string;
  feeBps: number; // e.g., 200 = 2.0%
  isPaused: boolean;
  bump: number;
}

export interface EscrowState {
  publicKey: string;
  escrowId: string; // u64 serialized as string
  client: string;
  provider: string;
  mint: string;
  amount: number; // raw base units (6 decimals for USDC)
  deadline: number; // unix timestamp in seconds
  status: EscrowStatus;
  deliverableHash: number[]; // 32-byte SHA-256 digest
  encryptedKey: number[]; // max 64 bytes
  keyLen: number;
  bump: number;
  vaultBump: number;
  // Off-chain / UI metadata stored alongside or indexed via IPFS
  title: string;
  description: string;
  ipfsCid?: string;
  encryptedPayload?: string;
  disputeReason?: string;
  resolvedProviderAmount?: number;
  resolvedClientRefund?: number;
  createdAt: number;
  settledAt?: number;
  txSignature?: string;
}

export interface CreateEscrowInput {
  provider: string;
  title: string;
  description: string;
  amountUsdc: number;
  deadlineTimestamp: number;
}

export interface SubmitDeliverableInput {
  escrowPublicKey: string;
  deliverableUrlOrContent: string;
  secretNote?: string;
}

export interface ResolveDisputeInput {
  escrowPublicKey: string;
  providerAwardUsdc: number;
  releaseKey: boolean;
}
