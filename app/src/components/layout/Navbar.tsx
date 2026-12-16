"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Plus } from "lucide-react";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/vaults", label: "Vaults & Receipts" },
  { href: "/escrow/new", label: "Create Escrow" },
  { href: "/arbitrator", label: "Arbitrator" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-150"
      style={{
        backgroundColor: "var(--ss-nav-bg)",
        borderColor: "var(--ss-border)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3 text-[var(--ss-text-primary)] transition-opacity hover:opacity-90"
          >
            <div
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border p-1"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface-elevated)",
              }}
            >
              <img
                src="/logo.png"
                alt="StrataSurge"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold tracking-tight">StrataSurge</span>
              <span
                className="hidden rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider sm:inline-block"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface)",
                  color: "var(--ss-accent-cyan)",
                }}
              >
                Devnet
              </span>
            </div>
          </Link>

          <nav className="hidden min-w-0 items-center gap-1 md:flex" aria-label="Main">
            {navLinks.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={
                    isActive
                      ? {
                          backgroundColor: "var(--ss-surface-elevated)",
                          borderColor: "var(--ss-border)",
                          color: "var(--ss-text-primary)",
                        }
                      : {
                          color: "var(--ss-text-secondary)",
                        }
                  }
                  className={`ss-nav-link whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? "ss-nav-link-active" : ""} ${
                    isActive
                      ? "border"
                      : "hover:bg-[var(--ss-surface)] hover:text-[var(--ss-text-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/escrow/new"
            style={{
              borderColor: "var(--ss-border)",
              backgroundColor: "var(--ss-surface)",
              color: "var(--ss-text-primary)",
            }}
            className="ss-tactile hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ss-accent-cyan)] sm:inline-flex"
          >
            <Plus
              className="h-3.5 w-3.5"
              style={{ color: "var(--ss-accent-cyan)" }}
            />
            New Escrow
          </Link>
          {mounted ? (
            <WalletMultiButton />
          ) : (
            <div
              className="wallet-adapter-button wallet-adapter-button-trigger"
              aria-hidden="true"
            >
              Select Wallet
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
