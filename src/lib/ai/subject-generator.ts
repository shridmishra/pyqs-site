import { Part, Type } from "@google/genai";
import {
  AiProvider,
  FormulaPlaybook,
  GenerationProgress,
  IntelligenceLevel,
  MasterFormula,
  PyqFileAttachment,
  PyqPaperBatch,
  Question,
  SubjectDataset,
  SubjectGenerationConfig,
  SubjectMeta,
  TopicCluster,
} from "@/types";
import { createGeminiClient, formatGeminiError, generateStructuredJson } from "./gemini-client";
import { formatClaudeError, generateClaudeStructuredJson } from "./claude-client";
import { cropImageRegion } from "./image-cropper";

interface AiExecutionContext {
  provider: AiProvider;
  apiKey: string;
  model: string;
  intelligence?: IntelligenceLevel;
  geminiClient?: ReturnType<typeof createGeminiClient>;
}

function createAiExecutionContext(opts: {
  provider?: AiProvider;
  apiKey: string;
  model: string;
  intelligence?: IntelligenceLevel;
}): AiExecutionContext {
  const provider: AiProvider = opts.provider || "gemini";
  return {
    provider,
    apiKey: opts.apiKey,
    model: opts.model,
    intelligence: opts.intelligence,
    geminiClient: provider === "gemini" ? createGeminiClient(opts.apiKey) : undefined,
  };
}

export function formatAiError(provider: AiProvider, err: unknown): string {
  return provider === "claude" ? formatClaudeError(err) : formatGeminiError(err);
}

async function generateProviderStructuredJson<T>(opts: {
  ctx: AiExecutionContext;
  prompt: string;
  files?: PyqFileAttachment[];
  responseJsonSchema: Record<string, unknown>;
  signal?: AbortSignal;
}): Promise<T> {
  const { ctx, prompt, files, responseJsonSchema, signal } = opts;

  if (ctx.provider === "claude") {
    return generateClaudeStructuredJson<T>({
      apiKey: ctx.apiKey,
      model: ctx.model,
      intelligence: ctx.intelligence,
      textPrompt: prompt,
      files,
      responseJsonSchema,
      signal,
    });
  }

  const ai = ctx.geminiClient || createGeminiClient(ctx.apiKey);
  const contents: string | Array<string | Part> =
    files && files.length > 0
      ? [
          prompt,
          ...files.map((file) => ({
            inlineData: {
              mimeType: file.mimeType,
              data: file.base64Data,
            },
          })),
        ]
      : prompt;

  return generateStructuredJson<T>({
    ai,
    model: ctx.model,
    intelligence: ctx.intelligence,
    contents,
    responseJsonSchema,
    signal,
  });
}

interface ExtractedQuestionRaw {
  q_no: string;
  marks: number;
  type: "Theory" | "Numerical" | "Derivation";
  unit: number;
  unit_name: string;
  topic: string;
  question: string;
  has_diagram?: boolean;
  image_index?: number;
  figure_box?: number[];
  figure_caption?: string;
}

interface ExtractedBatchResponse {
  detected_year?: string;
  suggested_units: Array<{ num: number; title: string; short_title: string }>;
  questions: ExtractedQuestionRaw[];
}

interface ClusteringResponse {
  units: Array<{ num: number; title: string; short_title: string }>;
  clusters: Array<{
    title: string;
    unit: number;
    type: string;
    canonical_question: string;
    question_ids: string[];
  }>;
}

interface SolvedBatchResponse {
  solutions: Array<{
    id: string;
    formatted_solution: string;
  }>;
}

interface FormulasResponse {
  formulas: Array<{
    unit: number;
    title: string;
    frequency: string;
    latex_main: string;
    latex_sub?: string;
    params: Array<{ sym: string; name: string; unit: string }>;
    notes: string;
  }>;
  playbooks: Array<{
    unit: number;
    title: string;
    repeat_multiplier?: string;
    summary: string;
    solution: string;
  }>;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36) || `subject-${Date.now()}`
  );
}

function buildStyleDirective(config: SubjectGenerationConfig): string {
  switch (config.solutionStyle) {
    case "concise":
      return "Keep solutions crisp, direct, and exam-ready: short numbered points, bold key concepts, zero fluff.";
    case "code":
      return "Include clean syntax-friendly code blocks / pseudocode, time & space complexity, and step-by-step trace examples.";
    case "detailed":
    default:
      return "Provide thorough, step-by-step exam solutions with clear headings, formulas, substitutions, and final concluding checks.";
  }
}

