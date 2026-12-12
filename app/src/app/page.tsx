"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
  Unlock,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const STEPS = [
  {
    id: 0,
    label: "01. Client Lock",
    badge: "Funded PDA",
    title: "Client Locks USDC into Program Vault",
    detail:
      "Customer deposits exact USDC (₹0 extra fee). Funds are held by a deterministic Vault PDA derived from [\"vault\", escrow_state]—neither party can unilaterally drain.",
    hash: "Vault PDA: 7vK9...4mQp  |  Status: Funded  |  Key: Locked",
    icon: Lock,
  },
  {
    id: 1,
    label: "02. Encrypted Hash Submit",
    badge: "Submitted",
    title: "Provider Commits AES-256-GCM Payload & SHA-256 Digest",
    detail:
      "Deliverable is encrypted client-side before IPFS pinning. The 32-byte SHA-256 digest and encrypted decryption key are committed on-chain while funds remain safely vaulted.",
    hash: "SHA-256: 8f4a2c...91d0e4  |  IPFS: bafybei...fbzdi  |  Gate: Armed",
    icon: KeyRound,
  },
  {
    id: 2,
    label: "03. Single-Block Atomic Unlock",
    badge: "Completed (<400ms)",
    title: "One Transaction: Payout Settled + Key Released",
    detail:
      "Client invokes approve_and_unlock. In a single Solana block (<400ms), 98% settles to Provider, 2% to Treasury, and the decryption key unlocks in the Client's Vault.",
    hash: "Payout: 98.0% Provider / 2.0% Fee  |  Key: Decrypted  |  Finality: 380ms",
    icon: Unlock,
  },
];

const SUNSET_STAGES = [
  {
    stage: "Stage 01 · Daylight (0%–35%)",
    title: "Deterministic Vault Initialization",
    description:
      "Client locks USDC into an Anchor PDA vault with zero customer surcharge. Crystal-clear daylight state tracks funded principal and deadline.",
    metric: "0.00% Customer Fee",
  },
  {
    stage: "Stage 02 · Sunset Horizon (35%–70%)",
    title: "Client-Side AES-256-GCM Gate",
    description:
      "As the deliverable is pinned to IPFS, its SHA-256 digest and sealed decryption key commit on-chain—bridging trust across the sunset horizon.",
    metric: "32-Byte SHA-256 Proof",
  },
  {
    stage: "Stage 03 · Midnight Neon (70%–100%)",
    title: "Sub-Second Atomic Finality",
    description:
      "In a single Solana slot, 98% settles to Provider, 2% to Treasury, and the decryption key unlocks simultaneously for the Client.",
    metric: "< 400ms Settlement",
  },
];

