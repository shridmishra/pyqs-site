import { isSecretStorageKey } from "@/lib/constants";
import { SubjectDataset } from "@/types";
import {
  getAllSubjectsFromIdb,
  getAllUserStateFromIdb,
  saveSubjectToIdb,
  saveUserStateToIdb,
} from "./idb";
import { syncAllToConnectedFolder, syncSingleSubjectToFolder } from "./folder-sync";

export interface WorkspaceBackupPayload {
  schema: "pyqs-site-workspace-v1" | "pyq-studio-workspace-v1";
  exportedAt: string;
  subjects: SubjectDataset[];
  userState: Record<string, unknown>;
  localStorage: Record<string, unknown>;
}

export interface SingleSubjectBackupPayload {
  schema: "pyqs-site-subject-v1" | "pyq-studio-subject-v1";
  exportedAt: string;
  bundle: SubjectDataset;
}

const WORKSPACE_SCHEMAS = new Set(["pyqs-site-workspace-v1", "pyq-studio-workspace-v1"]);
const SUBJECT_SCHEMAS = new Set(["pyqs-site-subject-v1", "pyq-studio-subject-v1"]);

function triggerJsonDownload(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportFullWorkspaceBackup(): Promise<void> {
  const subjects = await getAllSubjectsFromIdb();
  const userState = await getAllUserStateFromIdb();
  const localStorageSnapshot: Record<string, unknown> = {};

  if (typeof window !== "undefined") {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || isSecretStorageKey(key)) continue;
      const raw = window.localStorage.getItem(key);
      if (raw === null) continue;
      try {
        localStorageSnapshot[key] = JSON.parse(raw);
      } catch {
        localStorageSnapshot[key] = raw;
      }
    }
  }

  const payload: WorkspaceBackupPayload = {
    schema: "pyqs-site-workspace-v1",
    exportedAt: new Date().toISOString(),
    subjects,
    userState,
    localStorage: localStorageSnapshot,
  };

  const dateTag = new Date().toISOString().slice(0, 10);
  triggerJsonDownload(`pyqs-site-backup-${dateTag}.json`, payload);
}

export function exportSingleSubjectBundle(bundle: SubjectDataset): void {
  const payload: SingleSubjectBackupPayload = {
    schema: "pyqs-site-subject-v1",
    exportedAt: new Date().toISOString(),
    bundle,
  };
  const slug = bundle.subject.id.replace(/[^a-zA-Z0-9_-]/g, "-").toLowerCase();
  triggerJsonDownload(`${slug}.pyqs.json`, payload);
}

export async function importBackupFile(file: File): Promise<{
  importedSubjects: SubjectDataset[];
  kind: "workspace" | "subject";
}> {
  const text = await file.text();
  const parsed = JSON.parse(text) as
    | WorkspaceBackupPayload
    | SingleSubjectBackupPayload
    | SubjectDataset;

  if (
    "schema" in parsed &&
    typeof parsed.schema === "string" &&
    WORKSPACE_SCHEMAS.has(parsed.schema) &&
    Array.isArray((parsed as WorkspaceBackupPayload).subjects)
  ) {
    const workspace = parsed as WorkspaceBackupPayload;
    const importedSubjects: SubjectDataset[] = [];
    for (const bundle of workspace.subjects) {
      if (bundle?.subject?.id && Array.isArray(bundle.questions)) {
        const normalized: SubjectDataset = {
          ...bundle,
          subject: { ...bundle.subject, is_custom: true },
        };
        await saveSubjectToIdb(normalized);
        importedSubjects.push(normalized);
      }
    }
    if (workspace.userState) {
      for (const [k, v] of Object.entries(workspace.userState)) {
        await saveUserStateToIdb(k, v);
      }
    }
    if (workspace.localStorage && typeof window !== "undefined") {
      for (const [k, v] of Object.entries(workspace.localStorage)) {
        if (isSecretStorageKey(k)) continue;
        window.localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
      }
    }
    await syncAllToConnectedFolder(false);
    return { importedSubjects, kind: "workspace" };
  }

  const candidateBundle =
    "schema" in parsed && typeof parsed.schema === "string" && SUBJECT_SCHEMAS.has(parsed.schema)
      ? (parsed as SingleSubjectBackupPayload).bundle
      : (parsed as SubjectDataset);

  if (candidateBundle?.subject?.id && Array.isArray(candidateBundle.questions)) {
    const normalized: SubjectDataset = {
      ...candidateBundle,
      subject: {
        ...candidateBundle.subject,
        is_custom: true,
        is_template: false,
      },
    };
    await saveSubjectToIdb(normalized);
    await syncSingleSubjectToFolder(normalized);
    return { importedSubjects: [normalized], kind: "subject" };
  }

  throw new Error("Invalid pyqs.site backup or subject file.");
}