function sanitizeLatexMath(text: string): string {
  return text
    .replace(/&beta;/g, "\\beta ")
    .replace(/&phi;/g, "\\phi ")
    .replace(/&gamma;/g, "\\gamma ")
    .replace(/&alpha;/g, "\\alpha ")
    .replace(/&theta;/g, "\\theta ")
    .replace(/&sigma;/g, "\\sigma ")
    .replace(/&lambda;/g, "\\lambda ")
    .replace(/&mu;/g, "\\mu ")
    .replace(/&Delta;/g, "\\Delta ");
}

function normalizeQuestionType(raw: string): "Theory" | "Numerical" | "Derivation" {
  const lower = (raw || "").toLowerCase();
  if (lower.includes("num") || lower.includes("calc") || lower.includes("prob") || lower.includes("code")) {
    return "Numerical";
  }
  if (lower.includes("deriv") || lower.includes("proof")) {
    return "Derivation";
  }
  return "Theory";
}

async function extractBatchQuestions(opts: {
  ctx: AiExecutionContext;
  batch: PyqPaperBatch;
  config: SubjectGenerationConfig;
  subjectName: string;
  signal?: AbortSignal;
}): Promise<{
  questions: Question[];
  suggestedUnits: Array<{ num: number; title: string; short_title: string }>;
}> {
  const { ctx, batch, config, subjectName, signal } = opts;
  const imageFiles = batch.files.filter((f) => f.mimeType.startsWith("image/"));

  const syllabusHint = `Organize all questions logically into 4 to 5 numbered syllabus Units (1..5) appropriate for "${subjectName}".`;

  const screenshotHint =
    config.enableScreenshots && imageFiles.length > 0
      ? `SCREENSHOT / DIAGRAM CROPPING IS ENABLED:
There are ${imageFiles.length} attached paper image(s) indexed 0 to ${imageFiles.length - 1} in the exact order attached below.
If a question includes a diagram, graph, circuit, tree, table, or visual figure (or if it is clearer with its cropped snippet), set has_diagram=true, image_index to the 0-based image index, figure_box to [ymin, xmin, ymax, xmax] on a 0..1000 normalized scale tightly enclosing the diagram/question region, and figure_caption to a short label.`
      : `Do not invent bounding boxes.`;

  const prompt = `You are an expert university exam paper parser for "${subjectName}".
Extract EVERY individual question and sub-question (a, b, c, OR options, etc.) verbatim from the provided ${batch.year} PYQ input.

RULES:
- Preserve exact mathematical notation using inline LaTeX ($...$) — never HTML entities.
- ${syllabusHint}
- Marking scheme hint: ${config.markingScheme || "Auto-detect marks from paper; default to 2 for short questions and 7 for long questions if unmarked."}
- Classify each question type strictly as "Theory", "Numerical", or "Derivation".
- ${screenshotHint}

${batch.rawText.trim() ? `PASTED PYQ TEXT (${batch.year}):\n${batch.rawText.trim()}` : ""}`;

  const schema: Record<string, unknown> = {
    type: Type.OBJECT,
    properties: {
      detected_year: { type: Type.STRING },
      suggested_units: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            num: { type: Type.INTEGER },
            title: { type: Type.STRING },
            short_title: { type: Type.STRING },
          },
          required: ["num", "title", "short_title"],
        },
      },
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            q_no: { type: Type.STRING },
            marks: { type: Type.INTEGER },
            type: { type: Type.STRING },
            unit: { type: Type.INTEGER },
            unit_name: { type: Type.STRING },
            topic: { type: Type.STRING },
            question: { type: Type.STRING },
            has_diagram: { type: Type.BOOLEAN },
            image_index: { type: Type.INTEGER },
            figure_box: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
            },
            figure_caption: { type: Type.STRING },
          },
          required: ["q_no", "marks", "type", "unit", "unit_name", "topic", "question"],
        },
      },
    },
    required: ["suggested_units", "questions"],
  };

  const result = await generateProviderStructuredJson<ExtractedBatchResponse>({
    ctx,
    prompt,
    files: batch.files,
    responseJsonSchema: schema,
    signal,
  });

  const yearLabel = (batch.year || result.detected_year || "2025").trim();
  const questions: Question[] = [];

  for (let idx = 0; idx < (result.questions || []).length; idx++) {
    const rawQ = result.questions[idx];
    let figureImage: string | null = null;

    if (
      config.enableScreenshots &&
      rawQ.has_diagram &&
      Array.isArray(rawQ.figure_box) &&
      rawQ.figure_box.length === 4 &&
      typeof rawQ.image_index === "number" &&
      imageFiles[rawQ.image_index]?.previewUrl
    ) {
      const box = rawQ.figure_box as [number, number, number, number];
      figureImage = await cropImageRegion(imageFiles[rawQ.image_index].previewUrl!, box);
    }

    const qId = `q_${yearLabel}_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`;
    const unitNum = Math.max(1, Number(rawQ.unit) || 1);

    questions.push({
      id: qId,
      year: yearLabel,
      unit: unitNum,
      unit_name: rawQ.unit_name || `Unit ${unitNum}`,
      q_no: rawQ.q_no || `Q.${idx + 1}`,
      marks: Math.max(1, Number(rawQ.marks) || 2),
      type: normalizeQuestionType(rawQ.type),
      co: `CO${unitNum}`,
      bl: "L2",
      pi: "",
      topic: rawQ.topic || "General Concept",
      repeated: false,
      rep_frequency: "1x",
      repeat_multiplier: "",
      cluster_id: null,
      repeat_years: [yearLabel],
      question: sanitizeLatexMath(rawQ.question || ""),
      solution: "",
      formatted_solution: "",
      figure_image: figureImage,
      figure_caption: rawQ.figure_caption || (figureImage ? "PYQ Figure" : null),
    });
  }

  return {
    questions,
    suggestedUnits: result.suggested_units || [],
  };
}

