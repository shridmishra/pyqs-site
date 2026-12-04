"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MorphDialog,
  MorphDialogTitle,
} from "@/components/ui/morph-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  CpuIcon,
  Lock01Icon,
  Image01Icon,
  FunctionOfXIcon,
  File01Icon,
  Upload01Icon,
  Add01Icon,
  Cancel01Icon,
  ArrowRight01Icon,
  ChevronLeftIcon,
  Tick02Icon,
  Delete02Icon,
  ViewIcon,
} from "@/components/ui/icons";
import { toast } from "@/components/ui/sonner";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_INTELLIGENCE_LEVEL,
  GEMINI_MODEL_OPTIONS,
  GeminiModelOption,
  STORAGE_KEYS,
} from "@/lib/constants";
import { fileToPyqAttachment } from "@/lib/ai/image-cropper";
import { formatGeminiError, isExcludedModel, listAvailableGeminiModels } from "@/lib/ai/gemini-client";
import {
  appendPaperToSubjectWithGemini,
  generateCustomSubjectWithGemini,
} from "@/lib/ai/subject-generator";
import { saveSubjectToIdb, syncSingleSubjectToFolder } from "@/lib/storage";
import {
  GenerationModeOption,
  GenerationProgress,
  IntelligenceLevel,
  PyqFileAttachment,
  PyqPaperBatch,
  SolutionStyleOption,
  SubjectDataset,
  SubjectGenerationConfig,
} from "@/types";
import { cn } from "@/lib/utils";

interface SubjectBuilderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  morphId?: string;
  onMorphRelease?: () => void;
  mode: "create" | "append";
  existingDataset?: SubjectDataset | null;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  preferredModel: string;
  onPreferredModelChange: (model: string) => void;
  intelligence: IntelligenceLevel;
  onIntelligenceChange: (level: IntelligenceLevel) => void;
  availableModels?: GeminiModelOption[];
  onAvailableModelsChange?: (models: GeminiModelOption[]) => void;
  onSubjectReady: (dataset: SubjectDataset) => void;
}

const MARKING_SCHEMES = [
  "Auto-detect",
  "2M / 7M",
  "2M / 5M / 10M",
  "3M / 4M / 7M",
  "1M / 5M / 10M",
] as const;

const SOLUTION_STYLES: Array<{
  id: SolutionStyleOption;
  label: string;
}> = [
  { id: "detailed", label: "Step-by-Step" },
  { id: "concise", label: "Concise 2M/7M" },
  { id: "code", label: "Code + Big-O" },
];

