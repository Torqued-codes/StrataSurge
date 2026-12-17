"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  KeyRound,
  Lock,
  Unlock,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const STEPS = [
  {
    id: 0,
    num: "01",
    label: "Deposit",
    instruction: "create_escrow()",
    title: "Client locks USDC into program vault",
    detail:
      "Customer deposits exact USDC (₹0 extra fee). Funds are held by a deterministic Vault PDA derived from [\"vault\", escrow_state]—neither party can unilaterally drain.",
    fields: [
      { key: "Vault PDA", value: "7vK9...4mQp" },
      { key: "Status", value: "Funded" },
      { key: "Key", value: "Locked" },
    ],
    icon: Lock,
  },
  {
    id: 1,
    num: "02",
    label: "Commit",
    instruction: "submit_deliverable()",
    title: "Provider commits AES-256-GCM payload & SHA-256 digest",
    detail:
      "Deliverable is encrypted client-side before IPFS pinning. The 32-byte SHA-256 digest and encrypted decryption key are committed on-chain while funds remain safely vaulted.",
    fields: [
      { key: "SHA-256", value: "8f4a2c...91d0e4" },
      { key: "IPFS", value: "bafybei...fbzdi" },
      { key: "Gate", value: "Armed" },
    ],
    icon: KeyRound,
  },
  {
    id: 2,
    num: "03",
    label: "Settle",
    instruction: "approve_and_unlock()",
    title: "One transaction: payout settled + key released",
    detail:
      "Client invokes approve_and_unlock. In a single Solana block (<400ms), 98% settles to Provider, 2% to Treasury, and the decryption key unlocks in the Client's Vault.",
    fields: [
      { key: "Payout", value: "98.0% / 2.0%" },
      { key: "Key", value: "Decrypted" },
      { key: "Finality", value: "380ms" },
    ],
    icon: Unlock,
  },
];

const PROTOCOL_PHASES = [
  {
    index: "01",
    instruction: "create_escrow()",
    title: "Deterministic Vault Initialization",
    description:
      "Client locks exact USDC into an Anchor PDA vault with an on-chain deadline and zero customer surcharge. Neither party can unilaterally withdraw.",
    metric: "0.00% customer fee",
  },
  {
    index: "02",
    instruction: "submit_deliverable()",
    title: "Client-Side AES-256-GCM Gate",
    description:
      "The deliverable is encrypted locally in the browser and pinned to IPFS. Its 32-byte SHA-256 digest and sealed decryption key commit directly to Solana.",
    metric: "32-byte SHA-256 proof",
  },
  {
    index: "03",
    instruction: "approve_and_unlock()",
    title: "Sub-Second Atomic Finality",
    description:
      "Inside a single Solana slot, 98% settles to the provider, 2% routes to the treasury, vault rent returns, and the decryption key unlocks simultaneously.",
    metric: "< 400 ms finality",
  },
];

