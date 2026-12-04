"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Add01Icon, ArrowRight01Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { LANDING_EASE_OUT } from "./shared-primitives";
import { FaqCardsIllustration } from "./illustrations";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  actionLabel?: string;
  actionHref?: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-free",
    question: "is pyqs.site really free?",
    answer:
      "yes—$0 forever with zero logins or subscriptions. you bring your own free-tier or paid gemini api key, and the entire workspace runs locally in your browser.",
  },
  {
    id: "faq-key",
    question: "where does my gemini key go?",
    answer:
      "exclusively in your browser's localStorage. requests run straight from your browser to google gemini via @google/genai—no backend server ever sees your key or files.",
    actionLabel: "open key settings",
    actionHref: "/workspace?action=settings",
  },
  {
    id: "faq-formats",
    question: "which paper formats can i upload?",
    answer:
      "upload multi-page pdfs, png/jpg screenshots, or paste raw text year-by-year. configure marking schemes, diagram auto-crop, and formula playbooks before generating.",
    actionLabel: "open builder",
    actionHref: "/workspace?action=build",
  },
  {
    id: "faq-repeats",
    question: "how does repeat radar avoid fake matches?",
    answer:
      "questions cluster by conceptual topic identity across distinct exam years (2x, 3x, 4x+). single-paper questions never masquerade as repeats.",
  },
  {
    id: "faq-data",
    question: "where does my study data go?",
    answer:
      "subjects and notes lock into indexeddb on your browser, and you can connect any local folder on your pc to auto-sync real .json files. export 1-click .pyqs.json bundles anytime.",
  },
  {
    id: "faq-diff",
    question: "how is this different from chatgpt?",
    answer:
      "instead of buried chat threads and broken plain-text math, pyqs.site gives you 2x–4x repeat clustering, cropped diagrams, verified katex equations, timetable countdowns, and disk sync.",
  },
  {
    id: "faq-append",
    question: "can i add next year's paper later?",
    answer:
      "yes—click + add paper in the workspace to merge a newly released paper into existing clusters without losing checked progress or personal notes.",
  },
  {
    id: "faq-oss",
    question: "can i run or fork it myself?",
    answer:
      "yes—pyqs.site is open-source static next.js with zero database or environment secrets required. fork it and deploy anywhere in seconds.",
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative py-20 sm:py-28 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Giant Lowercase "questions." + Clean 4-Pastel Mark (Screenshot 2 inspiration) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <h2
              id="faq-heading"
              className="font-heading text-[40px] leading-none sm:text-[52px] font-bold tracking-[-0.035em] lowercase text-foreground"
            >
              questions.
            </h2>
            <p className="mt-4 text-[14.5px] leading-[22px] lowercase text-muted-foreground">
              want to see it before adding a key?{" "}
              <Link
                href="/workspace"
                className="underline underline-offset-4 font-medium text-foreground transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-70"
              >
                open the starter template
              </Link>
              .
            </p>

            {/* Crisp Stacked Q&A Cards Illustration */}
            <div className="mt-8">
              <FaqCardsIllustration />
            </div>
          </div>

          {/* Right Column: Soft Pill Accordion Rows with "+" Circular Icon (Screenshot 2) */}
          <div className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "transition-[border-radius,background-color] duration-200 ease-[var(--ease-out)]",
                    isOpen ? "rounded-[24px]" : "rounded-full"
                  )}
                  style={{ backgroundColor: "var(--landing-surface-soft)" }}
                >
                  <Button
                    type="button"
                    variant="unstyled"
                    onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    className="w-full h-auto flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left cursor-pointer transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.99]"
                  >
                    <span className="font-heading text-[14.5px] sm:text-[15.5px] font-semibold lowercase text-foreground whitespace-normal">
                      {item.question}
                    </span>
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-sm"
                      style={{ backgroundColor: "var(--landing-surface-inner)" }}
                    >
                      <Add01Icon
                        className={cn(
                          "h-3.5 w-3.5 text-foreground transition-transform duration-200 ease-[var(--ease-out)]",
                          isOpen && "rotate-45"
                        )}
                        aria-hidden="true"
                      />
                    </span>
                  </Button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${item.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{
                          duration: reducedMotion ? 0.12 : 0.18,
                          ease: LANDING_EASE_OUT,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-0.5 space-y-2.5">
                          <p className="text-[13.5px] sm:text-[14px] leading-[22px] lowercase text-muted-foreground">
                            {item.answer}
                          </p>
                          {item.actionHref && item.actionLabel && (
                            <Button
                              asChild
                              variant="link"
                              size="sm"
                              className="h-auto p-0 font-heading text-[13px] font-semibold lowercase text-foreground"
                            >
                              <Link href={item.actionHref}>
                                <span>{item.actionLabel}</span>
                                <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
