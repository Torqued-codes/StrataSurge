"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useSunsetScroll } from "@/hooks/useSunsetScroll";

const CUBE_FACES = [
  { transform: "translateZ(48px)" },
  { transform: "rotateY(180deg) translateZ(48px)" },
  { transform: "rotateY(90deg) translateZ(48px)" },
  { transform: "rotateY(-90deg) translateZ(48px)" },
  { transform: "rotateX(90deg) translateZ(48px)" },
  { transform: "rotateX(-90deg) translateZ(48px)" },
];

export function SunsetAtmosphere() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const { reducedMotion, lowPower } = useSunsetScroll(isLanding);

  if (!isLanding) {
    return (
      <>
        {/* Layer 0: Ocean Breeze Base & Soft Corner Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#E8F6FF]"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 50% at 85% 0%, rgba(127, 231, 214, 0.24) 0%, transparent 60%), radial-gradient(ellipse 65% 45% at 10% 100%, rgba(59, 167, 242, 0.16) 0%, transparent 60%)",
            }}
          />
        </div>

        {/* Layer 1: Persistent Visible Square Grid Overlay */}
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none fixed inset-0 z-[1]"
        />

        {/* Layer 2: Subtle 3D Geometric Vault Elements (Outer Margins) */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
          >
            {/* Top-Right Isometric 3D Wireframe Vault Cube */}
            <div className="ss-3d-scene absolute right-[4%] top-[14%] hidden sm:block opacity-70">
              <div className="ss-3d-cube relative h-24 w-24">
                {CUBE_FACES.map((face, idx) => (
                  <div
                    key={idx}
                    className="absolute inset-0 rounded-lg border border-[#3BA7F2]/35 bg-[#7FE7D6]/10"
                    style={{
                      transform: face.transform,
                      boxShadow: "inset 0 0 18px rgba(59, 167, 242, 0.08)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Bottom-Left Interlocking 3D Vault Rings */}
            <div className="ss-3d-scene absolute -left-8 bottom-[10%] hidden md:block opacity-75">
              <div className="relative flex h-44 w-44 items-center justify-center">
                <div className="ss-3d-ring absolute h-40 w-40 rounded-full border-2 border-[#3BA7F2]/25" />
                <div
                  className="ss-3d-ring absolute h-28 w-28 rounded-full border border-[#0B3D91]/20"
                  style={{ animationDuration: "24s" }}
                />
                <div className="h-12 w-12 rounded-xl border border-[#7FE7D6]/50 bg-[#7FE7D6]/15 rotate-45" />
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {/* Layer 0: Dynamic Midnight Neon Sky Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, var(--ss-sky-top, #EDE9FE) 0%, var(--ss-sky-mid, #A78BFA) 55%, var(--ss-sky-bottom, #7C3AED) 100%)",
          }}
        />
      </div>

      {/* Layer 1: Persistent Visible Square Grid Overlay */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none fixed inset-0 z-[1]"
      />

      {/* Layer 2: Solar Orb & Sunset Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-[12vh] -translate-x-1/2 will-change-transform"
          style={{
            transform: reducedMotion
              ? "translate3d(-50%, 42vh, 0) scale(0.72)"
              : "translate3d(-50%, var(--ss-orb-y, -8vh), 0) scale(var(--ss-orb-scale, 1))",
            opacity: reducedMotion ? 0.28 : "var(--ss-orb-opacity, 1)",
          }}
        >
          <div
            className={`h-56 w-56 rounded-full sm:h-72 sm:w-72 ${
              lowPower ? "" : "blur-2xl"
            }`}
            style={{
              background:
                "radial-gradient(circle, rgba(34, 211, 238, 0.55) 0%, rgba(167, 139, 250, 0.45) 48%, rgba(124, 58, 237, 0) 75%)",
            }}
          />
          <div
            className="absolute inset-8 rounded-full border border-[#22D3EE]/35"
            style={{
              background:
                "radial-gradient(circle at 35% 35%, rgba(237, 233, 254, 0.9), rgba(34, 211, 238, 0.45) 55%, rgba(124, 58, 237, 0.2) 100%)",
            }}
          />
        </div>

        <div
          className={`absolute inset-x-0 bottom-0 h-[36vh] ${
            lowPower ? "" : "blur-xl"
          }`}
          style={{
            opacity: reducedMotion ? 0.35 : "var(--ss-horizon-opacity, 0.25)",
            background:
              "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(34, 211, 238, 0.32) 0%, rgba(124, 58, 237, 0.28) 45%, transparent 75%)",
          }}
        />
      </div>
    </>
  );
}
