"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
  Search,
} from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import {
  formatInrFromRaw,
  formatUsdc,
  shortenAddress,
} from "@/lib/constants";
import { useFxRate } from "@/context/FxRateContext";
import { Card } from "@/components/ui/Card";
import { SettlementReceipt } from "@/components/escrow/SettlementReceipt";
import type { EscrowState } from "@/types/escrow";

type DisplayCurrency = "USDC" | "SOL" | "ETH";

function GateStatusIndicator({ escrow }: { escrow: Record<string, any> }) {
  const isUnlocked =
    escrow.status === "Completed" ||
    escrow.status === "Resolved" ||
    Boolean(escrow.keyUnlocked) ||
    Boolean(escrow.unlocked);

  const label = isUnlocked ? "Key Unlocked" : "Gate Locked";
  const iconSrc = isUnlocked ? "/key.png" : "/lock.png";

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#F4F4F5]">
      <img
        src={iconSrc}
        alt={label}
        className="h-5 w-5 shrink-0 object-contain"
      />
      <span>{label}</span>
    </span>
  );
}

function TiltEscrowCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 7).toFixed(2)),
      rotateY: Number((x * 7).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: "transform 160ms ease-out, border-color 150ms ease",
        willChange: "transform",
      }}
      className={className}
    >
      {children}
    </div>
  );
}

export default function VaultsPage() {
  const { escrows, loading, activeWallet, isWalletConnected } = useEscrows();
  const { usdcInrRate } = useFxRate();
  const [query, setQuery] = useState("");
  const [currency, setCurrency] = useState<DisplayCurrency>("USDC");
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

  const formatInSelectedCurrency = (rawAmount: number) => {
    const usdcValue = Number(formatUsdc(rawAmount).replace(/,/g, ""));
    if (!Number.isFinite(usdcValue)) return `${formatUsdc(rawAmount)} USDC`;

    if (currency === "SOL") {
      return `${(usdcValue / 180).toFixed(3)} SOL`;
    }
    if (currency === "ETH") {
      return `${(usdcValue / 3400).toFixed(4)} ETH`;
    }
    return `${formatUsdc(rawAmount)} USDC`;
  };

  return (
    <div className="ss-operational-view relative mx-auto max-w-7xl overflow-x-clip px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 sm:mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#3BA7F2]">
            <img
              src="/vault.png"
              alt="Vault Operations Hub"
              className="h-4 w-4 shrink-0 object-contain"
            />
            <span>Vault Operations Hub</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B3D91] sm:text-3xl">
            Vaults & Receipts
          </h1>
          <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#1E4E8C]">
            Inspect every created escrow, open its vault state, or generate a client-side settlement receipt from the stored escrow state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs">
          {/* Currency Switcher: USDC / SOL / ETH */}
          <div
            className="inline-flex rounded-lg border border-white/[0.14] bg-[#121215] p-1"
            role="group"
            aria-label="Select display currency"
          >
            {(["USDC", "SOL", "ETH"] as const).map((unit) => {
              const active = currency === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setCurrency(unit)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C6F432] text-[#0B0B0C] font-bold"
                      : "text-[#D4D4D8] hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {unit}
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-[#3BA7F2]/25 bg-white/70 px-3 py-2 text-[#476C9B] backdrop-blur-md">
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">{activeCount}</span> active vaults
          </div>
          <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 px-3 py-2 text-[#476C9B]">
            <span className="font-mono font-bold tabular-nums text-[#0B3D91]">{completedCount}</span> completed
          </div>
        </div>
      </div>

      <Card elevated className="mb-6 p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-xs text-[#476C9B] min-w-0">
            <img
              src="/wallet.png"
              alt="Wallet status"
              className="h-5 w-5 shrink-0 object-contain"
            />
            <span className="truncate">
              {isWalletConnected
                ? `Connected wallet · ${activeWallet.slice(0, 8)}…${activeWallet.slice(-6)}`
                : "Demo Mode · local escrow state"}
            </span>
          </div>
          <label className="relative block w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3BA7F2]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search escrow, PDA, wallet..."
              className="h-9 w-full rounded-lg border border-[#3BA7F2]/30 bg-white/80 pl-9 pr-3 text-xs text-[#0B3D91] outline-none transition-shadow placeholder:text-[#476C9B]/70 focus:border-[#3BA7F2] focus:ring-2 focus:ring-[#3BA7F2]/20"
            />
          </label>
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Card key={item} className="h-72 animate-pulse p-5" />
          ))}
        </div>
      ) : visibleEscrows.length === 0 ? (
        <Card elevated className="p-8 sm:p-12 text-center">
          <FileText className="mx-auto h-7 w-7 text-[#3BA7F2]" />
          <p className="mt-3 text-sm font-semibold text-[#0B3D91]">No vaults match this search.</p>
          <p className="mt-1 text-xs text-[#476C9B]">Create an escrow or adjust the search term.</p>
          <Link
            href="/escrow/new"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0B3D91] px-4 py-2 text-xs font-semibold text-white"
          >
            Create Escrow <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleEscrows.map((escrow) => {
            const item = escrow as Record<string, any>;
            return (
              <div key={escrow.publicKey} className="min-w-0 relative flex flex-col">
                <TiltEscrowCard className="min-w-0 flex flex-1 flex-col justify-between rounded-xl border border-white/25 bg-[#121215] p-4 sm:p-5 space-y-4 hover:border-[#C6F432]">
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA]">
                      <span className="font-mono truncate">
                        #
                        {item.escrowId ??
                          item.id ??
                          shortenAddress(escrow.publicKey, 4)}
                      </span>
                      <span className="shrink-0 rounded border border-white/[0.12] bg-[#18181D] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#C6F432]">
                        {escrow.status}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white break-words line-clamp-2">
                      {item.title ?? item.deliverableTitle ?? "Milestone Escrow"}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-[#A1A1AA] line-clamp-2 break-words">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                    <div className="min-w-0">
                      <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
                        {formatInSelectedCurrency(escrow.amount)}
                      </div>
                      <div className="font-mono text-xs text-[#3BA7F2] tabular-nums">
                        ≈ ₹{formatInrFromRaw(escrow.amount, usdcInrRate)}
                      </div>
                    </div>

                    <GateStatusIndicator escrow={item} />
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-xs text-[#A1A1AA]">
                    <span className="font-mono truncate">
                      Provider: {shortenAddress(escrow.provider, 4)}
                    </span>
                    <Link
                      href={`/escrow/${escrow.publicKey}`}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-[#C6F432] hover:underline"
                    >
                      Inspect Vault
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </TiltEscrowCard>

                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/20 bg-[#121215] px-3 sm:px-3.5 py-2.5 text-xs font-medium">
                  <Link
                    href={`/escrow/${escrow.publicKey}`}
                    className="inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[#E4E4E7] transition-colors hover:text-[#C6F432]"
                  >
                    <img
                      src="/ins.png"
                      alt="Vault Inspector"
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span className="truncate">Vault Inspector</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setReceiptEscrow(escrow)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[#E4E4E7] transition-colors hover:text-[#C6F432] cursor-pointer"
                  >
                    <img
                      src="/rec.png"
                      alt="View Receipt"
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span>View Receipt</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
