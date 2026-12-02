"use client";

import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { MorphAnchor } from "@/components/ui/morph-dialog";
import {
  Sun03Icon as SunIcon,
  Moon02Icon as MoonIcon,
  ChevronDownIcon,
  Tick02Icon as CheckIcon,
  Add01Icon as PlusIcon,
  Sliders01Icon as SlidersIcon,
  Delete02Icon as TrashIcon,
  UserIcon,
  Lock01Icon as LockIcon,
  Note01Icon as NoteIcon,
  Search01Icon,
  Menu01Icon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { HoverTrack } from "@/components/ui/hover-track";
import { MorphMenu } from "@/components/ui/morph-menu";
import { GEMINI_MODEL_OPTIONS, GeminiModelOption } from "@/lib/constants";
import { IntelligenceLevel, SubjectOption } from "@/types";
import { cn } from "@/lib/utils";

interface HeaderProps {
  activeTab: "checklist" | "formulas" | "timetable" | "notes";
  setActiveTab: (tab: "checklist" | "formulas" | "timetable" | "notes") => void;
  selectedSubjectId?: string;
  onSelectSubject?: (subjectId: string) => void;
  onDeleteSubject?: (subjectId: string) => void;
  subjects?: SubjectOption[];
  subjectName?: string;
  enableFormulas?: boolean;
  hasApiKey?: boolean;
  apiKey?: string;
  preferredModel?: string;
  intelligence?: IntelligenceLevel;
  availableModels?: GeminiModelOption[];
  onOpenCreateSubject?: () => void;
  onOpenStorageSettings?: () => void;
  onOpenCommandPalette?: () => void;
  activeCommandMorphId?: string;
  onOpenMobileSidebar?: () => void;
}

function maskApiKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 10) return `${trimmed.slice(0, 3)}••••`;
  return `${trimmed.slice(0, 6)}••••••${trimmed.slice(-4)}`;
}

