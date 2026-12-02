import { SubjectDataset } from "@/types";

interface OpfsDirHandle extends FileSystemDirectoryHandle {
  values?: () => AsyncIterable<FileSystemHandle>;
}

export function isOpfsSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.storage?.getDirectory === "function"
  );
}

async function getOpfsSubjectsDir(dirName = "pyqs-site-subjects", create = true): Promise<FileSystemDirectoryHandle | null> {
  if (!isOpfsSupported()) return null;
  try {
    const root = await navigator.storage.getDirectory();
    return await root.getDirectoryHandle(dirName, { create });
  } catch {
    return null;
  }
}

export async function mirrorSubjectToOpfs(dataset: SubjectDataset): Promise<void> {
  try {
    const dir = await getOpfsSubjectsDir();
    if (!dir) return;
    const safeId = dataset.subject.id.replace(/[^a-zA-Z0-9_-]/g, "_");
    const fileHandle = await dir.getFileHandle(`${safeId}.json`, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify(dataset));
    await writable.close();
  } catch {
    // non-fatal mirror
  }
}

export async function removeSubjectFromOpfs(subjectId: string): Promise<void> {
  try {
    const dir = await getOpfsSubjectsDir();
    if (!dir) return;
    const safeId = subjectId.replace(/[^a-zA-Z0-9_-]/g, "_");
    await dir.removeEntry(`${safeId}.json`);
  } catch {
    // ignore
  }
}

export async function readAllSubjectsFromOpfs(): Promise<SubjectDataset[]> {
  try {
    const dir = (await getOpfsSubjectsDir()) as OpfsDirHandle | null;
    if (!dir || !dir.values) return [];
    const results: SubjectDataset[] = [];
    for await (const entry of dir.values()) {
      if (entry.kind === "file" && entry.name.endsWith(".json")) {
        try {
          const file = await (entry as FileSystemFileHandle).getFile();
          const parsed = JSON.parse(await file.text()) as SubjectDataset;
          if (parsed?.subject?.id && Array.isArray(parsed.questions)) {
            results.push(parsed);
          }
        } catch {
          // skip corrupt entry
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}
