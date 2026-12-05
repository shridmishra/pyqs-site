"use client";

import React, { useState } from "react";

export interface HoverTrackRenderApi {
  hoveredId: string | null;
  hoverProps: (id: string) => {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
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
 * Render-prop hover container that renders a subtle local background highlight
 * strictly on the currently hovered item without sliding or following across siblings.
 */
export function HoverTrack({
  trackId: _trackId,
  className,
  as = "div",
  "aria-label": ariaLabel,
  children,
}: HoverTrackProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const Tag = as;

  const hoverProps = (id: string) => ({
    onMouseEnter: () => setHoveredId(id),
    onMouseLeave: () => setHoveredId((prev) => (prev === id ? null : prev)),
  });

  const renderHoverPill = (id: string, pillClassName: string) => {
    if (hoveredId !== id) return null;
    return <div className={pillClassName} aria-hidden="true" />;
  };

  return (
    <Tag
      className={className}
      aria-label={ariaLabel}
      onMouseLeave={() => setHoveredId(null)}
    >
      {children({ hoveredId, hoverProps, renderHoverPill })}
    </Tag>
  );
}
