"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  CpuIcon,
  File01Icon,
  Folder01Icon,
  FunctionOfXIcon,
  Image01Icon,
  Layers01Icon,
  Lock01Icon,
  Tick02Icon,
} from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";

const MARQUEE_CHIPS = [
  { label: "gemini 4 hydrogen", icon: CpuIcon },
  { label: "gemini 4 neon", icon: CpuIcon },
  { label: "gemini 3.8 flash", icon: CpuIcon },
  { label: "your own api key", icon: Lock01Icon },
  { label: "pdf papers", icon: File01Icon },
  { label: "paper screenshots", icon: Image01Icon },
  { label: "auto-crop diagrams", icon: Image01Icon },
  { label: "katex math", icon: FunctionOfXIcon },
  { label: "formula playbooks", icon: Layers01Icon },
  { label: "pc folder sync", icon: Folder01Icon },
];

export function ByokFreeSection() {
  const [tapePaused, setTapePaused] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      aria-labelledby="byok-heading"
      className="relative overflow-hidden py-16 sm:py-24 bg-[var(--landing-canvas)]"
    >
      {/* Left-aligned Lowercase Heading (Image 4 top) */}
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <motion.h2
          id="byok-heading"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="max-w-[440px] font-heading text-[30px] leading-[1.08] sm:text-[42px] sm:leading-[1.06] font-bold tracking-[-0.03em] lowercase text-foreground"
        >
          use your own free gemini key.
        </motion.h2>
      </div>

      {/* Tilted Full-Bleed Pastel Lavender Ribbon Marquee (Image 4 middle) */}
      <div className="my-10 -mx-4 overflow-hidden py-3">
        <div
          className="-rotate-[1.5deg] py-2.5"
          style={{ backgroundColor: "var(--pastel-lavender-bg)" }}
        >
          <div
            className="landing-marquee-track items-center gap-3"
            data-paused={tapePaused || reducedMotion ? "true" : "false"}
          >
            {[...MARQUEE_CHIPS, ...MARQUEE_CHIPS].map((chip, idx) => {
              const Icon = chip.icon;
              return (
                <div
                  key={`${chip.label}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 shadow-sm font-heading text-[13px] font-semibold lowercase text-foreground"
                  style={{ backgroundColor: "var(--landing-surface-inner)" }}
                >
                  <Icon
                    className="h-3.5 w-3.5 text-[var(--pastel-lavender-foreground)]"
                    aria-hidden="true"
                  />
                  <span>{chip.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-Column Supporting Explanations + Pause Toggle (WCAG 2.2.2) */}
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[13px] leading-[20px] lowercase text-muted-foreground">
          <p>
            paste a free google ai studio key once, and build unlimited subjects straight from your browser.
          </p>
          <p>
            pick gemini 4 hydrogen, neon, or flash per subject and switch anytime without losing notes.
          </p>
          <div className="space-y-1.5">
            <p>
              your key and study files stay on your pc—we never store them on a server.
            </p>
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => setTapePaused((prev) => !prev)}
              className="h-auto p-0 font-heading text-[12px] font-medium lowercase text-foreground underline underline-offset-4"
            >
              {tapePaused ? "play the tape" : "pause the tape"}
            </Button>
          </div>
        </div>

        {/* Giant Lowercase "free" Showcase Band (Image 4 bottom) */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="mt-20 sm:mt-28 text-center"
        >
          <p className="font-heading text-[15px] sm:text-[18px] font-medium lowercase text-foreground">
            for personal study, pyqs.site is
          </p>

          <div
            className="mt-2 select-none font-heading text-[clamp(5rem,18vw,11.5rem)] font-bold leading-[0.9] tracking-[-0.055em] lowercase text-foreground"
          >
            free
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] font-heading font-medium lowercase text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block size-2 rounded-sm"
                style={{ backgroundColor: "var(--pastel-sage-foreground)" }}
                aria-hidden="true"
              />
              <span>$0 forever</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block size-2 rounded-sm"
                style={{ backgroundColor: "var(--pastel-lavender-foreground)" }}
                aria-hidden="true"
              />
              <span>full feature set</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block size-2 rounded-sm"
                style={{ backgroundColor: "var(--pastel-peach-foreground)" }}
                aria-hidden="true"
              />
              <span>zero trial timers</span>
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
