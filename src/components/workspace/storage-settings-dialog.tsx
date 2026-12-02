"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MorphDialog,
  MorphDialogTitle,
} from "@/components/ui/morph-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  ArrowRight01Icon,
  ChevronLeftIcon,
  Add01Icon,
  Copy01Icon,
} from "@/components/ui/icons";
import { toast } from "@/components/ui/sonner";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_INTELLIGENCE_LEVEL,
  GEMINI_MODEL_OPTIONS,
  GeminiModelOption,
  STORAGE_KEYS,
} from "@/lib/constants";
import {
  isExcludedModel,
  listAvailableGeminiModels,
  validateGeminiKey,
} from "@/lib/ai/gemini-client";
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
import { IntelligenceLevel, SubjectDataset } from "@/types";
import { cn } from "@/lib/utils";

interface StorageSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  morphId?: string;
  onMorphRelease?: () => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  preferredModel: string;
  onPreferredModelChange: (model: string) => void;
  intelligence: IntelligenceLevel;
  onIntelligenceChange: (level: IntelligenceLevel) => void;
  availableModels?: GeminiModelOption[];
  onAvailableModelsChange?: (models: GeminiModelOption[]) => void;
  activeDataset: SubjectDataset;
  onSubjectsImported: (imported: SubjectDataset[]) => void;
  onOpenCreateSubject?: () => void;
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
  apiKey,
  onApiKeyChange,
  preferredModel,
  onPreferredModelChange,
  intelligence,
  onIntelligenceChange,
  availableModels,
  onAvailableModelsChange,
  activeDataset,
  onSubjectsImported,
  onOpenCreateSubject,
}: StorageSettingsDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isRefreshingModels, setIsRefreshingModels] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [modelList, setModelList] = useState<GeminiModelOption[]>(
    availableModels && availableModels.length > 0
      ? availableModels
      : GEMINI_MODEL_OPTIONS
  );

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

  // Always check live models when opening modal if API key is present
  useEffect(() => {
    if (!open) return;
    setDraftKey(apiKey);
    setKeyError(null);
    setPersistHint(null);
    setFolderHint(null);
    setStep(1);
    if (availableModels && availableModels.length > 0) {
      const filtered = availableModels.filter((m) => !isExcludedModel(m.id));
      setModelList(filtered.length > 0 ? filtered : GEMINI_MODEL_OPTIONS);
    } else {
      setModelList(GEMINI_MODEL_OPTIONS);
    }
    refreshStatus();

    if (apiKey.trim()) {
      setIsRefreshingModels(true);
      listAvailableGeminiModels(apiKey)
        .then((liveModels) => {
          if (liveModels.length > 0) {
            setModelList(liveModels);
            onAvailableModelsChange?.(liveModels);
            localStorage.setItem(
              STORAGE_KEYS.GEMINI_MODELS_CACHE,
              JSON.stringify(liveModels)
            );
            localStorage.setItem(
              STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT,
              String(Date.now())
            );
            if (!liveModels.some((m) => m.id === preferredModel)) {
              const preferred =
                liveModels.find((m) => m.id === DEFAULT_GEMINI_MODEL)?.id ||
                liveModels[0].id;
              onPreferredModelChange(preferred);
              localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, preferred);
            }
          }
        })
        .catch(() => {})
        .finally(() => setIsRefreshingModels(false));
    }
  }, [open, apiKey, availableModels, preferredModel, onAvailableModelsChange, onPreferredModelChange]);

  const handleVerifyAndContinue = async () => {
    const trimmed = draftKey.trim();
    if (!trimmed) {
      setKeyError("Paste your Gemini API key from Google AI Studio first.");
      return;
    }

    setIsValidating(true);
    setKeyError(null);
    const res = await validateGeminiKey(
      trimmed,
      preferredModel || DEFAULT_GEMINI_MODEL
    );
    setIsValidating(false);

    if (res.ok) {
      onApiKeyChange(trimmed);
      localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, trimmed);

      if (res.models && res.models.length > 0) {
        setModelList(res.models);
        onAvailableModelsChange?.(res.models);
        localStorage.setItem(
          STORAGE_KEYS.GEMINI_MODELS_CACHE,
          JSON.stringify(res.models)
        );
        localStorage.setItem(
          STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT,
          String(Date.now())
        );
        if (!res.models.some((m) => m.id === preferredModel)) {
          const preferred =
            res.models.find((m) => m.id === DEFAULT_GEMINI_MODEL)?.id ||
            res.models[0].id;
          onPreferredModelChange(preferred);
          localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, preferred);
        }
      }

      toast.success("Gemini key verified & models synced");
      setStep(2);
    } else {
      setKeyError(res.error || "Could not verify this API key.");
    }
  };

  const handleClearKey = () => {
    setDraftKey("");
    setKeyError(null);
    onApiKeyChange("");
    localStorage.removeItem(STORAGE_KEYS.GEMINI_KEY);
    toast.info("Removed API key from this browser.");
  };

  const handleLockStorage = async () => {
    const ok = await requestPersistentStorage();
    await refreshStatus();
    if (ok) {
      setPersistHint(null);
      toast.success("Browser persistent lock active.");
    } else {
      setPersistHint(
        "Auto-managed by your browser. Link a PC folder or export a .json backup below for permanent storage."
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

  return (
    <MorphDialog
      open={open}
      onOpenChange={onOpenChange}
      morphId={morphId}
      onMorphRelease={onMorphRelease}
      ariaLabel="Quick Setup"
      className="w-[95vw] max-w-3xl h-[560px] max-h-[88vh] p-0 gap-0 overflow-hidden flex flex-col"
    >
      {/* Clean Top Step Navbar */}
      <header className="shrink-0 px-6 py-3.5 border-b border-border/50 flex flex-wrap items-center justify-between gap-3 pr-12 bg-secondary/35">
        <div className="flex items-center gap-2.5">
          <MorphDialogTitle className="font-heading text-base font-semibold text-foreground">
            Quick Setup
          </MorphDialogTitle>
            <Badge
              variant={apiKey ? "sky" : "subtle"}
              className="text-[11px] font-medium rounded-full px-2.5 py-0.5"
            >
              {apiKey ? "Key Ready" : "Key Needed"}
            </Badge>
          </div>

          <nav className="flex items-center gap-1.5" aria-label="Setup Steps">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep(1)}
              className={cn(
                "h-8 px-3.5 rounded-full text-xs gap-2 transition-all",
                step === 1
                  ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                  : "bg-secondary/80 text-foreground/75 hover:text-foreground"
              )}
            >
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-card/85 text-[10px] font-bold">
                {apiKey ? <Tick02Icon className="h-2.5 w-2.5" /> : "1"}
              </span>
              <span>Gemini Key</span>
            </Button>

            <ArrowRight01Icon className="h-3.5 w-3.5 text-foreground/40 shrink-0" />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep(2)}
              className={cn(
                "h-8 px-3.5 rounded-full text-xs gap-2 transition-all",
                step === 2
                  ? "bg-[var(--accent-blue-bg)] text-[var(--accent-blue-fg)] font-semibold shadow-2xs"
                  : "bg-secondary/80 text-foreground/75 hover:text-foreground"
              )}
            >
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-card/85 text-[10px] font-bold">
                {folderConnected ? <Tick02Icon className="h-2.5 w-2.5" /> : "2"}
              </span>
              <span>PC Storage</span>
            </Button>
          </nav>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {step === 1 && (
            <>
              {/* Section 1: API Key Input with explicit Label Above */}
              <div className="rounded-2xl bg-[var(--accent-blue-bg)]/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="setup-gemini-key"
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

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="setup-gemini-key"
                      type={showKey ? "text" : "password"}
                      value={draftKey}
                      onChange={(e) => {
                        setDraftKey(e.target.value);
                        setKeyError(null);
                      }}
                      placeholder="AIzaSy..."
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

                  {apiKey && (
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

                <p className="text-xs text-foreground/75">
                  Stored locally in your browser. Live models auto-update on every check.
                </p>
              </div>

              {/* Section 2: Clean Left-Label / Right-Badges Selection Card */}
              <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold text-foreground">
                      Default Model
                    </span>
                    {isRefreshingModels && (
                      <span className="text-[11px] text-foreground/60">Checking...</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center sm:justify-end gap-1.5">
                    {modelList.map((m) => {
                      const active = preferredModel === m.id;
                      return (
                        <Button
                          key={m.id}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            onPreferredModelChange(m.id);
                            localStorage.setItem(STORAGE_KEYS.GEMINI_MODEL, m.id);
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

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground shrink-0">
                    Intelligence Level
                  </span>
                  <div className="flex items-center sm:justify-end gap-1.5">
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

          {step === 2 && (
            <div className="space-y-3.5">
              {/* Browser Storage */}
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
                        variant="ghost"
                        size="sm"
                        onClick={handleLockStorage}
                        className="h-7 px-3 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs"
                      >
                        Lock
                      </Button>
                    )}
                  </div>
                </div>
                {persistHint && (
                  <p className="text-xs text-foreground/80 leading-relaxed">
                    {persistHint}
                  </p>
                )}
              </div>

              {/* PC Folder Auto-Sync */}
              <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Folder01Icon className="h-4 w-4 shrink-0 text-[var(--accent-blue-fg)]" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground truncate">
                        {folderMeta
                          ? `Folder: ${folderMeta.folderName}`
                          : "PC Folder Auto-Sync"}
                      </div>
                      <p className="text-xs text-foreground/75 truncate">
                        {folderMeta
                          ? folderNeedsPerm
                            ? "Click Authorize & Sync to resume"
                            : "Auto-saving JSON files to your hard drive"
                          : "Save subjects directly to a local folder"}
                      </p>
                    </div>
                  </div>

                  {!folderMeta && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleConnectFolder}
                      disabled={isSyncing}
                      className="h-8 px-3.5 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs shrink-0"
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
                      onClick={handleSyncNow}
                      disabled={isSyncing}
                      className="h-8 px-3.5 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs"
                    >
                      <RotateCcwIcon className="h-3.5 w-3.5" />
                      <span>{folderConnected ? "Sync Now" : "Authorize & Sync"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={handleRestoreFolder}
                      disabled={isSyncing}
                      className="h-8 px-3 rounded-full text-xs bg-card/80 hover:bg-card text-foreground"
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
                    <div className="text-xs font-medium text-[var(--pastel-peach-foreground)] bg-[var(--pastel-peach-bg)] rounded-xl px-3 py-2.5 leading-relaxed space-y-2">
                      <p>
                        {folderHint ||
                          folderSupport?.message ||
                          "Live folder linking works in Chrome, Edge, Arc, or Brave (with File System Access flag enabled). Use Backup File below on this browser."}
                      </p>
                      {folderSupport?.reason === "brave_flag_disabled" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="rounded-md bg-card/85 px-2 py-0.5 text-[11px] font-mono text-foreground">
                            brave://flags/#file-system-access-api
                          </code>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={handleCopyBraveFlag}
                            className="h-7 px-2.5 rounded-full text-[11px] bg-card text-foreground hover:bg-card/85 shadow-2xs gap-1"
                          >
                            <Copy01Icon className="h-3 w-3" />
                            <span>Copy Flag URL</span>
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
              </div>

              {/* Portable Backup File */}
              <div className="rounded-2xl bg-secondary/45 border border-border/40 p-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Backup &amp; Share
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await exportFullWorkspaceBackup();
                      toast.success("Exported workspace backup (.json)");
                    }}
                    className="h-8 px-3 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs"
                  >
                    <Download01Icon className="h-3.5 w-3.5" />
                    <span>Export All</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      exportSingleSubjectBundle(activeDataset);
                      toast.success(`Exported ${activeDataset.subject.short_name}`);
                    }}
                    className="h-8 px-3 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs"
                  >
                    <Download01Icon className="h-3.5 w-3.5" />
                    <span>Share Subject</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 px-3 rounded-full text-xs bg-card text-foreground hover:bg-card/85 shadow-2xs"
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
            </div>
          )}
        </div>

        {/* Pinned Footer */}
        <footer className="shrink-0 px-6 py-3.5 border-t border-border/50 flex items-center justify-between gap-2 bg-card">
          {step === 1 ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStep(2)}
                className="text-xs text-foreground/75 hover:text-foreground"
              >
                Skip to Storage
              </Button>
              <Button
                type="button"
                variant="blue"
                onClick={handleVerifyAndContinue}
                disabled={isValidating}
                className="rounded-xl px-5 h-9"
              >
                <span>
                  {isValidating
                    ? "Verifying..."
                    : draftKey.trim()
                    ? "Verify & Next"
                    : "Verify Key"}
                </span>
                <ArrowRight01Icon className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStep(1)}
                className="text-xs gap-1.5 text-foreground/80 hover:text-foreground"
              >
                <ChevronLeftIcon className="h-4 w-4" />
                <span>Back</span>
              </Button>
              {onOpenCreateSubject ? (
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
            </>
          )}
        </footer>
      </MorphDialog>
  );
}
