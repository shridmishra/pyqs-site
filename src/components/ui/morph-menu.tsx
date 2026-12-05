"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { morphSpringTransition } from "@/lib/motion";

interface MorphMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  morphId: string;
  align?: "left" | "right";
  triggerRadius?: number;
  menuRadius?: number;
  triggerClassName?: string;
  menuClassName?: string;
  triggerTitle?: string;
  triggerAriaLabel?: string;
  trigger: React.ReactNode;
  children: React.ReactNode;
}

const CONTENT_REVEAL_DELAY_MS = 95;
const CONTENT_EXIT_MS = 70;

/**
 * Shared-element morphing dropdown whose trigger button stays visible and
 * uncovered at all times, while the panel morphs straight out from beneath the
 * trigger (`z-0` anchor -> `top-full mt-2` card) with delayed open text reveal
 * and early close text fade so typography is never cut mid-animation.
 */
export function MorphMenu({
  open,
  onOpenChange,
  morphId,
  align = "left",
  triggerRadius = 10,
  menuRadius = 16,
  triggerClassName,
  menuClassName,
  triggerTitle,
  triggerAriaLabel,
  trigger,
  children,
}: MorphMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderedOpen, setRenderedOpen] = useState(open);
  const [contentVisible, setContentVisible] = useState(false);
  const showMenu = open || renderedOpen;
  const hasOpenedRef = useRef(false);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  if (open) {
    hasOpenedRef.current = true;
  }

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
      }, CONTENT_EXIT_MS);
    }

    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, [open, renderedOpen]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onOpenChange(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={containerRef} className="relative flex items-center">
      {/* Under-trigger resting morph anchor (never hides or covers trigger) */}
      {!showMenu && (
        <motion.div
          layoutId={morphId}
          initial={hasOpenedRef.current ? { opacity: 1 } : false}
          animate={{ opacity: 0 }}
          style={{ borderRadius: triggerRadius }}
          transition={{
            layout: morphSpringTransition,
            opacity: { duration: 0.16, delay: 0.08, ease: "easeIn" },
          }}
          className="surface-card pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        />
      )}

      <Button
        type="button"
        variant="unstyled"
        onClick={() => onOpenChange(!open)}
        className={cn("relative z-10", triggerClassName)}
        title={open ? undefined : triggerTitle}
        aria-label={triggerAriaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {trigger}
      </Button>

      {showMenu && (
        <motion.div
          layoutId={morphId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ borderRadius: menuRadius }}
          transition={{
            layout: morphSpringTransition,
            opacity: { duration: 0.12, ease: "easeOut" },
          }}
          role="dialog"
          aria-label={triggerAriaLabel}
          className={cn(
            "surface-card absolute top-full mt-2 z-50 overflow-hidden shadow-2xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.85)]",
            align === "right"
              ? "right-0 origin-top-right"
              : "left-0 origin-top-left",
            menuClassName
          )}
        >
          <motion.div
            initial={false}
            animate={{
              opacity: contentVisible ? 1 : 0,
              y: contentVisible ? 0 : -4,
            }}
            transition={{
              duration: contentVisible ? 0.16 : 0.06,
              ease: contentVisible ? [0.16, 1, 0.3, 1] : "easeIn",
            }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
