"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight01Icon,
  Folder01Icon,
  Lock01Icon,
} from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  InlineFolderIllustration,
  InlinePapersIllustration,
  InlineRepeatsIllustration,
} from "./illustrations";

const CARD_BASE_CLASS =
  "group relative overflow-hidden rounded-[22px] p-6 pb-7 flex flex-col justify-between gap-7 cursor-pointer transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-card active:scale-[0.985]";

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

        {/* 4 Interactive Clickable Step Cards with Colored Numbers & Minimal Inset Glow */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Step 1 */}
          <Link
            href="/workspace"
            className={CARD_BASE_CLASS}
            style={{
              backgroundColor: "var(--landing-surface-soft)",
              boxShadow: "inset 0 -3px 0 0 var(--workflow-rim-sky)",
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-heading text-[13.5px] font-bold tabular-nums"
                  style={{
                    backgroundColor: "var(--pastel-sky-bg)",
                    color: "var(--pastel-sky-foreground)",
                  }}
                >
                  01
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-[transform,color] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground"
                >
                  <ArrowRight01Icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 font-heading text-[15.5px] font-semibold lowercase text-foreground">
                open it—zero login
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                free forever. no account, no card, no subscription wall to get started.
              </p>
            </div>

            <div className="relative z-10">
              <span className="btn-blue-3d inline-flex h-9 items-center gap-2 rounded-xl px-4 font-heading text-[12px] font-semibold lowercase">
                <span>open workspace</span>
                <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
              style={{ background: "var(--workflow-glow-sky)" }}
            />
          </Link>

          {/* Step 2 */}
          <Link
            href="/workspace?action=settings"
            prefetch={false}
            className={CARD_BASE_CLASS}
            style={{
              backgroundColor: "var(--landing-surface-soft)",
              boxShadow: "inset 0 -3px 0 0 var(--workflow-rim-peach)",
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-heading text-[13.5px] font-bold tabular-nums"
                  style={{
                    backgroundColor: "var(--pastel-peach-bg)",
                    color: "var(--pastel-peach-foreground)",
                  }}
                >
                  02
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-[transform,color] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground"
                >
                  <ArrowRight01Icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 font-heading text-[15.5px] font-semibold lowercase text-foreground">
                paste your gemini key
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                calls run straight from your browser to google ai studio. zero backend.
              </p>
            </div>

            <div
              className="relative z-10 flex items-center justify-between gap-2 rounded-xl px-3 py-2 shadow-sm"
              style={{ backgroundColor: "var(--landing-surface-inner)" }}
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground truncate">
                <Lock01Icon className="h-3.5 w-3.5 shrink-0 text-[var(--pastel-peach-foreground)]" aria-hidden="true" />
                <span>AIza••••k9f2</span>
              </span>
              <span
                className="shrink-0 rounded-md px-1.5 py-0.5 font-heading text-[10px] font-semibold lowercase"
                style={{
                  backgroundColor: "var(--pastel-peach-bg)",
                  color: "var(--pastel-peach-foreground)",
                }}
              >
                browser only
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
              style={{ background: "var(--workflow-glow-peach)" }}
            />
          </Link>

          {/* Step 3 */}
          <Link
            href="/workspace?action=build"
            prefetch={false}
            className={CARD_BASE_CLASS}
            style={{
              backgroundColor: "var(--landing-surface-soft)",
              boxShadow: "inset 0 -3px 0 0 var(--workflow-rim-lavender)",
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-heading text-[13.5px] font-bold tabular-nums"
                  style={{
                    backgroundColor: "var(--pastel-lavender-bg)",
                    color: "var(--pastel-lavender-foreground)",
                  }}
                >
                  03
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-[transform,color] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground"
                >
                  <ArrowRight01Icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 font-heading text-[15.5px] font-semibold lowercase text-foreground">
                drop papers &amp; set rules
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                upload pdfs, screenshots, or text. toggle diagram crop and formula playbooks.
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[20px]" aria-hidden="true">
                <InlinePapersIllustration />
                <InlineRepeatsIllustration />
                <InlineFolderIllustration />
              </span>
              <span
                className="shrink-0 rounded-md px-2 py-0.5 font-heading text-[10px] font-semibold lowercase"
                style={{
                  backgroundColor: "var(--pastel-lavender-bg)",
                  color: "var(--pastel-lavender-foreground)",
                }}
              >
                crop &bull; math
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
              style={{ background: "var(--workflow-glow-lavender)" }}
            />
          </Link>

          {/* Step 4 */}
          <Link
            href="/workspace?action=settings"
            prefetch={false}
            className={CARD_BASE_CLASS}
            style={{
              backgroundColor: "var(--landing-surface-soft)",
              boxShadow: "inset 0 -3px 0 0 var(--workflow-rim-sage)",
            }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl font-heading text-[13.5px] font-bold tabular-nums"
                  style={{
                    backgroundColor: "var(--pastel-sage-bg)",
                    color: "var(--pastel-sage-foreground)",
                  }}
                >
                  04
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-[transform,color] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-foreground"
                >
                  <ArrowRight01Icon className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 font-heading text-[15.5px] font-semibold lowercase text-foreground">
                save &amp; study offline
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                groups repeated questions, formats clean math steps, and saves backups right to your drive.
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 pt-1 text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 truncate font-mono lowercase text-foreground">
                <Folder01Icon className="h-3.5 w-3.5 shrink-0 text-[var(--pastel-sage-foreground)]" aria-hidden="true" />
                <span className="truncate">exam.pyqs.json</span>
              </span>
              <span
                className="shrink-0 rounded-md px-1.5 py-0.5 font-heading text-[10px] font-semibold lowercase"
                style={{
                  backgroundColor: "var(--pastel-sage-bg)",
                  color: "var(--pastel-sage-foreground)",
                }}
              >
                auto-saved
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
              style={{ background: "var(--workflow-glow-sage)" }}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
