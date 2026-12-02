"use client";

import React, { useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { hoverSpringTransition } from "@/lib/motion";

export interface HoverTrackRenderApi {
  hoveredId: string | null;
  hoverProps: (id: string) => {
    onMouseEnter: () => void;
    onFocus: () => void;
  };
  renderHoverPill: (id: string, className: string) => React.ReactNode;
}

interface HoverTrackProps {
  trackId: string;
  className?: string;
  as?: "div" | "nav";
  "aria-label"?: string;
  children: (api: HoverTrackRenderApi) => React.ReactNode;
}

/**
 * Render-prop hover track wrapped in Framer Motion's LayoutGroup so every item
 * reconciles synchronously in a single commit and the muted pill physically
 * slides between hovered siblings instead of flipping/fading in place.
 */
export function HoverTrack({
  trackId,
  className,
  as = "div",
  "aria-label": ariaLabel,
  children,
}: HoverTrackProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const Tag = as;

  const hoverProps = (id: string) => ({
    onMouseEnter: () => setHoveredId(id),
    onFocus: () => setHoveredId(id),
  });

  const renderHoverPill = (id: string, pillClassName: string) => {
    if (hoveredId !== id) return null;
    return (
      <motion.div
        layoutId={trackId}
        className={pillClassName}
        transition={hoverSpringTransition}
      />
    );
  };

  return (
    <LayoutGroup id={trackId}>
      <Tag
        className={className}
        aria-label={ariaLabel}
        onMouseLeave={() => setHoveredId(null)}
      >
        {children({ hoveredId, hoverProps, renderHoverPill })}
      </Tag>
    </LayoutGroup>
  );
}
