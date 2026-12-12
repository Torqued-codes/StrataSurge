"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, CheckCircle2, Plus, RotateCcw, Shield, Vault, Zap } from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import {
  DEMO_CLIENT_PUBKEY,
  DEMO_PROVIDER_PUBKEY,
  formatInrFromRaw,
  formatUsdc,
} from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { useFxRate } from "@/context/FxRateContext";
import { Card } from "@/components/ui/Card";
import { EscrowCard } from "@/components/escrow/EscrowCard";

type RoleTab = "all" | "client" | "provider";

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

  return (
    <div className="ss-operational-view mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="ss-page-header-strip flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B3D91]">
            Escrow Command Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#1E4E8C]">
            Monitor locked USDC vaults, encrypted deliverables, and atomic
            settlements.
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#0EA5E9]/30 bg-[#E0F2FE] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0369A1]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_0_3px_rgba(16,185,129,0.12)]" />
            Solana Devnet · Live telemetry
          </div>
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
      <div className="ss-kpi-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card elevated className="ss-kpi-card ss-kpi-cobalt p-5 border-t-2 border-t-[#0B3D91]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            <span>Total Locked Liquidity</span><span className="ss-kpi-icon"><Vault className="h-3.5 w-3.5" /></span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            {formatUsdc(metrics.lockedRaw)}{" "}
            <span className="text-xs font-medium text-[#476C9B]">USDC</span>
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-[#3BA7F2] tabular-nums">
            ≈ ₹{formatInrFromRaw(metrics.lockedRaw, usdcInrRate)} INR
          </div>
        </Card>

        <Card elevated className="ss-kpi-card ss-kpi-cyan p-5 border-t-2 border-t-[#3BA7F2]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            <span>Active Escrows</span><span className="ss-kpi-icon"><Activity className="h-3.5 w-3.5" /></span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#3BA7F2] tabular-nums">
            {metrics.activeCount}
          </div>
          <div className="mt-1 text-xs text-[#1E4E8C]">
            Protected by Vault PDAs
          </div>
        </Card>

        <Card elevated className="ss-kpi-card ss-kpi-emerald p-5 border-t-2 border-t-[#7FE7D6]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            <span>Completed Settlements</span><span className="ss-kpi-icon"><CheckCircle2 className="h-3.5 w-3.5" /></span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            {metrics.completedCount}
          </div>
          <div className="mt-1 text-xs text-[#1E4E8C]">
            Atomic key + payout verified
          </div>
        </Card>

        <Card elevated className="ss-kpi-card ss-kpi-violet p-5 border-t-2 border-t-[#3BA7F2]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#476C9B]">
            <span>Avg Settlement Finality</span><span className="ss-kpi-icon"><Zap className="h-3.5 w-3.5" /></span>
          </div>
          <div className="mt-2 flex items-center gap-2 font-mono text-2xl font-bold text-[#0B3D91] tabular-nums">
            <Zap className="h-5 w-5 text-[#3BA7F2]" />
            &lt;400ms
          </div>
          <div className="mt-1 text-xs text-[#1E4E8C]">
            Single-block Solana execution
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]"><div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#014BBE] to-[#0284C7]" /></div>
          <div className="mt-1 flex justify-between font-mono text-[9px] uppercase tracking-wider text-[#64748B]"><span>Liquidity health</span><span>78%</span></div>
        </Card>
      </div>

      {/* Role Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3BA7F2]/25 pb-4">
        <div
          className="inline-flex rounded-lg border border-[#3BA7F2]/30 bg-white/80 p-1"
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
                    ? "bg-[#0B3D91] text-white shadow-sm"
                    : "text-[#1E4E8C] hover:text-[#0B3D91] hover:bg-[#E8F6FF]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#1E4E8C]">
          <Shield className="h-3.5 w-3.5 text-[#3BA7F2]" />
          <span>
            {isWalletConnected
              ? "Wallet connected · Live + Local State"
              : "Demo Mode active · Connect Phantom for wallet signing"}
          </span>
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
          {filteredEscrows.map((escrow) => (
            <EscrowCard
              key={escrow.publicKey}
              escrow={escrow}
              activeWallet={activeWallet}
            />
          ))}
        </div>
      )}
    </div>
  );
}
