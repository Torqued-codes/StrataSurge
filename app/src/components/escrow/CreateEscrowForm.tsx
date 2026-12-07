"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Shield, Sparkles } from "lucide-react";
import {
  DEMO_PROVIDER_PUBKEY,
  USDC_INR_RATE,
  formatInrFromUsdc,
} from "@/lib/constants";
import { safePublicKey } from "@/lib/pda";
import { CreateEscrowInput } from "@/types/escrow";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

interface CreateEscrowFormProps {
  onCreate: (input: CreateEscrowInput) => Promise<{ publicKey: string }>;
  onChangePreview?: (values: {
    provider: string;
    title: string;
    amountUsdc: number;
    deadlineDays: number;
  }) => void;
}

const DURATION_PRESETS = [7, 14, 30, 60];

export function CreateEscrowForm({ onCreate, onChangePreview }: CreateEscrowFormProps) {
  const router = useRouter();
  const [provider, setProvider] = useState(DEMO_PROVIDER_PUBKEY);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [currencyMode, setCurrencyMode] = useState<"USDC" | "INR">("USDC");
  const [rawInputAmount, setRawInputAmount] = useState("1500");
  const [deadlineDays, setDeadlineDays] = useState("7");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const numericAmount = Number(rawInputAmount) || 0;
  const amountUsdc = currencyMode === "USDC" ? numericAmount : numericAmount / USDC_INR_RATE;
  const providerValid = safePublicKey(provider) !== null;
  const titleValid = title.trim().length > 0;
  const amountValid = amountUsdc > 0;
  const daysValue = Math.max(1, Number(deadlineDays) || 7);

  const notifyPreview = (nextProvider: string, nextTitle: string, nextUsdc: number, nextDays: number) => {
    onChangePreview?.({
      provider: nextProvider,
      title: nextTitle,
      amountUsdc: nextUsdc,
      deadlineDays: nextDays,
    });
  };

  const updateDuration = (days: number) => {
    setDeadlineDays(String(days));
    notifyPreview(provider, title, amountUsdc, days);
  };

  const handleToggleCurrency = () => {
    if (currencyMode === "USDC") {
      setCurrencyMode("INR");
      setRawInputAmount((amountUsdc * USDC_INR_RATE).toFixed(2));
    } else {
      setCurrencyMode("USDC");
      setRawInputAmount(amountUsdc.toFixed(2));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!providerValid) {
      setError("Enter a valid Solana base58 public key for the Provider.");
      return;
    }
    if (!titleValid) {
      setError("Enter a milestone title.");
      return;
    }
    if (!amountValid) {
      setError("Escrow amount must be greater than 0 USDC.");
      return;
    }

    const deadlineTimestamp = Math.floor(Date.now() / 1000) + daysValue * 86400;
    setSubmitting(true);
    try {
      const created = await onCreate({
        provider: provider.trim(),
        title: title.trim(),
        description:
          description.trim() ||
          "Atomic Access-Gate milestone deliverable protected by StrataSurge.",
        amountUsdc,
        deadlineTimestamp,
      });
      router.push(`/escrow/${created.publicKey}?receipt=created`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create escrow.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card elevated className="overflow-hidden p-0">
      <form onSubmit={handleSubmit}>
        <div className="border-b border-[#3BA7F2]/20 bg-white/35 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#3BA7F2]/25 bg-[#7FE7D6]/45 text-[#0B3D91]">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#0B3D91]">Escrow Configuration</h2>
              <p className="text-xs text-[#476C9B]">Configure the vault before signing the funding transaction.</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#476C9B]">
            <span className="rounded-md border border-[#3BA7F2]/20 bg-[#E8F6FF]/70 px-2 py-1.5 text-center text-[#0B3D91]">01 · Configure</span>
            <span className="rounded-md border border-[#3BA7F2]/15 bg-white/55 px-2 py-1.5 text-center">02 · Fund PDA</span>
            <span className="rounded-md border border-[#3BA7F2]/15 bg-white/55 px-2 py-1.5 text-center">03 · Atomic Release</span>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <Input
            label="Provider Wallet Address (Payee)"
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              notifyPreview(e.target.value, title, amountUsdc, daysValue);
            }}
            placeholder="Solana base58 public key"
            mono
            error={provider && !providerValid ? "Invalid Solana public key." : undefined}
            hint="Only this address can submit the encrypted deliverable hash and claim settlement."
          />

          <Input
            label="Milestone Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              notifyPreview(provider, e.target.value, amountUsdc, daysValue);
            }}
            placeholder="e.g., Smart Contract Security Audit & Formal Verification"
            error={title && !titleValid ? "A milestone title is required." : undefined}
          />

          <div className="space-y-1.5">
            <label htmlFor="milestone-desc" className="block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80">
              Deliverable Acceptance Criteria
            </label>
            <textarea
              id="milestone-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Specify exact deliverables, repository commit, or encrypted artifact format..."
              className="w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 outline-none transition-all focus:border-[#3BA7F2] focus:ring-2 focus:ring-[#3BA7F2]/25"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={`Escrow Amount (${currencyMode})`}
              type="number"
              step="0.01"
              min="0.01"
              mono
              value={rawInputAmount}
              onChange={(e) => {
                setRawInputAmount(e.target.value);
                const val = Number(e.target.value) || 0;
                const nextUsdc = currencyMode === "USDC" ? val : val / USDC_INR_RATE;
                notifyPreview(provider, title, nextUsdc, daysValue);
              }}
              rightAddon={
                <button
                  type="button"
                  onClick={handleToggleCurrency}
                  className="rounded border border-[#3BA7F2]/40 bg-[#E8F6FF] px-2 py-1 font-mono text-[11px] font-semibold text-[#0B3D91] transition-colors hover:border-[#3BA7F2]"
                >
                  {currencyMode === "USDC" ? "Switch INR" : "Switch USDC"}
                </button>
              }
              error={rawInputAmount && !amountValid ? "Amount must be greater than zero." : undefined}
              hint={
                currencyMode === "USDC"
                  ? `≈ ₹${formatInrFromUsdc(amountUsdc)} INR · Customer fee ₹0`
                  : `≈ ${amountUsdc.toFixed(2)} USDC · Customer fee ₹0`
              }
            />

            <Input
              label="Deadline (Days from Lock)"
              type="number"
              min="1"
              max="365"
              mono
              value={deadlineDays}
              onChange={(e) => {
                setDeadlineDays(e.target.value);
                notifyPreview(provider, title, amountUsdc, Math.max(1, Number(e.target.value) || 1));
              }}
              hint="Auto-refundable to Client if Provider misses the deadline."
            />
          </div>

          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/45 p-3.5">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#476C9B]">
              <Sparkles className="h-3.5 w-3.5 text-[#3BA7F2]" />
              Quick deadline presets
            </div>
            <div className="flex flex-wrap gap-2">
              {DURATION_PRESETS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => updateDuration(days)}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all ${
                    Number(deadlineDays) === days
                      ? "border-[#0B3D91] bg-[#0B3D91] text-white shadow-sm"
                      : "border-[#3BA7F2]/30 bg-white/75 text-[#0B3D91] hover:border-[#3BA7F2]"
                  }`}
                >
                  {days} days
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-[#DC2626]/35 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/20 px-3.5 py-2.5 text-xs text-[#0B3D91]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Customer surcharge: <span className="font-mono font-bold tabular-nums">₹0.00</span>. Protocol fee is deducted from Provider settlement only.
          </div>

          <Button type="submit" size="lg" loading={submitting} className="w-full">
            Lock {amountUsdc.toFixed(2)} USDC in Atomic Vault
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
