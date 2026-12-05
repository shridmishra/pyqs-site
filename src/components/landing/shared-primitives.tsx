"use client";

import React, { useState, useRef, useCallback, useLayoutEffect, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export const LANDING_EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const LANDING_EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const LANDING_EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const LANDING_BLUE_FRAME_OUTER_CLASS = "rounded-[26px] p-3.5 sm:p-5";
export const LANDING_BLUE_FRAME_INNER_RADIUS_CLASS = "rounded-[20px]";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Measures active segmented tab bounds and computes an exact CSS `clip-path: inset(...)`
 * so a contrasting label overlay glides smoothly in sync with the sliding pill.
 */
export function useClipPathPill<T extends string>(activeKey: T) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillRect, setPillRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    containerWidth: number;
    containerHeight: number;
  } | null>(null);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const activeEl = itemRefs.current[activeKey];
    if (!container || !activeEl) return;
    setPillRect({
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      containerWidth: container.clientWidth,
      containerHeight: container.clientHeight,
    });
  }, [activeKey]);

  useIsomorphicLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(container);
    return () => ro.disconnect();
  }, [measure]);

  const setItemRef = useCallback(
    (key: T) => (el: HTMLButtonElement | null) => {
      itemRefs.current[key] = el;
    },
    []
  );

  const clipPath = pillRect
    ? `inset(${pillRect.top}px ${Math.max(
        0,
        pillRect.containerWidth - (pillRect.left + pillRect.width)
      )}px ${Math.max(
        0,
        pillRect.containerHeight - (pillRect.top + pillRect.height)
      )}px ${pillRect.left}px round 9999px)`
    : undefined;

  return { containerRef, setItemRef, pillRect, clipPath };
}

/**
 * Subtle architectural guide rails and corner intersection dots,
 * drawing structural inspiration from shrid-trial's framing system.
 */
export function BlueprintGuideRails({
  topOffsetClass = "top-16",
}: {
  topOffsetClass?: string;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 mx-auto hidden max-w-[1280px] lg:block"
      aria-hidden="true"
    >
      <div
        className="absolute inset-y-0 left-6 w-px"
        style={{ backgroundColor: "var(--landing-rail)" }}
      />
      <div
        className="absolute inset-y-0 right-6 w-px"
        style={{ backgroundColor: "var(--landing-rail)" }}
      />
      <span
        className={cn(
          "absolute left-6 -translate-x-1/2 -translate-y-1/2 size-[6px] rounded-full",
          topOffsetClass
        )}
        style={{
          backgroundColor: "var(--landing-canvas)",
          border: "1.5px solid var(--landing-rail-dot)",
        }}
      />
      <span
        className={cn(
          "absolute right-6 translate-x-1/2 -translate-y-1/2 size-[6px] rounded-full",
          topOffsetClass
        )}
        style={{
          backgroundColor: "var(--landing-canvas)",
          border: "1.5px solid var(--landing-rail-dot)",
        }}
      />
    </div>
  );
}

/**
 * Static CSS dot-matrix canvas pattern with vertical fade mask (zero SVG mask repaint).
 */
export function DotMatrixBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        backgroundImage:
          "radial-gradient(circle, var(--landing-dot-base) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 18%, black 80%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 18%, black 80%, transparent 100%)",
      }}
    />
  );
}

/**
 * Interactive GPU-friendly HTML5 Canvas dot-matrix field for the bottom CTA card.
 * Responds smoothly to pointer hover and subtle ambient pings while pausing offscreen.
 */
