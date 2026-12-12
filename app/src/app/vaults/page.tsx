"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  ReceiptText,
  Search,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import { Card } from "@/components/ui/Card";
import { EscrowCard } from "@/components/escrow/EscrowCard";
import { SettlementReceipt } from "@/components/escrow/SettlementReceipt";
import type { EscrowState } from "@/types/escrow";

export default function VaultsPage() {
  const { escrows, loading, activeWallet, isWalletConnected } = useEscrows();
  const [query, setQuery] = useState("");
  const [receiptEscrow, setReceiptEscrow] = useState<EscrowState | null>(null);

  const visibleEscrows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return escrows;
    return escrows.filter((escrow) =>
      [
        escrow.escrowId,
        escrow.title,
        escrow.description,
        escrow.publicKey,
        escrow.client,
        escrow.provider,
        escrow.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [escrows, query]);

  const activeCount = escrows.filter((escrow) =>
    ["Funded", "Submitted", "Disputed"].includes(escrow.status)
  ).length;
  const completedCount = escrows.filter((escrow) =>
    ["Completed", "Resolved"].includes(escrow.status)
  ).length;

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between ss-reveal" data-reveal>
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#3BA7F2]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Vault Operations Hub
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B3D91] sm:text-3xl">
            Vaults & Receipts
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#1E4E8C]">
            Inspect every created escrow, open its vault state, or generate a client-side settlement receipt from the stored escrow state.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <div className="rounded-lg border border-[#3BA7F2]/25 bg-white/70 px-3 py-2 text-[#476C9B] backdrop-blur-md">
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">{activeCount}</span> active vaults
          </div>
          <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 px-3 py-2 text-[#476C9B]">
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">{completedCount}</span> completed
          </div>
        </div>
      </div>

      <Card elevated className="mb-6 p-4 sm:p-5 ss-reveal" data-reveal>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-xs text-[#476C9B]">
            <WalletCards className="h-4 w-4 text-[#3BA7F2]" />
            {isWalletConnected
              ? `Connected wallet · ${activeWallet.slice(0, 8)}…${activeWallet.slice(-6)}`
              : "Demo Mode · local escrow state"}
          </div>
          <label className="relative block w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3BA7F2]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search escrow, PDA, wallet..."
              className="h-9 w-full rounded-lg border border-[#3BA7F2]/30 bg-white/80 pl-9 pr-3 text-xs text-[#0B3D91] outline-none ss-tactile transition-shadow placeholder:text-[#476C9B]/70 focus:border-[#3BA7F2] focus:ring-2 focus:ring-[#3BA7F2]/20"
            />
          </label>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => <Card key={item} className="h-72 animate-pulse p-5" />)}
        </div>
      ) : visibleEscrows.length === 0 ? (
        <Card elevated className="p-12 text-center">
          <FileText className="mx-auto h-7 w-7 text-[#3BA7F2]" />
          <p className="mt-3 text-sm font-semibold text-[#0B3D91]">No vaults match this search.</p>
          <p className="mt-1 text-xs text-[#476C9B]">Create an escrow or adjust the search term.</p>
          <Link href="/escrow/new" className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0B3D91] px-4 py-2 text-xs font-semibold text-white">
            Create Escrow <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 ss-reveal-grid">
            {visibleEscrows.map((escrow) => (
              <div key={escrow.publicKey} className="relative ss-reveal" data-reveal>
                <EscrowCard escrow={escrow} activeWallet={activeWallet} />
                <div className="ss-tactile mt-2 flex items-center justify-between rounded-lg border border-[#3BA7F2]/20 bg-white/60 px-3 py-2 text-[10px] backdrop-blur-md">
                  <Link
                    href={`/escrow/${escrow.publicKey}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:text-[#3BA7F2]"
                  >
                    <ShieldCheck className="h-3 w-3" /> Vault Inspector
                  </Link>
                  <button
                    type="button"
                    onClick={() => setReceiptEscrow(escrow)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0B3D91] hover:text-[#3BA7F2]"
                  >
                    <ReceiptText className="h-3 w-3" /> View Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>

        </>
      )}

      {receiptEscrow && (
        <SettlementReceipt
          escrow={receiptEscrow}
          open
          onClose={() => setReceiptEscrow(null)}
        />
      )}
    </div>
  );
}
