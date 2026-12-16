"use client";

import { useMemo } from "react";
import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { useConnection, useAnchorWallet } from "@solana/wallet-adapter-react";
import { SystemProgram } from "@solana/web3.js";
import idl from "@/lib/idl/stratasurge.json";
import { PROGRAM_ID } from "@/lib/constants";

export function useStratasurgeProgram() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const readOnlyWallet = useMemo(() => ({
    publicKey: SystemProgram.programId,
    signTransaction: async () => {
      throw new Error("A connected wallet is required to sign this transaction.");
    },
    signAllTransactions: async () => {
      throw new Error("A connected wallet is required to sign this transaction.");
    },
  }), []);

  const provider = useMemo(() => {
    return new AnchorProvider(connection, wallet ?? readOnlyWallet, {
      preflightCommitment: "confirmed",
    });
  }, [connection, readOnlyWallet, wallet]);

  const program = useMemo(() => {
    if (!provider) return null;
    try {
      return new Program(
        { ...idl, address: PROGRAM_ID.toBase58() } as never,
        provider
      );
    } catch {
      return null;
    }
  }, [provider]);

  return {
    program,
    provider,
    connection,
    wallet,
    programId: PROGRAM_ID,
    isConnected: Boolean(wallet?.publicKey),
  };
}