export default function HomePage() {
  const [activeStep, setActiveStep] = useState(0);
  const current = STEPS[activeStep];
  const StepIcon = current.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-14 sm:px-6 lg:px-8 space-y-24">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
        {/* Left Hero */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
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
          </div>

          {/* Settlement Finality Benchmark Card */}
          <div
            className="rounded-xl border overflow-hidden ss-reveal"
            data-reveal
            style={
              {
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                "--reveal-delay": "80ms",
              } as React.CSSProperties
            }
          >
            <div
              className="flex items-center justify-between border-b px-5 py-3"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface-elevated)",
              }}
            >
              <span
                className="text-xs font-medium"
                style={{ color: "var(--ss-text-secondary)" }}
              >
                Settlement Finality Benchmark
              </span>
              <span
                className="font-mono text-[11px] font-semibold"
                style={{ color: "var(--ss-accent-cyan)" }}
              >
                4,320× faster than T+2
              </span>
            </div>

            <dl
              className="divide-y px-5 font-mono text-xs"
              style={{ borderColor: "var(--ss-border)" }}
            >
              <div
                className="flex items-center justify-between py-3 gap-4"
                style={{ borderColor: "var(--ss-border)" }}
              >
                <dt
                  className="flex items-center gap-2 font-medium shrink-0"
                  style={{ color: "var(--ss-text-primary)" }}
                >
                  <Zap
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--ss-accent-cyan)" }}
                  />
                  StrataSurge (Solana)
                </dt>
                <div className="flex items-center gap-3 flex-1 justify-end">
                  <div
                    className="hidden sm:block h-1.5 w-24 rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--ss-surface-elevated)" }}
                  >
                    <div
                      className="h-full w-[8%] min-w-[8px] rounded-full"
                      style={{ backgroundColor: "var(--ss-accent-cyan)" }}
                    />
                  </div>
                  <dd
                    className="tabular-nums font-semibold w-24 text-right"
                    style={{ color: "var(--ss-accent-cyan)" }}
                  >
                    &lt; 400 ms
                  </dd>
                </div>
              </div>

              <div
                className="flex items-center justify-between py-3 gap-4"
                style={{ borderColor: "var(--ss-border)" }}
              >
                <dt
                  className="shrink-0"
                  style={{ color: "var(--ss-text-muted)" }}
                >
                  Traditional Wire / Escrow
                </dt>
                <div className="flex items-center gap-3 flex-1 justify-end">
                  <div
                    className="hidden sm:block h-1.5 w-24 rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--ss-surface-elevated)" }}
                  >
                    <div
                      className="h-full w-full rounded-full opacity-40"
                      style={{ backgroundColor: "var(--ss-text-muted)" }}
                    />
                  </div>
                  <dd
                    className="tabular-nums w-24 text-right"
                    style={{ color: "var(--ss-text-muted)" }}
                  >
                    T+2 (48 hrs)
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Interactive Atomic Access-Gate Visualizer */}
        <div className="lg:col-span-6">
          <div
            className="rounded-xl border overflow-hidden ss-reveal"
            data-reveal
            style={
              {
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
                "--reveal-delay": "140ms",
              } as React.CSSProperties
            }
          >
            {/* Segmented Step Bar */}
            <div
              className="grid grid-cols-3 border-b"
              style={{ borderColor: "var(--ss-border)" }}
            >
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
                        : "transparent",
                      borderColor: selected
                        ? "var(--ss-accent-cyan)"
                        : "transparent",
                      color: selected
                        ? "var(--ss-text-primary)"
                        : "var(--ss-text-muted)",
                    }}
                    className="flex items-center justify-center gap-2 border-b-2 px-4 py-3.5 text-xs font-medium transition-colors cursor-pointer hover:text-[var(--ss-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ss-accent-cyan)]"
                  >
                    <span className="font-mono text-[11px] opacity-70">
                      {s.num}
                    </span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Step Body */}
            <div className="p-6 space-y-6">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <StepIcon
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--ss-accent-cyan)" }}
                  />
                  <span style={{ color: "var(--ss-accent-cyan)" }}>
                    {current.instruction}
                  </span>
                </div>

                <h2
                  className="text-lg font-semibold tracking-tight"
                  style={{ color: "var(--ss-text-primary)" }}
                >
                  {current.title}
                </h2>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--ss-text-secondary)" }}
                >
                  {current.detail}
                </p>
              </div>

              {/* Clean Key-Value On-Chain Preview */}
              <dl
                className="divide-y border-t border-b font-mono text-xs"
                style={{ borderColor: "var(--ss-border)" }}
              >
                {current.fields.map((field) => (
                  <div
                    key={field.key}
                    className="flex items-center justify-between py-2.5"
                    style={{ borderColor: "var(--ss-border)" }}
                  >
                    <dt style={{ color: "var(--ss-text-muted)" }}>
                      {field.key}
                    </dt>
                    <dd
                      className="tabular-nums font-medium"
                      style={{ color: "var(--ss-text-primary)" }}
                    >
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Inline Protocol Terms */}
              <div className="grid grid-cols-3 gap-4 pt-1 text-left">
                <div>
                  <div
                    className="font-mono text-sm font-semibold tabular-nums"
                    style={{ color: "var(--ss-text-primary)" }}
                  >
                    ₹0
                  </div>
                  <div
                    className="text-[11px]"
                    style={{ color: "var(--ss-text-muted)" }}
                  >
                    Customer fee
                  </div>
                </div>
                <div>
                  <div
                    className="font-mono text-sm font-semibold tabular-nums"
                    style={{ color: "var(--ss-text-primary)" }}
                  >
                    2.00%
                  </div>
                  <div
                    className="text-[11px]"
                    style={{ color: "var(--ss-text-muted)" }}
                  >
                    Provider fee
                  </div>
                </div>
                <div>
                  <div
                    className="font-mono text-sm font-semibold tabular-nums"
                    style={{ color: "var(--ss-text-primary)" }}
                  >
                    AES-256
                  </div>
                  <div
                    className="text-[11px]"
                    style={{ color: "var(--ss-text-muted)" }}
                  >
                    Client-side gate
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* On-Chain Lifecycle Section */}
      <section
        aria-labelledby="protocol-lifecycle-heading"
        className="pt-8 pb-16 space-y-8 ss-reveal"
        data-reveal
      >
        <div className="max-w-2xl space-y-2">
          <p
            className="font-mono text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--ss-accent-cyan)" }}
          >
            On-Chain Lifecycle
          </p>
          <h2
            id="protocol-lifecycle-heading"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: "var(--ss-text-primary)" }}
          >
            How settlement works
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--ss-text-secondary)" }}
          >
            Three deterministic Anchor instructions govern every milestone vault
            from initial USDC deposit to atomic key release.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PROTOCOL_PHASES.map((item) => (
            <div
              key={item.index}
              className="flex flex-col justify-between rounded-xl border overflow-hidden transition-colors"
              style={{
                borderColor: "var(--ss-border)",
                backgroundColor: "var(--ss-surface)",
              }}
            >
              {/* Card Header */}
              <div
                className="flex items-center justify-between border-b px-5 py-3 font-mono text-[11px]"
                style={{
                  borderColor: "var(--ss-border)",
                  backgroundColor: "var(--ss-surface-elevated)",
                }}
              >
                <span style={{ color: "var(--ss-text-muted)" }}>
                  STEP {item.index}
                </span>
                <span style={{ color: "var(--ss-accent-cyan)" }}>
                  {item.instruction}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex-1 p-5 space-y-2.5">
                <h3
                  className="text-base font-semibold tracking-tight"
                  style={{ color: "var(--ss-text-primary)" }}
                >
                  {item.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--ss-text-secondary)" }}
                >
                  {item.description}
                </p>
              </div>

              {/* Card Footer */}
              <div
                className="border-t px-5 py-3 font-mono text-xs font-medium"
                style={{
                  borderColor: "var(--ss-border)",
                  color: "var(--ss-text-primary)",
                }}
              >
                {item.metric}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}