async function clusterQuestionsAcrossYears(opts: {
  ctx: AiExecutionContext;
  questions: Question[];
  subjectName: string;
  suggestedUnits: Array<{ num: number; title: string; short_title: string }>;
  config: SubjectGenerationConfig;
  signal?: AbortSignal;
}): Promise<{
  questions: Question[];
  clusters: TopicCluster[];
  units: Array<{ num: number; title: string; short_title: string; co: string }>;
  unitTitles: Record<string, string>;
}> {
  const { ctx, questions, subjectName, suggestedUnits, signal } = opts;

  const compactQuestions = questions.map((q) => ({
    id: q.id,
    year: q.year,
    unit: q.unit,
    marks: q.marks,
    type: q.type,
    topic: q.topic,
    question: q.question,
  }));

  const schema: Record<string, unknown> = {
    type: Type.OBJECT,
    properties: {
      units: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            num: { type: Type.INTEGER },
            title: { type: Type.STRING },
            short_title: { type: Type.STRING },
          },
          required: ["num", "title", "short_title"],
        },
      },
      clusters: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            unit: { type: Type.INTEGER },
            type: { type: Type.STRING },
            canonical_question: { type: Type.STRING },
            question_ids: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["title", "unit", "type", "canonical_question", "question_ids"],
        },
      },
    },
    required: ["units", "clusters"],
  };

  const prompt = `You are organizing PYQ questions for "${subjectName}" into syllabus units and conceptual repeat clusters.

CRITICAL CLUSTERING RULES:
1. Only group two or more questions into the same cluster if they test the EXACT SAME core concept, theorem, derivation, or numerical method. NEVER lump unrelated questions together merely because they share generic words.
2. Every question ID in the input MUST appear in at least one cluster (singletons are fine for unique questions).
3. Standardize units (1..N) cleanly. Suggested units: ${JSON.stringify(suggestedUnits)}

QUESTIONS:
${JSON.stringify(compactQuestions)}`;

  const res = await generateProviderStructuredJson<ClusteringResponse>({
    ctx,
    prompt,
    responseJsonSchema: schema,
    signal,
  });

  const unitsList = (res.units && res.units.length > 0 ? res.units : suggestedUnits).map((u) => ({
    num: u.num,
    title: u.title,
    short_title: u.short_title || u.title,
    co: `CO${u.num}`,
  }));

  if (unitsList.length === 0) {
    unitsList.push({ num: 1, title: "Unit 1", short_title: "Unit 1", co: "CO1" });
  }

  const unitTitleMap: Record<string, string> = {};
  for (const u of unitsList) {
    unitTitleMap[String(u.num)] = u.short_title || u.title;
  }

  const qById = new Map(questions.map((q) => [q.id, { ...q }]));
  const assignedIds = new Set<string>();
  const clusters: TopicCluster[] = [];

  for (let i = 0; i < (res.clusters || []).length; i++) {
    const rawC = res.clusters[i];
    const validMemberIds = (rawC.question_ids || []).filter((id) => qById.has(id));
    if (validMemberIds.length === 0) continue;

    const members = validMemberIds.map((id) => qById.get(id)!);
    const distinctYears = Array.from(new Set(members.map((m) => m.year))).sort((a, b) =>
      b.localeCompare(a)
    );
    const isRepeated = distinctYears.length >= 2;
    const multiplier = isRepeated ? `${distinctYears.length}x` : "";
    const clusterId = `cluster_${i + 1}`;
    const unitNum = Math.max(1, Number(rawC.unit) || members[0].unit || 1);
    const unitName = unitTitleMap[String(unitNum)] || `Unit ${unitNum}`;

    clusters.push({
      id: clusterId,
      unit: unitNum,
      unit_name: unitName,
      title: rawC.title,
      type: normalizeQuestionType(rawC.type || members[0].type),
      co: `CO${unitNum}`,
      questions: members.map((m) => ({
        id: m.id,
        year: m.year,
        q_no: m.q_no,
        marks: m.marks,
        type: m.type,
        question: m.question,
      })),
      years: distinctYears,
      total_marks: members.reduce((acc, m) => acc + (m.marks || 0), 0),
      rep_frequency: isRepeated ? `${distinctYears.length}x` : "1x",
      is_repeated: isRepeated,
      master_solution: "",
      canonical_question: rawC.canonical_question || members[0].question,
    });

    for (const id of validMemberIds) {
      assignedIds.add(id);
      const q = qById.get(id)!;
      q.unit = unitNum;
      q.unit_name = unitName;
      q.co = `CO${unitNum}`;
      q.topic = rawC.title;
      q.cluster_id = clusterId;
      q.repeated = isRepeated;
      q.rep_frequency = isRepeated ? `${distinctYears.length}x` : "1x";
      q.repeat_multiplier = multiplier;
      q.repeat_years = distinctYears;
    }
  }

  // Ensure any unclustered questions remain intact
  questions.forEach((orig, idx) => {
    if (!assignedIds.has(orig.id)) {
      const q = qById.get(orig.id)!;
      q.unit_name = unitTitleMap[String(q.unit)] || q.unit_name;
      clusters.push({
        id: `cluster_single_${idx + 1}`,
        unit: q.unit,
        unit_name: q.unit_name,
        title: q.topic,
        type: q.type,
        co: q.co,
        questions: [
          {
            id: q.id,
            year: q.year,
            q_no: q.q_no,
            marks: q.marks,
            type: q.type,
            question: q.question,
          },
        ],
        years: [q.year],
        total_marks: q.marks,
        rep_frequency: "1x",
        is_repeated: false,
        master_solution: "",
        canonical_question: q.question,
      });
    }
  });

  return {
    questions: Array.from(qById.values()),
    clusters,
    units: unitsList,
    unitTitles: unitTitleMap,
  };
}

