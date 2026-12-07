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

__turbopack_context__.v(JSON.parse("{\"address\":\"StRaTa1111111111111111111111111111111111111\",\"metadata\":{\"name\":\"stratasurge\",\"version\":\"0.1.0\",\"spec\":\"0.1.0\",\"description\":\"StrataSurge - Atomic Milestone Escrow & Settlement Protocol on Solana\"},\"instructions\":[{\"name\":\"approve_and_unlock\",\"discriminator\":[49,160,235,10,26,72,97,19],\"accounts\":[{\"name\":\"client\",\"writable\":true,\"signer\":true,\"relations\":[\"escrow_state\"]},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"client\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"provider_usdc\",\"writable\":true},{\"name\":\"treasury_usdc\",\"writable\":true},{\"name\":\"usdc_mint\"},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"}],\"args\":[]},{\"name\":\"cancel_expired_escrow\",\"discriminator\":[8,72,226,3,6,98,149,91],\"accounts\":[{\"name\":\"client\",\"writable\":true,\"signer\":true,\"relations\":[\"escrow_state\"]},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"client\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"client_usdc\",\"writable\":true},{\"name\":\"usdc_mint\"},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"}],\"args\":[]},{\"name\":\"create_escrow\",\"discriminator\":[253,215,165,116,36,108,68,80],\"accounts\":[{\"name\":\"client\",\"writable\":true,\"signer\":true},{\"name\":\"provider\"},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"usdc_mint\"},{\"name\":\"client_usdc\",\"writable\":true},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"client\"},{\"kind\":\"arg\",\"path\":\"escrow_id\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"},{\"name\":\"system_program\",\"address\":\"11111111111111111111111111111111\"},{\"name\":\"rent\",\"address\":\"SysvarRent111111111111111111111111111111111\"}],\"args\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"amount\",\"type\":\"u64\"},{\"name\":\"deadline\",\"type\":\"i64\"}]},{\"name\":\"initialize_config\",\"discriminator\":[208,127,21,1,194,190,196,70],\"accounts\":[{\"name\":\"admin\",\"writable\":true,\"signer\":true},{\"name\":\"arbitrator\"},{\"name\":\"treasury\"},{\"name\":\"usdc_mint\"},{\"name\":\"config\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"system_program\",\"address\":\"11111111111111111111111111111111\"}],\"args\":[{\"name\":\"fee_bps\",\"type\":\"u16\"}]},{\"name\":\"raise_dispute\",\"discriminator\":[41,243,1,51,150,95,246,73],\"accounts\":[{\"name\":\"caller\",\"signer\":true},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"escrow_state.client\",\"account\":\"EscrowState\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}}],\"args\":[]},{\"name\":\"resolve_dispute\",\"discriminator\":[231,6,202,6,96,103,12,230],\"accounts\":[{\"name\":\"arbitrator\",\"signer\":true,\"relations\":[\"config\"]},{\"name\":\"client\",\"writable\":true},{\"name\":\"config\",\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"escrow_state.client\",\"account\":\"EscrowState\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}},{\"name\":\"escrow_vault\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[118,97,117,108,116]},{\"kind\":\"account\",\"path\":\"escrow_state\"}]}},{\"name\":\"provider_usdc\",\"writable\":true},{\"name\":\"client_usdc\",\"writable\":true},{\"name\":\"treasury_usdc\",\"writable\":true},{\"name\":\"usdc_mint\"},{\"name\":\"token_program\",\"address\":\"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA\"}],\"args\":[{\"name\":\"provider_award\",\"type\":\"u64\"},{\"name\":\"client_refund\",\"type\":\"u64\"},{\"name\":\"release_key\",\"type\":\"bool\"}]},{\"name\":\"submit_deliverable\",\"discriminator\":[38,137,64,44,237,11,125,101],\"accounts\":[{\"name\":\"provider\",\"signer\":true,\"relations\":[\"escrow_state\"]},{\"name\":\"escrow_state\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[101,115,99,114,111,119]},{\"kind\":\"account\",\"path\":\"escrow_state.client\",\"account\":\"EscrowState\"},{\"kind\":\"account\",\"path\":\"escrow_state.escrow_id\",\"account\":\"EscrowState\"}]}}],\"args\":[{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"}]},{\"name\":\"update_config\",\"discriminator\":[29,158,252,191,10,83,219,99],\"accounts\":[{\"name\":\"admin\",\"signer\":true,\"relations\":[\"config\"]},{\"name\":\"config\",\"writable\":true,\"pda\":{\"seeds\":[{\"kind\":\"const\",\"value\":[99,111,110,102,105,103]}]}}],\"args\":[{\"name\":\"new_fee_bps\",\"type\":{\"option\":\"u16\"}},{\"name\":\"new_arbitrator\",\"type\":{\"option\":\"pubkey\"}},{\"name\":\"paused\",\"type\":{\"option\":\"bool\"}}]}],\"accounts\":[{\"name\":\"EscrowState\",\"discriminator\":[19,90,148,111,55,130,229,108]},{\"name\":\"ProtocolConfig\",\"discriminator\":[207,91,250,28,152,179,215,209]}],\"events\":[{\"name\":\"DeliverableSubmitted\",\"discriminator\":[128,198,110,44,67,73,255,99]},{\"name\":\"DeliverableUnlocked\",\"discriminator\":[37,33,172,74,247,90,183,49]},{\"name\":\"DisputeRaised\",\"discriminator\":[246,167,109,37,142,45,38,176]},{\"name\":\"DisputeResolved\",\"discriminator\":[121,64,249,153,139,128,236,187]},{\"name\":\"EscrowCancelled\",\"discriminator\":[98,241,195,122,213,0,162,161]},{\"name\":\"EscrowCreated\",\"discriminator\":[70,127,105,102,92,97,7,173]}],\"errors\":[{\"code\":6000,\"name\":\"FeeExceedsMaximum\",\"msg\":\"Protocol fee cannot exceed 1000 basis points (10%).\"},{\"code\":6001,\"name\":\"UnauthorizedAdmin\",\"msg\":\"Only the recorded protocol admin can perform this action.\"},{\"code\":6002,\"name\":\"ZeroDepositAmount\",\"msg\":\"Escrow deposit amount must be greater than zero.\"},{\"code\":6003,\"name\":\"InvalidDeadline\",\"msg\":\"Escrow deadline must be strictly in the future.\"},{\"code\":6004,\"name\":\"SelfEscrowNotAllowed\",\"msg\":\"Client and provider cannot be the same wallet.\"},{\"code\":6005,\"name\":\"ProtocolPaused\",\"msg\":\"Protocol is currently paused for new escrows.\"},{\"code\":6006,\"name\":\"UnauthorizedProvider\",\"msg\":\"Only the assigned provider can submit a deliverable.\"},{\"code\":6007,\"name\":\"InvalidEscrowStatus\",\"msg\":\"Escrow is not in the required status for this action.\"},{\"code\":6008,\"name\":\"DeadlineExpired\",\"msg\":\"The deadline for submitting this deliverable has passed.\"},{\"code\":6009,\"name\":\"EmptyDeliverablePayload\",\"msg\":\"Deliverable hash and encrypted key cannot be empty.\"},{\"code\":6010,\"name\":\"UnauthorizedClient\",\"msg\":\"Only the escrow client can perform this action.\"},{\"code\":6011,\"name\":\"DeadlineNotReachedOrInvalidStatus\",\"msg\":\"Deadline has not passed yet or escrow is not in Funded status.\"},{\"code\":6012,\"name\":\"UnauthorizedDisputeParty\",\"msg\":\"Only the escrow client or assigned provider can raise a dispute.\"},{\"code\":6013,\"name\":\"UnauthorizedArbitrator\",\"msg\":\"Only the designated protocol arbitrator can resolve disputes.\"},{\"code\":6014,\"name\":\"InvalidDisputeResolution\",\"msg\":\"Invalid dispute resolution status or payout split sum mismatch.\"},{\"code\":6015,\"name\":\"MathOverflow\",\"msg\":\"Arithmetic overflow occurred during fee calculation.\"}],\"types\":[{\"name\":\"DeliverableSubmitted\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}}]}},{\"name\":\"DeliverableUnlocked\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"net_payout\",\"type\":\"u64\"},{\"name\":\"protocol_fee\",\"type\":\"u64\"},{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"}]}},{\"name\":\"DisputeRaised\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"raised_by\",\"type\":\"pubkey\"}]}},{\"name\":\"DisputeResolved\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"provider_payout\",\"type\":\"u64\"},{\"name\":\"client_refund\",\"type\":\"u64\"},{\"name\":\"protocol_fee\",\"type\":\"u64\"},{\"name\":\"key_released\",\"type\":\"bool\"},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"}]}},{\"name\":\"EscrowCancelled\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"refunded_amount\",\"type\":\"u64\"}]}},{\"name\":\"EscrowCreated\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"amount\",\"type\":\"u64\"},{\"name\":\"deadline\",\"type\":\"i64\"}]}},{\"name\":\"EscrowState\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"escrow_id\",\"type\":\"u64\"},{\"name\":\"client\",\"type\":\"pubkey\"},{\"name\":\"provider\",\"type\":\"pubkey\"},{\"name\":\"amount\",\"type\":\"u64\"},{\"name\":\"deadline\",\"type\":\"i64\"},{\"name\":\"status\",\"type\":{\"defined\":{\"name\":\"EscrowStatus\"}}},{\"name\":\"deliverable_hash\",\"type\":{\"array\":[\"u8\",32]}},{\"name\":\"encrypted_key\",\"type\":{\"array\":[\"u8\",64]}},{\"name\":\"key_len\",\"type\":\"u8\"},{\"name\":\"bump\",\"type\":\"u8\"},{\"name\":\"vault_bump\",\"type\":\"u8\"}]}},{\"name\":\"EscrowStatus\",\"type\":{\"kind\":\"enum\",\"variants\":[{\"name\":\"Funded\"},{\"name\":\"Submitted\"},{\"name\":\"Completed\"},{\"name\":\"Cancelled\"},{\"name\":\"Disputed\"},{\"name\":\"Resolved\"}]}},{\"name\":\"ProtocolConfig\",\"type\":{\"kind\":\"struct\",\"fields\":[{\"name\":\"admin\",\"type\":\"pubkey\"},{\"name\":\"arbitrator\",\"type\":\"pubkey\"},{\"name\":\"treasury\",\"type\":\"pubkey\"},{\"name\":\"usdc_mint\",\"type\":\"pubkey\"},{\"name\":\"fee_bps\",\"type\":\"u16\"},{\"name\":\"paused\",\"type\":\"bool\"},{\"name\":\"bump\",\"type\":\"u8\"}]}}]}"));}),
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
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$idl$2f$stratasurge$2e$json__$28$json$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/idl/stratasurge.json (json)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
function useStratasurgeProgram() {
    _s();
    const { connection } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useConnection$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useConnection"])();
    const wallet = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$wallet$2d$adapter$2d$react$2f$lib$2f$esm$2f$useAnchorWallet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAnchorWallet"])();
    const provider = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useStratasurgeProgram.useMemo[provider]": ()=>{
            if (!wallet) return null;
            return new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$coral$2d$xyz$2f$anchor$2f$dist$2f$browser$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["AnchorProvider"](connection, wallet, {
                preflightCommitment: "confirmed"
            });
        }
    }["useStratasurgeProgram.useMemo[provider]"], [
        connection,
        wallet
    ]);
    const program = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useStratasurgeProgram.useMemo[program]": ()=>{
            if (!provider) return null;
            try {
                return new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$coral$2d$xyz$2f$anchor$2f$dist$2f$browser$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["Program"](__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$idl$2f$stratasurge$2e$json__$28$json$29$__["default"], provider);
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
_s(useStratasurgeProgram, "Liyaep5XkY4mpL3IvJmNvI3y+z4=", false, function() {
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
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/@solana/web3.js/lib/index.browser.esm.js [app-client] (ecmascript)");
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
const STORAGE_KEY = "stratasurge_escrows_v1";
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
function useEscrows() {
    var _wallet_publicKey;
    _s();
    const { wallet, isConnected } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStratasurgeProgram"])();
    const [escrows, setEscrows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useEscrows.useEffect": ()=>{
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        setEscrows(parsed);
                        setLoading(false);
                        return;
                    }
                }
            } catch (e) {
            // Fallback to seed data
            }
            const seeded = createSeedEscrows();
            setEscrows(seeded);
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
            } catch (e) {
            // Ignore storage quota issues
            }
            setLoading(false);
        }
    }["useEscrows.useEffect"], []);
    const persist = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[persist]": (next)=>{
            setEscrows(next);
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch (e) {
            // Ignore storage quota issues
            }
        }
    }["useEscrows.useCallback[persist]"], []);
    var _wallet_publicKey_toBase58;
    const activeWallet = (_wallet_publicKey_toBase58 = wallet === null || wallet === void 0 ? void 0 : (_wallet_publicKey = wallet.publicKey) === null || _wallet_publicKey === void 0 ? void 0 : _wallet_publicKey.toBase58()) !== null && _wallet_publicKey_toBase58 !== void 0 ? _wallet_publicKey_toBase58 : __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"];
    const createEscrow = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[createEscrow]": async (input)=>{
            var _wallet_publicKey;
            const clientPubkey = (_wallet_publicKey = wallet === null || wallet === void 0 ? void 0 : wallet.publicKey) !== null && _wallet_publicKey !== void 0 ? _wallet_publicKey : new __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f40$solana$2f$web3$2e$js$2f$lib$2f$index$2e$browser$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PublicKey"](__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"]);
            const providerPk = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(input.provider);
            if (!providerPk) {
                throw new Error("Invalid provider Solana public key.");
            }
            const escrowIdNum = Math.floor(1000 + Math.random() * 900000);
            const [escrowPda, bump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getEscrowStatePda"])(clientPubkey, escrowIdNum);
            const [, vaultBump] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPda);
            const newEscrow = {
                publicKey: escrowPda.toBase58(),
                escrowId: String(escrowIdNum),
                client: clientPubkey.toBase58(),
                provider: providerPk.toBase58(),
                mint: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_MINT"].toBase58(),
                amount: Math.round(input.amountUsdc * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"]),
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
                txSignature: "ss".concat(Date.now().toString(36), "Create").concat(escrowIdNum)
            };
            persist([
                newEscrow,
                ...escrows
            ]);
            return newEscrow;
        }
    }["useEscrows.useCallback[createEscrow]"], [
        escrows,
        persist,
        wallet
    ]);
    const submitDeliverable = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[submitDeliverable]": async (input)=>{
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
            // Offline / local fallback keeps deterministic CID
            }
            let updated = null;
            const next = escrows.map({
                "useEscrows.useCallback[submitDeliverable].next": (item)=>{
                    if (item.publicKey !== input.escrowPublicKey) return item;
                    updated = {
                        ...item,
                        status: "Submitted",
                        deliverableHash: encrypted.deliverableHash,
                        encryptedKey: padded,
                        keyLen,
                        ipfsCid,
                        encryptedPayload: encrypted.encryptedPayload,
                        txSignature: "ss".concat(Date.now().toString(36), "Submit")
                    };
                    return updated;
                }
            }["useEscrows.useCallback[submitDeliverable].next"]);
            if (!updated) throw new Error("Escrow not found.");
            persist(next);
            return updated;
        }
    }["useEscrows.useCallback[submitDeliverable]"], [
        escrows,
        persist
    ]);
    const approveAndUnlock = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[approveAndUnlock]": async (escrowPublicKey)=>{
            let updated = null;
            const next = escrows.map({
                "useEscrows.useCallback[approveAndUnlock].next": (item)=>{
                    if (item.publicKey !== escrowPublicKey) return item;
                    updated = {
                        ...item,
                        status: "Completed",
                        settledAt: Math.floor(Date.now() / 1000),
                        txSignature: "ss".concat(Date.now().toString(36), "Unlock")
                    };
                    return updated;
                }
            }["useEscrows.useCallback[approveAndUnlock].next"]);
            if (!updated) throw new Error("Escrow not found.");
            persist(next);
            return updated;
        }
    }["useEscrows.useCallback[approveAndUnlock]"], [
        escrows,
        persist
    ]);
    const cancelExpiredEscrow = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[cancelExpiredEscrow]": async (escrowPublicKey)=>{
            let updated = null;
            const next = escrows.map({
                "useEscrows.useCallback[cancelExpiredEscrow].next": (item)=>{
                    if (item.publicKey !== escrowPublicKey) return item;
                    updated = {
                        ...item,
                        status: "Cancelled",
                        settledAt: Math.floor(Date.now() / 1000),
                        txSignature: "ss".concat(Date.now().toString(36), "Cancel")
                    };
                    return updated;
                }
            }["useEscrows.useCallback[cancelExpiredEscrow].next"]);
            if (!updated) throw new Error("Escrow not found.");
            persist(next);
            return updated;
        }
    }["useEscrows.useCallback[cancelExpiredEscrow]"], [
        escrows,
        persist
    ]);
    const raiseDispute = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[raiseDispute]": async (escrowPublicKey, reason)=>{
            let updated = null;
            const next = escrows.map({
                "useEscrows.useCallback[raiseDispute].next": (item)=>{
                    if (item.publicKey !== escrowPublicKey) return item;
                    updated = {
                        ...item,
                        status: "Disputed",
                        disputeReason: reason.trim() || "Dispute raised by counterparty.",
                        txSignature: "ss".concat(Date.now().toString(36), "Dispute")
                    };
                    return updated;
                }
            }["useEscrows.useCallback[raiseDispute].next"]);
            if (!updated) throw new Error("Escrow not found.");
            persist(next);
            return updated;
        }
    }["useEscrows.useCallback[raiseDispute]"], [
        escrows,
        persist
    ]);
    const resolveDispute = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[resolveDispute]": async (input)=>{
            let updated = null;
            const next = escrows.map({
                "useEscrows.useCallback[resolveDispute].next": (item)=>{
                    if (item.publicKey !== input.escrowPublicKey) return item;
                    const rawProviderAward = Math.min(item.amount, Math.max(0, Math.round(input.providerAwardUsdc * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_BASE_UNIT"])));
                    const fee = Math.floor(rawProviderAward * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PROTOCOL_FEE_BPS"] / __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BPS_DENOMINATOR"]);
                    const netProvider = rawProviderAward - fee;
                    const clientRefund = item.amount - rawProviderAward;
                    updated = {
                        ...item,
                        status: "Resolved",
                        resolvedProviderAmount: netProvider,
                        resolvedClientRefund: clientRefund,
                        settledAt: Math.floor(Date.now() / 1000),
                        txSignature: "ss".concat(Date.now().toString(36), "Resolve")
                    };
                    return updated;
                }
            }["useEscrows.useCallback[resolveDispute].next"]);
            if (!updated) throw new Error("Escrow not found.");
            persist(next);
            return updated;
        }
    }["useEscrows.useCallback[resolveDispute]"], [
        escrows,
        persist
    ]);
    const resetDemoData = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useEscrows.useCallback[resetDemoData]": ()=>{
            const seeded = createSeedEscrows();
            persist(seeded);
        }
    }["useEscrows.useCallback[resetDemoData]"], [
        persist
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
        getEscrowById,
        resetDemoData
    };
}
_s(useEscrows, "Kb2yIFzq69jseMgoDBaawBQBf3g=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useStratasurgeProgram$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStratasurgeProgram"]
    ];
});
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
        className: "inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ".concat(variantClasses[variant], " ").concat(sizeClasses[size], " ").concat(className),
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
        className: "rounded-xl border backdrop-blur-md ss-card-shadow ".concat(interactive ? "ss-card-shadow-interactive hover:border-[var(--ss-accent-cyan)]" : "", " ").concat(className),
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
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/StatusBadge.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "StatusBadge",
    ()=>StatusBadge
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
const statusStyles = {
    Funded: {
        bg: "bg-[#3BA7F2]/15",
        text: "text-[#0B3D91]",
        dot: "bg-[#3BA7F2]",
        border: "border-[#3BA7F2]/40"
    },
    Submitted: {
        bg: "bg-[#3BA7F2]/20",
        text: "text-[#0B3D91]",
        dot: "bg-[#3BA7F2] animate-pulse",
        border: "border-[#3BA7F2]/50"
    },
    Completed: {
        bg: "bg-[#7FE7D6]/45",
        text: "text-[#0B3D91]",
        dot: "bg-[#0B3D91]",
        border: "border-[#7FE7D6]"
    },
    Cancelled: {
        bg: "bg-[#0B3D91]/5",
        text: "text-[#476C9B]",
        dot: "bg-[#476C9B]",
        border: "border-[#0B3D91]/20"
    },
    Disputed: {
        bg: "bg-[#F59E0B]/15",
        text: "text-[#92400E]",
        dot: "bg-[#F59E0B] animate-pulse",
        border: "border-[#F59E0B]/45"
    },
    Resolved: {
        bg: "bg-[#7FE7D6]/35",
        text: "text-[#0B3D91]",
        dot: "bg-[#0B3D91]",
        border: "border-[#7FE7D6]/80"
    }
};
function StatusBadge(param) {
    let { status } = param;
    const s = statusStyles[status];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ".concat(s.bg, " ").concat(s.text, " ").concat(s.border),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "h-1.5 w-1.5 rounded-full ".concat(s.dot)
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/StatusBadge.tsx",
                lineNumber: 56,
                columnNumber: 7
            }, this),
            status
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/StatusBadge.tsx",
        lineNumber: 53,
        columnNumber: 5
    }, this);
}
_c = StatusBadge;
var _c;
__turbopack_context__.k.register(_c, "StatusBadge");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "EscrowCard",
    ()=>EscrowCard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/arrow-up-right.js [app-client] (ecmascript) <export default as ArrowUpRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/check.js [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/clock.js [app-client] (ecmascript) <export default as Clock>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/copy.js [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileCheck2$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/file-check-2.js [app-client] (ecmascript) <export default as FileCheck2>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/lock.js [app-client] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/lock-open.js [app-client] (ecmascript) <export default as Unlock>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$StatusBadge$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/StatusBadge.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
;
;
;
;
;
;
const MILESTONES = [
    {
        key: "Funded",
        label: "Funded"
    },
    {
        key: "Submitted",
        label: "Submitted"
    },
    {
        key: "Completed",
        label: "Unlocked"
    }
];
function getMilestoneIndex(status) {
    if (status === "Funded") return 0;
    if (status === "Submitted") return 1;
    if (status === "Completed" || status === "Resolved") return 2;
    if (status === "Disputed") return 1;
    return -1;
}
function CopyPill(param) {
    let { label, value } = param;
    _s();
    const [copied, setCopied] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const copy = async (event)=>{
        event.preventDefault();
        event.stopPropagation();
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(()=>setCopied(false), 1200);
        } catch (e) {
            setCopied(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: "button",
        onClick: copy,
        title: "Copy ".concat(label),
        className: "group/copy inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 px-2 py-1 font-mono text-[10px] font-medium text-[#0B3D91] transition-all hover:border-[#3BA7F2]/55 hover:bg-white",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "shrink-0 text-[#476C9B]",
                children: label
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                lineNumber: 62,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "truncate",
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["shortenAddress"])(value, 5)
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                lineNumber: 63,
                columnNumber: 7
            }, this),
            copied ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                className: "h-3 w-3 shrink-0 text-[#0B3D91]"
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                lineNumber: 65,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                className: "h-3 w-3 shrink-0 text-[#3BA7F2]"
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                lineNumber: 67,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
        lineNumber: 56,
        columnNumber: 5
    }, this);
}
_s(CopyPill, "NE86rL3vg4NVcTTWDavsT0hUBJs=");
_c = CopyPill;
function EscrowCard(param) {
    let { escrow, activeWallet } = param;
    _s1();
    const isClient = activeWallet === escrow.client;
    const isProvider = activeWallet === escrow.provider;
    const isUnlocked = escrow.status === "Completed" || escrow.status === "Resolved";
    const [now, setNow] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "EscrowCard.useState": ()=>Math.floor(Date.now() / 1000)
    }["EscrowCard.useState"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "EscrowCard.useEffect": ()=>{
            const timer = window.setInterval({
                "EscrowCard.useEffect.timer": ()=>setNow(Math.floor(Date.now() / 1000))
            }["EscrowCard.useEffect.timer"], 30_000);
            return ({
                "EscrowCard.useEffect": ()=>window.clearInterval(timer)
            })["EscrowCard.useEffect"];
        }
    }["EscrowCard.useEffect"], []);
    const secondsLeft = escrow.deadline - now;
    const daysLeft = Math.max(0, Math.ceil(secondsLeft / 86400));
    const milestoneIndex = getMilestoneIndex(escrow.status);
    const progress = milestoneIndex < 0 ? 0 : milestoneIndex / 2 * 100;
    const deadlineLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "EscrowCard.useMemo[deadlineLabel]": ()=>{
            if (secondsLeft <= 0) return "Expired";
            if (secondsLeft < 3600) return "".concat(Math.max(1, Math.ceil(secondsLeft / 60)), "m left");
            if (secondsLeft < 86400) return "".concat(Math.ceil(secondsLeft / 3600), "h left");
            return "".concat(daysLeft, "d left");
        }
    }["EscrowCard.useMemo[deadlineLabel]"], [
        secondsLeft,
        daysLeft
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
        interactive: true,
        className: "group flex h-full flex-col justify-between overflow-hidden p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3BA7F2]/10",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start justify-between gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex min-w-0 items-center gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono text-xs text-[#476C9B] tabular-nums",
                                        children: [
                                            "#",
                                            escrow.escrowId
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 104,
                                        columnNumber: 13
                                    }, this),
                                    isClient && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "rounded border border-[#3BA7F2]/30 bg-[#E8F6FF] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B3D91]",
                                        children: "Client"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 108,
                                        columnNumber: 15
                                    }, this),
                                    isProvider && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "rounded border border-[#7FE7D6] bg-[#7FE7D6]/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0B3D91]",
                                        children: "Provider"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 113,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 103,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$StatusBadge$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StatusBadge"], {
                                status: escrow.status
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 118,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 102,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "mt-3 line-clamp-1 text-base font-semibold text-[#0B3D91] transition-colors group-hover:text-[#3BA7F2]",
                        children: escrow.title
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 121,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1E4E8C]",
                        children: escrow.description
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 124,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-4 space-y-2 rounded-lg border border-[#3BA7F2]/20 bg-white/55 p-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Settlement lifecycle"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 130,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono tabular-nums text-[#0B3D91]",
                                        children: milestoneIndex >= 0 ? "".concat(milestoneIndex + 1, "/3") : "—"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 131,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 129,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative px-1 py-1.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "absolute left-1 right-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#3BA7F2]/15"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 136,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "absolute left-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#3BA7F2] transition-all duration-300",
                                        style: {
                                            width: "calc(".concat(progress, "% - ").concat(progress === 0 ? 0 : 2, "px)")
                                        }
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 137,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "relative flex justify-between",
                                        children: MILESTONES.map((milestone, index)=>{
                                            const complete = milestoneIndex >= index;
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "flex h-4 w-4 items-center justify-center rounded-full border bg-white transition-all ".concat(complete ? "border-[#0B3D91] bg-[#0B3D91] text-white" : "border-[#3BA7F2]/30 text-transparent"),
                                                children: complete && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                    className: "h-2.5 w-2.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                                    lineNumber: 153,
                                                    columnNumber: 34
                                                }, this)
                                            }, milestone.key, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                                lineNumber: 145,
                                                columnNumber: 19
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 141,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 135,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-3 text-[9px] font-semibold uppercase tracking-wide text-[#476C9B]",
                                children: MILESTONES.map((milestone)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-center first:text-left last:text-right",
                                        children: milestone.label
                                    }, milestone.key, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 161,
                                        columnNumber: 15
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 159,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 128,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-3 flex flex-wrap gap-1.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CopyPill, {
                                label: "PDA",
                                value: escrow.publicKey
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 169,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CopyPill, {
                                label: "Wallet",
                                value: escrow.provider
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 170,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 168,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                lineNumber: 101,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-5 space-y-3 border-t border-[#3BA7F2]/20 pt-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-baseline justify-between gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "font-mono text-lg font-bold text-[#0B3D91] tabular-nums",
                                        children: [
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatUsdc"])(escrow.amount),
                                            " ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-xs font-medium text-[#476C9B]",
                                                children: "USDC"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                                lineNumber: 178,
                                                columnNumber: 43
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 177,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "font-mono text-xs text-[#476C9B] tabular-nums",
                                        children: [
                                            "≈ ₹",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromRaw"])(escrow.amount)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 180,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 176,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-1.5 rounded-md border border-[#3BA7F2]/20 bg-[#E8F6FF] px-2 py-1 text-xs text-[#0B3D91]",
                                children: [
                                    isUnlocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__["Unlock"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 186,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                        className: "h-3.5 w-3.5 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 188,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono text-[11px] font-medium",
                                        children: isUnlocked ? "Key Unlocked" : "Gate Locked"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 190,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 184,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 175,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between text-[11px] text-[#476C9B]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "flex items-center gap-1.5 font-mono",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileCheck2$3e$__["FileCheck2"], {
                                        className: "h-3 w-3 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 196,
                                        columnNumber: 13
                                    }, this),
                                    escrow.ipfsCid ? "IPFS committed" : "Deliverable pending"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 195,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "flex items-center gap-1 font-mono tabular-nums",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"], {
                                        className: "h-3 w-3 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                        lineNumber: 200,
                                        columnNumber: 13
                                    }, this),
                                    deadlineLabel
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 199,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 194,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/escrow/".concat(escrow.publicKey),
                        className: "flex items-center justify-end text-xs font-semibold text-[#0B3D91] transition-colors hover:text-[#3BA7F2]",
                        children: [
                            "Inspect Vault",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                className: "ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                                lineNumber: 210,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                        lineNumber: 205,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
                lineNumber: 174,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx",
        lineNumber: 97,
        columnNumber: 5
    }, this);
}
_s1(EscrowCard, "WximW0mdfCM90dFHJ7EpFuW9Mr8=");
_c1 = EscrowCard;
var _c, _c1;
__turbopack_context__.k.register(_c, "CopyPill");
__turbopack_context__.k.register(_c1, "EscrowCard");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DashboardPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/activity.js [app-client] (ecmascript) <export default as Activity>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$down$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowDownUp$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/arrow-down-up.js [app-client] (ecmascript) <export default as ArrowDownUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2d$3$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock3$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/clock-3.js [app-client] (ecmascript) <export default as Clock3>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/copy.js [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileCheck2$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/file-check-2.js [app-client] (ecmascript) <export default as FileCheck2>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/rotate-ccw.js [app-client] (ecmascript) <export default as RotateCcw>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/search.js [app-client] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/shield.js [app-client] (ecmascript) <export default as Shield>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/trending-up.js [app-client] (ecmascript) <export default as TrendingUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2d$cards$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WalletCards$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/wallet-cards.js [app-client] (ecmascript) <export default as WalletCards>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$zap$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Zap$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/zap.js [app-client] (ecmascript) <export default as Zap>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useEscrows.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$EscrowCard$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/EscrowCard.tsx [app-client] (ecmascript)");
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
function Sparkline(param) {
    let { values } = param;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const points = values.map((value, index)=>{
        const x = index / (values.length - 1) * 100;
        const y = 28 - (value - min) / range * 22;
        return "".concat(x, ",").concat(y);
    }).join(" ");
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        viewBox: "0 0 100 30",
        preserveAspectRatio: "none",
        className: "h-8 w-20",
        "aria-hidden": "true",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("polyline", {
            points: points,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2",
            strokeLinecap: "round",
            strokeLinejoin: "round"
        }, void 0, false, {
            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
            lineNumber: 47,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
        lineNumber: 46,
        columnNumber: 5
    }, this);
}
_c = Sparkline;
function KpiCard(param) {
    let { label, value, detail, icon: Icon, accent, trend } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
        elevated: true,
        className: "relative overflow-hidden p-5 transition-transform duration-200 hover:-translate-y-0.5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute inset-x-0 top-0 h-0.5 ".concat(accent)
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 76,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-start justify-between gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-9 w-9 items-center justify-center rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/80 text-[#0B3D91] shadow-sm",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                    lineNumber: 80,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 79,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-[10px] font-bold uppercase tracking-[0.14em] text-[#476C9B]",
                                children: label
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 82,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 78,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-[#3BA7F2]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Sparkline, {
                            values: trend
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                            lineNumber: 87,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 86,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 77,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-4 font-mono text-2xl font-bold leading-none text-[#0B3D91] tabular-nums",
                children: value
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 90,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-2 flex items-center gap-1.5 text-xs text-[#476C9B]",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trending$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TrendingUp$3e$__["TrendingUp"], {
                        className: "h-3.5 w-3.5 text-[#3BA7F2]"
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 94,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: detail
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 95,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 93,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
        lineNumber: 75,
        columnNumber: 5
    }, this);
}
_c1 = KpiCard;
function DashboardPage() {
    _s();
    const { escrows, loading, activeWallet, isWalletConnected, resetDemoData } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEscrows"])();
    const [roleTab, setRoleTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("all");
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [sortMode, setSortMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("newest");
    const filteredEscrows = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "DashboardPage.useMemo[filteredEscrows]": ()=>{
            let result = escrows;
            if (roleTab === "client") {
                result = result.filter({
                    "DashboardPage.useMemo[filteredEscrows]": (e)=>e.client === activeWallet || !isWalletConnected && e.client === __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_CLIENT_PUBKEY"]
                }["DashboardPage.useMemo[filteredEscrows]"]);
            }
            if (roleTab === "provider") {
                result = result.filter({
                    "DashboardPage.useMemo[filteredEscrows]": (e)=>e.provider === activeWallet || !isWalletConnected && e.provider === __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"]
                }["DashboardPage.useMemo[filteredEscrows]"]);
            }
            const normalized = query.trim().toLowerCase();
            if (normalized) {
                result = result.filter({
                    "DashboardPage.useMemo[filteredEscrows]": (e)=>[
                            e.title,
                            e.description,
                            e.publicKey,
                            e.client,
                            e.provider,
                            e.escrowId,
                            e.status
                        ].join(" ").toLowerCase().includes(normalized)
                }["DashboardPage.useMemo[filteredEscrows]"]);
            }
            return [
                ...result
            ].sort({
                "DashboardPage.useMemo[filteredEscrows]": (a, b)=>{
                    if (sortMode === "amount") return b.amount - a.amount;
                    if (sortMode === "deadline") return a.deadline - b.deadline;
                    return b.createdAt - a.createdAt;
                }
            }["DashboardPage.useMemo[filteredEscrows]"]);
        }
    }["DashboardPage.useMemo[filteredEscrows]"], [
        escrows,
        roleTab,
        activeWallet,
        isWalletConnected,
        query,
        sortMode
    ]);
    const metrics = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "DashboardPage.useMemo[metrics]": ()=>{
            const active = escrows.filter({
                "DashboardPage.useMemo[metrics].active": (e)=>e.status === "Funded" || e.status === "Submitted" || e.status === "Disputed"
            }["DashboardPage.useMemo[metrics].active"]);
            const completed = escrows.filter({
                "DashboardPage.useMemo[metrics].completed": (e)=>e.status === "Completed" || e.status === "Resolved"
            }["DashboardPage.useMemo[metrics].completed"]);
            const lockedRaw = active.reduce({
                "DashboardPage.useMemo[metrics].lockedRaw": (acc, e)=>acc + e.amount
            }["DashboardPage.useMemo[metrics].lockedRaw"], 0);
            const avgDays = active.length ? active.reduce({
                "DashboardPage.useMemo[metrics]": (acc, e)=>acc + Math.max(0, e.deadline - Math.floor(Date.now() / 1000)) / 86400
            }["DashboardPage.useMemo[metrics]"], 0) / active.length : 0;
            return {
                lockedRaw,
                activeCount: active.length,
                completedCount: completed.length,
                avgDays
            };
        }
    }["DashboardPage.useMemo[metrics]"], [
        escrows
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#3BA7F2]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__["Activity"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 153,
                                        columnNumber: 13
                                    }, this),
                                    "Treasury Operations / Live Vault State"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 152,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-2xl font-bold tracking-tight text-[#0B3D91]",
                                children: "Escrow Command Dashboard"
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 156,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-1 text-sm text-[#1E4E8C]",
                                children: "Monitor locked USDC vaults, encrypted deliverables, and atomic settlements."
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 157,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 151,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                variant: "ghost",
                                size: "sm",
                                onClick: resetDemoData,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 163,
                                        columnNumber: 13
                                    }, this),
                                    "Reset Demo State"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 162,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: "/escrow/new",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                    size: "md",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                            lineNumber: 167,
                                            columnNumber: 31
                                        }, this),
                                        "New Escrow"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                    lineNumber: 167,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 166,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 161,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 150,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(KpiCard, {
                        label: "Total Locked Liquidity",
                        value: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatUsdc"])(metrics.lockedRaw),
                                " ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xs font-medium text-[#476C9B]",
                                    children: "USDC"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                    lineNumber: 175,
                                    columnNumber: 52
                                }, void 0)
                            ]
                        }, void 0, true),
                        detail: "≈ ₹".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromRaw"])(metrics.lockedRaw), " INR"),
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2d$cards$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__WalletCards$3e$__["WalletCards"],
                        accent: "bg-[#0B3D91]",
                        trend: [
                            24,
                            28,
                            27,
                            34,
                            31,
                            39,
                            42
                        ]
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 173,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(KpiCard, {
                        label: "Active Escrows",
                        value: metrics.activeCount,
                        detail: "Vault-protected positions",
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__["Activity"],
                        accent: "bg-[#3BA7F2]",
                        trend: [
                            8,
                            10,
                            9,
                            12,
                            13,
                            12,
                            15
                        ]
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 181,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(KpiCard, {
                        label: "Completed Settlements",
                        value: metrics.completedCount,
                        detail: "Atomic key + payout verified",
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$check$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileCheck2$3e$__["FileCheck2"],
                        accent: "bg-[#7FE7D6]",
                        trend: [
                            4,
                            5,
                            5,
                            7,
                            8,
                            8,
                            10
                        ]
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 189,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(KpiCard, {
                        label: "Avg. Deadline Window",
                        value: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                metrics.avgDays.toFixed(1),
                                " ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xs font-medium text-[#476C9B]",
                                    children: "days"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                    lineNumber: 199,
                                    columnNumber: 49
                                }, void 0)
                            ]
                        }, void 0, true),
                        detail: "Current active vaults",
                        icon: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2d$3$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock3$3e$__["Clock3"],
                        accent: "bg-[#3BA7F2]",
                        trend: [
                            12,
                            11,
                            10,
                            9,
                            10,
                            8,
                            7
                        ]
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 197,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 172,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col gap-4 border-b border-[#3BA7F2]/25 pb-4 xl:flex-row xl:items-center xl:justify-between",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "inline-flex rounded-lg border border-[#3BA7F2]/30 bg-white/80 p-1",
                                role: "tablist",
                                "aria-label": "Filter escrows by role",
                                children: [
                                    {
                                        id: "all",
                                        label: "All Escrows"
                                    },
                                    {
                                        id: "client",
                                        label: "As Client"
                                    },
                                    {
                                        id: "provider",
                                        label: "As Provider"
                                    }
                                ].map((tab)=>{
                                    const active = roleTab === tab.id;
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        role: "tab",
                                        "aria-selected": active,
                                        type: "button",
                                        onClick: ()=>setRoleTab(tab.id),
                                        className: "rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ".concat(active ? "bg-[#0B3D91] text-white shadow-sm" : "text-[#1E4E8C] hover:bg-[#E8F6FF] hover:text-[#0B3D91]"),
                                        children: tab.label
                                    }, tab.id, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 217,
                                        columnNumber: 17
                                    }, this);
                                })
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 209,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2 text-xs text-[#1E4E8C]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__["Shield"], {
                                        className: "h-3.5 w-3.5 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 231,
                                        columnNumber: 13
                                    }, this),
                                    isWalletConnected ? "Wallet connected · Live + Local State" : "Demo Mode · Connect Phantom for wallet signing"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 230,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 208,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-col gap-2 sm:flex-row sm:items-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "relative block",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                        className: "pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 238,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        value: query,
                                        onChange: (e)=>setQuery(e.target.value),
                                        placeholder: "Search title, PDA, wallet...",
                                        className: "h-9 w-full rounded-lg border border-[#3BA7F2]/30 bg-white/80 pl-9 pr-3 text-xs text-[#0B3D91] outline-none transition-shadow placeholder:text-[#476C9B]/70 focus:border-[#3BA7F2] focus:ring-2 focus:ring-[#3BA7F2]/20 sm:w-60"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 239,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 237,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "flex h-9 items-center gap-2 rounded-lg border border-[#3BA7F2]/30 bg-white/80 px-3 text-xs text-[#476C9B]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$down$2d$up$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowDownUp$3e$__["ArrowDownUp"], {
                                        className: "h-3.5 w-3.5 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 247,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "sr-only",
                                        children: "Sort escrows"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 248,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        value: sortMode,
                                        onChange: (e)=>setSortMode(e.target.value),
                                        className: "bg-transparent font-medium text-[#0B3D91] outline-none",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "newest",
                                                children: "Newest"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                                lineNumber: 254,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "amount",
                                                children: "Largest value"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                                lineNumber: 255,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "deadline",
                                                children: "Nearest deadline"
                                            }, void 0, false, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                                lineNumber: 256,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                        lineNumber: 249,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 246,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 236,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 207,
                columnNumber: 7
            }, this),
            loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
                children: [
                    1,
                    2,
                    3
                ].map((n)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
                        className: "h-72 animate-pulse p-5"
                    }, n, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 264,
                        columnNumber: 33
                    }, this))
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 263,
                columnNumber: 9
            }, this) : filteredEscrows.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
                elevated: true,
                className: "space-y-3 p-12 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                        className: "mx-auto h-7 w-7 text-[#3BA7F2]"
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 268,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm font-semibold text-[#0B3D91]",
                        children: "No escrows match this view."
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 269,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-[#476C9B]",
                        children: "Adjust the role, search term, or sort order."
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 270,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-2",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: "/escrow/new",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                size: "sm",
                                children: "Create New Escrow"
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 271,
                                columnNumber: 58
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                            lineNumber: 271,
                            columnNumber: 33
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 271,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 267,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
                children: filteredEscrows.map((escrow)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$EscrowCard$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["EscrowCard"], {
                        escrow: escrow,
                        activeWallet: activeWallet
                    }, escrow.publicKey, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 276,
                        columnNumber: 13
                    }, this))
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 274,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center justify-between rounded-xl border border-[#3BA7F2]/20 bg-white/55 px-4 py-3 text-[11px] text-[#476C9B] backdrop-blur-md",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$zap$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Zap$3e$__["Zap"], {
                                className: "h-3.5 w-3.5 text-[#3BA7F2]"
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                                lineNumber: 282,
                                columnNumber: 51
                            }, this),
                            "Single-block Solana execution target <400ms"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 282,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "font-mono tabular-nums",
                        children: [
                            filteredEscrows.length.toString().padStart(2, "0"),
                            " visible vaults"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                        lineNumber: 283,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
                lineNumber: 281,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/dashboard/page.tsx",
        lineNumber: 149,
        columnNumber: 5
    }, this);
}
_s(DashboardPage, "m3j8UEIPxnx6HzHCubacj1F2yh8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEscrows"]
    ];
});
_c2 = DashboardPage;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "Sparkline");
__turbopack_context__.k.register(_c1, "KpiCard");
__turbopack_context__.k.register(_c2, "DashboardPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_gemini_antigravity_scratch_stratasurge_app_src_546b9444._.js.map