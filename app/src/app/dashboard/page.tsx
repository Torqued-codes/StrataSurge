"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, RotateCcw, Shield, Zap } from "lucide-react";
import { useEscrows } from "@/hooks/useEscrows";
import {
  DEMO_CLIENT_PUBKEY,
  DEMO_PROVIDER_PUBKEY,
  formatInrFromRaw,
  formatUsdc,
} from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EscrowCard } from "@/components/escrow/EscrowCard";

type RoleTab = "all" | "client" | "provider";

export default function DashboardPage() {
  const { escrows, loading, activeWallet, isWalletConnected, resetDemoData } =
    useEscrows();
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
      .filter((e) => e.status === "Funded" || e.status === "Submitted" || e.status === "Disputed")
      .reduce((acc, e) => acc + e.amount, 0);
    const activeCount = escrows.filter(
      (e) => e.status === "Funded" || e.status === "Submitted" || e.status === "Disputed"
    ).length;
    const completedCount = escrows.filter(
      (e) => e.status === "Completed" || e.status === "Resolved"
    ).length;

    return { lockedRaw, activeCount, completedCount };
  }, [escrows]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Escrow Command Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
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
        <Card className="p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Total Locked Liquidity
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            {formatUsdc(metrics.lockedRaw)}{" "}
            <span className="text-xs font-medium text-[#94A3B8]">USDC</span>
          </div>
          <div className="mt-1 font-mono text-xs text-[#10B981] tabular-nums">
            ≈ ₹{formatInrFromRaw(metrics.lockedRaw)} INR
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Active Escrows
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#38BDF8] tabular-nums">
            {metrics.activeCount}
          </div>
          <div className="mt-1 text-xs text-[#94A3B8]">
            Protected by Vault PDAs
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Completed Settlements
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#10B981] tabular-nums">
            {metrics.completedCount}
          </div>
          <div className="mt-1 text-xs text-[#94A3B8]">
            Atomic key + payout verified
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Avg Settlement Finality
          </div>
          <div className="mt-2 flex items-center gap-2 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            <Zap className="h-5 w-5 text-[#10B981]" />
            &lt;400ms
          </div>
          <div className="mt-1 text-xs text-[#94A3B8]">
            Single-block Solana execution
          </div>
        </Card>
      </div>

      {/* Role Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E2530] pb-4">
        <div
          className="inline-flex rounded-lg border border-[#1E2530] bg-[#11151C] p-1"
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
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#161B24] text-[#F8FAFC] border border-[#1E2530]"
                    : "text-[#94A3B8] hover:text-[#F8FAFC]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Shield className="h-3.5 w-3.5 text-[#10B981]" />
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
        <Card className="p-12 text-center space-y-3">
          <p className="text-sm font-medium text-[#F8FAFC]">
            No escrows found for this role filter.
          </p>
          <p className="text-xs text-[#94A3B8]">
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
