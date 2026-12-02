"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Search01Icon,
  Cancel01Icon,
  RotateCcwIcon,
  ChevronsDownIcon,
  ChevronsUpIcon,
  Sliders01Icon,
  ChevronDownIcon,
} from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HoverTrack, type HoverTrackRenderApi } from "@/components/ui/hover-track";
import { ChecklistFilters } from "@/types";
import { cn } from "@/lib/utils";
import { filterSpringTransition } from "@/lib/motion";

interface ControlPanelProps {
  filters: ChecklistFilters;
  setFilters: React.Dispatch<React.SetStateAction<ChecklistFilters>>;
  matchCount: number;
  totalCount: number;
  allExpanded: boolean;
  onToggleExpandAll: () => void;
  onResetFilters: () => void;
  availableYears?: string[];
  availableUnits?: string[];
  availableMarks?: string[];
  unitProgress?: Record<string, { done: number; total: number }>;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
  layoutId?: string;
  hoverProps: ReturnType<HoverTrackRenderApi["hoverProps"]>;
  hoverPill: React.ReactNode;
}

const pillTrackClassName =
  "track-3d-recessed no-scrollbar inline-flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg bg-secondary/70 dark:bg-secondary/50 p-0.5 overscroll-x-contain";

const FilterButton = React.memo(function FilterButton({
  active,
  onClick,
  children,
  title,
  className,
  layoutId,
  hoverProps,
  hoverPill,
}: FilterButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      {...hoverProps}
      onClick={onClick}
      title={title}
      className={cn(
        "relative font-heading h-7 px-2 text-xs font-medium rounded-md transition-colors select-none shrink-0 whitespace-nowrap hover:bg-transparent dark:hover:bg-transparent",
        active
          ? "text-foreground dark:text-filter-active-foreground font-semibold bg-transparent"
          : "bg-transparent text-muted-foreground hover:text-foreground",
        className
      )}
    >
      {active && layoutId && (
        <motion.div
          layoutId={layoutId}
          className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-md bg-card text-foreground dark:bg-filter-active dark:text-filter-active-foreground"
          transition={filterSpringTransition}
        />
      )}
      {active && !layoutId && (
        <div className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-md bg-card text-foreground dark:bg-filter-active dark:text-filter-active-foreground" />
      )}
      {hoverPill}
      <span className="relative z-10">{children}</span>
    </Button>
  );
});

