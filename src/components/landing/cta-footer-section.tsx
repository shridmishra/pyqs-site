"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/common/brand-logo";
import { ArrowRight01Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import {
  LANDING_BLUE_FRAME_INNER_RADIUS_CLASS,
  LANDING_BLUE_FRAME_OUTER_CLASS,
  LANDING_EASE_OUT,
} from "./shared-primitives";
import { StudyPipelineIllustration } from "./illustrations";

export function CtaFooterSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div className="relative bg-[var(--landing-canvas)]">
      {/* Clean Minimal Lowercase CTA + Visual Illustration */}
      <section aria-labelledby="cta-heading" className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
            className={LANDING_BLUE_FRAME_OUTER_CLASS}
            style={{ background: "var(--landing-blue-frame-gradient)" }}
          >
            <div
              className={cn(
                "p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)] grid grid-cols-1 lg:grid-cols-12 items-center gap-8",
                LANDING_BLUE_FRAME_INNER_RADIUS_CLASS
              )}
              style={{ backgroundColor: "var(--landing-surface-inner)" }}
            >
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="sky" className="rounded-full px-3 py-0.5 text-[11px] font-medium lowercase">
                      no signup · free · saved locally
                    </Badge>
                  </div>

                  <h2
                    id="cta-heading"
                    className="mt-4 font-heading text-[30px] leading-[1.1] sm:text-[40px] sm:leading-[1.06] font-bold tracking-[-0.03em] lowercase text-foreground"
                  >
                    study what repeats.
                    <br />
                    skip guessing.
                  </h2>

                  <p className="mt-2.5 max-w-[440px] text-[14.5px] leading-[22px] lowercase text-muted-foreground text-pretty">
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
                    <Link href="/workspace?action=build" prefetch={false}>
                      <span>upload pyqs</span>
                      <ArrowRight01Icon className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="ghost"
                    size="lg"
                    className="h-11 rounded-full bg-secondary px-6 font-heading text-[13.5px] font-medium lowercase text-secondary-foreground shadow-none transition-transform duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary/80 active:scale-[0.97]"
                  >
                    <Link href="/workspace">
                      <span>explore demo</span>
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
              <BrandLogo size={20} className="h-5 w-5" />
              <span>pyqs.site</span>
              <span className="font-normal text-muted-foreground">
                · free, open-source, runs on your device.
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
