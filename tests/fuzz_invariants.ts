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

describe("stratasurge - property & conservation fuzz invariants", () => {
  const envProvider = anchor.AnchorProvider.env();
  const wsConnection = new anchor.web3.Connection(
    envProvider.connection.rpcEndpoint,
    {
      commitment: "confirmed",
      wsEndpoint: envProvider.connection.rpcEndpoint.replace("https://", "wss://"),
    }
  );
  const provider = new anchor.AnchorProvider(wsConnection, envProvider.wallet, {
    commitment: "confirmed",
    preflightCommitment: "confirmed",
  });
  anchor.setProvider(provider);

  const program = anchor.workspace.Stratasurge as Program<Stratasurge>;
  const connection = provider.connection;
  const admin = (provider.wallet as anchor.Wallet).payer;

  const client = Keypair.generate();
  const serviceProvider = Keypair.generate();
  const treasury = Keypair.generate();
  const arbitrator = Keypair.generate();

  let usdcMint: PublicKey;
  let clientUsdc: PublicKey;
  let providerUsdc: PublicKey;
  let treasuryUsdc: PublicKey;
  let configPda: PublicKey;

  before(async () => {
    const tx = new anchor.web3.Transaction();
    for (const kp of [client, serviceProvider, treasury, arbitrator]) {
      tx.add(SystemProgram.transfer({
        fromPubkey: admin.publicKey,
        toPubkey: kp.publicKey,
        lamports: Math.floor((kp === client ? 0.035 : 0.003) * anchor.web3.LAMPORTS_PER_SOL),
      }));
    }
    await provider.sendAndConfirm(tx);

    configPda = PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      program.programId
    )[0];

    // Fetch or initialize config if running standalone
    const existingCfg = await connection.getAccountInfo(configPda);
    if (!existingCfg) {
      usdcMint = await createMint(connection, admin, admin.publicKey, null, 6);
      await program.methods
        .initializeConfig(200)
        .accounts({
          admin: admin.publicKey,
          arbitrator: arbitrator.publicKey,
          treasury: treasury.publicKey,
          usdcMint,
          config: configPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
    } else {
      const cfg = await program.account.protocolConfig.fetch(configPda);
      usdcMint = cfg.usdcMint;
      // Ensure known fee & treasury for invariant checks
      await program.methods
        .updateConfig(250, arbitrator.publicKey, false)
        .accounts({
          admin: admin.publicKey,
          config: configPda,
        })
        .rpc();
    }

    const cfgAfter = await program.account.protocolConfig.fetch(configPda);

    const [cAta, pAta, tAta] = await Promise.all([
      getOrCreateAssociatedTokenAccount(
        connection,
        admin,
        usdcMint,
        client.publicKey
      ),
      getOrCreateAssociatedTokenAccount(
        connection,
        admin,
        usdcMint,
        serviceProvider.publicKey
      ),
      getOrCreateAssociatedTokenAccount(
        connection,
        admin,
        usdcMint,
        cfgAfter.treasury
      ),
    ]);

    clientUsdc = cAta.address;
    providerUsdc = pAta.address;
    treasuryUsdc = tAta.address;

    await mintTo(
      connection,
      admin,
      usdcMint,
      clientUsdc,
      admin,
      100_000_000_000 // 100,000 USDC
    );
  });

  it("Invariant: Exact token conservation across 15 randomized escrow amounts", async () => {
    const cfg = await program.account.protocolConfig.fetch(configPda);
    const feeBps = BigInt(cfg.feeBps);

    for (let i = 0; i < 15; i++) {
      // Test odd primes, dust amounts (1 micro-USDC), and large amounts
      const randomAmount =
        i === 0
          ? 1n
          : i === 1
          ? 999_999_999n
          : BigInt(Math.floor(Math.random() * 500_000_000) + 17);

      const escrowId = new BN(10_000 + i);
      const deadline = new BN(Math.floor(Date.now() / 1000) + 3600);

      const escrowPda = PublicKey.findProgramAddressSync(
        [
          Buffer.from("escrow"),
          client.publicKey.toBuffer(),
          escrowId.toArrayLike(Buffer, "le", 8),
        ],
        program.programId
      )[0];

      const vaultPda = PublicKey.findProgramAddressSync(
        [Buffer.from("vault"), escrowPda.toBuffer()],
        program.programId
      )[0];

      const clientBefore = (await getAccount(connection, clientUsdc)).amount;
      const providerBefore = (await getAccount(connection, providerUsdc)).amount;
      const treasuryBefore = (await getAccount(connection, treasuryUsdc)).amount;

      await program.methods
        .createEscrow(escrowId, new BN(randomAmount.toString()), deadline)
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

      await new Promise((r) => setTimeout(r, 1200));
      await program.methods.submitDeliverable(
          Array.from(crypto.randomBytes(32)),
          Array.from(crypto.randomBytes(64)),
          32
        )
        .accounts({
          provider: serviceProvider.publicKey,
          escrowState: escrowPda,
        })
        .signers([serviceProvider])
        .rpc();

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

      const clientAfter = (await getAccount(connection, clientUsdc)).amount;
      const providerAfter = (await getAccount(connection, providerUsdc)).amount;
      const treasuryAfter = (await getAccount(connection, treasuryUsdc)).amount;

      const clientDelta = clientBefore - clientAfter;
      const providerDelta = providerAfter - providerBefore;
      const treasuryDelta = treasuryAfter - treasuryBefore;

      // Invariant 1: Exact deposit deducted from client
      expect(clientDelta).to.equal(randomAmount);

      // Invariant 2: Exact integer conservation (0 tokens lost or created)
      expect(providerDelta + treasuryDelta).to.equal(randomAmount);

      // Invariant 3: Floor fee rounding matches off-chain bigint arithmetic
      const expectedFee = (randomAmount * feeBps) / 10_000n;
      expect(treasuryDelta).to.equal(expectedFee);
      expect(providerDelta).to.equal(randomAmount - expectedFee);

      // Invariant 4: Vault account completely closed (0 dust)
      const vaultAccount = await connection.getAccountInfo(vaultPda);
      expect(vaultAccount).to.be.null;
    }
  });
});


