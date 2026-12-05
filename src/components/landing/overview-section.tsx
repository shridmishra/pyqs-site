"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  Calendar03Icon,
  Folder01Icon,
  FunctionOfXIcon,
  Image01Icon,
  Layers01Icon,
  Sliders01Icon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import {
  LANDING_BLUE_FRAME_INNER_RADIUS_CLASS,
  LANDING_BLUE_FRAME_OUTER_CLASS,
  LANDING_EASE_OUT,
} from "./shared-primitives";
import {
  OverviewCropIllustration,
  OverviewMathIllustration,
  OverviewRepeatIllustration,
  OverviewRulesIllustration,
  OverviewSyncIllustration,
  OverviewTimetableIllustration,
} from "./illustrations";

const FEATURE_JOBS = [
  {
    tag: "repeats",
    title: "repeat finder",
    description: "spots 2x, 3x, and 4x recurring questions across years.",
    icon: Layers01Icon,
    bgVar: "var(--pastel-sky-bg)",
    fgVar: "var(--pastel-sky-foreground)",
    illustration: OverviewRepeatIllustration,
  },
  {
    tag: "vision",
    title: "diagram crop",
    description: "crops figures and graphs straight onto question cards.",
    icon: Image01Icon,
    bgVar: "var(--pastel-peach-bg)",
    fgVar: "var(--pastel-peach-foreground)",
    illustration: OverviewCropIllustration,
  },
  {
    tag: "katex",
    title: "clean math",
    description: "renders crisp equations and unit formula playbooks.",
    icon: FunctionOfXIcon,
    bgVar: "var(--pastel-lavender-bg)",
    fgVar: "var(--pastel-lavender-foreground)",
    illustration: OverviewMathIllustration,
  },
  {
    tag: "setup",
    title: "custom rules",
    description: "set marks and answer depth before ai starts.",
    icon: Sliders01Icon,
    bgVar: "var(--pastel-sage-bg)",
    fgVar: "var(--pastel-sage-foreground)",
    illustration: OverviewRulesIllustration,
  },
  {
    tag: "storage",
    title: "local pc sync",
    description: "saves progress in your browser and local folders.",
    icon: Folder01Icon,
    bgVar: "var(--pastel-sky-bg)",
    fgVar: "var(--pastel-sky-foreground)",
    illustration: OverviewSyncIllustration,
  },
  {
    tag: "dates",
    title: "exam timetable",
    description: "tracks exam countdowns with ⌘k quick jump.",
    icon: Calendar03Icon,
    bgVar: "var(--pastel-peach-bg)",
    fgVar: "var(--pastel-peach-foreground)",
    illustration: OverviewTimetableIllustration,
  },
];

const OVERVIEW_STAGGER = [0, 0.045, 0.085, 0.12, 0.145, 0.165] as const;

export function OverviewSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      aria-labelledby="overview-heading"
      className="relative py-16 sm:py-24 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        {/* Centered Section Header */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="mx-auto max-w-[660px] text-center"
        >
          <Badge variant="sky" className="rounded-full px-3 py-1 text-[11px] font-medium lowercase">
            inside the workspace
          </Badge>
          <h2
            id="overview-heading"
            className="mt-3.5 font-heading text-[30px] leading-[1.12] sm:text-[40px] sm:leading-[1.08] font-bold tracking-[-0.03em] lowercase text-foreground text-balance"
          >
            all your exam prep in one workspace.
          </h2>
          <p className="mx-auto mt-3 max-w-[520px] text-[14.5px] leading-[22px] sm:text-[15px] sm:leading-[24px] lowercase text-muted-foreground text-pretty">
            from your first uploaded paper to night-before revision, everything stays organized offline.
          </p>
        </motion.div>

        {/* Hero-Matched Blue Gradient Frame + 3x2 Illustrated Square Capability Grid */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className={cn("mx-auto mt-10 max-w-[980px]", LANDING_BLUE_FRAME_OUTER_CLASS)}
          style={{ background: "var(--landing-blue-frame-gradient)" }}
        >
          <div
            className={cn(
              "bg-card p-4 sm:p-5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)]",
              LANDING_BLUE_FRAME_INNER_RADIUS_CLASS
            )}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURE_JOBS.map((job, idx) => {
                const Icon = job.icon;
                const Illustration = job.illustration;
                return (
                  <motion.div
                    key={job.title}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: reducedMotion ? 0.14 : 0.34,
                      delay: reducedMotion ? 0 : OVERVIEW_STAGGER[idx] ?? 0.16,
                      ease: LANDING_EASE_OUT,
                    }}
                    className="flex flex-col justify-between gap-4 sm:aspect-square rounded-[18px] p-4 sm:p-5 transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5"
                    style={{
                      backgroundColor: "var(--overview-card-bg)",
                      boxShadow: "0 0 0 1px var(--overview-card-border)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: job.bgVar,
                          color: job.fgVar,
                        }}
                      >
                        <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-heading text-[10.5px] font-semibold lowercase"
                        style={{
                          backgroundColor: job.bgVar,
                          color: job.fgVar,
                        }}
                      >
                        {job.tag}
                      </span>
                    </div>

                    <div className="my-auto py-1">
                      <Illustration />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-heading text-[15.5px] font-semibold tracking-[-0.015em] lowercase text-foreground">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-[19px] lowercase text-muted-foreground text-pretty">
                        {job.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