export default function HomePage() {
  const [activeStep, setActiveStep] = useState(0);
  const current = STEPS[activeStep];
  const StepIcon = current.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-24">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center min-h-[72vh]">
        {/* Left Hero */}
        <div className="lg:col-span-6 space-y-6">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm"
            style={{
              borderColor: "var(--ss-border)",
              backgroundColor: "var(--ss-surface)",
              color: "var(--ss-text-secondary)",
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--ss-accent-cyan)" }}
            />
            Solana Anchor Protocol · Zero Customer Fee
          </div>

          <h1
            className="text-4xl font-bold tracking-tight sm:text-5xl leading-[1.1]"
            style={{ color: "var(--ss-text-primary)" }}
          >
            Atomic Access-Gate{" "}
            <span style={{ color: "var(--ss-accent-violet)" }}>
              Milestone Escrow
            </span>
          </h1>

          <p
            className="max-w-xl text-base leading-relaxed"
            style={{ color: "var(--ss-text-secondary)" }}
          >
            Eliminate counterparty risk and T+2 settlement delays. StrataSurge
            binds encrypted IPFS deliverables to on-chain USDC vaults so payment
            and decryption keys exchange in a single atomic Solana block.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/escrow/new">
              <Button size="lg">
                Launch Escrow
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" size="lg">
                Open Dashboard
              </Button>
            </Link>
          </div>

          {/* Settlement Comparison Bar */}
          <Card className="p-4 space-y-3 ss-reveal" data-reveal style={{ "--reveal-delay": "80ms" } as React.CSSProperties}>
            <div className="flex items-center justify-between text-xs">
              <span
                className="font-medium"
                style={{ color: "var(--ss-text-secondary)" }}
              >
                Settlement Finality Benchmark
              </span>
              <span
                className="font-mono font-semibold"
                style={{ color: "var(--ss-accent-cyan)" }}
              >
                4,320× Faster than T+2 Wire
              </span>
            </div>
            <div className="space-y-2">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span
                    className="flex items-center gap-1.5 font-medium"
                    style={{ color: "var(--ss-text-primary)" }}
                  >
                    <Zap
                      className="h-3 w-3"
                      style={{ color: "var(--ss-accent-cyan)" }}
                    />
                    StrataSurge (Solana)
                  </span>
                  <span
                    className="tabular-nums font-semibold"
                    style={{ color: "var(--ss-accent-cyan)" }}
                  >
                    &lt; 400 ms
                  </span>
                </div>
                <div
                  className="h-2 w-full rounded-full overflow-hidden border"
                  style={{
                    backgroundColor: "var(--ss-surface-elevated)",
                    borderColor: "var(--ss-border)",
                  }}
                >
                  <div
                    className="h-full w-[4%] min-w-[14px] rounded-full"
                    style={{ backgroundColor: "var(--ss-accent-cyan)" }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div
                  className="flex justify-between font-mono text-[11px]"
                  style={{ color: "var(--ss-text-muted)" }}
                >
                  <span>Traditional Escrow / Cross-Border Wire</span>
                  <span className="tabular-nums">T+2 Days (48 hrs)</span>
                </div>
                <div
                  className="h-2 w-full rounded-full overflow-hidden border"
                  style={{
                    backgroundColor: "var(--ss-surface-elevated)",
                    borderColor: "var(--ss-border)",
                  }}
                >
                  <div
                    className="h-full w-full rounded-full opacity-35"
                    style={{ backgroundColor: "var(--ss-text-muted)" }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Interactive Atomic Access-Gate Visualizer */}
        <div className="lg:col-span-6">
          <Card className="p-6 space-y-5 ss-reveal" data-reveal style={{ "--reveal-delay": "140ms" } as React.CSSProperties}>
            <div
              className="flex items-center justify-between border-b pb-4"
              style={{ borderColor: "var(--ss-border)" }}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4"
                  style={{ color: "var(--ss-accent-cyan)" }}
                />
                <span
                  className="text-sm font-semibold"
                  style={{ color: "var(--ss-text-primary)" }}
                >
                  Atomic Access-Gate Visualizer
                </span>
              </div>
              <span
                className="font-mono text-[11px] font-medium"
                style={{ color: "var(--ss-accent-cyan)" }}
              >
                Interactive State Machine
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {STEPS.map((s) => {
                const selected = activeStep === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(s.id)}
                    style={{
                      backgroundColor: selected
                        ? "var(--ss-surface-elevated)"
                        : "var(--ss-surface)",
                      borderColor: selected
                        ? "var(--ss-accent-cyan)"
                        : "var(--ss-border)",
                      color: selected
                        ? "var(--ss-text-primary)"
                        : "var(--ss-text-secondary)",
                    }}
                    className="ss-tactile rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ss-accent-cyan)]"
                  >
                    <div
                      className="font-mono text-[10px] uppercase tracking-wider"
                      style={{ color: "var(--ss-text-muted)" }}
                    >
                      {s.badge}
                    </div>
                    <div className="mt-1 text-xs font-semibold truncate">
                      {s.label}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="rounded-xl border p-5 space-y-4"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface-elevated)",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: "var(--ss-border)",
                    backgroundColor: "var(--ss-surface)",
                  }}
                >
                  <StepIcon
                    className="h-5 w-5"
                    style={{ color: "var(--ss-accent-cyan)" }}
                  />
                </div>
                <div>
                  <h2
                    className="text-base font-semibold"
                    style={{ color: "var(--ss-text-primary)" }}
                  >
                    {current.title}
                  </h2>
                  <p
                    className="mt-1.5 text-xs leading-relaxed"
                    style={{ color: "var(--ss-text-secondary)" }}
                  >
                    {current.detail}
                  </p>
                </div>
              </div>

              <div
                className="rounded-lg border px-3.5 py-2.5 font-mono text-[11px] tabular-nums"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface)",
                  color: "var(--ss-accent-cyan)",
                }}
              >
                {current.hash}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1 text-center">
              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface-elevated)",
                }}
              >
                <div
                  className="font-mono text-sm font-bold tabular-nums"
                  style={{ color: "var(--ss-accent-cyan)" }}
                >
                  ₹0 Fee
                </div>
                <div
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--ss-text-muted)" }}
                >
                  Customer Extra Cost
                </div>
              </div>
              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface-elevated)",
                }}
              >
                <div
                  className="font-mono text-sm font-bold tabular-nums"
                  style={{ color: "var(--ss-text-primary)" }}
                >
                  2.00%
                </div>
                <div
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--ss-text-muted)" }}
                >
                  Provider Settlement Fee
                </div>
              </div>
              <div
                className="rounded-lg border p-3"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface-elevated)",
                }}
              >
                <div
                  className="font-mono text-sm font-bold tabular-nums flex items-center justify-center gap-1"
                  style={{ color: "var(--ss-accent-cyan)" }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  AES-256
                </div>
                <div
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--ss-text-muted)" }}
                >
                  Client-Side Gate
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Atmospheric Protocol Lifecycle (Scroll-Driven Sunset Progression) */}
      <section aria-labelledby="sunset-lifecycle-heading" className="space-y-8 pb-16 ss-reveal" data-reveal>
        <div className="max-w-2xl space-y-2">
          <div
            className="font-mono text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--ss-accent-cyan)" }}
          >
            Sunset-to-Midnight Settlement Cycle
          </div>
          <h2
            id="sunset-lifecycle-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--ss-text-primary)" }}
          >
            From Daylight Deposit to Midnight Finality
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--ss-text-secondary)" }}
          >
            Scroll through the three deterministic phases of every StrataSurge
            milestone vault—engineered for zero custody risk and instant
            cryptographic key release.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SUNSET_STAGES.map((item) => (
            <Card key={item.stage} interactive className="p-6 space-y-4 ss-reveal" data-reveal style={{ "--reveal-delay": `${item.stage.startsWith("Stage 01") ? 0 : item.stage.startsWith("Stage 02") ? 70 : 140}ms` } as React.CSSProperties}>
              <div
                className="font-mono text-[11px] font-medium uppercase tracking-wider"
                style={{ color: "var(--ss-accent-cyan)" }}
              >
                {item.stage}
              </div>
              <h3
                className="text-lg font-semibold"
                style={{ color: "var(--ss-text-primary)" }}
              >
                {item.title}
              </h3>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--ss-text-secondary)" }}
              >
                {item.description}
              </p>
              <div
                className="pt-3 border-t font-mono text-xs font-semibold"
                style={{
                  borderColor: "var(--ss-border)",
                  color: "var(--ss-accent-violet)",
                }}
              >
                {item.metric}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
