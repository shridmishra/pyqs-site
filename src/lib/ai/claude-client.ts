import { DEFAULT_CLAUDE_MODEL, ModelOption } from "@/lib/constants";
import { IntelligenceLevel, PyqFileAttachment } from "@/types";

const ANTHROPIC_API_BASE = "https://api.anthropic.com/v1";
const ANTHROPIC_VERSION = "2023-06-01";

function buildAnthropicHeaders(apiKey: string): Record<string, string> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new Error("Please enter your Claude API key first.");
  }
  return {
    "content-type": "application/json",
    "x-api-key": trimmed,
    "anthropic-version": ANTHROPIC_VERSION,
    "anthropic-dangerous-direct-browser-access": "true",
  };
}

/**
 * Formats Anthropic API errors into concise, user-friendly guidance.
 */
export function formatClaudeError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || "Unknown error");
  const lower = raw.toLowerCase();
  if (
    raw.includes("401") ||
    lower.includes("authentication_error") ||
    lower.includes("invalid x-api-key") ||
    lower.includes("invalid api key")
  ) {
    return "Invalid Claude API key. Check your key in Anthropic Console and try again.";
  }
  if (
    raw.includes("429") ||
    lower.includes("rate_limit") ||
    lower.includes("rate limit") ||
    lower.includes("credit balance")
  ) {
    return "Claude API rate limit or credit limit reached. Wait a moment or check Anthropic Console billing.";
  }
  if (raw.includes("404") || lower.includes("not_found_error")) {
    return "Selected Claude model is unavailable for this key. Pick another model from the list.";
  }
  if (lower.includes("abort")) {
    return "Generation cancelled.";
  }
  return raw;
}

export function isExcludedClaudeModel(id: string): boolean {
  const lower = id.toLowerCase();
  if (!lower.startsWith("claude-")) return true;
  return (
    lower.startsWith("claude-2") ||
    lower.startsWith("claude-instant") ||
    lower.includes("claude-3-opus") ||
    lower.includes("claude-3-sonnet") ||
    lower.includes("claude-3-haiku")
  );
}

function scoreClaudeModelPriority(id: string): number {
  const lower = id.toLowerCase();
  if (lower === "claude-sonnet-4-6") return 1000;
  if (lower === "claude-opus-4-6") return 950;
  if (lower === "claude-haiku-4-5" || lower.startsWith("claude-haiku-4-5-")) return 900;
  if (lower === "claude-sonnet-4-5" || lower.startsWith("claude-sonnet-4-5-")) return 860;
  if (lower.includes("-4-6")) return 850;
  if (lower.includes("-4-5")) return 820;
  if (lower.includes("-4-")) return 780;
  if (lower.includes("3-7")) return 600;
  if (lower.includes("3-5")) return 500;
  return 100;
}

