"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { ShieldCheck, Plus } from "lucide-react";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/escrow/new", label: "Create Escrow" },
  { href: "/arbitrator", label: "Arbitrator" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E2530] bg-[#090B0E]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#F8FAFC] transition-opacity hover:opacity-90"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold tracking-tight">
                StrataSurge
              </span>
              <span className="hidden rounded border border-[#1E2530] bg-[#11151C] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#38BDF8] sm:inline-block">
                Devnet
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navLinks.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#161B24] text-[#F8FAFC] border border-[#1E2530]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#11151C]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/escrow/new"
            className="hidden items-center gap-1.5 rounded-lg border border-[#1E2530] bg-[#11151C] px-3 py-2 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#10B981]/50 hover:bg-[#161B24] sm:inline-flex"
          >
            <Plus className="h-3.5 w-3.5 text-[#10B981]" />
            New Escrow
          </Link>
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
}