function createEmptyBatch(year: string): PyqPaperBatch {
  return {
    id: `batch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    year,
    rawText: "",
    files: [],
  };
}

function parseCodeAndShortTag(raw: string, fallbackName: string): {
  code: string;
  shortName: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      code: "CUSTOM",
      shortName: fallbackName.trim().slice(0, 14) || "Custom",
    };
  }
  const parts = trimmed.split(/[•|,/]+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { code: parts[0], shortName: parts[1] };
  }
  return { code: trimmed, shortName: trimmed };
}

export function SubjectBuilderDialog({
  open,
  onOpenChange,
  morphId,
  onMorphRelease,
  mode,
  existingDataset,
  apiKey,
  onApiKeyChange,
  preferredModel,
  onPreferredModelChange,
  intelligence,
  onIntelligenceChange,
  availableModels,
  onAvailableModelsChange,
  onSubjectReady,
}: SubjectBuilderDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(mode === "append" ? 2 : 1);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

  // Subject Identity (Labels above inputs)
  const [subjectName, setSubjectName] = useState("");
  const [codeTagInput, setCodeTagInput] = useState("");

  // Pre-PYQ Template Options
  const [enableScreenshots, setEnableScreenshots] = useState(true);
  const [enableFormulas, setEnableFormulas] = useState(true);
  const [markingScheme, setMarkingScheme] = useState<string>("Auto-detect");
  const [solutionStyle, setSolutionStyle] = useState<SolutionStyleOption>("detailed");
  const [generationMode, setGenerationMode] = useState<GenerationModeOption>("full");
  const [model, setModel] = useState(preferredModel || DEFAULT_GEMINI_MODEL);
  const [level, setLevel] = useState<IntelligenceLevel>(
    intelligence || DEFAULT_INTELLIGENCE_LEVEL
  );
  const [modelList, setModelList] = useState<GeminiModelOption[]>(
    availableModels && availableModels.length > 0
      ? availableModels
      : GEMINI_MODEL_OPTIONS
  );

  // PYQ Paper Batches
  const [batches, setBatches] = useState<PyqPaperBatch[]>([createEmptyBatch("2025")]);
  const [activeBatchId, setActiveBatchId] = useState<string>("");

  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<GenerationProgress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;

    let active = true;
    const initialKey = apiKey;
    const validInitialModel =
      preferredModel && !isExcludedModel(preferredModel)
        ? preferredModel
        : DEFAULT_GEMINI_MODEL;

    setDraftKey(initialKey);
    setModel(validInitialModel);
    setLevel(intelligence || DEFAULT_INTELLIGENCE_LEVEL);
    setErrorMsg(null);
    setProgress(null);

    const filterFour = (list: GeminiModelOption[]) =>
      list.filter((m) => !isExcludedModel(m.id)).slice(0, 4);

    if (availableModels && availableModels.length > 0) {
      const filtered = filterFour(availableModels);
      setModelList(filtered.length > 0 ? filtered : GEMINI_MODEL_OPTIONS);
    } else {
      setModelList(GEMINI_MODEL_OPTIONS);
    }

    if (mode === "append" && existingDataset) {
      setStep(2);
      const nextYear = String(new Date().getFullYear());
      const fresh = createEmptyBatch(nextYear);
      setBatches([fresh]);
      setActiveBatchId(fresh.id);
    } else {
      setStep(1);
      const b1 = createEmptyBatch("2025");
      setBatches([b1]);
      setActiveBatchId(b1.id);
    }

    // Defer live model refresh until after dialog open morph finishes cleanly
    const timer = window.setTimeout(() => {
      if (!active || !initialKey.trim()) return;
      listAvailableGeminiModels(initialKey)
        .then((liveModels) => {
          const trimmedModels = filterFour(liveModels);
          if (!active || trimmedModels.length === 0) return;
          setModelList(trimmedModels);
          onAvailableModelsChange?.(trimmedModels);
          localStorage.setItem(
            STORAGE_KEYS.GEMINI_MODELS_CACHE,
            JSON.stringify(trimmedModels)
          );
          localStorage.setItem(
            STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT,
            String(Date.now())
          );
          if (!trimmedModels.some((m) => m.id === validInitialModel)) {
            const preferred =
              trimmedModels.find((m) => m.id === DEFAULT_GEMINI_MODEL)?.id ||
              trimmedModels[0].id;
            setModel(preferred);
            onPreferredModelChange(preferred);
            localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, preferred);
          }
        })
        .catch(() => {});
    }, 240);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    open,
    mode,
    existingDataset,
    apiKey,
    preferredModel,
    intelligence,
    availableModels,
    onAvailableModelsChange,
    onPreferredModelChange,
  ]);

  const handleFilesSelected = async (batchId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const converted: PyqFileAttachment[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
        toast.error(`Unsupported file: ${file.name}. Use PDF, PNG, JPG, or WebP.`);
        continue;
      }
      try {
        const attachment = await fileToPyqAttachment(file);
        converted.push(attachment);
      } catch {
        toast.error(`Failed to read ${file.name}`);
      }
    }

    if (converted.length > 0) {
      setBatches((prev) =>
        prev.map((b) =>
          b.id === batchId ? { ...b, files: [...b.files, ...converted] } : b
        )
      );
    }
  };

  const handlePasteInBatch = async (
    batchId: string,
    e: React.ClipboardEvent<HTMLElement>
  ) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const imageFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) imageFiles.push(file);
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault();
      const dt = new DataTransfer();
      imageFiles.forEach((f) => dt.items.add(f));
      await handleFilesSelected(batchId, dt.files);
      toast.success(`Attached ${imageFiles.length} pasted screenshot(s)`);
    }
  };

  const handleStartGeneration = async () => {
    const keyToUse = draftKey.trim() || apiKey.trim();
    if (!keyToUse) {
      toast.error("Paste your Gemini API key first.");
      return;
    }
    if (keyToUse !== apiKey) {
      onApiKeyChange(keyToUse);
      localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, keyToUse);
    }
    if (model !== preferredModel) {
      onPreferredModelChange(model);
      localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, model);
    }
    if (level !== intelligence) {
      onIntelligenceChange(level);
      localStorage.setItem(STORAGE_KEYS.GEMINI_INTELLIGENCE, level);
    }

    const nonEmptyBatches = batches.filter(
      (b) => b.rawText.trim().length > 0 || b.files.length > 0
    );
    if (nonEmptyBatches.length === 0) {
      toast.error("Paste PYQ text or upload at least one PDF/screenshot.");
      return;
    }

    setStep(3);
    setIsGenerating(true);
    setErrorMsg(null);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let result: SubjectDataset;

      if (mode === "append" && existingDataset) {
        result = await appendPaperToSubjectWithGemini({
          apiKey: keyToUse,
          existing: existingDataset,
          batch: nonEmptyBatches[0],
          model,
          generateSolutions: generationMode === "full",
          onProgress: setProgress,
          signal: controller.signal,
        });
      } else {
        const { code, shortName } = parseCodeAndShortTag(codeTagInput, subjectName);
        const config: SubjectGenerationConfig = {
          enableScreenshots,
          enableFormulas,
          markingScheme,
          solutionStyle,
          generationMode,
          intelligence: level,
          model,
        };

        result = await generateCustomSubjectWithGemini({
          apiKey: keyToUse,
          subjectName: subjectName.trim() || "Custom Subject",
          shortName,
          subjectCode: code,
          branch: "Custom",
          batches: nonEmptyBatches,
          config,
          onProgress: setProgress,
          signal: controller.signal,
        });
      }

      await saveSubjectToIdb(result);
      await syncSingleSubjectToFolder(result);

      toast.success(
        mode === "append"
          ? `Added ${nonEmptyBatches[0].year} paper to "${result.subject.name}"`
          : `Created "${result.subject.name}" (${result.questions.length} Qs)`
      );
      onSubjectReady(result);
      onOpenChange(false);
    } catch (err) {
      const msg = formatGeminiError(err);
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const progressPct =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.current / progress.total) * 100))
      : progress?.stage === "saving"
      ? 100
      : 25;

  const stepItems =
    mode === "create"
      ? [
          { num: 1 as const, label: "Template", activeBg: "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]" },
          { num: 2 as const, label: "Add PYQs", activeBg: "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]" },
          { num: 3 as const, label: "Build", activeBg: "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]" },
        ]
      : [
          { num: 2 as const, label: "Add Paper", activeBg: "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]" },
          { num: 3 as const, label: "Build", activeBg: "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)]" },
        ];

  return (
    <MorphDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && isGenerating) {
          abortRef.current?.abort();
        }
        onOpenChange(next);
      }}
      morphId={morphId}
      onMorphRelease={onMorphRelease}
      ariaLabel={mode === "append" && existingDataset ? `Add Paper — ${existingDataset.subject.short_name}` : "New Subject"}
      className="w-[95vw] max-w-3xl h-[620px] max-h-[88vh] p-0 gap-0 overflow-hidden flex flex-col"
    >
      {/* Clean Top Step Navbar */}
      <header className="shrink-0 px-6 py-3.5 border-b border-border/50 flex flex-wrap items-center justify-between gap-3 pr-12 bg-secondary/35">
        <div className="flex items-center gap-2">
          <CpuIcon className="h-4 w-4 text-[var(--accent-blue-fg)]" />
          <MorphDialogTitle className="font-heading text-base font-semibold text-foreground truncate">
            {mode === "append" && existingDataset
              ? `Add Paper — ${existingDataset.subject.short_name}`
              : "New Subject"}
          </MorphDialogTitle>
        </div>

          <nav className="flex items-center gap-1.5" aria-label="Subject Creation Steps">
            {stepItems.map((item, i) => {
              const isActive = step === item.num;
              const isClickable =
                !isGenerating &&
                item.num !== 3 &&
                !(item.num === 2 && mode === "create" && !subjectName.trim());

              return (
                <React.Fragment key={item.num}>
                  {i > 0 && (
                    <ArrowRight01Icon className="h-3.5 w-3.5 text-foreground/40 shrink-0" />
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!isClickable && !isActive}
                    onClick={() => isClickable && setStep(item.num)}
                    className={cn(
                      "h-8 px-3.5 rounded-full text-xs gap-2 transition-all",
                      isActive
                        ? `${item.activeBg} font-semibold shadow-2xs`
                        : "bg-secondary/80 text-foreground/75 hover:text-foreground"
                    )}
                  >
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-card/85 text-[10px] font-bold">
                      {step > item.num ? <Tick02Icon className="h-2.5 w-2.5" /> : i + 1}
                    </span>
                    <span>{item.label}</span>
                  </Button>
                </React.Fragment>
              );
            })}
          </nav>
        </header>

        {/* Scrollable Body (Constant height & spacious alignment) */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {step === 1 && mode === "create" && (
            <>
              {/* Group 1: Top Inputs (API Key + Subject Name + Code aligned flush) */}
              <div className="space-y-4">
                {!apiKey && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="builder-gemini-key"
                        className="text-xs font-semibold text-foreground flex items-center gap-1.5"
                      >
                        <Lock01Icon className="h-3.5 w-3.5 text-[var(--accent-blue-fg)]" />
                        <span>Gemini API Key</span>
                      </label>
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[var(--accent-blue-fg)] underline underline-offset-2"
                      >
                        Get free key
                      </a>
                    </div>
                    <div className="relative">
                      <Input
                        id="builder-gemini-key"
                        type={showKey ? "text" : "password"}
                        value={draftKey}
                        onChange={(e) => setDraftKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="h-10 pr-10 rounded-xl bg-secondary border border-border/70 text-sm text-foreground placeholder:text-foreground/45 focus-visible:bg-secondary"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowKey((s) => !s)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-foreground/70 hover:text-foreground"
                        aria-label={showKey ? "Hide API key" : "Show API key"}
                      >
                        <ViewIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="builder-subject-name"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Subject Name
                    </label>
                    <Input
                      id="builder-subject-name"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder="e.g. Operating Systems"
                      className="h-10 rounded-xl bg-secondary border border-border/70 text-sm text-foreground placeholder:text-foreground/45 focus-visible:bg-secondary"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="builder-subject-code"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Subject Code
                    </label>
                    <Input
                      id="builder-subject-code"
                      value={codeTagInput}
                      onChange={(e) => setCodeTagInput(e.target.value)}
                      placeholder="e.g. CS-301 • OS"
                      className="h-10 rounded-xl bg-secondary border border-border/70 text-sm text-foreground placeholder:text-foreground/45 focus-visible:bg-secondary"
                    />
                  </div>
                </div>
              </div>

              {/* Group 2: PYQ Screenshots & Formulas Tab Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/45 border border-border/40 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <Image01Icon className="h-4 w-4 text-[var(--accent-blue-fg)]" />
                    <span>PYQ Screenshots</span>
                  </div>
                  <Switch
                    checked={enableScreenshots}
                    onCheckedChange={setEnableScreenshots}
                    aria-label="Toggle PYQ question screenshots"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/45 border border-border/40 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <FunctionOfXIcon className="h-4 w-4 text-[var(--accent-blue-fg)]" />
                    <span>Formulas Tab</span>
                  </div>
                  <Switch
                    checked={enableFormulas}
                    onCheckedChange={setEnableFormulas}
                    aria-label="Toggle formulas tab"
                  />
                </div>
              </div>

              {/* Group 3: Clean Left-Aligned Selection Panel */}
              <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 space-y-3">
                {/* Output */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <span className="text-xs font-semibold text-foreground shrink-0 sm:w-24">
                    Output
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setGenerationMode("full")}
                      className={cn(
                        "h-8 px-3.5 rounded-full text-xs",
                        generationMode === "full"
                          ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                          : "bg-card text-foreground/80 hover:text-foreground"
                      )}
                    >
                      Questions + AI Solutions
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setGenerationMode("extract_only")}
                      className={cn(
                        "h-8 px-3.5 rounded-full text-xs",
                        generationMode === "extract_only"
                          ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                          : "bg-card text-foreground/80 hover:text-foreground"
                      )}
                    >
                      Questions Only
                    </Button>
                  </div>
                </div>

                {/* Style */}
                {generationMode === "full" && (
                  <>
                    <div className="h-px bg-border/40" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                      <span className="text-xs font-semibold text-foreground shrink-0 sm:w-24">
                        Style
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {SOLUTION_STYLES.map((st) => (
                          <Button
                            key={st.id}
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setSolutionStyle(st.id)}
                            className={cn(
                              "h-8 px-3 rounded-full text-xs",
                              solutionStyle === st.id
                                ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                                : "bg-card text-foreground/80 hover:text-foreground"
                            )}
                          >
                            {st.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div className="h-px bg-border/40" />

                {/* Marks */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <span className="text-xs font-semibold text-foreground shrink-0 sm:w-24">
                    Marks
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MARKING_SCHEMES.map((ms) => (
                      <Button
                        key={ms}
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setMarkingScheme(ms)}
                        className={cn(
                          "h-8 px-3 rounded-full text-xs",
                          markingScheme === ms
                            ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                            : "bg-card text-foreground/80 hover:text-foreground"
                        )}
                      >
                        {ms}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-border/40" />

                {/* Model */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <span className="text-xs font-semibold text-foreground shrink-0 sm:w-24">
                    Model
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {modelList.slice(0, 4).map((m) => (
                      <Button
                        key={m.id}
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setModel(m.id)}
                        className={cn(
                          "h-8 px-3 rounded-full text-xs",
                          model === m.id
                            ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                            : "bg-card text-foreground/80 hover:text-foreground"
                        )}
                      >
                        {m.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-border/40" />

                {/* Intelligence (Low vs High) */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <span className="text-xs font-semibold text-foreground shrink-0 sm:w-24">
                    Intelligence
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setLevel("low")}
                      className={cn(
                        "h-8 px-3.5 rounded-full text-xs",
                        level === "low"
                          ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                          : "bg-card text-foreground/80 hover:text-foreground"
                      )}
                    >
                      Low (Fast)
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setLevel("high")}
                      className={cn(
                        "h-8 px-3.5 rounded-full text-xs",
                        level === "high"
                          ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                          : "bg-card text-foreground/80 hover:text-foreground"
                      )}
                    >
                      High (Deep)
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {mode === "append" && !apiKey && (
                <div className="rounded-2xl bg-[var(--accent-blue-bg)]/45 p-3.5 space-y-1.5">
                  <label
                    htmlFor="append-gemini-key"
                    className="text-xs font-semibold text-foreground block"
                  >
                    Gemini API Key
                  </label>
                  <Input
                    id="append-gemini-key"
                    type="password"
                    value={draftKey}
                    onChange={(e) => setDraftKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="h-10 rounded-xl bg-secondary border border-border/70 text-sm text-foreground placeholder:text-foreground/45"
                  />
                </div>
              )}

              {mode === "append" && (
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-secondary/45 border border-border/40 px-4 py-3">
                  <span className="text-xs font-semibold text-foreground">
                    Generate AI solutions for new questions
                  </span>
                  <Switch
                    checked={generationMode === "full"}
                    onCheckedChange={(c) => setGenerationMode(c ? "full" : "extract_only")}
                  />
                </div>
              )}

              {batches.map((batch, idx) => (
                <div
                  key={batch.id}
                  onPaste={(e) => handlePasteInBatch(batch.id, e)}
                  className="rounded-2xl bg-secondary/50 border border-border/45 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="sky" className="text-xs rounded-full px-2.5">
                        Paper {idx + 1}
                      </Badge>
                      <Input
                        value={batch.year}
                        onChange={(e) =>
                          setBatches((prev) =>
                            prev.map((b) =>
                              b.id === batch.id ? { ...b, year: e.target.value } : b
                            )
                          )
                        }
                        placeholder="Year"
                        className="h-7 w-24 bg-card border border-border/60 text-xs font-semibold rounded-full text-center"
                        aria-label="Exam year"
                      />
                    </div>
                    {batches.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setBatches((prev) => prev.filter((b) => b.id !== batch.id))
                        }
                        className="h-7 px-2 text-xs text-foreground/70 hover:text-destructive"
                      >
                        <Delete02Icon className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>

                  <Textarea
                    value={batch.rawText}
                    onChange={(e) =>
                      setBatches((prev) =>
                        prev.map((b) =>
                          b.id === batch.id ? { ...b, rawText: e.target.value } : b
                        )
                      )
                    }
                    placeholder={`Paste ${batch.year} questions here, or upload PDFs / paste screenshots (Ctrl+V)...`}
                    className="min-h-[110px] bg-card border border-border/60 text-sm rounded-xl text-foreground placeholder:text-foreground/45"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActiveBatchId(batch.id);
                        fileInputRef.current?.click();
                      }}
                      className="h-8 px-3.5 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs"
                    >
                      <Upload01Icon className="h-3.5 w-3.5" />
                      <span>Upload PDF / Images</span>
                    </Button>
                  </div>

                  {batch.files.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {batch.files.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center gap-2 rounded-xl bg-card px-2.5 py-1.5 text-xs shadow-2xs"
                        >
                          {f.previewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={f.previewUrl}
                              alt={f.name}
                              className="h-7 w-7 rounded object-cover"
                            />
                          ) : (
                            <File01Icon className="h-4 w-4 text-foreground/70" />
                          )}
                          <span className="max-w-[160px] truncate text-foreground">
                            {f.name}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setBatches((prev) =>
                                prev.map((b) =>
                                  b.id === batch.id
                                    ? {
                                        ...b,
                                        files: b.files.filter((x) => x.id !== f.id),
                                      }
                                    : b
                                )
                              )
                            }
                            className="h-5 w-5 text-foreground/70 hover:text-destructive"
                            aria-label="Remove file"
                          >
                            <Cancel01Icon className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <Input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf,image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  if (activeBatchId) {
                    handleFilesSelected(activeBatchId, e.target.files);
                  }
                  e.target.value = "";
                }}
                className="hidden"
              />

              {mode === "create" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const lastYear = Number(batches[batches.length - 1]?.year);
                    const nextYear = Number.isFinite(lastYear)
                      ? String(lastYear - 1)
                      : "2024";
                    setBatches((prev) => [...prev, createEmptyBatch(nextYear)]);
                  }}
                  className="h-8 px-3.5 rounded-full text-xs bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] hover:opacity-90"
                >
                  <Add01Icon className="h-3.5 w-3.5" />
                  <span>Add Another Year</span>
                </Button>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="h-full flex flex-col justify-center">
              <div className="rounded-2xl bg-[var(--accent-blue-bg)]/45 p-6 space-y-3.5">
                <div className="flex items-center justify-between text-sm font-semibold text-foreground">
                  <span className="capitalize">
                    {errorMsg
                      ? "Paused"
                      : progress?.stage || "Starting Gemini..."}
                  </span>
                  {!errorMsg && <span>{progressPct}%</span>}
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn(
                      "h-full transition-all duration-300 rounded-full",
                      errorMsg
                        ? "bg-destructive"
                        : "bg-[var(--accent-blue-solid)]"
                    )}
                    style={{ width: `${errorMsg ? 100 : progressPct}%` }}
                  />
                </div>

                <p className="text-xs text-foreground/80">
                  {errorMsg || progress?.message || "Preparing multimodal request..."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Pinned Footer */}
        <footer className="shrink-0 px-6 py-3.5 border-t border-border/50 flex items-center justify-between gap-2 bg-card">
          {step === 1 && (
            <>
              <span className="text-xs text-foreground/65">
                {model} &bull; {level === "high" ? "High" : "Low"}
              </span>
              <Button
                type="button"
                variant="blue"
                className="rounded-xl px-5 h-9"
                onClick={() => {
                  if (!subjectName.trim()) {
                    toast.error("Enter a Subject Name first.");
                    return;
                  }
                  setStep(2);
                }}
              >
                <span>Next: Add PYQs</span>
                <ArrowRight01Icon className="h-4 w-4" />
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              {mode === "create" ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(1)}
                  className="gap-1.5 text-foreground/80 hover:text-foreground"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                  <span>Back</span>
                </Button>
              ) : (
                <span className="text-xs text-foreground/65">
                  Merges into {existingDataset?.subject.short_name}
                </span>
              )}
              <Button type="button" variant="blue" onClick={handleStartGeneration} className="rounded-xl px-5 h-9">
                <CpuIcon className="h-4 w-4" />
                <span>{mode === "append" ? "Merge Paper" : "Generate Subject"}</span>
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <span className="text-xs text-foreground/65">
                {isGenerating ? "Running locally in browser" : "Finished"}
              </span>
              <div className="flex items-center gap-2">
                {isGenerating ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => abortRef.current?.abort()}
                  >
                    Cancel
                  </Button>
                ) : errorMsg ? (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setStep(2)}
                      className="gap-1 text-foreground/80 hover:text-foreground"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                      <span>Back</span>
                    </Button>
                    <Button type="button" variant="blue" size="sm" onClick={handleStartGeneration}>
                      <Tick02Icon className="h-4 w-4" />
                      <span>Retry</span>
                    </Button>
                  </>
                ) : null}
              </div>
            </>
          )}
        </footer>
      </MorphDialog>
  );
}