async function generateSolutionsForQuestions(opts: {
  ctx: AiExecutionContext;
  questionsToSolve: Question[];
  subjectName: string;
  config: SubjectGenerationConfig;
  onBatchDone?: (doneCount: number, totalCount: number) => void;
  signal?: AbortSignal;
}): Promise<Map<string, string>> {
  const { ctx, questionsToSolve, subjectName, config, onBatchDone, signal } = opts;
  const solutionMap = new Map<string, string>();
  const batchSize = 6;
  const styleDirective = buildStyleDirective(config);

  const schema: Record<string, unknown> = {
    type: Type.OBJECT,
    properties: {
      solutions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            formatted_solution: { type: Type.STRING },
          },
          required: ["id", "formatted_solution"],
        },
      },
    },
    required: ["solutions"],
  };

  for (let i = 0; i < questionsToSolve.length; i += batchSize) {
    const slice = questionsToSolve.slice(i, i + batchSize);
    const payload = slice.map((q) => ({
      id: q.id,
      marks: q.marks,
      type: q.type,
      unit_name: q.unit_name,
      question: q.question,
    }));

    const prompt = `You are a master university tutor for "${subjectName}".
Write high-scoring, zero-wall-of-text exam solutions for each question below.

FORMATTING RULES (STRICT):
- ${styleDirective}
- Match depth to marks (2M = crisp, direct, 2-4 bullet points + 1 short Example on its own line; 5M/7M/10M = structured headings + numbered steps + final answer/summary).
- NEVER write dense paragraphs. Use clean HTML lists compatible with our reader:
  - Headings: <div class="sol-heading">Section Title</div>
  - Numbered/bulleted steps: <ul class="sol-list"><li><span class="sol-item-num">1.</span> <strong>Key Concept:</strong> Crisp explanation.</li></ul>
  - Dedicated example line: <div class="sol-item-example"><span class="example-tag">Eg</span> Practical example here.</div>
  - Concluding check/answer: include "Final Answer:" or "(Safe)" inside the final list item.
- Write inline math with $...$ and display equations with $$...$$ (valid LaTeX only; escape % as \\% inside math; never use HTML entities like &beta;).
- NEVER wrap text in <em> or italic tags.

QUESTIONS:
${JSON.stringify(payload)}`;

    const res = await generateProviderStructuredJson<SolvedBatchResponse>({
      ctx,
      prompt,
      responseJsonSchema: schema,
      signal,
    });

    for (const item of res.solutions || []) {
      solutionMap.set(item.id, sanitizeLatexMath(item.formatted_solution || ""));
    }

    onBatchDone?.(Math.min(i + slice.length, questionsToSolve.length), questionsToSolve.length);
  }

  return solutionMap;
}

