"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ArrowRight01Icon } from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  StorageBrowserIllustration,
  StorageBundleIllustration,
  StorageFolderIllustration,
} from "./illustrations";

const STORAGE_STAGGER = [0, 0.055, 0.1] as const;

export function StorageSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="storage"
      aria-labelledby="storage-heading"
      className="relative py-16 sm:py-24 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="mx-auto max-w-[560px] text-center"
        >
          <Badge variant="sage" className="rounded-full px-3 py-1 text-[11px] font-medium lowercase">
            privacy &amp; sync
          </Badge>
          <h2
            id="storage-heading"
            className="mt-3.5 font-heading text-[30px] leading-[1.1] sm:text-[40px] sm:leading-[1.06] font-bold tracking-[-0.03em] lowercase text-foreground"
          >
            where your study data lives.
          </h2>
          <p className="mt-3 text-[14.5px] leading-[22px] sm:text-[15px] sm:leading-[24px] lowercase text-muted-foreground text-pretty">
            keep notes in browser memory, local pc folders, or one portable file.
          </p>
        </motion.div>

        {/* 3-Column Proportional Pastel Frame Cards with Crafted SVG Illustrations */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Column 1: Browser Storage */}
          <motion.article
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.36,
              delay: reducedMotion ? 0 : STORAGE_STAGGER[0],
              ease: LANDING_EASE_OUT,
            }}
            className="group flex flex-col"
          >
            <div
              className="aspect-[5/4] flex items-center justify-center rounded-[24px] p-5 sm:p-6 overflow-hidden"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <div className="w-full transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.02]">
                <StorageBrowserIllustration />
              </div>
            </div>

            <h3 className="mt-5 font-heading text-[17px] font-semibold lowercase text-foreground">
              in your browser
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[20px] lowercase text-muted-foreground text-pretty">
              notes and progress saved offline.
            </p>
            <Link
              href="/workspace"
              className="group mt-3 inline-flex items-center gap-1.5 font-heading text-[13px] font-semibold lowercase text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
            >
              <span>open workspace</span>
              <ArrowRight01Icon className="h-3.5 w-3.5 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </motion.article>

          {/* Column 2: PC Folder Auto-Sync */}
          <motion.article
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.36,
              delay: reducedMotion ? 0 : STORAGE_STAGGER[1],
              ease: LANDING_EASE_OUT,
            }}
            className="group flex flex-col"
          >
            <div
              className="aspect-[5/4] flex items-center justify-center rounded-[24px] p-5 sm:p-6 overflow-hidden"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <div className="w-full transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.02]">
                <StorageFolderIllustration />
              </div>
            </div>

            <h3 className="mt-5 font-heading text-[17px] font-semibold lowercase text-foreground">
              on your own pc
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[20px] lowercase text-muted-foreground text-pretty">
              auto-save every subject in a folder.
            </p>
            <Link
              href="/workspace?action=settings"
              prefetch={false}
              className="group mt-3 inline-flex items-center gap-1.5 font-heading text-[13px] font-semibold lowercase text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
            >
              <span>connect folder backup</span>
              <ArrowRight01Icon className="h-3.5 w-3.5 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </motion.article>

          {/* Column 3: Portable Bundle Share */}
          <motion.article
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.36,
              delay: reducedMotion ? 0 : STORAGE_STAGGER[2],
              ease: LANDING_EASE_OUT,
            }}
            className="group flex flex-col"
          >
            <div
              className="aspect-[5/4] flex items-center justify-center rounded-[24px] p-5 sm:p-6 overflow-hidden"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <div className="w-full transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.02]">
                <StorageBundleIllustration />
              </div>
            </div>

            <h3 className="mt-5 font-heading text-[17px] font-semibold lowercase text-foreground">
              shared offline
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[20px] lowercase text-muted-foreground text-pretty">
              share one file, classmates need no ai key.
            </p>
            <Link
              href="/workspace?action=settings"
              prefetch={false}
              className="group mt-3 inline-flex items-center gap-1.5 font-heading text-[13px] font-semibold lowercase text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
            >
              <span>export or import</span>
              <ArrowRight01Icon className="h-3.5 w-3.5 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
