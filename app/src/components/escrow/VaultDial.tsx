"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, RotateCcw, ShieldCheck, Unlock } from "lucide-react";

interface VaultDialProps {
  mode: "authorize" | "unseal";
  onAuthorize: () => Promise<void>;
  protectedContent: React.ReactNode;
  requiredTurns?: number;
  disabledReason?: string;
}

type DialPhase = "locked" | "arming" | "opening" | "open";

const DEFAULT_REQUIRED_TURNS = 3;
const DETENT_SIZE = 10;
const TURN_DETENTS = 360 / DETENT_SIZE;

function normalizeAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function pointerAngle(event: PointerEvent | React.PointerEvent, element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return normalizeAngle((Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI + 90);
}

export function VaultDial({ mode, onAuthorize, protectedContent, requiredTurns = DEFAULT_REQUIRED_TURNS, disabledReason }: VaultDialProps) {
  const safeRequiredTurns = Math.max(1, Math.round(requiredTurns));
  const totalRotation = safeRequiredTurns * 360;
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState<DialPhase>("locked");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detent, setDetent] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const isDisabled = Boolean(disabledReason);
  const rotationRef = useRef(0);
  const draggingRef = useRef(false);
  const previousPointerAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const lastDetentRef = useRef(0);
  const lastTurnRef = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const stopMomentum = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    velocityRef.current = 0;
  }, []);

  const pulse = useCallback((duration: number) => {
    if (typeof navigator !== "undefined") navigator.vibrate?.(duration);
  }, []);

  const updateDetentFeedback = useCallback(
    (nextRotation: number) => {
      const nextDetent = Math.floor(nextRotation / DETENT_SIZE);
      if (nextDetent !== lastDetentRef.current) {
        const crossed = Math.abs(nextDetent - lastDetentRef.current);
        lastDetentRef.current = nextDetent;
        setDetent(nextDetent % TURN_DETENTS);
        pulse(crossed > 1 ? 6 : 6);
      }

      const nextTurn = Math.floor(nextRotation / 360);
      if (nextTurn !== lastTurnRef.current) {
        if (nextTurn > lastTurnRef.current && nextTurn > 0) pulse(12);
        lastTurnRef.current = nextTurn;
      }
    },
    [pulse]
  );

  const applyRotation = useCallback(
    (nextRotation: number) => {
      const clamped = Math.min(totalRotation, Math.max(0, nextRotation));
      rotationRef.current = clamped;
      setRotation(clamped);
      updateDetentFeedback(clamped);
      setError(null);
    },
    [totalRotation, updateDetentFeedback]
  );

  const resetLocked = useCallback(() => {
    stopMomentum();
    setBusy(false);
    setPhase("locked");
    rotationRef.current = 0;
    setRotation(0);
    setError(null);
    setDetent(0);
    lastDetentRef.current = 0;
    lastTurnRef.current = 0;
  }, [stopMomentum]);

  const authorize = useCallback(
    async (forceFallback = false) => {
      if (busy || phase === "opening" || phase === "open" || isDisabled) return;

      const fullyRotated = rotationRef.current >= totalRotation;
      if (!forceFallback && !fullyRotated) {
        setError(`${Math.max(0, safeRequiredTurns - Math.floor(rotation / 360))} full clockwise turn${safeRequiredTurns === 1 ? "" : "s"} remaining before authorization.`);
        return;
      }

      stopMomentum();
      setBusy(true);
      setPhase("arming");
      setError(null);

      try {
        await onAuthorize();
        rotationRef.current = totalRotation;
        setRotation(totalRotation);
        setPhase("opening");
        setBusy(false);

        if (reducedMotion) {
          setPhase("open");
        } else {
          window.setTimeout(() => setPhase("open"), 520);
        }
      } catch (cause) {
        setBusy(false);
        setPhase("locked");
        rotationRef.current = 0;
        setRotation(0);
        setError(cause instanceof Error ? cause.message : "Authorization failed. The vault remains locked.");
        lastDetentRef.current = 0;
        lastTurnRef.current = 0;
        setDetent(0);
      }
    },
    [busy, isDisabled, onAuthorize, phase, reducedMotion, rotation, safeRequiredTurns, stopMomentum, totalRotation]
  );

  const releaseDial = useCallback(() => {
    if (!draggingRef.current || isDisabled) return;
    draggingRef.current = false;

    if (Math.abs(velocityRef.current) > 0.08 && !reducedMotion) {
      lastTimeRef.current = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(32, now - lastTimeRef.current);
        lastTimeRef.current = now;
        velocityRef.current *= Math.pow(0.91, dt / 16);
        const next = Math.min(totalRotation, Math.max(0, rotationRef.current + velocityRef.current * (dt / 16)));
        applyRotation(next);

        if (Math.abs(velocityRef.current) > 0.012 && next > 0 && next < totalRotation) {
          animationFrameRef.current = requestAnimationFrame(tick);
        } else {
          animationFrameRef.current = null;
          velocityRef.current = 0;
          if (next >= totalRotation) void authorize();
        }
      };
      animationFrameRef.current = requestAnimationFrame(tick);
    } else if (rotationRef.current >= totalRotation) {
      void authorize();
    }
  }, [applyRotation, authorize, isDisabled, reducedMotion, totalRotation]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (busy || phase === "open" || phase === "opening" || isDisabled) return;
    stopMomentum();
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    previousPointerAngleRef.current = pointerAngle(event, event.currentTarget);
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    setPhase("locked");
    setError(null);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const nextPointerAngle = pointerAngle(event, event.currentTarget);
    let delta = nextPointerAngle - previousPointerAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    velocityRef.current = delta / dt;
    lastTimeRef.current = now;
    previousPointerAngleRef.current = nextPointerAngle;
    applyRotation(rotationRef.current + delta);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (busy || phase === "open" || phase === "opening" || isDisabled) return;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      applyRotation(rotationRef.current + DETENT_SIZE);
      if (rotationRef.current >= totalRotation) void authorize();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      applyRotation(rotationRef.current - DETENT_SIZE);
    } else if (event.key === "Enter") {
      event.preventDefault();
      void authorize();
    }
  };

  const completedTurns = Math.min(safeRequiredTurns, Math.floor(rotation / 360));
  const progress = Math.min(100, (rotation / totalRotation) * 100);
  const isArmed = rotation >= totalRotation;
  const isOpen = phase === "open";
  const stateLabel = isOpen ? "UNLOCKED" : isArmed ? "ARMED" : "LOCKED";
  const modeLabel = mode === "authorize" ? "Atomic Unlock Authorization" : "AES-256 Key Unseal";
  const actionLabel = mode === "authorize" ? "Authorize & Open Vault" : "Unseal & Open Vault";
  const circumference = 2 * Math.PI * 98;
  const progressOffset = circumference * (1 - progress / 100);

  return (
    <div className="min-w-0 space-y-4">
      <div className="ss-vault-dial-shell min-w-0 rounded-xl border border-[#3BA7F2]/25 bg-white/70 p-3.5 backdrop-blur-md sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#0B3D91]">{modeLabel}</h3>
            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-[#476C9B]">
              Complete {safeRequiredTurns} full clockwise turns as a tactile confirmation gate. Wallet authorization and the escrow&apos;s confirmed state remain authoritative; rotation alone never reveals protected data.
            </p>
          </div>
          <span className={`w-fit shrink-0 rounded-full border px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-wider ${isOpen ? "border-[#7FE7D6] bg-[#7FE7D6]/25 text-[#0B3D91]" : "border-[#3BA7F2]/25 bg-[#E8F6FF] text-[#1E4E8C]"}`}>
            {isOpen ? "GATE OPEN" : busy ? "VERIFYING" : "GATE LOCKED"}
          </span>
        </div>

        <div className="mt-4 grid min-w-0 gap-4 md:grid-cols-[220px_1fr] md:items-center">
          <div className="mx-auto w-full max-w-[184px] select-none sm:max-w-[210px]">
            <div
              role="slider"
              aria-label={`${modeLabel} rotary dial`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-valuetext={`${Math.round(progress)} percent, ${completedTurns} of ${safeRequiredTurns} full turns`}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={releaseDial}
              onPointerCancel={releaseDial}
              style={{ "--dial-angle": `${rotation}deg`, touchAction: "none" } as React.CSSProperties}
              className={`ss-vault-dial aspect-square w-full ${isOpen ? "ss-vault-dial-open" : ""} ${isDisabled ? "ss-vault-dial-disabled" : ""}`}
            >
              <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full" viewBox="0 0 210 210" aria-hidden="true">
                <circle cx="105" cy="105" r="98" fill="none" stroke="rgba(59,167,242,0.16)" strokeWidth="5" />
                <circle
                  cx="105"
                  cy="105"
                  r="98"
                  fill="none"
                  stroke="#3BA7F2"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={progressOffset}
                  transform="rotate(-90 105 105)"
                  style={{ transition: reducedMotion ? "none" : "stroke-dashoffset 90ms linear" }}
                />
              </svg>

              <div className="ss-vault-dial-ticks" aria-hidden="true">
                {Array.from({ length: 36 }, (_, index) => (
                  <span key={index} className="ss-vault-dial-tick" style={{ transform: `rotate(${index * DETENT_SIZE}deg)` }} />
                ))}
              </div>
              <div className="ss-vault-dial-face">
                <div className="ss-vault-dial-handle" aria-hidden="true">
                  <span />
                </div>
                <div className="ss-vault-dial-center">
                  <LockIcon open={isOpen} />
                  <span className="font-mono text-[10px] font-bold tabular-nums text-[#0B3D91]">
                    {completedTurns}/{safeRequiredTurns}
                  </span>
                  <span className="font-mono text-[7px] font-bold uppercase tracking-[0.12em] text-[#476C9B]">TURNS</span>
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-1 px-0.5 font-mono text-[9px] uppercase tracking-wider text-[#476C9B] sm:px-1">
              <span>LOCKED</span>
              <span className={isArmed ? "font-bold text-[#0B3D91]" : ""}>{completedTurns}/{safeRequiredTurns} TURNS</span>
              <span>OPEN</span>
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            {disabledReason && (
              <div role="status" className="rounded-lg border border-[#3BA7F2]/25 bg-[#E8F6FF]/75 px-3 py-2.5 text-[11px] leading-relaxed text-[#1E4E8C] break-words">
                <div className="font-semibold text-[#0B3D91]">Vault dial inactive</div>
                <div className="mt-0.5">{disabledReason}</div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5 text-center select-none sm:gap-2">
              <div className="ss-vault-stat min-w-0 rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/60 px-1.5 py-2 sm:px-2">
                <div className="ss-vault-stat-label font-mono text-[9px] uppercase text-[#476C9B]">Turns</div>
                <div className="ss-vault-stat-value mt-0.5 font-mono text-xs font-bold tabular-nums text-[#0B3D91] sm:text-sm">{completedTurns} / {safeRequiredTurns}</div>
              </div>
              <div className="ss-vault-stat min-w-0 rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/60 px-1.5 py-2 sm:px-2">
                <div className="ss-vault-stat-label font-mono text-[9px] uppercase text-[#476C9B]">Progress</div>
                <div className="ss-vault-stat-value mt-0.5 font-mono text-xs font-bold tabular-nums text-[#0B3D91] sm:text-sm" data-progress={progress > 0 ? "positive" : "zero"}>{Math.round(progress)}%</div>
              </div>
              <div className="ss-vault-stat min-w-0 rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/15 px-1.5 py-2 sm:px-2">
                <div className="ss-vault-stat-label font-mono text-[9px] uppercase text-[#476C9B]">State</div>
                <div className="ss-vault-stat-value truncate mt-0.5 font-mono text-[11px] font-bold text-[#0B3D91] sm:text-sm">{stateLabel}</div>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-[#EF4444]/30 bg-[#FEF2F2] px-3 py-2.5 text-[11px] leading-relaxed text-[#991B1B] break-words">
                <div className="font-semibold">Authorization failed · Vault remains locked</div>
                <div className="mt-0.5">{error}</div>
                <button type="button" onClick={resetLocked} className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#EF4444]/25 bg-white px-2.5 py-1.5 font-semibold text-[#991B1B]">
                  <RotateCcw className="h-3 w-3" /> Retry
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={busy || isOpen || isDisabled}
              onClick={() => void authorize(true)}
              className="ss-vault-unseal-action inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#0B3D91] bg-[#0B3D91] px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-55 sm:px-4"
            >
              {isOpen ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Unlock className="h-4 w-4 shrink-0" />}
              <span className="truncate">
                {isOpen ? "Vault Opened" : isDisabled ? "Vault Dial Inactive" : busy ? "Verifying Secure Authorization…" : actionLabel}
              </span>
            </button>

            <p className="text-[10px] leading-relaxed text-[#476C9B] break-words">
              {isDisabled
                ? "The vault dial activates after the required deliverable lifecycle state is reached."
                : <>Spin the dial {safeRequiredTurns} full clockwise turns (or use <span className="font-mono font-semibold text-[#0B3D91]">→</span> arrow keys / the button below) to authorize &amp; unseal. Counter-clockwise rotation smoothly unwinds progress.</>}
            </p>
          </div>
        </div>
      </div>

      <div className={`ss-vault-gate min-w-0 ${isOpen ? "ss-vault-gate-open" : ""}`} aria-live="polite">
        {isOpen ? (
          <div className="ss-vault-gate-content min-w-0">
            {protectedContent}
          </div>
        ) : (
          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/55 px-3.5 py-3 text-[11px] leading-relaxed text-[#476C9B] break-words">
            Protected AES-256 key material and unlocked deliverable content remain sealed until the existing authorization/completion check succeeds.
          </div>
        )}
      </div>
    </div>
  );
}

function LockIcon({ open }: { open: boolean }) {
  return open ? <Unlock className="h-5 w-5 text-[#0B3D91]" /> : <ShieldCheck className="h-5 w-5 text-[#3BA7F2]" />;
}