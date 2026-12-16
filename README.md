<div align="center">
  <img src="./app/public/logo.png" alt="StrataSurge Logo" width="220" />
  <h1>⚡ StrataSurge — Programmable Milestone Escrow & Atomic Access-Gate Protocol on Solana</h1>
  <p>
    <strong>Non-custodial USDC milestone vaults, AES-256-GCM encrypted IPFS deliverables, sub-second atomic key release, and real-time <code>USDC → INR</code> settlement receipts.</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Solana-Devnet-090D16?style=for-the-badge&logo=solana&logoColor=14F195" alt="Solana Devnet" />
    <img src="https://img.shields.io/badge/Anchor-v0.30.1-512DA8?style=for-the-badge&logo=rust&logoColor=white" alt="Anchor v0.30.1" />
    <img src="https://img.shields.io/badge/Next.js-App_Router-090D16?style=for-the-badge&logo=nextdotjs" alt="Next.js" />
    <img src="https://img.shields.io/badge/Encryption-AES--256--GCM_&_SHA--256-A3E635?style=for-the-badge&logo=letsencrypt&logoColor=090D16" alt="AES-256-GCM" />
  </p>
</div>

---

**Programmable Milestone Escrow, Combination-Safe Vault & INR-Anchored Settlement Protocol on Solana**

StrataSurge is an on-chain milestone escrow and non-custodial settlement protocol built on Solana using the Anchor framework. It enables clients and providers (freelancers, agencies, and cross-border merchants) to lock USDC in Program Derived Address (PDA) vaults, bind encrypted deliverables via IPFS CIDs and SHA-256 proofs, enforce cryptographic 3-turn vault unsealing upon milestone approval, resolve disputes via designated arbitrators, and generate real-time `USDC → INR` audit receipts and tax invoices.

---

## Deployed Devnet Program

