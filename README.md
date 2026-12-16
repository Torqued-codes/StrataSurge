<div align="center">
  <img src="./app/public/logo.png" alt="StrataSurge Logo" width="220" />
  <h1>⚡ StrataSurge — Programmable Milestone Escrow & Atomic Access-Gate Protocol on Solana</h1>
  <p>
    <strong>Non-custodial USDC milestone vaults, AES-256-GCM encrypted IPFS deliverables, sub-second atomic key release, and real-time <code>USDC → INR</code> settlement receipts.</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Solana-Devnet-090D16?style=for-the-badge&logo=solana&logoColor=14F195" alt="Solana Devnet" />
    <img src="https://img.shields.io/badge/Anchor-v0.31.1-512DA8?style=for-the-badge&logo=rust&logoColor=white" alt="Anchor v0.31.1" />
    <img src="https://img.shields.io/badge/Next.js-App_Router-090D16?style=for-the-badge&logo=nextdotjs" alt="Next.js" />
    <img src="https://img.shields.io/badge/Encryption-AES--256--GCM_&_SHA--256-A3E635?style=for-the-badge" alt="AES-256-GCM" />
  </p>
</div>

---

**Programmable Milestone Escrow, Combination-Safe Vault & INR-Anchored Settlement Protocol on Solana**

StrataSurge is an on-chain milestone escrow and non-custodial settlement protocol built on Solana using the Anchor framework. It enables clients and providers (freelancers, agencies, and cross-border merchants) to lock USDC in Program Derived Address (PDA) vaults, bind encrypted deliverables via IPFS CIDs and SHA-256 proofs, enforce cryptographic 3-turn vault unsealing upon milestone approval, resolve disputes via designated arbitrators, and generate real-time `USDC → INR` audit receipts and tax invoices.

---

## Deployed Devnet Program

* **Cluster:** Solana Devnet (`[https://api.devnet.solana.com](https://api.devnet.solana.com)`)
* **Program ID:** `3Kx4Vd9yjxRz8Zf7HAHyU236QXaKPAP2rDiHnQngK8aX`
* **Solana Explorer:** [View Program on Solana Explorer (Devnet)](https://explorer.solana.com/address/3Kx4Vd9yjxRz8Zf7HAHyU236QXaKPAP2rDiHnQngK8aX?cluster=devnet)
* **Protocol Settlement Fee:** `200 bps` (`2.00%` provider settlement fee; `0.00%` customer fee)

---

## System Architecture

```text
+-------------------+          1. create_escrow (USDC)           +------------------------+
|   Client / Payer  | -----------------------------------------> |   Escrow State PDA     |
+-------------------+                                            | ["escrow", client, id] |
         |                                                       +------------------------+
         | 3. approve_and_unlock                                             |
         |    (3-Turn Dial Unseal)                                           | owns
         v                                                                   v
+-------------------+          2. submit_deliverable             +------------------------+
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
  [create_escrow]
         │
         ▼
     ┌────────┐   [cancel_expired_escrow]   ┌───────────┐
     │ FUNDED │ ──────────────────────────► │ CANCELLED │
     └────────┘                             └───────────┘
         │
         │ [submit_deliverable]
         ▼
   ┌───────────┐   [approve_and_unlock]     ┌───────────┐
   │ SUBMITTED │ ─────────────────────────► │ COMPLETED │
   └───────────┘                            └───────────┘
         │
         │ [raise_dispute]
         ▼
   ┌──────────┐    [resolve_dispute]        ┌──────────┐
   │ DISPUTED │ ──────────────────────────► │ RESOLVED │
   └──────────┘                             └──────────┘
```

---

## Program Specifications

### Program Derived Addresses (PDAs)

| Account | Seeds | Purpose |
| :--- | :--- | :--- |
| **ProtocolConfig** | `["config"]` | Stores global protocol authority, treasury wallet, arbitrator authority, and `fee_bps` (`200` = `2.00%`). |
| **EscrowState** | `["escrow", client.key(), escrow_id.to_le_bytes()]` | Stores parties (`client`, `provider`), locked USDC amount, deadline, milestone metadata, `ipfs_cid`, `deliverable_hash` (SHA-256), encrypted decryption key bytes, and lifecycle `status`. |
| **Vault Authority / Token Account** | `["vault", escrow.key()]` | Non-custodial SPL Token vault holding locked USDC until atomic release, dispute split, or expiration refund. |

### Instructions

| Instruction | Signer | Description |
| :--- | :--- | :--- |
| `initialize_config` | Protocol Admin | Initializes global `ProtocolConfig` with treasury account and protocol fee basis points (`200 bps`). |
| `update_config` | Protocol Admin | Updates fee basis points, treasury destination, or designated arbitrator public key. |
| `create_escrow` | Client | Creates `EscrowState` PDA, derives `Vault` PDA, and transfers principal USDC from Client ATA into the Vault. |
| `submit_deliverable` | Provider | Commits deliverable `ipfs_cid`, 32-byte `deliverable_hash` (SHA-256), and sealed decryption key payload; transitions status to `Submitted`. |
| `approve_and_unlock` | Client | Atomically unseals the decryption key for the Client, deducts the `2.00%` protocol fee to Treasury, and transfers `98.00%` net USDC to the Provider. |
| `raise_dispute` | Client or Provider | Freezes vault settlement and transitions escrow status to `Disputed` for arbitrator review. |
| `resolve_dispute` | Arbitrator | Splits locked Vault USDC between Client and Provider according to arbitrator-determined basis points and marks escrow `Resolved`. |
| `cancel_expired_escrow` | Client | Refunds 100% of locked USDC from Vault back to Client if the deliverable deadline expires without submission. |

---

## Key Features

* **Atomic Key-for-Payment Settlement:** Prevents unilateral delivery or non-payment—the decryption key is only unsealed on-chain upon payout execution.
* **Tactile Combination-Safe Vault UI:** Interactive 3-turn rotary combination dial (`Decryption Key Vault`) that unlocks the deliverable gate to reveal the AES-256 decryption key and IPFS CID.
* **Live WebSocket `USDC → INR` FX Engine:** Real-time Coinbase WebSocket (`USDC-USD`) paired with redundant live `USD/INR` FX feeds (`open.er-api.com`, `frankfurter.app`) for instant INR liquidity valuation across all escrows.
* **Thermal Settlement Receipt & Tax Invoice:** Generates verifiable on-chain audit receipts with PDA references, transaction signatures, one-click JSON audit export, and print-ready A4 PDF invoices.

---

## Tech Stack

* **Smart Contract:** Rust, Anchor Framework (`v0.31.1`), Solana SPL Token
* **Frontend Terminal:** Next.js (App Router), TypeScript, Tailwind CSS
* **Wallet & RPC Integration:** `@solana/wallet-adapter-react`, `@coral-xyz/anchor`, `@solana/web3.js`
* **Testing:** Mocha, Chai, TypeScript Anchor Client

---

## Local Setup & Reproducible Devnet Tests

### Prerequisites
* Rust & Cargo (`1.85+`)
* Solana CLI (`v2.x+`) configured to Devnet (`solana config set --url devnet`)
* Anchor CLI (`v0.31.1`)
* Node.js (`v20+`) & Yarn / npm

### 1. Build & Deploy Anchor Program
```bash
git clone <YOUR_GITHUB_REPO_URL>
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
NEXT_PUBLIC_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_PROGRAM_ID=3Kx4Vd9yjxRz8Zf7HAHyU236QXaKPAP2rDiHnQngK8aX
```

---

## Devnet Test Execution Proof

![StrataSurge Devnet Passing Tests](./docs/devnet-tests.png)
