"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownUp,
  Clock3,
  Copy,
  FileCheck2,
  Plus,
  RotateCcw,
  Search,
  Shield,
  TrendingUp,
  WalletCards,
  Zap,
} from "lucide-react";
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
type SortMode = "newest" | "amount" | "deadline";

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 28 - ((value - min) / range) * 22;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-20" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function KpiCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
  trend,
}: {
  label: string;
  value: React.ReactNode;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  trend: number[];
}) {
  return (
    <Card elevated className="relative overflow-hidden p-5 transition-transform duration-200 hover:-translate-y-0.5">
      <div className={`absolute inset-x-0 top-0 h-0.5 ${accent}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/80 text-[#0B3D91] shadow-sm">
            <Icon className="h-4 w-4" />
          </div>
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#476C9B]">
            {label}
          </div>
        </div>
        <div className="text-[#3BA7F2]">
          <Sparkline values={trend} />
        </div>
      </div>
      <div className="mt-4 font-mono text-2xl font-bold leading-none text-[#0B3D91] tabular-nums">
        {value}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-[#476C9B]">
        <TrendingUp className="h-3.5 w-3.5 text-[#3BA7F2]" />
        <span>{detail}</span>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { escrows, loading, activeWallet, isWalletConnected, resetDemoData } = useEscrows();
  const [roleTab, setRoleTab] = useState<RoleTab>("all");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");

  const filteredEscrows = useMemo(() => {
    let result = escrows;

    if (roleTab === "client") {
      result = result.filter(
        (e) => e.client === activeWallet || (!isWalletConnected && e.client === DEMO_CLIENT_PUBKEY)
      );
    }
    if (roleTab === "provider") {
      result = result.filter(
        (e) => e.provider === activeWallet || (!isWalletConnected && e.provider === DEMO_PROVIDER_PUBKEY)
      );
    }

    const normalized = query.trim().toLowerCase();
    if (normalized) {
      result = result.filter((e) =>
        [e.title, e.description, e.publicKey, e.client, e.provider, e.escrowId, e.status]
          .join(" ")
          .toLowerCase()
          .includes(normalized)
      );
    }

    return [...result].sort((a, b) => {
      if (sortMode === "amount") return b.amount - a.amount;
      if (sortMode === "deadline") return a.deadline - b.deadline;
      return b.createdAt - a.createdAt;
    });
  }, [escrows, roleTab, activeWallet, isWalletConnected, query, sortMode]);

  const metrics = useMemo(() => {
    const active = escrows.filter((e) => e.status === "Funded" || e.status === "Submitted" || e.status === "Disputed");
    const completed = escrows.filter((e) => e.status === "Completed" || e.status === "Resolved");
    const lockedRaw = active.reduce((acc, e) => acc + e.amount, 0);
    const avgDays = active.length
      ? active.reduce((acc, e) => acc + Math.max(0, e.deadline - Math.floor(Date.now() / 1000)) / 86400, 0) / active.length
      : 0;
    return { lockedRaw, activeCount: active.length, completedCount: completed.length, avgDays };
  }, [escrows]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#3BA7F2]">
            <Activity className="h-3.5 w-3.5" />
            Treasury Operations / Live Vault State
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B3D91]">Escrow Command Dashboard</h1>
          <p className="mt-1 text-sm text-[#1E4E8C]">
            Monitor locked USDC vaults, encrypted deliverables, and atomic settlements.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo State
          </Button>
          <Link href="/escrow/new">
            <Button size="md"><Plus className="h-4 w-4" />New Escrow</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Locked Liquidity"
          value={<>{formatUsdc(metrics.lockedRaw)} <span className="text-xs font-medium text-[#476C9B]">USDC</span></>}
          detail={`≈ ₹${formatInrFromRaw(metrics.lockedRaw)} INR`}
          icon={WalletCards}
          accent="bg-[#0B3D91]"
          trend={[24, 28, 27, 34, 31, 39, 42]}
        />
        <KpiCard
          label="Active Escrows"
          value={metrics.activeCount}
          detail="Vault-protected positions"
          icon={Activity}
          accent="bg-[#3BA7F2]"
          trend={[8, 10, 9, 12, 13, 12, 15]}
        />
        <KpiCard
          label="Completed Settlements"
          value={metrics.completedCount}
          detail="Atomic key + payout verified"
          icon={FileCheck2}
          accent="bg-[#7FE7D6]"
          trend={[4, 5, 5, 7, 8, 8, 10]}
        />
        <KpiCard
          label="Avg. Deadline Window"
          value={<>{metrics.avgDays.toFixed(1)} <span className="text-xs font-medium text-[#476C9B]">days</span></>}
          detail="Current active vaults"
          icon={Clock3}
          accent="bg-[#3BA7F2]"
          trend={[12, 11, 10, 9, 10, 8, 7]}
        />
      </div>

      <div className="flex flex-col gap-4 border-b border-[#3BA7F2]/25 pb-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#3BA7F2]/30 bg-white/80 p-1" role="tablist" aria-label="Filter escrows by role">
            {[
              { id: "all", label: "All Escrows" },
              { id: "client", label: "As Client" },
              { id: "provider", label: "As Provider" },
            ].map((tab) => {
              const active = roleTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setRoleTab(tab.id as RoleTab)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${active ? "bg-[#0B3D91] text-white shadow-sm" : "text-[#1E4E8C] hover:bg-[#E8F6FF] hover:text-[#0B3D91]"}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#1E4E8C]">
            <Shield className="h-3.5 w-3.5 text-[#3BA7F2]" />
            {isWalletConnected ? "Wallet connected · Live + Local State" : "Demo Mode · Connect Phantom for wallet signing"}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#3BA7F2]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, PDA, wallet..."
              className="h-9 w-full rounded-lg border border-[#3BA7F2]/30 bg-white/80 pl-9 pr-3 text-xs text-[#0B3D91] outline-none transition-shadow placeholder:text-[#476C9B]/70 focus:border-[#3BA7F2] focus:ring-2 focus:ring-[#3BA7F2]/20 sm:w-60"
            />
          </label>
          <label className="flex h-9 items-center gap-2 rounded-lg border border-[#3BA7F2]/30 bg-white/80 px-3 text-xs text-[#476C9B]">
            <ArrowDownUp className="h-3.5 w-3.5 text-[#3BA7F2]" />
            <span className="sr-only">Sort escrows</span>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="bg-transparent font-medium text-[#0B3D91] outline-none"
            >
              <option value="newest">Newest</option>
              <option value="amount">Largest value</option>
              <option value="deadline">Nearest deadline</option>
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => <Card key={n} className="h-72 animate-pulse p-5" />)}
        </div>
      ) : filteredEscrows.length === 0 ? (
        <Card elevated className="space-y-3 p-12 text-center">
          <Copy className="mx-auto h-7 w-7 text-[#3BA7F2]" />
          <p className="text-sm font-semibold text-[#0B3D91]">No escrows match this view.</p>
          <p className="text-xs text-[#476C9B]">Adjust the role, search term, or sort order.</p>
          <div className="pt-2"><Link href="/escrow/new"><Button size="sm">Create New Escrow</Button></Link></div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEscrows.map((escrow) => (
            <EscrowCard key={escrow.publicKey} escrow={escrow} activeWallet={activeWallet} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl border border-[#3BA7F2]/20 bg-white/55 px-4 py-3 text-[11px] text-[#476C9B] backdrop-blur-md">
        <span className="flex items-center gap-2"><Zap className="h-3.5 w-3.5 text-[#3BA7F2]" />Single-block Solana execution target &lt;400ms</span>
        <span className="font-mono tabular-nums">{filteredEscrows.length.toString().padStart(2, "0")} visible vaults</span>
      </div>
    </div>
  );
}
