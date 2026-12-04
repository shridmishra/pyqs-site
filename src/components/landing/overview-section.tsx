"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar03Icon,
  CpuIcon,
  File01Icon,
  Folder01Icon,
  FunctionOfXIcon,
  Image01Icon,
  Layers01Icon,
  Lock01Icon,
  Sliders01Icon,
} from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  InlineFolderIllustration,
  InlinePapersIllustration,
  InlineRepeatsIllustration,
} from "./illustrations";

const WORKS_WITH_ITEMS = [
  { label: "gemini 4", icon: CpuIcon },
  { label: "pdf papers", icon: File01Icon },
  { label: "screenshots", icon: Image01Icon },
  { label: "katex math", icon: FunctionOfXIcon },
  { label: "indexeddb", icon: Lock01Icon },
  { label: "pc folder sync", icon: Folder01Icon },
  { label: ".pyqs.json", icon: Layers01Icon },
];

const FEATURE_JOBS = [
  {
    title: "repeat radar",
    description:
      "clusters 2x, 3x, and 4x+ recurring concepts across distinct exam papers automatically.",
    icon: Layers01Icon,
    bgVar: "var(--pastel-sky-bg)",
    fgVar: "var(--pastel-sky-foreground)",
  },
  {
    title: "diagram auto-crop",
    description:
      "extracts bounding-box figures from paper screenshots and attaches them onto question cards.",
    icon: Image01Icon,
    bgVar: "var(--pastel-peach-bg)",
    fgVar: "var(--pastel-peach-foreground)",
  },
  {
    title: "katex + playbooks",
    description:
      "step-by-step derivations, crisp fraction lines, and unit formula cheat sheets.",
    icon: FunctionOfXIcon,
    bgVar: "var(--pastel-lavender-bg)",
    fgVar: "var(--pastel-lavender-foreground)",
  },
  {
    title: "pre-pyq rules",
    description:
      "set marking schemes, concise or detailed depth, and syllabus unit names before ai runs.",
    icon: Sliders01Icon,
    bgVar: "var(--pastel-sage-bg)",
    fgVar: "var(--pastel-sage-foreground)",
  },
  {
    title: "3-layer local sync",
    description:
      "locks into indexeddb, mirrors real .json files to your pc folder, and exports bundles.",
    icon: Folder01Icon,
    bgVar: "var(--pastel-peach-bg)",
    fgVar: "var(--pastel-peach-foreground)",
  },
  {
    title: "timetable + ⌘k jump",
    description:
      "live exam countdowns across calendar and timeline views plus instant keyboard jump.",
    icon: Calendar03Icon,
    bgVar: "var(--pastel-sky-bg)",
    fgVar: "var(--pastel-sky-foreground)",
  },
];

export function OverviewSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      aria-labelledby="overview-heading"
      className="relative py-12 sm:py-20 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        {/* Compact "works with" Strip (Image 3 top bar) */}
        <div className="mx-auto max-w-[880px] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] lowercase text-muted-foreground">
          <span className="font-heading font-medium text-muted-foreground/80">
            works with
          </span>
          {WORKS_WITH_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 font-heading font-medium text-foreground/80"
              >
                <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
            );
          })}
        </div>

        {/* Minimal Editorial Statement with Custom Multi-Layer Inline Illustrations */}
        <motion.h2
          id="overview-heading"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="mx-auto mt-14 max-w-[980px] text-center font-heading text-[24px] leading-[1.35] sm:text-[28px] md:text-[32px] lg:text-[34px] sm:leading-[1.3] font-medium tracking-[-0.025em] lowercase text-foreground"
        >
          <span className="md:whitespace-nowrap">
            drop your papers <InlinePapersIllustration /> and gemini key.
          </span>
          <br className="hidden md:inline" />{" "}
          <span className="md:whitespace-nowrap">
            pyqs.site spots repeats <InlineRepeatsIllustration /> and saves to your pc <InlineFolderIllustration />
          </span>
        </motion.h2>

        {/* Blue Gradient-Framed Centered White Overview Card */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="mx-auto mt-12 max-w-[900px] rounded-[28px] p-5 sm:p-8 lg:p-10"
          style={{ background: "var(--landing-blue-frame-gradient)" }}
        >
          <div
            className="rounded-[22px] p-6 sm:p-9 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)]"
            style={{ backgroundColor: "var(--landing-surface-inner)" }}
          >
            <h3 className="font-heading text-[24px] sm:text-[30px] font-bold tracking-[-0.025em] lowercase text-foreground">
              all your exam prep in one place.
            </h3>
            <p className="mt-1.5 text-[13.5px] sm:text-[14.5px] lowercase text-muted-foreground">
              start with the ready-made sample subject, then upload papers for your own classes.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {FEATURE_JOBS.map((job) => {
                const Icon = job.icon;
                return (
                  <div key={job.title} className="flex items-start gap-3.5">
                    <div
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: job.bgVar, color: job.fgVar }}
                    >
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[14.5px] font-semibold lowercase text-foreground">
                        {job.title}
                      </h4>
                      <p className="mt-0.5 text-[13px] leading-[19px] lowercase text-muted-foreground">
                        {job.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
