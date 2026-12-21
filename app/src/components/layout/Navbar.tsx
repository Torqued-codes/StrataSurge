"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Menu, Plus, X } from "lucide-react";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/vaults", label: "Vaults & Receipts" },
  { href: "/escrow/new", label: "Create Escrow" },
  { href: "/arbitrator", label: "Arbitrator" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className="sticky top-0 z-40 border-b-[3px] backdrop-blur-xl transition-colors duration-150"
      style={{
        backgroundColor: "var(--ss-nav-bg)",
        borderBottomColor: "#0B3D91",
        boxShadow: "0 2px 0 0 rgba(59, 167, 242, 0.25)",
      }}
    >
      {/* Subtle top accent hairline */}
      <div
        aria-hidden="true"
        className="h-[1px] w-full opacity-60"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--ss-accent-cyan) 35%, var(--ss-accent-violet) 65%, transparent 100%)",
        }}
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 sm:gap-3 text-[var(--ss-text-primary)] transition-opacity hover:opacity-90"
        >
          <div
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center overflow-hidden rounded-xl border shadow-sm"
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
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-bold tracking-tight">
              StrataSurge
            </span>
            <span
              className="hidden items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider sm:inline-flex"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                color: "var(--ss-accent-cyan)",
              }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: "var(--ss-accent-cyan)" }}
              />
              Devnet
            </span>
          </div>
        </Link>

        {/* Center: Floating Segmented Nav Pill */}
        <nav
          className="hidden items-center gap-1 rounded-full border p-1 backdrop-blur-md md:flex"
          aria-label="Main"
          style={{
            borderColor: "var(--ss-border)",
            backgroundColor: "var(--ss-surface)",
          }}
        >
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
                        borderColor: "transparent",
                      }
                }
                className={`ss-nav-link whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "ss-nav-link-active shadow-sm"
                    : "hover:text-[var(--ss-text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <Link
            href="/escrow/new"
            style={{
              borderColor: "var(--ss-border)",
              backgroundColor: "var(--ss-surface)",
              color: "var(--ss-text-primary)",
            }}
            className="ss-tactile hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all hover:border-[var(--ss-accent-cyan)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ss-accent-cyan)] sm:inline-flex"
          >
            <Plus
              className="h-3.5 w-3.5"
              style={{ color: "var(--ss-accent-cyan)" }}
            />
            New Escrow
          </Link>

          <div className="[&_.wallet-adapter-button]:!h-9 [&_.wallet-adapter-button]:!px-3 [&_.wallet-adapter-button]:!text-xs sm:[&_.wallet-adapter-button]:!h-10 sm:[&_.wallet-adapter-button]:!px-4 sm:[&_.wallet-adapter-button]:!text-sm">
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

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            style={{
              borderColor: mobileMenuOpen
                ? "var(--ss-accent-cyan)"
                : "var(--ss-border)",
              backgroundColor: mobileMenuOpen
                ? "var(--ss-surface-elevated)"
                : "var(--ss-surface)",
              color: "var(--ss-text-primary)",
            }}
            className="ss-tactile inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all hover:border-[var(--ss-accent-cyan)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ss-accent-cyan)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t px-4 py-3 md:hidden"
          style={{
            borderColor: "var(--ss-border)",
            backgroundColor: "var(--ss-nav-bg)",
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5">
            {navLinks.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={
                    isActive
                      ? {
                          backgroundColor: "var(--ss-surface-elevated)",
                          borderColor: "var(--ss-border)",
                          color: "var(--ss-text-primary)",
                        }
                      : {
                          color: "var(--ss-text-secondary)",
                          borderColor: "transparent",
                        }
                  }
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "ss-nav-link-active"
                      : "hover:bg-[var(--ss-surface)] hover:text-[var(--ss-text-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "var(--ss-accent-cyan)" }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}