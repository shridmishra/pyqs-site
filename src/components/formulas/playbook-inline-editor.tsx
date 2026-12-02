"use client";

import React, { useState, useMemo } from "react";
import {
  Add01Icon,
  Delete02Icon,
  PencilEdit01Icon,
  RotateCcwIcon,
  Tick02Icon,
  ViewIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RichMathText } from "@/components/common/math-renderer";
import { SolutionViewer } from "@/components/checklist/solution-viewer";
import { renderLatexInHtml } from "@/lib/math-utils";
import {
  PlaybookEdits,
  PlaybookCustomBlock,
  hasPlaybookEdits,
  htmlFragmentToEditableText,
  parsePlaybookSolution,
  renderEditedHeadingHtml,
  renderEditedItemHtml,
  renderOriginalStepItemHtml,
} from "@/lib/playbook-edits";
import { FormulaPlaybook } from "@/types";
import { cn } from "@/lib/utils";

interface InlineNoteComposerProps {
  initialValue?: string;
  placeholder?: string;
  submitLabel?: string;
  onSave: (value: string) => void;
  onCancel: () => void;
  onRevert?: () => void;
  revertLabel?: string;
}

function InlineNoteComposer({
  initialValue = "",
  placeholder = "Add text, note, or formula ($...$ or $$...$$)...",
  submitLabel = "Save",
  onSave,
  onCancel,
  onRevert,
  revertLabel = "Revert",
}: InlineNoteComposerProps) {
  const [value, setValue] = useState(initialValue);
  const [showPreview, setShowPreview] = useState(false);

  const handleSave = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <div
      className="rounded-xl bg-secondary/45 p-3 space-y-2.5 cursor-default"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-heading text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Markdown &amp; LaTeX ($...$, $$...$$)
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview((p) => !p)}
            className={cn(
              "h-6 px-2 text-[11px] gap-1 rounded-md",
              showPreview
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ViewIcon className="h-3 w-3" />
            <span>{showPreview ? "Edit" : "Preview"}</span>
          </Button>
        </div>
      </div>

      {showPreview ? (
        <div className="min-h-[84px] rounded-lg bg-card/80 p-3 text-sm">
          {value.trim() ? (
            <RichMathText text={value} />
          ) : (
            <span className="text-xs text-muted-foreground">
              Nothing to preview yet.
            </span>
          )}
        </div>
      ) : (
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              handleSave();
            } else if (e.key === "Escape") {
              e.preventDefault();
              onCancel();
            }
          }}
          placeholder={placeholder}
          autoFocus
          className="min-h-[88px] bg-card/80 text-sm leading-relaxed"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {onRevert && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRevert}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
            >
              <RotateCcwIcon className="h-3 w-3" />
              <span>{revertLabel}</span>
            </Button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!value.trim()}
            onClick={handleSave}
            className="h-7 px-3 text-xs gap-1"
          >
            <Tick02Icon className="h-3 w-3" />
            <span>{submitLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

interface CustomNoteBlockProps {
  block: PlaybookCustomBlock;
  isEditing: boolean;
  isEditingThisBlock: boolean;
  onStartEdit: () => void;
  onSaveEdit: (newText: string) => void;
  onCancelEdit: () => void;
  onDelete: () => void;
}

function CustomNoteBlock({
  block,
  isEditing,
  isEditingThisBlock,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: CustomNoteBlockProps) {
  if (isEditing && isEditingThisBlock) {
    return (
      <InlineNoteComposer
        initialValue={block.content}
        submitLabel="Update"
        onSave={onSaveEdit}
        onCancel={onCancelEdit}
      />
    );
  }

  return (
    <div
      className={cn(
        "group/note relative rounded-xl bg-secondary/45 px-3.5 py-2.5 my-2.5 min-w-0 max-w-full overflow-hidden",
        isEditing && "ring-1 ring-border/40"
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 text-sm">
          <RichMathText text={block.content} />
        </div>
        {isEditing && (
          <div className="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onStartEdit}
              className="h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-card/70"
              title="Edit note"
              aria-label="Edit note"
            >
              <PencilEdit01Icon className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDelete}
              className="h-6 w-6 rounded-md text-muted-foreground hover:text-destructive hover:bg-card/70"
              title="Delete note"
              aria-label="Delete note"
            >
              <Delete02Icon className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface SlotInsertionRowProps {
  slotKey: string;
  buttonLabel: string;
  blocks: PlaybookCustomBlock[];
  isEditing: boolean;
  activeComposerKey: string | null;
  editingBlockId: string | null;
  onOpenComposer: (slotKey: string) => void;
  onCloseComposer: () => void;
  onAddBlock: (slotKey: string, text: string) => void;
  onStartEditBlock: (blockId: string) => void;
  onSaveEditBlock: (slotKey: string, blockId: string, text: string) => void;
  onCancelEditBlock: () => void;
  onDeleteBlock: (slotKey: string, blockId: string) => void;
  compact?: boolean;
}

function SlotInsertionRow({
  slotKey,
  buttonLabel,
  blocks,
  isEditing,
  activeComposerKey,
  editingBlockId,
  onOpenComposer,
  onCloseComposer,
  onAddBlock,
  onStartEditBlock,
  onSaveEditBlock,
  onCancelEditBlock,
  onDeleteBlock,
  compact = false,
}: SlotInsertionRowProps) {
  const isComposingHere = isEditing && activeComposerKey === slotKey;

  if (!isEditing && blocks.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "space-y-2",
        compact ? "mt-2" : "my-2"
      )}
      onClick={(e) => e.stopPropagation()}
    >
      {blocks.map((block) => (
        <CustomNoteBlock
          key={block.id}
          block={block}
          isEditing={isEditing}
          isEditingThisBlock={editingBlockId === block.id}
          onStartEdit={() => onStartEditBlock(block.id)}
          onSaveEdit={(newText) => onSaveEditBlock(slotKey, block.id, newText)}
          onCancelEdit={onCancelEditBlock}
          onDelete={() => onDeleteBlock(slotKey, block.id)}
        />
      ))}

      {isEditing && (
        isComposingHere ? (
          <InlineNoteComposer
            submitLabel="Add Text"
            placeholder="Write your note, memory trick, or formula ($...$ or $$...$$)..."
            onSave={(text) => onAddBlock(slotKey, text)}
            onCancel={onCloseComposer}
          />
        ) : (
          <div className="flex items-center gap-2 py-0.5">
            <div className="h-px flex-1 bg-border/40" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenComposer(slotKey)}
              className="font-heading h-6 px-2.5 gap-1 rounded-full bg-secondary/60 hover:bg-secondary text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Add01Icon className="h-3 w-3" />
              <span>{buttonLabel}</span>
            </Button>
            <div className="h-px flex-1 bg-border/40" />
          </div>
        )
      )}
    </div>
  );
}

interface PlaybookInlineBodyProps {
  playbook: FormulaPlaybook;
  edits?: PlaybookEdits;
  isEditing: boolean;
  onUpdateEdits: (
    playbookId: string,
    updater: (prev: PlaybookEdits) => PlaybookEdits
  ) => void;
  onResetEdits: (playbookId: string) => void;
  onFinishEditing: () => void;
}

export const PlaybookInlineBody = React.memo(function PlaybookInlineBody({
  playbook,
  edits,
  isEditing,
  onUpdateEdits,
  onResetEdits,
  onFinishEditing,
}: PlaybookInlineBodyProps) {
  const [activeComposerKey, setActiveComposerKey] = useState<string | null>(null);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editingHeadingIdx, setEditingHeadingIdx] = useState<number | null>(null);
  const [headingDraft, setHeadingDraft] = useState("");
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);

  const hasEdits = hasPlaybookEdits(edits);
  const steps = useMemo(
    () => parsePlaybookSolution(playbook.solution),
    [playbook.solution]
  );

  // Fast path: untouched playbook in read-only mode
  if (!isEditing && !hasEdits) {
    return <SolutionViewer html={playbook.solution} />;
  }

  // Fallback if solution HTML did not match expected heading/list pattern
  if (steps.length === 0) {
    return <SolutionViewer html={playbook.solution} />;
  }

  const handleOpenComposer = (slotKey: string) => {
    setEditingBlockId(null);
    setEditingHeadingIdx(null);
    setEditingItemKey(null);
    setActiveComposerKey(slotKey);
  };

  const handleAddBlock = (slotKey: string, text: string) => {
    const newBlock: PlaybookCustomBlock = {
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      content: text,
    };
    onUpdateEdits(playbook.id, (prev) => ({
      ...prev,
      insertedBlocks: {
        ...(prev.insertedBlocks || {}),
        [slotKey]: [...(prev.insertedBlocks?.[slotKey] || []), newBlock],
      },
    }));
    setActiveComposerKey(null);
  };

  const handleSaveEditBlock = (
    slotKey: string,
    blockId: string,
    newText: string
  ) => {
    onUpdateEdits(playbook.id, (prev) => {
      const existing = prev.insertedBlocks?.[slotKey] || [];
      return {
        ...prev,
        insertedBlocks: {
          ...(prev.insertedBlocks || {}),
          [slotKey]: existing.map((b) =>
            b.id === blockId ? { ...b, content: newText } : b
          ),
        },
      };
    });
    setEditingBlockId(null);
  };

  const handleDeleteBlock = (slotKey: string, blockId: string) => {
    onUpdateEdits(playbook.id, (prev) => {
      const nextBlocks = { ...(prev.insertedBlocks || {}) };
      const filtered = (nextBlocks[slotKey] || []).filter(
        (b) => b.id !== blockId
      );
      if (filtered.length === 0) {
        delete nextBlocks[slotKey];
      } else {
        nextBlocks[slotKey] = filtered;
      }
      return {
        ...prev,
        insertedBlocks: nextBlocks,
      };
    });
    if (editingBlockId === blockId) {
      setEditingBlockId(null);
    }
  };

  const handleStartEditHeading = (stepIdx: number, rawHtml: string) => {
    setActiveComposerKey(null);
    setEditingBlockId(null);
    setEditingItemKey(null);
    const currentOverride = edits?.headingOverrides?.[stepIdx];
    setHeadingDraft(
      currentOverride ?? htmlFragmentToEditableText(rawHtml)
    );
    setEditingHeadingIdx(stepIdx);
  };

  const handleSaveHeading = (stepIdx: number) => {
    const trimmed = headingDraft.trim();
    if (!trimmed) return;
    onUpdateEdits(playbook.id, (prev) => ({
      ...prev,
      headingOverrides: {
        ...(prev.headingOverrides || {}),
        [stepIdx]: trimmed,
      },
    }));
    setEditingHeadingIdx(null);
  };

  const handleRevertHeading = (stepIdx: number) => {
    onUpdateEdits(playbook.id, (prev) => {
      const nextHeadings = { ...(prev.headingOverrides || {}) };
      delete nextHeadings[stepIdx];
      return {
        ...prev,
        headingOverrides: nextHeadings,
      };
    });
    setEditingHeadingIdx(null);
  };

  const handleSaveItem = (itemKey: string, newText: string) => {
    onUpdateEdits(playbook.id, (prev) => ({
      ...prev,
      itemOverrides: {
        ...(prev.itemOverrides || {}),
        [itemKey]: newText,
      },
    }));
    setEditingItemKey(null);
  };

  const handleRevertItem = (itemKey: string) => {
    onUpdateEdits(playbook.id, (prev) => {
      const nextItems = { ...(prev.itemOverrides || {}) };
      delete nextItems[itemKey];
      return {
        ...prev,
        itemOverrides: nextItems,
      };
    });
    setEditingItemKey(null);
  };

  const insertedBlocksMap = edits?.insertedBlocks || {};

  return (
    <div className="space-y-3">
      {/* Inline Edit Mode Toolbar */}
      {isEditing && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 text-xs text-foreground">
            <PencilEdit01Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="font-heading font-semibold">Inline Edit Mode</span>
            <span className="hidden sm:inline text-muted-foreground">
              &bull; Add notes between steps or edit any step ($LaTeX$ supported)
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {hasEdits && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setActiveComposerKey(null);
                  setEditingBlockId(null);
                  setEditingHeadingIdx(null);
                  setEditingItemKey(null);
                  onResetEdits(playbook.id);
                }}
                className="h-7 px-2.5 text-xs text-muted-foreground hover:text-destructive gap-1"
              >
                <RotateCcwIcon className="h-3 w-3" />
                <span>Reset All</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={onFinishEditing}
              className="h-7 px-3 text-xs gap-1"
            >
              <Tick02Icon className="h-3 w-3" />
              <span>Done</span>
            </Button>
          </div>
        </div>
      )}

      <div className="answer-content solution-viewer w-full min-w-0 max-w-[64rem] mx-auto space-y-3">
        {/* Slot before Step 1 */}
        <SlotInsertionRow
          slotKey="slot-0"
          buttonLabel="Add text before Step 1"
          blocks={insertedBlocksMap["slot-0"] || []}
          isEditing={isEditing}
          activeComposerKey={activeComposerKey}
          editingBlockId={editingBlockId}
          onOpenComposer={handleOpenComposer}
          onCloseComposer={() => setActiveComposerKey(null)}
          onAddBlock={handleAddBlock}
          onStartEditBlock={(id) => {
            setActiveComposerKey(null);
            setEditingBlockId(id);
          }}
          onSaveEditBlock={handleSaveEditBlock}
          onCancelEditBlock={() => setEditingBlockId(null)}
          onDeleteBlock={handleDeleteBlock}
        />

        {steps.map((step, stepIdx) => {
          const headingOverride = edits?.headingOverrides?.[stepIdx];
          const renderedHeadingHtml = headingOverride
            ? renderEditedHeadingHtml(headingOverride)
            : renderLatexInHtml(step.headingHtml);
          const afterSlotKey = `slot-${stepIdx + 1}`;
          const isLastStep = stepIdx === steps.length - 1;
          const afterSlotLabel = isLastStep
            ? `Add text after Step ${stepIdx + 1}`
            : `Add text between Step ${stepIdx + 1} & Step ${stepIdx + 2}`;

          return (
            <React.Fragment key={step.index}>
              {/* Step Heading */}
              {isEditing && editingHeadingIdx === stepIdx ? (
                <div
                  className="rounded-xl bg-secondary/45 p-2.5 space-y-2 my-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Input
                    value={headingDraft}
                    onChange={(e) => setHeadingDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveHeading(stepIdx);
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        setEditingHeadingIdx(null);
                      }
                    }}
                    autoFocus
                    className="h-8 bg-card/80 text-sm font-semibold"
                    aria-label={`Edit Step ${stepIdx + 1} heading`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      {headingOverride !== undefined && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevertHeading(stepIdx)}
                          className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground gap-1"
                        >
                          <RotateCcwIcon className="h-3 w-3" />
                          <span>Revert</span>
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingHeadingIdx(null)}
                        className="h-6 px-2 text-[11px]"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={!headingDraft.trim()}
                        onClick={() => handleSaveHeading(stepIdx)}
                        className="h-6 px-2.5 text-[11px] gap-1"
                      >
                        <Tick02Icon className="h-3 w-3" />
                        <span>Save</span>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={cn(
                    "sol-heading",
                    isEditing && "!flex items-center justify-between gap-2"
                  )}
                >
                  <span
                    className="min-w-0 flex-1"
                    dangerouslySetInnerHTML={{ __html: renderedHeadingHtml }}
                  />
                  {isEditing && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartEditHeading(stepIdx, step.headingHtml);
                      }}
                      className="h-6 px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground bg-secondary/50 hover:bg-secondary shrink-0 gap-1"
                      title="Edit step heading"
                    >
                      <PencilEdit01Icon className="h-3 w-3" />
                      <span>Edit</span>
                    </Button>
                  )}
                </div>
              )}

              {/* Step Bullet List */}
              <ul className="sol-list">
                {step.items.map((item) => {
                  const itemKey = `${stepIdx}-${item.index}`;
                  const itemSlotKey = `item-${stepIdx}-${item.index}`;
                  const itemOverride = edits?.itemOverrides?.[itemKey];
                  const itemBlocks = insertedBlocksMap[itemSlotKey] || [];
                  const isEditingThisItem =
                    isEditing && editingItemKey === itemKey;

                  let liClassName = item.className;
                  let renderedItemHtml: string;

                  if (itemOverride !== undefined) {
                    renderedItemHtml = renderEditedItemHtml(itemOverride);
                  } else {
                    const processed = renderOriginalStepItemHtml(item);
                    liClassName = processed.className;
                    renderedItemHtml = processed.innerHtml;
                  }

                  return (
                    <li key={item.index} className={liClassName || undefined}>
                      {isEditingThisItem ? (
                        <InlineNoteComposer
                          initialValue={
                            itemOverride ??
                            htmlFragmentToEditableText(item.innerHtml)
                          }
                          submitLabel="Save Step"
                          onSave={(text) => handleSaveItem(itemKey, text)}
                          onCancel={() => setEditingItemKey(null)}
                          onRevert={
                            itemOverride !== undefined
                              ? () => handleRevertItem(itemKey)
                              : undefined
                          }
                          revertLabel="Restore Original"
                        />
                      ) : (
                        <>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: renderedItemHtml,
                            }}
                          />
                          {isEditing && (
                            <span
                              className="mt-1.5 flex flex-wrap items-center gap-1.5 select-none"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setActiveComposerKey(null);
                                  setEditingBlockId(null);
                                  setEditingHeadingIdx(null);
                                  setEditingItemKey(itemKey);
                                }}
                                className="h-6 px-2 gap-1 rounded-md bg-secondary/50 hover:bg-secondary text-[11px] font-medium text-muted-foreground hover:text-foreground"
                              >
                                <PencilEdit01Icon className="h-3 w-3" />
                                <span>Edit Point</span>
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenComposer(itemSlotKey)}
                                className="h-6 px-2 gap-1 rounded-md bg-secondary/50 hover:bg-secondary text-[11px] font-medium text-muted-foreground hover:text-foreground"
                              >
                                <Add01Icon className="h-3 w-3" />
                                <span>Add text below</span>
                              </Button>
                            </span>
                          )}
                        </>
                      )}

                      {/* Custom notes inserted directly below this point */}
                      {(itemBlocks.length > 0 ||
                        (isEditing && activeComposerKey === itemSlotKey)) && (
                        <SlotInsertionRow
                          slotKey={itemSlotKey}
                          buttonLabel="Add text below"
                          blocks={itemBlocks}
                          isEditing={isEditing}
                          activeComposerKey={activeComposerKey}
                          editingBlockId={editingBlockId}
                          onOpenComposer={handleOpenComposer}
                          onCloseComposer={() => setActiveComposerKey(null)}
                          onAddBlock={handleAddBlock}
                          onStartEditBlock={(id) => {
                            setActiveComposerKey(null);
                            setEditingBlockId(id);
                          }}
                          onSaveEditBlock={handleSaveEditBlock}
                          onCancelEditBlock={() => setEditingBlockId(null)}
                          onDeleteBlock={handleDeleteBlock}
                          compact
                        />
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Slot between this step and the next step (or after the last step) */}
              <SlotInsertionRow
                slotKey={afterSlotKey}
                buttonLabel={afterSlotLabel}
                blocks={insertedBlocksMap[afterSlotKey] || []}
                isEditing={isEditing}
                activeComposerKey={activeComposerKey}
                editingBlockId={editingBlockId}
                onOpenComposer={handleOpenComposer}
                onCloseComposer={() => setActiveComposerKey(null)}
                onAddBlock={handleAddBlock}
                onStartEditBlock={(id) => {
                  setActiveComposerKey(null);
                  setEditingBlockId(id);
                }}
                onSaveEditBlock={handleSaveEditBlock}
                onCancelEditBlock={() => setEditingBlockId(null)}
                onDeleteBlock={handleDeleteBlock}
              />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
});
