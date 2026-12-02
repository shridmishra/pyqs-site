"use client";

import React from "react";
import {
  StarIcon,
  Clock01Icon,
  PencilEdit01Icon,
  ChevronDownIcon,
  MoreHorizontalIcon,
  Copy01Icon,
  Tick02Icon,
  Cancel01Icon,
  Image01Icon,
  RotateCcwIcon,
  Delete02Icon,
} from "@/components/ui/icons";
import { imageFileToCompactDataUrl } from "@/lib/ai/image-cropper";
import { toast } from "@/components/ui/sonner";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { SolutionViewer } from "./solution-viewer";
import { RichMathText } from "@/components/common/math-renderer";
import { StructuredQuestion } from "@/components/common/structured-question";
import { Question } from "@/types";

interface QuestionCardProps {
  question: Question;
  isOpen: boolean;
  onToggleOpen: () => void;
  isCompleted: boolean;
  onToggleComplete: () => void;
  isStarred: boolean;
  onToggleStar: () => void;
  isLater: boolean;
  onToggleLater: () => void;
  personalNote?: string;
  onOpenNotesEditor: () => void;
  repeatYears?: string[];
  repeatMultiplier?: string;
  hasHiddenYears?: boolean;
  isKeyboardFocused?: boolean;
  onAttachScreenshot?: (dataUrl: string | null) => void;
  onRegenerateSolution?: () => Promise<void>;
}

