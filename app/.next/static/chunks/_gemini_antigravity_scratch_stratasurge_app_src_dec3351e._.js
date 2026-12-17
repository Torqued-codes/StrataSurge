(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/crypto.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Client-side Web Crypto API utilities for StrataSurge Atomic Access-Gate.
 * Encrypts deliverable payloads with AES-256-GCM before IPFS pinning and
 * derives deterministic 32-byte SHA-256 hashes for on-chain verification.
 */ __turbopack_context__.s([
    "bytesToHex",
    ()=>bytesToHex,
    "decryptDeliverable",
    ()=>decryptDeliverable,
    "encryptDeliverable",
    ()=>encryptDeliverable,
    "hexToBytes",
    ()=>hexToBytes,
    "padEncryptedKey64",
    ()=>padEncryptedKey64,
    "sha256Bytes",
    ()=>sha256Bytes
]);
function toBase64(bytes) {
    let binary = "";
    for(let i = 0; i < bytes.byteLength; i++){
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
function fromBase64(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for(let i = 0; i < binary.length; i++){
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}
function bytesToHex(bytes) {
    return Array.from(bytes).map((b)=>b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex) {
    const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
    const out = [];
    for(let i = 0; i < clean.length; i += 2){
        out.push(parseInt(clean.slice(i, i + 2), 16));
    }
    return out;
}
async function sha256Bytes(input) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest));
}
async function encryptDeliverable(plaintext) {
    const rawKey = crypto.getRandomValues(new Uint8Array(32));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cryptoKey = await crypto.subtle.importKey("raw", rawKey, {
        name: "AES-GCM"
    }, false, [
        "encrypt"
    ]);
    const encodedText = new TextEncoder().encode(plaintext);
    const cipherBuffer = await crypto.subtle.encrypt({
        name: "AES-GCM",
        iv: iv
    }, cryptoKey, encodedText);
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
        deliverableHashHex: bytesToHex(deliverableHash)
    };
}
async function decryptDeliverable(encryptedPayload, keyBytes) {
    const combined = fromBase64(encryptedPayload);
    const iv = combined.slice(0, 12);
    const ciphertext = combined.slice(12);
    const rawKey = new Uint8Array(keyBytes.slice(0, 32));
    const cryptoKey = await crypto.subtle.importKey("raw", rawKey, {
        name: "AES-GCM"
    }, false, [
        "decrypt"
    ]);
    const plainBuffer = await crypto.subtle.decrypt({
        name: "AES-GCM",
        iv: iv
    }, cryptoKey, ciphertext);
    return new TextDecoder().decode(plainBuffer);
}
function padEncryptedKey64(keyBytes) {
    const keyLen = Math.min(keyBytes.length, 64);
    const padded = new Array(64).fill(0);
    for(let i = 0; i < keyLen; i++){
        padded[i] = keyBytes[i];
    }
    return {
        padded,
        keyLen
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getEscrowStatePda",
    ()=>getEscrowStatePda,
    "getProtocolConfigPda",
    ()=>getProtocolConfigPda,
    "getVaultPda",
    ()=>getVaultPda,
    "safePublicKey",
    ()=>safePublicKey
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/web3.js/lib/index.browser.esm.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
;
;
function encodeU64LE(value) {
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    view.setBigUint64(0, BigInt(value), true);
    return new Uint8Array(buf);
}
function getProtocolConfigPda() {
    let programId = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROGRAM_ID"];
    return __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"].findProgramAddressSync([
        new TextEncoder().encode("config")
    ], programId);
}
function getEscrowStatePda(client, escrowId) {
    let programId = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROGRAM_ID"];
    return __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"].findProgramAddressSync([
        new TextEncoder().encode("escrow"),
        client.toBuffer(),
        encodeU64LE(escrowId)
    ], programId);
}
function getVaultPda(escrowState) {
    let programId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROGRAM_ID"];
    return __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"].findProgramAddressSync([
        new TextEncoder().encode("vault"),
        escrowState.toBuffer()
    ], programId);
}
function safePublicKey(address) {
    try {
        return new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](address);
    } catch (e) {
        return null;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/idl/stratasurge.json (json)", ((__turbopack_context__) => {

__turbopack_context__.v(JSON.parse("{\"address\":\"Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm\",\"metadata\":{\"name\":\"stratasurge\",\"version\":\"0.1.0\",\"spec\":\"0.1.0\",\"description\":\"StrataSurge - Atomic Milestone Escrow & Settlement Protocol on Solana\"},\"instructions\":[{\"name\":\"approve_and_unlock\",\"discriminator\":[49,160,235,10,26,72,97,19],\"accounts\":[{\"name\":\"client\",\"writable\":true,\"signer\":true,\"relations\":[\"escrow_state\"]},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"client\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"provider_usdc\",\"writable\":true},{\"name\":\"treasury_usdc\",\"writable\":true},{\"name\":\"usdc_mint\"},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"}],\"args\":[]},{\"name\":\"cancel_expired_escrow\",\"discriminator\":[8,72,226,3,6,98,149,91],\"accounts\":[{\"name\":\"client\",\"writable\":true,\"signer\":true,\"relations\":[\"escrow_state\"]},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"client\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"client_usdc\",\"writable\":true},{\"name\":\"usdc_mint\"},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"}],\"args\":[]},{\"name\":\"create_escrow\",\"discriminator\":[253,215,165,116,36,108,68,80],\"accounts\":[{\"name\":\"client\",\"writable\":true,\"signer\":true},{\"name\":\"provider\"},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"usdc_mint\"},{\"name\":\"client_usdc\",\"writable\":true},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"client\"},{\"kind\":\"arg\",\"path\":\"escrow_id\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"},{\"name\":\"system_program\",\"address\":\"11111111111111111111111111111111\"},{\"name\":\"rent\",\"address\":\"SysvarRent111111111111111111111111111111111\"}],\"args\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"amount\",\"type\":\"u64\"},{\"name\":\"deadline\",\"type\":\"i64\"}]},{\"name\":\"initialize_config\",\"discriminator\":[208,127,21,1,194,190,196,70],\"accounts\":[{\"name\":\"admin\",\"writable\":true,\"signer\":true},{\"name\":\"arbitrator\"},{\"name\":\"treasury\"},{\"name\":\"usdc_mint\"},{\"name\":\"config\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"system_program\",\"address\":\"11111111111111111111111111111111\"}],\"args\":[{\"name\":\"fee_bps\",\"type\":\"u16\"}]},{\"name\":\"raise_dispute\",\"discriminator\":[41,243,1,51,150,95,246,73],\"accounts\":[{\"name\":\"caller\",\"signer\":true},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"escrow_state.client\",\"account\":\"EscrowState\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}}],\"args\":[]},{\"name\":\"resolve_dispute\",\"discriminator\":[231,6,202,6,96,103,12,230],\"accounts\":[{\"name\":\"arbitrator\",\"signer\":true,\"relations\":[\"config\"]},{\"name\":\"client\",\"writable\":true},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"escrow_state.client\",\"account\":\"EscrowState\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"provider_usdc\",\"writable\":true},{\"name\":\"client_usdc\",\"writable\":true},{\"name\":\"treasury_usdc\",\"writable\":true},{\"name\":\"usdc_mint\"},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"}],\"args\":[{\"name\":\"provider_award\",\"type\":\"u64\"},{\"name\":\"client_refund\",\"type\":\"u64\"},{\"name\":\"release_key\",\"type\":\"bool\"}]},{\"name\":\"submit_deliverable\",\"discriminator\":[38,137,64,44,237,11,125,101],\"accounts\":[{\"name\":\"provider\",\"signer\":true,\"relations\":[\"escrow_state\"]},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"escrow_state.client\",\"account\":\"EscrowState\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}}],\"args\":[{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"}]},{\"name\":\"update_config\",\"discriminator\":[29,158,252,191,10,83,219,99],\"accounts\":[{\"name\":\"admin\",\"signer\":true,\"relations\":[\"config\"]},{\"name\":\"config\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}}],\"args\":[{\"name\":\"new_fee_bps\",\"type\":{\"option\":\"u16\"}},{\"name\":\"new_arbitrator\",\"type\":{\"option\":\"pubkey\"}},{\"name\":\"paused\",\"type\":{\"option\":\"bool\"}}]}],\"accounts\":[{\"name\":\"EscrowState\",\"discriminator\":[19,90,148,111,55,130,229,108]},{\"name\":\"ProtocolConfig\",\"discriminator\":[207,91,250,28,152,179,215,209]}],\"events\":[{\"name\":\"DeliverableSubmitted\",\"discriminator\":[128,198,110,44,67,73,255,99]},{\"name\":\"DeliverableUnlocked\",\"discriminator\":[37,33,172,74,247,90,183,49]},{\"name\":\"DisputeRaised\",\"discriminator\":[246,167,109,37,142,45,38,176]},{\"name\":\"DisputeResolved\",\"discriminator\":[121,64,249,153,139,128,236,187]},{\"name\":\"EscrowCancelled\",\"discriminator\":[98,241,195,122,213,0,162,161]},{\"name\":\"EscrowCreated\",\"discriminator\":[70,127,105,102,92,97,7,173]}],\"errors\":[{\"code\":6000,\"name\":\"FeeExceedsMaximum\",\"msg\":\"Protocol fee cannot exceed 1000 basis points (10%).\"},{\"code\":6001,\"name\":\"UnauthorizedAdmin\",\"msg\":\"Only the recorded protocol admin can perform this action.\"},{\"code\":6002,\"name\":\"ZeroDepositAmount\",\"msg\":\"Escrow deposit amount must be greater than zero.\"},{\"code\":6003,\"name\":\"InvalidDeadline\",\"msg\":\"Escrow deadline must be strictly in the future.\"},{\"code\":6004,\"name\":\"SelfEscrowNotAllowed\",\"msg\":\"Client and provider cannot be the same wallet.\"},{\"code\":6005,\"name\":\"ProtocolPaused\",\"msg\":\"Protocol is currently paused for new escrows.\"},{\"code\":6006,\"name\":\"UnauthorizedProvider\",\"msg\":\"Only the assigned provider can submit a deliverable.\"},{\"code\":6007,\"name\":\"InvalidEscrowStatus\",\"msg\":\"Escrow is not in the required status for this action.\"},{\"code\":6008,\"name\":\"DeadlineExpired\",\"msg\":\"The deadline for submitting this deliverable has passed.\"},{\"code\":6009,\"name\":\"EmptyDeliverablePayload\",\"msg\":\"Deliverable hash and encrypted key cannot be empty.\"},{\"code\":6010,\"name\":\"UnauthorizedClient\",\"msg\":\"Only the escrow client can perform this action.\"},{\"code\":6011,\"name\":\"DeadlineNotReachedOrInvalidStatus\",\"msg\":\"Deadline has not passed yet or escrow is not in Funded status.\"},{\"code\":6012,\"name\":\"UnauthorizedDisputeParty\",\"msg\":\"Only the escrow client or assigned provider can raise a dispute.\"},{\"code\":6013,\"name\":\"UnauthorizedArbitrator\",\"msg\":\"Only the designated protocol arbitrator can resolve disputes.\"},{\"code\":6014,\"name\":\"InvalidDisputeResolution\",\"msg\":\"Invalid dispute resolution status or payout split sum mismatch.\"},{\"code\":6015,\"name\":\"MathOverflow\",\"msg\":\"Arithmetic overflow occurred during fee calculation.\"}],\"types\":[{\"name\":\"DeliverableSubmitted\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}}]}},{\"name\":\"DeliverableUnlocked\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"net_payout\",\"type\":\"u64\"},{\"name\":\"protocol_fee\",\"type\":\"u64\"},{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"}]}},{\"name\":\"DisputeRaised\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"raised_by\",\"type\":\"pubkey\"}]}},{\"name\":\"DisputeResolved\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"provider_payout\",\"type\":\"u64\"},{\"name\":\"client_refund\",\"type\":\"u64\"},{\"name\":\"protocol_fee\",\"type\":\"u64\"},{\"name\":\"key_released\",\"type\":\"bool\"},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"}]}},{\"name\":\"EscrowCancelled\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"refunded_amount\",\"type\":\"u64\"}]}},{\"name\":\"EscrowCreated\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"amount\",\"type\":\"u64\"},{\"name\":\"deadline\",\"type\":\"i64\"}]}},{\"name\":\"EscrowState\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"amount\",\"type\":\"u64\"},{\"name\":\"deadline\",\"type\":\"i64\"},{\"name\":\"status\",\"type\":{\"defined\":{\"name\":\"EscrowStatus\"}}},{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"},{\"name\":\"bump\",\"type\":\"u8\"},{\"name\":\"vault_bump\",\"type\":\"u8\"}]}},{\"name\":\"EscrowStatus\",\"type\":{\"kind\":\"enum\",\"variants\":[{\"name\":\"Funded\"},{\"name\":\"Submitted\"},{\"name\":\"Completed\"},{\"name\":\"Cancelled\"},{\"name\":\"Disputed\"},{\"name\":\"Resolved\"}]}},{\"name\":\"ProtocolConfig\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"admin\",\"type\":\"pubkey\"},{\"name\":\"arbitrator\",\"type\":\"pubkey\"},{\"name\":\"treasury\",\"type\":\"pubkey\"},{\"name\":\"usdc_mint\",\"type\":\"pubkey\"},{\"name\":\"fee_bps\",\"type\":\"u16\"},{\"name\":\"paused\",\"type\":\"bool\"},{\"name\":\"bump\",\"type\":\"u8\"}]}}]}"));}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useStratasurgeProgram.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useStratasurgeProgram",
    ()=>useStratasurgeProgram
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$coral$2d$xyz$2f$anchor$2f$dist$2f$browser$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@coral-xyz/anchor/dist/browser/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useConnection$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/wallet-adapter-react/lib/esm/useConnection.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useAnchorWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/wallet-adapter-react/lib/esm/useAnchorWallet.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/web3.js/lib/index.browser.esm.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$idl$2f$stratasurge$2e$json__$28$json$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/idl/stratasurge.json (json)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
function useStratasurgeProgram() {
    _s();
    const { connection } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useConnection$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useConnection"])();
    const wallet = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useAnchorWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAnchorWallet"])();
    const readOnlyWallet = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useStratasurgeProgram.useMemo[readOnlyWallet]": ()=>({
                publicKey: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SystemProgram"].programId,
                signTransaction: ({
                    "useStratasurgeProgram.useMemo[readOnlyWallet]": async ()=>{
                        throw new Error("A connected wallet is required to sign this transaction.");
                    }
                })["useStratasurgeProgram.useMemo[readOnlyWallet]"],
                signAllTransactions: ({
                    "useStratasurgeProgram.useMemo[readOnlyWallet]": async ()=>{
                        throw new Error("A connected wallet is required to sign this transaction.");
                    }
                })["useStratasurgeProgram.useMemo[readOnlyWallet]"]
            })
    }["useStratasurgeProgram.useMemo[readOnlyWallet]"], []);
    const provider = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useStratasurgeProgram.useMemo[provider]": ()=>{
            return new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$coral$2d$xyz$2f$anchor$2f$dist$2f$browser$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["AnchorProvider"](connection, wallet !== null && wallet !== void 0 ? wallet : readOnlyWallet, {
                preflightCommitment: "confirmed"
            });
        }
    }["useStratasurgeProgram.useMemo[provider]"], [
        connection,
        readOnlyWallet,
        wallet
    ]);
    const program = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useStratasurgeProgram.useMemo[program]": ()=>{
            if (!provider) return null;
            try {
                return new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$coral$2d$xyz$2f$anchor$2f$dist$2f$browser$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["Program"]({
                    ...__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$idl$2f$stratasurge$2e$json__$28$json$29$__["default"],
                    address: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROGRAM_ID"].toBase58()
                }, provider);
            } catch (e) {
                return null;
            }
        }
    }["useStratasurgeProgram.useMemo[program]"], [
        provider
    ]);
    return {
        program,
        provider,
        connection,
        wallet,
        programId: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROGRAM_ID"],
        isConnected: Boolean(wallet === null || wallet === void 0 ? void 0 : wallet.publicKey)
    };
}
_s(useStratasurgeProgram, "xx3d2W7ZR9GYoYEVLcbvRzEKq0c=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useConnection$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useConnection"],
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useAnchorWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAnchorWallet"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useEscrows.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useEscrows",
    ()=>useEscrows
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$coral$2d$xyz$2f$anchor$2f$dist$2f$browser$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@coral-xyz/anchor/dist/browser/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/bn.js/lib/bn.js [app-client] (ecmascript) <export default as BN>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/web3.js/lib/index.browser.esm.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/node_modules/@solana/spl-token/lib/esm/instructions/associatedTokenAccount.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/node_modules/@solana/spl-token/lib/esm/state/mint.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$constants$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/node_modules/@solana/spl-token/lib/esm/constants.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/crypto.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useStratasurgeProgram.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
const STORAGE_KEY = "stratasurge_escrows_v1";
const TRACKED_PDA_STORAGE_KEY = "stratasurge_tracked_escrow_pdas_v1";
function createSeedEscrows() {
    const now = Math.floor(Date.now() / 1000);
    const clientPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"]);
    const mkPdas = (id)=>{
        const [escrowPda, bump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getEscrowStatePda"])(clientPk, id);
        const [vaultPda, vaultBump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPda);
        return {
            publicKey: escrowPda.toBase58(),
            bump,
            vaultBump,
            vaultPda: vaultPda.toBase58()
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
            client: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"],
            provider: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"],
            mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
            amount: 2500 * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"],
            deadline: now + 5 * 86400,
            status: "Submitted",
            deliverableHash: Array.from({
                length: 32
            }, (_, i)=>(i * 11 + 42) % 256),
            encryptedKey: Array.from({
                length: 64
            }, (_, i)=>i < 32 ? (i * 7 + 19) % 256 : 0),
            keyLen: 32,
            bump: e1.bump,
            vaultBump: e1.vaultBump,
            title: "Zero-Knowledge KYC Verifier Circuit & Audit Report",
            description: "Groth16 Circom circuit + trusted setup artifacts + PDF security audit for cross-border USDC off-ramp.",
            ipfsCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
            createdAt: now - 2 * 86400,
            txSignature: "5xK9mN2pQ8rT1vW4yZ7bC3dF6gH9jL2nP5qR8sT1uV4wX"
        },
        {
            publicKey: e2.publicKey,
            escrowId: "1002",
            client: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"],
            provider: "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
            mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
            amount: 1200 * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"],
            deadline: now + 10 * 86400,
            status: "Funded",
            deliverableHash: new Array(32).fill(0),
            encryptedKey: new Array(64).fill(0),
            keyLen: 0,
            bump: e2.bump,
            vaultBump: e2.vaultBump,
            title: "Solana Anchor CPI Indexing Pipeline (Rust)",
            description: "Real-time gRPC Yellowstone Geyser indexer streaming EscrowState events into TimescaleDB.",
            createdAt: now - 86400,
            txSignature: "3mN7pQ2rS5tU8vW1xY4zA6bC9dE2fG5hJ8kL1mN4pQ7rS"
        },
        {
            publicKey: e3.publicKey,
            escrowId: "1003",
            client: "8rS5tU8vW1xY4zA6bC9dE2fG5hJ8kL1mN4pQ7rS5tU8vW",
            provider: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"],
            mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
            amount: 4800 * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"],
            deadline: now + 14 * 86400,
            status: "Completed",
            deliverableHash: Array.from({
                length: 32
            }, (_, i)=>(i * 13 + 7) % 256),
            encryptedKey: Array.from({
                length: 64
            }, (_, i)=>i < 32 ? (i * 5 + 91) % 256 : 0),
            keyLen: 32,
            bump: e3.bump,
            vaultBump: e3.vaultBump,
            title: "Institutional Treasury UI & Multi-Sig Custody SDK",
            description: "Complete TypeScript SDK + Squads v4 integration package with automated reconciliation exports.",
            ipfsCid: "bafybeihkoviema7g3gxyt6la7vd5ho32ictqbilu3wnlo3rs7ewhnp7lly",
            createdAt: now - 6 * 86400,
            settledAt: now - 3600,
            txSignature: "9zA2bC5dE8fG1hJ4kL7mN0pQ3rS6tU9vW2xY5zA8bC1dE"
        },
        {
            publicKey: e4.publicKey,
            escrowId: "1004",
            client: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"],
            provider: "6pQ3rS6tU9vW2xY5zA8bC1dE4fG7hJ0kL3mN6pQ9rS2tU",
            mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
            amount: 1850 * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"],
            deadline: now + 3 * 86400,
            status: "Disputed",
            deliverableHash: Array.from({
                length: 32
            }, (_, i)=>(i * 19 + 3) % 256),
            encryptedKey: Array.from({
                length: 64
            }, (_, i)=>i < 32 ? (i * 3 + 55) % 256 : 0),
            keyLen: 32,
            bump: e4.bump,
            vaultBump: e4.vaultBump,
            title: "Cross-Border Payroll Batch Settlement API",
            description: "REST API & webhook engine for INR/USDC batch payouts. Disputed over webhook retry SLA.",
            ipfsCid: "bafybeie5gq4j2v7f5j3k6l8m9n0p2q4r6s8t0u2v4w6x8y0z2a4b6c8d0e",
            disputeReason: "Client flagged missing idempotency key validation on batch retry endpoint prior to mainnet sign-off.",
            createdAt: now - 4 * 86400,
            txSignature: "2bC5dE8fG1hJ4kL7mN0pQ3rS6tU9vW2xY5zA8bC1dE4fG"
        }
    ];
}
function readTrackedPdas() {
    try {
        const raw = localStorage.getItem(TRACKED_PDA_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed.filter((item)=>typeof item === "string") : []);
    } catch (e) {
        return new Set();
    }
}
function trackPda(publicKey) {
    try {
        const tracked = readTrackedPdas();
        tracked.add(publicKey);
        localStorage.setItem(TRACKED_PDA_STORAGE_KEY, JSON.stringify(Array.from(tracked)));
    } catch (e) {
    // Tracking is only a client-side continuity aid; chain state remains authoritative.
    }
}
function asPublicKey(value) {
    if (value instanceof __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"]) return value;
    if (typeof value !== "string") return null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(value);
}
function asNumber(value) {
    let fallback = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
    if (value instanceof __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__["BN"]) return Number(value.toString());
    if (typeof value === "bigint") return Number(value);
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}
function asBytes(value, length) {
    if (value instanceof Uint8Array) return Array.from(value).slice(0, length);
    if (Array.isArray(value)) return value.map(Number).slice(0, length);
    return new Array(length).fill(0);
}
function anchorStatus(value) {
    const key = typeof value === "string" ? value : value && typeof value === "object" ? Object.keys(value)[0] : undefined;
    switch((key !== null && key !== void 0 ? key : "").toLowerCase()){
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
function readMetadata() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}
function writeMetadata(items) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
    // LocalStorage is only a metadata/cache layer; chain state remains authoritative.
    }
}
function extractAnchorErrorMessage(error) {
    if (error && typeof error === "object") {
        var _errObj_error;
        const errObj = error;
        if ((_errObj_error = errObj.error) === null || _errObj_error === void 0 ? void 0 : _errObj_error.errorMessage) {
            var _errObj_error_errorCode;
            const code = ((_errObj_error_errorCode = errObj.error.errorCode) === null || _errObj_error_errorCode === void 0 ? void 0 : _errObj_error_errorCode.code) ? " (".concat(errObj.error.errorCode.code, ")") : "";
            return "".concat(errObj.error.errorMessage).concat(code);
        }
        if (Array.isArray(errObj.logs)) {
            const anchorLine = errObj.logs.find((l)=>l.includes("Error Message:") || l.includes("AnchorError") || l.includes("failed:"));
            if (anchorLine) return anchorLine;
        }
        if (errObj.message) return errObj.message;
    }
    return String(error);
}
function useEscrows() {
    var _wallet_publicKey;
    _s();
    const { program, connection, wallet, isConnected } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStratasurgeProgram"])();
    const [escrows, setEscrows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const programRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(program);
    programRef.current = program;
    const inFlightRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(false);
    const lastFetchedWalletRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    var _wallet_publicKey_toBase58;
    const activeWallet = (_wallet_publicKey_toBase58 = wallet === null || wallet === void 0 ? void 0 : (_wallet_publicKey = wallet.publicKey) === null || _wallet_publicKey === void 0 ? void 0 : _wallet_publicKey.toBase58()) !== null && _wallet_publicKey_toBase58 !== void 0 ? _wallet_publicKey_toBase58 : "";
    const persist = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[persist]": (next)=>{
            setEscrows(next);
            writeMetadata(next);
        }
    }["useEscrows.useCallback[persist]"], []);
    const requireWallet = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[requireWallet]": ()=>{
            if (!program || !(wallet === null || wallet === void 0 ? void 0 : wallet.publicKey) || !isConnected) {
                throw new Error("Connect your Phantom wallet on Devnet first.");
            }
            return wallet.publicKey;
        }
    }["useEscrows.useCallback[requireWallet]"], [
        isConnected,
        program,
        wallet
    ]);
    const ensureProtocolConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[ensureProtocolConfig]": async ()=>{
            var _accountNamespace_protocolConfig;
            const client = requireWallet();
            if (!program) throw new Error("Connect your Phantom wallet on Devnet first.");
            const [configPda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getProtocolConfigPda"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROGRAM_ID"]);
            const accountNamespace = program.account;
            const config = await ((_accountNamespace_protocolConfig = accountNamespace.protocolConfig) === null || _accountNamespace_protocolConfig === void 0 ? void 0 : _accountNamespace_protocolConfig.fetchNullable(configPda));
            if (!config) {
                var _accountNamespace_protocolConfig1;
                try {
                    await program.methods.initializeConfig(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTOCOL_FEE_BPS"]).accountsPartial({
                        admin: client,
                        arbitrator: client,
                        treasury: client,
                        usdcMint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"],
                        config: configPda,
                        systemProgram: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SystemProgram"].programId
                    }).rpc({
                        commitment: "confirmed"
                    });
                } catch (error) {
                    throw new Error("ProtocolConfig is not initialized on Devnet and automatic initialization failed. " + "Connect the intended admin wallet and retry. ".concat(extractAnchorErrorMessage(error)));
                }
                const initialized = await ((_accountNamespace_protocolConfig1 = accountNamespace.protocolConfig) === null || _accountNamespace_protocolConfig1 === void 0 ? void 0 : _accountNamespace_protocolConfig1.fetchNullable(configPda));
                if (!initialized) {
                    throw new Error("ProtocolConfig initialization was submitted but could not be fetched from Devnet yet.");
                }
                return {
                    pda: configPda,
                    config: initialized
                };
            }
            var _config_usdcMint;
            const configuredMint = asPublicKey((_config_usdcMint = config.usdcMint) !== null && _config_usdcMint !== void 0 ? _config_usdcMint : config.usdc_mint);
            if (!configuredMint || !configuredMint.equals(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"])) {
                var _configuredMint_toBase58;
                throw new Error("Devnet ProtocolConfig uses USDC mint ".concat((_configuredMint_toBase58 = configuredMint === null || configuredMint === void 0 ? void 0 : configuredMint.toBase58()) !== null && _configuredMint_toBase58 !== void 0 ? _configuredMint_toBase58 : "unknown", ", ") + "but StrataSurge requires ".concat(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(), "."));
            }
            return {
                pda: configPda,
                config
            };
        }
    }["useEscrows.useCallback[ensureProtocolConfig]"], [
        program,
        requireWallet
    ]);
    const refreshFromChain = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[refreshFromChain]": async ()=>{
            const baseline = createSeedEscrows();
            const trackedPdas = readTrackedPdas();
            const currentProgram = programRef.current;
            if (!currentProgram || !activeWallet && trackedPdas.size === 0) {
                const local = readMetadata();
                const byPda = new Map();
                baseline.forEach({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>byPda.set(item.publicKey, item)
                }["useEscrows.useCallback[refreshFromChain]"]);
                local.forEach({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>{
                        if (trackedPdas.has(item.publicKey)) byPda.set(item.publicKey, item);
                    }
                }["useEscrows.useCallback[refreshFromChain]"]);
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
                const metadataByPublicKey = new Map(local.map({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>[
                            item.publicKey,
                            item
                        ]
                }["useEscrows.useCallback[refreshFromChain]"]));
                const escrowAccountNs = currentProgram.account.escrowState;
                const rowMap = new Map();
                if (activeWallet) {
                    const [clientRows, providerRows] = await Promise.all([
                        escrowAccountNs.all([
                            {
                                memcmp: {
                                    offset: 8,
                                    bytes: activeWallet
                                }
                            }
                        ]).catch({
                            "useEscrows.useCallback[refreshFromChain]": ()=>[]
                        }["useEscrows.useCallback[refreshFromChain]"]),
                        escrowAccountNs.all([
                            {
                                memcmp: {
                                    offset: 40,
                                    bytes: activeWallet
                                }
                            }
                        ]).catch({
                            "useEscrows.useCallback[refreshFromChain]": ()=>[]
                        }["useEscrows.useCallback[refreshFromChain]"])
                    ]);
                    for (const row of [
                        ...clientRows,
                        ...providerRows
                    ]){
                        rowMap.set(row.publicKey.toBase58(), row);
                    }
                }
                const missingTrackedKeys = Array.from(trackedPdas).filter({
                    "useEscrows.useCallback[refreshFromChain].missingTrackedKeys": (pda)=>!rowMap.has(pda)
                }["useEscrows.useCallback[refreshFromChain].missingTrackedKeys"]).map({
                    "useEscrows.useCallback[refreshFromChain].missingTrackedKeys": (pda)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(pda)
                }["useEscrows.useCallback[refreshFromChain].missingTrackedKeys"]).filter({
                    "useEscrows.useCallback[refreshFromChain].missingTrackedKeys": (pk)=>pk !== null
                }["useEscrows.useCallback[refreshFromChain].missingTrackedKeys"]);
                if (missingTrackedKeys.length > 0 && typeof escrowAccountNs.fetchMultiple === "function") {
                    const fetchedAccounts = await escrowAccountNs.fetchMultiple(missingTrackedKeys).catch({
                        "useEscrows.useCallback[refreshFromChain]": ()=>[]
                    }["useEscrows.useCallback[refreshFromChain]"]);
                    fetchedAccounts.forEach({
                        "useEscrows.useCallback[refreshFromChain]": (account, idx)=>{
                            if (account) {
                                const pk = missingTrackedKeys[idx];
                                rowMap.set(pk.toBase58(), {
                                    publicKey: pk,
                                    account
                                });
                            }
                        }
                    }["useEscrows.useCallback[refreshFromChain]"]);
                }
                const now = Math.floor(Date.now() / 1000);
                const mapped = Array.from(rowMap.values()).map({
                    "useEscrows.useCallback[refreshFromChain].mapped": (param)=>{
                        let { publicKey, account } = param;
                        var _asPublicKey, _asPublicKey1;
                        const publicKeyString = publicKey.toBase58();
                        const existing = metadataByPublicKey.get(publicKeyString);
                        var _account_client, _asPublicKey_toBase58, _ref;
                        const client = (_ref = (_asPublicKey_toBase58 = (_asPublicKey = asPublicKey((_account_client = account.client) !== null && _account_client !== void 0 ? _account_client : account.buyer)) === null || _asPublicKey === void 0 ? void 0 : _asPublicKey.toBase58()) !== null && _asPublicKey_toBase58 !== void 0 ? _asPublicKey_toBase58 : existing === null || existing === void 0 ? void 0 : existing.client) !== null && _ref !== void 0 ? _ref : "";
                        var _account_provider, _asPublicKey_toBase581, _ref1;
                        const provider = (_ref1 = (_asPublicKey_toBase581 = (_asPublicKey1 = asPublicKey((_account_provider = account.provider) !== null && _account_provider !== void 0 ? _account_provider : account.seller)) === null || _asPublicKey1 === void 0 ? void 0 : _asPublicKey1.toBase58()) !== null && _asPublicKey_toBase581 !== void 0 ? _asPublicKey_toBase581 : existing === null || existing === void 0 ? void 0 : existing.provider) !== null && _ref1 !== void 0 ? _ref1 : "";
                        var _account_escrowId, _existing_escrowId;
                        const escrowId = asNumber((_account_escrowId = account.escrowId) !== null && _account_escrowId !== void 0 ? _account_escrowId : account.escrow_id, Number((_existing_escrowId = existing === null || existing === void 0 ? void 0 : existing.escrowId) !== null && _existing_escrowId !== void 0 ? _existing_escrowId : 0));
                        var _existing_deadline;
                        const deadline = asNumber(account.deadline, (_existing_deadline = existing === null || existing === void 0 ? void 0 : existing.deadline) !== null && _existing_deadline !== void 0 ? _existing_deadline : now);
                        const status = anchorStatus(account.status);
                        var _existing_amount, _account_deliverableHash, _account_encryptedKey, _account_keyLen, _existing_keyLen, _existing_bump, _account_vaultBump, _existing_vaultBump, _existing_title, _existing_description, _existing_createdAt;
                        return {
                            publicKey: publicKeyString,
                            escrowId: String(escrowId),
                            client,
                            provider,
                            mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
                            amount: asNumber(account.amount, (_existing_amount = existing === null || existing === void 0 ? void 0 : existing.amount) !== null && _existing_amount !== void 0 ? _existing_amount : 0),
                            deadline,
                            status,
                            deliverableHash: asBytes((_account_deliverableHash = account.deliverableHash) !== null && _account_deliverableHash !== void 0 ? _account_deliverableHash : account.deliverable_hash, 32),
                            encryptedKey: asBytes((_account_encryptedKey = account.encryptedKey) !== null && _account_encryptedKey !== void 0 ? _account_encryptedKey : account.encrypted_key, 64),
                            keyLen: asNumber((_account_keyLen = account.keyLen) !== null && _account_keyLen !== void 0 ? _account_keyLen : account.key_len, (_existing_keyLen = existing === null || existing === void 0 ? void 0 : existing.keyLen) !== null && _existing_keyLen !== void 0 ? _existing_keyLen : 0),
                            bump: asNumber(account.bump, (_existing_bump = existing === null || existing === void 0 ? void 0 : existing.bump) !== null && _existing_bump !== void 0 ? _existing_bump : 0),
                            vaultBump: asNumber((_account_vaultBump = account.vaultBump) !== null && _account_vaultBump !== void 0 ? _account_vaultBump : account.vault_bump, (_existing_vaultBump = existing === null || existing === void 0 ? void 0 : existing.vaultBump) !== null && _existing_vaultBump !== void 0 ? _existing_vaultBump : 0),
                            title: (_existing_title = existing === null || existing === void 0 ? void 0 : existing.title) !== null && _existing_title !== void 0 ? _existing_title : "Escrow #".concat(escrowId),
                            description: (_existing_description = existing === null || existing === void 0 ? void 0 : existing.description) !== null && _existing_description !== void 0 ? _existing_description : "On-chain StrataSurge escrow.",
                            ipfsCid: existing === null || existing === void 0 ? void 0 : existing.ipfsCid,
                            encryptedPayload: existing === null || existing === void 0 ? void 0 : existing.encryptedPayload,
                            disputeReason: existing === null || existing === void 0 ? void 0 : existing.disputeReason,
                            resolvedProviderAmount: existing === null || existing === void 0 ? void 0 : existing.resolvedProviderAmount,
                            resolvedClientRefund: existing === null || existing === void 0 ? void 0 : existing.resolvedClientRefund,
                            createdAt: (_existing_createdAt = existing === null || existing === void 0 ? void 0 : existing.createdAt) !== null && _existing_createdAt !== void 0 ? _existing_createdAt : now,
                            settledAt: existing === null || existing === void 0 ? void 0 : existing.settledAt,
                            txSignature: existing === null || existing === void 0 ? void 0 : existing.txSignature
                        };
                    }
                }["useEscrows.useCallback[refreshFromChain].mapped"]);
                const byPda = new Map();
                baseline.forEach({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>byPda.set(item.publicKey, item)
                }["useEscrows.useCallback[refreshFromChain]"]);
                mapped.forEach({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>byPda.set(item.publicKey, item)
                }["useEscrows.useCallback[refreshFromChain]"]);
                const merged = Array.from(byPda.values());
                setEscrows(merged);
                writeMetadata(merged);
                return merged;
            } catch (e) {
                const local = readMetadata();
                const byPda = new Map();
                baseline.forEach({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>byPda.set(item.publicKey, item)
                }["useEscrows.useCallback[refreshFromChain]"]);
                local.forEach({
                    "useEscrows.useCallback[refreshFromChain]": (item)=>byPda.set(item.publicKey, item)
                }["useEscrows.useCallback[refreshFromChain]"]);
                const fallback = Array.from(byPda.values());
                setEscrows(fallback);
                return fallback;
            } finally{
                inFlightRef.current = false;
                setLoading(false);
            }
        }
    }["useEscrows.useCallback[refreshFromChain]"], [
        activeWallet
    ]); // eslint-disable-line react-hooks/exhaustive-deps
    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useEscrows.useEffect": ()=>{
            const fetchKey = "".concat(activeWallet, ":").concat(Boolean(program));
            if (lastFetchedWalletRef.current === fetchKey) return;
            lastFetchedWalletRef.current = fetchKey;
            void refreshFromChain();
        }
    }["useEscrows.useEffect"], [
        activeWallet,
        program,
        refreshFromChain
    ]);
    const saveTransactionMetadata = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[saveTransactionMetadata]": (updated)=>{
            const current = readMetadata().filter({
                "useEscrows.useCallback[saveTransactionMetadata].current": (item)=>item.publicKey !== updated.publicKey
            }["useEscrows.useCallback[saveTransactionMetadata].current"]);
            writeMetadata([
                updated,
                ...current
            ]);
        }
    }["useEscrows.useCallback[saveTransactionMetadata]"], []);
    const createEscrow = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[createEscrow]": async (input)=>{
            const client = requireWallet();
            if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
            const providerPk = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(input.provider);
            if (!providerPk) throw new Error("Invalid provider Solana public key.");
            if (providerPk.equals(client)) {
                throw new Error("Provider (Payee) wallet must be different from your connected Client (Payer) wallet");
            }
            const { pda: configPda } = await ensureProtocolConfig();
            const escrowIdNum = Math.floor(Date.now() % 900000000);
            const [escrowPda, bump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getEscrowStatePda"])(client, escrowIdNum);
            const [vaultPda, vaultBump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPda);
            const clientUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], client);
            const amountRaw = Math.round(input.amountUsdc * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"]);
            const preInstructions = [];
            if (!await connection.getAccountInfo(clientUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(client, clientUsdc, client, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            let txSignature;
            try {
                // Build transaction and simulate against our configured Devnet RPC first
                // so any Anchor program error is surfaced directly instead of Phantom's generic warning.
                const tx = await program.methods.createEscrow(new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__["BN"](escrowIdNum), new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__["BN"](amountRaw), new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__["BN"](Math.floor(input.deadlineTimestamp))).accountsPartial({
                    client,
                    provider: providerPk,
                    config: configPda,
                    escrowState: escrowPda,
                    escrowVault: vaultPda,
                    clientUsdc,
                    usdcMint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"],
                    tokenProgram: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$constants$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TOKEN_PROGRAM_ID"],
                    systemProgram: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SystemProgram"].programId,
                    rent: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SYSVAR_RENT_PUBKEY"]
                }).preInstructions(preInstructions).transaction();
                tx.feePayer = client;
                const { blockhash } = await connection.getLatestBlockhash("confirmed");
                tx.recentBlockhash = blockhash;
                const sim = await connection.simulateTransaction(tx);
                if (sim.value.err) {
                    var _sim_value_logs;
                    console.error("Devnet createEscrow simulation logs:", sim.value.logs);
                    var _sim_value_logs_find;
                    const logDetail = (_sim_value_logs_find = (_sim_value_logs = sim.value.logs) === null || _sim_value_logs === void 0 ? void 0 : _sim_value_logs.find({
                        "useEscrows.useCallback[createEscrow]": (l)=>l.includes("Error Message:") || l.includes("AnchorError") || l.includes("failed:")
                    }["useEscrows.useCallback[createEscrow]"])) !== null && _sim_value_logs_find !== void 0 ? _sim_value_logs_find : JSON.stringify(sim.value.err);
                    throw new Error(logDetail);
                }
                if (!program.provider.sendAndConfirm) {
                    throw new Error("Wallet provider does not support sendAndConfirm.");
                }
                txSignature = await program.provider.sendAndConfirm(tx, [], {
                    commitment: "confirmed",
                    skipPreflight: true
                });
            } catch (error) {
                throw new Error("Create escrow transaction failed on Devnet: ".concat(extractAnchorErrorMessage(error)));
            }
            const metadata = {
                publicKey: escrowPda.toBase58(),
                escrowId: String(escrowIdNum),
                client: client.toBase58(),
                provider: providerPk.toBase58(),
                mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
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
                txSignature
            };
            trackPda(metadata.publicKey);
            saveTransactionMetadata(metadata);
            try {
                const fresh = await refreshFromChain();
                var _fresh_find;
                return (_fresh_find = fresh.find({
                    "useEscrows.useCallback[createEscrow]": (item)=>item.publicKey === metadata.publicKey
                }["useEscrows.useCallback[createEscrow]"])) !== null && _fresh_find !== void 0 ? _fresh_find : metadata;
            } catch (e) {
                persist([
                    metadata,
                    ...escrows.filter({
                        "useEscrows.useCallback[createEscrow]": (item)=>item.publicKey !== metadata.publicKey
                    }["useEscrows.useCallback[createEscrow]"])
                ]);
                return metadata;
            }
        }
    }["useEscrows.useCallback[createEscrow]"], [
        connection,
        ensureProtocolConfig,
        escrows,
        persist,
        program,
        refreshFromChain,
        requireWallet,
        saveTransactionMetadata
    ]);
    const submitDeliverable = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[submitDeliverable]": async (input)=>{
            const client = requireWallet();
            if (!program) throw new Error("Connect your Phantom wallet on Devnet first.");
            const target = escrows.find({
                "useEscrows.useCallback[submitDeliverable].target": (item)=>item.publicKey === input.escrowPublicKey
            }["useEscrows.useCallback[submitDeliverable].target"]);
            if (!target) throw new Error("Escrow not found.");
            if (client.toBase58() !== target.provider) {
                throw new Error("The connected wallet must match the Provider wallet for this escrow.");
            }
            if (target.status !== "Funded" && target.status !== "Submitted") {
                throw new Error("This escrow is not accepting a deliverable submission.");
            }
            const payloadToEncrypt = input.secretNote ? "".concat(input.deliverableUrlOrContent, "\n\n--- Provider Note ---\n").concat(input.secretNote) : input.deliverableUrlOrContent;
            const encrypted = await (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptDeliverable"])(payloadToEncrypt);
            const { padded, keyLen } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["padEncryptedKey64"])(encrypted.rawKeyBytes);
            let ipfsCid = "bafybei".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToHex"])(encrypted.deliverableHash).slice(0, 44));
            try {
                const res = await fetch("/api/ipfs", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        escrowPublicKey: input.escrowPublicKey,
                        encryptedPayload: encrypted.encryptedPayload
                    })
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.cid) ipfsCid = data.cid;
                }
            } catch (e) {
            // IPFS is auxiliary metadata; the escrow state transition below remains on-chain.
            }
            const { pda: configPda } = await ensureProtocolConfig();
            let txSignature;
            try {
                txSignature = await program.methods.submitDeliverable(encrypted.deliverableHash, padded, keyLen).accountsPartial({
                    provider: client,
                    config: configPda,
                    escrowState: new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.publicKey)
                }).rpc({
                    commitment: "confirmed",
                    skipPreflight: true
                });
            } catch (error) {
                throw new Error("Submit deliverable transaction failed on Devnet: ".concat(extractAnchorErrorMessage(error)));
            }
            const metadata = {
                ...target,
                status: "Submitted",
                deliverableHash: Array.from(encrypted.deliverableHash),
                encryptedKey: padded,
                keyLen,
                ipfsCid,
                encryptedPayload: encrypted.encryptedPayload,
                txSignature
            };
            saveTransactionMetadata(metadata);
            try {
                const fresh = await refreshFromChain();
                var _fresh_find;
                return (_fresh_find = fresh.find({
                    "useEscrows.useCallback[submitDeliverable]": (item)=>item.publicKey === target.publicKey
                }["useEscrows.useCallback[submitDeliverable]"])) !== null && _fresh_find !== void 0 ? _fresh_find : metadata;
            } catch (e) {
                persist(escrows.map({
                    "useEscrows.useCallback[submitDeliverable]": (item)=>item.publicKey === target.publicKey ? metadata : item
                }["useEscrows.useCallback[submitDeliverable]"]));
                return metadata;
            }
        }
    }["useEscrows.useCallback[submitDeliverable]"], [
        ensureProtocolConfig,
        escrows,
        persist,
        program,
        refreshFromChain,
        requireWallet,
        saveTransactionMetadata
    ]);
    const approveAndUnlock = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[approveAndUnlock]": async (escrowPublicKey)=>{
            const client = requireWallet();
            if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
            const target = escrows.find({
                "useEscrows.useCallback[approveAndUnlock].target": (item)=>item.publicKey === escrowPublicKey
            }["useEscrows.useCallback[approveAndUnlock].target"]);
            if (!target) throw new Error("Escrow not found.");
            if (client.toBase58() !== target.client) {
                throw new Error("The connected wallet must match the Client wallet for this escrow.");
            }
            const { pda: configPda, config } = await ensureProtocolConfig();
            const escrowPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.publicKey);
            const vaultPda = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPk)[0];
            const providerPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.provider);
            const treasuryPk = asPublicKey(config.treasury);
            if (!treasuryPk) throw new Error("Devnet ProtocolConfig treasury is invalid.");
            const providerUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], providerPk);
            const treasuryUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], treasuryPk);
            const preInstructions = [];
            if (!await connection.getAccountInfo(providerUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(client, providerUsdc, providerPk, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            if (!await connection.getAccountInfo(treasuryUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(client, treasuryUsdc, treasuryPk, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            let txSignature;
            try {
                txSignature = await program.methods.approveAndUnlock().accountsPartial({
                    client,
                    config: configPda,
                    escrowState: escrowPk,
                    escrowVault: vaultPda,
                    providerUsdc,
                    treasuryUsdc,
                    usdcMint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"],
                    tokenProgram: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$constants$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TOKEN_PROGRAM_ID"]
                }).preInstructions(preInstructions).rpc({
                    commitment: "confirmed",
                    skipPreflight: true
                });
            } catch (error) {
                throw new Error("Unlock transaction failed on Devnet: ".concat(extractAnchorErrorMessage(error)));
            }
            const metadata = {
                ...target,
                status: "Completed",
                settledAt: Math.floor(Date.now() / 1000),
                txSignature
            };
            saveTransactionMetadata(metadata);
            try {
                const fresh = await refreshFromChain();
                var _fresh_find;
                return (_fresh_find = fresh.find({
                    "useEscrows.useCallback[approveAndUnlock]": (item)=>item.publicKey === target.publicKey
                }["useEscrows.useCallback[approveAndUnlock]"])) !== null && _fresh_find !== void 0 ? _fresh_find : metadata;
            } catch (e) {
                persist(escrows.map({
                    "useEscrows.useCallback[approveAndUnlock]": (item)=>item.publicKey === target.publicKey ? metadata : item
                }["useEscrows.useCallback[approveAndUnlock]"]));
                return metadata;
            }
        }
    }["useEscrows.useCallback[approveAndUnlock]"], [
        connection,
        ensureProtocolConfig,
        escrows,
        persist,
        program,
        refreshFromChain,
        requireWallet,
        saveTransactionMetadata
    ]);
    const cancelExpiredEscrow = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[cancelExpiredEscrow]": async (escrowPublicKey)=>{
            const client = requireWallet();
            if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
            const target = escrows.find({
                "useEscrows.useCallback[cancelExpiredEscrow].target": (item)=>item.publicKey === escrowPublicKey
            }["useEscrows.useCallback[cancelExpiredEscrow].target"]);
            if (!target) throw new Error("Escrow not found.");
            if (client.toBase58() !== target.client) {
                throw new Error("The connected wallet must match the Client wallet for this escrow.");
            }
            if (Math.floor(Date.now() / 1000) <= target.deadline) {
                throw new Error("Cancellation is available only to the Client after the escrow deadline.");
            }
            const { pda: configPda } = await ensureProtocolConfig();
            const escrowPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.publicKey);
            const vaultPda = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPk)[0];
            const clientUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], client);
            const preInstructions = [];
            if (!await connection.getAccountInfo(clientUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(client, clientUsdc, client, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            let txSignature;
            try {
                txSignature = await program.methods.cancelExpiredEscrow().accountsPartial({
                    client,
                    config: configPda,
                    escrowState: escrowPk,
                    escrowVault: vaultPda,
                    clientUsdc,
                    usdcMint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"],
                    tokenProgram: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$constants$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TOKEN_PROGRAM_ID"]
                }).preInstructions(preInstructions).rpc({
                    commitment: "confirmed",
                    skipPreflight: true
                });
            } catch (error) {
                throw new Error("Cancel transaction failed on Devnet: ".concat(extractAnchorErrorMessage(error)));
            }
            const metadata = {
                ...target,
                status: "Cancelled",
                settledAt: Math.floor(Date.now() / 1000),
                txSignature
            };
            saveTransactionMetadata(metadata);
            try {
                const fresh = await refreshFromChain();
                var _fresh_find;
                return (_fresh_find = fresh.find({
                    "useEscrows.useCallback[cancelExpiredEscrow]": (item)=>item.publicKey === target.publicKey
                }["useEscrows.useCallback[cancelExpiredEscrow]"])) !== null && _fresh_find !== void 0 ? _fresh_find : metadata;
            } catch (e) {
                persist(escrows.map({
                    "useEscrows.useCallback[cancelExpiredEscrow]": (item)=>item.publicKey === target.publicKey ? metadata : item
                }["useEscrows.useCallback[cancelExpiredEscrow]"]));
                return metadata;
            }
        }
    }["useEscrows.useCallback[cancelExpiredEscrow]"], [
        connection,
        ensureProtocolConfig,
        escrows,
        persist,
        program,
        refreshFromChain,
        requireWallet,
        saveTransactionMetadata
    ]);
    const raiseDispute = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[raiseDispute]": async (escrowPublicKey, reason)=>{
            const caller = requireWallet();
            if (!program) throw new Error("Connect your Phantom wallet on Devnet first.");
            const target = escrows.find({
                "useEscrows.useCallback[raiseDispute].target": (item)=>item.publicKey === escrowPublicKey
            }["useEscrows.useCallback[raiseDispute].target"]);
            if (!target) throw new Error("Escrow not found.");
            if (caller.toBase58() !== target.client && caller.toBase58() !== target.provider) {
                throw new Error("The connected wallet must match the Client or Provider wallet for this escrow.");
            }
            if (target.status !== "Submitted") {
                throw new Error("A dispute can only be raised after deliverable submission.");
            }
            let txSignature;
            try {
                txSignature = await program.methods.raiseDispute().accountsPartial({
                    caller,
                    escrowState: new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.publicKey)
                }).rpc({
                    commitment: "confirmed",
                    skipPreflight: true
                });
            } catch (error) {
                throw new Error("Dispute transaction failed on Devnet: ".concat(extractAnchorErrorMessage(error)));
            }
            const metadata = {
                ...target,
                status: "Disputed",
                disputeReason: reason.trim() || "Dispute raised by counterparty.",
                txSignature
            };
            saveTransactionMetadata(metadata);
            try {
                const fresh = await refreshFromChain();
                var _fresh_find;
                return (_fresh_find = fresh.find({
                    "useEscrows.useCallback[raiseDispute]": (item)=>item.publicKey === target.publicKey
                }["useEscrows.useCallback[raiseDispute]"])) !== null && _fresh_find !== void 0 ? _fresh_find : metadata;
            } catch (e) {
                persist(escrows.map({
                    "useEscrows.useCallback[raiseDispute]": (item)=>item.publicKey === target.publicKey ? metadata : item
                }["useEscrows.useCallback[raiseDispute]"]));
                return metadata;
            }
        }
    }["useEscrows.useCallback[raiseDispute]"], [
        escrows,
        persist,
        program,
        refreshFromChain,
        requireWallet,
        saveTransactionMetadata
    ]);
    const requestModifications = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[requestModifications]": async (escrowPublicKey)=>{
            const client = requireWallet();
            const item = escrows.find({
                "useEscrows.useCallback[requestModifications].item": (escrow)=>escrow.publicKey === escrowPublicKey
            }["useEscrows.useCallback[requestModifications].item"]);
            if (!item) throw new Error("Escrow not found.");
            if (client.toBase58() !== item.client) {
                throw new Error("The connected wallet must match the Client wallet for this escrow.");
            }
            if (item.status !== "Submitted") {
                throw new Error("Modifications can only be requested while the deliverable is Submitted.");
            }
            return item;
        }
    }["useEscrows.useCallback[requestModifications]"], [
        escrows,
        requireWallet
    ]);
    const resolveDispute = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[resolveDispute]": async (input)=>{
            const arbitrator = requireWallet();
            if (!program || !connection) throw new Error("Connect your Phantom wallet on Devnet first.");
            const target = escrows.find({
                "useEscrows.useCallback[resolveDispute].target": (item)=>item.publicKey === input.escrowPublicKey
            }["useEscrows.useCallback[resolveDispute].target"]);
            if (!target) throw new Error("Escrow not found.");
            const { pda: configPda, config } = await ensureProtocolConfig();
            const configuredArbitrator = asPublicKey(config.arbitrator);
            if (!configuredArbitrator || !configuredArbitrator.equals(arbitrator)) {
                throw new Error("The connected wallet is not the configured Devnet arbitrator for this escrow.");
            }
            const escrowPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.publicKey);
            const vaultPda = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPk)[0];
            const providerPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.provider);
            const clientPk = new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](target.client);
            const treasuryPk = asPublicKey(config.treasury);
            if (!treasuryPk) throw new Error("Devnet ProtocolConfig treasury is invalid.");
            const rawProviderAward = Math.min(target.amount, Math.max(0, Math.round(input.providerAwardUsdc * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"])));
            const clientRefund = target.amount - rawProviderAward;
            const providerUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], providerPk);
            const clientUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], clientPk);
            const treasuryUsdc = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$state$2f$mint$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAssociatedTokenAddressSync"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"], treasuryPk);
            const preInstructions = [];
            if (!await connection.getAccountInfo(providerUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(arbitrator, providerUsdc, providerPk, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            if (!await connection.getAccountInfo(clientUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(arbitrator, clientUsdc, clientPk, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            if (!await connection.getAccountInfo(treasuryUsdc)) {
                preInstructions.push((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$instructions$2f$associatedTokenAccount$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createAssociatedTokenAccountInstruction"])(arbitrator, treasuryUsdc, treasuryPk, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"]));
            }
            let txSignature;
            try {
                txSignature = await program.methods.resolveDispute(new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__["BN"](rawProviderAward), new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$bn$2e$js$2f$lib$2f$bn$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BN$3e$__["BN"](clientRefund), input.releaseKey).accountsPartial({
                    arbitrator,
                    client: clientPk,
                    config: configPda,
                    escrowState: escrowPk,
                    escrowVault: vaultPda,
                    providerUsdc,
                    clientUsdc,
                    treasuryUsdc,
                    usdcMint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"],
                    tokenProgram: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$node_modules$2f40$solana$2f$spl$2d$token$2f$lib$2f$esm$2f$constants$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TOKEN_PROGRAM_ID"]
                }).preInstructions(preInstructions).rpc({
                    commitment: "confirmed",
                    skipPreflight: true
                });
            } catch (error) {
                throw new Error("Resolve dispute transaction failed on Devnet: ".concat(extractAnchorErrorMessage(error)));
            }
            const fee = Math.floor(rawProviderAward * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTOCOL_FEE_BPS"] / 10_000);
            const metadata = {
                ...target,
                status: "Resolved",
                resolvedProviderAmount: rawProviderAward - fee,
                resolvedClientRefund: clientRefund,
                settledAt: Math.floor(Date.now() / 1000),
                txSignature
            };
            saveTransactionMetadata(metadata);
            try {
                const fresh = await refreshFromChain();
                var _fresh_find;
                return (_fresh_find = fresh.find({
                    "useEscrows.useCallback[resolveDispute]": (item)=>item.publicKey === target.publicKey
                }["useEscrows.useCallback[resolveDispute]"])) !== null && _fresh_find !== void 0 ? _fresh_find : metadata;
            } catch (e) {
                persist(escrows.map({
                    "useEscrows.useCallback[resolveDispute]": (item)=>item.publicKey === target.publicKey ? metadata : item
                }["useEscrows.useCallback[resolveDispute]"]));
                return metadata;
            }
        }
    }["useEscrows.useCallback[resolveDispute]"], [
        connection,
        ensureProtocolConfig,
        escrows,
        persist,
        program,
        refreshFromChain,
        requireWallet,
        saveTransactionMetadata
    ]);
    const resetDemoData = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[resetDemoData]": async ()=>{
            if (!program) {
                persist([]);
                return;
            }
            await refreshFromChain();
        }
    }["useEscrows.useCallback[resetDemoData]"], [
        persist,
        program,
        refreshFromChain
    ]);
    const getEscrowById = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[getEscrowById]": (idOrPubkey)=>escrows.find({
                "useEscrows.useCallback[getEscrowById]": (e)=>e.publicKey === idOrPubkey || e.escrowId === idOrPubkey
            }["useEscrows.useCallback[getEscrowById]"])
    }["useEscrows.useCallback[getEscrowById]"], [
        escrows
    ]);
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
        refreshEscrows: refreshFromChain
    };
}
_s(useEscrows, "lmz0xwBHTKyfAYtchLoDSpPU2z8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStratasurgeProgram"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useProtocolConfig.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useProtocolConfig",
    ()=>useProtocolConfig
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useStratasurgeProgram.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const DEFAULT_CONFIG = {
    authority: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"],
    arbitrator: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_ARBITRATOR_PUBKEY"],
    treasury: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_TREASURY_PUBKEY"],
    feeBps: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTOCOL_FEE_BPS"],
    isPaused: false,
    bump: 255
};
function useProtocolConfig() {
    _s();
    const { program } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStratasurgeProgram"])();
    const [config, setConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(DEFAULT_CONFIG);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isLiveOnChain, setIsLiveOnChain] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [configPda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getProtocolConfigPda"])();
    const refreshConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useProtocolConfig.useCallback[refreshConfig]": async ()=>{
            if (!program) {
                setIsLiveOnChain(false);
                return;
            }
            setLoading(true);
            try {
                var _accountNamespace_protocolConfig;
                const accountNamespace = program.account;
                const fetched = await ((_accountNamespace_protocolConfig = accountNamespace.protocolConfig) === null || _accountNamespace_protocolConfig === void 0 ? void 0 : _accountNamespace_protocolConfig.fetchNullable(configPda));
                if (fetched) {
                    var _fetched_feeBps, _fetched_bump;
                    setConfig({
                        authority: String(fetched.authority),
                        arbitrator: String(fetched.arbitrator),
                        treasury: String(fetched.treasury),
                        feeBps: Number((_fetched_feeBps = fetched.feeBps) !== null && _fetched_feeBps !== void 0 ? _fetched_feeBps : __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTOCOL_FEE_BPS"]),
                        isPaused: Boolean(fetched.isPaused),
                        bump: Number((_fetched_bump = fetched.bump) !== null && _fetched_bump !== void 0 ? _fetched_bump : 255)
                    });
                    setIsLiveOnChain(true);
                } else {
                    setIsLiveOnChain(false);
                }
            } catch (e) {
                setIsLiveOnChain(false);
            } finally{
                setLoading(false);
            }
        }
    }["useProtocolConfig.useCallback[refreshConfig]"], [
        program,
        configPda
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useProtocolConfig.useEffect": ()=>{
            void refreshConfig();
        }
    }["useProtocolConfig.useEffect"], [
        refreshConfig
    ]);
    return {
        config,
        configPda: configPda.toBase58(),
        loading,
        isLiveOnChain,
        refreshConfig
    };
}
_s(useProtocolConfig, "tvfYi4yjsq98X1k3Kkwf4+5477c=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStratasurgeProgram"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Card",
    ()=>Card
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
function Card(param) {
    let { elevated = false, interactive = false, className = "", style, children, ...props } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        style: {
            backgroundColor: elevated ? "var(--ss-surface-elevated)" : "var(--ss-surface)",
            borderColor: "var(--ss-border)",
            ...style
        },
        className: "rounded-xl border backdrop-blur-md ss-card-shadow ".concat(interactive ? "ss-card-shadow-interactive ss-tactile hover:border-[var(--ss-accent-cyan)]" : "", " ").concat(className),
        ...props,
        children: children
    }, void 0, false, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx",
        lineNumber: 17,
        columnNumber: 5
    }, this);
}
_c = Card;
var _c;
__turbopack_context__.k.register(_c, "Card");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Button.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Button",
    ()=>Button
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
const variantClasses = {
    primary: "bg-[var(--ss-btn-primary-bg)] text-[var(--ss-btn-primary-text)] font-semibold hover:opacity-90 border border-transparent shadow-sm",
    secondary: "bg-[var(--ss-surface-elevated)] text-[var(--ss-text-primary)] hover:border-[var(--ss-accent-cyan)] border border-[var(--ss-border)]",
    outline: "bg-transparent text-[var(--ss-text-primary)] hover:bg-[var(--ss-surface)] border border-[var(--ss-border)] hover:border-[var(--ss-accent-cyan)]",
    danger: "bg-[#EF4444]/15 text-[#EF4444] hover:bg-[#EF4444]/25 border border-[#EF4444]/40",
    ghost: "bg-transparent text-[var(--ss-text-secondary)] hover:text-[var(--ss-text-primary)] hover:bg-[var(--ss-surface)] border border-transparent"
};
const sizeClasses = {
    sm: "h-8 px-3 text-xs rounded-md gap-1.5",
    md: "h-10 px-4 text-sm rounded-lg gap-2",
    lg: "h-11 px-6 text-sm rounded-lg gap-2"
};
function Button(param) {
    let { variant = "primary", size = "md", loading = false, disabled, className = "", children, ...props } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        disabled: disabled || loading,
        className: "inline-flex items-center justify-center font-medium ss-tactile transition-all duration-180 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ".concat(variantClasses[variant], " ").concat(sizeClasses[size], " ").concat(className),
        ...props,
        children: [
            loading && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent",
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Button.tsx",
                lineNumber: 47,
                columnNumber: 9
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Button.tsx",
        lineNumber: 41,
        columnNumber: 5
    }, this);
}
_c = Button;
var _c;
__turbopack_context__.k.register(_c, "Button");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Input",
    ()=>Input
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
function Input(param) {
    let { label, hint, error, mono = false, rightAddon, className = "", id, ...props } = param;
    const inputId = id !== null && id !== void 0 ? id : label === null || label === void 0 ? void 0 : label.toLowerCase().replace(/\s+/g, "-");
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-1.5",
        children: [
            label && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                htmlFor: inputId,
                className: "block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80",
                children: label
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
                lineNumber: 26,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative flex items-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        id: inputId,
                        className: "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 ss-tactile transition-colors focus:outline-none focus:ring-2 ".concat(error ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/25" : "border-[#3BA7F2]/35 focus:border-[#3BA7F2] focus:ring-[#3BA7F2]/25", " ").concat(mono ? "font-mono tabular-nums" : "", " ").concat(rightAddon ? "pr-24" : "", " ").concat(className),
                        ...props
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
                        lineNumber: 34,
                        columnNumber: 9
                    }, this),
                    rightAddon && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "absolute right-2.5 flex items-center",
                        children: rightAddon
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
                        lineNumber: 46,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
                lineNumber: 33,
                columnNumber: 7
            }, this),
            error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-xs text-[#DC2626]",
                children: error
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
                lineNumber: 50,
                columnNumber: 9
            }, this) : hint ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-xs text-[#476C9B]",
                children: hint
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
                lineNumber: 52,
                columnNumber: 9
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx",
        lineNumber: 24,
        columnNumber: 5
    }, this);
}
_c = Input;
var _c;
__turbopack_context__.k.register(_c, "Input");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CreateEscrowForm",
    ()=>CreateEscrowForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/wallet-adapter-react/lib/esm/useWallet.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/shield.js [app-client] (ecmascript) <export default as Shield>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/arrow-right.js [app-client] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$context$2f$FxRateContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/context/FxRateContext.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
