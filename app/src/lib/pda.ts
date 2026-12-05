import { PublicKey } from "@solana/web3.js";
import { PROGRAM_ID } from "./constants";

function encodeU64LE(value: bigint | number | string): Uint8Array {
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setBigUint64(0, BigInt(value), true);
  return new Uint8Array(buf);
}

export function getProtocolConfigPda(
  programId: PublicKey = PROGRAM_ID
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [new TextEncoder().encode("config")],
    programId
  );
}

export function getEscrowStatePda(
  client: PublicKey,
  escrowId: bigint | number | string,
  programId: PublicKey = PROGRAM_ID
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      new TextEncoder().encode("escrow"),
      client.toBuffer(),
      encodeU64LE(escrowId),
    ],
    programId
  );
}

export function getVaultPda(
  escrowState: PublicKey,
  programId: PublicKey = PROGRAM_ID
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [new TextEncoder().encode("vault"), escrowState.toBuffer()],
    programId
  );
}

export function safePublicKey(address: string): PublicKey | null {
  try {
    return new PublicKey(address);
  } catch {
    return null;
  }
}
