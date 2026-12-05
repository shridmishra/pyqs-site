export interface Question {
  id: string;
  year: string;
  unit: number;
  unit_name: string;
  q_no: string;
  marks: number;
  type: string;
  co: string;
  bl: string;
  pi: string;
  topic: string;
  repeated: boolean;
  rep_frequency: string;
  repeat_multiplier: string;
  cluster_id: string | null;
  repeat_years?: string[];
  question: string;
  solution: string;
  formatted_solution?: string;
  figure_image?: string | null;
  figure_caption?: string | null;
}

export interface TopicCluster {
  id: string;
  unit: number;
  unit_name: string;
  title: string;
  type: string;
  co: string;
  questions: Array<{
    id: string;
    year: string;
    q_no: string;
    marks: number;
    type: string;
    question: string;
  }>;
  years: string[];
  total_marks: number;
  rep_frequency: string;
  is_repeated: boolean;
  master_solution: string;
  canonical_question?: string;
}

export interface FormulaParam {
  sym: string;
  name: string;
  unit: string;
}

export interface MasterFormula {
  id: string;
  unit: number;
  title: string;
  frequency: string;
  freq_badge: string;
  latex_main: string;
  latex_sub: string;
  latex_raw: string;
  params: FormulaParam[];
  notes: string;
}

export interface FormulaPlaybook {
  id: string;
  cluster_id: string;
  unit: number;
  unit_name: string;
  title: string;
  repeat_multiplier: string;
  years: string[];
  pyq_refs: string[];
  summary: string;
  solution: string;
}

export interface ExamItem {
  id: number;
  date: string;
  isoDate: string;
  day: string;
  order: number;
  code: string;
  subject: string;
  shortTag: string;
  tag: string;
  isOld: boolean;
  gap: string;
  completed: boolean;
  notes?: string;
  link?: string | null;
}

export interface SubjectOption {
  id: string;
  path: string;
  name: string;
  short_name: string;
  code: string;
  status: "ready" | "planned" | string;
  question_count?: number;
  canonical_count?: number;
  formula_count?: number;
  is_default?: boolean;
  is_custom?: boolean;
  is_template?: boolean;
}

export type AiProvider = "gemini" | "claude";
export type SolutionStyleOption = "concise" | "detailed" | "code";
export type GenerationModeOption = "full" | "extract_only";
export type IntelligenceLevel = "low" | "high";

export interface SubjectGenerationConfig {
  provider?: AiProvider;
  enableScreenshots: boolean;
  enableFormulas: boolean;
  markingScheme: string;
  solutionStyle: SolutionStyleOption;
  generationMode: GenerationModeOption;
  intelligence: IntelligenceLevel;
  model: string;
}

export interface SubjectMeta {
  id: string;
  name: string;
  short_name: string;
  code: string;
  alt_codes: string[];
  branch: string;
  semester: string;
  academic_year: string;
  description: string;
  storage_prefix: string;
  unit_titles: Record<string, string>;
  units: Array<{
    num: number;
    title: string;
    short_title: string;
    co: string;
  }>;
  exam_years: (number | string)[];
  is_custom?: boolean;
  is_template?: boolean;
  enable_formulas?: boolean;
  enable_screenshots?: boolean;
  generation_config?: Partial<SubjectGenerationConfig>;
  created_at?: string;
  updated_at?: string;
}

export interface SubjectDataset {
  subject: SubjectMeta;
  questions: Question[];
  clusters?: TopicCluster[];
  formulas?: MasterFormula[];
  formulaPlaybooks?: FormulaPlaybook[];
}

export interface ChecklistFilters {
  year: string;
  unit: string;
  repeated: string;
  type: string;
  marks: string;
  status: string;
  search: string;
  hiddenYears?: string[];
}

export interface UserPersonalNote {
  questionId: string;
  note: string;
  updatedAt: string;
}

export interface PyqFileAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  base64Data: string; // raw base64 without data: prefix
  previewUrl?: string; // data URL for image preview & canvas cropping
}

export interface PyqPaperBatch {
  id: string;
  year: string;
  rawText: string;
  files: PyqFileAttachment[];
}

export interface GenerationProgress {
  stage: "extracting" | "cropping" | "clustering" | "solving" | "formulas" | "saving";
  message: string;
  current: number;
  total: number;
}