export const ControlPanel = React.memo(function ControlPanel({
  filters,
  setFilters,
  matchCount,
  totalCount,
  allExpanded,
  onToggleExpandAll,
  onResetFilters,
  availableYears,
  availableUnits,
  availableMarks,
  unitProgress,
  searchInputRef,
}: ControlPanelProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const yearOptions = ["all", ...(availableYears && availableYears.length > 0 ? availableYears : ["2025", "2024", "2023"])];
  const unitOptions = ["all", ...(availableUnits && availableUnits.length > 0 ? availableUnits : ["1", "2", "3", "4", "5"])];
  const marksOptions = [
    { id: "all", label: "All" },
    ...(availableMarks && availableMarks.length > 0
      ? availableMarks.map((m) => ({ id: m, label: `${m}M` }))
      : [
          { id: "2", label: "2M" },
          { id: "7", label: "7M" },
        ]),
  ];
  const yearCount = availableYears ? availableYears.length : 3;
  const repeatTiers =
    yearCount >= 5
      ? ["5x", "4x", "3x", "2x"]
      : yearCount === 4
      ? ["4x", "3x", "2x"]
      : yearCount === 3
      ? ["3x", "2x"]
      : yearCount === 2
      ? ["2x"]
      : [];

  const activeFilterCount = [
    filters.year !== "all",
    filters.unit !== "all",
    filters.repeated !== "all",
    filters.type !== "all",
    filters.marks !== "all",
    filters.status !== "all",
  ].filter(Boolean).length;

  const hasActiveFilters =
    activeFilterCount > 0 ||
    filters.search !== "" ||
    Boolean(filters.hiddenYears && filters.hiddenYears.length > 0);

  return (
    <div className="surface-card rounded-2xl p-3.5 sm:p-5 transition-all">
      {/* Top Utility & Search Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-64 md:w-72">
          <Search01Icon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="text"
            placeholder="Search questions..."
            aria-label="Search questions"
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                if (filters.search) {
                  setFilters((prev) => ({ ...prev, search: "" }));
                } else {
                  e.currentTarget.blur();
                }
              }
            }}
            className="font-heading h-9 rounded-lg border-0 bg-secondary/40 pl-9 pr-8 text-xs transition-all hover:bg-secondary/60 focus:bg-secondary/80 focus:ring-1 focus:ring-ring"
          />
          {filters.search ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFilters((prev) => ({ ...prev, search: "" }))}
              className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 rounded-md text-muted-foreground hover:text-foreground"
              title="Clear search"
              aria-label="Clear search"
            >
              <Cancel01Icon className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <kbd
              className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[10px] font-heading font-medium text-muted-foreground/75 bg-card/80"
              title="Press / to search"
            >
              /
            </kbd>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          <Badge
            variant="subtle"
            className="font-heading h-9 rounded-lg bg-secondary/60 px-2.5 sm:px-3 text-xs font-medium tabular-nums text-foreground/90 shrink-0"
          >
            {matchCount === totalCount
              ? `${totalCount} questions`
              : `${matchCount} of ${totalCount}`}
          </Badge>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="md:hidden font-heading h-9 gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground"
              aria-expanded={mobileFiltersOpen}
            >
              <Sliders01Icon className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-blue-bg)] px-1 text-[10px] font-bold text-[var(--accent-blue-fg)] tabular-nums">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDownIcon
                className={cn(
                  "h-3 w-3 transition-transform duration-150",
                  mobileFiltersOpen && "rotate-180"
                )}
              />
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={onToggleExpandAll}
              className="font-heading h-9 gap-1.5 rounded-lg px-2.5 sm:px-3 text-xs font-medium text-foreground hover:bg-secondary/80"
            >
              {allExpanded ? (
                <>
                  <ChevronsUpIcon className="h-3.5 w-3.5" />
                  <span>Collapse All</span>
                </>
              ) : (
                <>
                  <ChevronsDownIcon className="h-3.5 w-3.5" />
                  <span>Expand All</span>
                </>
              )}
            </Button>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="font-heading h-9 gap-1.5 rounded-lg px-2 sm:px-2.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <RotateCcwIcon className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className={cn(mobileFiltersOpen ? "block" : "hidden md:block")}>
      {/* Subtle Divider */}
      <div className="my-3.5 h-px bg-border/40" />

      {/* Symmetrical 3-Column Grid for All 6 Filter Dimensions */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-3.5">
        {/* Column 1: Scope & Syllabus */}
        <div className="flex flex-col gap-3">
          {/* Dimension 1: Year */}
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-[62px] min-w-[62px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Year
            </span>
            <HoverTrack trackId="cp-filter-year-hover" className={pillTrackClassName}>
              {({ hoverProps, renderHoverPill }) =>
                yearOptions.map((y) => (
                  <FilterButton
                    key={y}
                    hoverProps={hoverProps(y)}
                    hoverPill={renderHoverPill(
                      y,
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    active={filters.year === y}
                    onClick={() => setFilters((prev) => ({ ...prev, year: y }))}
                    layoutId="cp-filter-year"
                  >
                    {y === "all" ? "All" : y}
                  </FilterButton>
                ))
              }
            </HoverTrack>
          </div>

          {/* Dimension 2: Unit */}
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-[62px] min-w-[62px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Unit
            </span>
            <HoverTrack trackId="cp-filter-unit-hover" className={pillTrackClassName}>
              {({ hoverProps, renderHoverPill }) =>
                unitOptions.map((u) => {
                  const prog = u !== "all" ? unitProgress?.[u] : undefined;
                  const pct =
                    prog && prog.total > 0
                      ? Math.round((prog.done / prog.total) * 100)
                      : 0;
                  return (
                    <FilterButton
                      key={u}
                      hoverProps={hoverProps(u)}
                      hoverPill={renderHoverPill(
                        u,
                        "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                      )}
                      active={filters.unit === u}
                      onClick={() => setFilters((prev) => ({ ...prev, unit: u }))}
                      layoutId="cp-filter-unit"
                      title={
                        prog && prog.total > 0
                          ? `Unit ${u}: ${prog.done}/${prog.total} done (${pct}%)`
                          : undefined
                      }
                      className={prog && prog.total > 0 ? "pb-1" : undefined}
                    >
                      <span>{u === "all" ? "All" : `Unit ${u}`}</span>
                      {prog && prog.total > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-[3px] left-0.5 right-0.5 h-[2px] rounded-full bg-foreground/10 overflow-hidden"
                        >
                          <span
                            className="block h-full rounded-full bg-[var(--accent-blue-solid)] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                      )}
                    </FilterButton>
                  );
                })
              }
            </HoverTrack>
          </div>
        </div>

        {/* Column 2: Intelligence & Format */}
        <div className="flex flex-col gap-3">
          {/* Dimension 3: Repeated */}
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-[62px] min-w-[62px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Repeated
            </span>
            <HoverTrack trackId="cp-filter-repeated-hover" className={pillTrackClassName}>
              {({ hoverProps, renderHoverPill }) => (
                <>
                  <FilterButton
                    hoverProps={hoverProps("all")}
                    hoverPill={renderHoverPill(
                      "all",
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    active={filters.repeated === "all"}
                    onClick={() => setFilters((prev) => ({ ...prev, repeated: "all" }))}
                    layoutId="cp-filter-repeated"
                  >
                    All
                  </FilterButton>
                  <FilterButton
                    hoverProps={hoverProps("repeated")}
                    hoverPill={renderHoverPill(
                      "repeated",
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    active={filters.repeated === "repeated"}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        repeated: "repeated",
                        year: "all",
                        type: "all",
                        marks: "all",
                      }))
                    }
                    title="All repeated questions (4x, 3x, 2x)"
                    layoutId="cp-filter-repeated"
                  >
                    Most Repeated
                  </FilterButton>
                  {repeatTiers.map((r) => (
                    <FilterButton
                      key={r}
                      hoverProps={hoverProps(r)}
                      hoverPill={renderHoverPill(
                        r,
                        "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                      )}
                      active={filters.repeated === r}
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          repeated: r,
                          year: "all",
                          type: "all",
                          marks: "all",
                        }))
                      }
                      title={`Repeated across ${r[0]} exam papers`}
                      layoutId="cp-filter-repeated"
                    >
                      {r}
                    </FilterButton>
                  ))}
                </>
              )}
            </HoverTrack>
          </div>

          {/* Dimension 4: Type */}
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-[62px] min-w-[62px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Type
            </span>
            <HoverTrack trackId="cp-filter-type-hover" className={pillTrackClassName}>
              {({ hoverProps, renderHoverPill }) =>
                [
                  { id: "all", label: "All" },
                  { id: "Theory", label: "Theory" },
                  { id: "Numerical", label: "Numerical" },
                  { id: "Derivation", label: "Derivation" },
                ].map((t) => (
                  <FilterButton
                    key={t.id}
                    hoverProps={hoverProps(t.id)}
                    hoverPill={renderHoverPill(
                      t.id,
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    active={filters.type === t.id}
                    onClick={() => setFilters((prev) => ({ ...prev, type: t.id }))}
                    layoutId="cp-filter-type"
                  >
                    {t.label}
                  </FilterButton>
                ))
              }
            </HoverTrack>
          </div>
        </div>

        {/* Column 3: Workflow & Priority */}
        <div className="flex flex-col gap-3 md:col-span-2 xl:col-span-1">
          {/* Dimension 5: Status */}
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-[62px] min-w-[62px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Status
            </span>
            <HoverTrack trackId="cp-filter-status-hover" className={pillTrackClassName}>
              {({ hoverProps, renderHoverPill }) =>
                [
                  { id: "all", label: "All" },
                  { id: "incomplete", label: "Incomplete" },
                  { id: "completed", label: "Completed" },
                  { id: "starred", label: "Starred" },
                  { id: "later", label: "Later" },
                ].map((st) => (
                  <FilterButton
                    key={st.id}
                    hoverProps={hoverProps(st.id)}
                    hoverPill={renderHoverPill(
                      st.id,
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    active={filters.status === st.id}
                    onClick={() => setFilters((prev) => ({ ...prev, status: st.id }))}
                    layoutId="cp-filter-status"
                  >
                    {st.label}
                  </FilterButton>
                ))
              }
            </HoverTrack>
          </div>

          {/* Dimension 6: Marks */}
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-[62px] min-w-[62px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Marks
            </span>
            <HoverTrack trackId="cp-filter-marks-hover" className={pillTrackClassName}>
              {({ hoverProps, renderHoverPill }) =>
                marksOptions.map((m) => (
                  <FilterButton
                    key={m.id}
                    hoverProps={hoverProps(m.id)}
                    hoverPill={renderHoverPill(
                      m.id,
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    active={filters.marks === m.id}
                    onClick={() => setFilters((prev) => ({ ...prev, marks: m.id }))}
                    layoutId="cp-filter-marks"
                  >
                    {m.label}
                  </FilterButton>
                ))
              }
            </HoverTrack>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
});