- **Cluster:** Solana Devnet (`https://api.devnet.solana.com`)
- **Program ID:** `Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm`
- **Devnet USDC Mint:** `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`
- **Solana Explorer:** [View Program on Solana Explorer (Devnet)](https://explorer.solana.com/address/Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm?cluster=devnet)
- **Protocol Settlement Fee:** `200 bps` (`2.00%` provider settlement fee; `0.00%` customer fee)

---

## System Architecture

```text
+-------------------+        1. initialize_escrow (USDC)         +------------------------+
|   Client / Payer  | -----------------------------------------> |   Escrow State PDA     |
+-------------------+                                            | ["escrow", client, id] |
         |                                                       +------------------------+
         | 3. approve_and_release                                            |
         |    (3-Turn Dial Unseal)                                           | owns
         v                                                                   v
+-------------------+          2. submit_milestone               +------------------------+
| Provider/Merchant | -----------------------------------------> |    USDC Vault PDA      |
+-------------------+      (IPFS CID + SHA-256 + Enc. Key)       |   ["vault", escrow]    |
         ^                                                       +------------------------+
         |                                                         |                    |
         | 4a. Net Payout (98%)                                    | 4b. Fee (2%)       |
         +---------------------------------------------------------+                    v
                                                                              +------------------+
                                                                              | Protocol Treasury |
                                                                              +------------------+

         [Dispute Path]: raise_dispute ---> Arbitrator ---> resolve_dispute (Custom BPS Split)
```

### Escrow State Machine

```text
  [initialize_escrow]
         │
         ▼
     ┌────────┐     [cancel_expired]        ┌───────────┐
     │ FUNDED │ ──────────────────────────► │ CANCELLED │
     └────────┘                             └───────────┘
         │
         │ [submit_milestone]
         ▼
   ┌───────────┐   [approve_and_release]    ┌───────────┐
   │ SUBMITTED │ ─────────────────────────► │ COMPLETED │
   └───────────┘                            └───────────┘
         │
         │ [raise_dispute]
         ▼
   ┌──────────┐     [resolve_dispute]       ┌──────────┐
   │ DISPUTED │ ──────────────────────────► │ RESOLVED │
   └──────────┘                             └──────────┘
```

---

## Program Specifications

### Program Derived Addresses (PDAs)

| Account | Seeds | Purpose |
| :--- | :--- | :--- |
| **ProtocolConfig** | `["config"]` | Stores global protocol authority, treasury wallet, arbitrator authority, and `fee_bps` (`200` = `2.00%`). |
| **EscrowState** | `["escrow", client.key(), escrow_id.to_le_bytes()]` | Stores parties (`buyer`/`client`, `seller`/`provider`), locked USDC amount, deadline, milestone metadata, `ipfs_cid`, `deliverable_hash` (SHA-256), encrypted decryption key bytes, and lifecycle `status`. |
| **Vault Authority / Token Account** | `["vault", escrow.key()]` | Non-custodial SPL Token vault holding locked USDC until atomic release, dispute split, or expiration refund. |

### Instructions

| Instruction | Signer | Description |
| :--- | :--- | :--- |
| `initialize_config` | Protocol Admin | Initializes global `ProtocolConfig` with treasury account, arbitrator authority, and protocol fee basis points (`200 bps`). |
| `update_config` | Protocol Admin | Updates fee basis points (capped at `1000 bps` / `10%`), treasury destination, or designated arbitrator public key. |
| `initialize_escrow` | Client | Creates `EscrowState` PDA, derives `Vault` PDA, and transfers principal USDC from Client ATA into the Vault. |
| `submit_milestone` | Provider | Commits deliverable `ipfs_cid`, 32-byte `deliverable_hash` (SHA-256), and sealed decryption key payload; transitions status to `Submitted`. |
| `approve_and_release` | Client | Atomically unseals the decryption key for the Client, deducts the `2.00%` protocol fee to Treasury, transfers `98.00%` net USDC to the Provider, and refunds account rent. |
| `raise_dispute` | Client or Provider | Freezes vault settlement and transitions escrow status to `Disputed` for arbitrator review. |
| `resolve_dispute` | Arbitrator | Splits locked Vault USDC between Client and Provider according to arbitrator-determined basis points, toggles key release, and marks escrow `Resolved`. |
| `cancel_expired` | Client | Refunds 100% of locked USDC from Vault back to Client if the deliverable deadline expires without submission. |

---

## Key Features

- **Atomic Key-for-Payment Settlement:** Prevents unilateral delivery or non-payment—the AES-256-GCM decryption key is only unsealed on-chain upon payout execution.
- **Tactile Combination-Safe Vault UI:** Interactive 3-turn rotary combination dial (`Decryption Key Vault`) that unlocks the deliverable gate to reveal the AES-256 decryption key and IPFS CID.
- **Live WebSocket `USDC → INR` FX Engine:** Real-time Coinbase WebSocket (`USDC-USD`) paired with redundant live `USD/INR` FX feeds (`open.er-api.com`, `frankfurter.app`) for instant INR liquidity valuation across all escrows.
- **Thermal Settlement Receipt & Tax Invoice:** Generates verifiable on-chain audit receipts with PDA references, transaction signatures, one-click JSON audit export, and print-ready A4 PDF invoices.

---

## Tech Stack

- **Smart Contract:** Rust, Anchor Framework (`v0.30.1`), Solana SPL Token
- **Frontend Terminal:** Next.js (App Router), TypeScript, Tailwind CSS
- **Wallet & RPC Integration:** `@solana/wallet-adapter-react`, `@coral-xyz/anchor`, `@solana/web3.js`, `@solana/spl-token`
- **Testing:** Mocha, Chai, TypeScript Anchor Client

---

## Local Setup & Reproducible Devnet Tests

### Prerequisites
- Rust & Cargo (`1.85+`)
- Solana CLI (`v2.x+`) configured to Devnet (`solana config set --url devnet`)
- Anchor CLI (`v0.30.1`)
- Node.js (`v20+`) & Yarn / npm

### 1. Build & Deploy Anchor Program
```bash
git clone [https://github.com/Torqued-codes/stratasurge.git](https://github.com/Torqued-codes/stratasurge.git)
cd stratasurge
anchor keys sync
anchor build
anchor deploy --provider.cluster devnet
```

### 2. Run Devnet Integration Test Suite
```bash
yarn install
anchor test --skip-local-validator --skip-deploy --provider.cluster devnet
```

### 3. Run the Next.js Frontend
```bash
cd app
cp ../target/idl/stratasurge.json src/lib/idl/stratasurge.json
npm install
npm run dev
```

Configure `app/.env.local`:
```env
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_RPC_URL=[https://api.devnet.solana.com](https://api.devnet.solana.com)
NEXT_PUBLIC_PROGRAM_ID=Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm
NEXT_PUBLIC_USDC_MINT=4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU
```

---

## 🧪 Verification & Test Suite

The Anchor program (`Evu3uSTM4ho7AFG7qXZGgJUsXNzg4NrVbvmiUmzLbRSm`) is verified on Solana Devnet with an end-to-end TypeScript integration suite covering protocol guardrails, happy-path atomic settlement, deadline refunds, and dispute resolution:

1. **Fee Cap Validation:** Rejects `ProtocolConfig` updates where `fee_bps > 1000` (10%).
2. **Global Config Setup:** Initializes/updates `ProtocolConfig` with a 200 bps (2%) protocol fee.
3. **Creation Guardrails:** Enforces non-zero amounts, future deadlines, and prevents self-escrow (`buyer != seller`).
4. **Atomic Happy Path:** Executes `initialize_escrow` → `submit_milestone` → `approve_and_release` (98% provider payout, 2% treasury fee, rent refund, and decryption key unlock).
5. **Expiry & Refund:** Executes `cancel_expired` on unsubmitted past-deadline escrows for a 100% USDC refund to the client.
6. **Dispute & Arbitration:** Executes `raise_dispute` → `resolve_dispute` with custom split distribution and conditional key release.

```bash
anchor test --skip-local-validator --skip-deploy --provider.cluster devnet
```

<img width="1105" height="346" alt="StrataSurge Anchor Test Suite Passing" src="https://github.com/user-attachments/assets/a76c1694-1f9d-40ab-ad0e-cbb005c01fa9" />


## MIT License

Copyright (c) 2026 Minaal S Naik

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
