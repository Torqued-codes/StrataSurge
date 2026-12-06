/**
 * Client-side Web Crypto API utilities for StrataSurge Atomic Access-Gate.
 * Encrypts deliverable payloads with AES-256-GCM before IPFS pinning and
 * derives deterministic 32-byte SHA-256 hashes for on-chain verification.
 */

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function bytesToHex(bytes: number[] | Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function hexToBytes(hex: string): number[] {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  const out: number[] = [];
  for (let i = 0; i < clean.length; i += 2) {
    out.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return out;
}

export async function sha256Bytes(input: string): Promise<number[]> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", encoded as BufferSource);
  return Array.from(new Uint8Array(digest));
}

export interface EncryptedDeliverableResult {
  encryptedPayload: string; // base64(iv + ciphertext)
  rawKeyBytes: number[]; // 32-byte AES-256 key (padded to 64 on-chain)
  keyHex: string;
  deliverableHash: number[]; // 32-byte SHA-256 digest of encryptedPayload
  deliverableHashHex: string;
}

export async function encryptDeliverable(
  plaintext: string
): Promise<EncryptedDeliverableResult> {
  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    rawKey as BufferSource,
    { name: "AES-GCM" },
    false,
    ["encrypt"]
  );

  const encodedText = new TextEncoder().encode(plaintext);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    cryptoKey,
    encodedText as BufferSource
  );

  const cipherBytes = new Uint8Array(cipherBuffer);
  const combined = new Uint8Array(iv.length + cipherBytes.length);
  combined.set(iv, 0);
  combined.set(cipherBytes, iv.length);

  const encryptedPayload = toBase64(combined);
  const deliverableHash = await sha256Bytes(encryptedPayload);

  return {
    encryptedPayload,
    rawKeyBytes: Array.from(rawKey),
    keyHex: bytesToHex(rawKey),
    deliverableHash,
    deliverableHashHex: bytesToHex(deliverableHash),
  };
}

export async function decryptDeliverable(
  encryptedPayload: string,
  keyBytes: number[]
): Promise<string> {
  const combined = fromBase64(encryptedPayload);
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  const rawKey = new Uint8Array(keyBytes.slice(0, 32));

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    rawKey as BufferSource,
    { name: "AES-GCM" },
    false,
    ["decrypt"]
  );

  const plainBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    cryptoKey,
    ciphertext as BufferSource
  );

  return new TextDecoder().decode(plainBuffer);
}

export function padEncryptedKey64(keyBytes: number[]): {
  padded: number[];
  keyLen: number;
} {
  const keyLen = Math.min(keyBytes.length, 64);
  const padded = new Array<number>(64).fill(0);
  for (let i = 0; i < keyLen; i++) {
    padded[i] = keyBytes[i];
  }
  return { padded, keyLen };
}
