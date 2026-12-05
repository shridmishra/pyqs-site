"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Brand logo mark for pyqs.site using theme accent CSS tokens.
 */
export function BrandLogo({ size = 24, className }: BrandLogoProps) {
  const uid = React.useId().replace(/:/g, "");
  const gradId = `brand-grad-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 96"
      width={size}
      height={size}
      fill="none"
      className={cn("shrink-0 select-none", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="6" x2="0" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--btn-blue-start)" />
          <stop offset="100%" stopColor="var(--btn-blue-end)" />
        </linearGradient>
      </defs>

      <path
        d="M 12 20 A 14 14 0 0 1 26 6 H 55 A 29 29 0 0 1 55 64 H 27.5 A 10.5 10.5 0 0 0 27.5 85 H 57 A 2.5 2.5 0 0 1 57 90 H 27.5 A 15.5 15.5 0 0 1 12 74.5 V 20 Z"
        fill={`url(#${gradId})`}
      />
      <rect x="24" y="72" width="35.5" height="5" rx="2.5" fill={`url(#${gradId})`} />
    </svg>
  );
}
