"use client";

import { useEffect, useState } from "react";

type RGB = [number, number, number];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(c1: RGB, c2: RGB, t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

function lerpRgba(
  c1: [number, number, number, number],
  c2: [number, number, number, number],
  t: number
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  const a = lerp(c1[3], c2[3], t).toFixed(3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

// Midnight Neon Palette RGB Anchors (Landing Page)
const LAVENDER_WHITE: RGB = [237, 233, 254]; // #EDE9FE
const PERIWINKLE: RGB = [167, 139, 250]; // #A78BFA
const VIOLET: RGB = [124, 58, 237]; // #7C3AED
const ELECTRIC_CYAN: RGB = [34, 211, 238]; // #22D3EE
const DEEP_CYAN: RGB = [8, 145, 178]; // #0891B2
const MIDNIGHT_SLATE: RGB = [15, 23, 42]; // #0F172A
const SLATE_700: RGB = [51, 65, 85];
const SLATE_600: RGB = [71, 85, 105];
const SLATE_400: RGB = [148, 163, 184];
const WHITE: RGB = [255, 255, 255];

function applyOceanBreezeVariables() {
  const root = document.documentElement;
  root.style.setProperty("--scroll-progress", "0");
  root.style.setProperty("--ss-bg", "#E8F6FF");
  root.style.setProperty("--ss-sky-top", "#E8F6FF");
  root.style.setProperty("--ss-sky-mid", "#E8F6FF");
  root.style.setProperty("--ss-sky-bottom", "#D8F0FF");
  root.style.setProperty("--ss-surface", "rgba(255, 255, 255, 0.90)");
  root.style.setProperty("--ss-surface-elevated", "#FFFFFF");
  root.style.setProperty("--ss-nav-bg", "rgba(232, 246, 255, 0.90)");
  root.style.setProperty("--ss-border", "rgba(59, 167, 242, 0.28)");
  root.style.setProperty("--ss-text-primary", "#0B3D91");
  root.style.setProperty("--ss-text-secondary", "#1E4E8C");
  root.style.setProperty("--ss-text-muted", "#476C9B");
  root.style.setProperty("--ss-accent-cyan", "#3BA7F2");
  root.style.setProperty("--ss-accent-violet", "#0B3D91");
  root.style.setProperty("--ss-btn-primary-bg", "#0B3D91");
  root.style.setProperty("--ss-btn-primary-text", "#FFFFFF");
  root.style.setProperty("--ss-grid-color", "rgba(11, 61, 145, 0.075)");
}

function applySunsetVariables(p: number) {
  const root = document.documentElement;
  root.style.setProperty("--scroll-progress", p.toFixed(4));

  let skyTop: string;
  let skyMid: string;
  let skyBottom: string;
  let bgBase: string;

  if (p <= 0.35) {
    const t = p / 0.35;
    bgBase = lerpRgb(LAVENDER_WHITE, [196, 181, 253], t);
    skyTop = lerpRgb(LAVENDER_WHITE, PERIWINKLE, t * 0.75);
    skyMid = lerpRgb([221, 214, 254], PERIWINKLE, t);
    skyBottom = lerpRgb(PERIWINKLE, VIOLET, t * 0.65);
  } else if (p <= 0.7) {
    const t = (p - 0.35) / 0.35;
    bgBase = lerpRgb([196, 181, 253], [30, 27, 75], t);
    skyTop = lerpRgb(
      lerpRgb(LAVENDER_WHITE, PERIWINKLE, 0.75)
        .match(/\d+/g)!
        .map(Number) as RGB,
      MIDNIGHT_SLATE,
      t
    );
    skyMid = lerpRgb(PERIWINKLE, VIOLET, t);
    skyBottom = lerpRgb(
      lerpRgb(PERIWINKLE, VIOLET, 0.65).match(/\d+/g)!.map(Number) as RGB,
      MIDNIGHT_SLATE,
      t * 0.85
    );
  } else {
    const t = (p - 0.7) / 0.3;
    bgBase = lerpRgb([30, 27, 75], MIDNIGHT_SLATE, t);
    skyTop = lerpRgb(MIDNIGHT_SLATE, MIDNIGHT_SLATE, t);
    skyMid = lerpRgb(VIOLET, MIDNIGHT_SLATE, t);
    skyBottom = lerpRgb([24, 24, 66], MIDNIGHT_SLATE, t);
  }

  const surfaceT = Math.min(1, Math.max(0, (p - 0.22) / 0.25));
  const surface = lerpRgba(
    [255, 255, 255, 0.82],
    [15, 23, 42, 0.84],
    surfaceT
  );
  const surfaceElevated = lerpRgba(
    [255, 255, 255, 0.94],
    [30, 41, 59, 0.9],
    surfaceT
  );
  const navBg = lerpRgba([237, 233, 254, 0.82], [15, 23, 42, 0.85], surfaceT);

  const border =
    p < 0.5
      ? lerpRgba([124, 58, 237, 0.22], [34, 211, 238, 0.38], p / 0.5)
      : lerpRgba([34, 211, 238, 0.38], [124, 58, 237, 0.42], (p - 0.5) / 0.5);

  const textPrimary = lerpRgb(MIDNIGHT_SLATE, LAVENDER_WHITE, surfaceT);
  const textSecondary =
    surfaceT < 0.5
      ? lerpRgb(SLATE_700, WHITE, surfaceT * 2)
      : lerpRgb(WHITE, PERIWINKLE, (surfaceT - 0.5) * 2);
  const textMuted = lerpRgb(SLATE_600, SLATE_400, surfaceT);

  const accentCyan = lerpRgb(DEEP_CYAN, ELECTRIC_CYAN, surfaceT);
  const accentViolet = lerpRgb(VIOLET, PERIWINKLE, surfaceT);
  const btnPrimaryBg = lerpRgb(VIOLET, ELECTRIC_CYAN, surfaceT);
  const btnPrimaryText = lerpRgb(WHITE, MIDNIGHT_SLATE, surfaceT);

  const orbTranslateY = lerp(-8, 48, p);
  const orbScale = lerp(1.0, 0.72, p);
  const orbOpacity = p < 0.75 ? 1 : lerp(1, 0.28, (p - 0.75) / 0.25);
  const horizonGlowOpacity =
    p < 0.35
      ? lerp(0.18, 0.75, p / 0.35)
      : p < 0.75
      ? lerp(0.75, 0.85, (p - 0.35) / 0.4)
      : lerp(0.85, 0.35, (p - 0.75) / 0.25);

  const gridLineOpacity = lerp(0.06, 0.045, p);
  const gridLineColor =
    surfaceT < 0.5
      ? `rgba(124, 58, 237, ${gridLineOpacity.toFixed(3)})`
      : `rgba(167, 139, 250, ${gridLineOpacity.toFixed(3)})`;

  root.style.setProperty("--ss-bg", bgBase);
  root.style.setProperty("--ss-sky-top", skyTop);
  root.style.setProperty("--ss-sky-mid", skyMid);
  root.style.setProperty("--ss-sky-bottom", skyBottom);
  root.style.setProperty("--ss-surface", surface);
  root.style.setProperty("--ss-surface-elevated", surfaceElevated);
  root.style.setProperty("--ss-nav-bg", navBg);
  root.style.setProperty("--ss-border", border);
  root.style.setProperty("--ss-text-primary", textPrimary);
  root.style.setProperty("--ss-text-secondary", textSecondary);
  root.style.setProperty("--ss-text-muted", textMuted);
  root.style.setProperty("--ss-accent-cyan", accentCyan);
  root.style.setProperty("--ss-accent-violet", accentViolet);
  root.style.setProperty("--ss-btn-primary-bg", btnPrimaryBg);
  root.style.setProperty("--ss-btn-primary-text", btnPrimaryText);
  root.style.setProperty("--ss-orb-y", `${orbTranslateY.toFixed(2)}vh`);
  root.style.setProperty("--ss-orb-scale", orbScale.toFixed(3));
  root.style.setProperty("--ss-orb-opacity", orbOpacity.toFixed(3));
  root.style.setProperty(
    "--ss-horizon-opacity",
    horizonGlowOpacity.toFixed(3)
  );
  root.style.setProperty("--ss-grid-color", gridLineColor);
}

export interface SunsetScrollState {
  reducedMotion: boolean;
  lowPower: boolean;
}

export function useSunsetScroll(isLanding = true): SunsetScrollState {
  const [state, setState] = useState<SunsetScrollState>({
    reducedMotion: false,
    lowPower: false,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cores = navigator.hardwareConcurrency ?? 8;
    const isLowPower = cores <= 4;

    const updateCapabilities = () => {
      setState({
        reducedMotion: mediaQuery.matches,
        lowPower: isLowPower || mediaQuery.matches,
      });
    };
    updateCapabilities();

    if (!isLanding) {
      applyOceanBreezeVariables();
      return;
    }

    let rafId: number | null = null;

    const syncScroll = () => {
      rafId = null;
      if (mediaQuery.matches) {
        applySunsetVariables(1);
        return;
      }
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      applySunsetVariables(progress);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    mediaQuery.addEventListener("change", updateCapabilities);
    mediaQuery.addEventListener("change", syncScroll);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mediaQuery.removeEventListener("change", updateCapabilities);
      mediaQuery.removeEventListener("change", syncScroll);
    };
  }, [isLanding]);

  return state;
}