async function generateFormulasAndPlaybooks(opts: {
  ctx: AiExecutionContext;
  subjectName: string;
  questions: Question[];
  clusters: TopicCluster[];
  unitTitles: Record<string, string>;
  signal?: AbortSignal;
}): Promise<{ formulas: MasterFormula[]; playbooks: FormulaPlaybook[] }> {
  const { ctx, subjectName, questions, clusters, unitTitles, signal } = opts;

  const schema: Record<string, unknown> = {
    type: Type.OBJECT,
    properties: {
      formulas: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            unit: { type: Type.INTEGER },
            title: { type: Type.STRING },
            frequency: { type: Type.STRING },
            latex_main: { type: Type.STRING },
            latex_sub: { type: Type.STRING },
            params: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sym: { type: Type.STRING },
                  name: { type: Type.STRING },
                  unit: { type: Type.STRING },
                },
                required: ["sym", "name", "unit"],
              },
            },
            notes: { type: Type.STRING },
          },
          required: ["unit", "title", "frequency", "latex_main", "params", "notes"],
        },
      },
      playbooks: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            unit: { type: Type.INTEGER },
            title: { type: Type.STRING },
            repeat_multiplier: { type: Type.STRING },
            summary: { type: Type.STRING },
            solution: { type: Type.STRING },
          },
          required: ["unit", "title", "summary", "solution"],
        },
      },
    },
    required: ["formulas", "playbooks"],
  };

  const compactQuestions = questions.slice(0, 60).map((q) => ({
    unit: q.unit,
    year: q.year,
    type: q.type,
    topic: q.topic,
    question: q.question,
  }));

  const repeatedTopics = clusters
    .filter((c) => c.is_repeated || c.type === "Numerical")
    .slice(0, 12)
    .map((c) => ({ unit: c.unit, title: c.title, years: c.years }));

  const prompt = `Extract a crisp Master Formula Cheat-Sheet and Numerical/Concept Playbooks for "${subjectName}".
Units: ${JSON.stringify(unitTitles)}
Key Repeated/Numerical Topics: ${JSON.stringify(repeatedTopics)}
Sample PYQs: ${JSON.stringify(compactQuestions)}

RULES:
- In formulas: use pure KaTeX/LaTeX strings (NO enclosing $ or $$ inside latex_main / latex_sub). Escape % as \\% in math.
- Keep frequency badges short like "3x Repeated" or "Core Formula".
- If the subject has algorithms/complexities instead of physics/engineering equations, include governing recurrence/complexity equations and step-by-step algorithm playbooks.`;

  const res = await generateProviderStructuredJson<FormulasResponse>({
    ctx,
    prompt,
    responseJsonSchema: schema,
    signal,
  });

  const formulas: MasterFormula[] = (res.formulas || []).map((f, idx) => ({
    id: `formula_${idx + 1}`,
    unit: Math.max(1, Number(f.unit) || 1),
    title: f.title,
    frequency: f.frequency || "Core",
    freq_badge: f.frequency || "Core",
    latex_main: sanitizeLatexMath(f.latex_main || ""),
    latex_sub: sanitizeLatexMath(f.latex_sub || ""),
    latex_raw: sanitizeLatexMath(f.latex_main || ""),
    params: (f.params || []).map((p) => ({
      sym: sanitizeLatexMath(p.sym),
      name: p.name,
      unit: p.unit || "-",
    })),
    notes: f.notes || "",
  }));

  const playbooks: FormulaPlaybook[] = (res.playbooks || []).map((p, idx) => {
    const unitNum = Math.max(1, Number(p.unit) || 1);
    return {
      id: `playbook_${idx + 1}`,
      cluster_id: clusters[idx]?.id || `cluster_${idx + 1}`,
      unit: unitNum,
      unit_name: unitTitles[String(unitNum)] || `Unit ${unitNum}`,
      title: p.title,
      repeat_multiplier: p.repeat_multiplier || "",
      years: [],
      pyq_refs: [],
      summary: p.summary || "",
      solution: sanitizeLatexMath(p.solution || ""),
    };
  });

  return { formulas, playbooks };
}

