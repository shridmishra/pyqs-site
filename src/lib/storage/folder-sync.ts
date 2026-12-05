import { isSecretStorageKey } from "@/lib/constants";
import { SubjectDataset } from "@/types";
import {
  deleteSettingFromIdb,
  getAllSubjectsFromIdb,
  getAllUserStateFromIdb,
  getSettingFromIdb,
  saveSettingToIdb,
  saveSubjectToIdb,
  saveUserStateToIdb,
} from "./idb";

const DIR_HANDLE_KEY = "pc_sync_directory_handle";
const DIR_META_KEY = "pc_sync_meta";

export interface FolderSyncMeta {
  folderName: string;
  lastSyncedAt: string;
}

interface FsaPermissionDescriptor {
  mode: "read" | "readwrite";
}

interface FsaDirectoryHandle extends FileSystemDirectoryHandle {
  queryPermission?: (desc: FsaPermissionDescriptor) => Promise<PermissionState>;
  requestPermission?: (desc: FsaPermissionDescriptor) => Promise<PermissionState>;
  values?: () => AsyncIterable<FileSystemHandle>;
}

export function isFileSystemAccessSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext !== false &&
    "showDirectoryPicker" in window &&
    typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker === "function"
  );
}

export type FolderSyncBlockerReason =
  | "supported"
  | "insecure_context"
  | "brave_flag_disabled"
  | "unsupported_browser";

export interface FolderSyncSupportInfo {
  supported: boolean;
  reason: FolderSyncBlockerReason;
  isBrave: boolean;
  message: string;
}

export async function isBraveBrowser(): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as unknown as {
    brave?: { isBrave?: () => Promise<boolean> };
  };
  if (typeof nav.brave?.isBrave === "function") {
    try {
      return await nav.brave.isBrave();
    } catch {
      return true;
    }
  }
  return Boolean(nav.brave);
}

export async function getFolderSyncSupportInfo(): Promise<FolderSyncSupportInfo> {
  if (typeof window === "undefined") {
    return {
      supported: false,
      reason: "unsupported_browser",
      isBrave: false,
      message: "Live folder linking is only available in the browser.",
    };
  }

  const brave = await isBraveBrowser();

  if (!window.isSecureContext) {
    return {
      supported: false,
      reason: "insecure_context",
      isBrave: brave,
      message:
        "Live folder linking requires HTTPS (pyqs.site) or http://localhost. It is blocked on plain HTTP IP addresses.",
    };
  }

  if (isFileSystemAccessSupported()) {
    return {
      supported: true,
      reason: "supported",
      isBrave: brave,
      message: "",
    };
  }

  if (brave) {
    return {
      supported: false,
      reason: "brave_flag_disabled",
      isBrave: true,
      message:
        "Brave disables File System Access (showDirectoryPicker) by default. Open brave://flags/#file-system-access-api, set it to Enabled, and relaunch Brave — or use Export All below.",
    };
  }

  return {
    supported: false,
    reason: "unsupported_browser",
    isBrave: false,
    message:
      "Live folder linking requires Chrome, Edge, Arc, or Brave (with File System Access flag enabled). Use Export All below on this browser.",
  };
}

async function ensureReadWritePermission(
  handle: FileSystemDirectoryHandle,
  promptUser: boolean
): Promise<boolean> {
  const fsa = handle as FsaDirectoryHandle;
  if (!fsa.queryPermission) return true;
  const current = await fsa.queryPermission({ mode: "readwrite" });
  if (current === "granted") return true;
  if (!promptUser || !fsa.requestPermission) return false;
  const requested = await fsa.requestPermission({ mode: "readwrite" });
  return requested === "granted";
}

export async function getSavedFolderHandle(): Promise<FileSystemDirectoryHandle | null> {
  const handle = await getSettingFromIdb<FileSystemDirectoryHandle>(DIR_HANDLE_KEY);
  return handle || null;
}

export async function getFolderSyncMeta(): Promise<FolderSyncMeta | null> {
  return getSettingFromIdb<FolderSyncMeta>(DIR_META_KEY);
}

export async function checkFolderSyncPermission(): Promise<{
  connected: boolean;
  needsPermission: boolean;
  meta: FolderSyncMeta | null;
}> {
  const handle = await getSavedFolderHandle();
  const meta = await getFolderSyncMeta();
  if (!handle) {
    return { connected: false, needsPermission: false, meta: null };
  }
  const granted = await ensureReadWritePermission(handle, false);
  return {
    connected: granted,
    needsPermission: !granted,
    meta: meta || { folderName: handle.name, lastSyncedAt: "" },
  };
}

async function writeJsonFile(
  dir: FileSystemDirectoryHandle,
  filename: string,
  data: unknown
): Promise<void> {
  const fileHandle = await dir.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(JSON.stringify(data, null, 2));
  await writable.close();
}

function collectLocalStorageState(): Record<string, unknown> {
  if (typeof window === "undefined") return {};
  const snapshot: Record<string, unknown> = {};
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (!key) continue;
    if (isSecretStorageKey(key)) continue; // Never write raw API keys to plain sync files
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) snapshot[key] = JSON.parse(raw);
    } catch {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) snapshot[key] = raw;
    }
  }
  return snapshot;
}

/**
 * Connects a local folder on the user's PC and immediately writes all subjects + state.
 */
