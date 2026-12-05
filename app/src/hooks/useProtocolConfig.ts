"use client";

import { useState, useEffect, useCallback } from "react";
import { ProtocolConfig } from "@/types/escrow";
import {
  DEMO_ARBITRATOR_PUBKEY,
  DEMO_CLIENT_PUBKEY,
  DEMO_TREASURY_PUBKEY,
  PROTOCOL_FEE_BPS,
} from "@/lib/constants";
import { getProtocolConfigPda } from "@/lib/pda";
import { useStratasurgeProgram } from "./useStratasurgeProgram";

const DEFAULT_CONFIG: ProtocolConfig = {
  authority: DEMO_CLIENT_PUBKEY,
  arbitrator: DEMO_ARBITRATOR_PUBKEY,
  treasury: DEMO_TREASURY_PUBKEY,
  feeBps: PROTOCOL_FEE_BPS,
  isPaused: false,
  bump: 255,
};

export function useProtocolConfig() {
  const { program } = useStratasurgeProgram();
  const [config, setConfig] = useState<ProtocolConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(false);
  const [isLiveOnChain, setIsLiveOnChain] = useState(false);

  const [configPda] = getProtocolConfigPda();

  const refreshConfig = useCallback(async () => {
    if (!program) {
      setIsLiveOnChain(false);
      return;
    }
    setLoading(true);
    try {
      const accountNamespace = program.account as Record<
        string,
        { fetchNullable: (pda: unknown) => Promise<Record<string, unknown> | null> }
      >;
      const fetched = await accountNamespace.protocolConfig?.fetchNullable(
        configPda
      );
      if (fetched) {
        setConfig({
          authority: String(fetched.authority),
          arbitrator: String(fetched.arbitrator),
          treasury: String(fetched.treasury),
          feeBps: Number(fetched.feeBps ?? PROTOCOL_FEE_BPS),
          isPaused: Boolean(fetched.isPaused),
          bump: Number(fetched.bump ?? 255),
        });
        setIsLiveOnChain(true);
      } else {
        setIsLiveOnChain(false);
      }
    } catch {
      setIsLiveOnChain(false);
    } finally {
      setLoading(false);
    }
  }, [program, configPda]);

  useEffect(() => {
    void refreshConfig();
  }, [refreshConfig]);

  return {
    config,
    configPda: configPda.toBase58(),
    loading,
    isLiveOnChain,
    refreshConfig,
  };
}
