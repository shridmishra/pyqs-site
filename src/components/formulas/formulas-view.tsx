"use client";

import React, { useState, useEffect, useMemo, useDeferredValue, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search01Icon,
  Cancel01Icon,
  RotateCcwIcon,
  Copy01Icon,
  ChevronDownIcon,
  ChevronsDownIcon,
  ChevronsUpIcon,
  Tick02Icon,
  PencilEdit01Icon,
} from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HoverTrack } from "@/components/ui/hover-track";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { MathRenderer, RichMathText } from "@/components/common/math-renderer";
import { PlaybookInlineBody } from "@/components/formulas/playbook-inline-editor";
import { toast } from "@/components/ui/sonner";
import { MasterFormula, FormulaPlaybook } from "@/types";
import {
  PlaybookEdits,
  PlaybookEditsMap,
  hasPlaybookEdits,
  buildPlaybookCopyText,
  getPlaybookSearchableEditsText,
} from "@/lib/playbook-edits";
import { cn } from "@/lib/utils";
import { filterSpringTransition } from "@/lib/motion";
import rawDefaultFormulas from "@/data/formulas.json";

interface FormulasViewProps {
  formulas?: MasterFormula[];
  playbooks?: FormulaPlaybook[];
  unitTitles: Record<string, string>;
  storagePrefix?: string;
  jumpTarget?: { kind: "formula" | "playbook"; id: string; title: string } | null;
  onJumpHandled?: () => void;
}

interface FormulaCardProps {
  formula: MasterFormula;
  unitTitle: string;
  onCopy: (formula: MasterFormula) => void;
}