export async function connectLocalFolder(): Promise<FolderSyncMeta> {
  const support = await getFolderSyncSupportInfo();
  if (!support.supported) {
    throw new Error(support.message);
  }

  const picker = (
    window as unknown as {
      showDirectoryPicker: (opts?: { mode?: "readwrite"; id?: string }) => Promise<FileSystemDirectoryHandle>;
    }
  ).showDirectoryPicker;

  const handle = await picker({ mode: "readwrite", id: "pyqs-site-workspace" });
  const granted = await ensureReadWritePermission(handle, true);
  if (!granted) {
    throw new Error("Folder write permission was declined.");
  }

  await saveSettingToIdb(DIR_HANDLE_KEY, handle);
  const meta: FolderSyncMeta = {
    folderName: handle.name,
    lastSyncedAt: new Date().toISOString(),
  };
  await saveSettingToIdb(DIR_META_KEY, meta);

  await syncAllToConnectedFolder(true);
  return meta;
}

export async function disconnectLocalFolder(): Promise<void> {
  await deleteSettingFromIdb(DIR_HANDLE_KEY);
  await deleteSettingFromIdb(DIR_META_KEY);
}

/**
 * Writes all IndexedDB subjects and user study state into the connected PC folder.
 */
export async function syncAllToConnectedFolder(promptIfNeeded = false): Promise<boolean> {
  const handle = await getSavedFolderHandle();
  if (!handle) return false;
  const granted = await ensureReadWritePermission(handle, promptIfNeeded);
  if (!granted) return false;

  const subjectsDir = await handle.getDirectoryHandle("subjects", { create: true });
  const subjects = await getAllSubjectsFromIdb();

  for (const bundle of subjects) {
    const safeId = bundle.subject.id.replace(/[^a-zA-Z0-9_-]/g, "_");
    await writeJsonFile(subjectsDir, `${safeId}.json`, bundle);
  }

  const idbState = await getAllUserStateFromIdb();
  const lsState = collectLocalStorageState();
  await writeJsonFile(handle, "state.json", {
    schema: "pyqs-site-state-v1",
    updatedAt: new Date().toISOString(),
    userState: idbState,
    localStorage: lsState,
  });

  await writeJsonFile(handle, "manifest.json", {
    app: "pyqs.site",
    version: 1,
    updatedAt: new Date().toISOString(),
    subjectIds: subjects.map((s) => s.subject.id),
  });

  await saveSettingToIdb<FolderSyncMeta>(DIR_META_KEY, {
    folderName: handle.name,
    lastSyncedAt: new Date().toISOString(),
  });
  return true;
}

export async function syncSingleSubjectToFolder(dataset: SubjectDataset): Promise<void> {
  try {
    const handle = await getSavedFolderHandle();
    if (!handle) return;
    const granted = await ensureReadWritePermission(handle, false);
    if (!granted) return;

    const subjectsDir = await handle.getDirectoryHandle("subjects", { create: true });
    const safeId = dataset.subject.id.replace(/[^a-zA-Z0-9_-]/g, "_");
    await writeJsonFile(subjectsDir, `${safeId}.json`, dataset);

    await saveSettingToIdb<FolderSyncMeta>(DIR_META_KEY, {
      folderName: handle.name,
      lastSyncedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Folder sync single subject skipped:", err);
  }
}

export async function removeSubjectFromConnectedFolder(subjectId: string): Promise<void> {
  try {
    const handle = await getSavedFolderHandle();
    if (!handle) return;
    const granted = await ensureReadWritePermission(handle, false);
    if (!granted) return;
    const subjectsDir = await handle.getDirectoryHandle("subjects", { create: false });
    const safeId = subjectId.replace(/[^a-zA-Z0-9_-]/g, "_");
    await subjectsDir.removeEntry(`${safeId}.json`);
  } catch {
    // ignore if missing
  }
}

/**
 * Restores subjects & progress state from an already-populated PC folder back into IndexedDB & localStorage.
 */
export async function restoreFromConnectedFolder(): Promise<{
  restoredSubjects: number;
  restoredKeys: number;
}> {
  const handle = await getSavedFolderHandle();
  if (!handle) {
    throw new Error("No PC folder is currently connected.");
  }
  const granted = await ensureReadWritePermission(handle, true);
  if (!granted) {
    throw new Error("Permission to read the connected PC folder was denied.");
  }

  let restoredSubjects = 0;
  let restoredKeys = 0;

  try {
    const subjectsDir = await handle.getDirectoryHandle("subjects", { create: false });
    const fsaDir = subjectsDir as FsaDirectoryHandle;
    if (fsaDir.values) {
      for await (const entry of fsaDir.values()) {
        if (entry.kind === "file" && entry.name.endsWith(".json")) {
          const fileHandle = entry as FileSystemFileHandle;
          const file = await fileHandle.getFile();
          const parsed = JSON.parse(await file.text()) as SubjectDataset;
          if (parsed?.subject?.id && Array.isArray(parsed.questions)) {
            await saveSubjectToIdb(parsed);
            restoredSubjects += 1;
          }
        }
      }
    }
  } catch {
    // subjects folder may not exist yet
  }

  try {
    const stateHandle = await handle.getFileHandle("state.json", { create: false });
    const file = await stateHandle.getFile();
    const parsed = JSON.parse(await file.text()) as {
      userState?: Record<string, unknown>;
      localStorage?: Record<string, unknown>;
    };

    if (parsed.userState) {
      for (const [key, val] of Object.entries(parsed.userState)) {
        await saveUserStateToIdb(key, val);
        restoredKeys += 1;
      }
    }
    if (parsed.localStorage && typeof window !== "undefined") {
      for (const [key, val] of Object.entries(parsed.localStorage)) {
        const serialized = typeof val === "string" ? val : JSON.stringify(val);
        window.localStorage.setItem(key, serialized);
        restoredKeys += 1;
      }
    }
  } catch {
    // state.json may not exist yet
  }

  return { restoredSubjects, restoredKeys };
}
