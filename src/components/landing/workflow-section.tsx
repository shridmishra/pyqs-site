"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ArrowRight01Icon,
  CpuIcon,
  Lock01Icon,
} from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  InlineFolderIllustration,
  InlinePapersIllustration,
  InlineRepeatsIllustration,
} from "./illustrations";

export function WorkflowSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="relative py-20 sm:py-24 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <motion.h2
          id="workflow-heading"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="max-w-[660px] font-heading text-[30px] leading-[1.12] sm:text-[42px] sm:leading-[1.08] font-bold tracking-[-0.03em] lowercase text-foreground"
        >
          go from messy pdfs to a clean study guide in minutes.
        </motion.h2>

        {/* 4 Equal Soft Neutral Step Cards with Thin Pastel Bottom Accent (Screenshot 3 inspiration) */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Step 1 */}
          <div
            className="relative overflow-hidden rounded-[20px] p-6 pb-8 flex flex-col justify-between gap-7"
            style={{ backgroundColor: "var(--landing-surface-soft)" }}
          >
            <div>
              <span className="block font-heading text-[28px] leading-none font-normal tabular-nums text-foreground">
                1
              </span>
              <h3 className="mt-4 font-heading text-[15px] font-semibold lowercase text-foreground">
                open it—zero login
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                free forever. no account, no card, no subscription wall to get started.
              </p>
            </div>

            <div>
              <Button
                asChild
                variant="blue"
                size="sm"
                className="h-8 rounded-lg px-3.5 font-heading text-[12px] font-semibold lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
              >
                <Link href="/workspace">
                  <span>open workspace</span>
                  <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[4px]"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            />
          </div>

          {/* Step 2 */}
          <div
            className="relative overflow-hidden rounded-[20px] p-6 pb-8 flex flex-col justify-between gap-7"
            style={{ backgroundColor: "var(--landing-surface-soft)" }}
          >
            <div>
              <span className="block font-heading text-[28px] leading-none font-normal tabular-nums text-foreground">
                2
              </span>
              <h3 className="mt-4 font-heading text-[15px] font-semibold lowercase text-foreground">
                paste your gemini key
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                calls run straight from your browser to google ai studio. zero backend.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-heading text-[11.5px] font-medium lowercase text-foreground shadow-sm"
                style={{ backgroundColor: "var(--landing-surface-inner)" }}
              >
                <CpuIcon className="h-3.5 w-3.5 text-foreground/75" />
                <span>gemini 4</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-heading text-[11.5px] font-medium lowercase text-foreground shadow-sm"
                style={{ backgroundColor: "var(--landing-surface-inner)" }}
              >
                <Lock01Icon className="h-3.5 w-3.5 text-foreground/75" />
                <span>local key</span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[4px]"
              style={{ backgroundColor: "var(--pastel-peach-bg)" }}
            />
          </div>

          {/* Step 3 */}
          <div
            className="relative overflow-hidden rounded-[20px] p-6 pb-8 flex flex-col justify-between gap-7"
            style={{ backgroundColor: "var(--landing-surface-soft)" }}
          >
            <div>
              <span className="block font-heading text-[28px] leading-none font-normal tabular-nums text-foreground">
                3
              </span>
              <h3 className="mt-4 font-heading text-[15px] font-semibold lowercase text-foreground">
                drop papers &amp; set rules
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                upload pdfs, screenshots, or text. toggle diagram crop and formula playbooks.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[22px]" aria-hidden="true">
              <InlinePapersIllustration />
              <InlineRepeatsIllustration />
              <InlineFolderIllustration />
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[4px]"
              style={{ backgroundColor: "var(--pastel-lavender-bg)" }}
            />
          </div>

          {/* Step 4 */}
          <div
            className="relative overflow-hidden rounded-[20px] p-6 pb-8 flex flex-col justify-between gap-7"
            style={{ backgroundColor: "var(--landing-surface-soft)" }}
          >
            <div>
              <span className="block font-heading text-[28px] leading-none font-normal tabular-nums text-foreground">
                4
              </span>
              <h3 className="mt-4 font-heading text-[15px] font-semibold lowercase text-foreground">
                save &amp; study offline
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                groups repeated questions, formats clean math steps, and saves backups right to your drive.
              </p>
            </div>

            <div
              className="rounded-xl px-3 py-2 font-mono text-[11.5px] lowercase text-foreground shadow-sm truncate"
              style={{ backgroundColor: "var(--landing-surface-inner)" }}
            >
              ~/study/cs-201.pyqs.json
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[4px]"
              style={{ backgroundColor: "var(--pastel-sage-bg)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
