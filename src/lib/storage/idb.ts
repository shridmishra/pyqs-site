import { SubjectDataset } from "@/types";
import {
  mirrorSubjectToOpfs,
  readAllSubjectsFromOpfs,
  removeSubjectFromOpfs,
} from "./opfs";

const DB_NAME = "pyqs_site_db";
const DB_VERSION = 1;

const STORES = {
  SUBJECTS: "subjects",
  USER_STATE: "userState",
  SETTINGS: "settings",
} as const;

export interface StorageStatus {
  supported: boolean;
  persisted: boolean;
  usageBytes: number;
  quotaBytes: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not available in this environment."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.SUBJECTS)) {
        db.createObjectStore(STORES.SUBJECTS, { keyPath: "subject.id" });
      }
      if (!db.objectStoreNames.contains(STORES.USER_STATE)) {
        db.createObjectStore(STORES.USER_STATE, { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
        db.createObjectStore(STORES.SETTINGS, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
  });
}

async function withStore<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = fn(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error(`IndexedDB request failed on ${storeName}`));
    tx.oncomplete = () => db.close();
    tx.onerror = () => db.close();
  });
}

export async function saveSubjectToIdb(dataset: SubjectDataset): Promise<void> {
  const enriched: SubjectDataset = {
    ...dataset,
    subject: {
      ...dataset.subject,
      updated_at: new Date().toISOString(),
      created_at: dataset.subject.created_at || new Date().toISOString(),
    },
  };
  await withStore(STORES.SUBJECTS, "readwrite", (store) => store.put(enriched));
  mirrorSubjectToOpfs(enriched).catch(() => {});
}

export async function getAllSubjectsFromIdb(): Promise<SubjectDataset[]> {
  try {
    const rows = await withStore<SubjectDataset[]>(STORES.SUBJECTS, "readonly", (store) =>
      store.getAll()
    );
    if (Array.isArray(rows) && rows.length > 0) {
      return rows;
    }
    // Fallback: self-heal from OPFS mirror if IndexedDB was cleared
    const opfsRows = await readAllSubjectsFromOpfs();
    for (const row of opfsRows) {
      await withStore(STORES.SUBJECTS, "readwrite", (store) => store.put(row)).catch(() => {});
    }
    return opfsRows;
  } catch (err) {
    console.warn("IndexedDB getAllSubjects failed:", err);
    return await readAllSubjectsFromOpfs();
  }
}

export async function getSubjectFromIdb(id: string): Promise<SubjectDataset | null> {
  try {
    const row = await withStore<SubjectDataset | undefined>(
      STORES.SUBJECTS,
      "readonly",
      (store) => store.get(id)
    );
    return row || null;
  } catch {
    return null;
  }
}

export async function deleteSubjectFromIdb(id: string): Promise<void> {
  await withStore(STORES.SUBJECTS, "readwrite", (store) => store.delete(id));
  removeSubjectFromOpfs(id).catch(() => {});
}

export async function saveUserStateToIdb<T>(key: string, value: T): Promise<void> {
  try {
    await withStore(STORES.USER_STATE, "readwrite", (store) =>
      store.put({ key, value, updatedAt: new Date().toISOString() })
    );
  } catch (err) {
    console.warn("Failed to persist userState to IndexedDB:", err);
  }
}

export async function getUserStateFromIdb<T>(key: string): Promise<T | null> {
  try {
    const row = await withStore<{ key: string; value: T } | undefined>(
      STORES.USER_STATE,
      "readonly",
      (store) => store.get(key)
    );
    return row ? row.value : null;
  } catch {
    return null;
  }
}

export async function getAllUserStateFromIdb(): Promise<Record<string, unknown>> {
  try {
    const rows = await withStore<Array<{ key: string; value: unknown }>>(
      STORES.USER_STATE,
      "readonly",
      (store) => store.getAll()
    );
    const out: Record<string, unknown> = {};
    for (const row of rows || []) {
      out[row.key] = row.value;
    }
    return out;
  } catch {
    return {};
  }
}

export async function saveSettingToIdb<T>(key: string, value: T): Promise<void> {
  try {
    await withStore(STORES.SETTINGS, "readwrite", (store) =>
      store.put({ key, value, updatedAt: new Date().toISOString() })
    );
  } catch (err) {
    console.warn("Failed to save setting to IndexedDB:", err);
  }
}

export async function getSettingFromIdb<T>(key: string): Promise<T | null> {
  try {
    const row = await withStore<{ key: string; value: T } | undefined>(
      STORES.SETTINGS,
      "readonly",
      (store) => store.get(key)
    );
    return row ? row.value : null;
  } catch {
    return null;
  }
}

export async function deleteSettingFromIdb(key: string): Promise<void> {
  try {
    await withStore(STORES.SETTINGS, "readwrite", (store) => store.delete(key));
  } catch {
    // ignore
  }
}

/**
 * Requests browser persistent storage so IndexedDB is protected against automatic eviction.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) {
    return false;
  }
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function getStorageStatus(): Promise<StorageStatus> {
  if (typeof navigator === "undefined" || !("indexedDB" in window)) {
    return { supported: false, persisted: false, usageBytes: 0, quotaBytes: 0 };
  }
  let persisted = false;
  let usageBytes = 0;
  let quotaBytes = 0;

  try {
    if (navigator.storage?.persisted) {
      persisted = await navigator.storage.persisted();
    }
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      usageBytes = est.usage || 0;
      quotaBytes = est.quota || 0;
    }
  } catch {
    // ignore
  }

  return {
    supported: true,
    persisted,
    usageBytes,
    quotaBytes,
  };
}
