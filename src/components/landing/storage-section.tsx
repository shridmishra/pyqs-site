"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight01Icon } from "@/components/ui/icons";
import { LANDING_EASE_OUT } from "./shared-primitives";
import {
  StorageBrowserIllustration,
  StorageBundleIllustration,
  StorageFolderIllustration,
} from "./illustrations";

export function StorageSection() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="storage"
      aria-labelledby="storage-heading"
      className="relative py-20 sm:py-24 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <motion.h2
          id="storage-heading"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.45, ease: LANDING_EASE_OUT }}
          className="font-heading text-[30px] leading-[1.12] sm:text-[42px] sm:leading-[1.08] font-bold tracking-[-0.03em] lowercase text-foreground"
        >
          where your study data lives.
        </motion.h2>

        {/* 3-Column Pastel Frame Cards with Crafted SVG Illustrations */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: Browser Storage */}
          <article className="flex flex-col">
            <div
              className="rounded-[24px] p-5 pt-6 overflow-hidden"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <StorageBrowserIllustration />
            </div>

            <h3 className="mt-5 font-heading text-[17px] font-semibold lowercase text-foreground">
              in your browser
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[20px] lowercase text-muted-foreground">
              subjects, progress, and personal notes stay saved offline in your browser—no login needed.
            </p>
            <Link
              href="/workspace"
              className="mt-3 inline-flex items-center gap-1.5 font-heading text-[13px] font-semibold lowercase text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-70"
            >
              <span>open workspace</span>
              <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </article>

          {/* Column 2: PC Folder Auto-Sync */}
          <article className="flex flex-col">
            <div
              className="rounded-[24px] p-5 pt-6 overflow-hidden"
              style={{ backgroundColor: "var(--pastel-peach-bg)" }}
            >
              <StorageFolderIllustration />
            </div>

            <h3 className="mt-5 font-heading text-[17px] font-semibold lowercase text-foreground">
              on your own pc
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[20px] lowercase text-muted-foreground">
              connect any folder on your computer so every subject and note auto-saves as real files.
            </p>
            <Link
              href="/workspace?action=settings"
              prefetch={false}
              className="mt-3 inline-flex items-center gap-1.5 font-heading text-[13px] font-semibold lowercase text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-70"
            >
              <span>connect folder backup</span>
              <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </article>

          {/* Column 3: Portable Bundle Share */}
          <article className="flex flex-col">
            <div
              className="rounded-[24px] p-5 pt-6 overflow-hidden"
              style={{ backgroundColor: "var(--pastel-lavender-bg)" }}
            >
              <StorageBundleIllustration />
            </div>

            <h3 className="mt-5 font-heading text-[17px] font-semibold lowercase text-foreground">
              shared offline
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[20px] lowercase text-muted-foreground">
              export a single study file so classmates can open your question bank without needing an ai key.
            </p>
            <Link
              href="/workspace?action=settings"
              prefetch={false}
              className="mt-3 inline-flex items-center gap-1.5 font-heading text-[13px] font-semibold lowercase text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-70"
            >
              <span>export or import</span>
              <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
