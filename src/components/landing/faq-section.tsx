"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Add01Icon, ArrowRight01Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { LANDING_EASE_OUT } from "./shared-primitives";
import { FaqCardsIllustration } from "./illustrations";
import { FAQ_ITEMS } from "@/lib/faq-data";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative py-16 sm:py-24 bg-[var(--landing-canvas)]"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Consistent Lowercase Heading + Stacked Q&A Cards */}
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.38, ease: LANDING_EASE_OUT }}
            className="lg:col-span-5"
          >
            <Badge variant="sky" className="rounded-full px-3 py-1 text-[11px] font-medium lowercase">
              faq
            </Badge>
            <h2
              id="faq-heading"
              className="mt-3.5 font-heading text-[30px] leading-[1.1] sm:text-[40px] sm:leading-[1.06] font-bold tracking-[-0.03em] lowercase text-foreground"
            >
              questions.
            </h2>
            <p className="mt-3 max-w-[340px] text-[14.5px] leading-[22px] lowercase text-muted-foreground text-pretty">
              want to explore before adding an api key?{" "}
              <Link
                href="/workspace"
                className="inline-flex items-center gap-1 font-medium text-[var(--accent-blue-fg)] underline underline-offset-4 transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
              >
                <span>see starter template</span>
              </Link>
              .
            </p>

            {/* Crisp Layered Q&A Cards Illustration */}
            <div className="mt-7">
              <Link
                href="/workspace"
                aria-label="open starter template workspace"
                className="inline-block transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:scale-[0.985]"
              >
                <FaqCardsIllustration />
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Clean Rounded Accordion Cards */}
          <div className="lg:col-span-7 space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <motion.div
                  key={item.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: reducedMotion ? 0.14 : 0.3,
                    delay: reducedMotion ? 0 : Math.min(idx * 0.03, 0.18),
                    ease: LANDING_EASE_OUT,
                  }}
                  className="overflow-hidden rounded-[18px] shadow-none"
                  style={{
                    backgroundColor: "var(--landing-surface-soft)",
                  }}
                >
                  <Button
                    type="button"
                    variant="unstyled"
                    onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    className="w-full h-auto flex items-center justify-between gap-4 rounded-[18px] px-5 sm:px-6 py-4 text-left cursor-pointer"
                  >
                    <span className="font-heading text-[14.5px] sm:text-[15.5px] font-semibold lowercase text-foreground whitespace-normal">
                      {item.question}
                    </span>
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: "var(--landing-surface-inner)",
                        color: "hsl(var(--foreground))",
                      }}
                    >
                      <Add01Icon
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200 ease-[var(--ease-out)]",
                          isOpen && "rotate-45"
                        )}
                        aria-hidden="true"
                      />
                    </span>
                  </Button>

                  <motion.div
                    id={`faq-panel-${item.id}`}
                    initial={false}
                    animate={{
                      gridTemplateRows: isOpen ? "1fr" : "0fr",
                      opacity: isOpen ? 1 : 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0.08 : 0.24,
                      ease: LANDING_EASE_OUT,
                    }}
                    aria-hidden={!isOpen}
                    className={cn("grid", !isOpen && "pointer-events-none")}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 sm:px-6 pb-5 pt-0.5 space-y-2.5">
                        <p className="text-[13.5px] sm:text-[14px] leading-[22px] lowercase text-muted-foreground">
                          {item.answer}
                        </p>
                        {item.actionHref && item.actionLabel && (
                          <Button
                            asChild
                            variant="link"
                            size="sm"
                            tabIndex={isOpen ? 0 : -1}
                            className="h-auto p-0 font-heading text-[13px] font-semibold lowercase text-[var(--accent-blue-fg)]"
                          >
                            <Link href={item.actionHref}>
                              <span>{item.actionLabel}</span>
                              <ArrowRight01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
