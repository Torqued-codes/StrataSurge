"use client";

import React from "react";
import Link from "next/link";
import { PROGRAM_ID, SOLANA_NETWORK } from "@/lib/constants";
import { useFxRate } from "@/context/FxRateContext";
import { shortenAddress } from "@/lib/constants";

export function Footer() {
  const { usdcInrRate, status } = useFxRate();

  return (
    <footer
      className="relative z-10 border-t backdrop-blur-md"
      style={{
        borderColor: "var(--ss-border)",
        backgroundColor: "var(--ss-nav-bg)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs"
          style={{ color: "var(--ss-text-muted)" }}
        >
          <span
            className="font-semibold"
            style={{ color: "var(--ss-text-secondary)" }}
          >
            StrataSurge Protocol
          </span>
          <span className="font-mono tabular-nums">
            Network:{" "}
            <span style={{ color: "var(--ss-accent-cyan)" }}>
              {SOLANA_NETWORK}
            </span>
          </span>
          <span className="font-mono tabular-nums">
            Program:{" "}
            <span style={{ color: "var(--ss-text-secondary)" }}>
              {shortenAddress(PROGRAM_ID.toBase58(), 6)}
            </span>
          </span>
          <span className="font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${status === "live" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`}
              />
              FX Ref: 1 USDC ≈ ₹{usdcInrRate.toFixed(2)}
            </span>
          </span>
        </div>

        <div
          className="flex items-center gap-5 text-xs"
          style={{ color: "var(--ss-text-muted)" }}
        >
          <Link
            href="/dashboard"
            className="hover:text-[var(--ss-text-primary)] transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/escrow/new"
            className="hover:text-[var(--ss-text-primary)] transition-colors"
          >
            Launch Escrow
          </Link>
          <Link
            href="/arbitrator"
            className="hover:text-[var(--ss-text-primary)] transition-colors"
          >
            Arbitrator Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