export const Header = React.memo(function Header({
  activeTab,
  setActiveTab,
  selectedSubjectId,
  onSelectSubject,
  onDeleteSubject,
  subjects = [],
  subjectName = "Starter Template",
  enableFormulas = true,
  hasApiKey = false,
  apiKey = "",
  preferredModel = "gemini-4-hydrogen",
  intelligence = "low",
  availableModels,
  onOpenCreateSubject,
  onOpenStorageSettings,
  onOpenCommandPalette,
  activeCommandMorphId,
  onOpenMobileSidebar,
}: HeaderProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? theme === "dark" || resolvedTheme === "dark" : false;

  const [isVisible, setIsVisible] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);
  menuOpenRef.current = dropdownOpen || avatarMenuOpen;

  useEffect(() => {
    setIsVisible(true);
  }, [activeTab, selectedSubjectId]);

  useEffect(() => {
    let lastScrollY = typeof window !== "undefined" ? Math.max(0, window.scrollY) : 0;
    let ticking = false;
    const scrollThreshold = 8;
    const topThreshold = 64;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (menuOpenRef.current) {
            setIsVisible(true);
            ticking = false;
            return;
          }

          const currentScrollY = Math.max(0, window.scrollY);
          const maxScrollY =
            (document.documentElement.scrollHeight || document.body.scrollHeight) -
            window.innerHeight;
          const scrollDelta = currentScrollY - lastScrollY;

          if (currentScrollY <= topThreshold) {
            setIsVisible(true);
          } else if (currentScrollY >= maxScrollY - 20) {
            // ignore overscroll bounce
          } else if (Math.abs(scrollDelta) >= scrollThreshold) {
            setIsVisible(scrollDelta <= 0);
          }

          lastScrollY = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentSubject = subjects.find((s) => s.id === selectedSubjectId);
  const displayName = currentSubject ? currentSubject.name : subjectName;
  const availableSubjects = subjects.filter((s) => s.status !== "planned");

  const keyConfigured = Boolean(apiKey.trim() || hasApiKey);
  const maskedKey = maskApiKey(apiKey);
  const modelCatalog =
    availableModels && availableModels.length > 0
      ? availableModels
      : GEMINI_MODEL_OPTIONS;
  const activeModelLabel =
    modelCatalog.find((m) => m.id === preferredModel)?.label || preferredModel;

  return (
    <>
      <AnimatePresence>
        {(dropdownOpen || avatarMenuOpen) && (
          <motion.div
            key="header-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-30 bg-background/50 backdrop-blur-[2px] cursor-pointer"
            onClick={() => {
              setDropdownOpen(false);
              setAvatarMenuOpen(false);
            }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <header
        onFocusCapture={() => setIsVisible(true)}
        className={cn(
          "surface-header sticky top-0 z-40 w-full backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
          isVisible
            ? "translate-y-0 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
            : "-translate-y-full pointer-events-none shadow-none"
        )}
      >
        <div className="container flex h-14 items-center justify-between gap-2 sm:gap-4">
          {/* Mobile Menu Trigger + Subject Switcher + Contextual View */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 z-10">
            {onOpenMobileSidebar && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onOpenMobileSidebar}
                className="md:hidden h-8 w-8 rounded-lg text-foreground hover:bg-secondary/70 shrink-0"
                aria-label="Open sidebar navigation"
                title="Open menu"
              >
                <Menu01Icon className="h-4 w-4" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("checklist")}
              className="hidden sm:inline-flex md:hidden h-8 px-2 rounded-lg font-heading text-sm font-bold tracking-tight text-foreground hover:bg-secondary/70 shrink-0"
              title="pyqs.site"
            >
              pyqs.site
            </Button>
            <span
              className="hidden sm:inline md:hidden text-muted-foreground/35 select-none text-sm shrink-0"
              aria-hidden="true"
            >
              /
            </span>
            {onSelectSubject ? (
              <MorphMenu
                open={dropdownOpen}
                onOpenChange={setDropdownOpen}
                morphId="morph-subject-menu"
                align="left"
                triggerRadius={8}
                menuRadius={16}
                triggerTitle={displayName}
                triggerAriaLabel="Switch subject"
                triggerClassName="btn-surface-3d group flex h-8 min-w-0 items-center gap-1.5 px-2.5 py-0 text-left tracking-tight text-foreground bg-secondary hover:bg-secondary/80 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                menuClassName="w-[calc(100vw-2rem)] sm:w-[350px] max-w-[350px] p-2 border border-border/40"
                trigger={
                  <>
                    <span className="font-heading text-xs sm:text-[13px] font-medium tracking-tight truncate max-w-[130px] sm:max-w-[175px]">
                      {displayName}
                    </span>
                    <ChevronDownIcon
                      className={cn(
                        "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:text-foreground",
                        dropdownOpen && "rotate-180 text-foreground"
                      )}
                      aria-hidden="true"
                    />
                  </>
                }
              >
                <div className="flex items-center justify-between px-2.5 py-1.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                  <span>Subjects</span>
                  <span className="text-[10px] font-normal lowercase tracking-normal text-muted-foreground/70">
                    {availableSubjects.length} loaded
                  </span>
                </div>
                <div className="h-px bg-border/40 mb-1.5" />

                <HoverTrack
                  trackId="header-subject-menu-hover"
                  className="space-y-1 max-h-[52vh] overflow-y-auto"
                >
                  {({ hoverProps, renderHoverPill }) =>
                    availableSubjects.map((sub, idx) => {
                      const isSelected = sub.id === (selectedSubjectId || currentSubject?.id);
                      return (
                        <React.Fragment key={sub.id}>
                          {idx > 0 && <div className="h-px bg-border/35 my-1" />}
                          <div
                            {...hoverProps(sub.id)}
                            className={cn(
                              "relative flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors outline-none select-none",
                              isSelected
                                ? "bg-secondary dark:bg-filter-active font-medium text-foreground shadow-2xs"
                                : "text-foreground/90 hover:text-foreground"
                            )}
                            onClick={() => {
                              onSelectSubject(sub.id);
                              setDropdownOpen(false);
                            }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSelectSubject(sub.id);
                                setDropdownOpen(false);
                              }
                            }}
                          >
                            {renderHoverPill(
                              sub.id,
                              "pointer-events-none absolute inset-0 z-0 rounded-xl bg-foreground/[0.055] dark:bg-white/[0.07]"
                            )}
                            <div className="relative z-10 flex flex-col min-w-0 flex-1">
                              <span className="font-heading truncate text-sm font-medium text-foreground">
                                {sub.name}
                              </span>
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1 font-heading">
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]">
                                  {sub.code}
                                </span>
                                {sub.is_template && (
                                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                                    Template
                                  </span>
                                )}
                                {sub.is_custom && (
                                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]">
                                    Custom
                                  </span>
                                )}
                                {sub.question_count ? (
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted/80 dark:bg-card text-foreground/80">
                                    {sub.question_count} Qs
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            <div className="relative z-10 flex items-center gap-1 shrink-0">
                              {sub.is_custom && onDeleteSubject && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    onDeleteSubject(sub.id);
                                  }}
                                  className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                  title="Delete custom subject"
                                  aria-label={`Delete ${sub.name}`}
                                >
                                  <TrashIcon className="h-4 w-4" aria-hidden="true" />
                                </Button>
                              )}
                              {isSelected && (
                                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-foreground/15 dark:text-foreground">
                                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                                </div>
                              )}
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  }
                </HoverTrack>

                {onOpenCreateSubject && (
                  <>
                    <div className="h-px bg-border/40 my-1.5" />
                    <Button
                      type="button"
                      variant="blue"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenCreateSubject();
                      }}
                      className="flex h-auto w-full items-center justify-start gap-2 rounded-xl px-3 py-2.5 cursor-pointer text-white font-medium text-xs"
                    >
                      <PlusIcon className="h-4 w-4" aria-hidden="true" />
                      <span>New Subject with Gemini AI</span>
                    </Button>
                  </>
                )}
              </MorphMenu>
            ) : (
              <div
                className="cursor-pointer font-bold tracking-tight text-foreground transition-opacity hover:opacity-80 truncate"
                onClick={() => setActiveTab("checklist")}
              >
                <span className="font-heading text-xs sm:text-sm md:text-[15px] font-semibold tracking-tight truncate">
                  {displayName}
                </span>
              </div>
            )}

            {/* Contextual View Breadcrumb (Desktop) */}
            <div className="hidden md:flex items-center gap-1.5 text-xs font-heading text-muted-foreground shrink-0">
              <span aria-hidden="true" className="text-muted-foreground/40">
                /
              </span>
              <span className="font-medium text-foreground capitalize">
                {activeTab === "notes" ? "Notes Archive" : activeTab}
              </span>
            </div>
          </div>

          {/* Right Action: Command Palette & Unified Avatar Circle */}
          <div className="flex items-center justify-end gap-2 z-10 shrink-0">
            {onOpenCommandPalette && (
              <div className="relative flex items-center">
                <MorphAnchor
                  morphId="morph-command-header"
                  active={activeCommandMorphId === "morph-command-header"}
                  radius={16}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onOpenCommandPalette}
                  className="relative z-10 h-8 px-2 sm:px-2.5 rounded-full text-xs text-muted-foreground hover:text-foreground gap-1.5"
                  title="Open Command Palette (⌘K)"
                  aria-label="Open Command Palette"
                >
                  <Search01Icon className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Search</span>
                  <kbd className="hidden sm:inline-flex items-center rounded px-1 py-0.5 text-[10px] font-heading font-medium bg-secondary/80 text-muted-foreground leading-none">
                    ⌘K
                  </kbd>
                </Button>
              </div>
            )}
            <MorphMenu
              open={avatarMenuOpen}
              onOpenChange={setAvatarMenuOpen}
              morphId="morph-profile-menu"
              align="right"
              triggerRadius={18}
              menuRadius={16}
              triggerTitle="Workspace, Gemini Key & Settings"
              triggerAriaLabel="Open workspace menu"
              triggerClassName="user-avatar-circle flex h-9 w-9 shrink-0 items-center justify-center rounded-full p-0 text-foreground transition-all duration-200 hover:bg-secondary/80 hover:scale-105 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer select-none"
              menuClassName="w-[calc(100vw-2rem)] sm:w-[296px] max-w-[296px] p-3 border border-solid border-border/60 space-y-2.5"
              trigger={<UserIcon className="h-4 w-4" aria-hidden="true" />}
            >
              {/* Header Row */}
              <div className="flex items-center justify-between gap-2 px-1 py-0.5">
                <div className="flex items-center gap-2.5">
                  <div className="user-avatar-circle flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-foreground">
                    <UserIcon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="font-heading text-[13px] font-semibold text-foreground">
                    Study Workspace
                  </span>
                </div>
                {currentSubject?.code && (
                  <Badge
                    variant="sky"
                    className="text-[10.5px] rounded-full px-2 py-0.5 shrink-0"
                  >
                    {currentSubject.code}
                  </Badge>
                )}
              </div>

              {/* Gemini API Key Card */}
              <div className="rounded-xl bg-secondary/50 border border-solid border-border/50 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <LockIcon className="h-4 w-4 text-[var(--accent-blue-fg)]" aria-hidden="true" />
                    <span>Gemini API Key</span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium shrink-0",
                      keyConfigured ? "text-[var(--accent-blue-fg)]" : "text-muted-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        keyConfigured ? "bg-[var(--accent-blue-solid)]" : "bg-muted-foreground/60"
                      )}
                    />
                    <span>{keyConfigured ? "Connected" : "Not Set"}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2.5 pt-0.5">
                  <span className="text-xs text-muted-foreground truncate font-mono">
                    {maskedKey || (keyConfigured ? "Saved locally" : "Not configured")}
                  </span>
                  {onOpenStorageSettings && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        onOpenStorageSettings();
                      }}
                      className="h-7 px-2.5 rounded-lg text-[11.5px] font-medium bg-card hover:bg-secondary text-foreground border border-solid border-border shadow-2xs shrink-0"
                    >
                      {keyConfigured ? "Manage" : "Add Key"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Structured Action List with Sliding Hover */}
              <HoverTrack trackId="profile-menu-actions-hover" className="space-y-1">
                {({ hoverProps, renderHoverPill }) => (
                  <>
                    {onOpenCreateSubject && (
                      <Button
                        type="button"
                        variant="unstyled"
                        {...hoverProps("new-subject")}
                        onClick={() => {
                          setAvatarMenuOpen(false);
                          onOpenCreateSubject();
                        }}
                        className="relative flex h-auto w-full items-center justify-start gap-2.5 rounded-xl px-2 py-2 cursor-pointer text-xs font-medium text-foreground"
                      >
                        {renderHoverPill(
                          "new-subject",
                          "pointer-events-none absolute inset-0 z-0 rounded-xl bg-foreground/[0.06] dark:bg-white/[0.08]"
                        )}
                        <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]">
                          <PlusIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="relative z-10">New Subject</span>
                      </Button>
                    )}

                    {onOpenStorageSettings && (
                      <Button
                        type="button"
                        variant="unstyled"
                        {...hoverProps("key-storage")}
                        onClick={() => {
                          setAvatarMenuOpen(false);
                          onOpenStorageSettings();
                        }}
                        className="relative flex h-auto w-full items-center justify-start gap-2.5 rounded-xl px-2 py-2 cursor-pointer text-xs font-medium text-foreground"
                      >
                        {renderHoverPill(
                          "key-storage",
                          "pointer-events-none absolute inset-0 z-0 rounded-xl bg-foreground/[0.06] dark:bg-white/[0.08]"
                        )}
                        <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]">
                          <SlidersIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="relative z-10">Key &amp; Storage</span>
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="unstyled"
                      {...hoverProps("notes-archive")}
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setActiveTab("notes");
                      }}
                      className="relative flex h-auto w-full items-center justify-start gap-2.5 rounded-xl px-2 py-2 cursor-pointer text-xs font-medium text-foreground"
                    >
                      {renderHoverPill(
                        "notes-archive",
                        "pointer-events-none absolute inset-0 z-0 rounded-xl bg-foreground/[0.06] dark:bg-white/[0.08]"
                      )}
                      <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]">
                        <NoteIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="relative z-10">Notes Archive</span>
                    </Button>
                  </>
                )}
              </HoverTrack>

              <div className="h-px bg-border/40 my-1" />

              {/* Dark Mode Switch */}
              <div
                className="flex items-center justify-between gap-3 rounded-xl bg-secondary/45 px-2.5 py-2"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2.5 text-xs font-medium text-foreground">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]">
                    {isDark ? (
                      <MoonIcon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <SunIcon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span>Dark Mode</span>
                </div>
                <Switch
                  checked={isDark}
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                  aria-label="Toggle dark mode"
                />
              </div>
            </MorphMenu>
          </div>
        </div>
      </header>
    </>
  );
});
