import { PublicKey } from "@solana/web3.js";

export const SOLANA_NETWORK =
  process.env.NEXT_PUBLIC_SOLANA_NETWORK ?? "devnet";

export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? "https://api.devnet.solana.com";

export const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_PROGRAM_ID ??
    "Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm"
);

export const USDC_MINT = new PublicKey(
  process.env.NEXT_PUBLIC_USDC_MINT ??
    "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU"
);

export const USDC_DECIMALS = 6;
export const USDC_BASE_UNIT = 1_000_000;

export const USDC_INR_FALLBACK_RATE = 92.5;

export const PROTOCOL_FEE_BPS = 200; // 2.00%
export const BPS_DENOMINATOR = 10_000;

export const DEMO_CLIENT_PUBKEY =
  "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
export const DEMO_PROVIDER_PUBKEY =
  "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
export const DEMO_ARBITRATOR_PUBKEY =
  "Arb1tr8tor111111111111111111111111111111111";
export const DEMO_TREASURY_PUBKEY =
  "Tr3asury11111111111111111111111111111111111";

function resolveInrRate(rate?: number | null): number {
  return typeof rate === "number" && Number.isFinite(rate) && rate > 0
    ? rate
    : USDC_INR_FALLBACK_RATE;
}

export function formatUsdc(rawAmount: number): string {
  const usdc = rawAmount / USDC_BASE_UNIT;
  return usdc.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatInrFromRaw(
  rawAmount: number,
  rate?: number | null
): string {
  const usdc = rawAmount / USDC_BASE_UNIT;
  const inr = usdc * resolveInrRate(rate);
  return inr.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatInrFromUsdc(
  usdc: number | null | undefined,
  rate?: number | null
): string {
  const safeUsdc = typeof usdc === "number" && Number.isFinite(usdc) ? usdc : 0;
  const inr = safeUsdc * resolveInrRate(rate);
  return inr.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function calculateFeeBreakdown(
  usdcAmount: number,
  feeBps = PROTOCOL_FEE_BPS
) {
  const customerPaysUsdc = usdcAmount;
  const protocolFeeUsdc = (usdcAmount * feeBps) / BPS_DENOMINATOR;
  const providerReceivesUsdc = Math.max(0, usdcAmount - protocolFeeUsdc);
  return {
    customerPaysUsdc,
    customerExtraFeeUsdc: 0,
    protocolFeeUsdc,
    providerReceivesUsdc,
    feePercent: (feeBps / 100).toFixed(2),
  };
}