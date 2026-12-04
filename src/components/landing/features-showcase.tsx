"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/common/brand-logo";
import { MathRenderer } from "@/components/common/math-renderer";
import {
  File01Icon,
  Folder01Icon,
  GithubIcon,
  Lock01Icon,
  Tick02Icon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  DiagramCropIllustration,
  RepeatGroupingIllustration,
} from "./illustrations";

type AnswerDepth = "concise" | "detailed";

export function FeaturesShowcase() {
  const reducedMotion = useReducedMotion() ?? false;
  const [answerDepth, setAnswerDepth] = useState<AnswerDepth>("detailed");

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
            <p className="max-w-[360px] text-[14.5px] leading-[22px] lowercase text-muted-foreground">
              spot repeated exam questions, read clean math, and keep files offline.
            </p>
          </div>
        </motion.div>

        {/* 2-Up + 3-Up Pastel Visual Features Bento (Single-Layer Surfaces) */}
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
                  drop exam pdfs or screenshots—recurring questions group automatically.
                </p>
              </div>
            </div>

            {/* Sky Card: Tune solutions & math live (1 single clean preview sheet, zero nested boxes) */}
            <div
              className="lg:col-span-7 rounded-[24px] p-6 sm:p-7 flex flex-col justify-center"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 space-y-4">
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

                  <div
                    role="group"
                    aria-label="answer detail level"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <Button
                      type="button"
                      variant="unstyled"
                      size="sm"
                      aria-pressed={answerDepth === "concise"}
                      onClick={() => setAnswerDepth("concise")}
                      className={cn(
                        "h-7 rounded-lg px-2.5 font-heading text-[11px] lowercase cursor-pointer transition-colors duration-150",
                        answerDepth === "concise"
                          ? "bg-card font-semibold text-foreground shadow-sm"
                          : "bg-card/60 font-medium text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-card/85 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                      )}
                    >
                      2m concise
                    </Button>
                    <Button
                      type="button"
                      variant="unstyled"
                      size="sm"
                      aria-pressed={answerDepth === "detailed"}
                      onClick={() => setAnswerDepth("detailed")}
                      className={cn(
                        "h-7 rounded-lg px-2.5 font-heading text-[11px] lowercase cursor-pointer transition-colors duration-150",
                        answerDepth === "detailed"
                          ? "bg-card font-semibold text-foreground shadow-sm"
                          : "bg-card/60 font-medium text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-card/85 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                      )}
                    >
                      7m step-by-step
                    </Button>
                  </div>
                </div>

                <div className="sm:col-span-7">
                  <div
                    className="rounded-2xl p-4 sm:p-5 shadow-sm space-y-3"
                    style={{ backgroundColor: "var(--landing-surface-inner)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-[12.5px] font-semibold lowercase text-foreground">
                        merge sort recurrence
                      </span>
                      {answerDepth === "detailed" ? (
                        <Badge
                          variant="sage"
                          className="rounded-full gap-1 px-2 py-0.5 text-[10.5px] lowercase"
                        >
                          <Tick02Icon className="h-3 w-3" aria-hidden="true" />
                          <span>verified</span>
                        </Badge>
                      ) : (
                        <Badge
                          variant="sky"
                          className="rounded-full px-2 py-0.5 text-[10.5px] lowercase"
                        >
                          2m summary
                        </Badge>
                      )}
                    </div>

                    {answerDepth === "detailed" ? (
                      <>
                        <DiagramCropIllustration />

                        <div className="pt-2 space-y-1.5">
                          <div className="overflow-x-auto text-[12.5px] text-foreground">
                            <MathRenderer content="T(n) = 2T(n/2) + \Theta(n) \implies \Theta(n \log n)" />
                          </div>
                          <p className="font-heading text-[11px] lowercase text-muted-foreground">
                            diagram cropped &bull; formula playbook ready
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <ul className="space-y-1.5 text-[12px] leading-[18px] lowercase text-muted-foreground">
                          <li className="flex items-start gap-2">
                            <span className="font-semibold text-foreground">1.</span>
                            <span>split input into two equal subarrays per call</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-semibold text-foreground">2.</span>
                            <span>master theorem case 2 balances merge cost</span>
                          </li>
                        </ul>
                        <div className="pt-2 overflow-x-auto text-[12.5px] text-foreground">
                          <MathRenderer content="T(n) = \Theta(n \log n)" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Balanced Feature Cards (Flat Editorial Rows, Zero Nested Card Stacks) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Peach: 100% local pc storage */}
            <div
              className="rounded-[24px] p-6 flex flex-col justify-between gap-6"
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

              <div className="space-y-1.5">
                {[
                  { label: "browser storage", status: "saved", icon: Lock01Icon },
                  { label: "pc folder backup", status: "auto-sync", icon: Folder01Icon },
                  { label: "study file (.json)", status: "shareable", icon: File01Icon },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-[12px] font-heading lowercase"
                      style={{ backgroundColor: "var(--landing-surface-inner)" }}
                    >
                      <span className="inline-flex items-center gap-2.5 font-medium text-foreground">
                        <Icon
                          className="h-3.5 w-3.5 shrink-0 text-[var(--pastel-peach-foreground)]"
                          aria-hidden="true"
                        />
                        <span>{row.label}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {row.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sage: Focus on what repeats */}
            <div
              className="rounded-[24px] p-6 flex flex-col justify-between gap-6"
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

              <div className="space-y-1">
                {/* Top guaranteed repeat lifted as a single clean row */}
                <div
                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] font-heading lowercase shadow-sm"
                  style={{ backgroundColor: "var(--landing-surface-inner)" }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="font-bold tabular-nums shrink-0 text-[11px]"
                      style={{ color: "var(--pastel-sage-foreground)" }}
                    >
                      4x
                    </span>
                    <span className="truncate font-semibold text-foreground">
                      master theorem
                    </span>
                  </div>
                  <span
                    className="text-[10.5px] font-semibold shrink-0"
                    style={{ color: "var(--pastel-sage-foreground)" }}
                  >
                    top
                  </span>
                </div>

                {/* Lower tiers sit directly on the sage canvas */}
                <div className="flex items-center justify-between gap-2 px-3 py-2 text-[12px] font-heading lowercase">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-semibold tabular-nums shrink-0 text-[11px] text-foreground/80">
                      3x
                    </span>
                    <span className="truncate font-medium text-foreground/90">
                      banker&apos;s algorithm
                    </span>
                  </div>
                  <span className="text-[10.5px] font-medium shrink-0 text-muted-foreground">
                    high
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-[12px] font-heading lowercase opacity-60">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-medium tabular-nums shrink-0 text-[11px] text-muted-foreground">
                      1x
                    </span>
                    <span className="truncate text-muted-foreground">
                      single-year topic
                    </span>
                  </div>
                  <span className="text-[10.5px] shrink-0 text-muted-foreground">
                    bottom
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Neutral Card: Open-source & $0 forever */}
            <div
              className="rounded-[24px] p-6 flex flex-col justify-between gap-6"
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

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 pb-1">
                  <div className="flex items-center gap-2">
                    <BrandLogo className="h-4 w-4" />
                    <span className="font-heading text-[12.5px] font-semibold lowercase text-foreground">
                      pyqs-studio
                    </span>
                  </div>
                  <Badge variant="sky" className="text-[10px] lowercase">
                    mit license
                  </Badge>
                </div>

                <div
                  className="flex items-center justify-between rounded-xl px-3 py-2 font-mono text-[11px] lowercase text-muted-foreground"
                  style={{ backgroundColor: "var(--landing-surface-inner)" }}
                >
                  <span className="inline-flex items-center gap-2 text-foreground">
                    <GithubIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>src/lib/storage.ts</span>
                  </span>
                  <span>open</span>
                </div>

                <div
                  className="flex items-center justify-between rounded-xl px-3 py-2 font-mono text-[11px] lowercase text-muted-foreground"
                  style={{ backgroundColor: "var(--landing-surface-inner)" }}
                >
                  <span className="inline-flex items-center gap-2 text-foreground">
                    <Tick02Icon
                      className="h-3.5 w-3.5 shrink-0 text-[var(--pastel-sage-foreground)]"
                      aria-hidden="true"
                    />
                    <span>$0 cost &bull; no paywall</span>
                  </span>
                  <span>free</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
