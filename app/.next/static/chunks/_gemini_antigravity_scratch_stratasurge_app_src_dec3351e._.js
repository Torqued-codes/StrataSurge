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
                        className: "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 transition-colors focus:outline-none focus:ring-2 ".concat(error ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/25" : "border-[#3BA7F2]/35 focus:border-[#3BA7F2] focus:ring-[#3BA7F2]/25", " ").concat(mono ? "font-mono tabular-nums" : "", " ").concat(rightAddon ? "pr-24" : "", " ").concat(className),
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
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/circle-alert.js [app-client] (ecmascript) <export default as AlertCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/arrow-right.js [app-client] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/shield.js [app-client] (ecmascript) <export default as Shield>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Input.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)");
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
const DURATION_PRESETS = [
    7,
    14,
    30,
    60
];
function CreateEscrowForm(param) {
    let { onCreate, onChangePreview } = param;
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [provider, setProvider] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"]);
    const [title, setTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [description, setDescription] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [currencyMode, setCurrencyMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("USDC");
    const [rawInputAmount, setRawInputAmount] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("1500");
    const [deadlineDays, setDeadlineDays] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("7");
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const numericAmount = Number(rawInputAmount) || 0;
    const amountUsdc = currencyMode === "USDC" ? numericAmount : numericAmount / __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_INR_RATE"];
    const providerValid = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(provider) !== null;
    const titleValid = title.trim().length > 0;
    const amountValid = amountUsdc > 0;
    const daysValue = Math.max(1, Number(deadlineDays) || 7);
    const notifyPreview = (nextProvider, nextTitle, nextUsdc, nextDays)=>{
        onChangePreview === null || onChangePreview === void 0 ? void 0 : onChangePreview({
            provider: nextProvider,
            title: nextTitle,
            amountUsdc: nextUsdc,
            deadlineDays: nextDays
        });
    };
    const updateDuration = (days)=>{
        setDeadlineDays(String(days));
        notifyPreview(provider, title, amountUsdc, days);
    };
    const handleToggleCurrency = ()=>{
        if (currencyMode === "USDC") {
            setCurrencyMode("INR");
            setRawInputAmount((amountUsdc * __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_INR_RATE"]).toFixed(2));
        } else {
            setCurrencyMode("USDC");
            setRawInputAmount(amountUsdc.toFixed(2));
        }
    };
    const handleSubmit = async (e)=>{
        e.preventDefault();
        setError(null);
        if (!providerValid) {
            setError("Enter a valid Solana base58 public key for the Provider.");
            return;
        }
        if (!titleValid) {
            setError("Enter a milestone title.");
            return;
        }
        if (!amountValid) {
            setError("Escrow amount must be greater than 0 USDC.");
            return;
        }
        const deadlineTimestamp = Math.floor(Date.now() / 1000) + daysValue * 86400;
        setSubmitting(true);
        try {
            const created = await onCreate({
                provider: provider.trim(),
                title: title.trim(),
                description: description.trim() || "Atomic Access-Gate milestone deliverable protected by StrataSurge.",
                amountUsdc,
                deadlineTimestamp
            });
            router.push("/escrow/".concat(created.publicKey, "?receipt=created"));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create escrow.");
        } finally{
            setSubmitting(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
        elevated: true,
        className: "overflow-hidden p-0",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
            onSubmit: handleSubmit,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "border-b border-[#3BA7F2]/20 bg-white/35 px-6 py-5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-2.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex h-9 w-9 items-center justify-center rounded-lg border border-[#3BA7F2]/25 bg-[#7FE7D6]/45 text-[#0B3D91]",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__["Shield"], {
                                        className: "h-4 w-4"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                        lineNumber: 113,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 112,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "text-base font-semibold text-[#0B3D91]",
                                            children: "Escrow Configuration"
                                        }, void 0, false, {
                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                            lineNumber: 116,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-[#476C9B]",
                                            children: "Configure the vault before signing the funding transaction."
                                        }, void 0, false, {
                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                            lineNumber: 117,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 115,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 111,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-4 grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "rounded-md border border-[#3BA7F2]/20 bg-[#E8F6FF]/70 px-2 py-1.5 text-center text-[#0B3D91]",
                                    children: "01 · Configure"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 121,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "rounded-md border border-[#3BA7F2]/15 bg-white/55 px-2 py-1.5 text-center",
                                    children: "02 · Fund PDA"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 122,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "rounded-md border border-[#3BA7F2]/15 bg-white/55 px-2 py-1.5 text-center",
                                    children: "03 · Atomic Release"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 123,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 120,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 110,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-5 p-6",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                            label: "Provider Wallet Address (Payee)",
                            value: provider,
                            onChange: (e)=>{
                                setProvider(e.target.value);
                                notifyPreview(e.target.value, title, amountUsdc, daysValue);
                            },
                            placeholder: "Solana base58 public key",
                            mono: true,
                            error: provider && !providerValid ? "Invalid Solana public key." : undefined,
                            hint: "Only this address can submit the encrypted deliverable hash and claim settlement."
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 128,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                            label: "Milestone Title",
                            value: title,
                            onChange: (e)=>{
                                setTitle(e.target.value);
                                notifyPreview(provider, e.target.value, amountUsdc, daysValue);
                            },
                            placeholder: "e.g., Smart Contract Security Audit & Formal Verification",
                            error: title && !titleValid ? "A milestone title is required." : undefined
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 141,
                            columnNumber: 11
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
                                    lineNumber: 153,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                    id: "milestone-desc",
                                    rows: 3,
                                    value: description,
                                    onChange: (e)=>setDescription(e.target.value),
                                    placeholder: "Specify exact deliverables, repository commit, or encrypted artifact format...",
                                    className: "w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 outline-none transition-all focus:border-[#3BA7F2] focus:ring-2 focus:ring-[#3BA7F2]/25"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 156,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 152,
                            columnNumber: 11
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
                                        const nextUsdc = currencyMode === "USDC" ? val : val / __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["USDC_INR_RATE"];
                                        notifyPreview(provider, title, nextUsdc, daysValue);
                                    },
                                    rightAddon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleToggleCurrency,
                                        className: "rounded border border-[#3BA7F2]/40 bg-[#E8F6FF] px-2 py-1 font-mono text-[11px] font-semibold text-[#0B3D91] transition-colors hover:border-[#3BA7F2]",
                                        children: currencyMode === "USDC" ? "Switch INR" : "Switch USDC"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                        lineNumber: 181,
                                        columnNumber: 17
                                    }, void 0),
                                    error: rawInputAmount && !amountValid ? "Amount must be greater than zero." : undefined,
                                    hint: currencyMode === "USDC" ? "≈ ₹".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromUsdc"])(amountUsdc), " INR · Customer fee ₹0") : "≈ ".concat(amountUsdc.toFixed(2), " USDC · Customer fee ₹0")
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 167,
                                    columnNumber: 13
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
                                        notifyPreview(provider, title, amountUsdc, Math.max(1, Number(e.target.value) || 1));
                                    },
                                    hint: "Auto-refundable to Client if Provider misses the deadline."
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 197,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 166,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-3.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#476C9B]",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                            className: "h-3.5 w-3.5 text-[#3BA7F2]"
                                        }, void 0, false, {
                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                            lineNumber: 214,
                                            columnNumber: 15
                                        }, this),
                                        "Quick deadline presets"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 213,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap gap-2",
                                    children: DURATION_PRESETS.map((days)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>updateDuration(days),
                                            className: "rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all ".concat(Number(deadlineDays) === days ? "border-[#0B3D91] bg-[#0B3D91] text-white shadow-sm" : "border-[#3BA7F2]/30 bg-white/75 text-[#0B3D91] hover:border-[#3BA7F2]"),
                                            children: [
                                                days,
                                                " days"
                                            ]
                                        }, days, true, {
                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                            lineNumber: 219,
                                            columnNumber: 17
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 217,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 212,
                            columnNumber: 11
                        }, this),
                        error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start gap-2 rounded-lg border border-[#DC2626]/35 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs text-[#DC2626]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__["AlertCircle"], {
                                    className: "mt-0.5 h-3.5 w-3.5 shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 237,
                                    columnNumber: 15
                                }, this),
                                error
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 236,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-2 rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 px-3.5 py-2.5 text-xs text-[#0B3D91]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                    className: "h-4 w-4 shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 243,
                                    columnNumber: 13
                                }, this),
                                "Customer surcharge: ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "font-mono font-bold tabular-nums",
                                    children: "₹0.00"
                                }, void 0, false, {
                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                                    lineNumber: 244,
                                    columnNumber: 33
                                }, this),
                                ". Protocol fee is deducted from Provider settlement only."
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 242,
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
                                    lineNumber: 249,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                            lineNumber: 247,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
                    lineNumber: 127,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
            lineNumber: 109,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/escrow/CreateEscrowForm.tsx",
        lineNumber: 108,
        columnNumber: 5
    }, this);
}
_s(CreateEscrowForm, "2NtAze2RJwN7/yjCCLxsj9vYNN4=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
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
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2d$3$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock3$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/clock-3.js [app-client] (ecmascript) <export default as Clock3>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/copy.js [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/key-round.js [app-client] (ecmascript) <export default as KeyRound>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/receipt.js [app-client] (ecmascript) <export default as Receipt>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/shield.js [app-client] (ecmascript) <export default as Shield>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$vault$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Vault$3e$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/node_modules/lucide-react/dist/esm/icons/vault.js [app-client] (ecmascript) <export default as Vault>");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useEscrows.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useProtocolConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/hooks/useProtocolConfig.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/constants.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/lib/pda.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/.gemini/antigravity/scratch/stratasurge/app/src/components/ui/Card.tsx [app-client] (ecmascript)");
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
function PreviewRow(param) {
    let { label, value, mono = false } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex items-center justify-between gap-4 py-2.5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "text-xs text-[#476C9B]",
                children: label
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 30,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "text-right text-xs font-semibold text-[#0B3D91] ".concat(mono ? "font-mono tabular-nums" : ""),
                children: value
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 31,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
        lineNumber: 29,
        columnNumber: 5
    }, this);
}
_c = PreviewRow;
function NewEscrowPage() {
    _s();
    const { activeWallet, createEscrow } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEscrows"])();
    const { config } = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useProtocolConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useProtocolConfig"])();
    const [preview, setPreview] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        provider: __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEMO_PROVIDER_PUBKEY"],
        title: "New Milestone Vault",
        amountUsdc: 1500,
        deadlineDays: 7
    });
    const [now, setNow] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "NewEscrowPage.useState": ()=>Date.now()
    }["NewEscrowPage.useState"]);
    const [previewDeadlineAt, setPreviewDeadlineAt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "NewEscrowPage.useState": ()=>Date.now() + 7 * 86400 * 1000
    }["NewEscrowPage.useState"]);
    const [copied, setCopied] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "NewEscrowPage.useEffect": ()=>{
            const timer = window.setInterval({
                "NewEscrowPage.useEffect.timer": ()=>setNow(Date.now())
            }["NewEscrowPage.useEffect.timer"], 1000);
            return ({
                "NewEscrowPage.useEffect": ()=>window.clearInterval(timer)
            })["NewEscrowPage.useEffect"];
        }
    }["NewEscrowPage.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "NewEscrowPage.useEffect": ()=>{
            setPreviewDeadlineAt(Date.now() + preview.deadlineDays * 86400 * 1000);
        }
    }["NewEscrowPage.useEffect"], [
        preview.deadlineDays
    ]);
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
    const vaultPda = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "NewEscrowPage.useMemo[vaultPda]": ()=>{
            const clientPk = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["safePublicKey"])(activeWallet);
            if (!clientPk) return "Invalid client key";
            const [escrowPda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getEscrowStatePda"])(clientPk, 1005);
            const [vault] = (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$pda$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getVaultPda"])(escrowPda);
            return vault.toBase58();
        }
    }["NewEscrowPage.useMemo[vaultPda]"], [
        activeWallet
    ]);
    const remainingMs = Math.max(0, previewDeadlineAt - now);
    const hours = Math.floor(remainingMs / 3600000);
    const minutes = Math.floor(remainingMs % 3600000 / 60000);
    const seconds = Math.floor(remainingMs % 60000 / 1000);
    const countdown = "".concat(String(hours).padStart(2, "0"), "h ").concat(String(minutes).padStart(2, "0"), "m ").concat(String(seconds).padStart(2, "0"), "s");
    const copyValue = async (key, value)=>{
        try {
            await navigator.clipboard.writeText(value);
            setCopied(key);
            window.setTimeout(()=>setCopied(null), 1200);
        } catch (e) {
            setCopied(null);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8",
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
                            lineNumber: 100,
                            columnNumber: 11
                        }, this),
                        "Back to Dashboard"
                    ]
                }, void 0, true, {
                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                    lineNumber: 99,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 98,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#3BA7F2]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$vault$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Vault$3e$__["Vault"], {
                                className: "h-3.5 w-3.5"
                            }, void 0, false, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                lineNumber: 107,
                                columnNumber: 11
                            }, this),
                            "Vault Provisioning / Atomic Settlement"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 106,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-bold tracking-tight text-[#0B3D91]",
                        children: "Create Atomic Escrow Vault"
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 110,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-1 text-sm text-[#1E4E8C]",
                        children: "Deposit USDC into an on-chain PDA. Customer pays ₹0 extra fee; protocol fee is deducted from Provider settlement only upon release."
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 111,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 105,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-6 lg:grid-cols-12 lg:items-start",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-7",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$escrow$2f$CreateEscrowForm$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CreateEscrowForm"], {
                            onCreate: createEscrow,
                            onChangePreview: setPreview
                        }, void 0, false, {
                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                            lineNumber: 118,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 117,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-5 lg:col-span-5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
                                elevated: true,
                                className: "overflow-hidden p-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "border-b border-[#3BA7F2]/20 bg-white/35 px-6 py-5",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-start justify-between gap-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$receipt$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Receipt$3e$__["Receipt"], {
                                                            className: "h-4 w-4 text-[#3BA7F2]"
                                                        }, void 0, false, {
                                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                            lineNumber: 126,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                                    className: "text-sm font-semibold text-[#0B3D91]",
                                                                    children: "Vault & Atomic Settlement Preview"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                    lineNumber: 128,
                                                                    columnNumber: 21
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "mt-0.5 text-[11px] text-[#476C9B]",
                                                                    children: "Updates as you configure the escrow."
                                                                }, void 0, false, {
                                                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                    lineNumber: 129,
                                                                    columnNumber: 21
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                            lineNumber: 127,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                    lineNumber: 125,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "rounded border border-[#7FE7D6] bg-[#7FE7D6]/35 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B3D91]",
                                                    children: "LIVE"
                                                }, void 0, false, {
                                                    fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                    lineNumber: 132,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                            lineNumber: 124,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 123,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-5 p-6",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-xl border border-[#3BA7F2]/25 bg-[#E8F6FF]/55 p-4",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-end justify-between gap-3",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "text-[10px] font-bold uppercase tracking-[0.15em] text-[#476C9B]",
                                                                        children: "Client lock"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 140,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "mt-1 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums",
                                                                        children: [
                                                                            breakdown.customerPaysUsdc.toFixed(2),
                                                                            " USDC"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 141,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "mt-1 font-mono text-xs text-[#476C9B]",
                                                                        children: [
                                                                            "≈ ₹",
                                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromUsdc"])(breakdown.customerPaysUsdc),
                                                                            " INR"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 142,
                                                                        columnNumber: 21
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 139,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/40 px-3 py-2 text-right",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]",
                                                                        children: "Customer fee"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 145,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "font-mono text-sm font-bold text-[#0B3D91] tabular-nums",
                                                                        children: "₹0.00"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 146,
                                                                        columnNumber: 21
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 144,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 138,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "mt-4 h-1.5 overflow-hidden rounded-full bg-[#3BA7F2]/15",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "h-full w-[98%] rounded-full bg-[#3BA7F2]"
                                                        }, void 0, false, {
                                                            fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                            lineNumber: 150,
                                                            columnNumber: 19
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 149,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "mt-2 flex justify-between text-[10px] font-mono text-[#476C9B]",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: [
                                                                    "Provider net ",
                                                                    breakdown.providerReceivesUsdc.toFixed(2),
                                                                    " USDC"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 153,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: [
                                                                    "Fee ",
                                                                    breakdown.feePercent,
                                                                    "%"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 154,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 152,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 137,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "divide-y divide-[#3BA7F2]/15 rounded-lg border border-[#3BA7F2]/20 bg-white/50 px-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PreviewRow, {
                                                        label: "Milestone",
                                                        value: preview.title || "Untitled milestone"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 159,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PreviewRow, {
                                                        label: "Provider",
                                                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["shortenAddress"])(preview.provider, 6),
                                                        mono: true
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 160,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PreviewRow, {
                                                        label: "INR reference rate",
                                                        value: "₹".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatInrFromUsdc"])(1), " / USDC"),
                                                        mono: true
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 161,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PreviewRow, {
                                                        label: "Protocol fee",
                                                        value: "-".concat(breakdown.protocolFeeUsdc.toFixed(2), " USDC"),
                                                        mono: true
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 162,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PreviewRow, {
                                                        label: "Provider settlement",
                                                        value: "".concat(breakdown.providerReceivesUsdc.toFixed(2), " USDC"),
                                                        mono: true
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 163,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 158,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-3.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "mb-2 flex items-center justify-between",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex items-center gap-2 text-xs font-semibold text-[#0B3D91]",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__["KeyRound"], {
                                                                        className: "h-3.5 w-3.5 text-[#3BA7F2]"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 169,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    "PDA derivation preview"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 168,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "font-mono text-[10px] text-[#476C9B]",
                                                                children: "client → escrow → vault"
                                                            }, void 0, false, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 172,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 167,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-2",
                                                        children: [
                                                            [
                                                                "Escrow PDA",
                                                                derivedPda,
                                                                "escrow"
                                                            ],
                                                            [
                                                                "Vault PDA",
                                                                vaultPda,
                                                                "vault"
                                                            ]
                                                        ].map((param)=>{
                                                            let [label, value, key] = param;
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex items-center justify-between gap-3 rounded-md border border-[#3BA7F2]/15 bg-white/65 px-2.5 py-2",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "text-[10px] font-semibold text-[#476C9B]",
                                                                        children: label
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 180,
                                                                        columnNumber: 23
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        onClick: ()=>copyValue(key, value),
                                                                        className: "inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] font-semibold text-[#0B3D91] hover:text-[#3BA7F2]",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "truncate",
                                                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["shortenAddress"])(value, 6)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                                lineNumber: 186,
                                                                                columnNumber: 25
                                                                            }, this),
                                                                            copied === key ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                                                className: "h-3 w-3 text-[#0B3D91]"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                                lineNumber: 187,
                                                                                columnNumber: 43
                                                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                                                className: "h-3 w-3 text-[#3BA7F2]"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                                lineNumber: 187,
                                                                                columnNumber: 97
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 181,
                                                                        columnNumber: 23
                                                                    }, this)
                                                                ]
                                                            }, key, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 179,
                                                                columnNumber: 21
                                                            }, this);
                                                        })
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 174,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 166,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 p-3.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center justify-between",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex items-center gap-2 text-xs font-semibold text-[#0B3D91]",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2d$3$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock3$3e$__["Clock3"], {
                                                                        className: "h-4 w-4 text-[#3BA7F2]"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                        lineNumber: 197,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    "Deadline countdown"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 196,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "font-mono text-sm font-bold text-[#0B3D91] tabular-nums",
                                                                children: countdown
                                                            }, void 0, false, {
                                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                                lineNumber: 200,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 195,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "mt-2 text-[10px] text-[#476C9B]",
                                                        children: [
                                                            "Preview anchored to ",
                                                            new Date(previewDeadlineAt).toLocaleDateString("en-IN", {
                                                                day: "2-digit",
                                                                month: "short",
                                                                year: "numeric"
                                                            }),
                                                            ". Final timestamp is written when the vault is created."
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 202,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 194,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-start gap-2 text-xs text-[#476C9B]",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                        className: "mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3BA7F2]"
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 208,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Vault PDA only releases funds through Client approval, Arbitrator resolution, or deadline-expiry refund."
                                                    }, void 0, false, {
                                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                        lineNumber: 209,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                                lineNumber: 207,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 136,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                lineNumber: 122,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$components$2f$ui$2f$Card$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Card"], {
                                elevated: true,
                                className: "flex items-center gap-3 p-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Shield$3e$__["Shield"], {
                                        className: "h-5 w-5 shrink-0 text-[#3BA7F2]"
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 215,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-[#1E4E8C]",
                                        children: "Once funded, share the Escrow URL with your Provider so they can encrypt and commit the deliverable hash."
                                    }, void 0, false, {
                                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                        lineNumber: 216,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                                lineNumber: 214,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                        lineNumber: 121,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
                lineNumber: 116,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/.gemini/antigravity/scratch/stratasurge/app/src/app/escrow/new/page.tsx",
        lineNumber: 97,
        columnNumber: 5
    }, this);
}
_s(NewEscrowPage, "jQE/SQQICUC4NK1w3lgHdsg53tg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useEscrows$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEscrows"],
        __TURBOPACK__imported__module__$5b$project$5d2f2e$gemini$2f$antigravity$2f$scratch$2f$stratasurge$2f$app$2f$src$2f$hooks$2f$useProtocolConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useProtocolConfig"]
    ];
});
_c1 = NewEscrowPage;
var _c, _c1;
__turbopack_context__.k.register(_c, "PreviewRow");
__turbopack_context__.k.register(_c1, "NewEscrowPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_gemini_antigravity_scratch_stratasurge_app_src_dec3351e._.js.map