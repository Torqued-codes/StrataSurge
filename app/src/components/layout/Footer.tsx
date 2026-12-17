"use client";

import React from "react";
import Link from "next/link";
import { PROGRAM_ID, SOLANA_NETWORK, shortenAddress } from "@/lib/constants";
import { useFxRate } from "@/context/FxRateContext";
import { useLiveCryptoInrRates } from "@/hooks/useLiveCryptoInrRates";

function formatInr(amount: number | null, maximumFractionDigits = 2): string {
  if (amount === null || !Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits,
  }).format(amount);
}

export function Footer() {
  const { formattedRate, usdcInrRate, isLive } = useFxRate();
  const { solInr, ethInr, isWsConnected } = useLiveCryptoInrRates(usdcInrRate);

  const streamActive = Boolean(isLive || isWsConnected);
  const usdcDisplay = formattedRate || "₹92.21";
  const solDisplay = solInr !== null ? formatInr(solInr, 2) : "₹5,257.10";
  const ethDisplay = ethInr !== null ? formatInr(ethInr, 0) : "₹1,34,299";

  return (
    <footer
      className="relative z-10 border-t backdrop-blur-xl"
      style={{
        borderColor: "var(--ss-border)",
        backgroundColor: "var(--ss-nav-bg)",
      }}
    >
      {/* Subtle top accent hairline */}
      <div
        aria-hidden="true"
        className="h-[1px] w-full opacity-40"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--ss-accent-cyan) 40%, var(--ss-accent-violet) 70%, transparent 100%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Top Row: Brand & Navigation */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 max-w-sm">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg border"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface-elevated)",
                }}
              >
                <img
                  src="/logo.png"
                  alt="StrataSurge"
                  className="h-full w-full object-cover"
                />
              </div>
              <span
                className="text-sm font-semibold tracking-tight"
                style={{ color: "var(--ss-text-primary)" }}
              >
                StrataSurge Protocol
              </span>
            </div>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--ss-text-muted)" }}
            >
              Atomic access-gate milestone escrow on Solana. AES-256-GCM
              encrypted IPFS deliverables bound to on-chain USDC PDA vaults.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium"
            style={{ color: "var(--ss-text-secondary)" }}
          >
            <Link
              href="/dashboard"
              className="ss-tactile transition-colors hover:text-[var(--ss-accent-cyan)]"
            >
              Dashboard
            </Link>
            <Link
              href="/vaults"
              className="ss-tactile transition-colors hover:text-[var(--ss-accent-cyan)]"
            >
              Vaults &amp; Receipts
            </Link>
            <Link
              href="/escrow/new"
              className="ss-tactile transition-colors hover:text-[var(--ss-accent-cyan)]"
            >
              Launch Escrow
            </Link>
            <Link
              href="/arbitrator"
              className="ss-tactile transition-colors hover:text-[var(--ss-accent-cyan)]"
            >
              Arbitrator Console
            </Link>
          </div>
        </div>

        {/* Bottom Telemetry Status Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"
          style={{ borderColor: "var(--ss-border)" }}
        >
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                color: "var(--ss-text-muted)",
              }}
            >
              Network:
              <span
                className="font-medium uppercase"
                style={{ color: "var(--ss-accent-cyan)" }}
              >
                {SOLANA_NETWORK}
              </span>
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                color: "var(--ss-text-muted)",
              }}
            >
              Program:
              <span style={{ color: "var(--ss-text-secondary)" }}>
                {shortenAddress(PROGRAM_ID.toBase58(), 6)}
              </span>
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                color: "var(--ss-text-secondary)",
              }}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  streamActive ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                }`}
              />
              1 USDC ≈ {usdcDisplay}
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                color: "var(--ss-text-secondary)",
              }}
            >
              1 SOL ≈ {solDisplay}
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                color: "var(--ss-text-secondary)",
              }}
            >
              1 ETH ≈ {ethDisplay}
            </span>
          </div>

          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--ss-text-muted)" }}
          >
            Sub-400ms atomic settlement · 0% client fee
          </span>
        </div>
      </div>
    </footer>
  );
}
