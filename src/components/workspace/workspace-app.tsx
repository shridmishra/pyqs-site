"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { LayoutGroup } from "framer-motion";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/common/mobile-nav";
import { Sidebar } from "@/components/common/sidebar";
import { Button } from "@/components/ui/button";
import { Folder01Icon } from "@/components/ui/icons";
import { toast } from "@/components/ui/sonner";
import {
  ChecklistSkeleton,
  FormulasSkeleton,
  TimetableSkeleton,
  NotesSkeleton,
} from "@/components/skeletons";

import rawQuestions from "@/data/questions.json";
import rawSubject from "@/data/subject.json";
import rawClusters from "@/data/canonical.json";
import rawFormulas from "@/data/formulas.json";
import rawPlaybooks from "@/data/formula_playbooks.json";

import {
  AiProvider,
  Question,
  TopicCluster,
  MasterFormula,
  FormulaPlaybook,
  SubjectMeta,
  SubjectOption,
  SubjectDataset,
  IntelligenceLevel,
} from "@/types";
import {
  CLAUDE_MODEL_OPTIONS,
  DEFAULT_AI_PROVIDER,
  DEFAULT_CLAUDE_MODEL,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_INTELLIGENCE_LEVEL,
  GEMINI_MODEL_OPTIONS,
  ModelOption,
  STORAGE_KEYS,
  migrateLegacyStorageKeys,
} from "@/lib/constants";
import {
  deleteSubjectFromIdb,
  getAllSubjectsFromIdb,
  removeSubjectFromConnectedFolder,
  requestPersistentStorage,
  saveSubjectToIdb,
  syncSingleSubjectToFolder,
} from "@/lib/storage";
import {
  isExcludedModel,
  listAvailableGeminiModels,
} from "@/lib/ai/gemini-client";
import {
  isExcludedClaudeModel,
  listAvailableClaudeModels,
} from "@/lib/ai/claude-client";
import {
  formatAiError,
  regenerateSingleQuestionSolution,
} from "@/lib/ai/subject-generator";

const ChecklistView = dynamic(
  () =>
    import("@/components/checklist/checklist-view").then(
      (mod) => mod.ChecklistView
    ),
  {
    loading: () => <ChecklistSkeleton />,
  }
);

const SubjectBuilderDialog = dynamic(
  () =>
    import("@/components/workspace/subject-builder-dialog").then(
      (mod) => mod.SubjectBuilderDialog
    ),
  {
    loading: () => null,
  }
);

const StorageSettingsDialog = dynamic(
  () =>
    import("@/components/workspace/storage-settings-dialog").then(
      (mod) => mod.StorageSettingsDialog
    ),
  {
    loading: () => null,
  }
);

const CommandPalette = dynamic(
  () =>
    import("@/components/common/command-palette").then(
      (mod) => mod.CommandPalette
    ),
  {
    loading: () => null,
  }
);

const FormulasView = dynamic(
  () =>
    import("@/components/formulas/formulas-view").then(
      (mod) => mod.FormulasView
    ),
  {
    loading: () => <FormulasSkeleton />,
  }
);

const TimetableView = dynamic(
  () =>
    import("@/components/timetable/timetable-view").then(
      (mod) => mod.TimetableView
    ),
  {
    loading: () => <TimetableSkeleton />,
  }
);

const NotesArchiveView = dynamic(
  () =>
    import("@/components/notes/notes-archive-view").then(
      (mod) => mod.NotesArchiveView
    ),
  {
    loading: () => <NotesSkeleton />,
  }
);

const TEMPLATE_DATASET: SubjectDataset = {
  subject: rawSubject as SubjectMeta,
  questions: rawQuestions as Question[],
  clusters: rawClusters as TopicCluster[],
  formulas: rawFormulas as MasterFormula[],
  formulaPlaybooks: rawPlaybooks as FormulaPlaybook[],
};

