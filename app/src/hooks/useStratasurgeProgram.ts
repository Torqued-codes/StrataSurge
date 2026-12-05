"use client";

import { useMemo } from "react";
import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { useConnection, useAnchorWallet } from "@solana/wallet-adapter-react";
import idl from "@/lib/idl/stratasurge.json";
import { PROGRAM_ID } from "@/lib/constants";

export function useStratasurgeProgram() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();

  const provider = useMemo(() => {
    if (!wallet) return null;
    return new AnchorProvider(connection, wallet, {
      preflightCommitment: "confirmed",
    });
  }, [connection, wallet]);

  const program = useMemo(() => {
    if (!provider) return null;
    try {
      return new Program(idl as never, provider);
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