function prettifyClaudeModelName(id: string): string {
  return id
    .replace(/-\d{8}$/, "")
    .split("-")
    .map((part) => (/^\d/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(" ");
}

function getClaudeTag(id: string): string {
  const lower = id.toLowerCase();
  if (lower === "claude-sonnet-4-6") return "Default";
  if (lower.includes("opus")) return "Deep";
  if (lower.includes("haiku")) return "Fast";
  return "New";
}

interface AnthropicModelsResponse {
  data?: Array<{ id?: string; display_name?: string }>;
}

/**
 * Fetches live Claude models available for the user's Anthropic API key.
 */
export async function listAvailableClaudeModels(apiKey: string): Promise<ModelOption[]> {
  const res = await fetch(`${ANTHROPIC_API_BASE}/models?limit=50`, {
    method: "GET",
    headers: buildAnthropicHeaders(apiKey),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Anthropic models request failed (${res.status}): ${text}`);
  }
  const json = (await res.json()) as AnthropicModelsResponse;
  const seen = new Set<string>();
  const collected: ModelOption[] = [];

  for (const item of json.data || []) {
    const id = (item.id || "").trim();
    if (!id || seen.has(id) || isExcludedClaudeModel(id)) continue;
    seen.add(id);
    collected.push({
      id,
      label: item.display_name || prettifyClaudeModelName(id),
      tag: getClaudeTag(id),
    });
  }

  collected.sort((a, b) => scoreClaudeModelPriority(b.id) - scoreClaudeModelPriority(a.id));
  return collected.slice(0, 4);
}

export interface ValidateClaudeKeyResult {
  ok: boolean;
  models?: ModelOption[];
  testedModel?: string;
  responseText?: string;
  latencyMs?: number;
  error?: string;
}

interface AnthropicContentBlock {
  type: string;
  text?: string;
  name?: string;
  input?: unknown;
}

interface AnthropicMessageResponse {
  content?: AnthropicContentBlock[];
  error?: { type?: string; message?: string };
}

/**
 * Validates the user's Claude API key with a live /v1/messages call.
 */
export async function validateClaudeKey(
  apiKey: string,
  model: string = DEFAULT_CLAUDE_MODEL
): Promise<ValidateClaudeKeyResult> {
  try {
    const headers = buildAnthropicHeaders(apiKey);
    let models: ModelOption[] = [];
    try {
      models = await listAvailableClaudeModels(apiKey);
    } catch {
      // Proceed to direct message test if model listing is restricted
    }

    const candidates = Array.from(
      new Set(
        [
          model || DEFAULT_CLAUDE_MODEL,
          ...models.map((m) => m.id),
          DEFAULT_CLAUDE_MODEL,
        ].filter(Boolean)
      )
    );

    let lastErr: unknown = null;
    for (const candidateModel of candidates) {
      try {
        const started = typeof performance !== "undefined" ? performance.now() : Date.now();
        const res = await fetch(`${ANTHROPIC_API_BASE}/messages`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: candidateModel,
            max_tokens: 16,
            messages: [{ role: "user", content: "Reply with exactly: OK" }],
          }),
        });
        const ended = typeof performance !== "undefined" ? performance.now() : Date.now();

        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as AnthropicMessageResponse;
          const msg = errBody?.error?.message || res.statusText || "Request failed";
          const err = new Error(`${res.status} ${errBody?.error?.type || ""} ${msg}`.trim());
          lastErr = err;
          if (res.status === 404) continue;
          throw err;
        }

        const data = (await res.json()) as AnthropicMessageResponse;
        const text = (data.content || [])
          .filter((b) => b.type === "text" && b.text)
          .map((b) => b.text)
          .join("")
          .trim();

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
        if (msg.includes("401") || msg.toLowerCase().includes("authentication_error")) {
          throw err;
        }
        if (!msg.includes("404") && !msg.toLowerCase().includes("not_found")) {
          throw err;
        }
      }
    }

    throw lastErr || new Error("Could not find a working Claude model for this key.");
  } catch (err) {
    return { ok: false, error: formatClaudeError(err) };
  }
}

/**
 * Recursively converts @google/genai Type enums (e.g. "OBJECT") into standard lowercase JSON Schema types.
 */
export function toStandardJsonSchema(node: unknown): Record<string, unknown> {
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    return {};
  }
  const obj = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(obj)) {
    if (k === "type" && typeof v === "string") {
      out[k] = v.toLowerCase();
    } else if (k === "properties" && v && typeof v === "object") {
      const nextProps: Record<string, unknown> = {};
      for (const [pk, pv] of Object.entries(v as Record<string, unknown>)) {
        nextProps[pk] = toStandardJsonSchema(pv);
      }
      out[k] = nextProps;
    } else if (k === "items" && v && typeof v === "object") {
      out[k] = toStandardJsonSchema(v);
    } else {
      out[k] = v;
    }
  }

  return out;
}

function supportsClaudeThinking(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  return (
    lower.includes("sonnet-4") ||
    lower.includes("opus-4") ||
    lower.includes("3-7-sonnet") ||
    lower.includes("haiku-4-5")
  );
}

/**
 * Generates schema-enforced structured JSON via Anthropic Messages API directly from the browser.
 */
export async function generateClaudeStructuredJson<T>(opts: {
  apiKey: string;
  model: string;
  intelligence?: IntelligenceLevel;
  textPrompt: string;
  files?: PyqFileAttachment[];
  responseJsonSchema: Record<string, unknown>;
  signal?: AbortSignal;
}): Promise<T> {
  if (opts.signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const targetModel = opts.model || DEFAULT_CLAUDE_MODEL;
  const headers = buildAnthropicHeaders(opts.apiKey);
  const inputSchema = toStandardJsonSchema(opts.responseJsonSchema);

  const contentBlocks: Array<Record<string, unknown>> = [
    { type: "text", text: opts.textPrompt },
  ];

  for (const file of opts.files || []) {
    if (file.mimeType === "application/pdf") {
      contentBlocks.push({
        type: "document",
        source: {
          type: "base64",
          media_type: "application/pdf",
          data: file.base64Data,
        },
      });
    } else if (file.mimeType.startsWith("image/")) {
      contentBlocks.push({
        type: "image",
        source: {
          type: "base64",
          media_type: file.mimeType,
          data: file.base64Data,
        },
      });
    }
  }

  const useThinking =
    opts.intelligence === "high" && supportsClaudeThinking(targetModel);

  const body: Record<string, unknown> = {
    model: targetModel,
    max_tokens: useThinking ? 16000 : 8192,
    system:
      "You must return your entire structured output by calling the emit_result tool exactly once with valid JSON matching the schema.",
    tools: [
      {
        name: "emit_result",
        description: "Submit the structured JSON output matching the required schema.",
        input_schema: inputSchema,
      },
    ],
    // Anthropic disallows forced tool_choice when extended thinking is enabled
    tool_choice: useThinking
      ? { type: "auto" }
      : { type: "tool", name: "emit_result" },
    messages: [{ role: "user", content: contentBlocks }],
  };

  if (useThinking) {
    body.thinking = { type: "enabled", budget_tokens: 4096 };
  }

  const res = await fetch(`${ANTHROPIC_API_BASE}/messages`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: opts.signal,
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as AnthropicMessageResponse;
    const msg = errBody?.error?.message || res.statusText || "Request failed";
    throw new Error(`${res.status} ${errBody?.error?.type || ""} ${msg}`.trim());
  }

  const data = (await res.json()) as AnthropicMessageResponse;
  const toolBlock = (data.content || []).find(
    (b) => b.type === "tool_use" && b.name === "emit_result" && b.input !== undefined
  );
  if (toolBlock) {
    return toolBlock.input as T;
  }

  const fallbackText = (data.content || [])
    .filter((b) => b.type === "text" && b.text)
    .map((b) => b.text)
    .join("")
    .trim();

  if (!fallbackText) {
    throw new Error("Claude returned an empty response.");
  }

  const cleaned = fallbackText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error(
      "Claude returned malformed JSON. Please retry with fewer papers per batch or another Claude model."
    );
  }
}