function htmlToPlainText(html: string): string {
  if (!html) return "";
  const prepared = html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/\s+/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, " | ")
    .replace(/<div[^>]*class="[^"]*(?:sol-heading)[^"]*"[^>]*>/gi, "\n\n$&")
    .replace(
      /<div[^>]*class="[^"]*(?:sol-body-text|sol-item-row|sol-item-example|sol-math-block|sol-table-wrap)[^"]*"[^>]*>/gi,
      "\n$&"
    )
    .replace(/<(?:p|li|tr|h[1-6]|blockquote)(?=[\s>])/gi, "\n$&");

  if (typeof document === "undefined") {
    return prepared.replace(/<[^>]+>/g, "").trim();
  }

  const el = document.createElement("div");
  el.innerHTML = prepared;
  const raw = el.textContent || "";

  return raw
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export const QuestionCard = React.memo(
  function QuestionCard({
    question,
    isOpen,
    onToggleOpen,
    isCompleted,
    onToggleComplete,
    isStarred,
    onToggleStar,
    isLater,
    onToggleLater,
    personalNote,
    onOpenNotesEditor,
    repeatYears,
    repeatMultiplier,
    hasHiddenYears = false,
    isKeyboardFocused = false,
    onAttachScreenshot,
    onRegenerateSolution,
  }: QuestionCardProps) {
    const [isFigModalOpen, setIsFigModalOpen] = React.useState(false);
    const [isCopied, setIsCopied] = React.useState(false);
    const [isRegenerating, setIsRegenerating] = React.useState(false);
    const screenshotInputRef = React.useRef<HTMLInputElement>(null);
    const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const [solDiagramPreview, setSolDiagramPreview] = React.useState<{
      src: string;
      caption: string;
    } | null>(null);

    React.useEffect(() => {
      return () => {
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      };
    }, []);

    const handleCopyQA = React.useCallback(
      async (e: React.MouseEvent) => {
        e.stopPropagation();
        const qText = htmlToPlainText(question.question);
        const aText = htmlToPlainText(
          question.formatted_solution || question.solution || ""
        );

        const header = `${question.q_no} (${question.year} | Unit ${question.unit} | ${question.marks}M)`;
        const parts = [`Question — ${header}\n${qText}`];
        if (aText) {
          parts.push(`Answer:\n${aText}`);
        }
        const combined = parts.join("\n\n");

        try {
          await navigator.clipboard.writeText(combined);
          setIsCopied(true);
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(() => setIsCopied(false), 1800);
          toast.success("Copied question & answer", {
            description: `${question.q_no} (${question.year}) copied to clipboard`,
          });
        } catch {
          toast.error("Failed to copy to clipboard");
        }
      },
      [question]
    );

    const sortedRepeatYears = React.useMemo(() => {
      const yrs =
        repeatYears && repeatYears.length > 0
          ? repeatYears
          : question.repeat_years && question.repeat_years.length > 0
          ? question.repeat_years
          : [question.year];
      return Array.from(new Set(yrs.map(String))).sort(
        (a, b) => Number(b) - Number(a)
      );
    }, [repeatYears, question.repeat_years, question.year]);

    const isRepeated = sortedRepeatYears.length > 1;

    const effectiveRepeatMultiplier = React.useMemo(() => {
      if (repeatMultiplier !== undefined) {
        return repeatMultiplier.toLowerCase() !== "1x" ? repeatMultiplier : undefined;
      }
      const mult = question.repeat_multiplier?.toLowerCase();
      if (mult && mult !== "1x") {
        return question.repeat_multiplier;
      }
      if (sortedRepeatYears.length > 1) {
        return `${sortedRepeatYears.length}x`;
      }
      return undefined;
    }, [repeatMultiplier, question.repeat_multiplier, sortedRepeatYears.length]);

    const getYearBadgeVariant = (year: string) => {
      if (year.startsWith("2026")) return "year2025";
      if (year.startsWith("2025")) return "year2025";
      if (year.startsWith("2024")) return "year2024";
      if (year.startsWith("2023")) return "year2023";
      if (year.startsWith("2022")) return "year2022";
      if (year.startsWith("2019")) return "year2019";
      return "secondary";
    };

    const getRepeatBadgeVariant = (rep?: string) => {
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
    };

    const handleScreenshotSelected = async (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !onAttachScreenshot) return;
      try {
        const dataUrl = await imageFileToCompactDataUrl(file);
        onAttachScreenshot(dataUrl);
        toast.success("Attached PYQ screenshot to question.");
      } catch {
        toast.error("Failed to attach image.");
      }
    };

    const handleRegenerateClick = async (e?: React.MouseEvent | Event) => {
      e?.stopPropagation?.();
      if (!onRegenerateSolution || isRegenerating) return;
      setIsRegenerating(true);
      try {
        await onRegenerateSolution();
      } finally {
        setIsRegenerating(false);
      }
    };

    const handleAnswerClick = (e: React.MouseEvent) => {
      // If user selected text (dragged across text to copy/quote), do not close
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        return;
      }

      // If clicked an embedded solution diagram image, open full-size preview instead of collapsing
      const target = e.target as HTMLElement | null;
      if (target) {
        const clickedImg = target.closest(".sol-diagram-img") as HTMLImageElement | null;
        if (clickedImg) {
          e.stopPropagation();
          const box = clickedImg.closest(".sol-diagram-box");
          const captionEl = box?.querySelector(".sol-diagram-caption");
          setSolDiagramPreview({
            src: clickedImg.getAttribute("src") || clickedImg.src,
            caption:
              captionEl?.textContent?.trim() ||
              clickedImg.getAttribute("alt") ||
              "Solution Diagram",
          });
          return;
        }
      }

      // If clicked an interactive button, control, table, math block, diagram container, or code, do not close
      if (
        target &&
        target.closest(
          "button, a, input, textarea, select, [role='button'], .action-island, .action-mobile-dropdown, .action-island-mobile-btn, .sol-table-wrap, .overflow-x-auto, .sol-table, table, .sol-math-block, .sol-diagram-box, img, pre, code"
        )
      ) {
        return;
      }

      onToggleOpen();
    };

    const handleHeaderClick = (e: React.MouseEvent) => {
      // If user selected text (dragged across text to copy/quote), do not toggle
      const selection = typeof window !== "undefined" ? window.getSelection() : null;
      if (selection && selection.toString().trim().length > 0) {
        return;
      }

      // If clicked an interactive button, checkbox, island, or control, do not toggle
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest(
        "button, a, input, textarea, select, [role='checkbox'], .action-island, .action-mobile-dropdown, .action-island-mobile-btn, [data-radix-dropdown-menu-trigger], [data-radix-dropdown-menu-content], [role='menuitem']"
      );
      if (interactive) {
        return;
      }

      const roleButton = target.closest("[role='button']");
      if (roleButton && roleButton !== e.currentTarget) {
        return;
      }

      onToggleOpen();
    };

    return (
      <div
        data-question-id={question.id}
        className={cn(
          "group transition-all duration-200",
          !isOpen && "card-content-visibility"
        )}
      >
      {/* Header Row */}
      <div
        className={cn(
          "surface-card-interactive rounded-xl flex cursor-pointer flex-col gap-2 p-3 sm:p-4",
          isKeyboardFocused && "question-kb-focused"
        )}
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
        <div className="flex items-start justify-between gap-1.5 sm:gap-3">
          {/* Left Metadata Cluster */}
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 sm:gap-1.5 select-none">
            {/* Mark Completed Checkbox */}
            <div
              className="flex items-center shrink-0 mr-0.5 sm:mr-1 p-1 -m-1 cursor-pointer touch-manipulation"
              onClick={(e) => e.stopPropagation()}
            >
              <Checkbox
                checked={isCompleted}
                onCheckedChange={onToggleComplete}
                variant="success"
                title={isCompleted ? "Mark Incomplete" : "Mark as Completed"}
                aria-label={isCompleted ? "Mark Incomplete" : "Mark as Completed"}
              />
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="inline-flex cursor-help"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Badge
                    variant={getYearBadgeVariant(question.year)}
                    className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 shrink-0 select-none cursor-help hover:opacity-90 transition-opacity"
                    title={
                      isRepeated
                        ? `Repeated in: ${sortedRepeatYears.join(", ")}`
                        : `${question.year} Examination Paper (Not repeated)`
                    }
                  >
                    {question.year}
                  </Badge>
                </div>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                align="start"
                className="max-w-[280px] p-2.5"
              >
                {isRepeated ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-foreground/90">
                      <span>Repeated in {sortedRepeatYears.length} Exam Papers</span>
                      {effectiveRepeatMultiplier && (
                        <Badge
                          variant={getRepeatBadgeVariant(effectiveRepeatMultiplier)}
                          className="text-[9.5px] px-1.5 py-0 font-bold"
                        >
                          {effectiveRepeatMultiplier}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {sortedRepeatYears.map((yr) => {
                        const isCurrent = yr === question.year;
                        return (
                          <Badge
                            key={yr}
                            variant={getYearBadgeVariant(yr)}
                            className={cn(
                              "text-[10.5px] px-2 py-0.5 font-medium transition-all",
                              isCurrent &&
                                "ring-1.5 ring-foreground/40 font-bold shadow-2xs"
                            )}
                          >
                            {yr}
                            {isCurrent && (
                              <span className="ml-1 text-[9px] opacity-75">(This)</span>
                            )}
                          </Badge>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      Appeared across {sortedRepeatYears.join(", ")} examination sessions.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground/90">
                      <Badge
                        variant={getYearBadgeVariant(question.year)}
                        className="text-[10.5px] px-1.5 py-0.5 font-bold"
                      >
                        {question.year}
                      </Badge>
                      <span>Examination Paper</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      Appeared only in {question.year} (Not repeated in other papers).
                    </p>
                  </div>
                )}
              </TooltipContent>
            </Tooltip>

            <Badge
              variant="subtle"
              className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 shrink-0"
              title={question.unit_name ? `Unit ${question.unit}: ${question.unit_name}` : `Unit ${question.unit}`}
            >
              Unit {question.unit}
            </Badge>

            <Badge
              variant="subtle"
              className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 shrink-0"
              title={`Format: ${question.type}`}
            >
              {question.type}
            </Badge>

            <Badge
              variant="subtle"
              className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 shrink-0"
              title={`Weightage: ${question.marks}M`}
            >
              {question.marks}M
            </Badge>

            {effectiveRepeatMultiplier && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className="inline-flex cursor-help"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Badge
                      variant={getRepeatBadgeVariant(effectiveRepeatMultiplier)}
                      className="text-[10.5px] sm:text-xs px-1.5 sm:px-2 py-0.5 font-bold shrink-0 cursor-help select-none hover:opacity-90 transition-opacity"
                      title={
                        hasHiddenYears
                          ? `Repeated across: ${sortedRepeatYears.join(", ")} (${effectiveRepeatMultiplier})`
                          : question.rep_frequency
                          ? `Repeated across: ${sortedRepeatYears.join(", ")} (${effectiveRepeatMultiplier})`
                          : `${effectiveRepeatMultiplier} Repeated`
                      }
                    >
                      {effectiveRepeatMultiplier}
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  align="start"
                  className="max-w-[280px] p-2.5"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-foreground/90">
                      <span>Repeated across {sortedRepeatYears.length} Papers</span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {effectiveRepeatMultiplier}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {sortedRepeatYears.map((yr) => {
                        const isCurrent = yr === question.year;
                        return (
                          <Badge
                            key={yr}
                            variant={getYearBadgeVariant(yr)}
                            className={cn(
                              "text-[10.5px] px-2 py-0.5 font-medium transition-all",
                              isCurrent &&
                                "ring-1.5 ring-foreground/40 font-bold shadow-2xs"
                            )}
                          >
                            {yr}
                            {isCurrent && (
                              <span className="ml-1 text-[9px] opacity-75">(This)</span>
                            )}
                          </Badge>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      Frequency:{" "}
                      {hasHiddenYears
                        ? `${sortedRepeatYears.length} active papers`
                        : question.rep_frequency || `${sortedRepeatYears.length} papers`}
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            )}

            {/* Copy Question & Answer Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyQA}
              className={cn(
                "h-5 sm:h-5.5 px-1.5 py-0 gap-1 rounded-md text-[10.5px] sm:text-xs font-medium border-none cursor-pointer shrink-0 select-none active:scale-95 transition-colors",
                isCopied
                  ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] hover:opacity-90"
                  : "text-muted-foreground hover:text-foreground bg-secondary/80 hover:bg-secondary"
              )}
              title="Copy question and answer"
              aria-label="Copy question and answer"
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
          </div>

          {/* Right Action Controls */}
          <div
            className="flex shrink-0 items-center gap-1.5 sm:gap-2 mt-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            {onAttachScreenshot && (
              <input
                ref={screenshotInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleScreenshotSelected}
                className="hidden"
              />
            )}

            {/* Desktop Quick Actions Island (Star, Later, Note, More) */}
            <div
              className="action-island hidden sm:inline-flex"
              role="group"
              aria-label="Question quick actions"
            >
              {/* Star */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onToggleStar}
                className={cn(
                  "action-island-btn",
                  isStarred && "is-active-star"
                )}
                title={isStarred ? "Remove Star" : "Star Question"}
                aria-label="Star question"
              >
                <StarIcon
                  className={cn(
                    "h-3.5 w-3.5",
                    isStarred && "fill-current"
                  )}
                />
              </Button>

              {/* Later */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onToggleLater}
                className={cn(
                  "action-island-btn",
                  isLater && "is-active-later"
                )}
                title={isLater ? "Remove from Later" : "Save for Later"}
                aria-label="Save for later"
              >
                <Clock01Icon className="h-3.5 w-3.5" />
              </Button>

              {/* Note Editor */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onOpenNotesEditor}
                className={cn(
                  "action-island-btn",
                  personalNote && "is-active-note"
                )}
                title={personalNote ? "Edit Personal Note (Saved)" : "Add Personal Note"}
                aria-label="Personal note"
              >
                <PencilEdit01Icon className="h-3.5 w-3.5" />
              </Button>

              {/* Desktop More Tools (Screenshot & AI Regenerate) */}
              {(onAttachScreenshot || onRegenerateSolution) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "action-island-btn relative",
                        isRegenerating && "text-[var(--accent-blue-fg)]"
                      )}
                      title="More question tools"
                      aria-label="More question tools"
                    >
                      {isRegenerating ? (
                        <RotateCcwIcon className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <MoreHorizontalIcon className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52 p-1.5 shadow-xl">
                    {onAttachScreenshot && (
                      <DropdownMenuItem
                        onClick={() => screenshotInputRef.current?.click()}
                        className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                      >
                        <Image01Icon className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {question.figure_image ? "Replace Screenshot" : "Attach Screenshot"}
                        </span>
                      </DropdownMenuItem>
                    )}

                    {onRegenerateSolution && (
                      <DropdownMenuItem
                        disabled={isRegenerating}
                        onClick={(e) => handleRegenerateClick(e)}
                        className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                      >
                        <RotateCcwIcon
                          className={cn(
                            "h-4 w-4 text-muted-foreground",
                            isRegenerating && "animate-spin"
                          )}
                        />
                        <span>
                          {isRegenerating ? "Regenerating..." : "Regenerate AI Answer"}
                        </span>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {/* Mobile Quick Actions (3-Dot Dropdown Menu with Active Indicator Dot) */}
            <div className="action-mobile-dropdown sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "action-island-mobile-btn relative active:scale-95",
                      (isStarred || isLater || personalNote) && "has-active"
                    )}
                    title="Question actions menu"
                    aria-label="More question actions"
                  >
                    <MoreHorizontalIcon className="h-4 w-4" />
                    {(isStarred || isLater || personalNote) && (
                      <span
                        className={cn(
                          "absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full ring-1 ring-card",
                          isStarred
                            ? "bg-[hsl(var(--island-star))]"
                            : "bg-[var(--accent-blue-solid)]"
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 p-1.5 shadow-xl">
                  <DropdownMenuItem
                    onClick={onToggleStar}
                    className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                  >
                    <StarIcon
                      className={cn(
                        "h-4 w-4",
                        isStarred ? "fill-[hsl(var(--island-star))] text-[hsl(var(--island-star))]" : "text-muted-foreground"
                      )}
                    />
                    <span>{isStarred ? "Remove Star" : "Star Question"}</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={onToggleLater}
                    className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                  >
                    <Clock01Icon
                      className={cn(
                        "h-4 w-4",
                        isLater ? "text-[var(--accent-blue-fg)] font-bold" : "text-muted-foreground"
                      )}
                    />
                    <span>{isLater ? "Remove from Later" : "Save for Later"}</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="my-1 bg-border/50" />

                  <DropdownMenuItem
                    onClick={onOpenNotesEditor}
                    className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                  >
                    <PencilEdit01Icon
                      className={cn(
                        "h-4 w-4",
                        personalNote ? "text-[var(--accent-blue-fg)]" : "text-muted-foreground"
                      )}
                    />
                    <span>{personalNote ? "Edit Personal Note" : "Add Personal Note"}</span>
                  </DropdownMenuItem>

                  {(onAttachScreenshot || onRegenerateSolution) && (
                    <>
                      <DropdownMenuSeparator className="my-1 bg-border/50" />
                      {onAttachScreenshot && (
                        <DropdownMenuItem
                          onClick={() => screenshotInputRef.current?.click()}
                          className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                        >
                          <Image01Icon className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {question.figure_image ? "Replace Screenshot" : "Attach Screenshot"}
                          </span>
                        </DropdownMenuItem>
                      )}
                      {onRegenerateSolution && (
                        <DropdownMenuItem
                          disabled={isRegenerating}
                          onClick={(e) => handleRegenerateClick(e)}
                          className="flex items-center gap-2.5 py-2 px-2.5 text-xs font-medium cursor-pointer"
                        >
                          <RotateCcwIcon
                            className={cn(
                              "h-4 w-4 text-muted-foreground",
                              isRegenerating && "animate-spin"
                            )}
                          />
                          <span>
                            {isRegenerating ? "Regenerating..." : "Regenerate AI Answer"}
                          </span>
                        </DropdownMenuItem>
                      )}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Structured Verbatim PYQ Question with Original Paper Figure Thumbnail Beside */}
        <div className="mt-1 flex flex-col md:flex-row items-start justify-between gap-3 select-text">
          <div className="flex-1 min-w-0">
            <StructuredQuestion
              content={question.question}
              qNo={question.q_no}
              isCompleted={isCompleted}
            />
          </div>

          {question.figure_image && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setIsFigModalOpen(true);
              }}
              className="group/fig shrink-0 self-center md:self-start flex flex-col items-center p-1 rounded-lg border border-border/60 bg-card hover:border-foreground/30 hover:shadow-xs transition-all cursor-pointer select-none"
              title="Click to view full-size original question paper diagram"
            >
              <div className="relative overflow-hidden rounded bg-white p-1.5 max-w-[260px] sm:max-w-[320px] md:max-w-[360px]">
                <img
                  src={question.figure_image}
                  alt={question.figure_caption || "Original Question Paper Figure"}
                  className="w-full h-auto max-h-[140px] sm:max-h-[160px] object-contain transition-transform duration-200 group-hover/fig:scale-102"
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>

        {/* View / Hide Answer Affordance Button */}
        <div className="mt-2.5 flex items-center select-none">
          <span
            className={cn(
              "btn-surface-3d font-heading inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-medium transition-all duration-150 select-none cursor-pointer active:scale-[0.98]",
              isOpen
                ? "bg-secondary text-foreground"
                : "text-muted-foreground bg-secondary/70 group-hover:bg-secondary group-hover:text-foreground"
            )}
            onClick={(e) => {
              e.stopPropagation();
              onToggleOpen();
            }}
          >
            <span>{isOpen ? "Hide Answer" : "View Answer"}</span>
            <ChevronDownIcon
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                isOpen && "rotate-180"
              )}
            />
          </span>
        </div>
      </div>

      {/* Expandable Solution & Notes Container (transparent canvas, no background) */}
      {isOpen && (
        <div
          className="answer-reveal bg-transparent shadow-none px-3 py-3.5 sm:px-4 sm:py-4 w-full min-w-0 max-w-full overflow-hidden cursor-pointer"
          onClick={handleAnswerClick}
        >
          <div className="mx-auto w-full max-w-[64rem] min-w-0">
            {/* User's Personal Note Callout (if present) */}
            {personalNote && (
              <div
                className="mb-4 rounded-xl bg-secondary/40 p-3 sm:p-4 min-w-0 max-w-full overflow-hidden cursor-default"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <PencilEdit01Icon className="h-3.5 w-3.5" />
                    My Personal Note
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onOpenNotesEditor}
                    className="h-6 text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    Edit Note
                  </Button>
                </div>
                <div className="text-sm min-w-0 max-w-full overflow-hidden">
                  <RichMathText text={personalNote} />
                </div>
              </div>
            )}

            {/* Formatted Solution View */}
            <div className="space-y-3 min-w-0 max-w-full overflow-hidden">
              <SolutionViewer html={question.formatted_solution || question.solution} />
            </div>
          </div>
        </div>
      )}

      {/* High-Resolution Original Question Paper Diagram Modal - Minimal: Only Image & Question */}
      {question.figure_image && (
        <Dialog open={isFigModalOpen} onOpenChange={setIsFigModalOpen}>
          <DialogContent
            hideCloseButton
            className="max-w-4xl sm:max-w-5xl w-[95vw] p-3 sm:p-5 gap-3 sm:gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <DialogTitle className="sr-only">
              {question.figure_caption || "Original Question Paper Diagram"} - {question.q_no}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Original examination paper diagram for {question.q_no}
            </DialogDescription>

            {/* High-Resolution Image Container with Dedicated Sleek Close Button */}
            <div className="relative flex flex-col items-center justify-center rounded-xl bg-white p-2 sm:p-4 border border-border/60 shadow-xs overflow-hidden">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-neutral-900/80 hover:bg-neutral-900 text-white shadow-md z-20 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-white/20"
                  aria-label="Close modal"
                >
                  <Cancel01Icon className="h-4 w-4" />
                </Button>
              </DialogClose>

              <img
                src={question.figure_image}
                alt={question.figure_caption || "Original Question Paper Diagram"}
                className="w-auto max-h-[72vh] max-w-full object-contain rounded select-none"
              />
            </div>

            {/* Verbatim Question Statement */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm sm:text-base text-foreground bg-secondary/50 rounded-lg p-3 sm:p-4 leading-relaxed select-text font-normal">
              <div>
                <span className="font-semibold text-foreground">{question.q_no}:</span>{" "}
                {question.question}
              </div>
              {onAttachScreenshot && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onAttachScreenshot(null);
                    setIsFigModalOpen(false);
                    toast.info("Removed screenshot from question.");
                  }}
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive shrink-0 self-end sm:self-center"
                >
                  <Delete02Icon className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* High-Resolution Solution Diagram Preview Modal */}
      {solDiagramPreview && (
        <Dialog
          open={!!solDiagramPreview}
          onOpenChange={(open) => {
            if (!open) setSolDiagramPreview(null);
          }}
        >
          <DialogContent
            hideCloseButton
            className="max-w-5xl w-[95vw] p-3 sm:p-5 gap-3 sm:gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <DialogTitle className="sr-only">
              {solDiagramPreview.caption} - {question.q_no}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Detailed solution diagram for {question.q_no}
            </DialogDescription>

            <div className="relative flex flex-col items-center justify-center rounded-xl sol-diagram-preview-surface p-2 sm:p-4 border border-border/60 shadow-xs overflow-hidden">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-foreground/85 hover:bg-foreground text-background shadow-md z-20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  aria-label="Close diagram preview"
                >
                  <Cancel01Icon className="h-4 w-4" />
                </Button>
              </DialogClose>

              <img
                src={solDiagramPreview.src}
                alt={solDiagramPreview.caption}
                className="w-auto max-h-[78vh] max-w-full object-contain rounded select-none"
              />
            </div>

            <div className="text-xs sm:text-sm text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2.5 text-center font-medium">
              {solDiagramPreview.caption}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
},
(prev, next) => {
  return (
    prev.isOpen === next.isOpen &&
    prev.isCompleted === next.isCompleted &&
    prev.isStarred === next.isStarred &&
    prev.isLater === next.isLater &&
    prev.personalNote === next.personalNote &&
    prev.question === next.question
  );
});