export function WorkspaceApp() {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    TEMPLATE_DATASET.subject.id
  );
  const [activeTab, setActiveTab] = useState<
    "checklist" | "formulas" | "timetable" | "notes"
  >("checklist");
  const [subjectDatasets, setSubjectDatasets] = useState<
    Record<string, SubjectDataset>
  >({
    [TEMPLATE_DATASET.subject.id]: TEMPLATE_DATASET,
  });

  const [provider, setProvider] = useState<AiProvider>(DEFAULT_AI_PROVIDER);
  const [geminiKey, setGeminiKey] = useState<string>("");
  const [claudeKey, setClaudeKey] = useState<string>("");
  const [geminiModel, setGeminiModel] = useState<string>(DEFAULT_GEMINI_MODEL);
  const [claudeModel, setClaudeModel] = useState<string>(DEFAULT_CLAUDE_MODEL);
  const [intelligence, setIntelligence] = useState<IntelligenceLevel>(
    DEFAULT_INTELLIGENCE_LEVEL
  );
  const [geminiModels, setGeminiModels] = useState<ModelOption[]>(
    GEMINI_MODEL_OPTIONS
  );
  const [claudeModels, setClaudeModels] = useState<ModelOption[]>(
    CLAUDE_MODEL_OPTIONS
  );

  const apiKey = provider === "claude" ? claudeKey : geminiKey;
  const preferredModel = provider === "claude" ? claudeModel : geminiModel;
  const availableModels = provider === "claude" ? claudeModels : geminiModels;

  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderMode, setBuilderMode] = useState<"create" | "append">("create");
  const [builderMorphId, setBuilderMorphId] = useState<string | undefined>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsMorphId, setSettingsMorphId] = useState<string | undefined>();
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandMorphId, setCommandMorphId] = useState<string | undefined>();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notesCount, setNotesCount] = useState(0);
  const [jumpQuestionId, setJumpQuestionId] = useState<string | null>(null);
  const [jumpFormulaTarget, setJumpFormulaTarget] = useState<{
    kind: "formula" | "playbook";
    id: string;
    title: string;
  } | null>(null);

  // Hydrate BYOK key, model, IndexedDB custom subjects, active selection, and deep-link params
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        migrateLegacyStorageKeys();
        requestPersistentStorage().catch(() => {});

        const rawProvider = localStorage.getItem(STORAGE_KEYS.AI_PROVIDER);
        const savedProvider: AiProvider =
          rawProvider === "claude" || rawProvider === "gemini"
            ? rawProvider
            : DEFAULT_AI_PROVIDER;

        const savedGeminiKey = localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || "";
        const savedClaudeKey = localStorage.getItem(STORAGE_KEYS.CLAUDE_KEY) || "";

        const rawGeminiModel =
          localStorage.getItem(STORAGE_KEYS.GEMINI_MODEL) || DEFAULT_GEMINI_MODEL;
        const savedGeminiModel = isExcludedModel(rawGeminiModel)
          ? DEFAULT_GEMINI_MODEL
          : rawGeminiModel;
        if (savedGeminiModel !== rawGeminiModel) {
          localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, savedGeminiModel);
        }

        const rawClaudeModel =
          localStorage.getItem(STORAGE_KEYS.CLAUDE_MODEL) || DEFAULT_CLAUDE_MODEL;
        const savedClaudeModel = isExcludedClaudeModel(rawClaudeModel)
          ? DEFAULT_CLAUDE_MODEL
          : rawClaudeModel;
        if (savedClaudeModel !== rawClaudeModel) {
          localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, savedClaudeModel);
        }

        const savedIntel = localStorage.getItem(STORAGE_KEYS.GEMINI_INTELLIGENCE);
        const cachedGeminiRaw = localStorage.getItem(STORAGE_KEYS.GEMINI_MODELS_CACHE);
        const cachedClaudeRaw = localStorage.getItem(STORAGE_KEYS.CLAUDE_MODELS_CACHE);

        if (active) {
          setProvider(savedProvider);
          setGeminiKey(savedGeminiKey);
          setClaudeKey(savedClaudeKey);
          setGeminiModel(savedGeminiModel);
          setClaudeModel(savedClaudeModel);
          if (savedIntel === "low" || savedIntel === "high") {
            setIntelligence(savedIntel);
          }
          if (cachedGeminiRaw) {
            try {
              const parsed = JSON.parse(cachedGeminiRaw) as ModelOption[];
              const filtered = Array.isArray(parsed)
                ? parsed.filter((m) => m?.id && !isExcludedModel(m.id))
                : [];
              if (filtered.length > 0) {
                setGeminiModels(filtered);
              }
            } catch {
              // ignore
            }
          }
          if (cachedClaudeRaw) {
            try {
              const parsed = JSON.parse(cachedClaudeRaw) as ModelOption[];
              const filtered = Array.isArray(parsed)
                ? parsed.filter((m) => m?.id && !isExcludedClaudeModel(m.id))
                : [];
              if (filtered.length > 0) {
                setClaudeModels(filtered);
              }
            } catch {
              // ignore
            }
          }
        }

        // Continuously check live Gemini models on startup if key exists
        if (savedGeminiKey) {
          listAvailableGeminiModels(savedGeminiKey)
            .then((liveModels) => {
              if (active && liveModels.length > 0) {
                setGeminiModels(liveModels);
                localStorage.setItem(
                  STORAGE_KEYS.GEMINI_MODELS_CACHE,
                  JSON.stringify(liveModels)
                );
                localStorage.setItem(
                  STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT,
                  String(Date.now())
                );
                if (!liveModels.some((m) => m.id === savedGeminiModel)) {
                  const preferred =
                    liveModels.find((m) => m.id === DEFAULT_GEMINI_MODEL)?.id ||
                    liveModels[0].id;
                  setGeminiModel(preferred);
                  localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, preferred);
                }
              }
            })
            .catch(() => {});
        }

        // Continuously check live Claude models on startup if key exists
        if (savedClaudeKey) {
          listAvailableClaudeModels(savedClaudeKey)
            .then((liveModels) => {
              if (active && liveModels.length > 0) {
                setClaudeModels(liveModels);
                localStorage.setItem(
                  STORAGE_KEYS.CLAUDE_MODELS_CACHE,
                  JSON.stringify(liveModels)
                );
                localStorage.setItem(
                  STORAGE_KEYS.CLAUDE_MODELS_FETCHED_AT,
                  String(Date.now())
                );
                if (!liveModels.some((m) => m.id === savedClaudeModel)) {
                  const preferred =
                    liveModels.find((m) => m.id === DEFAULT_CLAUDE_MODEL)?.id ||
                    liveModels[0].id;
                  setClaudeModel(preferred);
                  localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, preferred);
                }
              }
            })
            .catch(() => {});
        }

        const customSubjects = await getAllSubjectsFromIdb();
        if (active && customSubjects.length > 0) {
          setSubjectDatasets((prev) => {
            const next = { ...prev };
            for (const ds of customSubjects) {
              if (ds?.subject?.id) {
                next[ds.subject.id] = ds;
              }
            }
            return next;
          });
        }

        const savedSubject = localStorage.getItem(STORAGE_KEYS.ACTIVE_SUBJECT);
        if (
          active &&
          savedSubject &&
          (savedSubject === TEMPLATE_DATASET.subject.id ||
            customSubjects.some((s) => s.subject.id === savedSubject))
        ) {
          setSelectedSubjectId(savedSubject);
        }

        const params = new URLSearchParams(window.location.search);
        const paramTab = params.get("tab");
        const paramAction = params.get("action");

        const savedTab = localStorage.getItem(STORAGE_KEYS.ACTIVE_VIEW);
        if (active) {
          if (
            paramTab === "checklist" ||
            paramTab === "formulas" ||
            paramTab === "timetable" ||
            paramTab === "notes"
          ) {
            setActiveTab(paramTab);
          } else if (
            savedTab === "checklist" ||
            savedTab === "formulas" ||
            savedTab === "timetable" ||
            savedTab === "notes"
          ) {
            setActiveTab(savedTab);
          }

          if (paramAction === "build") {
            setBuilderMode("create");
            setBuilderOpen(true);
          } else if (paramAction === "settings") {
            setSettingsOpen(true);
          }
        }
      } catch (e) {
        console.warn("Failed to hydrate workspace:", e);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SUBJECT, selectedSubjectId);
    } catch {
      // ignore
    }
  }, [selectedSubjectId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_VIEW, activeTab);
    } catch {
      // ignore
    }
  }, [activeTab]);

  const activeDataset =
    subjectDatasets[selectedSubjectId] || TEMPLATE_DATASET;
  const currentSubject = activeDataset.subject;
  const enableFormulas = currentSubject.enable_formulas !== false;

  // If switching to a subject with Formulas disabled while on Formulas tab, switch back to Checklist
  useEffect(() => {
    if (!enableFormulas && activeTab === "formulas") {
      setActiveTab("checklist");
    }
  }, [enableFormulas, activeTab]);

  const subjectOptions: SubjectOption[] = useMemo(() => {
    return Object.values(subjectDatasets).map((ds) => ({
      id: ds.subject.id,
      path: ds.subject.id,
      name: ds.subject.name,
      short_name: ds.subject.short_name,
      code: ds.subject.code,
      status: "ready",
      question_count: ds.questions.length,
      canonical_count: ds.clusters?.length || 0,
      formula_count: ds.formulas?.length || 0,
      is_default: ds.subject.id === TEMPLATE_DATASET.subject.id,
      is_custom: Boolean(ds.subject.is_custom),
      is_template: Boolean(ds.subject.is_template),
    }));
  }, [subjectDatasets]);

  const handleSubjectReady = useCallback((dataset: SubjectDataset) => {
    setSubjectDatasets((prev) => ({
      ...prev,
      [dataset.subject.id]: dataset,
    }));
    setSelectedSubjectId(dataset.subject.id);
    setActiveTab("checklist");
  }, []);

  const handleDeleteSubject = useCallback(
    async (subjectId: string) => {
      const target = subjectDatasets[subjectId];
      if (!target?.subject.is_custom) return;
      if (
        !window.confirm(
          `Delete custom subject "${target.subject.name}" from this browser?`
        )
      ) {
        return;
      }

      await deleteSubjectFromIdb(subjectId);
      await removeSubjectFromConnectedFolder(subjectId);

      setSubjectDatasets((prev) => {
        const next = { ...prev };
        delete next[subjectId];
        return next;
      });
      if (selectedSubjectId === subjectId) {
        setSelectedSubjectId(TEMPLATE_DATASET.subject.id);
      }
      toast.info(`Deleted "${target.subject.name}".`);
    },
    [subjectDatasets, selectedSubjectId]
  );

  const handleSubjectsImported = useCallback((imported: SubjectDataset[]) => {
    if (imported.length === 0) return;
    setSubjectDatasets((prev) => {
      const next = { ...prev };
      for (const ds of imported) {
        next[ds.subject.id] = ds;
      }
      return next;
    });
    setSelectedSubjectId(imported[0].subject.id);
  }, []);

  const persistUpdatedDataset = useCallback(async (updated: SubjectDataset) => {
    setSubjectDatasets((prev) => ({
      ...prev,
      [updated.subject.id]: updated,
    }));
    await saveSubjectToIdb(updated);
    await syncSingleSubjectToFolder(updated);
  }, []);

  const handleAttachScreenshot = useCallback(
    async (questionId: string, dataUrl: string | null) => {
      const updatedQuestions = activeDataset.questions.map((q) =>
        q.id === questionId
          ? {
              ...q,
              figure_image: dataUrl,
              figure_caption: dataUrl ? q.figure_caption || "Attached PYQ Screenshot" : null,
            }
          : q
      );
      await persistUpdatedDataset({
        ...activeDataset,
        questions: updatedQuestions,
      });
    },
    [activeDataset, persistUpdatedDataset]
  );

  const handleRegenerateSolution = useCallback(
    async (question: Question) => {
      if (!apiKey.trim()) {
        toast.error(
          `Add your ${provider === "claude" ? "Claude" : "Gemini"} API key first to regenerate answers.`
        );
        setSettingsOpen(true);
        return;
      }
      try {
        const newSolution = await regenerateSingleQuestionSolution({
          provider,
          apiKey,
          model: preferredModel,
          subjectName: currentSubject.name,
          question,
        });
        const updatedQuestions = activeDataset.questions.map((q) =>
          q.id === question.id
            ? {
                ...q,
                solution: newSolution,
                formatted_solution: newSolution,
              }
            : q
        );
        await persistUpdatedDataset({
          ...activeDataset,
          questions: updatedQuestions,
        });
        toast.success(`Regenerated solution for ${question.q_no}.`);
      } catch (err) {
        toast.error(formatAiError(provider, err));
      }
    },
    [provider, apiKey, preferredModel, currentSubject.name, activeDataset, persistUpdatedDataset]
  );

  const openBuilder = useCallback(
    (mode: "create" | "append", morphId?: string) => {
      setBuilderMode(mode);
      setBuilderMorphId(morphId);
      setBuilderOpen(true);
    },
    []
  );

  const openSettings = useCallback((morphId?: string) => {
    setSettingsMorphId(morphId);
    setSettingsOpen(true);
  }, []);

  const openCommand = useCallback((morphId?: string) => {
    setCommandMorphId(morphId ?? "morph-command-header");
    setCommandOpen(true);
  }, []);

  return (
    <LayoutGroup id="app-morph-root">
      <div className="flex min-h-screen bg-background">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedSubjectId={selectedSubjectId}
          onSelectSubject={setSelectedSubjectId}
          onDeleteSubject={handleDeleteSubject}
          subjects={subjectOptions.filter((s) => s.status !== "planned")}
          enableFormulas={enableFormulas}
          hasApiKey={Boolean(apiKey.trim())}
          provider={provider}
          notesCount={notesCount}
          isCustomSubject={Boolean(currentSubject.is_custom)}
          onOpenCreateSubject={(morphId) => openBuilder("create", morphId)}
          onOpenAppendPaper={(morphId) => openBuilder("append", morphId)}
          onOpenStorageSettings={(morphId) => openSettings(morphId)}
          activeBuilderMorphId={builderMorphId}
          activeSettingsMorphId={settingsMorphId}
          mobileOpen={mobileSidebarOpen}
          onMobileOpenChange={setMobileSidebarOpen}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={setSelectedSubjectId}
            onDeleteSubject={handleDeleteSubject}
            subjects={subjectOptions}
            subjectName={currentSubject.name}
            enableFormulas={enableFormulas}
            notesCount={notesCount}
            hasApiKey={Boolean(apiKey.trim())}
            provider={provider}
            apiKey={apiKey}
            preferredModel={preferredModel}
            intelligence={intelligence}
            availableModels={availableModels}
            onOpenCreateSubject={() => openBuilder("create")}
            onOpenStorageSettings={() => openSettings()}
            onOpenCommandPalette={() => openCommand("morph-command-header")}
            activeCommandMorphId={commandMorphId}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />

          <main className="container flex-1 py-4 sm:py-6 md:py-8 pb-24 md:pb-8">
            {activeTab === "checklist" && (
              <ChecklistView
                key={selectedSubjectId}
                questions={activeDataset.questions}
                clusters={activeDataset.clusters}
                unitTitles={currentSubject.unit_titles}
                subjectName={currentSubject.name}
                storagePrefix={currentSubject.storage_prefix || selectedSubjectId}
                isCustomSubject={Boolean(currentSubject.is_custom)}
                onOpenAppendPaper={() => {
                  setBuilderMode("append");
                  setBuilderOpen(true);
                }}
                onAttachScreenshot={handleAttachScreenshot}
                onRegenerateSolution={handleRegenerateSolution}
                onNotesCountChange={setNotesCount}
                jumpQuestionId={jumpQuestionId}
                onJumpHandled={() => setJumpQuestionId(null)}
              />
            )}

            {activeTab === "formulas" && enableFormulas && (
              <FormulasView
                key={selectedSubjectId}
                formulas={activeDataset.formulas || []}
                playbooks={activeDataset.formulaPlaybooks || []}
                unitTitles={currentSubject.unit_titles}
                storagePrefix={currentSubject.storage_prefix || selectedSubjectId}
                jumpTarget={jumpFormulaTarget}
                onJumpHandled={() => setJumpFormulaTarget(null)}
              />
            )}

            {activeTab === "timetable" && <TimetableView />}

            {activeTab === "notes" && (
              <NotesArchiveView
                key={selectedSubjectId}
                questions={activeDataset.questions}
                onOpenQuestion={(qId) => {
                  setJumpQuestionId(qId);
                  setActiveTab("checklist");
                }}
              />
            )}
          </main>

          <footer className="py-6 pb-20 md:pb-8 text-center text-xs text-muted-foreground">
            <div className="container">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 font-heading">
                <span className="font-medium text-foreground/80">pyqs.site</span>
                <span className="text-muted-foreground/40 select-none" aria-hidden="true">
                  &bull;
                </span>
                <span>
                  {currentSubject.name} ({currentSubject.code})
                </span>
                <span className="text-muted-foreground/40 select-none" aria-hidden="true">
                  &bull;
                </span>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => setSettingsOpen(true)}
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                >
                  <Folder01Icon className="h-3.5 w-3.5" />
                  <span>100% Local Storage &amp; BYOK AI (Gemini / Claude)</span>
                </Button>
              </div>
            </div>
          </footer>

          <MobileNav
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            enableFormulas={enableFormulas}
          />

          <SubjectBuilderDialog
            open={builderOpen}
            onOpenChange={setBuilderOpen}
            morphId={builderMorphId}
            onMorphRelease={() => setBuilderMorphId(undefined)}
            mode={builderMode}
            existingDataset={activeDataset}
            provider={provider}
            onProviderChange={(next) => {
              setProvider(next);
              localStorage.setItem(STORAGE_KEYS.AI_PROVIDER, next);
            }}
            geminiKey={geminiKey}
            onGeminiKeyChange={setGeminiKey}
            claudeKey={claudeKey}
            onClaudeKeyChange={setClaudeKey}
            geminiModel={geminiModel}
            onGeminiModelChange={setGeminiModel}
            claudeModel={claudeModel}
            onClaudeModelChange={setClaudeModel}
            intelligence={intelligence}
            onIntelligenceChange={setIntelligence}
            geminiModels={geminiModels}
            onGeminiModelsChange={setGeminiModels}
            claudeModels={claudeModels}
            onClaudeModelsChange={setClaudeModels}
            onSubjectReady={handleSubjectReady}
          />

          <StorageSettingsDialog
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            morphId={settingsMorphId}
            onMorphRelease={() => setSettingsMorphId(undefined)}
            provider={provider}
            onProviderChange={(next) => {
              setProvider(next);
              localStorage.setItem(STORAGE_KEYS.AI_PROVIDER, next);
            }}
            geminiKey={geminiKey}
            onGeminiKeyChange={setGeminiKey}
            claudeKey={claudeKey}
            onClaudeKeyChange={setClaudeKey}
            geminiModel={geminiModel}
            onGeminiModelChange={setGeminiModel}
            claudeModel={claudeModel}
            onClaudeModelChange={setClaudeModel}
            intelligence={intelligence}
            onIntelligenceChange={setIntelligence}
            geminiModels={geminiModels}
            onGeminiModelsChange={setGeminiModels}
            claudeModels={claudeModels}
            onClaudeModelsChange={setClaudeModels}
            activeDataset={activeDataset}
            onSubjectsImported={handleSubjectsImported}
            onOpenCreateSubject={() => openBuilder("create")}
          />

          <CommandPalette
            open={commandOpen}
            onOpenChange={(next) => {
              if (next && !commandMorphId) {
                setCommandMorphId("morph-command-header");
              }
              setCommandOpen(next);
            }}
            morphId={commandMorphId}
            onMorphRelease={() => setCommandMorphId(undefined)}
            subjects={subjectOptions}
            selectedSubjectId={selectedSubjectId}
            onSelectSubject={setSelectedSubjectId}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            enableFormulas={enableFormulas}
            questions={activeDataset.questions}
            formulas={activeDataset.formulas || []}
            playbooks={activeDataset.formulaPlaybooks || []}
            onJumpToQuestion={(qId) => {
              setJumpQuestionId(qId);
              setActiveTab("checklist");
            }}
            onJumpToFormula={(target) => {
              setJumpFormulaTarget(target);
              setActiveTab("formulas");
            }}
            onOpenCreateSubject={() => openBuilder("create")}
            onOpenStorageSettings={() => openSettings()}
          />
        </div>
      </div>
    </LayoutGroup>
  );
}
