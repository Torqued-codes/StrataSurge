"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, RotateCcw, ShieldCheck, Unlock } from "lucide-react";

interface VaultDialProps {
  mode: "authorize" | "unseal";
  onAuthorize: () => Promise<void>;
  protectedContent: React.ReactNode;
}

type DialPhase = "locked" | "arming" | "opening" | "open";

const TARGET_ANGLE = 300;
const DETENT_SIZE = 10;
const TARGET_TOLERANCE = 7;

function normalizeAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function angularDistance(a: number, b: number) {
  const delta = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return Math.min(delta, 360 - delta);
}

function pointerAngle(event: PointerEvent | React.PointerEvent, element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return normalizeAngle((Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI + 90);
}

export function VaultDial({ mode, onAuthorize, protectedContent }: VaultDialProps) {
  const [angle, setAngle] = useState(0);
  const [phase, setPhase] = useState<DialPhase>("locked");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detent, setDetent] = useState(0);
  const angleRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const draggingRef = useRef(false);
  const previousPointerAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const lastDetentRef = useRef(0);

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

  const updateDetent = useCallback((nextAngle: number) => {
    const nextDetent = Math.round(normalizeAngle(nextAngle) / DETENT_SIZE);
    if (nextDetent !== lastDetentRef.current) {
      lastDetentRef.current = nextDetent;
      setDetent(nextDetent);
      if (typeof navigator !== "undefined") navigator.vibrate?.(8);
    }
  }, []);

  const applyAngle = useCallback(
    (nextAngle: number) => {
      const normalized = normalizeAngle(nextAngle);
      angleRef.current = normalized;
      setAngle(normalized);
      updateDetent(normalized);
      setError(null);
    },
    [updateDetent]
  );

  const resetLocked = useCallback(() => {
    stopMomentum();
    setBusy(false);
    setPhase("locked");
    angleRef.current = 0;
    setAngle(0);
    setError(null);
    setDetent(0);
    lastDetentRef.current = 0;
  }, [stopMomentum]);

  const authorize = useCallback(async (forceTarget = false) => {
    if (busy || phase === "opening" || phase === "open") return;

    if (!forceTarget && angularDistance(angleRef.current, TARGET_ANGLE) > TARGET_TOLERANCE) {
      setError(`Dial is ${Math.ceil(angularDistance(angle, TARGET_ANGLE))}° from the authorization notch.`);
      return;
    }

    stopMomentum();
    setBusy(true);
    setPhase("arming");
    setError(null);

    try {
      await onAuthorize();
      angleRef.current = TARGET_ANGLE;
      setAngle(TARGET_ANGLE);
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
      angleRef.current = 0;
      setAngle(0);
      setError(cause instanceof Error ? cause.message : "Authorization failed. The vault remains locked.");
    }
  }, [angle, busy, onAuthorize, phase, reducedMotion, stopMomentum]);

  const releaseDial = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    if (Math.abs(velocityRef.current) > 0.08 && !reducedMotion) {
      lastTimeRef.current = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(32, now - lastTimeRef.current);
        lastTimeRef.current = now;
        velocityRef.current *= Math.pow(0.91, dt / 16);
        const next = angleRef.current + velocityRef.current * (dt / 16);
        applyAngle(next);

        if (Math.abs(velocityRef.current) > 0.012) {
          animationFrameRef.current = requestAnimationFrame(tick);
        } else {
          animationFrameRef.current = null;
          velocityRef.current = 0;
          if (angularDistance(next, TARGET_ANGLE) <= TARGET_TOLERANCE) {
            angleRef.current = TARGET_ANGLE;
            setAngle(TARGET_ANGLE);
            void authorize();
          }
        }
      };
      animationFrameRef.current = requestAnimationFrame(tick);
    } else if (angularDistance(angle, TARGET_ANGLE) <= TARGET_TOLERANCE) {
      angleRef.current = TARGET_ANGLE;
      angleRef.current = TARGET_ANGLE;
      setAngle(TARGET_ANGLE);
      void authorize();
    }
  }, [angle, applyAngle, authorize, reducedMotion]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (busy || phase === "open" || phase === "opening") return;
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
    applyAngle(angleRef.current + delta);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (busy || phase === "open" || phase === "opening") return;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      applyAngle(angleRef.current + DETENT_SIZE);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      applyAngle(angleRef.current - DETENT_SIZE);
    } else if (event.key === "Enter") {
      event.preventDefault();
      void authorize();
    }
  };

  const isTarget = angularDistance(angle, TARGET_ANGLE) <= TARGET_TOLERANCE;
  const isOpen = phase === "open";
  const modeLabel = mode === "authorize" ? "Atomic Unlock Authorization" : "AES-256 Key Unseal";
  const actionLabel = mode === "authorize" ? "Authorize & Open Vault" : "Unseal & Open Vault";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#3BA7F2]/25 bg-white/70 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#3BA7F2]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Tactile Vault Gate
            </div>
            <h3 className="mt-1 text-sm font-semibold text-[#0B3D91]">{modeLabel}</h3>
            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-[#476C9B]">
              The dial is only a confirmation gate. Wallet authorization and the escrow&apos;s confirmed state remain authoritative; rotating the dial alone never reveals protected data.
            </p>
          </div>
          <span className={`rounded-full border px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-wider ${isOpen ? "border-[#7FE7D6] bg-[#7FE7D6]/25 text-[#0B3D91]" : "border-[#3BA7F2]/25 bg-[#E8F6FF] text-[#1E4E8C]"}`}>
            {isOpen ? "GATE OPEN" : busy ? "VERIFYING" : "GATE LOCKED"}
          </span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[220px_1fr] md:items-center">
          <div className="mx-auto w-[210px]">
            <div
              role="slider"
              aria-label={`${modeLabel} rotary dial`}
              aria-valuemin={0}
              aria-valuemax={359}
              aria-valuenow={Math.round(angle)}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={releaseDial}
              onPointerCancel={releaseDial}
              className={`ss-vault-dial ${isOpen ? "ss-vault-dial-open" : ""}`}
              style={{ "--dial-angle": `${angle}deg` } as React.CSSProperties}
            >
              <div className="ss-vault-dial-ticks" aria-hidden="true">
                {Array.from({ length: 36 }, (_, index) => (
                  <span key={index} className="ss-vault-dial-tick" style={{ transform: `rotate(${index * DETENT_SIZE}deg)` }} />
                ))}
              </div>
              <div className="ss-vault-dial-face">
                <div className="ss-vault-dial-target" style={{ transform: `rotate(${TARGET_ANGLE}deg)` }} aria-hidden="true" />
                <div className="ss-vault-dial-handle" aria-hidden="true">
                  <span />
                </div>
                <div className="ss-vault-dial-center">
                  <LockIcon open={isOpen} />
                  <span className="font-mono text-[9px] font-bold tabular-nums text-[#0B3D91]">{String(Math.round(angle)).padStart(3, "0")}°</span>
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-wider text-[#476C9B]">
              <span>LOCKED</span>
              <span className={isTarget ? "font-bold text-[#0B3D91]" : ""}>NOTCH {Math.round(TARGET_ANGLE / DETENT_SIZE)}</span>
              <span>OPEN</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/60 px-2 py-2">
                <div className="font-mono text-[9px] uppercase text-[#476C9B]">Detent</div>
                <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#0B3D91]">{detent}</div>
              </div>
              <div className="rounded-lg border border-[#3BA7F2]/20 bg-white/75 px-2 py-2">
                <div className="font-mono text-[9px] uppercase text-[#476C9B]">Target</div>
                <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#0B3D91]">300°</div>
              </div>
              <div className="rounded-lg border border-[#7FE7D6] bg-[#7FE7D6]/15 px-2 py-2">
                <div className="font-mono text-[9px] uppercase text-[#476C9B]">State</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[#0B3D91]">{isOpen ? "OPEN" : isTarget ? "ARMED" : "LOCKED"}</div>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-[#EF4444]/30 bg-[#FEF2F2] px-3 py-2.5 text-[11px] leading-relaxed text-[#991B1B]">
                <div className="font-semibold">Authorization failed · Vault remains locked</div>
                <div className="mt-0.5">{error}</div>
                <button type="button" onClick={resetLocked} className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#EF4444]/25 bg-white px-2.5 py-1.5 font-semibold text-[#991B1B]">
                  <RotateCcw className="h-3 w-3" /> Retry
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={busy || isOpen}
              onClick={() => {
                if (!isTarget) {
                  angleRef.current = TARGET_ANGLE;
                  setAngle(TARGET_ANGLE);
                  void authorize(true);
                  return;
                }
                void authorize();
              }}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#0B3D91] bg-[#0B3D91] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-55"
            >
              {isOpen ? <CheckCircle2 className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              {isOpen ? "Vault Opened" : busy ? "Verifying Secure Authorization…" : actionLabel}
            </button>

            <p className="text-[10px] leading-relaxed text-[#476C9B]">
              Drag or use <span className="font-mono font-semibold text-[#0B3D91]">← →</span> to rotate. Press <span className="font-mono font-semibold text-[#0B3D91]">Enter</span> at the target notch. Detents provide tactile feedback on supported mobile devices.
            </p>
          </div>
        </div>
      </div>

      <div className={`ss-vault-gate ${isOpen ? "ss-vault-gate-open" : ""}`} aria-live="polite">
        {isOpen ? (
          <div className="ss-vault-gate-content">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B3D91]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3BA7F2]" />
              Secure authorization confirmed
            </div>
            {protectedContent}
          </div>
        ) : (
          <div className="rounded-lg border border-[#3BA7F2]/20 bg-[#E8F6FF]/55 px-3.5 py-3 text-[11px] text-[#476C9B]">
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
