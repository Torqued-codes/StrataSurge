"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import {
  DEMO_PROVIDER_PUBKEY,
  USDC_INR_FALLBACK_RATE,
  formatInrFromUsdc,
} from "@/lib/constants";
import { safePublicKey } from "@/lib/pda";
import { CreateEscrowInput } from "@/types/escrow";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useFxRate } from "@/context/FxRateContext";
import { useCryptoSpotPrices } from "@/hooks/useCryptoSpotPrices";

export type CurrencyMode = "USDC" | "SOL" | "ETH" | "INR";

const CURRENCY_ORDER: CurrencyMode[] = ["USDC", "SOL", "ETH", "INR"];

interface CreateEscrowFormProps {
  onCreate: (input: CreateEscrowInput) => Promise<{ publicKey: string }>;
  onChangePreview?: (values: {
    provider: string;
    title: string;
    amountUsdc: number;
    deadlineDays: number;
    currency?: CurrencyMode;
    inputAmount?: number;
  }) => void;
  headerIcon?: React.ReactNode;
}

interface SwipeLockButtonProps {
  label: string;
  confirmedLabel?: string;
  loadingLabel?: string;
  loading?: boolean;
  onConfirm: () => Promise<void>;
}

function SwipeLockButton({
  label,
  confirmedLabel = "Transaction Confirmed",
  loadingLabel = "Locking in Vault...",
  loading = false,
  onConfirm,
}: SwipeLockButtonProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const offsetRef = useRef(0);
  const triggeredRef = useRef(false);

  const [dragX, setDragX] = useState(0);
  const [maxDrag, setMaxDrag] = useState(0);
  const [trackWidth, setTrackWidth] = useState(0);
  const [completed, setCompleted] = useState(false);

  const knobSize = 56;
  const padding = 2;

  const measureTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const width = track.clientWidth;
    setTrackWidth(width);
    setMaxDrag(Math.max(0, width - knobSize - padding * 2));
  }, []);

  useEffect(() => {
    measureTrack();
    window.addEventListener("resize", measureTrack);
    return () => window.removeEventListener("resize", measureTrack);
  }, [measureTrack]);

  useEffect(() => {
    if (!loading && completed) {
      const timer = window.setTimeout(() => {
        setCompleted(false);
        setDragX(0);
        offsetRef.current = 0;
        triggeredRef.current = false;
      }, 900);
      return () => window.clearTimeout(timer);
    }
  }, [loading, completed]);

  const executeConfirm = useCallback(async () => {
    if (triggeredRef.current && loading) return;
    triggeredRef.current = true;
    setCompleted(true);
    try {
      await onConfirm();
    } catch {
      triggeredRef.current = false;
      setCompleted(false);
      offsetRef.current = 0;
      setDragX(0);
    }
  }, [loading, onConfirm]);

  const finishDrag = useCallback(async () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    const threshold = maxDrag * 0.78;
    if (maxDrag > 0 && offsetRef.current >= threshold && !triggeredRef.current) {
      offsetRef.current = maxDrag;
      setDragX(maxDrag);
      await executeConfirm();
      return;
    }

    offsetRef.current = 0;
    setDragX(0);
  }, [executeConfirm, maxDrag]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (loading || completed) return;
    measureTrack();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    startXRef.current = e.clientX - offsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || loading || completed) return;
    const next = Math.min(Math.max(0, e.clientX - startXRef.current), maxDrag);
    offsetRef.current = next;
    setDragX(next);
  };

  const activeOffset = completed ? maxDrag : dragX;
  const displayText = loading ? loadingLabel : completed ? confirmedLabel : label;

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={loading ? -1 : 0}
      aria-disabled={loading}
      aria-label={label}
      onKeyDown={(e) => {
        if (loading || completed) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          offsetRef.current = maxDrag;
          setDragX(maxDrag);
          void executeConfirm();
        }
      }}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={`relative flex h-[60px] w-full select-none items-center rounded-full border border-[#3BA7F2]/35 bg-[#121215] p-0.5 overflow-hidden shadow-sm outline-none ${
        loading ? "cursor-not-allowed opacity-80" : "cursor-pointer"
      }`}
    >
      {/* Solid lime fill trail with clipped dark label */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 overflow-hidden rounded-full bg-[#C6F432]"
        style={{
          width: `${Math.min(
            100,
            ((activeOffset + knobSize + padding) / Math.max(1, trackWidth)) * 100
          )}%`,
          transition: draggingRef.current ? "none" : "width 220ms ease-out",
        }}
      >
        <span
          className="flex h-full items-center justify-center pl-14 pr-4 text-center text-sm font-semibold tracking-normal text-[#0B0B0C]"
          style={{ width: trackWidth || "100%" }}
        >
          {displayText}
        </span>
      </div>

      {/* Light label over dark track */}
      <span className="pointer-events-none relative z-0 w-full pl-14 pr-4 text-center text-sm font-medium tracking-normal text-[#F4F4F5]">
        {displayText}
      </span>

      {/* Circular > knob */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => void finishDrag()}
        onPointerCancel={() => void finishDrag()}
        style={{
          transform: `translateX(${activeOffset}px)`,
          transition: draggingRef.current ? "none" : "transform 220ms ease-out",
          touchAction: "none",
          WebkitTapHighlightColor: "transparent",
        }}
        className="absolute left-0.5 z-20 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#C6F432] text-[#0B0B0C] shadow-md outline-none ring-0 focus:outline-none focus:ring-0"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : completed ? (
          <Check className="h-5 w-5 stroke-[2.5]" />
        ) : (
          <ChevronRight className="h-5 w-5 stroke-[2.5]" />
        )}
      </div>
    </div>
  );
}

