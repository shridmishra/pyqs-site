import {
  renderLatexInHtml,
  renderMarkdownWithMath,
  renderInlineMarkdownWithMath,
} from "@/lib/math-utils";
import { FormulaPlaybook } from "@/types";

export interface ParsedPlaybookItem {
  index: number;
  className: string;
  innerHtml: string;
}

export interface ParsedPlaybookStep {
  index: number;
  headingHtml: string;
  items: ParsedPlaybookItem[];
}

export interface PlaybookCustomBlock {
  id: string;
  content: string;
}

export interface PlaybookEdits {
  /** Custom Markdown+LaTeX blocks keyed by `"slot-0"`, `"slot-1"`, ..., or `"item-${stepIdx}-${itemIdx}"` */
  insertedBlocks?: Record<string, PlaybookCustomBlock[]>;
  /** Overridden step headings keyed by step index */
  headingOverrides?: Record<number, string>;
  /** Overridden list item contents keyed by `"${stepIdx}-${itemIdx}"` */
  itemOverrides?: Record<string, string>;
}

export type PlaybookEditsMap = Record<string, PlaybookEdits>;

export function hasPlaybookEdits(edits?: PlaybookEdits): boolean {
  if (!edits) return false;
  const hasInserted =
    !!edits.insertedBlocks &&
    Object.values(edits.insertedBlocks).some((arr) => arr && arr.length > 0);
  const hasHeadings =
    !!edits.headingOverrides && Object.keys(edits.headingOverrides).length > 0;
  const hasItems =
    !!edits.itemOverrides && Object.keys(edits.itemOverrides).length > 0;
  return hasInserted || hasHeadings || hasItems;
}

/**
 * Parses a formula playbook HTML string into structured step headings and bullet items.
 * Handles `<div class="sol-heading">...</div>` followed by `<ul class="sol-list">...</ul>`.
 */
export function parsePlaybookSolution(html: string): ParsedPlaybookStep[] {
  if (!html) return [];

  const steps: ParsedPlaybookStep[] = [];
  const sectionRegex =
    /<div\s+class="sol-heading">([\s\S]*?)<\/div>\s*<ul\s+class="sol-list">([\s\S]*?)<\/ul>/gi;

  let match: RegExpExecArray | null;
  let stepIndex = 0;

  while ((match = sectionRegex.exec(html)) !== null) {
    const headingHtml = match[1].trim();
    const listHtml = match[2];

    const items: ParsedPlaybookItem[] = [];
    const liRegex = /<li(?:\s+class="([^"]*)")?\s*>([\s\S]*?)<\/li>/gi;
    let liMatch: RegExpExecArray | null;
    let itemIndex = 0;

    while ((liMatch = liRegex.exec(listHtml)) !== null) {
      items.push({
        index: itemIndex++,
        className: (liMatch[1] || "").trim(),
        innerHtml: liMatch[2].trim(),
      });
    }

    steps.push({
      index: stepIndex++,
      headingHtml,
      items,
    });
  }

  return steps;
}

/**
 * Converts simple HTML inside a step heading or `<li>` item into clean, editable Markdown + LaTeX.
 * Leaves complex HTML tables intact so tables are never corrupted if edited.
 */
