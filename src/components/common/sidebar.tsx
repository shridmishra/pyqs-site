"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import {
  Task01Icon as ClipboardCheckIcon,
  Calendar03Icon as CalendarIcon,
  Sun03Icon as SunIcon,
  Moon02Icon as MoonIcon,
  Add01Icon as PlusIcon,
  Delete02Icon as TrashIcon,
  Lock01Icon as LockIcon,
  Note01Icon as NoteIcon,
  FunctionOfXIcon,
  Search01Icon,
  SidebarLeftIcon,
  Cancel01Icon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  HoverTrack,
  type HoverTrackRenderApi,
} from "@/components/ui/hover-track";
import { MorphAnchor } from "@/components/ui/morph-dialog";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { SubjectOption } from "@/types";
import { cn } from "@/lib/utils";
import {
  filterSpringTransition,
  sidebarSpringTransition,
} from "@/lib/motion";

interface SidebarProps {
  activeTab: "checklist" | "formulas" | "timetable" | "notes";
  setActiveTab: (tab: "checklist" | "formulas" | "timetable" | "notes") => void;
  selectedSubjectId: string;
  onSelectSubject: (subjectId: string) => void;
  onDeleteSubject?: (subjectId: string) => void;
  subjects: SubjectOption[];
  enableFormulas?: boolean;
  hasApiKey?: boolean;
  notesCount?: number;
  isCustomSubject?: boolean;
  onOpenCreateSubject: (morphId?: string) => void;
  onOpenAppendPaper?: (morphId?: string) => void;
  onOpenStorageSettings: (morphId?: string) => void;
  onOpenCommandPalette: (morphId?: string) => void;
  activeBuilderMorphId?: string;
  activeSettingsMorphId?: string;
  activeCommandMorphId?: string;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

const SIDEBAR_COLLAPSED_KEY = "pyqs_sidebar_collapsed";

interface NavItemConfig {
  id: "checklist" | "formulas" | "timetable" | "notes";
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  badge?: string;
}

function SidebarNavItem({
  item,
  isActive,
  isCompact,
  isMobileDrawer,
  hoverProps,
  hoverPill,
  onSelect,
}: {
  item: NavItemConfig;
  isActive: boolean;
  isCompact: boolean;
  isMobileDrawer: boolean;
  hoverProps: ReturnType<HoverTrackRenderApi["hoverProps"]>;
  hoverPill: React.ReactNode;
  onSelect: () => void;
}) {
  const Icon = item.icon;

  const btn = (
    <Button
      type="button"
      variant="unstyled"
      onClick={onSelect}
      {...hoverProps}
      className={cn(
        "relative flex h-9 w-full items-center justify-start rounded-xl px-3.5 font-heading text-xs sm:text-[13px] transition-colors select-none",
        isActive
          ? "text-foreground font-semibold"
          : "text-muted-foreground hover:text-foreground"
      )}
      aria-label={item.label}
    >
      {isActive && (
        <motion.div
          layoutId={
            isMobileDrawer ? "mobile-sidebar-active-nav" : "sidebar-active-nav"
          }
          className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-xl bg-card"
          transition={filterSpringTransition}
        />
      )}
      {hoverPill}
      <Icon
        className={cn(
          "relative z-10 h-4 w-4 shrink-0 transition-colors",
          isActive && "text-[var(--accent-blue-fg)]"
        )}
        aria-hidden="true"
      />
      <AnimatePresence initial={false}>
        {!isCompact && (
          <motion.span
            key="nav-label"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "100%" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 min-w-0 overflow-hidden whitespace-nowrap"
          >
            <span className="flex w-full items-center justify-between gap-2 pl-2.5">
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <Badge
                  variant="subtle"
                  className="text-[10px] px-1.5 py-0 tabular-nums shrink-0"
                >
                  {item.badge}
                </Badge>
              )}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );

  if (isCompact) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{btn}</TooltipTrigger>
        <TooltipContent side="right">
          {item.label}
          {item.badge ? ` (${item.badge})` : ""}
        </TooltipContent>
      </Tooltip>
    );
  }
  return btn;
}

