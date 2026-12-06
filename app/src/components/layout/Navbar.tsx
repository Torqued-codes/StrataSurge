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
    <header
      className="ss-liquid-nav sticky top-0 z-40 border-b transition-colors duration-150"
      style={{
        backgroundColor: "var(--ss-nav-bg)",
        borderColor: "var(--ss-border)",
      }}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter id="ss-liquid-refraction" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              className="ss-liquid-refraction-noise"
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.012 0.018;0.016 0.012;0.012 0.018"
                dur="12s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="4"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--ss-text-primary)] transition-opacity hover:opacity-90"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface-elevated)",
                color: "var(--ss-accent-cyan)",
              }}
            >
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold tracking-tight">
                StrataSurge
              </span>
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

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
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
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "border"
                      : "hover:text-[var(--ss-text-primary)] hover:bg-[var(--ss-surface)]"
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
            style={{
              borderColor: "var(--ss-border)",
              backgroundColor: "var(--ss-surface)",
              color: "var(--ss-text-primary)",
            }}
            className="hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:border-[var(--ss-accent-cyan)] sm:inline-flex"
          >
            <Plus
              className="h-3.5 w-3.5"
              style={{ color: "var(--ss-accent-cyan)" }}
            />
            New Escrow
          </Link>
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
}