export function htmlFragmentToEditableText(html: string): string {
  if (!html) return "";
  if (/<table\b/i.test(html)) {
    return html.trim();
  }

  let text = html.trim();

  // Convert line breaks to newlines
  text = text.replace(/<br\s*\/?>/gi, "\n");

  // Convert simple bold / emphasis tags to Markdown
  text = text.replace(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**");
  text = text.replace(/<b\b[^>]*>([\s\S]*?)<\/b>/gi, "**$1**");
  text = text.replace(/<em\b[^>]*>([\s\S]*?)<\/em>/gi, "*$1*");

  // Convert common HTML entities (keep math expressions clean)
  text = text
    .replace(/&bull;/gi, "•")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ");

  return text
    .split("\n")
    .map((line) => line.replace(/^[ \t]+/, ""))
    .join("\n")
    .trim();
}

/**
 * Renders an original `<li>` item through `renderLatexInHtml` (preserving `enhanceSolutionHtml`
 * transforms like `sol-sublist`, `sol-eq-line`, `has-item-num`, and `sol-item-final`),
 * returning the resulting className and innerHtml.
 */
export function renderOriginalStepItemHtml(item: ParsedPlaybookItem): {
  className: string;
  innerHtml: string;
} {
  const wrapped = `<li${item.className ? ` class="${item.className}"` : ""}>${item.innerHtml}</li>`;
  const processed = renderLatexInHtml(wrapped).trim();
  const match = processed.match(/^<li(?:\s+class="([^"]*)")?\s*>([\s\S]*)<\/li>$/i);
  if (match) {
    return {
      className: (match[1] || item.className || "").trim(),
      innerHtml: match[2],
    };
  }
  return {
    className: item.className,
    innerHtml: renderLatexInHtml(item.innerHtml),
  };
}

/**
 * Renders an edited heading string (supporting Markdown & inline LaTeX) into safe HTML.
 */
export function renderEditedHeadingHtml(text: string): string {
  if (!text) return "";
  return renderInlineMarkdownWithMath(text);
}

/**
 * Renders an edited step bullet item (Markdown + LaTeX, or HTML if it contains a `<table>`).
 * Unwraps the first outer `<p>...</p>` wrapper so the CSS bullet (`•`) stays aligned on the first line.
 */
export function renderEditedItemHtml(text: string): string {
  if (!text) return "";
  if (/<table\b/i.test(text) || /<div\s+class="sol-table-wrap"/i.test(text)) {
    return renderLatexInHtml(text);
  }

  let rendered = renderMarkdownWithMath(text);

  // Unwrap leading <p ...>...</p> so `.sol-list > li::before` bullet stays inline with line 1
  rendered = rendered.replace(
    /^\s*<p\b[^>]*>([\s\S]*?)<\/p>(\s*)/i,
    (_, inner, trailing) => {
      const hasMoreBlocks = trailing.trim().length > 0;
      return hasMoreBlocks ? `${inner}<br>` : inner;
    }
  );

  // Replace remaining <p> boundaries with clean line breaks inside <li>
  rendered = rendered.replace(/<\/p>\s*<p\b[^>]*>/gi, "<br>");
  rendered = rendered.replace(/<\/?p\b[^>]*>/gi, "");

  return rendered;
}

/**
 * Builds combined searchable text including any user-inserted notes or overrides.
 */
export function getPlaybookSearchableEditsText(edits?: PlaybookEdits): string {
  if (!edits) return "";
  const parts: string[] = [];
  if (edits.headingOverrides) {
    parts.push(...Object.values(edits.headingOverrides));
  }
  if (edits.itemOverrides) {
    parts.push(...Object.values(edits.itemOverrides));
  }
  if (edits.insertedBlocks) {
    for (const blocks of Object.values(edits.insertedBlocks)) {
      for (const b of blocks) {
        parts.push(b.content);
      }
    }
  }
  return parts.join(" ");
}

/**
 * Builds plain text for clipboard copy, incorporating user edits & inserted blocks.
 */
export function buildPlaybookCopyText(
  playbook: FormulaPlaybook,
  edits: PlaybookEdits | undefined,
  stripHtmlFn: (html: string) => string
): string {
  const header = `${playbook.title} (${playbook.repeat_multiplier} | Unit ${playbook.unit})`;
  if (!hasPlaybookEdits(edits)) {
    return `${header}\n\n${stripHtmlFn(playbook.solution)}`;
  }

  const steps = parsePlaybookSolution(playbook.solution);
  if (steps.length === 0) {
    return `${header}\n\n${stripHtmlFn(playbook.solution)}`;
  }

  const lines: string[] = [header, ""];

  const pushBlocks = (slotKey: string) => {
    const blocks = edits?.insertedBlocks?.[slotKey];
    if (blocks && blocks.length > 0) {
      for (const b of blocks) {
        if (b.content.trim()) {
          lines.push(`[Note] ${b.content.trim()}`, "");
        }
      }
    }
  };

  pushBlocks("slot-0");

  steps.forEach((step, stepIdx) => {
    const headingText =
      edits?.headingOverrides?.[stepIdx] ?? stripHtmlFn(step.headingHtml);
    lines.push(headingText);

    step.items.forEach((item, itemIdx) => {
      const itemKey = `${stepIdx}-${itemIdx}`;
      const itemText =
        edits?.itemOverrides?.[itemKey] ?? stripHtmlFn(item.innerHtml);
      lines.push(`• ${itemText}`);
      pushBlocks(`item-${stepIdx}-${itemIdx}`);
    });

    lines.push("");
    pushBlocks(`slot-${stepIdx + 1}`);
  });

  return lines.join("\n").trim();
}