export function CreateEscrowForm({
  onCreate,
  onChangePreview,
  headerIcon,
}: CreateEscrowFormProps) {
  const router = useRouter();
  const { publicKey } = useWallet();
  const { usdcInrRate } = useFxRate();
  const spot = useCryptoSpotPrices();
  const effectiveInrRate =
    typeof usdcInrRate === "number" &&
    Number.isFinite(usdcInrRate) &&
    usdcInrRate > 0
      ? usdcInrRate
      : USDC_INR_FALLBACK_RATE;

  const [provider, setProvider] = useState(DEMO_PROVIDER_PUBKEY);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [currencyMode, setCurrencyMode] = useState<CurrencyMode>("USDC");
  const [rawInputAmount, setRawInputAmount] = useState("1500");
  const [deadlineDays, setDeadlineDays] = useState("7");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const toUsdc = (val: number, mode: CurrencyMode) => {
    if (!Number.isFinite(val) || val <= 0) return 0;
    switch (mode) {
      case "SOL":
        return val * spot.solUsd;
      case "ETH":
        return val * spot.ethUsd;
      case "INR":
        return val / effectiveInrRate;
      case "USDC":
      default:
        return val * spot.usdcUsd;
    }
  };

  const fromUsdc = (usdcVal: number, mode: CurrencyMode) => {
    switch (mode) {
      case "SOL":
        return (usdcVal / spot.solUsd).toFixed(4);
      case "ETH":
        return (usdcVal / spot.ethUsd).toFixed(5);
      case "INR":
        return (usdcVal * effectiveInrRate).toFixed(2);
      case "USDC":
      default:
        return (usdcVal / spot.usdcUsd).toFixed(2);
    }
  };

  const numericAmount = Number(rawInputAmount) || 0;
  const amountUsdc = toUsdc(numericAmount, currencyMode);

  const notifyPreview = (
    nextProvider: string,
    nextTitle: string,
    nextUsdc: number,
    nextDays: number,
    nextCurrency: CurrencyMode = currencyMode,
    nextInputAmount: number = numericAmount
  ) => {
    onChangePreview?.({
      provider: nextProvider,
      title: nextTitle,
      amountUsdc: nextUsdc,
      deadlineDays: nextDays,
      currency: nextCurrency,
      inputAmount: nextInputAmount,
    });
  };

  const handleCycleCurrency = () => {
    const nextIdx =
      (CURRENCY_ORDER.indexOf(currencyMode) + 1) % CURRENCY_ORDER.length;
    const nextMode = CURRENCY_ORDER[nextIdx];
    const formatted = fromUsdc(amountUsdc, nextMode);
    setCurrencyMode(nextMode);
    setRawInputAmount(formatted);
    notifyPreview(
      provider,
      title,
      amountUsdc,
      Number(deadlineDays) || 7,
      nextMode,
      Number(formatted) || 0
    );
  };

  const submitEscrow = useCallback(async () => {
    setError(null);

    if (!safePublicKey(provider)) {
      setError("Enter a valid Solana base58 public key for the Provider.");
      return;
    }
    if (publicKey && provider.trim() === publicKey.toBase58()) {
      setError(
        "Provider (Payee) wallet must be different from your connected Client (Payer) wallet"
      );
      return;
    }
    if (!title.trim()) {
      setError("Enter a milestone title.");
      return;
    }
    if (amountUsdc <= 0) {
      setError("Escrow amount must be greater than 0 USDC.");
      return;
    }
    const days = Math.max(1, Number(deadlineDays) || 7);
    const deadlineTimestamp = Math.floor(Date.now() / 1000) + days * 86400;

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
      router.push(`/escrow/${created.publicKey}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create escrow.");
    } finally {
      setSubmitting(false);
    }
  }, [
    amountUsdc,
    deadlineDays,
    description,
    onCreate,
    provider,
    publicKey,
    router,
    title,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitEscrow();
  };

  const nextCurrency =
    CURRENCY_ORDER[
      (CURRENCY_ORDER.indexOf(currencyMode) + 1) % CURRENCY_ORDER.length
    ];

  const amountHint = (() => {
    switch (currencyMode) {
      case "SOL": {
        const solInr = formatInrFromUsdc(spot.solUsd, effectiveInrRate);
        return `1 SOL = ${spot.solUsd.toFixed(2)} USDC · 1 SOL = ₹${solInr}`;
      }
      case "ETH": {
        const ethInr = formatInrFromUsdc(spot.ethUsd, effectiveInrRate);
        return `1 ETH = ${spot.ethUsd.toFixed(2)} USDC · 1 ETH = ₹${ethInr}`;
      }
      case "INR":
        return `≈ ${amountUsdc.toFixed(2)} USDC (Customer pays ₹0 extra fee)`;
      case "USDC":
      default:
        return `≈ ₹${formatInrFromUsdc(
          amountUsdc,
          effectiveInrRate
        )} INR (Customer pays ₹0 extra fee)`;
    }
  })();

  return (
    <Card elevated className="p-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center justify-between border-b border-[#3BA7F2]/20 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-[#7FE7D6]/45 text-[#0B3D91]">
              {headerIcon ?? (
                <img
                  src="/mil.png"
                  alt="Milestone Parameters"
                  className="h-10 w-10 object-contain"
                />
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#0B3D91]">
                Milestone Parameters
              </h2>
              <p className="text-xs text-[#476C9B]">
                Lock USDC into a program-derived vault PDA.
              </p>
            </div>
          </div>
        </div>

        <Input
          label="Provider Wallet Address (Payee)"
          value={provider}
          onChange={(e) => {
            setProvider(e.target.value);
            notifyPreview(
              e.target.value,
              title,
              amountUsdc,
              Number(deadlineDays) || 7
            );
          }}
          placeholder="Solana base58 public key"
          mono
          hint="Only this address can submit the encrypted deliverable hash & claim settlement."
        />

        <Input
          label="Milestone Title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            notifyPreview(
              provider,
              e.target.value,
              amountUsdc,
              Number(deadlineDays) || 7
            );
          }}
          placeholder="e.g., Smart Contract Security Audit & Formal Verification"
        />

        <div className="space-y-1.5">
          <label
            htmlFor="milestone-desc"
            className="block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80"
          >
            Deliverable Acceptance Criteria
          </label>
          <textarea
            id="milestone-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Specify exact deliverables, repository commit, or encrypted artifact format..."
            className="w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 focus:border-[#3BA7F2] focus:outline-none focus:ring-2 focus:ring-[#3BA7F2]/25"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={`Escrow Amount (${currencyMode})`}
            type="number"
            step={
              currencyMode === "ETH"
                ? "0.00001"
                : currencyMode === "SOL"
                ? "0.0001"
                : "0.01"
            }
            min="0.00001"
            mono
            value={rawInputAmount}
            onChange={(e) => {
              setRawInputAmount(e.target.value);
              const val = Number(e.target.value) || 0;
              const nextUsdc = toUsdc(val, currencyMode);
              notifyPreview(
                provider,
                title,
                nextUsdc,
                Number(deadlineDays) || 7,
                currencyMode,
                val
              );
            }}
            rightAddon={
              <button
                type="button"
                onClick={handleCycleCurrency}
                className="ss-tactile rounded border border-[#3BA7F2]/40 bg-[#E8F6FF] px-2 py-1 font-mono text-[11px] font-semibold text-[#0B3D91] hover:border-[#3BA7F2] cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3BA7F2]/35"
              >
                Switch {nextCurrency}
              </button>
            }
            hint={amountHint}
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
              notifyPreview(
                provider,
                title,
                amountUsdc,
                Number(deadlineDays) || 7
              );
            }}
            hint="Auto-refundable to Client if Provider misses deadline."
          />
        </div>

        {error && (
          <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 px-3.5 py-2.5 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        <SwipeLockButton
          label={`Swipe to Lock ${amountUsdc.toFixed(2)} USDC`}
          loadingLabel="Locking in Vault..."
          loading={submitting}
          onConfirm={submitEscrow}
        />
      </form>
    </Card>
  );
}