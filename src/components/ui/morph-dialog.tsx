"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cancel01Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { morphSpringTransition } from "@/lib/motion";

interface MorphDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  morphId?: string;
  onMorphRelease?: () => void;
  className?: string;
  hideCloseButton?: boolean;
  ariaLabel?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  children: React.ReactNode;
}

const CONTENT_REVEAL_DELAY_MS = 105;
const CONTENT_EXIT_MS = 75;

/**
 * Shared-element morphing modal with two-phase content choreography:
 * 1. Open: card surface morphs from the trigger button first (`16px` radius,
 *    no circle stretching), then inner text fades cleanly in once sized.
 * 2. Close: inner text fades out cleanly first (`75ms`) before the empty card
 *    morphs straight back into its source button.
 */
export function MorphDialog({
  open,
  onOpenChange,
  morphId,
  onMorphRelease,
  className,
  hideCloseButton = false,
  ariaLabel,
  onKeyDown,
  children,
}: MorphDialogProps) {
  const [renderedOpen, setRenderedOpen] = useState(open);
  const [contentVisible, setContentVisible] = useState(false);
  const showDialog = open || renderedOpen;
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      setRenderedOpen(true);
      setContentVisible(false);
      openTimerRef.current = window.setTimeout(() => {
        setContentVisible(true);
      }, CONTENT_REVEAL_DELAY_MS);
    } else if (renderedOpen) {
      setContentVisible(false);
      closeTimerRef.current = window.setTimeout(() => {
        setRenderedOpen(false);
        onMorphRelease?.();
      }, CONTENT_EXIT_MS);
    }

    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, [open, renderedOpen, onMorphRelease]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <>
      <AnimatePresence>
        {showDialog && (
          <motion.div
            key="morph-dialog-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px]"
            onClick={() => onOpenChange(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {showDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pointer-events-none"
          role="presentation"
        >
          <motion.div
            layoutId={morphId}
            initial={
              morphId
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 12 }
            }
            animate={
              morphId
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{
              layout: morphSpringTransition,
              opacity: { duration: 0.14, ease: "easeOut" },
              scale: morphSpringTransition,
              y: morphSpringTransition,
            }}
            style={{ borderRadius: 16 }}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            onKeyDown={onKeyDown}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "surface-card pointer-events-auto relative flex w-full max-w-lg flex-col overflow-hidden p-6 shadow-2xl",
              className
            )}
          >
            <motion.div
              initial={false}
              animate={{
                opacity: contentVisible ? 1 : 0,
                y: contentVisible ? 0 : 4,
              }}
              transition={{
                duration: contentVisible ? 0.18 : 0.07,
                ease: contentVisible ? [0.16, 1, 0.3, 1] : "easeIn",
              }}
              className="flex min-h-0 flex-1 flex-col w-full"
            >
              {children}
            </motion.div>

            {!hideCloseButton && (
              <motion.div
                initial={false}
                animate={{ opacity: contentVisible ? 1 : 0 }}
                transition={{ duration: contentVisible ? 0.16 : 0.06 }}
                className="absolute right-3.5 top-3.5 z-20"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onOpenChange(false)}
                  className="h-8 w-8 rounded-full opacity-75 hover:opacity-100 text-muted-foreground hover:text-foreground"
                  aria-label="Close"
                >
                  <Cancel01Icon className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}

export function MorphAnchor({
  morphId,
  active,
  radius = 12,
}: {
  morphId?: string;
  active?: boolean;
  radius?: number;
}) {
  const hasOpenedRef = useRef(false);
  if (active) {
    hasOpenedRef.current = true;
  }

  if (!morphId || active) return null;

  return (
    <motion.div
      layoutId={morphId}
      initial={hasOpenedRef.current ? { opacity: 1 } : false}
      animate={{ opacity: 0 }}
      style={{ borderRadius: radius }}
      transition={{
        layout: morphSpringTransition,
        opacity: { duration: 0.16, delay: 0.08, ease: "easeIn" },
      }}
      className="surface-card pointer-events-none absolute inset-0 z-0"
      aria-hidden="true"
    />
  );
}

export function MorphDialogTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn(
        "font-heading text-lg font-semibold leading-none tracking-tight",
        className
      )}
      {...props}
    />
  );
}

export function MorphDialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}
