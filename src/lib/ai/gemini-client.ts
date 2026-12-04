import { GoogleGenAI, Part, ThinkingLevel } from "@google/genai";
import { DEFAULT_GEMINI_MODEL, GeminiModelOption } from "@/lib/constants";
import { IntelligenceLevel } from "@/types";

export function createGeminiClient(apiKey: string): GoogleGenAI {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new Error("Please enter your Gemini API key first.");
  }
  return new GoogleGenAI({ apiKey: trimmed });
}

export function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || "Unknown error");
  if (raw.includes("API_KEY_INVALID") || raw.includes("401") || raw.includes("API key not valid")) {
    return "Invalid Gemini API key. Check your key in Google AI Studio and try again.";
  }
  if (raw.includes("429") || raw.toLowerCase().includes("quota") || raw.toLowerCase().includes("rate limit")) {
    return "Gemini API rate limit or quota reached. Wait a moment or pick another model.";
  }
  if (raw.includes("404") || raw.toLowerCase().includes("not found")) {
    return "Selected Gemini model is unavailable for this key. Pick another model from the list.";
  }
  if (raw.toLowerCase().includes("abort")) {
    return "Generation cancelled.";
  }
  return raw;
}

function prettifyModelName(id: string): string {
  return id
    .replace(/^models\//, "")
    .split("-")
    .map((part) => {
      if (/^\d/.test(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" ");
}

export function isExcludedModel(id: string): boolean {
  const lower = id.toLowerCase();
  if (!lower.startsWith("gemini-")) return true;
  if (
    lower.includes("argon") ||
    lower.includes("carbon") ||
    lower.includes("flash-lite") ||
    lower.includes("embedding") ||
    lower.includes("-tts") ||
    lower.includes("-live") ||
    lower.includes("-image") ||
    lower.includes("transcribe") ||
    lower.includes("robotics") ||
    lower.includes("computer-use") ||
    lower.includes("gemini-1.") ||
    lower.includes("gemini-2.") ||
    lower.includes("gemini-3.0") ||
    lower.includes("gemini-3.1") ||
    lower.includes("gemini-3.5") ||
    lower.includes("gemini-3.6") ||
    lower.includes("gemini-3-flash") ||
    lower.includes("gemini-3-pro") ||
    lower.includes("-001") ||
    lower.includes("-002")
  ) {
    return true;
  }
  return false;
}

/**
 * Ranks Gemini 4 Hydrogen first, newer Gemini 4.x/5+ releases high, and 3.8 Flash as fallback.
 */
function scoreModelPriority(id: string): number {
  const lower = id.toLowerCase();
  if (lower === "gemini-4-hydrogen") return 1000;

  const versionMatch = lower.match(/gemini-(\d+(?:\.\d+)?)/);
  const version = versionMatch ? parseFloat(versionMatch[1]) : 0;

  let score = version * 150;
  if (lower.includes("hydrogen")) score += 90;
  else if (lower.includes("neon")) score += 70;
  else if (lower.includes("carbon")) score += 50;
  else if (lower.includes("flash")) score += 30;

  if (lower.includes("preview") || lower.includes("exp")) score -= 5;
  return score;
}

/**
 * Fetches live generateContent-capable Gemini models available for the user's API key,
 * filtering out retired Flash/Argon models while auto-discovering any new Gemini releases.
 */
export async function listAvailableGeminiModels(
  apiKey: string
): Promise<GeminiModelOption[]> {
  const ai = createGeminiClient(apiKey);
  const pager = await ai.models.list({ config: { pageSize: 100 } });
  const collected: GeminiModelOption[] = [];
  const seen = new Set<string>();

  for await (const m of pager) {
    const rawName = (m.name || "").replace(/^models\//, "");
    if (!rawName || seen.has(rawName) || isExcludedModel(rawName)) continue;

    const methods = (m.supportedActions || []) as string[];
    if (methods.length > 0 && !methods.includes("generateContent")) {
      continue;
    }

    seen.add(rawName);
    const lower = rawName.toLowerCase();
    collected.push({
      id: rawName,
      label: m.displayName || prettifyModelName(rawName),
      tag:
        lower === "gemini-4-hydrogen"
          ? "Default"
          : lower.includes("neon")
          ? "Fast Frontier"
          : lower.includes("carbon")
          ? "Deep"
          : "New",
    });
  }

  collected.sort((a, b) => scoreModelPriority(b.id) - scoreModelPriority(a.id));
  return collected.slice(0, 4);
}

export interface ValidateGeminiKeyResult {
  ok: boolean;
  models?: GeminiModelOption[];
  testedModel?: string;
  responseText?: string;
  latencyMs?: number;
  error?: string;
}

export async function validateGeminiKey(
  apiKey: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<ValidateGeminiKeyResult> {
  try {
    const ai = createGeminiClient(apiKey);
    let models: GeminiModelOption[] = [];
    try {
      models = await listAvailableGeminiModels(apiKey);
    } catch {
      // Proceed to direct generateContent test if model listing is restricted
    }

    const candidates = Array.from(
      new Set(
        [
          model || DEFAULT_GEMINI_MODEL,
          ...(models.map((m) => m.id)),
          DEFAULT_GEMINI_MODEL,
        ].filter(Boolean)
      )
    );

    let lastErr: unknown = null;
    for (const candidateModel of candidates) {
      try {
        const started = typeof performance !== "undefined" ? performance.now() : Date.now();
        const res = await ai.models.generateContent({
          model: candidateModel,
          contents: "Reply with exactly: OK",
          config: supportsThinkingLevel(candidateModel)
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : undefined,
        });
        const ended = typeof performance !== "undefined" ? performance.now() : Date.now();
        const text = (res.text || "").trim();
        return {
          ok: true,
          models: models.length > 0 ? models : undefined,
          testedModel: candidateModel,
          responseText: text || "OK",
          latencyMs: Math.max(1, Math.round(ended - started)),
        };
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err || "");
        // Only fall through to next candidate on model-unavailable errors; fail fast on invalid key/quota
        if (
          msg.includes("API_KEY_INVALID") ||
          msg.includes("401") ||
          msg.includes("API key not valid")
        ) {
          throw err;
        }
        if (!msg.includes("404") && !msg.toLowerCase().includes("not found")) {
          throw err;
        }
      }
    }

    throw lastErr || new Error("Could not find a working Gemini model for this key.");
  } catch (err) {
    return { ok: false, error: formatGeminiError(err) };
  }
}

function supportsThinkingLevel(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  return (
    lower.includes("gemini-3") ||
    lower.includes("gemini-4") ||
    lower.includes("gemini-5") ||
    lower.includes("hydrogen") ||
    lower.includes("neon") ||
    lower.includes("carbon")
  );
}

export async function generateStructuredJson<T>(opts: {
  ai: GoogleGenAI;
  model: string;
  intelligence?: IntelligenceLevel;
  contents: string | Array<string | Part>;
  responseJsonSchema: Record<string, unknown>;
  signal?: AbortSignal;
}): Promise<T> {
  if (opts.signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const targetModel = opts.model || DEFAULT_GEMINI_MODEL;
  const config: Record<string, unknown> = {
    responseMimeType: "application/json",
    responseJsonSchema: opts.responseJsonSchema,
  };

  if (supportsThinkingLevel(targetModel)) {
    config.thinkingConfig = {
      thinkingLevel:
        opts.intelligence === "high" ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
    };
  }

  const callPromise = opts.ai.models.generateContent({
    model: targetModel,
    contents: opts.contents,
    config,
  });

  const response = await (opts.signal
    ? new Promise<Awaited<typeof callPromise>>((resolve, reject) => {
        const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
        opts.signal?.addEventListener("abort", onAbort, { once: true });
        callPromise
          .then((res) => {
            opts.signal?.removeEventListener("abort", onAbort);
            resolve(res);
          })
          .catch((err) => {
            opts.signal?.removeEventListener("abort", onAbort);
            reject(err);
          });
      })
    : callPromise);

  const rawText = (response.text || "").trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error("Gemini returned malformed JSON. Please retry with fewer papers per batch or another Gemini model.");
  }
}
