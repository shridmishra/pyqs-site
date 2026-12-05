"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  MorphDialog,
  MorphDialogTitle,
} from "@/components/ui/morph-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { HoverTrack } from "@/components/ui/hover-track";
import {
  Lock01Icon,
  Folder01Icon,
  ShieldCheckIcon,
  Download01Icon,
  Upload01Icon,
  RotateCcwIcon,
  Tick02Icon,
  ViewIcon,
  Delete02Icon,
  Add01Icon,
  Copy01Icon,
} from "@/components/ui/icons";
import { filterSpringTransition } from "@/lib/motion";
import { toast } from "@/components/ui/sonner";
import {
  CLAUDE_MODEL_OPTIONS,
  DEFAULT_CLAUDE_MODEL,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_INTELLIGENCE_LEVEL,
  GEMINI_MODEL_OPTIONS,
  ModelOption,
  STORAGE_KEYS,
} from "@/lib/constants";
import {
  isExcludedModel,
  listAvailableGeminiModels,
  validateGeminiKey,
} from "@/lib/ai/gemini-client";
import {
  isExcludedClaudeModel,
  listAvailableClaudeModels,
  validateClaudeKey,
} from "@/lib/ai/claude-client";
import {
  StorageStatus,
  FolderSyncMeta,
  FolderSyncSupportInfo,
  checkFolderSyncPermission,
  connectLocalFolder,
  disconnectLocalFolder,
  exportFullWorkspaceBackup,
  exportSingleSubjectBundle,
  getFolderSyncSupportInfo,
  getStorageStatus,
  importBackupFile,
  isFileSystemAccessSupported,
  isOpfsSupported,
  requestPersistentStorage,
  restoreFromConnectedFolder,
  syncAllToConnectedFolder,
} from "@/lib/storage";
import { AiProvider, IntelligenceLevel, SubjectDataset } from "@/types";
import { cn } from "@/lib/utils";

interface StorageSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  morphId?: string;
  onMorphRelease?: () => void;
  provider: AiProvider;
  onProviderChange: (provider: AiProvider) => void;
  geminiKey: string;
  onGeminiKeyChange: (key: string) => void;
  claudeKey: string;
  onClaudeKeyChange: (key: string) => void;
  geminiModel: string;
  onGeminiModelChange: (model: string) => void;
  claudeModel: string;
  onClaudeModelChange: (model: string) => void;
  intelligence: IntelligenceLevel;
  onIntelligenceChange: (level: IntelligenceLevel) => void;
  geminiModels?: ModelOption[];
  onGeminiModelsChange?: (models: ModelOption[]) => void;
  claudeModels?: ModelOption[];
  onClaudeModelsChange?: (models: ModelOption[]) => void;
  activeDataset: SubjectDataset;
  onSubjectsImported: (imported: SubjectDataset[]) => void;
  onOpenCreateSubject?: () => void;
}