export async function generateCustomSubjectWithGemini(opts: {
  provider?: AiProvider;
  apiKey: string;
  subjectName: string;
  shortName: string;
  subjectCode: string;
  branch: string;
  batches: PyqPaperBatch[];
  config: SubjectGenerationConfig;
  onProgress: (p: GenerationProgress) => void;
  signal?: AbortSignal;
}): Promise<SubjectDataset> {
  const {
    provider,
    apiKey,
    subjectName,
    shortName,
    subjectCode,
    branch,
    batches,
    config,
    onProgress,
    signal,
  } = opts;

  const activeProvider: AiProvider = provider || config.provider || "gemini";
  const ctx = createAiExecutionContext({
    provider: activeProvider,
    apiKey,
    model: config.model,
    intelligence: config.intelligence,
  });
  const validBatches = batches.filter(
    (b) => b.rawText.trim().length > 0 || b.files.length > 0
  );
  if (validBatches.length === 0) {
    throw new Error("Please paste PYQ text or upload at least one PDF/screenshot.");
  }

  // Stage 1 & 2: Extract questions + auto-crop diagrams per batch
  const allQuestions: Question[] = [];
  const allSuggestedUnits: Array<{ num: number; title: string; short_title: string }> = [];

  for (let i = 0; i < validBatches.length; i++) {
    const batch = validBatches[i];
    onProgress({
      stage: "extracting",
      message: `Extracting questions${config.enableScreenshots ? " & detecting diagrams" : ""} from ${batch.year} paper (${i + 1}/${validBatches.length})...`,
      current: i,
      total: validBatches.length,
    });

    const extracted = await extractBatchQuestions({
      ctx,
      batch,
      config,
      subjectName,
      signal,
    });
    allQuestions.push(...extracted.questions);
    if (allSuggestedUnits.length === 0) {
      allSuggestedUnits.push(...extracted.suggestedUnits);
    }
  }

  if (allQuestions.length === 0) {
    throw new Error("No questions could be extracted from the provided PYQs. Please check the input and try again.");
  }

  // Stage 3: Cluster repeats & unify units
  onProgress({
    stage: "clustering",
    message: `Analyzing ${allQuestions.length} questions for cross-year repeats & unit organization...`,
    current: 1,
    total: 1,
  });

  const clustered = await clusterQuestionsAcrossYears({
    ctx,
    questions: allQuestions,
    subjectName,
    suggestedUnits: allSuggestedUnits,
    config,
    signal,
  });

  let finalQuestions = clustered.questions;
  const finalClusters = clustered.clusters;

  // Stage 4: Generate solutions (unless extract_only)
  if (config.generationMode === "full") {
    onProgress({
      stage: "solving",
      message: `Generating structured exam solutions (0/${finalQuestions.length})...`,
      current: 0,
      total: finalQuestions.length,
    });

    const solMap = await generateSolutionsForQuestions({
      ctx,
      questionsToSolve: finalQuestions,
      subjectName,
      config,
      onBatchDone: (done, total) => {
        onProgress({
          stage: "solving",
          message: `Generating structured exam solutions (${done}/${total})...`,
          current: done,
          total,
        });
      },
      signal,
    });

    finalQuestions = finalQuestions.map((q) => {
      const sol = solMap.get(q.id) || "";
      return {
        ...q,
        solution: sol,
        formatted_solution: sol,
      };
    });

    for (const cluster of finalClusters) {
      const firstMemberSol = finalQuestions.find((q) => q.cluster_id === cluster.id)?.formatted_solution;
      if (firstMemberSol) {
        cluster.master_solution = firstMemberSol;
      }
    }
  }

  // Stage 5: Formulas & Playbooks (if enabled)
  let formulas: MasterFormula[] = [];
  let formulaPlaybooks: FormulaPlaybook[] = [];

  if (config.enableFormulas) {
    onProgress({
      stage: "formulas",
      message: "Compiling Master Formulas & Problem-Solving Playbooks...",
      current: 0,
      total: 1,
    });

    const generated = await generateFormulasAndPlaybooks({
      ctx,
      subjectName,
      questions: finalQuestions,
      clusters: finalClusters,
      unitTitles: clustered.unitTitles,
      signal,
    });
    formulas = generated.formulas;
    formulaPlaybooks = generated.playbooks;
  }

  onProgress({
    stage: "saving",
    message: "Saving subject to local IndexedDB & PC workspace...",
    current: 1,
    total: 1,
  });

  const baseId = slugify(subjectName);
  const subjectId = `${baseId}-${Date.now().toString(36).slice(-4)}`;
  const distinctYears = Array.from(new Set(finalQuestions.map((q) => q.year))).sort((a, b) =>
    b.localeCompare(a)
  );

  const subjectMeta: SubjectMeta = {
    id: subjectId,
    name: subjectName.trim(),
    short_name: shortName.trim() || subjectName.trim().slice(0, 12),
    code: subjectCode.trim() || "CUSTOM",
    alt_codes: [],
    branch: branch.trim() || "Custom Subject",
    semester: "Custom",
    academic_year: distinctYears[0] || String(new Date().getFullYear()),
    description: `AI-generated PYQ intelligence for ${subjectName.trim()}.`,
    storage_prefix: subjectId.replace(/[^a-zA-Z0-9_]/g, "_"),
    unit_titles: clustered.unitTitles,
    units: clustered.units,
    exam_years: distinctYears,
    is_custom: true,
    is_template: false,
    enable_formulas: config.enableFormulas,
    enable_screenshots: config.enableScreenshots,
    generation_config: { ...config, provider: activeProvider },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return {
    subject: subjectMeta,
    questions: finalQuestions,
    clusters: finalClusters,
    formulas,
    formulaPlaybooks,
  };
}

export const generateCustomSubject = generateCustomSubjectWithGemini;

/**
 * Appends a new PYQ batch (e.g., another exam year) into an existing subject,
 * merges repeat clusters across all years, and generates solutions for the new questions.
 */
export async function appendPaperToSubjectWithGemini(opts: {
  provider?: AiProvider;
  apiKey: string;
  existing: SubjectDataset;
  batch: PyqPaperBatch;
  model: string;
  intelligence?: IntelligenceLevel;
  generateSolutions: boolean;
  onProgress: (p: GenerationProgress) => void;
  signal?: AbortSignal;
}): Promise<SubjectDataset> {
  const {
    provider,
    apiKey,
    existing,
    batch,
    model,
    intelligence,
    generateSolutions,
    onProgress,
    signal,
  } = opts;

  const activeProvider: AiProvider =
    provider || existing.subject.generation_config?.provider || "gemini";
  const resolvedIntelligence =
    intelligence || existing.subject.generation_config?.intelligence || "low";

  const ctx = createAiExecutionContext({
    provider: activeProvider,
    apiKey,
    model,
    intelligence: resolvedIntelligence,
  });

  const config: SubjectGenerationConfig = {
    provider: activeProvider,
    enableScreenshots: existing.subject.enable_screenshots ?? true,
    enableFormulas: existing.subject.enable_formulas ?? true,
    markingScheme: existing.subject.generation_config?.markingScheme || "Auto-detect",
    solutionStyle: existing.subject.generation_config?.solutionStyle || "detailed",
    generationMode: generateSolutions ? "full" : "extract_only",
    intelligence: resolvedIntelligence,
    model,
  };

  onProgress({
    stage: "extracting",
    message: `Extracting questions from ${batch.year} paper...`,
    current: 0,
    total: 1,
  });

  const extracted = await extractBatchQuestions({
    ctx,
    batch,
    config,
    subjectName: existing.subject.name,
    signal,
  });

  if (extracted.questions.length === 0) {
    throw new Error("No questions found in the added paper.");
  }

  let newQuestions = extracted.questions;

  if (generateSolutions) {
    onProgress({
      stage: "solving",
      message: `Generating solutions for ${newQuestions.length} new questions...`,
      current: 0,
      total: newQuestions.length,
    });
    const solMap = await generateSolutionsForQuestions({
      ctx,
      questionsToSolve: newQuestions,
      subjectName: existing.subject.name,
      config,
      onBatchDone: (done, total) =>
        onProgress({
          stage: "solving",
          message: `Generating solutions for new questions (${done}/${total})...`,
          current: done,
          total,
        }),
      signal,
    });
    newQuestions = newQuestions.map((q) => {
      const sol = solMap.get(q.id) || "";
      return { ...q, solution: sol, formatted_solution: sol };
    });
  }

  onProgress({
    stage: "clustering",
    message: "Re-clustering repeats across all exam years...",
    current: 0,
    total: 1,
  });

  const combinedRaw = [...existing.questions, ...newQuestions];
  const existingSolById = new Map(
    combinedRaw.map((q) => [
      q.id,
      {
        solution: q.solution,
        formatted_solution: q.formatted_solution,
        figure_image: q.figure_image,
        figure_caption: q.figure_caption,
      },
    ])
  );

  const reclustered = await clusterQuestionsAcrossYears({
    ctx,
    questions: combinedRaw,
    subjectName: existing.subject.name,
    suggestedUnits: existing.subject.units.map((u) => ({
      num: u.num,
      title: u.title,
      short_title: u.short_title,
    })),
    config,
    signal,
  });

  const mergedQuestions = reclustered.questions.map((q) => {
    const prev = existingSolById.get(q.id);
    return {
      ...q,
      solution: prev?.solution || q.solution,
      formatted_solution: prev?.formatted_solution || q.formatted_solution,
      figure_image: prev?.figure_image ?? q.figure_image,
      figure_caption: prev?.figure_caption ?? q.figure_caption,
    };
  });

  // Preserve original subject units if user already had them
  const distinctYears = Array.from(new Set(mergedQuestions.map((q) => q.year))).sort((a, b) =>
    b.localeCompare(a)
  );

  return {
    ...existing,
    subject: {
      ...existing.subject,
      exam_years: distinctYears,
      updated_at: new Date().toISOString(),
    },
    questions: mergedQuestions,
    clusters: reclustered.clusters,
  };
}

export const appendPaperToSubject = appendPaperToSubjectWithGemini;

/**
 * Regenerates or improves a single question's solution using the user's configured AI provider key.
 */
export async function regenerateSingleQuestionSolution(opts: {
  provider?: AiProvider;
  apiKey: string;
  model: string;
  subjectName: string;
  question: Question;
  instruction?: string;
}): Promise<string> {
  const activeProvider: AiProvider = opts.provider || "gemini";
  const ctx = createAiExecutionContext({
    provider: activeProvider,
    apiKey: opts.apiKey,
    model: opts.model,
    intelligence: "high",
  });
  const config: SubjectGenerationConfig = {
    provider: activeProvider,
    enableScreenshots: false,
    enableFormulas: false,
    markingScheme: `${opts.question.marks}M`,
    solutionStyle: "detailed",
    generationMode: "full",
    intelligence: "high",
    model: opts.model,
  };

  const solMap = await generateSolutionsForQuestions({
    ctx,
    questionsToSolve: [opts.question],
    subjectName: opts.subjectName,
    config,
  });

  return solMap.get(opts.question.id) || opts.question.formatted_solution || "";
}
