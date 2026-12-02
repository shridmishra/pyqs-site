export const STORAGE_KEYS = {
  NOTES: "pyqs_site_custom_notes",
  SCRATCHPAD: "pyqs_site_scratchpad",
  TIMETABLE: "pyqs_site_timetable_v1",
  THEME: "pyqs_site_theme",
  ACTIVE_VIEW: "pyqs_site_active_view",
  ACTIVE_SUBJECT: "pyqs_site_active_subject",
  GEMINI_KEY: "pyqs_site_gemini_key",
  GEMINI_MODEL: "pyqs_site_gemini_model",
  GEMINI_INTELLIGENCE: "pyqs_site_gemini_intelligence",
  GEMINI_MODELS_CACHE: "pyqs_site_gemini_models_cache",
  GEMINI_MODELS_FETCHED_AT: "pyqs_site_gemini_models_fetched_at",
} as const;

const LEGACY_KEY_MAP: ReadonlyArray<readonly [string, string]> = [
  ["pyq_studio_custom_notes", STORAGE_KEYS.NOTES],
  ["pyq_studio_scratchpad", STORAGE_KEYS.SCRATCHPAD],
  ["pyq_studio_timetable_v1", STORAGE_KEYS.TIMETABLE],
  ["pyq_studio_theme", STORAGE_KEYS.THEME],
  ["pyq_studio_active_view", STORAGE_KEYS.ACTIVE_VIEW],
  ["pyq_studio_active_subject", STORAGE_KEYS.ACTIVE_SUBJECT],
  ["pyq_studio_gemini_key", STORAGE_KEYS.GEMINI_KEY],
  ["pyq_studio_gemini_model", STORAGE_KEYS.GEMINI_MODEL],
  ["pyq_studio_gemini_intelligence", STORAGE_KEYS.GEMINI_INTELLIGENCE],
  ["pyq_studio_gemini_models_cache", STORAGE_KEYS.GEMINI_MODELS_CACHE],
  ["pyq_studio_gemini_models_fetched_at", STORAGE_KEYS.GEMINI_MODELS_FETCHED_AT],
];

/**
 * One-time non-destructive migration of localStorage keys from older builds.
 */
export function migrateLegacyStorageKeys(): void {
  if (typeof window === "undefined") return;
  try {
    for (const [oldKey, newKey] of LEGACY_KEY_MAP) {
      const oldVal = window.localStorage.getItem(oldKey);
      if (oldVal !== null && window.localStorage.getItem(newKey) === null) {
        window.localStorage.setItem(newKey, oldVal);
      }
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
export const DEFAULT_INTELLIGENCE_LEVEL = "low" as const;

export interface GeminiModelOption {
  id: string;
  label: string;
  tag: string;
}

export const GEMINI_MODEL_OPTIONS: GeminiModelOption[] = [
  {
    id: "gemini-4-hydrogen",
    label: "Gemini 4 Hydrogen",
    tag: "Default",
  },
  {
    id: "gemini-4-neon",
    label: "Gemini 4 Neon",
    tag: "Fast Frontier",
  },
  {
    id: "gemini-4-carbon",
    label: "Gemini 4 Carbon",
    tag: "Deep",
  },
  {
    id: "gemini-3.8-flash",
    label: "Gemini 3.8 Flash",
    tag: "Legacy Flash",
  },
];

export const EXAM_YEARS: string[] = [];
