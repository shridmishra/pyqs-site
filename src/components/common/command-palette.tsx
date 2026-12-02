"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useTheme } from "next-themes";
import { LayoutGroup, motion } from "framer-motion";
import { hoverSpringTransition } from "@/lib/motion";
import {
  MorphDialog,
  MorphDialogTitle,
  MorphDialogDescription,
} from "@/components/ui/morph-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search01Icon,
  Task01Icon,
  FunctionOfXIcon,
  Calendar03Icon,
  Note01Icon,
  Add01Icon,
  Sliders01Icon,
  Sun03Icon,
  Moon02Icon,
  Tick02Icon,
  Cancel01Icon,
} from "@/components/ui/icons";
import {
  Question,
  MasterFormula,
  FormulaPlaybook,
  SubjectOption,
} from "@/types";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  group: "Actions" | "Subjects" | "Formulas" | "Questions";
  title: string;
  keywords?: string;
  inlineMeta?: string;
  badge?: string;
  isActive?: boolean;
  isAccent?: boolean;
  icon: React.ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  morphId?: string;
  onMorphRelease?: () => void;
  subjects: SubjectOption[];
  selectedSubjectId: string;
  onSelectSubject: (id: string) => void;
  activeTab: "checklist" | "formulas" | "timetable" | "notes";
  onSelectTab: (tab: "checklist" | "formulas" | "timetable" | "notes") => void;
  enableFormulas: boolean;
  questions: Question[];
  formulas: MasterFormula[];
  playbooks: FormulaPlaybook[];
  onJumpToQuestion: (questionId: string) => void;
  onJumpToFormula: (target: {
    kind: "formula" | "playbook";
    id: string;
    title: string;
  }) => void;
  onOpenCreateSubject: () => void;
  onOpenStorageSettings: () => void;
}