export function DotMatrixInteractiveCanvas({
  className,
}: {
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ clientX: number; clientY: number; active: boolean }>({
    clientX: -9999,
    clientY: -9999,
    active: false,
  });
  const reducedMotion = useReducedMotion() ?? false;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number | null = null;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dotX = new Float32Array(0);
    let dotY = new Float32Array(0);
    let dotSeed = new Float32Array(0);
    let hoverGlow = new Float32Array(0);
    let dotCount = 0;

    const PING_POOL = 18;
    const pingIdx = new Int32Array(PING_POOL).fill(-1);
    const pingStart = new Float32Array(PING_POOL);
    const pingDur = new Float32Array(PING_POOL);

    const hashCell = (c: number, r: number) => {
      const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453123;
      return n - Math.floor(n);
    };

    const seedPing = (slot: number, now: number, initial: boolean) => {
      if (dotCount === 0) return;
      pingIdx[slot] = Math.floor(Math.random() * dotCount);
      pingDur[slot] = 1100 + Math.random() * 1400;
      pingStart[slot] = initial ? now - Math.random() * pingDur[slot] : now + Math.random() * 600;
    };

    const rebuildDots = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const step = 14;
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);
      const xs: number[] = [];
      const ys: number[] = [];
      const seeds: number[] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = c * step + step * 0.5;
          const py = r * step + step * 0.5;
          // Fade density near center-left where copy sits cleanly
          const seed = hashCell(c, r);
          if (seed < 0.16) continue;
          xs.push(px);
          ys.push(py);
          seeds.push(seed);
        }
      }

      dotCount = xs.length;
      dotX = new Float32Array(xs);
      dotY = new Float32Array(ys);
      dotSeed = new Float32Array(seeds);
      hoverGlow = new Float32Array(dotCount);

      const now = performance.now();
      for (let s = 0; s < PING_POOL; s++) {
        seedPing(s, now, true);
      }
    };

    let lastNow = performance.now();

    const render = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const reduce = reducedRef.current;

      ctx.clearRect(0, 0, width, height);

      const styles = getComputedStyle(container);
      const baseColor =
        styles.getPropertyValue("--landing-dot-base").trim() ||
        "rgba(37, 99, 235, 0.18)";
      const accentColor =
        styles.getPropertyValue("--landing-dot-accent").trim() ||
        "rgba(37, 99, 235, 0.56)";

      let localX = -9999;
      let localY = -9999;
      if (pointerRef.current.active) {
        const rect = container.getBoundingClientRect();
        localX = pointerRef.current.clientX - rect.left;
        localY = pointerRef.current.clientY - rect.top;
      }

      const activePings = new Map<number, number>();
      if (!reduce) {
        for (let s = 0; s < PING_POOL; s++) {
          const idx = pingIdx[s];
          if (idx < 0 || idx >= dotCount) {
            seedPing(s, now, false);
            continue;
          }
          const age = now - pingStart[s];
          if (age < 0) continue;
          if (age >= pingDur[s]) {
            seedPing(s, now, false);
            continue;
          }
          const env = Math.sin((age / pingDur[s]) * Math.PI);
          if (env > 0.08) activePings.set(idx, env);
        }
      }

      const dotR = 1.25;
      const hoverRadius = 96;
      const attackRate = 1 - Math.exp(-14 * dt);
      const decayRate = 1 - Math.exp(-4.5 * dt);

      const accentDotsX: number[] = [];
      const accentDotsY: number[] = [];
      const accentDotsAlpha: number[] = [];

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      for (let i = 0; i < dotCount; i++) {
        const x = dotX[i];
        const y = dotY[i];

        let targetGlow = 0;
        if (pointerRef.current.active && dotSeed[i] > 0.42) {
          const dist = Math.hypot(x - localX, y - localY);
          if (dist < hoverRadius) {
            const norm = 1 - dist / hoverRadius;
            targetGlow = norm * norm;
          }
        }

        if (!reduce) {
          const cur = hoverGlow[i];
          hoverGlow[i] =
            targetGlow > cur
              ? cur + (targetGlow - cur) * attackRate
              : cur + (targetGlow - cur) * decayRate;
        } else {
          hoverGlow[i] = targetGlow;
        }

        const pingEnv = activePings.get(i) ?? 0;
        const glow = Math.max(hoverGlow[i], pingEnv * 0.78);

        if (glow > 0.1) {
          accentDotsX.push(x);
          accentDotsY.push(y);
          accentDotsAlpha.push(Math.min(1, 0.35 + glow * 0.65));
          continue;
        }

        ctx.moveTo(x + dotR, y);
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
      }
      ctx.fill();

      for (let i = 0; i < accentDotsX.length; i++) {
        ctx.globalAlpha = accentDotsAlpha[i];
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(accentDotsX[i], accentDotsY[i], dotR * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduce) {
        rafId = requestAnimationFrame(render);
      }
    };

    rebuildDots();
    render(performance.now());

    const ro = new ResizeObserver(() => {
      rebuildDots();
      if (reducedRef.current) render(performance.now());
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (!isVisible && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (isVisible && rafId === null && !reducedRef.current) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(render);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { clientX: e.clientX, clientY: e.clientY, active: true };
      if (reducedRef.current) render(performance.now());
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-auto absolute inset-0 overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full select-none" />
    </div>
  );
}