function SidebarSubjectItem({
  sub,
  isSelected,
  isCompact,
  isMobileDrawer,
  hoverProps,
  hoverPill,
  onSelect,
  onDelete,
}: {
  sub: SubjectOption;
  isSelected: boolean;
  isCompact: boolean;
  isMobileDrawer: boolean;
  hoverProps: ReturnType<HoverTrackRenderApi["hoverProps"]>;
  hoverPill: React.ReactNode;
  onSelect: () => void;
  onDelete?: () => void;
}) {
  const initial = (sub.short_name || sub.name || "S").slice(0, 2).toUpperCase();

  if (isCompact) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="unstyled"
            onClick={onSelect}
            {...hoverProps}
            className={cn(
              "relative mx-auto flex h-9 w-9 items-center justify-center rounded-xl font-heading text-[11px] font-bold transition-colors",
              isSelected
                ? "text-[var(--accent-blue-fg)]"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-label={sub.name}
          >
            <span className="pointer-events-none absolute inset-0 rounded-xl bg-secondary/30" />
            {isSelected && (
              <motion.div
                layoutId={
                  isMobileDrawer
                    ? "mobile-sidebar-active-subject"
                    : "sidebar-active-subject"
                }
                className="pointer-events-none absolute inset-0 z-[1] rounded-xl bg-secondary"
                transition={filterSpringTransition}
              />
            )}
            {hoverPill}
            <span className="relative z-10">{initial}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">
          <div className="font-semibold">{sub.name}</div>
          <div className="text-[10px] text-muted-foreground">
            {sub.code}
            {sub.question_count ? ` • ${sub.question_count} Qs` : ""}
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div
      {...hoverProps}
      className={cn(
        "group/sub relative flex items-center gap-1 rounded-xl transition-colors",
        isSelected ? "text-foreground" : "text-foreground/85"
      )}
    >
      {isSelected && (
        <motion.div
          layoutId={
            isMobileDrawer
              ? "mobile-sidebar-active-subject"
              : "sidebar-active-subject"
          }
          className="pointer-events-none absolute inset-0 z-[1] rounded-xl bg-secondary/65"
          transition={filterSpringTransition}
        />
      )}
      {hoverPill}
      <Button
        type="button"
        variant="unstyled"
        onClick={onSelect}
        className="relative z-10 flex h-auto min-w-0 flex-1 items-center justify-between gap-2 px-2.5 py-2 text-left"
      >
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              "font-heading text-xs truncate",
              isSelected
                ? "font-semibold text-foreground"
                : "font-medium text-foreground/85"
            )}
          >
            {sub.short_name || sub.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
            <span className="truncate">{sub.code}</span>
            {sub.question_count ? (
              <>
                <span aria-hidden="true">&bull;</span>
                <span className="tabular-nums shrink-0">
                  {sub.question_count} Qs
                </span>
              </>
            ) : null}
          </div>
        </div>
      </Button>

      {sub.is_custom && onDelete && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="relative z-10 mr-1 h-6 w-6 shrink-0 opacity-0 group-hover/sub:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
          title={`Delete ${sub.name}`}
          aria-label={`Delete ${sub.name}`}
        >
          <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

export const Sidebar = React.memo(function Sidebar({
  activeTab,
  setActiveTab,
  selectedSubjectId,
  onSelectSubject,
  onDeleteSubject,
  subjects,
  enableFormulas = true,
  hasApiKey = false,
  notesCount = 0,
  isCustomSubject = false,
  onOpenCreateSubject,
  onOpenAppendPaper,
  onOpenStorageSettings,
  onOpenCommandPalette,
  activeBuilderMorphId,
  activeSettingsMorphId,
  activeCommandMorphId,
  mobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore
    }
    const raf = requestAnimationFrame(() => setHasHydrated(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Global Cmd+B / Ctrl+B shortcut to collapse/expand desktop sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed((prev) => {
          const next = !prev;
          try {
            localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onMobileOpenChange(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileOpen, onMobileOpenChange]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isDark = mounted ? theme === "dark" || resolvedTheme === "dark" : false;

  const navItems = [
    { id: "checklist" as const, label: "Checklist", icon: ClipboardCheckIcon },
    ...(enableFormulas
      ? [{ id: "formulas" as const, label: "Formulas", icon: FunctionOfXIcon }]
      : []),
    { id: "timetable" as const, label: "Timetable", icon: CalendarIcon },
    {
      id: "notes" as const,
      label: "Notes Archive",
      icon: NoteIcon,
      badge: notesCount > 0 ? String(notesCount) : undefined,
    },
  ];

  const renderSidebarBody = (isCompact: boolean, isMobileDrawer: boolean) => {
    const closeDrawerIfMobile = () => {
      if (isMobileDrawer) onMobileOpenChange(false);
    };

    return (
      <div className="flex h-full flex-col justify-between p-3 gap-3 overflow-hidden">
        {/* Top Section: Brand, Search, Navigation, Subjects */}
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-hidden">
          {/* Brand Header (Icon stays aligned without jumping during collapse) */}
          <div className="flex h-8 items-center justify-between gap-2 shrink-0 px-1.5">
            <AnimatePresence initial={false}>
              {!isCompact && (
                <motion.div
                  key="sidebar-brand"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="min-w-0 overflow-hidden"
                >
                  <Button
                    type="button"
                    variant="unstyled"
                    size="sm"
                    onClick={() => {
                      setActiveTab("checklist");
                      closeDrawerIfMobile();
                    }}
                    className="h-8 px-0.5 justify-start font-heading text-sm font-bold tracking-tight text-foreground hover:opacity-85 transition-opacity whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg btn-blue-3d text-white text-[11px] font-bold">
                        P
                      </span>
                      <span>pyqs.site</span>
                    </span>
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {isMobileDrawer ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onMobileOpenChange(false)}
                className="ml-auto h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground shrink-0"
                aria-label="Close sidebar"
              >
                <Cancel01Icon className="h-4 w-4" />
              </Button>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleCollapsed}
                    className="ml-auto h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/70 shrink-0"
                    aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
                  >
                    <SidebarLeftIcon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {isCompact ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
                </TooltipContent>
              </Tooltip>
            )}
          </div>

          {/* Command Search Trigger (Icon anchored in place + under-trigger morph anchor) */}
          {(() => {
            const searchBtn = (
              <div className="relative w-full shrink-0">
                <MorphAnchor
                  morphId={isMobileDrawer ? undefined : "morph-command-sidebar"}
                  active={!isMobileDrawer && activeCommandMorphId === "morph-command-sidebar"}
                  radius={12}
                />
                <Button
                  type="button"
                  variant="unstyled"
                  onClick={() => {
                    closeDrawerIfMobile();
                    onOpenCommandPalette(
                      isMobileDrawer ? undefined : "morph-command-sidebar"
                    );
                  }}
                  className="input-recessed relative z-10 flex h-9 w-full items-center justify-start overflow-hidden rounded-xl bg-secondary/45 px-3.5 text-xs text-muted-foreground hover:bg-secondary/70 hover:text-foreground transition-colors shrink-0"
                  aria-label="Quick Search (⌘K)"
                >
                  <Search01Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <AnimatePresence initial={false}>
                    {!isCompact && (
                      <motion.span
                        key="search-label"
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "100%" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="min-w-0 overflow-hidden whitespace-nowrap font-heading"
                      >
                        <span className="flex w-full items-center justify-between gap-2 pl-2.5">
                          <span className="truncate">Quick Search...</span>
                          <kbd className="rounded px-1.5 py-0.5 text-[10px] font-heading font-medium bg-card/85 text-muted-foreground leading-none shrink-0">
                            ⌘K
                          </kbd>
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            );

            if (isCompact) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>{searchBtn}</TooltipTrigger>
                  <TooltipContent side="right">Quick Search (⌘K)</TooltipContent>
                </Tooltip>
              );
            }
            return searchBtn;
          })()}

          {/* Primary Navigation (Main Visual Anchor with Shared Sliding Hover) */}
          <div className="space-y-1 shrink-0">
            <AnimatePresence initial={false}>
              {!isCompact && (
                <motion.div
                  key="nav-heading"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="overflow-hidden px-2 pb-0.5 text-[10.5px] font-heading font-semibold uppercase tracking-[0.05em] text-muted-foreground/70 select-none whitespace-nowrap"
                >
                  Workspace
                </motion.div>
              )}
            </AnimatePresence>
            <HoverTrack
              as="nav"
              trackId={
                isMobileDrawer
                  ? "mobile-sidebar-hover-nav"
                  : "sidebar-hover-nav"
              }
              className="space-y-0.5"
              aria-label="Sidebar Navigation"
            >
              {({ hoverProps, renderHoverPill }) =>
                navItems.map((item) => (
                  <SidebarNavItem
                    key={item.id}
                    item={item}
                    isActive={activeTab === item.id}
                    isCompact={isCompact}
                    isMobileDrawer={isMobileDrawer}
                    hoverProps={hoverProps(item.id)}
                    hoverPill={renderHoverPill(
                      item.id,
                      "pointer-events-none absolute inset-0 z-[2] rounded-xl bg-foreground/[0.06] dark:bg-white/[0.08]"
                    )}
                    onSelect={() => {
                      setActiveTab(item.id);
                      closeDrawerIfMobile();
                    }}
                  />
                ))
              }
            </HoverTrack>
          </div>

          {/* Subjects Section (Subordinate to Nav, Flows Naturally) */}
          <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden">
            <AnimatePresence initial={false}>
              {!isCompact && (
                <motion.div
                  key="subjects-heading"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="flex items-center justify-between overflow-hidden px-2 shrink-0 whitespace-nowrap"
                >
                  <span className="text-[10.5px] font-heading font-semibold uppercase tracking-[0.05em] text-muted-foreground/70 select-none">
                    Subjects
                  </span>
                  <span className="text-[10.5px] font-heading tabular-nums text-muted-foreground/60">
                    {subjects.length}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <HoverTrack
              trackId={
                isMobileDrawer
                  ? "mobile-sidebar-hover-subject"
                  : "sidebar-hover-subject"
              }
              className="no-scrollbar flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden pr-0.5"
            >
              {({ hoverProps, renderHoverPill }) => (
                <>
                  {subjects.map((sub) => (
                    <SidebarSubjectItem
                      key={sub.id}
                      sub={sub}
                      isSelected={sub.id === selectedSubjectId}
                      isCompact={isCompact}
                      isMobileDrawer={isMobileDrawer}
                      hoverProps={hoverProps(sub.id)}
                      hoverPill={renderHoverPill(
                        sub.id,
                        "pointer-events-none absolute inset-0 z-[2] rounded-xl bg-foreground/[0.05] dark:bg-white/[0.065]"
                      )}
                      onSelect={() => {
                        onSelectSubject(sub.id);
                        closeDrawerIfMobile();
                      }}
                      onDelete={
                        sub.is_custom && onDeleteSubject
                          ? () => onDeleteSubject(sub.id)
                          : undefined
                      }
                    />
                  ))}

                  {/* Subject Actions Directly Beneath List (No Floating Void Gap) */}
              {isCompact ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="relative mx-auto w-9">
                      <MorphAnchor
                        morphId={isMobileDrawer ? undefined : "morph-builder-sidebar"}
                        active={!isMobileDrawer && activeBuilderMorphId === "morph-builder-sidebar"}
                        radius={18}
                      />
                      <Button
                        type="button"
                        variant="blue"
                        size="icon"
                        onClick={() => {
                          closeDrawerIfMobile();
                          onOpenCreateSubject(
                            isMobileDrawer ? undefined : "morph-builder-sidebar"
                          );
                        }}
                        className="relative z-10 flex h-9 w-9 rounded-full"
                        aria-label="New Subject"
                      >
                        <PlusIcon className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right">New Subject</TooltipContent>
                </Tooltip>
              ) : (
                <div className="space-y-1.5 pt-1">
                  <div className="relative w-full">
                    <MorphAnchor
                      morphId={isMobileDrawer ? undefined : "morph-builder-sidebar"}
                      active={!isMobileDrawer && activeBuilderMorphId === "morph-builder-sidebar"}
                      radius={18}
                    />
                    <Button
                      type="button"
                      variant="blue"
                      size="sm"
                      onClick={() => {
                        closeDrawerIfMobile();
                        onOpenCreateSubject(
                          isMobileDrawer ? undefined : "morph-builder-sidebar"
                        );
                      }}
                      className="relative z-10 h-9 w-full rounded-full text-xs font-semibold gap-1.5"
                    >
                      <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>New Subject</span>
                    </Button>
                  </div>
                  {isCustomSubject && onOpenAppendPaper && (
                    <div className="relative w-full">
                      <MorphAnchor
                        morphId={isMobileDrawer ? undefined : "morph-builder-append"}
                        active={!isMobileDrawer && activeBuilderMorphId === "morph-builder-append"}
                        radius={16}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          closeDrawerIfMobile();
                          onOpenAppendPaper(
                            isMobileDrawer ? undefined : "morph-builder-append"
                          );
                        }}
                        className="relative z-10 h-8 w-full rounded-full text-xs gap-1.5 text-foreground"
                      >
                        <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Paper</span>
                      </Button>
                    </div>
                  )}
                </div>
              )}
                </>
              )}
            </HoverTrack>
          </div>
        </div>

        {/* Bottom Workspace Card: Key & Storage + Theme Switch Grouped Cleanly */}
        <motion.div
          key={isCompact ? "bottom-compact" : "bottom-expanded"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="shrink-0"
        >
          {isCompact ? (
            <div className="space-y-1.5 pt-2 border-t border-border/30">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="relative mx-auto w-9">
                    <MorphAnchor
                      morphId={isMobileDrawer ? undefined : "morph-settings-sidebar"}
                      active={!isMobileDrawer && activeSettingsMorphId === "morph-settings-sidebar"}
                      radius={12}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        onOpenStorageSettings(
                          isMobileDrawer ? undefined : "morph-settings-sidebar"
                        )
                      }
                      className="relative z-10 flex h-9 w-9 rounded-xl text-foreground"
                      aria-label="Key & Storage Settings"
                    >
                      <LockIcon className="h-4 w-4 text-[var(--accent-blue-fg)]" aria-hidden="true" />
                      <span
                        className={cn(
                          "absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full",
                          hasApiKey
                            ? "bg-[var(--accent-blue-solid)]"
                            : "bg-muted-foreground/50"
                        )}
                      />
                    </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {hasApiKey ? "Key & Storage (Connected)" : "Quick Setup & Storage"}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(isDark ? "light" : "dark")}
                    className="mx-auto flex h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
                    aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  >
                    {isDark ? (
                      <MoonIcon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <SunIcon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {isDark ? "Dark Mode" : "Light Mode"}
                </TooltipContent>
              </Tooltip>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="relative w-full">
                <MorphAnchor
                  morphId={isMobileDrawer ? undefined : "morph-settings-sidebar"}
                  active={!isMobileDrawer && activeSettingsMorphId === "morph-settings-sidebar"}
                  radius={12}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    closeDrawerIfMobile();
                    onOpenStorageSettings(
                      isMobileDrawer ? undefined : "morph-settings-sidebar"
                    );
                  }}
                  className="relative z-10 flex h-auto w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-foreground"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <LockIcon
                      className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue-fg)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block font-heading text-xs font-semibold text-foreground truncate">
                        {hasApiKey ? "Key & Storage" : "Quick Setup"}
                      </span>
                      <span className="block text-[10px] font-normal text-muted-foreground truncate">
                        {hasApiKey ? "Gemini Connected" : "Local Sync • Add Key"}
                      </span>
                    </span>
                  </span>
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full shrink-0",
                      hasApiKey
                        ? "bg-[var(--accent-blue-solid)]"
                        : "bg-muted-foreground/45"
                    )}
                  />
                </Button>
              </div>

              <div className="surface-card flex items-center justify-between gap-2 rounded-xl px-2.5 py-2">
                <span className="flex items-center gap-2 text-xs font-heading font-medium text-foreground">
                  {isDark ? (
                    <MoonIcon className="h-3.5 w-3.5 text-[var(--accent-blue-fg)]" aria-hidden="true" />
                  ) : (
                    <SunIcon className="h-3.5 w-3.5 text-[var(--accent-blue-fg)]" aria-hidden="true" />
                  )}
                  <span>{isDark ? "Dark Mode" : "Light Mode"}</span>
                </span>
                <Switch
                  checked={isDark}
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                  aria-label="Toggle dark mode"
                />
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Collapsible Sidebar (Fluid Spring Width) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 68 : 244 }}
        transition={hasHydrated ? sidebarSpringTransition : { duration: 0 }}
        className="surface-header hidden md:flex sticky top-0 z-30 h-screen shrink-0 flex-col overflow-hidden shadow-[1px_0_3px_rgba(15,23,42,0.03)] dark:shadow-[1px_0_8px_rgba(0,0,0,0.28)]"
        aria-label="Primary Sidebar"
      >
        {renderSidebarBody(collapsed, false)}
      </motion.aside>

      {/* Mobile Slide-Over Sidebar Drawer (Spring Enter & Exit) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              key="mobile-sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
              onClick={() => onMobileOpenChange(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-sidebar-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={sidebarSpringTransition}
              className="surface-card relative z-10 flex h-full w-[272px] max-w-[85vw] flex-col shadow-2xl"
              aria-label="Mobile Sidebar"
            >
              {renderSidebarBody(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
});
