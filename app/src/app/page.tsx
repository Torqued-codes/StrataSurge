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
    accent: "text-[#38BDF8]",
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
    accent: "text-[#38BDF8]",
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
    accent: "text-[#10B981]",
  },
];

export default function HomePage() {
  const [activeStep, setActiveStep] = useState(0);
  const current = STEPS[activeStep];
  const StepIcon = current.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        {/* Left Hero */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1E2530] bg-[#11151C] px-3 py-1 text-xs font-medium text-[#94A3B8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            Solana Anchor Protocol · Zero Customer Fee
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl leading-[1.1]">
            Atomic Access-Gate{" "}
            <span className="text-[#10B981]">Milestone Escrow</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#94A3B8]">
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
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#94A3B8]">
                Settlement Finality Benchmark
              </span>
              <span className="font-mono text-[#10B981]">
                4,320× Faster than T+2 Wire
              </span>
            </div>
            <div className="space-y-2">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[#F8FAFC] flex items-center gap-1.5">
                    <Zap className="h-3 w-3 text-[#10B981]" />
                    StrataSurge (Solana)
                  </span>
                  <span className="text-[#10B981] tabular-nums">&lt; 400 ms</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#090B0E] overflow-hidden border border-[#1E2530]">
                  <div className="h-full w-[4%] min-w-[14px] rounded-full bg-[#10B981]" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px] text-[#64748B]">
                  <span>Traditional Escrow / Cross-Border Wire</span>
                  <span className="tabular-nums">T+2 Days (48 hrs)</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#090B0E] overflow-hidden border border-[#1E2530]">
                  <div className="h-full w-full rounded-full bg-[#1E2530]" />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Interactive Atomic Access-Gate Visualizer */}
        <div className="lg:col-span-6">
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#1E2530] pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  Atomic Access-Gate Visualizer
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#38BDF8]">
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
                    className={`rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#10B981]/60 bg-[#161B24] text-[#F8FAFC]"
                        : "border-[#1E2530] bg-[#090B0E] text-[#94A3B8] hover:border-[#2A3444]"
                    }`}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                      {s.badge}
                    </div>
                    <div className="mt-1 text-xs font-semibold truncate">
                      {s.label}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#1E2530] bg-[#090B0E] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1E2530] bg-[#11151C]">
                  <StepIcon className={`h-5 w-5 ${current.accent}`} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#F8FAFC]">
                    {current.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    {current.detail}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#1E2530] bg-[#11151C] px-3.5 py-2.5 font-mono text-[11px] text-[#38BDF8] tabular-nums">
                {current.hash}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1 text-center">
              <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3">
                <div className="font-mono text-sm font-bold text-[#10B981] tabular-nums">
                  ₹0 Fee
                </div>
                <div className="mt-0.5 text-[11px] text-[#64748B]">
                  Customer Extra Cost
                </div>
              </div>
              <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3">
                <div className="font-mono text-sm font-bold text-[#F8FAFC] tabular-nums">
                  2.00%
                </div>
                <div className="mt-0.5 text-[11px] text-[#64748B]">
                  Provider Settlement Fee
                </div>
              </div>
              <div className="rounded-lg border border-[#1E2530] bg-[#090B0E] p-3">
                <div className="font-mono text-sm font-bold text-[#38BDF8] tabular-nums flex items-center justify-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  AES-256
                </div>
                <div className="mt-0.5 text-[11px] text-[#64748B]">
                  Client-Side Gate
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
