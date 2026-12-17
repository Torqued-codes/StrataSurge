"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, Plus, RotateCcw, Zap } from "lucide-react";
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

function GateStatusIndicator({ escrow }: { escrow: Record<string, any> }) {
  const isUnlocked =
    escrow.status === "Completed" ||
    escrow.status === "Resolved" ||
    Boolean(escrow.keyUnlocked) ||
    Boolean(escrow.unlocked);

  const label = isUnlocked ? "Key Unlocked" : "Gate Locked";
  const iconSrc = isUnlocked ? "/unlock.png" : "/lock.png";

  return (
    <span className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#F4F4F5]">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#C6F432] bg-[#121215] p-0.5 shadow-[0_0_10px_rgba(198,244,50,0.25)]">
        <img
          src={iconSrc}
          alt={label}
          className="h-full w-full object-contain"
        />
      </span>
      <span>{label}</span>
    </span>
  );
}

export default function DashboardPage() {
  const { escrows, loading, activeWallet, isWalletConnected, resetDemoData } =
    useEscrows();
  const { usdcInrRate } = useFxRate();
  const [roleTab, setRoleTab] = useState<RoleTab>("all");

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

  const gateSummary = useMemo(() => {
    const unlockedCount = escrows.filter(
      (e) =>
        e.status === "Completed" ||
        e.status === "Resolved" ||
        Boolean((e as Record<string, any>).keyUnlocked) ||
        Boolean((e as Record<string, any>).unlocked)
    ).length;
    const allUnlocked = escrows.length > 0 && unlockedCount === escrows.length;
    return {
      isUnlocked: allUnlocked,
      label: allUnlocked ? "Key Unlocked" : "Gate Locked",
      iconSrc: allUnlocked ? "/unlock.png" : "/lock.png",
    };
  }, [escrows]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B3D91]">
            Escrow Command Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#1E4E8C]">
            Monitor locked USDC vaults, encrypted deliverables, and atomic
            settlements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo State
          </Button>
          <Link href="/escrow/new">
            <Button size="md">
              <Plus className="h-4 w-4" />
              New Escrow
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card elevated className="p-5 border-t-2 border-t-[#0B3D91]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Total Locked Liquidity
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            {formatUsdc(metrics.lockedRaw)}{" "}
            <span className="text-xs font-medium text-[#476C9B]">USDC</span>
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-[#3BA7F2] tabular-nums">
            ≈ ₹{formatInrFromRaw(metrics.lockedRaw, usdcInrRate)} INR
          </div>
        </Card>

        <Card elevated className="p-5 border-t-2 border-t-[#3BA7F2]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Active Escrows
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#3BA7F2] tabular-nums">
            {metrics.activeCount}
          </div>
          <div className="mt-1 text-xs text-[#1E4E8C]">
            Protected by Vault PDAs
          </div>
        </Card>

        <Card elevated className="p-5 border-t-2 border-t-[#7FE7D6]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Completed Settlements
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            {metrics.completedCount}
          </div>
          <div className="mt-1 text-xs text-[#1E4E8C]">
            Atomic key + payout verified
          </div>
        </Card>

        <Card elevated className="p-5 border-t-2 border-t-[#3BA7F2]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            Avg Settlement Finality
          </div>
          <div className="mt-2 flex items-center gap-2 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            <Zap className="h-5 w-5 text-[#3BA7F2]" />
            &lt;400ms
          </div>
          <div className="mt-1 text-xs text-[#1E4E8C]">
            Single-block Solana execution
          </div>
        </Card>
      </div>

      {/* Role Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/25 pb-4">
        <div
          className="inline-flex rounded-lg border border-white/[0.14] bg-[#121215] p-1"
          role="tablist"
          aria-label="Filter escrows by role"
        >
          {(
            [
              { id: "all", label: "All Escrows" },
              { id: "client", label: "As Client (Payer)" },
              { id: "provider", label: "As Provider (Merchant/Freelancer)" },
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
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#1E4E8C]">
          <span className="inline-flex items-center gap-2.5 font-medium text-[#F4F4F5]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#C6F432] bg-[#121215] p-0.5 shadow-[0_0_10px_rgba(198,244,50,0.25)]">
              <img
                src={gateSummary.iconSrc}
                alt={gateSummary.label}
                className="h-full w-full object-contain"
              />
            </span>
            <span>{gateSummary.label}</span>
          </span>

          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#C6F432] bg-[#121215] p-0.5 shadow-[0_0_10px_rgba(198,244,50,0.25)]">
              <img
                src="/wallet.png"
                alt="Wallet status"
                className="h-full w-full object-contain"
              />
            </span>
            <span>
              {isWalletConnected
                ? "Wallet connected · Live + Local State"
                : "Demo Mode active · Connect Phantom for wallet signing"}
            </span>
          </div>
        </div>
      </div>

      {/* Escrow Grid */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-60 animate-pulse p-5" />
          ))}
        </div>
      ) : filteredEscrows.length === 0 ? (
        <Card elevated className="p-12 text-center space-y-3">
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
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEscrows.map((escrow) => {
            const item = escrow as Record<string, any>;
            return (
              <div
                key={escrow.publicKey}
                className="flex flex-col justify-between rounded-xl border border-white/[0.12] bg-[#121215] p-5 space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA]">
                    <span className="font-mono">
                      #
                      {item.escrowId ??
                        item.id ??
                        shortenAddress(escrow.publicKey, 4)}
                    </span>
                    <span className="rounded border border-white/[0.12] bg-[#18181D] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#C6F432]">
                      {escrow.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white truncate">
                    {item.title ?? item.deliverableTitle ?? "Milestone Escrow"}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-[#A1A1AA] line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                  <div>
                    <div className="font-mono text-lg font-bold text-white tabular-nums">
                      {formatUsdc(escrow.amount)}{" "}
                      <span className="text-xs font-medium text-[#A1A1AA]">
                        USDC
                      </span>
                    </div>
                    <div className="font-mono text-xs text-[#3BA7F2] tabular-nums">
                      ≈ ₹{formatInrFromRaw(escrow.amount, usdcInrRate)}
                    </div>
                  </div>

                  <GateStatusIndicator escrow={item} />
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-[#A1A1AA]">
                  <span className="font-mono">
                    Provider: {shortenAddress(escrow.provider, 4)}
                  </span>
                  <div className="flex items-center gap-3">
                    {item.deadline && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Clock className="h-3 w-3" />
                        {String(item.deadline)}
                      </span>
                    )}
                    <Link
                      href={`/escrow/${escrow.publicKey}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#C6F432] hover:underline"
                    >
                      Inspect Vault
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}