function CreateEscrowForm(param) {
    let { onCreate, onChangePreview } = param;
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const { publicKey } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWallet"])();
    const { usdcInrRate } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$context$2f$FxRateContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFxRate"])();
    const [provider, setProvider] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"]);
    const [title, setTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [description, setDescription] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [currencyMode, setCurrencyMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("USDC");
    const [rawInputAmount, setRawInputAmount] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("1500");
    const [deadlineDays, setDeadlineDays] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("7");
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const numericAmount = Number(rawInputAmount) || 0;
    const amountUsdc = currencyMode === "USDC" ? numericAmount : numericAmount / usdcInrRate;
    const notifyPreview = (nextProvider, nextTitle, nextUsdc, nextDays)=>{
        onChangePreview === null || onChangePreview === void 0 ? void 0 : onChangePreview({
            provider: nextProvider,
            title: nextTitle,
            amountUsdc: nextUsdc,
            deadlineDays: nextDays
        });
    };
    const handleToggleCurrency = ()=>{
        if (currencyMode === "USDC") {
            setCurrencyMode("INR");
            setRawInputAmount((amountUsdc * usdcInrRate).toFixed(2));
        } else {
            setCurrencyMode("USDC");
            setRawInputAmount(amountUsdc.toFixed(2));
        }
    };
    const handleSubmit = async (e)=>{
        e.preventDefault();
        setError(null);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(provider)) {
            setError("Enter a valid Solana base58 public key for the Provider.");
            return;
        }
        if (publicKey && provider.trim() === publicKey.toBase58()) {
            setError("Provider (Payee) wallet must be different from your connected Client (Payer) wallet");
            return;
        }
        if (!title.trim()) {
            setError("Enter a milestone title.");
            return;
        }
        if (amountUsdc <= 0) {
            setError("Escrow amount must be greater than 0 USDC.");
            return;
        }
        const days = Math.max(1, Number(deadlineDays) || 7);
        const deadlineTimestamp = Math.floor(Date.now() / 1000) + days * 86400;
        setSubmitting(true);
        try {
            const created = await onCreate({
                provider: provider.trim(),
                title: title.trim(),
                description: description.trim() || "Atomic Access-Gate milestone deliverable protected by StrataSurge.",
                amountUsdc,
                deadlineTimestamp
            });
            router.push("/escrow/".concat(created.publicKey));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create escrow.");
        } finally{
            setSubmitting(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
        elevated: true,
        className: "p-6",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
            onSubmit: handleSubmit,
            className: "space-y-5",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center justify-between border-b border-[#3BA7F2]/20 pb-4",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-8 w-8 items-center justify-center rounded-lg bg-[#7FE7D6]/45 text-[#0B3D91]",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__["Shield"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 122,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                lineNumber: 121,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        className: "text-base font-semibold text-[#0B3D91]",
                                        children: "Milestone Parameters"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                        lineNumber: 125,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-[#476C9B]",
                                        children: "Lock USDC into a program-derived vault PDA."
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                        lineNumber: 128,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                lineNumber: 124,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                        lineNumber: 120,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 119,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                    label: "Provider Wallet Address (Payee)",
                    value: provider,
                    onChange: (e)=>{
                        setProvider(e.target.value);
                        notifyPreview(e.target.value, title, amountUsdc, Number(deadlineDays) || 7);
                    },
                    placeholder: "Solana base58 public key",
                    mono: true,
                    hint: "Only this address can submit the encrypted deliverable hash & claim settlement."
                }, void 0, false, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 135,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                    label: "Milestone Title",
                    value: title,
                    onChange: (e)=>{
                        setTitle(e.target.value);
                        notifyPreview(provider, e.target.value, amountUsdc, Number(deadlineDays) || 7);
                    },
                    placeholder: "e.g., Smart Contract Security Audit & Formal Verification"
                }, void 0, false, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 152,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-1.5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            htmlFor: "milestone-desc",
                            className: "block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80",
                            children: "Deliverable Acceptance Criteria"
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 168,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                            id: "milestone-desc",
                            rows: 3,
                            value: description,
                            onChange: (e)=>setDescription(e.target.value),
                            placeholder: "Specify exact deliverables, repository commit, or encrypted artifact format...",
                            className: "w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 focus:border-[#3BA7F2] focus:outline-none focus:ring-2 focus:ring-[#3BA7F2]/25"
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 174,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 167,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "grid gap-4 sm:grid-cols-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                            label: "Escrow Amount (".concat(currencyMode, ")"),
                            type: "number",
                            step: "0.01",
                            min: "0.01",
                            mono: true,
                            value: rawInputAmount,
                            onChange: (e)=>{
                                setRawInputAmount(e.target.value);
                                const val = Number(e.target.value) || 0;
                                const nextUsdc = currencyMode === "USDC" ? val : val / usdcInrRate;
                                notifyPreview(provider, title, nextUsdc, Number(deadlineDays) || 7);
                            },
                            rightAddon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleToggleCurrency,
                                className: "ss-tactile rounded border border-[#3BA7F2]/40 bg-[#E8F6FF] px-2 py-1 font-mono text-[11px] font-semibold text-[#0B3D91] hover:border-[#3BA7F2] cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3BA7F2]/35",
                                children: currencyMode === "USDC" ? "Switch INR" : "Switch USDC"
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                lineNumber: 205,
                                columnNumber: 15
                            }, void 0),
                            hint: currencyMode === "USDC" ? "≈ ₹".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromUsdc"])(amountUsdc, usdcInrRate), " INR (Customer pays ₹0 extra fee)") : "≈ ".concat(amountUsdc.toFixed(2), " USDC (Customer pays ₹0 extra fee)")
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 185,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                            label: "Deadline (Days from Lock)",
                            type: "number",
                            min: "1",
                            max: "365",
                            mono: true,
                            value: deadlineDays,
                            onChange: (e)=>{
                                setDeadlineDays(e.target.value);
                                notifyPreview(provider, title, amountUsdc, Number(e.target.value) || 7);
                            },
                            hint: "Auto-refundable to Client if Provider misses deadline."
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 220,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 184,
                    columnNumber: 9
                }, this),
                error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs text-[#DC2626]",
                    children: error
                }, void 0, false, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 241,
                    columnNumber: 11
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                    type: "submit",
                    size: "lg",
                    loading: submitting,
                    className: "w-full",
                    children: [
                        "Lock ",
                        amountUsdc.toFixed(2),
                        " USDC in Atomic Vault",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 253,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 246,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
            lineNumber: 118,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
        lineNumber: 117,
        columnNumber: 5
    }, this);
}
_s(CreateEscrowForm, "Wx04hFHZeqs2MfhsuOgNIhe35GA=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWallet"],
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$context$2f$FxRateContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFxRate"]
    ];
});
_c = CreateEscrowForm;
var _c;
__turbopack_context__.k.register(_c, "CreateEscrowForm");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>NewEscrowPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/arrow-left.js [app-client] (ecmascript) <export default as ArrowLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/receipt.js [app-client] (ecmascript) <export default as Receipt>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/shield.js [app-client] (ecmascript) <export default as Shield>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useEscrows.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useProtocolConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useProtocolConfig.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$context$2f$FxRateContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/context/FxRateContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$CreateEscrowForm$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
function NewEscrowPage() {
    _s();
    const { activeWallet, createEscrow } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEscrows"])();
    const { usdcInrRate } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$context$2f$FxRateContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFxRate"])();
    const { config } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useProtocolConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useProtocolConfig"])();
    const [preview, setPreview] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        provider: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"],
        title: "New Milestone Vault",
        amountUsdc: 1500,
        deadlineDays: 7
    });
    const breakdown = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "NewEscrowPage.useMemo[breakdown]": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["calculateFeeBreakdown"])(preview.amountUsdc, config.feeBps)
    }["NewEscrowPage.useMemo[breakdown]"], [
        preview.amountUsdc,
        config.feeBps
    ]);
    const derivedPda = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "NewEscrowPage.useMemo[derivedPda]": ()=>{
            const clientPk = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(activeWallet);
            if (!clientPk) return "Invalid client key";
            const [pda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getEscrowStatePda"])(clientPk, 1005);
            return pda.toBase58();
        }
    }["NewEscrowPage.useMemo[derivedPda]"], [
        activeWallet
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "ss-operational-view mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-3",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    href: "/dashboard",
                    className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E4E8C] hover:text-[#0B3D91]",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__["ArrowLeft"], {
                            className: "h-3.5 w-3.5"
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                            lineNumber: 50,
                            columnNumber: 11
                        }, this),
                        "Back to Dashboard"
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                    lineNumber: 46,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 45,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-bold tracking-tight text-[#0B3D91]",
                        children: "Create Atomic Escrow Vault"
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 56,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-1 text-sm text-[#1E4E8C]",
                        children: "Deposit USDC into an on-chain PDA. Customer pays ₹0 extra fee; protocol fee is deducted from Provider settlement only upon release."
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 59,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 55,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-8 lg:grid-cols-12",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-7",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$CreateEscrowForm$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CreateEscrowForm"], {
                            onCreate: createEscrow,
                            onChangePreview: setPreview
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                            lineNumber: 67,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 66,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-5 space-y-5 lg:sticky lg:top-24 lg:self-start",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
                                elevated: true,
                                className: "p-6 space-y-5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between border-b border-[#3BA7F2]/20 pb-4",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"], {
                                                        className: "h-4 w-4 text-[#3BA7F2]"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 78,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                        className: "text-sm font-semibold text-[#0B3D91]",
                                                        children: "Atomic Escrow Breakdown & Fee Receipt"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 79,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 77,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "rounded bg-[#7FE7D6]/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B3D91]",
                                                children: "LIVE PREVIEW"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 83,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 76,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-3 text-sm",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#1E4E8C]",
                                                        children: "Customer Locks"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 90,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "text-right font-mono tabular-nums",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "font-semibold text-[#0B3D91]",
                                                                children: [
                                                                    breakdown.customerPaysUsdc.toFixed(2),
                                                                    " USDC"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 92,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-xs text-[#476C9B]",
                                                                children: [
                                                                    "≈ ₹",
                                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromUsdc"])(breakdown.customerPaysUsdc, usdcInrRate),
                                                                    " INR"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 95,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 91,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 89,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#1E4E8C]",
                                                        children: "Customer Extra Fee"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 102,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono text-xs font-semibold text-[#0B3D91] bg-[#7FE7D6]/40 px-2 py-0.5 rounded tabular-nums",
                                                        children: "₹0.00 (0.00%)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 103,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 101,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "border-t border-dashed border-[#3BA7F2]/25 my-2"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 108,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#1E4E8C]",
                                                        children: [
                                                            "Protocol Fee (",
                                                            breakdown.feePercent,
                                                            "%)"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 111,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "text-right font-mono tabular-nums",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-xs font-semibold text-[#B45309]",
                                                                children: [
                                                                    "-",
                                                                    breakdown.protocolFeeUsdc.toFixed(2),
                                                                    " USDC"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 115,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-[11px] text-[#476C9B]",
                                                                children: "Deducted from Provider"
                                                            }, void 0, false, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 118,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 114,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 110,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/25 px-3.5 py-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-xs font-semibold uppercase tracking-wider text-[#0B3D91]",
                                                        children: "Provider Net Settlement"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 125,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "text-right font-mono tabular-nums",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-base font-bold text-[#0B3D91]",
                                                                children: [
                                                                    breakdown.providerReceivesUsdc.toFixed(2),
                                                                    " USDC"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 129,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-xs font-medium text-[#1E4E8C]",
                                                                children: [
                                                                    "≈ ₹",
                                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromUsdc"])(breakdown.providerReceivesUsdc, usdcInrRate),
                                                                    " INR"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 132,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 128,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 124,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 88,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-2 rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 p-3.5 text-xs",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#476C9B]",
                                                        children: "Client (Signer)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 141,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono text-[#0B3D91]",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["shortenAddress"])(activeWallet, 6)
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 142,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 140,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#476C9B]",
                                                        children: "Provider"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 147,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono text-[#0B3D91]",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["shortenAddress"])(preview.provider, 6)
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 148,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 146,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#476C9B]",
                                                        children: "Preview Escrow PDA"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 153,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono font-semibold text-[#3BA7F2]",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["shortenAddress"])(derivedPda, 6)
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 154,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 152,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[#476C9B]",
                                                        children: "Expiration Window"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 159,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono text-[#0B3D91] tabular-nums",
                                                        children: [
                                                            preview.deadlineDays,
                                                            " days"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 160,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 158,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 139,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-start gap-2 text-xs text-[#476C9B]",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                className: "mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3BA7F2]"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 167,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Zero custody risk: Vault PDA only releases funds upon Client approval, Arbitrator resolution, or deadline expiry refund."
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 168,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 166,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                lineNumber: 75,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
                                elevated: true,
                                className: "p-4 flex items-center gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__["Shield"], {
                                        className: "h-5 w-5 shrink-0 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 176,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-[#1E4E8C]",
                                        children: "Once funded, share the Escrow URL with your Provider so they can encrypt and commit the deliverable hash."
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 177,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                lineNumber: 175,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 74,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 65,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
        lineNumber: 44,
        columnNumber: 5
    }, this);
}
_s(NewEscrowPage, "7cuazqRPTFU8L6snYH6P0biWUTc=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEscrows"],
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$context$2f$FxRateContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFxRate"],
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useProtocolConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useProtocolConfig"]
    ];
});
_c = NewEscrowPage;
var _c;
__turbopack_context__.k.register(_c, "NewEscrowPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_gemini_antigravity_scratch_stratasurge_app_src_dec3351e._.js.map