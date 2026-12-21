"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus, Zap } from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import {
  DEMO_CLIENT_PUBKEY,
  DEMO_PROVIDER_PUBKEY,
  formatInrFromRaw,
  formatUsdc,
  shortenAddress,
} from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { useFxRate } from "@/context/FxRateContext";
import { Card } from "@/components/ui/Card";

type RoleTab = "all" | "client" | "provider";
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

export default function DashboardPage() {
  const { escrows, loading, activeWallet, isWalletConnected } = useEscrows();
  const { usdcInrRate } = useFxRate();
  const [roleTab, setRoleTab] = useState<RoleTab>("all");
  const [currency, setCurrency] = useState<DisplayCurrency>("USDC");

  const filteredEscrows = useMemo(() => {
    if (roleTab === "client") {
      return escrows.filter(
        (e) =>
          e.client === activeWallet ||
          (!isWalletConnected && e.client === DEMO_CLIENT_PUBKEY)
      );
    }
    if (roleTab === "provider") {
      return escrows.filter(
        (e) =>
          e.provider === activeWallet ||
          (!isWalletConnected && e.provider === DEMO_PROVIDER_PUBKEY)
      );
    }
    return escrows;
  }, [escrows, roleTab, activeWallet, isWalletConnected]);

  const metrics = useMemo(() => {
    const lockedRaw = escrows
      .filter(
        (e) =>
          e.status === "Funded" ||
          e.status === "Submitted" ||
          e.status === "Disputed"
      )
      .reduce((acc, e) => acc + e.amount, 0);
    const activeCount = escrows.filter(
      (e) =>
        e.status === "Funded" ||
        e.status === "Submitted" ||
        e.status === "Disputed"
    ).length;
    const completedCount = escrows.filter(
      (e) => e.status === "Completed" || e.status === "Resolved"
    ).length;

    return { lockedRaw, activeCount, completedCount };
  }, [escrows]);

  const formatInSelectedCurrency = (rawAmount: number) => {
    const usdcValue = Number(formatUsdc(rawAmount).replace(/,/g, ""));
    if (!Number.isFinite(usdcValue)) return formatUsdc(rawAmount);

    if (currency === "SOL") {
      const solValue = usdcValue / 180;
      return `${solValue.toFixed(3)} SOL`;
    }
    if (currency === "ETH") {
      const ethValue = usdcValue / 3400;
      return `${ethValue.toFixed(4)} ETH`;
    }
    return `${formatUsdc(rawAmount)} USDC`;
  };

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 py-6 sm:py-10 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B3D91]">
            Escrow Command Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#1E4E8C]">
            Monitor locked USDC vaults, encrypted deliverables, and atomic
            settlements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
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

          <Link href="/escrow/new" className="shrink-0">
            <Button size="md">
              <Plus className="h-4 w-4" />
              New Escrow
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card elevated className="min-w-0 p-4 sm:p-5 border-t-2 border-t-[#0B3D91]">
          <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Total Locked Liquidity
          </div>
          <div className="mt-2 font-mono text-lg sm:text-2xl font-bold text-[#0B3D91] tabular-nums break-words">
            {formatInSelectedCurrency(metrics.lockedRaw)}
          </div>
          <div className="mt-1 font-mono text-[11px] sm:text-xs font-semibold text-[#3BA7F2] tabular-nums">
            ≈ ₹{formatInrFromRaw(metrics.lockedRaw, usdcInrRate)} INR
          </div>
        </Card>

        <Card elevated className="min-w-0 p-4 sm:p-5 border-t-2 border-t-[#3BA7F2]">
          <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Active Escrows
          </div>
          <div className="mt-2 font-mono text-lg sm:text-2xl font-bold text-[#3BA7F2] tabular-nums">
            {metrics.activeCount}
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-[#1E4E8C]">
            Protected by Vault PDAs
          </div>
        </Card>

        <Card elevated className="min-w-0 p-4 sm:p-5 border-t-2 border-t-[#7FE7D6]">
          <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Completed Settlements
          </div>
          <div className="mt-2 font-mono text-lg sm:text-2xl font-bold text-[#0B3D91] tabular-nums">
            {metrics.completedCount}
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-[#1E4E8C]">
            Atomic key + payout verified
          </div>
        </Card>

        <Card elevated className="min-w-0 p-4 sm:p-5 border-t-2 border-t-[#3BA7F2]">
          <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Avg Settlement Finality
          </div>
          <div className="mt-2 flex items-center gap-1.5 sm:gap-2 font-mono text-lg sm:text-2xl font-bold text-[#0B3D91] tabular-nums">
            <Zap className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#3BA7F2]" />
            &lt;400ms
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-[#1E4E8C]">
            Single-block Solana execution
          </div>
        </Card>
      </div>

      {/* Role Switcher Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/25 pb-4">
        <div
          className="flex w-full sm:w-auto overflow-x-auto rounded-lg border border-white/[0.14] bg-[#121215] p-1"
          role="tablist"
          aria-label="Filter escrows by role"
        >
          {(
            [
              { id: "all", label: "All Escrows" },
              { id: "client", label: "As Client" },
              { id: "provider", label: "As Provider" },
            ] as const
          ).map((tab) => {
            const active = roleTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setRoleTab(tab.id)}
                className={`flex-1 sm:flex-initial whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C6F432] text-[#0B0B0C] font-bold shadow-sm"
                    : "bg-[#121215] text-[#D4D4D8] hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#1E4E8C]">
          <img
            src="/wallet.png"
            alt="Wallet status"
            className="h-5 w-5 shrink-0 object-contain"
          />
          <span className="truncate">
            {isWalletConnected
              ? "Wallet connected · Live + Local State"
              : "Demo Mode active · Connect Phantom for wallet signing"}
          </span>
        </div>
      </div>

      {/* Escrow Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-60 animate-pulse p-5" />
          ))}
        </div>
      ) : filteredEscrows.length === 0 ? (
        <Card elevated className="p-8 sm:p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0B3D91]">
            No escrows found for this role filter.
          </p>
          <p className="text-xs text-[#476C9B]">
            Create a new milestone escrow or switch back to All Escrows.
          </p>
          <div className="pt-2">
            <Link href="/escrow/new">
              <Button size="sm">Create New Escrow</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEscrows.map((escrow) => {
            const item = escrow as Record<string, any>;
            return (
              <TiltEscrowCard
                key={escrow.publicKey}
                className="min-w-0 flex flex-col justify-between rounded-xl border border-white/25 bg-[#121215] p-4 sm:p-5 space-y-4 hover:border-[#C6F432]"
              >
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
            );
          })}
        </div>
      )}
    </div>
  );
}




