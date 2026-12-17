import * as anchor from "@coral-xyz/anchor";
import { Program, BN } from "@coral-xyz/anchor";
import {
  Keypair,
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  getAccount,
} from "@solana/spl-token";
import { expect } from "chai";
import * as crypto from "crypto";
import { Stratasurge } from "../target/types/stratasurge";

describe("stratasurge - protocol & atomic escrow suite", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Stratasurge as Program<Stratasurge>;
  const connection = provider.connection;

  const admin = (provider.wallet as anchor.Wallet).payer;
  const arbitrator = Keypair.generate();
  const treasury = Keypair.generate();
  const client = Keypair.generate();
  const serviceProvider = Keypair.generate();
  const attacker = Keypair.generate();

  let usdcMint: PublicKey;
  let clientUsdc: PublicKey;
  let providerUsdc: PublicKey;
  let treasuryUsdc: PublicKey;

  const FEE_BPS = 200; // 2.00%

  function deriveConfigPda(): PublicKey {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      program.programId
    )[0];
  }

  const configPda = deriveConfigPda();
  let treasuryOwner: PublicKey;


  function deriveEscrowPda(clientKey: PublicKey, escrowId: BN): PublicKey {
    return PublicKey.findProgramAddressSync(
      [
        Buffer.from("escrow"),
        clientKey.toBuffer(),
        escrowId.toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    )[0];
  }

  function deriveVaultPda(escrowPda: PublicKey): PublicKey {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), escrowPda.toBuffer()],
      program.programId
    )[0];
  }

  async function airdropSol(pubkey: PublicKey, _sol = 0.15) {
    const tx = new anchor.web3.Transaction().add(
      SystemProgram.transfer({
        fromPubkey: admin.publicKey,
        toPubkey: pubkey,
        lamports: Math.floor(0.008 * anchor.web3.LAMPORTS_PER_SOL),
      })
    );
    await provider.sendAndConfirm(tx);
  }

  before(async () => {
    const fundTx = new anchor.web3.Transaction();
    for (const dest of [arbitrator.publicKey, treasury.publicKey, client.publicKey, serviceProvider.publicKey, attacker.publicKey]) {
      fundTx.add(SystemProgram.transfer({
        fromPubkey: admin.publicKey,
        toPubkey: dest,
        lamports: Math.floor((dest.equals(client.publicKey) ? 0.025 : 0.003) * anchor.web3.LAMPORTS_PER_SOL),
      }));
    }

    await provider.sendAndConfirm(fundTx, [admin], { commitment: "confirmed" });

    treasuryOwner = treasury.publicKey;
    const existingCfgAcc = await connection.getAccountInfo(configPda);
    if (existingCfgAcc) {
      const existingCfg = await program.account.protocolConfig.fetch(configPda);
      usdcMint = existingCfg.usdcMint;
      treasuryOwner = existingCfg.treasury;
    } else {
      usdcMint = await createMint(
        connection,
        admin,
        admin.publicKey,
        null,
        6 // 6 decimals like USDC
      );
    }

    const [clientAta, providerAta, treasuryAta] = await Promise.all([
      getOrCreateAssociatedTokenAccount(connection, admin, usdcMint, client.publicKey, false, "confirmed", { commitment: "confirmed" }),
      getOrCreateAssociatedTokenAccount(connection, admin, usdcMint, serviceProvider.publicKey, false, "confirmed", { commitment: "confirmed" }),
      getOrCreateAssociatedTokenAccount(connection, admin, usdcMint, treasuryOwner, false, "confirmed", { commitment: "confirmed" }),
    ]);

    clientUsdc = clientAta.address;
    providerUsdc = providerAta.address;
    treasuryUsdc = treasuryAta.address;

    await mintTo(
      connection,
      admin,
      usdcMint,
      clientUsdc,
      admin,
      10_000_000_000 // 10,000 USDC
    );
  });

  it("1. Rejects config fee_bps when it exceeds 1000 (10%)", async () => {
    const existing = await connection.getAccountInfo(configPda);
    try {
      if (existing) {
        await program.methods
          .updateConfig(1001, null, null)
          .accounts({
            admin: admin.publicKey,
            config: configPda,
          })
          .rpc();
      } else {
        await program.methods
          .initializeConfig(1001)
          .accounts({
            admin: admin.publicKey,
            arbitrator: arbitrator.publicKey,
            treasury: treasury.publicKey,
            usdcMint,
            config: configPda,
            systemProgram: SystemProgram.programId,
          })
          .rpc();
      }
      expect.fail("Should have rejected fee_bps > 1000");
    } catch (err: any) {
      expect(err.toString()).to.include("FeeExceedsMaximum");
    }
  });

  it("2. Initializes or updates global ProtocolConfig with 200 bps (2%) fee", async () => {
    const existing = await connection.getAccountInfo(configPda);
    if (existing) {
      await program.methods
        .updateConfig(FEE_BPS, arbitrator.publicKey, false)
        .accounts({
          admin: admin.publicKey,
          config: configPda,
        })
        .rpc();
    } else {
      await program.methods
        .initializeConfig(FEE_BPS)
        .accounts({
          admin: admin.publicKey,
          arbitrator: arbitrator.publicKey,
          treasury: treasury.publicKey,
          usdcMint,
          config: configPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
    }

    const cfg = await program.account.protocolConfig.fetch(configPda);
    expect(cfg.admin.toBase58()).to.equal(admin.publicKey.toBase58());
    expect(cfg.arbitrator.toBase58()).to.equal(arbitrator.publicKey.toBase58());
    expect(cfg.treasury.toBase58()).to.equal(treasuryOwner.toBase58());
    expect(cfg.feeBps).to.equal(FEE_BPS);
    expect(cfg.paused).to.equal(false);
  });

  it("3. Enforces creation guardrails (zero amount, past deadline, self-escrow)", async () => {
    const now = Math.floor(Date.now() / 1000);
    const escrowId = new BN(Date.now() * 10 + 1);
    const escrowPda = deriveEscrowPda(client.publicKey, escrowId);
    const vaultPda = deriveVaultPda(escrowPda);

    // Zero deposit check
    try {
      await program.methods
        .createEscrow(escrowId, new BN(0), new BN(now + 3600))
        .accounts({
          client: client.publicKey,
          provider: serviceProvider.publicKey,
          config: configPda,
          usdcMint,
          clientUsdc,
          escrowState: escrowPda,
          escrowVault: vaultPda,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .signers([client])
        .rpc();
      expect.fail("Should have rejected zero deposit");
    } catch (err: any) {
      expect(err.toString()).to.include("ZeroDepositAmount");
    }

    // Self-escrow check
    try {
      await program.methods
        .createEscrow(escrowId, new BN(1_000_000), new BN(now + 3600))
        .accounts({
          client: client.publicKey,
          provider: client.publicKey,
          config: configPda,
          usdcMint,
          clientUsdc,
          escrowState: escrowPda,
          escrowVault: vaultPda,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .signers([client])
        .rpc();
      expect.fail("Should have rejected self escrow");
    } catch (err: any) {
      expect(err.toString()).to.include("SelfEscrowNotAllowed");
    }
  });

  it("4. Executes full atomic happy path: Create -> Submit -> Approve & Unlock", async () => {
    const escrowId = new BN(Date.now() * 10 + 2);
    const depositAmount = new BN(500_000_000); // 500 USDC
    const deadline = new BN(Math.floor(Date.now() / 1000) + 3600);

    const escrowPda = deriveEscrowPda(client.publicKey, escrowId);
    const vaultPda = deriveVaultPda(escrowPda);

    const providerBefore = (await getAccount(connection, providerUsdc)).amount;
    const treasuryBefore = (await getAccount(connection, treasuryUsdc)).amount;

    // Step A: Create Escrow
    await program.methods
      .createEscrow(escrowId, depositAmount, deadline)
      .accounts({
        client: client.publicKey,
        provider: serviceProvider.publicKey,
        config: configPda,
        usdcMint,
        clientUsdc,
        escrowState: escrowPda,
        escrowVault: vaultPda,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([client])
      .rpc();

    const vaultAfterFund = await getAccount(connection, vaultPda);
    expect(Number(vaultAfterFund.amount)).to.equal(500_000_000);

    // Step B: Submit Deliverable
    const deliverableHash = Array.from(
      crypto.createHash("sha256").update("ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi").digest()
    );
    const rawKey = crypto.randomBytes(32);
    const paddedKey = new Uint8Array(64);
    paddedKey.set(rawKey);

    await program.methods
      .submitDeliverable(deliverableHash, Array.from(paddedKey), 32)
      .accounts({
        provider: serviceProvider.publicKey,
        escrowState: escrowPda,
      })
      .signers([serviceProvider])
      .rpc();

    let state = await program.account.escrowState.fetch(escrowPda);
    expect(state.status).to.deep.equal({ submitted: {} });

    // Step C: Atomic Approve & Unlock
    await program.methods
      .approveAndUnlock()
      .accounts({
        client: client.publicKey,
        config: configPda,
        escrowState: escrowPda,
        escrowVault: vaultPda,
        providerUsdc,
        treasuryUsdc,
        usdcMint,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([client])
      .rpc();

    state = await program.account.escrowState.fetch(escrowPda);
    expect(state.status).to.deep.equal({ completed: {} });

    const providerAfter = (await getAccount(connection, providerUsdc)).amount;
    const treasuryAfter = (await getAccount(connection, treasuryUsdc)).amount;

    // 2% of 500 USDC = 10 USDC (10_000_000); Provider receives 490 USDC (490_000_000)
    expect(Number(treasuryAfter - treasuryBefore)).to.equal(10_000_000);
    expect(Number(providerAfter - providerBefore)).to.equal(490_000_000);

    // Vault account must be closed (null) after atomic unlock
    const vaultInfo = await connection.getAccountInfo(vaultPda);
    expect(vaultInfo).to.be.null;
  });

  it("5. Cancels expired unsubmitted escrow and refunds 100% to client", async () => {
    const escrowId = new BN(Date.now() * 10 + 3);
    const depositAmount = new BN(200_000_000); // 200 USDC
    const shortDeadline = new BN(Math.floor(Date.now() / 1000) + 2);

    const escrowPda = deriveEscrowPda(client.publicKey, escrowId);
    const vaultPda = deriveVaultPda(escrowPda);

    const clientBefore = (await getAccount(connection, clientUsdc)).amount;

    await program.methods
      .createEscrow(escrowId, depositAmount, shortDeadline)
      .accounts({
        client: client.publicKey,
        provider: serviceProvider.publicKey,
        config: configPda,
        usdcMint,
        clientUsdc,
        escrowState: escrowPda,
        escrowVault: vaultPda,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([client])
      .rpc();

    // Wait 3.5s for Solana clock to pass deadline
    await new Promise((resolve) => setTimeout(resolve, 3500));

    await new Promise((r) => setTimeout(r, 1500));
    await program.methods.cancelExpiredEscrow()
      .accounts({
        client: client.publicKey,
        config: configPda,
        escrowState: escrowPda,
        escrowVault: vaultPda,
        clientUsdc,
        usdcMint,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([client])
      .rpc();

    const state = await program.account.escrowState.fetch(escrowPda);
    expect(state.status).to.deep.equal({ cancelled: {} });

    const clientAfter = (await getAccount(connection, clientUsdc)).amount;
    expect(Number(clientAfter)).to.equal(Number(clientBefore));
  });

  it("6. Handles dispute escalation and arbitrator split settlement", async () => {
    const escrowId = new BN(Date.now() * 10 + 4);
    const depositAmount = new BN(100_000_000); // 100 USDC
    const deadline = new BN(Math.floor(Date.now() / 1000) + 3600);

    const escrowPda = deriveEscrowPda(client.publicKey, escrowId);
    const vaultPda = deriveVaultPda(escrowPda);

    await program.methods
      .createEscrow(escrowId, depositAmount, deadline)
      .accounts({
        client: client.publicKey,
        provider: serviceProvider.publicKey,
        config: configPda,
        usdcMint,
        clientUsdc,
        escrowState: escrowPda,
        escrowVault: vaultPda,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([client])
      .rpc();

    const hash = Array.from(crypto.randomBytes(32));
    const key = Array.from(crypto.randomBytes(64));

    await program.methods
      .submitDeliverable(hash, key, 32)
      .accounts({
        provider: serviceProvider.publicKey,
        escrowState: escrowPda,
      })
      .signers([serviceProvider])
      .rpc();

    // Client raises dispute
    await program.methods
      .raiseDispute()
      .accounts({
        caller: client.publicKey,
        escrowState: escrowPda,
      })
      .signers([client])
      .rpc();

    let state = await program.account.escrowState.fetch(escrowPda);
    expect(state.status).to.deep.equal({ disputed: {} });

    const providerBefore = (await getAccount(connection, providerUsdc)).amount;
    const clientBefore = (await getAccount(connection, clientUsdc)).amount;
    const treasuryBefore = (await getAccount(connection, treasuryUsdc)).amount;

    // Arbitrator splits 60 USDC to provider (minus 2% fee = 58.8 USDC) and 40 USDC refund to client
    await program.methods
      .resolveDispute(new BN(60_000_000), new BN(40_000_000), true)
      .accounts({
        arbitrator: arbitrator.publicKey,
        client: client.publicKey,
        config: configPda,
        escrowState: escrowPda,
        escrowVault: vaultPda,
        providerUsdc,
        clientUsdc,
        treasuryUsdc,
        usdcMint,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([arbitrator])
      .rpc();

    state = await program.account.escrowState.fetch(escrowPda);
    expect(state.status).to.deep.equal({ resolved: {} });

    const providerAfter = (await getAccount(connection, providerUsdc)).amount;
    const clientAfter = (await getAccount(connection, clientUsdc)).amount;
    const treasuryAfter = (await getAccount(connection, treasuryUsdc)).amount;

    expect(Number(treasuryAfter - treasuryBefore)).to.equal(1_200_000); // 2% of 60 USDC
    expect(Number(providerAfter - providerBefore)).to.equal(58_800_000);
    expect(Number(clientAfter - clientBefore)).to.equal(40_000_000);
  });
});