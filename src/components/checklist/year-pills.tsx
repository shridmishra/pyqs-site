"use client";

import React from "react";
import { badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface YearPillsProps {
  years: string[];
  counts: Record<string, { done: number; total: number }>;
  hiddenYears: string[];
  onToggleYear: (year: string) => void;
}

export const YearPills = React.memo(function YearPills({
  years,
  counts,
  hiddenYears,
  onToggleYear,
}: YearPillsProps) {
  const hiddenSet = React.useMemo(() => new Set(hiddenYears), [hiddenYears]);

  const getBadgeVariant = (year: string) => {
    switch (year) {
      case "2026":
      case "2025":
        return "year2025";
      case "2024":
        return "year2024";
      case "2023":
        return "year2023";
      case "2022":
        return "year2022";
      case "2019":
        return "year2019";
      default:
        return "secondary";
    }
  };

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap shrink-0 relative">
      {years.map((year) => {
        const stats = counts[year] || { done: 0, total: 0 };
        const isHidden = hiddenSet.has(year);
        const isIncluded = !isHidden;

        return (
          <Button
            key={year}
            type="button"
            variant="unstyled"
            aria-pressed={isIncluded}
            onClick={() => onToggleYear(year)}
            className={cn(
              "font-heading relative h-auto flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-xs shrink-0 whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring select-none cursor-pointer active:scale-[0.98]",
              isIncluded
                ? cn(
                    badgeVariants({ variant: getBadgeVariant(year) }),
                    "rounded-full px-2.5 sm:px-3 py-1 hover:opacity-90"
                  )
                : "bg-secondary/45 text-muted-foreground opacity-50 hover:opacity-80 hover:bg-secondary/70"
            )}
            title={
              isHidden
                ? `Click to show ${year} questions`
                : `Click to hide ${year} questions`
            }
          >
            <span className={cn("font-semibold", isHidden && "line-through")}>
              {year}
            </span>
            <span
              className={cn(
                "tabular-nums text-[11px] sm:text-xs font-medium",
                isHidden ? "line-through opacity-80" : "opacity-80"
              )}
            >
              {stats.done}/{stats.total}
            </span>
          </Button>
        );
      })}
    </div>
  );
});
