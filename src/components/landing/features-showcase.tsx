"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/common/brand-logo";
import { MathRenderer } from "@/components/common/math-renderer";
import {
  File01Icon,
  Folder01Icon,
  GithubIcon,
  Lock01Icon,
  Tick02Icon,
} from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  DiagramCropIllustration,
  RepeatGroupingIllustration,
} from "./illustrations";

export function FeaturesShowcase() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative py-20 sm:py-24 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        {/* Clean Minimal Lowercase Header */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
        >
          <div className="lg:col-span-6">
            <h2
              id="features-heading"
              className="font-heading text-[32px] leading-[1.08] sm:text-[44px] sm:leading-[1.05] font-bold tracking-[-0.03em] lowercase text-foreground"
            >
              everything you need
              <br />
              to prepare faster.
            </h2>
          </div>
          <div className="lg:col-span-6 lg:pb-1">
            <p className="max-w-[420px] text-[14.5px] leading-[22px] lowercase text-muted-foreground">
              spot questions that repeat every year, read clean math steps, and keep every file on your pc.
            </p>
          </div>
        </motion.div>

        {/* 2-Up + 3-Up Pastel Visual Features Bento */}
        <div className="mt-10 space-y-5">
          {/* Top Row: 2 Wide Pastel Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Lavender Card: Find repeated questions fast */}
            <div
              className="lg:col-span-5 rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6"
              style={{ backgroundColor: "var(--pastel-lavender-bg)" }}
            >
              <RepeatGroupingIllustration />

              <div>
                <h3 className="font-heading text-[22px] leading-[28px] font-semibold tracking-[-0.02em] lowercase text-foreground">
                  find repeated
                  <br />
                  questions fast.
                </h3>
                <p className="mt-2 text-[13.5px] leading-[20px] lowercase text-muted-foreground">
                  drop pdfs or screenshots. questions asked across multiple years automatically group together.
                </p>
              </div>
            </div>

            {/* Sky Card: Tune solutions & math live */}
            <div
              className="lg:col-span-7 rounded-[24px] p-6 sm:p-7 flex flex-col justify-center"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5 space-y-3">
                  <div>
                    <h3 className="font-heading text-[22px] leading-[28px] font-semibold tracking-[-0.02em] lowercase text-foreground">
                      choose short or
                      <br />
                      detailed answers.
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[20px] lowercase text-muted-foreground">
                      pick quick 2-mark summaries or full 7-mark derivations with diagrams cropped onto cards.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-lg bg-card/70 px-2.5 py-1 font-heading text-[11px] font-medium lowercase text-muted-foreground">
                      2m concise
                    </span>
                    <span className="rounded-lg bg-card px-2.5 py-1 font-heading text-[11px] font-semibold lowercase text-foreground shadow-sm">
                      7m step-by-step
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2.5">
                  <div className="w-full sm:w-fit sm:ml-auto rounded-xl bg-card px-3.5 py-2 text-[12px] font-heading font-medium lowercase text-foreground shadow-sm">
                    enable diagram crop + formula playbooks
                  </div>

                  <div
                    className="rounded-2xl p-3.5 shadow-sm space-y-2.5"
                    style={{ backgroundColor: "var(--landing-surface-inner)" }}
                  >
                    <DiagramCropIllustration />
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="font-heading text-[12px] font-semibold lowercase text-foreground">
                        merge sort recurrence
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold lowercase"
                        style={{
                          backgroundColor: "var(--ans-pill-bg)",
                          color: "var(--ans-pill-fg)",
                        }}
                      >
                        <Tick02Icon className="h-3 w-3" />
                        verified
                      </span>
                    </div>
                    <div className="overflow-x-auto text-[12.5px] text-foreground">
                      <MathRenderer content="T(n) = 2T(n/2) + \Theta(n) \implies \Theta(n \log n)" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Balanced Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Peach: 100% local pc storage */}
            <div
              className="rounded-[24px] p-6 flex flex-col justify-between gap-5"
              style={{ backgroundColor: "var(--pastel-peach-bg)" }}
            >
              <div>
                <h3 className="font-heading text-[20px] leading-[26px] font-semibold tracking-[-0.02em] lowercase text-foreground">
                  saved on your
                  <br />
                  own device.
                </h3>
                <p className="mt-2 text-[13px] leading-[19px] lowercase text-muted-foreground">
                  every subject, note, and api key lives on your pc—never on our servers.
                </p>
              </div>

              <div
                className="rounded-2xl p-3.5 shadow-sm space-y-2"
                style={{ backgroundColor: "var(--landing-surface-inner)" }}
              >
                {[
                  { label: "browser storage", status: "saved", icon: Lock01Icon },
                  { label: "pc folder backup", status: "auto-sync", icon: Folder01Icon },
                  { label: "study file (.json)", status: "shareable", icon: File01Icon },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="flex items-center justify-between text-[11.5px] font-heading lowercase"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-foreground">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--pastel-peach-foreground)]" />
                        <span>{row.label}</span>
                      </span>
                      <span className="text-[10.5px] font-semibold text-muted-foreground">
                        {row.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sage: Focus on what repeats */}
            <div
              className="rounded-[24px] p-6 flex flex-col justify-between gap-5"
              style={{ backgroundColor: "var(--pastel-sage-bg)" }}
            >
              <div>
                <h3 className="font-heading text-[20px] leading-[26px] font-semibold tracking-[-0.02em] lowercase text-foreground">
                  focus on what
                  <br />
                  actually repeats.
                </h3>
                <p className="mt-2 text-[13px] leading-[19px] lowercase text-muted-foreground">
                  questions asked every year rise to the top—one-off questions stay at the bottom.
                </p>
              </div>

              <div
                className="rounded-2xl p-3.5 shadow-sm space-y-2"
                style={{ backgroundColor: "var(--landing-surface-inner)" }}
              >
                {[
                  { tier: "4x", title: "bearing capacity", pos: "top", highlight: true },
                  { tier: "3x", title: "rankine earth pressure", pos: "high", highlight: false },
                  { tier: "1x", title: "single-year topic", pos: "bottom", dimmed: true },
                ].map((row) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-heading lowercase"
                    style={{
                      backgroundColor: row.highlight
                        ? "var(--pastel-sage-bg)"
                        : "var(--landing-surface-soft)",
                      opacity: row.dimmed ? 0.55 : 1,
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums shrink-0"
                        style={{
                          backgroundColor: row.highlight
                            ? "var(--pastel-sage-foreground)"
                            : "var(--landing-surface-inner)",
                          color: row.highlight
                            ? "var(--landing-surface-inner)"
                            : "hsl(var(--foreground))",
                        }}
                      >
                        {row.tier}
                      </span>
                      <span className="truncate font-medium text-foreground">{row.title}</span>
                    </div>
                    <span
                      className="text-[10px] font-semibold shrink-0"
                      style={{
                        color: row.highlight
                          ? "var(--pastel-sage-foreground)"
                          : "hsl(var(--muted-foreground))",
                      }}
                    >
                      {row.pos}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean White/Slate Card: Open-source & $0 forever */}
            <div
              className="rounded-[24px] border border-border/70 p-6 flex flex-col justify-between gap-5"
              style={{ backgroundColor: "var(--landing-surface-soft)" }}
            >
              <div>
                <h3 className="font-heading text-[20px] leading-[26px] font-semibold tracking-[-0.02em] lowercase text-foreground">
                  $0 forever.
                  <br />
                  open-source code.
                </h3>
                <p className="mt-2 text-[13px] leading-[19px] lowercase text-muted-foreground">
                  zero subscriptions or logins. inspect, fork, or self-host anytime.
                </p>
              </div>

              <div
                className="rounded-2xl border border-border/50 p-3.5 space-y-2.5"
                style={{ backgroundColor: "var(--landing-surface-inner)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandLogo className="h-5 w-5" />
                    <span className="font-heading text-[12px] font-semibold lowercase text-foreground">
                      pyqs-studio
                    </span>
                  </div>
                  <Badge variant="sky" className="text-[9.5px] lowercase">mit license</Badge>
                </div>

                <div className="space-y-1 font-mono text-[10.5px] lowercase text-muted-foreground">
                  <div className="flex items-center justify-between rounded-md bg-secondary/50 px-2 py-1">
                    <span className="inline-flex items-center gap-1.5 text-foreground">
                      <GithubIcon className="h-3 w-3 shrink-0" />
                      <span>src/lib/storage.ts</span>
                    </span>
                    <span>open</span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-secondary/50 px-2 py-1">
                    <span className="inline-flex items-center gap-1.5 text-foreground">
                      <Tick02Icon className="h-3 w-3 shrink-0 text-[var(--pastel-sage-foreground)]" />
                      <span>$0 cost &bull; no paywall</span>
                    </span>
                    <span>free</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
