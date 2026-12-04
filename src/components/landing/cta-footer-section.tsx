"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/common/brand-logo";
import { ArrowRight01Icon } from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import { StudyPipelineIllustration } from "./illustrations";

export function CtaFooterSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div className="relative bg-[var(--landing-canvas)]">
      {/* Clean Minimal Lowercase CTA + Visual Illustration */}
      <section aria-labelledby="cta-heading" className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
            className="rounded-[28px] p-4 sm:p-6 lg:p-8"
            style={{ background: "var(--landing-blue-frame-gradient)" }}
          >
            <div
              className="rounded-[22px] p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)] grid grid-cols-1 lg:grid-cols-12 items-center gap-8"
              style={{ backgroundColor: "var(--landing-surface-inner)" }}
            >
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="subtle" className="lowercase bg-secondary text-foreground">$0 forever</Badge>
                    <Badge variant="subtle" className="lowercase bg-secondary text-foreground">your gemini key</Badge>
                    <Badge variant="subtle" className="lowercase bg-secondary text-foreground">open-source</Badge>
                  </div>

                  <h2
                    id="cta-heading"
                    className="mt-4 font-heading text-[28px] leading-[1.1] sm:text-[38px] sm:leading-[1.08] font-bold tracking-[-0.03em] lowercase text-foreground"
                  >
                    study what repeats.
                    <br />
                    skip guessing.
                  </h2>

                  <p className="mt-2.5 max-w-[440px] text-[14.5px] leading-[22px] lowercase text-muted-foreground">
                    explore the sample subject right away, or upload your own exam papers in under a minute.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Button
                    asChild
                    variant="blue"
                    size="lg"
                    className="h-11 rounded-full px-6 font-heading text-[13.5px] font-semibold lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
                  >
                    <Link href="/workspace">
                      <span>open workspace</span>
                      <ArrowRight01Icon className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="unstyled"
                    size="lg"
                    className="h-11 rounded-full bg-secondary/70 px-5 font-heading text-[13.5px] font-medium lowercase text-foreground shadow-sm transition-[background-color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary active:scale-[0.97]"
                  >
                    <Link href="/workspace?action=build" prefetch={false}>
                      <span>add your subject</span>
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <StudyPipelineIllustration />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Minimal Lowercase Footer */}
      <footer className="pb-12 pt-4">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 text-[13px] lowercase text-muted-foreground">
            <div className="inline-flex items-center gap-2 font-heading font-semibold text-foreground">
              <BrandLogo className="h-5 w-5" />
              <span>pyqs.site</span>
              <span className="font-normal text-muted-foreground">
                — free, open-source, runs on your device.
              </span>
            </div>

            <nav aria-label="footer navigation" className="flex flex-wrap items-center gap-5 font-heading font-medium">
              <Link
                href="/workspace"
                className="transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
              >
                workspace
              </Link>
              <Link
                href="/workspace?tab=formulas"
                prefetch={false}
                className="transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
              >
                formulas
              </Link>
              <Link
                href="/workspace?tab=timetable"
                prefetch={false}
                className="transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
              >
                timetable
              </Link>
              <Link
                href="/workspace?action=settings"
                prefetch={false}
                className="transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
              >
                pc backup
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