const FormulaCard = React.memo(function FormulaCard({
  formula,
  unitTitle,
  onCopy,
}: FormulaCardProps) {
  return (
    <Card data-formula-id={formula.id} className="shadow-xs card-content-visibility">
      <CardHeader className="p-3.5 sm:p-5 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mb-1.5">
          <Badge variant="subtle" className="text-xs">
            Unit {formula.unit} &bull; {unitTitle}
          </Badge>
          {formula.frequency && (
            <Badge variant="repeat3x" className="text-xs font-semibold">
              {formula.frequency.replace(/\s*\([^)]*\)/g, "").trim()}
            </Badge>
          )}
        </div>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm sm:text-base font-semibold text-foreground leading-snug">
            {formula.title}
          </CardTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onCopy(formula)}
            className="h-7 w-7 shrink-0 text-muted-foreground/60 hover:text-foreground"
            title="Copy formula LaTeX to clipboard"
            aria-label="Copy formula"
          >
            <Copy01Icon className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-3.5 sm:p-5 pt-1 sm:pt-2 space-y-3">
        {/* Formula Equations Display (Merged with normal card BG, Unified UI) */}
        <div className="space-y-2 py-1 text-center">
          <div className="overflow-x-auto no-scrollbar py-1 text-foreground overscroll-x-contain">
            <MathRenderer
              content={formula.latex_main}
              isDisplay={true}
              className="!bg-transparent !p-0 !m-0 text-foreground"
            />
          </div>

          {formula.latex_sub && (
            <div className="overflow-x-auto no-scrollbar py-1 text-foreground overscroll-x-contain">
              <MathRenderer
                content={formula.latex_sub}
                isDisplay={true}
                className="!bg-transparent !p-0 !m-0 text-foreground"
              />
            </div>
          )}
        </div>

        {/* Parameters Breakdown */}
        {formula.params && formula.params.length > 0 && (
          <div className="mt-3 space-y-1.5 pt-2">
            <span className="font-heading text-[11px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              Parameters &amp; Units:
            </span>
            <div className="grid grid-cols-1 divide-y divide-border/20 text-xs sm:text-[13px]">
              {formula.params.map((p, idx) => (
                <div key={idx} className="flex items-start gap-2.5 py-1.5">
                  <span className="w-9 sm:w-11 shrink-0 font-semibold text-foreground text-left">
                    <MathRenderer content={p.sym} isDisplay={false} />
                  </span>
                  <span className="flex-1 text-left text-muted-foreground leading-relaxed break-words">
                    {p.name}
                  </span>
                  {p.unit && (
                    <span className="shrink-0 self-start text-[11px] sm:text-xs text-muted-foreground/90 bg-secondary px-2 py-0.5 rounded-md font-mono tabular-nums">
                      {p.unit}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Engineering Notes */}
        {formula.notes && (
          <div className="rounded-xl bg-secondary/40 p-3 text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground font-semibold">Notes: </strong>
            {formula.notes}
          </div>
        )}
      </CardContent>
    </Card>
  );
});

function getRepeatBadgeVariant(rep?: string) {
  switch (rep?.toLowerCase()) {
    case "5x":
      return "repeat5x";
    case "4x":
      return "repeat4x";
    case "3x":
      return "repeat3x";
    case "2x":
      return "repeat2x";
    default:
      return "subtle";
  }
}

function getYearBadgeVariant(year: string) {
  if (year.startsWith("2026") || year.startsWith("2025")) return "year2025";
  if (year.startsWith("2024")) return "year2024";
  if (year.startsWith("2023")) return "year2023";
  if (year.startsWith("2022")) return "year2022";
  if (year.startsWith("2019")) return "year2019";
  return "secondary";
}

function stripHtmlToPlainText(html: string): string {
  if (!html) return "";
  const prepared = html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, " | ")
    .replace(/<(?:p|li|tr|div)[^>]*>/gi, "\n");
  if (typeof document === "undefined") {
    return prepared.replace(/<[^>]+>/g, "").trim();
  }
  const el = document.createElement("div");
  el.innerHTML = prepared;
  return (el.textContent || "")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

interface PlaybookCardProps {
  playbook: FormulaPlaybook;
  index: number;
  unitTitle: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  onEnsureOpen: () => void;
  edits?: PlaybookEdits;
  onUpdateEdits: (
    playbookId: string,
    updater: (prev: PlaybookEdits) => PlaybookEdits
  ) => void;
  onResetEdits: (playbookId: string) => void;
}

const PlaybookCard = React.memo(function PlaybookCard({
  playbook,
  index,
  unitTitle,
  isOpen,
  onToggleOpen,
  onEnsureOpen,
  edits,
  onUpdateEdits,
  onResetEdits,
}: PlaybookCardProps) {
  const [isCopied, setIsCopied] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasEdits = hasPlaybookEdits(edits);

  React.useEffect(() => {
    if (!isOpen && isEditing) {
      setIsEditing(false);
    }
  }, [isOpen, isEditing]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyPlaybook = React.useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      const content = buildPlaybookCopyText(
        playbook,
        edits,
        stripHtmlToPlainText
      );
      try {
        await navigator.clipboard.writeText(content);
        setIsCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setIsCopied(false), 1800);
        toast.success("Copied step-by-step formula sheet", {
          description: `Unit ${playbook.unit} • ${playbook.repeat_multiplier}`,
        });
      } catch {
        toast.error("Failed to copy to clipboard");
      }
    },
    [playbook, edits]
  );

  const handleToggleEdit = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isOpen) {
        onEnsureOpen();
        setIsEditing(true);
      } else {
        setIsEditing((prev) => !prev);
      }
    },
    [isOpen, onEnsureOpen]
  );

  const handleHeaderClick = (e: React.MouseEvent) => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea")) return;
    onToggleOpen();
  };

  return (
    <div
      data-playbook-id={playbook.id}
      className={cn(
        "group transition-all duration-200",
        !isOpen && "card-content-visibility"
      )}
    >
      {/* Collapsible Header */}
      <div
        className="surface-card-interactive rounded-xl flex cursor-pointer flex-col gap-2 p-3 sm:p-4"
        onClick={handleHeaderClick}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleOpen();
          }
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 select-none">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 sm:gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="inline-flex cursor-help"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Badge
                    variant={getRepeatBadgeVariant(playbook.repeat_multiplier)}
                    className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 font-bold shrink-0 select-none"
                  >
                    {playbook.repeat_multiplier}
                  </Badge>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" align="start" className="max-w-[260px] p-2.5">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-foreground/90">
                    Appeared in {playbook.years.length} Papers
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {playbook.years.map((yr) => (
                      <Badge
                        key={yr}
                        variant={getYearBadgeVariant(yr)}
                        className="text-[10px] px-1.5 py-0 font-medium"
                      >
                        {yr}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>

            <Badge
              variant="subtle"
              className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 shrink-0"
              title={`Unit ${playbook.unit}: ${unitTitle}`}
            >
              Unit {playbook.unit}
            </Badge>

            {playbook.years.slice(0, 5).map((yr) => (
              <Badge
                key={yr}
                variant={getYearBadgeVariant(yr)}
                className="text-[10px] sm:text-[11px] px-1.5 py-0.5 shrink-0 font-medium"
              >
                {yr}
              </Badge>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyPlaybook}
              className={cn(
                "h-5 sm:h-5.5 px-1.5 py-0 gap-1 rounded-md text-[10.5px] sm:text-xs font-medium border-none cursor-pointer shrink-0 select-none active:scale-95 transition-colors",
                isCopied
                  ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] hover:opacity-90"
                  : "text-muted-foreground hover:text-foreground bg-secondary/80 hover:bg-secondary"
              )}
              title="Copy step-by-step formulas & edge cases"
              aria-label="Copy formula steps"
            >
              {isCopied ? (
                <>
                  <Tick02Icon className="h-3 w-3" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy01Icon className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant={isEditing ? "blue" : "outline"}
              size="sm"
              onClick={handleToggleEdit}
              className={cn(
                "h-5 sm:h-5.5 px-1.5 py-0 gap-1 rounded-md text-[10.5px] sm:text-xs font-medium border-none cursor-pointer shrink-0 select-none active:scale-95 transition-colors",
                isEditing
                  ? ""
                  : hasEdits
                  ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] hover:opacity-90"
                  : "text-muted-foreground hover:text-foreground bg-secondary/80 hover:bg-secondary"
              )}
              title={
                isEditing
                  ? "Finish editing formula steps"
                  : "Edit steps or add text in between steps"
              }
              aria-label={isEditing ? "Finish editing formula" : "Edit formula steps"}
            >
              {isEditing ? (
                <>
                  <Tick02Icon className="h-3 w-3" />
                  <span>Done</span>
                </>
              ) : (
                <>
                  <PencilEdit01Icon className="h-3 w-3" />
                  <span>{hasEdits ? "Edited" : "Edit"}</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Question-Style Title & Scope */}
        <div className="mt-0.5 space-y-1.5 select-text">
          <div className="text-[15.5px] sm:text-base font-semibold text-foreground leading-snug">
            <span className="font-heading text-muted-foreground mr-1.5 tabular-nums">
              {index + 1}.
            </span>
            <RichMathText text={playbook.title} inline />
          </div>
          <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
            <RichMathText text={playbook.summary} inline />
          </p>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] text-muted-foreground/85">
            <span className="font-heading font-semibold uppercase tracking-wider text-[10px] text-muted-foreground/70">
              PYQs:
            </span>
            <span>{playbook.pyq_refs.join(" • ")}</span>
          </div>
        </div>

        {/* Top Toggle Button */}
        <div className="mt-1.5 flex items-center select-none">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onToggleOpen();
            }}
            className={cn(
              "btn-surface-3d font-heading h-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium transition-all duration-150 select-none cursor-pointer active:scale-[0.98]",
              isOpen
                ? "bg-secondary text-foreground hover:bg-secondary"
                : "text-muted-foreground bg-secondary/70 group-hover:bg-secondary group-hover:text-foreground"
            )}
          >
            <span>{isOpen ? "Hide Formula Steps" : "View Formula Steps"}</span>
            <ChevronDownIcon
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                isOpen && "rotate-180"
              )}
            />
          </Button>
        </div>
      </div>

      {/* Expandable Step-by-Step Formula & Edge-Case Body */}
      {isOpen && (
        <div className="answer-reveal bg-transparent shadow-none px-3 py-3.5 sm:px-4 sm:py-4 w-full min-w-0 max-w-full overflow-hidden">
          <div className="mx-auto w-full max-w-[64rem] min-w-0">
            <div className="space-y-3 min-w-0 max-w-full overflow-hidden">
              <PlaybookInlineBody
                playbook={playbook}
                edits={edits}
                isEditing={isEditing}
                onUpdateEdits={onUpdateEdits}
                onResetEdits={onResetEdits}
                onFinishEditing={() => setIsEditing(false)}
              />
            </div>

            <div className="mt-4 pt-1 flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleOpen();
                }}
                className="font-heading h-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium text-muted-foreground bg-secondary/60 hover:bg-secondary hover:text-foreground transition-all duration-150 select-none cursor-pointer active:scale-[0.98]"
                aria-label="Hide formula steps"
              >
                <span>Hide Formula Steps</span>
                <ChevronDownIcon className="h-3.5 w-3.5 rotate-180" />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleToggleEdit}
                className={cn(
                  "font-heading h-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium transition-all duration-150 select-none cursor-pointer active:scale-[0.98]",
                  isEditing
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "text-muted-foreground bg-secondary/60 hover:bg-secondary hover:text-foreground"
                )}
              >
                {isEditing ? (
                  <>
                    <Tick02Icon className="h-3.5 w-3.5" />
                    <span>Done Editing</span>
                  </>
                ) : (
                  <>
                    <PencilEdit01Icon className="h-3.5 w-3.5" />
                    <span>Edit Steps / Add Text</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

function FormulaPlaybooksView({
  playbooks,
  unitTitles,
  storagePrefix = "exam",
  jumpPlaybookId,
  onJumpHandled,
}: {
  playbooks: FormulaPlaybook[];
  unitTitles: Record<string, string>;
  storagePrefix?: string;
  jumpPlaybookId?: string | null;
  onJumpHandled?: () => void;
}) {
  const storageKey = `${storagePrefix}_formula_playbook_edits`;
  const [selectedUnit, setSelectedUnit] = useState<string>("all");
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [editsMap, setEditsMap] = useState<PlaybookEditsMap>({});
  const deferredSearch = useDeferredValue(searchQuery);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!jumpPlaybookId) return;
    setSelectedUnit("all");
    setSelectedTier("all");
    setSearchQuery("");
    setOpenIds((prev) => {
      if (prev.has(jumpPlaybookId)) return prev;
      const next = new Set(prev);
      next.add(jumpPlaybookId);
      return next;
    });
    const timer = window.setTimeout(() => {
      document
        .querySelector(`[data-playbook-id="${CSS.escape(jumpPlaybookId)}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      onJumpHandled?.();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [jumpPlaybookId, onJumpHandled]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setEditsMap(parsed as PlaybookEditsMap);
        }
      }
    } catch (e) {
      console.warn("Failed to load formula playbook edits:", e);
    }
  }, [storageKey]);

  const persistEditsMap = useCallback(
    (nextMap: PlaybookEditsMap) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextMap));
      } catch (e) {
        console.warn("Failed to save formula playbook edits:", e);
      }
    },
    [storageKey]
  );

  const handleUpdateEdits = useCallback(
    (playbookId: string, updater: (prev: PlaybookEdits) => PlaybookEdits) => {
      setEditsMap((prevMap) => {
        const current = prevMap[playbookId] || {};
        const updated = updater(current);
        const nextMap = { ...prevMap };
        if (hasPlaybookEdits(updated)) {
          nextMap[playbookId] = updated;
        } else {
          delete nextMap[playbookId];
        }
        persistEditsMap(nextMap);
        return nextMap;
      });
    },
    [persistEditsMap]
  );

  const handleResetEdits = useCallback(
    (playbookId: string) => {
      setEditsMap((prevMap) => {
        const previousEdits = prevMap[playbookId];
        if (!previousEdits) return prevMap;
        const nextMap = { ...prevMap };
        delete nextMap[playbookId];
        persistEditsMap(nextMap);

        toast.success("Formula steps restored to default", {
          action: {
            label: "Undo",
            onClick: () => {
              setEditsMap((curr) => {
                const restored = { ...curr, [playbookId]: previousEdits };
                persistEditsMap(restored);
                return restored;
              });
            },
          },
        });
        return nextMap;
      });
    },
    [persistEditsMap]
  );

  const filteredPlaybooks = useMemo(() => {
    const q = deferredSearch ? deferredSearch.toLowerCase().trim() : "";
    const tierRank = (rep: string) =>
      rep === "5x" ? 5 : rep === "4x" ? 4 : rep === "3x" ? 3 : 1;

    return playbooks
      .filter((pb) => {
        if (selectedUnit !== "all" && String(pb.unit) !== selectedUnit) {
          return false;
        }
        if (selectedTier !== "all" && pb.repeat_multiplier !== selectedTier) {
          return false;
        }
        if (q) {
          const customText = getPlaybookSearchableEditsText(editsMap[pb.id]);
          const text = `${pb.title} ${pb.summary} ${pb.pyq_refs.join(" ")} ${pb.solution} ${customText}`.toLowerCase();
          if (!text.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const rankDiff = tierRank(b.repeat_multiplier) - tierRank(a.repeat_multiplier);
        if (rankDiff !== 0) return rankDiff;
        return a.unit - b.unit;
      });
  }, [playbooks, selectedUnit, selectedTier, deferredSearch, editsMap]);

  const allExpanded =
    filteredPlaybooks.length > 0 &&
    filteredPlaybooks.every((pb) => openIds.has(pb.id));

  const toggleOpen = useCallback((id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const ensureOpen = useCallback((id: string) => {
    setOpenIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handleToggleExpandAll = useCallback(() => {
    setOpenIds((prev) => {
      const everyOpen =
        filteredPlaybooks.length > 0 &&
        filteredPlaybooks.every((pb) => prev.has(pb.id));
      if (everyOpen) return new Set();
      return new Set(filteredPlaybooks.map((pb) => pb.id));
    });
  }, [filteredPlaybooks]);

  const handleReset = useCallback(() => {
    setSelectedUnit("all");
    setSelectedTier("all");
    setSearchQuery("");
    toast.info("Formula filters reset");
  }, []);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Control Panel */}
      <div className="surface-card rounded-2xl p-3 sm:p-4 space-y-3">
        {/* Top Row: Search, Counter, Expand All, Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search01Icon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder="Search repeated topics, formulas, steps, edge cases..."
              aria-label="Search repeated formula playbooks"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  if (searchQuery) setSearchQuery("");
                  else e.currentTarget.blur();
                }
              }}
              className="font-heading h-9 rounded-xl border-0 bg-secondary/50 pl-9 pr-8 text-xs sm:text-[13px] shadow-2xs transition-all hover:bg-secondary/70 focus:bg-secondary/90"
            />
            {searchQuery ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 h-6 w-6 -translate-y-1/2 rounded-md text-muted-foreground hover:text-foreground"
                title="Clear search"
                aria-label="Clear search"
              >
                <Cancel01Icon className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <kbd className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[10px] font-heading font-medium text-muted-foreground/75 bg-card/80">
                /
              </kbd>
            )}
          </div>

          <Badge
            variant="subtle"
            className="font-heading h-9 shrink-0 rounded-xl bg-secondary/70 px-2.5 sm:px-3 text-xs font-medium tabular-nums text-foreground whitespace-nowrap"
          >
            {filteredPlaybooks.length === playbooks.length
              ? `${playbooks.length} repeated topics`
              : `${filteredPlaybooks.length} / ${playbooks.length}`}
          </Badge>

          {filteredPlaybooks.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleToggleExpandAll}
              className="font-heading h-9 shrink-0 gap-1.5 rounded-xl bg-secondary/60 px-2.5 sm:px-3 text-xs font-medium text-foreground hover:bg-secondary"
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
          )}

          {(selectedUnit !== "all" || selectedTier !== "all" || searchQuery) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="font-heading h-9 shrink-0 gap-1 rounded-xl px-2.5 sm:px-3 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          )}
        </div>

        {/* Filter Pills Row: Unit & Repeat Tier */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-12 shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Unit
            </span>
            <HoverTrack
              trackId="playbooks-unit-hover"
              className="track-3d-recessed no-scrollbar inline-flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg bg-secondary/70 dark:bg-secondary/50 p-0.5 overscroll-x-contain"
            >
              {({ hoverProps, renderHoverPill }) =>
                ["all", "1", "2", "3", "4", "5"].map((u) => {
                  const isActive = selectedUnit === u;
                  return (
                    <Button
                      key={u}
                      {...hoverProps(u)}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedUnit(u)}
                      className={cn(
                        "relative font-heading h-7 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium select-none transition-colors hover:bg-transparent dark:hover:bg-transparent",
                        isActive
                          ? "text-foreground dark:text-filter-active-foreground font-semibold bg-transparent"
                          : "bg-transparent text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="playbooks-unit-pill"
                          className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-md bg-card text-foreground dark:bg-filter-active dark:text-filter-active-foreground"
                          transition={filterSpringTransition}
                        />
                      )}
                      {renderHoverPill(
                        u,
                        "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                      )}
                      <span className="relative z-10">
                        {u === "all" ? "All" : `Unit ${u}`}
                      </span>
                    </Button>
                  );
                })
              }
            </HoverTrack>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading w-12 shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
              Repeat
            </span>
            <HoverTrack
              trackId="playbooks-tier-hover"
              className="track-3d-recessed no-scrollbar inline-flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg bg-secondary/70 dark:bg-secondary/50 p-0.5 overscroll-x-contain"
            >
              {({ hoverProps, renderHoverPill }) =>
                ["all", "5x", "4x", "3x"].map((tier) => {
                  const isActive = selectedTier === tier;
                  return (
                    <Button
                      key={tier}
                      {...hoverProps(tier)}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedTier(tier)}
                      className={cn(
                        "relative font-heading h-7 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium select-none transition-colors hover:bg-transparent dark:hover:bg-transparent",
                        isActive
                          ? "text-foreground dark:text-filter-active-foreground font-semibold bg-transparent"
                          : "bg-transparent text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="playbooks-tier-pill"
                          className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-md bg-card text-foreground dark:bg-filter-active dark:text-filter-active-foreground"
                          transition={filterSpringTransition}
                        />
                      )}
                      {renderHoverPill(
                        tier,
                        "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                      )}
                      <span className="relative z-10">
                        {tier === "all" ? "All" : tier}
                      </span>
                    </Button>
                  );
                })
              }
            </HoverTrack>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredPlaybooks.length === 0 && (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            No repeated formula playbooks match your filters
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleReset}
            className="mt-3 text-xs"
          >
            Reset Filters
          </Button>
        </div>
      )}

      {/* Checklist-Style Collapsible Repeated Topics List */}
      <div className="space-y-3">
        {filteredPlaybooks.map((pb, idx) => (
          <PlaybookCard
            key={pb.id}
            playbook={pb}
            index={idx}
            unitTitle={unitTitles[String(pb.unit)] || pb.unit_name || `Unit ${pb.unit}`}
            isOpen={openIds.has(pb.id)}
            onToggleOpen={() => toggleOpen(pb.id)}
            onEnsureOpen={() => ensureOpen(pb.id)}
            edits={editsMap[pb.id]}
            onUpdateEdits={handleUpdateEdits}
            onResetEdits={handleResetEdits}
          />
        ))}
      </div>
    </div>
  );
}

export function FormulasView({
  formulas = (rawDefaultFormulas as MasterFormula[]),
  playbooks,
  unitTitles,
  storagePrefix = "exam",
  jumpTarget,
  onJumpHandled,
}: FormulasViewProps) {
  const [selectedUnit, setSelectedUnit] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [subView, setSubView] = useState<"formulas" | "playbooks">("formulas");
  const deferredSearch = useDeferredValue(searchQuery);
  const formulaSearchRef = useRef<HTMLInputElement>(null);

  const hasFormulas = formulas && formulas.length > 0;
  const hasPlaybooks = Boolean(playbooks && playbooks.length > 0);

  useEffect(() => {
    if (!hasFormulas || subView === "playbooks") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        formulaSearchRef.current?.focus();
        formulaSearchRef.current?.select();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasFormulas, subView]);

  useEffect(() => {
    if (!jumpTarget) return;
    if (jumpTarget.kind === "playbook" && hasPlaybooks) {
      setSubView("playbooks");
      return;
    }
    if (jumpTarget.kind === "formula") {
      setSubView("formulas");
      setSelectedUnit("all");
      setSearchQuery("");
      const timer = window.setTimeout(() => {
        document
          .querySelector(`[data-formula-id="${CSS.escape(jumpTarget.id)}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
        onJumpHandled?.();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [jumpTarget, hasPlaybooks, onJumpHandled]);

  const unitList = useMemo(() => {
    const uSet = new Set<string>(Object.keys(unitTitles || {}));
    formulas.forEach((f) => {
      if (f.unit) uSet.add(String(f.unit));
    });
    return ["all", ...Array.from(uSet).sort((a, b) => Number(a) - Number(b))];
  }, [unitTitles, formulas]);

  const filteredFormulas = useMemo(() => {
    const q = deferredSearch ? deferredSearch.toLowerCase().trim() : "";
    return formulas.filter((f) => {
      // Unit filter
      if (selectedUnit !== "all" && String(f.unit) !== selectedUnit) {
        return false;
      }

      // Search filter
      if (q) {
        const text =
          `${f.title} ${f.notes} ${f.latex_raw} ${f.params.map((p) => `${p.sym} ${p.name}`).join(" ")}`.toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });
  }, [formulas, selectedUnit, deferredSearch]);

  const handleReset = useCallback(() => {
    setSelectedUnit("all");
    setSearchQuery("");
    toast.info("Formula filters reset");
  }, []);

  const handleCopyFormula = useCallback((formula: MasterFormula) => {
    const textToCopy = `${formula.title}\n${formula.latex_main}${
      formula.latex_sub ? `\n${formula.latex_sub}` : ""
    }`;
    navigator.clipboard.writeText(textToCopy);
    toast.success("Formula copied to clipboard", {
      description: formula.title,
    });
  }, []);

  if (hasPlaybooks && (!hasFormulas || subView === "playbooks")) {
    return (
      <div className="space-y-4">
        {hasFormulas && (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setSubView("formulas")}
              className="h-7 px-3 text-xs"
            >
              Master Formulas ({formulas.length})
            </Button>
            <Button
              type="button"
              size="sm"
              variant="blue"
              onClick={() => setSubView("playbooks")}
              className="h-7 px-3 text-xs"
            >
              Playbooks ({playbooks!.length})
            </Button>
          </div>
        )}
        <FormulaPlaybooksView
          playbooks={playbooks!}
          unitTitles={unitTitles}
          storagePrefix={storagePrefix}
          jumpPlaybookId={jumpTarget?.kind === "playbook" ? jumpTarget.id : null}
          onJumpHandled={onJumpHandled}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-heading text-lg sm:text-xl font-bold tracking-tight text-foreground">
          Master Formulas
        </h1>
        {hasPlaybooks && (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="blue"
              onClick={() => setSubView("formulas")}
              className="h-7 px-3 text-xs"
            >
              Master Formulas ({formulas.length})
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setSubView("playbooks")}
              className="h-7 px-3 text-xs"
            >
              Playbooks ({playbooks!.length})
            </Button>
          </div>
        )}
      </div>

      {/* Refined Minimal Control Bar */}
      <div className="surface-card flex flex-col gap-3 rounded-2xl p-3 sm:p-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Unit Pills Segmented Control */}
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-heading w-10 shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground/80 select-none">
            Unit
          </span>
          <HoverTrack
            trackId="formulas-unit-hover"
            className="track-3d-recessed no-scrollbar inline-flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg bg-secondary/70 dark:bg-secondary/50 p-0.5 overscroll-x-contain"
          >
            {({ hoverProps, renderHoverPill }) =>
              unitList.map((u) => {
                const isActive = selectedUnit === u;
                return (
                  <Button
                    key={u}
                    {...hoverProps(u)}
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedUnit(u)}
                    className={cn(
                      "relative font-heading h-7 shrink-0 whitespace-nowrap rounded-md px-2.5 text-xs font-medium select-none transition-colors hover:bg-transparent dark:hover:bg-transparent",
                      isActive
                        ? "text-foreground dark:text-filter-active-foreground font-semibold bg-transparent"
                        : "bg-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="formulas-unit-pill"
                        className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-md bg-card text-foreground dark:bg-filter-active dark:text-filter-active-foreground"
                        transition={filterSpringTransition}
                      />
                    )}
                    {renderHoverPill(
                      u,
                      "pointer-events-none absolute inset-0 z-[2] rounded-md bg-foreground/[0.05] dark:bg-white/[0.07]"
                    )}
                    <span className="relative z-10">
                      {u === "all" ? "All" : `Unit ${u}`}
                    </span>
                  </Button>
                );
              })
            }
          </HoverTrack>
        </div>

        {/* Right: Counter & Search */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56 md:w-64">
            <Search01Icon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={formulaSearchRef}
              type="text"
              placeholder="Search..."
              aria-label="Search formulas"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  if (searchQuery) setSearchQuery("");
                  else e.currentTarget.blur();
                }
              }}
              className="font-heading h-9 rounded-xl border-0 bg-secondary/50 pl-9 pr-8 text-xs sm:text-[13px] shadow-2xs transition-all hover:bg-secondary/70 focus:bg-secondary/90"
            />
            {searchQuery ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 h-6 w-6 -translate-y-1/2 rounded-md text-muted-foreground hover:text-foreground"
                title="Clear search"
                aria-label="Clear search"
              >
                <Cancel01Icon className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <kbd className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[10px] font-heading font-medium text-muted-foreground/75 bg-card/80">
                /
              </kbd>
            )}
          </div>

          <Badge
            variant="subtle"
            className="font-heading h-9 shrink-0 rounded-xl bg-secondary/70 px-2.5 sm:px-3 text-xs font-medium tabular-nums text-foreground whitespace-nowrap"
          >
            {filteredFormulas.length === formulas.length
              ? `${formulas.length} formulas`
              : `${filteredFormulas.length} / ${formulas.length}`}
          </Badge>

          {(selectedUnit !== "all" || searchQuery) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="font-heading h-9 shrink-0 gap-1 rounded-xl px-2.5 sm:px-3 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>

      {/* Zero match empty state */}
      {filteredFormulas.length === 0 && (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            No formulas match your filters
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleReset}
            className="mt-3 text-xs"
          >
            Reset Filters
          </Button>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
        {filteredFormulas.map((formula) => (
          <FormulaCard
            key={formula.id}
            formula={formula}
            unitTitle={unitTitles[String(formula.unit)] || `Unit ${formula.unit}`}
            onCopy={handleCopyFormula}
          />
        ))}
      </div>
    </div>
  );
}
