import React from "react";
import Link from "next/link";
import { PROGRAM_ID, SOLANA_NETWORK, USDC_INR_RATE } from "@/lib/constants";
import { shortenAddress } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-[#1E2530] bg-[#090B0E]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#64748B]">
          <span className="font-semibold text-[#94A3B8]">StrataSurge Protocol</span>
          <span className="font-mono tabular-nums">
            Network: <span className="text-[#38BDF8]">{SOLANA_NETWORK}</span>
          </span>
          <span className="font-mono tabular-nums">
            Program:{" "}
            <span className="text-[#94A3B8]">
              {shortenAddress(PROGRAM_ID.toBase58(), 6)}
            </span>
          </span>
          <span className="font-mono tabular-nums">
            FX Ref: 1 USDC ≈ ₹{USDC_INR_RATE.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-5 text-xs text-[#64748B]">
          <Link href="/dashboard" className="hover:text-[#F8FAFC]">
            Dashboard
          </Link>
          <Link href="/escrow/new" className="hover:text-[#F8FAFC]">
            Launch Escrow
          </Link>
          <Link href="/arbitrator" className="hover:text-[#F8FAFC]">
            Arbitrator Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