function maskKeyPreview(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 10) return `${trimmed.slice(0, 3)}••••`;
  return `${trimmed.slice(0, 6)}••••••${trimmed.slice(-4)}`;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function StorageSettingsDialog({
  open,
  onOpenChange,
  morphId,
  onMorphRelease,
  provider,
  onProviderChange,
  geminiKey,
  onGeminiKeyChange,
  claudeKey,
  onClaudeKeyChange,
  geminiModel,
  onGeminiModelChange,
  claudeModel,
  onClaudeModelChange,
  intelligence,
  onIntelligenceChange,
  geminiModels,
  onGeminiModelsChange,
  claudeModels,
  onClaudeModelsChange,
  activeDataset,
  onSubjectsImported,
  onOpenCreateSubject,
}: StorageSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<"ai" | "storage">("ai");
  const isClaude = provider === "claude";
  const activeSavedKey = isClaude ? claudeKey : geminiKey;
  const activeSavedModel = isClaude ? claudeModel : geminiModel;

  const [draftGeminiKey, setDraftGeminiKey] = useState(geminiKey);
  const [draftClaudeKey, setDraftClaudeKey] = useState(claudeKey);
  const draftKey = isClaude ? draftClaudeKey : draftGeminiKey;
  const setDraftKey = isClaude ? setDraftClaudeKey : setDraftGeminiKey;

  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isRefreshingModels, setIsRefreshingModels] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [verifiedNotice, setVerifiedNotice] = useState<string | null>(null);
  const [geminiModelList, setGeminiModelList] = useState<ModelOption[]>(
    geminiModels && geminiModels.length > 0 ? geminiModels : GEMINI_MODEL_OPTIONS
  );
  const [claudeModelList, setClaudeModelList] = useState<ModelOption[]>(
    claudeModels && claudeModels.length > 0 ? claudeModels : CLAUDE_MODEL_OPTIONS
  );
  const modelList = isClaude ? claudeModelList : geminiModelList;

  const [storageStatus, setStorageStatus] = useState<StorageStatus>({
    supported: true,
    persisted: false,
    usageBytes: 0,
    quotaBytes: 0,
  });
  const [persistHint, setPersistHint] = useState<string | null>(null);
  const [folderConnected, setFolderConnected] = useState(false);
  const [folderNeedsPerm, setFolderNeedsPerm] = useState(false);
  const [folderMeta, setFolderMeta] = useState<FolderSyncMeta | null>(null);
  const [folderHint, setFolderHint] = useState<string | null>(null);
  const [folderSupport, setFolderSupport] = useState<FolderSyncSupportInfo | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  const refreshStatus = async () => {
    const [status, folder, support] = await Promise.all([
      getStorageStatus(),
      checkFolderSyncPermission(),
      getFolderSyncSupportInfo(),
    ]);
    setStorageStatus(status);
    setFolderConnected(folder.connected);
    setFolderNeedsPerm(folder.needsPermission);
    setFolderMeta(folder.meta);
    setFolderSupport(support);
  };

  // Initialize once when opening (`false -> true`), avoiding infinite loops & mid-morph jitter
  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;

    let active = true;

    setDraftGeminiKey(geminiKey);
    setDraftClaudeKey(claudeKey);
    setKeyError(null);
    setVerifiedNotice(null);
    setPersistHint(null);
    setFolderHint(null);
    setActiveTab("ai");

    const filterGeminiFour = (list: ModelOption[]) =>
      list.filter((m) => !isExcludedModel(m.id)).slice(0, 4);
    const filterClaudeFour = (list: ModelOption[]) =>
      list.filter((m) => !isExcludedClaudeModel(m.id)).slice(0, 4);

    if (geminiModels && geminiModels.length > 0) {
      const filtered = filterGeminiFour(geminiModels);
      setGeminiModelList(filtered.length > 0 ? filtered : GEMINI_MODEL_OPTIONS);
    } else {
      setGeminiModelList(GEMINI_MODEL_OPTIONS);
    }

    if (claudeModels && claudeModels.length > 0) {
      const filtered = filterClaudeFour(claudeModels);
      setClaudeModelList(filtered.length > 0 ? filtered : CLAUDE_MODEL_OPTIONS);
    } else {
      setClaudeModelList(CLAUDE_MODEL_OPTIONS);
    }

    // Defer async state updates until after the dialog open morph finishes
    const timer = window.setTimeout(() => {
      if (!active) return;
      refreshStatus().catch(() => {});

      const syncTargetKey = isClaude ? claudeKey : geminiKey;
      if (syncTargetKey.trim()) {
        setIsRefreshingModels(true);
        const fetcher = isClaude
          ? listAvailableClaudeModels(syncTargetKey)
          : listAvailableGeminiModels(syncTargetKey);

        fetcher
          .then((liveModels) => {
            const trimmedModels = isClaude
              ? filterClaudeFour(liveModels)
              : filterGeminiFour(liveModels);
            if (!active || trimmedModels.length === 0) return;

            if (isClaude) {
              setClaudeModelList(trimmedModels);
              onClaudeModelsChange?.(trimmedModels);
              localStorage.setItem(
                STORAGE_KEYS.CLAUDE_MODELS_CACHE,
                JSON.stringify(trimmedModels)
              );
              localStorage.setItem(
                STORAGE_KEYS.CLAUDE_MODELS_FETCHED_AT,
                String(Date.now())
              );
              if (!trimmedModels.some((m) => m.id === claudeModel)) {
                const preferred =
                  trimmedModels.find((m) => m.id === DEFAULT_CLAUDE_MODEL)?.id ||
                  trimmedModels[0].id;
                onClaudeModelChange(preferred);
                localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, preferred);
              }
            } else {
              setGeminiModelList(trimmedModels);
              onGeminiModelsChange?.(trimmedModels);
              localStorage.setItem(
                STORAGE_KEYS.GEMINI_MODELS_CACHE,
                JSON.stringify(trimmedModels)
              );
              localStorage.setItem(
                STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT,
                String(Date.now())
              );
              if (!trimmedModels.some((m) => m.id === geminiModel)) {
                const preferred =
                  trimmedModels.find((m) => m.id === DEFAULT_GEMINI_MODEL)?.id ||
                  trimmedModels[0].id;
                onGeminiModelChange(preferred);
                localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, preferred);
              }
            }
          })
          .catch(() => {})
          .finally(() => {
            if (active) setIsRefreshingModels(false);
          });
      }
    }, 240);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    open,
    isClaude,
    geminiKey,
    claudeKey,
    geminiModel,
    claudeModel,
    geminiModels,
    claudeModels,
    onGeminiModelsChange,
    onClaudeModelsChange,
    onGeminiModelChange,
    onClaudeModelChange,
  ]);

  const verifyAndSaveKey = async () => {
    const trimmed = draftKey.trim();
    if (!trimmed) {
      setKeyError(
        isClaude
          ? "Paste your Claude API key from Anthropic Console first."
          : "Paste your Gemini API key from Google AI Studio first."
      );
      return;
    }

    setIsValidating(true);
    setKeyError(null);
    setVerifiedNotice(null);

    const defaultModel = isClaude ? DEFAULT_CLAUDE_MODEL : DEFAULT_GEMINI_MODEL;
    const res = isClaude
      ? await validateClaudeKey(trimmed, activeSavedModel || defaultModel)
      : await validateGeminiKey(trimmed, activeSavedModel || defaultModel);
    setIsValidating(false);

    if (res.ok) {
      if (isClaude) {
        onClaudeKeyChange(trimmed);
        localStorage.setItem(STORAGE_KEYS.CLAUDE_KEY, trimmed);
      } else {
        onGeminiKeyChange(trimmed);
        localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, trimmed);
      }

      let activeModelId = activeSavedModel || defaultModel;
      const syncedModels = (res.models || [])
        .filter((m) => (isClaude ? !isExcludedClaudeModel(m.id) : !isExcludedModel(m.id)))
        .slice(0, 4);

      if (syncedModels.length > 0) {
        if (isClaude) {
          setClaudeModelList(syncedModels);
          onClaudeModelsChange?.(syncedModels);
          localStorage.setItem(
            STORAGE_KEYS.CLAUDE_MODELS_CACHE,
            JSON.stringify(syncedModels)
          );
          localStorage.setItem(
            STORAGE_KEYS.CLAUDE_MODELS_FETCHED_AT,
            String(Date.now())
          );
        } else {
          setGeminiModelList(syncedModels);
          onGeminiModelsChange?.(syncedModels);
          localStorage.setItem(
            STORAGE_KEYS.GEMINI_MODELS_CACHE,
            JSON.stringify(syncedModels)
          );
          localStorage.setItem(
            STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT,
            String(Date.now())
          );
        }

        if (!syncedModels.some((m) => m.id === activeModelId)) {
          activeModelId =
            syncedModels.find((m) => m.id === defaultModel)?.id ||
            syncedModels[0].id;
          if (isClaude) {
            onClaudeModelChange(activeModelId);
            localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, activeModelId);
          } else {
            onGeminiModelChange(activeModelId);
            localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, activeModelId);
          }
        }
      } else if (res.testedModel && res.testedModel !== activeModelId) {
        activeModelId = res.testedModel;
        if (isClaude) {
          onClaudeModelChange(activeModelId);
          localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, activeModelId);
        } else {
          onGeminiModelChange(activeModelId);
          localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, activeModelId);
        }
      }

      const testedLabel =
        (syncedModels.length > 0 ? syncedModels : modelList).find(
          (m) => m.id === (res.testedModel || activeModelId)
        )?.label ||
        res.testedModel ||
        activeModelId;
      const noticeText = res.latencyMs
        ? `Saved & verified live with ${testedLabel} (${res.latencyMs} ms)`
        : `Saved & verified live with ${testedLabel}`;
      setVerifiedNotice(noticeText);
      toast.success(
        `${isClaude ? "Claude" : "Gemini"} key saved & live test passed`
      );
    } else {
      setKeyError(res.error || "Could not verify this API key.");
    }
  };

  const handleClearKey = () => {
    setDraftKey("");
    setKeyError(null);
    setVerifiedNotice(null);
    if (isClaude) {
      onClaudeKeyChange("");
      localStorage.removeItem(STORAGE_KEYS.CLAUDE_KEY);
      toast.info("Removed Claude API key from this browser.");
    } else {
      onGeminiKeyChange("");
      localStorage.removeItem(STORAGE_KEYS.GEMINI_KEY);
      toast.info("Removed Gemini API key from this browser.");
    }
  };

  const handleLockStorage = async () => {
    const ok = await requestPersistentStorage();
    await refreshStatus();
    if (ok) {
      setPersistHint(null);
      toast.success("Browser persistent lock active.");
    } else {
      setPersistHint(
        "Your browser already keeps local IndexedDB data intact across sessions."
      );
    }
  };

  const handleConnectFolder = async () => {
    const support = await getFolderSyncSupportInfo();
    setFolderSupport(support);
    if (!support.supported) {
      setFolderHint(support.message);
      toast.info(support.message);
      return;
    }
    try {
      setIsSyncing(true);
      setFolderHint(null);
      const meta = await connectLocalFolder();
      await refreshStatus();
      toast.success(`Linked folder "${meta.folderName}"`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not connect folder.";
      if (!msg.toLowerCase().includes("abort")) {
        setFolderHint(msg);
        toast.error(msg);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyBraveFlag = async () => {
    const flagUrl = "brave://flags/#file-system-access-api";
    try {
      await navigator.clipboard.writeText(flagUrl);
      toast.success("Copied flag URL — paste it in a new Brave tab address bar.");
    } catch {
      toast.info(`Open ${flagUrl} in a new Brave tab.`);
    }
  };

  const handleSyncNow = async () => {
    try {
      setIsSyncing(true);
      const ok = await syncAllToConnectedFolder(true);
      await refreshStatus();
      if (ok) {
        toast.success("Synced to PC folder");
      } else {
        setFolderHint("Grant folder permission when prompted to sync.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sync failed.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRestoreFolder = async () => {
    try {
      setIsSyncing(true);
      const { restoredSubjects } = await restoreFromConnectedFolder();
      await refreshStatus();
      toast.success(`Restored ${restoredSubjects} subject(s) from folder`);
      window.location.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Restore failed.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnectFolder = async () => {
    await disconnectLocalFolder();
    await refreshStatus();
    toast.info("Unlinked PC folder.");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importedSubjects, kind } = await importBackupFile(file);
      onSubjectsImported(importedSubjects);
      toast.success(
        kind === "workspace"
          ? `Restored ${importedSubjects.length} subject(s)`
          : `Imported "${importedSubjects[0]?.subject.name}"`
      );
      await refreshStatus();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to import file.");
    } finally {
      e.target.value = "";
    }
  };

  const fsaSupported = isFileSystemAccessSupported();
  const opfsActive = isOpfsSupported();
  const activeIntelligence = intelligence || DEFAULT_INTELLIGENCE_LEVEL;
  const savedMaskedKey = maskKeyPreview(activeSavedKey);
  const hasUnsavedKeyEdit =
    Boolean(draftKey.trim()) && draftKey.trim() !== activeSavedKey.trim();
  const providerLabel = isClaude ? "Claude" : "Gemini";

  return (
    <MorphDialog
      open={open}
      onOpenChange={onOpenChange}
      morphId={morphId}
      onMorphRelease={onMorphRelease}
      ariaLabel="Quick Setup"
      className="w-[95vw] max-w-3xl h-[560px] max-h-[88vh] p-0 gap-0 overflow-hidden flex flex-col"
    >
      {/* Clean Header with Segmented Tab Switch */}
      <header className="shrink-0 px-6 py-3.5 border-b border-border/50 flex flex-wrap items-center justify-between gap-3 pr-12 bg-secondary/35">
        <div className="flex items-center gap-2.5">
          <MorphDialogTitle className="font-heading text-base font-semibold text-foreground">
            Key &amp; Storage
          </MorphDialogTitle>
          <Badge
            variant={hasUnsavedKeyEdit ? "peach" : activeSavedKey ? "sky" : "subtle"}
            className="text-[11px] font-medium rounded-full px-2.5 py-0.5"
          >
            {hasUnsavedKeyEdit
              ? `Unsaved ${providerLabel} Key`
              : savedMaskedKey
              ? `${providerLabel} • ${savedMaskedKey}`
              : `${providerLabel} Key Needed`}
          </Badge>
        </div>

        <HoverTrack
          trackId="quick-setup-tab-hover"
          className="track-3d-recessed inline-flex items-center gap-0.5 rounded-xl bg-secondary/80 dark:bg-secondary/60 p-0.5"
        >
          {({ hoverProps, renderHoverPill }) =>
            [
              { id: "ai" as const, label: "AI Keys" },
              { id: "storage" as const, label: "PC Storage" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Button
                  key={tab.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  {...hoverProps(tab.id)}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative h-7 px-3 rounded-lg font-heading text-xs transition-colors select-none hover:bg-transparent dark:hover:bg-transparent",
                    isActive
                      ? "text-foreground font-semibold bg-transparent"
                      : "bg-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="quick-setup-tab-pill"
                      className="pill-3d-active pointer-events-none absolute inset-0 z-[1] rounded-lg bg-card dark:bg-filter-active"
                      transition={filterSpringTransition}
                    />
                  )}
                  {renderHoverPill(
                    tab.id,
                    "pointer-events-none absolute inset-0 z-[2] rounded-lg bg-foreground/[0.05] dark:bg-white/[0.07]"
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </Button>
              );
            })
          }
        </HoverTrack>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {activeTab === "ai" && (
          <>
            {/* Active Provider Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs font-semibold text-foreground">
                Active AI Provider
              </span>
              <div className="track-3d-recessed inline-flex items-center gap-0.5 rounded-xl bg-secondary/80 dark:bg-secondary/60 p-0.5">
                {(
                  [
                    { id: "gemini" as const, label: "Google Gemini", hasKey: Boolean(geminiKey.trim()) },
                    { id: "claude" as const, label: "Anthropic Claude", hasKey: Boolean(claudeKey.trim()) },
                  ]
                ).map((item) => {
                  const active = provider === item.id;
                  return (
                    <Button
                      key={item.id}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onProviderChange(item.id);
                        setKeyError(null);
                        setVerifiedNotice(null);
                      }}
                      className={cn(
                        "h-7 px-3 rounded-lg font-heading text-xs gap-1.5 transition-all",
                        active
                          ? "bg-card text-foreground font-semibold shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span>{item.label}</span>
                      {item.hasKey && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue-solid)]"
                          aria-hidden="true"
                        />
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Section 1: API Key Input */}
            <div className="rounded-2xl bg-[var(--accent-blue-bg)]/40 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="setup-provider-key"
                  className="text-xs font-semibold text-foreground flex items-center gap-1.5"
                >
                  <Lock01Icon className="h-3.5 w-3.5 text-[var(--accent-blue-fg)]" />
                  <span>{isClaude ? "Claude API Key" : "Gemini API Key"}</span>
                </label>
                <a
                  href={
                    isClaude
                      ? "https://console.anthropic.com/settings/keys"
                      : "https://aistudio.google.com/apikey"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-[var(--accent-blue-fg)] underline underline-offset-2"
                >
                  {isClaude ? "Get Claude key" : "Get free key"}
                </a>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    id="setup-provider-key"
                    type={showKey ? "text" : "password"}
                    value={draftKey}
                    onChange={(e) => {
                      setDraftKey(e.target.value);
                      setKeyError(null);
                      setVerifiedNotice(null);
                    }}
                    placeholder={isClaude ? "sk-ant-api03-..." : "AIzaSy..."}
                    className="h-10 pr-10 rounded-xl bg-secondary border border-border/70 text-sm text-foreground placeholder:text-foreground/45 focus-visible:bg-secondary focus-visible:ring-1 focus-visible:ring-ring"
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

                <Button
                  type="button"
                  variant={hasUnsavedKeyEdit ? "blue" : "outline"}
                  onClick={verifyAndSaveKey}
                  disabled={isValidating || !draftKey.trim()}
                  className="h-10 px-3.5 rounded-xl text-xs font-semibold shrink-0"
                >
                  {isValidating
                    ? "Testing..."
                    : hasUnsavedKeyEdit
                    ? "Save & Test"
                    : "Test Key"}
                </Button>

                {activeSavedKey && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleClearKey}
                    className="h-10 w-10 rounded-xl bg-secondary border border-border/60 text-foreground/70 hover:text-destructive shrink-0"
                    title="Remove saved key"
                    aria-label="Remove saved key"
                  >
                    <Delete02Icon className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {keyError && (
                <p className="text-xs font-medium text-[var(--pastel-rose-foreground)] bg-[var(--pastel-rose-bg)] rounded-lg px-3 py-1.5">
                  {keyError}
                </p>
              )}

              {verifiedNotice && (
                <p className="text-xs font-medium text-[var(--accent-blue-fg)] bg-[var(--accent-blue-bg)] rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                  <Tick02Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{verifiedNotice}</span>
                </p>
              )}
            </div>

            {/* Section 2: Clean Left-Aligned Selection Card */}
            <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-2 shrink-0 sm:w-32">
                  <span className="text-xs font-semibold text-foreground">
                    Default Model
                  </span>
                  {isRefreshingModels && (
                    <span className="text-[11px] text-foreground/60">Syncing...</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                  {modelList.slice(0, 4).map((m) => {
                    const active = activeSavedModel === m.id;
                    return (
                      <Button
                        key={m.id}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (isClaude) {
                            onClaudeModelChange(m.id);
                            localStorage.setItem(STORAGE_KEYS.CLAUDE_MODEL, m.id);
                          } else {
                            onGeminiModelChange(m.id);
                            localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, m.id);
                          }
                        }}
                        className={cn(
                          "h-8 px-3 rounded-full text-xs transition-all",
                          active
                            ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                            : "bg-card text-foreground/80 hover:text-foreground"
                        )}
                      >
                        <span>{m.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-border/40" />

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <span className="text-xs font-semibold text-foreground shrink-0 sm:w-32">
                  Intelligence Level
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onIntelligenceChange("low");
                      localStorage.setItem(STORAGE_KEYS.GEMINI_INTELLIGENCE, "low");
                    }}
                    className={cn(
                      "h-8 px-3.5 rounded-full text-xs transition-all",
                      activeIntelligence === "low"
                        ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                        : "bg-card text-foreground/80 hover:text-foreground"
                    )}
                  >
                    Low (Fast &amp; Cheapest)
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onIntelligenceChange("high");
                      localStorage.setItem(STORAGE_KEYS.GEMINI_INTELLIGENCE, "high");
                    }}
                    className={cn(
                      "h-8 px-3.5 rounded-full text-xs transition-all",
                      activeIntelligence === "high"
                        ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                        : "bg-card text-foreground/80 hover:text-foreground"
                    )}
                  >
                    High (Deep Reasoning)
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "storage" && (
          <div className="space-y-3.5">
            {/* Browser Storage (Saved Automatically) */}
            <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[var(--accent-blue-fg)]" />
                  <span className="text-sm font-semibold text-foreground truncate">
                    Browser Storage ({formatBytes(storageStatus.usageBytes)})
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant={storageStatus.persisted ? "sky" : "subtle"}
                    className="text-[11px] rounded-full"
                  >
                    {storageStatus.persisted
                      ? "Locked"
                      : opfsActive
                      ? "IndexedDB + OPFS"
                      : "IndexedDB"}
                  </Badge>
                  {!storageStatus.persisted && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleLockStorage}
                      className="h-7 px-3 rounded-full text-xs"
                    >
                      Lock
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {persistHint ||
                  "Everything is already saved safely in your browser automatically."}
              </p>
            </div>

            {/* Export & Subject Import (Placed Above Optional Folder Sync) */}
            <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <div className="text-sm font-semibold text-foreground">
                  Export &amp; Subject Import
                </div>
                <p className="text-xs text-muted-foreground">
                  Download backups or share subjects as JSON files
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await exportFullWorkspaceBackup();
                    toast.success("Exported workspace backup (.json)");
                  }}
                  className="h-8 px-3 rounded-full text-xs"
                >
                  <Download01Icon className="h-3.5 w-3.5" />
                  <span>Export All</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    exportSingleSubjectBundle(activeDataset);
                    toast.success(`Exported ${activeDataset.subject.short_name}`);
                  }}
                  className="h-8 px-3 rounded-full text-xs"
                >
                  <Download01Icon className="h-3.5 w-3.5" />
                  <span>Share Subject</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-3 rounded-full text-xs"
                >
                  <Upload01Icon className="h-3.5 w-3.5" />
                  <span>Import</span>
                </Button>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.pyqs.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
            </div>

            {/* Optional Extra Feature: PC Folder Auto-Sync */}
            <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Folder01Icon className="h-4 w-4 shrink-0 text-[var(--accent-blue-fg)]" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {folderMeta
                          ? `Folder: ${folderMeta.folderName}`
                          : "PC Folder Auto-Sync"}
                      </span>
                      <Badge variant="subtle" className="text-[10px] rounded-full px-2 py-0">
                        Optional
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {folderMeta
                        ? folderNeedsPerm
                          ? "Click Authorize & Sync to resume"
                          : "Mirroring JSON copies to your local folder"
                        : "Extra feature: mirror backups to a folder on your PC"}
                    </p>
                  </div>
                </div>

                {!folderMeta && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleConnectFolder}
                    disabled={isSyncing}
                    className="h-8 px-3.5 rounded-full text-xs shrink-0"
                  >
                    <Folder01Icon className="h-3.5 w-3.5" />
                    <span>Connect Folder</span>
                  </Button>
                )}
              </div>

              {folderMeta && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleSyncNow}
                    disabled={isSyncing}
                    className="h-8 px-3.5 rounded-full text-xs"
                  >
                    <RotateCcwIcon className="h-3.5 w-3.5" />
                    <span>{folderConnected ? "Sync Now" : "Authorize & Sync"}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleRestoreFolder}
                    disabled={isSyncing}
                    className="h-8 px-3 rounded-full text-xs"
                  >
                    <Upload01Icon className="h-3.5 w-3.5" />
                    <span>Restore</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleDisconnectFolder}
                    className="h-8 px-3 rounded-full text-xs text-foreground/75 hover:text-destructive"
                  >
                    <span>Unlink</span>
                  </Button>
                </div>
              )}

              {(folderHint || !fsaSupported || (folderSupport && !folderSupport.supported)) &&
                !folderMeta && (
                  <div className="text-xs text-muted-foreground bg-card/65 rounded-xl px-3 py-2.5 leading-relaxed space-y-2">
                    <p>
                      {folderHint ||
                        (folderSupport?.reason === "brave_flag_disabled"
                          ? "Brave disables File System Access by default. Enable the flag below if you want folder auto-sync, or keep using automatic browser storage."
                          : folderSupport?.message ||
                            "Folder auto-sync works in Chromium browsers with File System Access enabled.")}
                    </p>
                    {folderSupport?.reason === "brave_flag_disabled" && (
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-mono text-foreground">
                          brave://flags/#file-system-access-api
                        </code>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={handleCopyBraveFlag}
                          className="h-7 px-2.5 rounded-full text-[11px] gap-1"
                        >
                          <Copy01Icon className="h-3 w-3" />
                          <span>Copy Flag URL</span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
            </div>
          </div>
        )}
      </div>

      {/* Clean Footer */}
      <footer className="shrink-0 px-6 py-3.5 border-t border-border/50 flex items-center justify-between gap-2 bg-card">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onOpenChange(false)}
          className="text-xs text-foreground/75 hover:text-foreground"
        >
          Close
        </Button>

        <div className="flex items-center gap-2">
          {activeTab === "ai" && hasUnsavedKeyEdit ? (
            <Button
              type="button"
              variant="blue"
              onClick={verifyAndSaveKey}
              disabled={isValidating}
              className="rounded-xl px-5 h-9"
            >
              {isValidating ? "Saving & Testing..." : "Save & Test Key"}
            </Button>
          ) : onOpenCreateSubject ? (
            <Button
              type="button"
              variant="blue"
              onClick={() => {
                onOpenChange(false);
                onOpenCreateSubject();
              }}
              className="rounded-xl px-5 h-9 gap-1.5"
            >
              <Add01Icon className="h-4 w-4" />
              <span>New Subject</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="blue"
              onClick={() => onOpenChange(false)}
              className="rounded-xl px-5 h-9"
            >
              Done
            </Button>
          )}
        </div>
      </footer>
    </MorphDialog>
  );
}