function stripHtmlPreview(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\$+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function CommandPalette({
  open,
  onOpenChange,
  morphId,
  onMorphRelease,
  subjects,
  selectedSubjectId,
  onSelectSubject,
  activeTab,
  onSelectTab,
  enableFormulas,
  questions,
  formulas,
  playbooks,
  onJumpToQuestion,
  onJumpToFormula,
  onOpenCreateSubject,
  onOpenStorageSettings,
}: CommandPaletteProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark" || resolvedTheme === "dark";

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: CommandItem[] = [];

    const closeAndRun = (fn: () => void) => () => {
      onOpenChange(false);
      fn();
    };

    // 1. Quick Actions & Views
    const actionCandidates: CommandItem[] = [
      {
        id: "action-create-subject",
        group: "Actions",
        title: "Create New Subject",
        keywords: "custom pyq checklist gemini ai new",
        isAccent: true,
        icon: <Add01Icon className="h-4 w-4 text-[var(--accent-blue-fg)]" />,
        onSelect: closeAndRun(onOpenCreateSubject),
      },
      {
        id: "action-storage-settings",
        group: "Actions",
        title: "Key & Storage Settings",
        keywords: "gemini api key model local sync storage",
        icon: <Sliders01Icon className="h-4 w-4" />,
        onSelect: closeAndRun(onOpenStorageSettings),
      },
      {
        id: "action-toggle-theme",
        group: "Actions",
        title: isDark ? "Switch to Light Mode" : "Switch to Dark Mode",
        keywords: "theme appearance dark light toggle",
        icon: isDark ? (
          <Sun03Icon className="h-4 w-4" />
        ) : (
          <Moon02Icon className="h-4 w-4" />
        ),
        onSelect: closeAndRun(() => setTheme(isDark ? "light" : "dark")),
      },
      {
        id: "nav-checklist",
        group: "Actions",
        title: "Go to Checklist",
        keywords: "pyqs filters solutions questions",
        badge: activeTab === "checklist" ? "Current" : undefined,
        isActive: activeTab === "checklist",
        icon: <Task01Icon className="h-4 w-4" />,
        onSelect: closeAndRun(() => onSelectTab("checklist")),
      },
      ...(enableFormulas
        ? [
            {
              id: "nav-formulas",
              group: "Actions" as const,
              title: "Go to Formulas",
              keywords: "master equations repeated playbooks",
              badge: activeTab === "formulas" ? "Current" : undefined,
              isActive: activeTab === "formulas",
              icon: <FunctionOfXIcon className="h-4 w-4" />,
              onSelect: closeAndRun(() => onSelectTab("formulas")),
            },
          ]
        : []),
      {
        id: "nav-timetable",
        group: "Actions",
        title: "Go to Timetable",
        keywords: "exam calendar schedule timeline",
        badge: activeTab === "timetable" ? "Current" : undefined,
        isActive: activeTab === "timetable",
        icon: <Calendar03Icon className="h-4 w-4" />,
        onSelect: closeAndRun(() => onSelectTab("timetable")),
      },
      {
        id: "nav-notes",
        group: "Actions",
        title: "Go to Personal Notes",
        keywords: "scratchpad saved question notes",
        badge: activeTab === "notes" ? "Current" : undefined,
        isActive: activeTab === "notes",
        icon: <Note01Icon className="h-4 w-4" />,
        onSelect: closeAndRun(() => onSelectTab("notes")),
      },
    ];

    for (const item of actionCandidates) {
      if (
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.keywords && item.keywords.includes(q))
      ) {
        list.push(item);
      }
    }

    // 2. Subjects
    for (const sub of subjects) {
      if (
        !q ||
        sub.name.toLowerCase().includes(q) ||
        sub.code.toLowerCase().includes(q) ||
        sub.short_name.toLowerCase().includes(q)
      ) {
        const isCurrent = sub.id === selectedSubjectId;
        list.push({
          id: `subject-${sub.id}`,
          group: "Subjects",
          title: sub.name,
          inlineMeta: sub.code,
          badge: isCurrent ? "Active" : sub.question_count ? `${sub.question_count} Qs` : undefined,
          isActive: isCurrent,
          isAccent: isCurrent,
          icon: isCurrent ? (
            <Tick02Icon className="h-4 w-4 text-[var(--accent-blue-fg)]" />
          ) : (
            <Task01Icon className="h-4 w-4" />
          ),
          onSelect: closeAndRun(() => onSelectSubject(sub.id)),
        });
      }
    }

    // 3. Formulas & Playbooks (shown when searching)
    if (q && enableFormulas) {
      let formulaCount = 0;
      for (const f of formulas) {
        if (formulaCount >= 5) break;
        const text = `${f.title} ${f.notes} ${f.latex_raw}`.toLowerCase();
        if (text.includes(q)) {
          formulaCount++;
          list.push({
            id: `formula-${f.id}`,
            group: "Formulas",
            title: f.title,
            badge: `Unit ${f.unit}`,
            isAccent: true,
            icon: <FunctionOfXIcon className="h-4 w-4 text-[var(--accent-blue-fg)]" />,
            onSelect: closeAndRun(() =>
              onJumpToFormula({ kind: "formula", id: f.id, title: f.title })
            ),
          });
        }
      }

      let pbCount = 0;
      for (const pb of playbooks) {
        if (pbCount >= 4) break;
        const text = `${pb.title} ${pb.summary}`.toLowerCase();
        if (text.includes(q)) {
          pbCount++;
          list.push({
            id: `playbook-${pb.id}`,
            group: "Formulas",
            title: pb.title,
            badge: `${pb.repeat_multiplier} • Unit ${pb.unit}`,
            isAccent: true,
            icon: <FunctionOfXIcon className="h-4 w-4 text-[var(--accent-blue-fg)]" />,
            onSelect: closeAndRun(() =>
              onJumpToFormula({ kind: "playbook", id: pb.id, title: pb.title })
            ),
          });
        }
      }
    }

    // 4. Questions (shown when searching)
    if (q) {
      let qCount = 0;
      for (const item of questions) {
        if (qCount >= 8) break;
        const cleanQ = stripHtmlPreview(item.question);
        const searchable = `${item.q_no} ${cleanQ} ${item.topic} ${item.year} unit ${item.unit}`.toLowerCase();
        if (searchable.includes(q)) {
          qCount++;
          list.push({
            id: `question-${item.id}`,
            group: "Questions",
            title: cleanQ.slice(0, 90) + (cleanQ.length > 90 ? "…" : ""),
            inlineMeta: item.q_no,
            badge: `${item.year} • U${item.unit} • ${item.marks}M`,
            icon: <Task01Icon className="h-4 w-4" />,
            onSelect: closeAndRun(() => onJumpToQuestion(item.id)),
          });
        }
      }
    }

    return list;
  }, [
    query,
    subjects,
    selectedSubjectId,
    activeTab,
    enableFormulas,
    questions,
    formulas,
    playbooks,
    isDark,
    onOpenChange,
    onOpenCreateSubject,
    onOpenStorageSettings,
    onSelectSubject,
    onSelectTab,
    onJumpToQuestion,
    onJumpToFormula,
    setTheme,
  ]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(
      `[data-cmd-index="${selectedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[selectedIndex]?.onSelect();
    }
  };

  // Group items while preserving flat index
  const groupedSections = useMemo(() => {
    const order: CommandItem["group"][] = [
      "Actions",
      "Subjects",
      "Formulas",
      "Questions",
    ];
    const sections: { group: CommandItem["group"]; entries: { item: CommandItem; index: number }[] }[] = [];
    let idx = 0;
    const byGroup = new Map<CommandItem["group"], CommandItem[]>();
    for (const item of items) {
      const arr = byGroup.get(item.group) || [];
      arr.push(item);
      byGroup.set(item.group, arr);
    }
    for (const g of order) {
      const arr = byGroup.get(g);
      if (arr && arr.length > 0) {
        sections.push({
          group: g,
          entries: arr.map((item) => ({ item, index: idx++ })),
        });
      }
    }
    return sections;
  }, [items]);

  return (
    <MorphDialog
      open={open}
      onOpenChange={onOpenChange}
      morphId={morphId}
      onMorphRelease={onMorphRelease}
      hideCloseButton
      ariaLabel="Command Palette"
      className="w-[calc(100vw-2rem)] max-w-xl p-0 gap-0 overflow-hidden rounded-2xl shadow-2xl dark:shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
      onKeyDown={handleKeyDown}
    >
      <MorphDialogTitle className="sr-only">Command Palette</MorphDialogTitle>
      <MorphDialogDescription className="sr-only">
        Quickly search questions, formulas, subjects, and actions
      </MorphDialogDescription>

        {/* Search Header */}
        <div className="relative flex items-center gap-2.5 px-4 py-3 bg-secondary/30 dark:bg-secondary/25">
          <Search01Icon className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, formulas, subjects, or actions..."
            aria-label="Command palette search"
            className="h-8 border-0 bg-transparent px-0 text-[14px] font-heading shadow-none focus-visible:bg-transparent focus-visible:shadow-none focus-visible:ring-0"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setQuery("")}
              className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground shrink-0"
              aria-label="Clear search"
            >
              <Cancel01Icon className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <kbd className="kbd-cap hidden sm:inline-flex shrink-0">ESC</kbd>
          )}
        </div>

        {/* Results */}
        <div
          ref={listRef}
          className="max-h-[58vh] overflow-y-auto px-2.5 py-2.5 space-y-3"
        >
          {groupedSections.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/70 text-muted-foreground">
                <Search01Icon className="h-4 w-4" />
              </div>
              <p className="text-xs font-heading text-muted-foreground">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setQuery("")}
                className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              >
                Clear search
              </Button>
            </div>
          ) : (
            <LayoutGroup id="cmd-palette-results">
              {groupedSections.map((section) => (
                <div key={section.group} className="space-y-1">
                  <div className="px-2.5 pb-0.5 text-[11px] font-heading font-semibold uppercase tracking-[0.04em] text-muted-foreground/70">
                    {section.group}
                  </div>
                  <div className="space-y-0.5">
                    {section.entries.map(({ item, index }) => {
                      const isSelected = index === selectedIndex;
                      return (
                        <Button
                          key={item.id}
                          type="button"
                          variant="unstyled"
                          data-cmd-index={index}
                          onMouseEnter={() => setSelectedIndex(index)}
                          onClick={item.onSelect}
                          className={cn(
                            "relative w-full h-10 justify-between gap-3 px-2.5 rounded-xl text-left font-normal transition-colors",
                            isSelected
                              ? "text-foreground"
                              : "bg-transparent text-foreground/80 hover:text-foreground"
                          )}
                        >
                          {isSelected && (
                            <motion.div
                              layoutId="cmd-palette-active-pill"
                              className="pill-3d-active pointer-events-none absolute inset-0 z-0 rounded-xl bg-secondary dark:bg-filter-active"
                              transition={hoverSpringTransition}
                            />
                          )}
                          <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
                            <span
                              className={cn(
                                "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                                item.isAccent
                                  ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]"
                                  : isSelected
                                    ? "bg-card/90 dark:bg-background/55 text-foreground shadow-2xs"
                                    : "bg-secondary/65 text-muted-foreground"
                              )}
                            >
                              {item.icon}
                            </span>
                            <span className="font-heading text-[13px] font-medium truncate">
                              {item.title}
                            </span>
                          </div>
                          <div className="relative z-10 flex items-center gap-2 shrink-0">
                            {item.inlineMeta && (
                              <span className="hidden sm:inline font-heading text-[11px] text-muted-foreground/75 tabular-nums">
                                {item.inlineMeta}
                              </span>
                            )}
                            {item.badge ? (
                              <Badge
                                variant={
                                  item.group === "Subjects" && item.isActive
                                    ? "sky"
                                    : "subtle"
                                }
                                className="text-[10.5px] px-2 py-0.5 shrink-0"
                              >
                                {item.badge}
                              </Badge>
                            ) : (
                              isSelected && (
                                <kbd className="kbd-cap hidden sm:inline-flex">
                                  ↵
                                </kbd>
                              )
                            )}
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </LayoutGroup>
          )}
        </div>

        {/* Keyboard Hints Footer */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2.5 text-[11px] text-muted-foreground/85 font-heading bg-secondary/35 dark:bg-secondary/25">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-cap">↑↓</kbd>
              <span>Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-cap">↵</kbd>
              <span>Select</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-cap">/</kbd>
              <span>Filter</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-cap">J/K</kbd>
              <span>Questions</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-cap">X</kbd>
              <span>Done</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-cap">S</kbd>
              <span>Star</span>
            </span>
          </div>
        </div>
      </MorphDialog>
  );
}
