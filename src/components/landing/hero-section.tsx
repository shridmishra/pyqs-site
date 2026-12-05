"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { BrandLogo } from "@/components/common/brand-logo";
import { MathRenderer } from "@/components/common/math-renderer";
import {
  Add01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  ChevronDownIcon,
  Clock01Icon,
  FunctionOfXIcon,
  Lock01Icon,
  Menu01Icon,
  Note01Icon,
  PencilEdit01Icon,
  SidebarLeftIcon,
  StarIcon,
  Task01Icon,
  Upload01Icon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { filterSpringTransition, tabSpringTransition } from "@/lib/motion";
import {
  LANDING_BLUE_FRAME_INNER_RADIUS_CLASS,
  LANDING_BLUE_FRAME_OUTER_CLASS,
  LANDING_EASE_DRAWER,
  LANDING_EASE_OUT,
} from "./shared-primitives";
import { GithubStarButton } from "./github-star-button";
import {
  InlineDiagramIllustration,
  InlinePdfIllustration,
  InlineScreenshotIllustration,
} from "./illustrations";

const NAV_LINKS = [
  { label: "features", href: "#features" },
  { label: "workflow", href: "#workflow" },
  { label: "storage", href: "#storage" },
  { label: "questions", href: "#faq" },
];

type DemoSubjectId = "algorithms" | "os" | "dbms";
type WorkspaceTabId = "checklist" | "formulas" | "timetable" | "notes";
type RepeatFilterId = "all" | "4x" | "3x" | "2x";
type QuestionTypeFilterId = "all" | "numerical" | "theory" | "derivation" | "diagram";
type DemoQuestionType = Exclude<QuestionTypeFilterId, "all">;
type TimetableViewId = "calendar" | "table" | "timeline";
type TimetableFilterId = "all" | "regular" | "priority" | "done";

interface DemoTimetableItem {
  id: string;
  dayNum: number;
  dateLabel: string;
  dayShort: string;
  code: string;
  shortTag: string;
  subject: string;
  category: "regular" | "priority";
  gap: string;
  completed?: boolean;
  subjectId?: DemoSubjectId;
}

const DEMO_TIMETABLE: DemoTimetableItem[] = [
  {
    id: "tt-1",
    dayNum: 2,
    dateLabel: "02 dec",
    dayShort: "wed",
    code: "cs-104",
    shortTag: "ds",
    subject: "data structures",
    category: "regular",
    gap: "first exam",
    completed: true,
  },
  {
    id: "tt-2",
    dayNum: 8,
    dateLabel: "08 dec",
    dayShort: "tue",
    code: "cs-201",
    shortTag: "algo",
    subject: "algorithms",
    category: "regular",
    gap: "6d gap",
    subjectId: "algorithms",
  },
  {
    id: "tt-3",
    dayNum: 11,
    dateLabel: "11 dec",
    dayShort: "fri",
    code: "cs-302",
    shortTag: "os",
    subject: "operating systems",
    category: "priority",
    gap: "3d gap",
    subjectId: "os",
  },
  {
    id: "tt-4",
    dayNum: 15,
    dateLabel: "15 dec",
    dayShort: "tue",
    code: "cs-304",
    shortTag: "dbms",
    subject: "dbms",
    category: "regular",
    gap: "4d gap",
    subjectId: "dbms",
  },
];

const TIMETABLE_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
// December 2026 starts on Tuesday (index 2) and has 31 days -> 5 weeks
const DEC_2026_GRID: (number | null)[][] = Array.from({ length: 7 }, (_, dow) =>
  Array.from({ length: 5 }, (_, week) => {
    const day = week * 7 + dow - 2 + 1;
    return day >= 1 && day <= 31 ? day : null;
  })
);

interface DemoQuestion {
  id: string;
  qno: string;
  year: string;
  yearVariant: "year2025" | "year2024" | "year2023" | "year2022";
  unit: string;
  marks: string;
  repeat: "4x" | "3x" | "2x";
  repeatVariant: "repeat4x" | "repeat3x" | "repeat2x";
  type: DemoQuestionType;
  topic: string;
  question: string;
  math?: string;
  points?: string[];
  example?: string;
  verified?: string;
}

interface DemoFormula {
  title: string;
  unit: string;
  math: string;
  vars: string[];
}

interface DemoSubject {
  id: DemoSubjectId;
  name: string;
  code: string;
  totalQs: number;
  doneBase: number;
  clustersCount: number;
  tierCounts: {
    "4x": number;
    "3x": number;
    "2x": number;
  };
  examIn: string;
  examDate: string;
  questions: DemoQuestion[];
  formulas: DemoFormula[];
  noteTitle: string;
  notePoints: string[];
  noteMath: string;
}

const DEMO_SUBJECTS: DemoSubject[] = [
  {
    id: "algorithms",
    name: "algorithms",
    code: "cs-201",
    totalQs: 42,
    doneBase: 19,
    clustersCount: 24,
    tierCounts: { "4x": 6, "3x": 9, "2x": 9 },
    examIn: "4d left",
    examDate: "dec 08",
    questions: [
      {
        id: "cs-1",
        qno: "q.2(b)",
        year: "2025",
        yearVariant: "year2025",
        unit: "unit 1",
        marks: "7m",
        repeat: "4x",
        repeatVariant: "repeat4x",
        type: "numerical",
        topic: "master theorem",
        question: "solve recurrence T(n) = 2T(n/2) + n using master theorem.",
        math: "n^{\\log_2 2} = n \\implies T(n) = 2T\\left(\\frac{n}{2}\\right) + cn = \\Theta(n \\log n)",
        verified: "case 2 verified",
      },
      {
        id: "cs-2",
        qno: "q.3(a)",
        year: "2024",
        yearVariant: "year2024",
        unit: "unit 3",
        marks: "7m",
        repeat: "3x",
        repeatVariant: "repeat3x",
        type: "theory",
        topic: "greedy vs dynamic programming",
        question: "compare greedy choice property and overlapping subproblems in knapsack.",
        points: [
          "fractional knapsack picks max value/weight ratio locally in O(n log n).",
          "0/1 knapsack requires 2d dp table dp[i][w] since items cannot be split.",
          "greedy fails when local optimum blocks global capacity packing.",
        ],
        verified: "key contrast complete",
      },
      {
        id: "cs-3",
        qno: "q.4(b)",
        year: "2023",
        yearVariant: "year2023",
        unit: "unit 4",
        marks: "7m",
        repeat: "4x",
        repeatVariant: "repeat4x",
        type: "derivation",
        topic: "bellman-ford bound",
        question: "prove why V - 1 edge relaxations guarantee shortest paths without negative cycles.",
        math: "d[v] \\leftarrow \\min(d[v],\\; d[u] + w(u,v)) \\implies O(V \\cdot E)",
        points: [
          "each simple path has at most V - 1 edges; pass k locks k-edge shortest paths.",
        ],
        verified: "optimal bound ok",
      },
      {
        id: "cs-4",
        qno: "q.1(c)",
        year: "2022",
        yearVariant: "year2022",
        unit: "unit 5",
        marks: "2m",
        repeat: "2x",
        repeatVariant: "repeat2x",
        type: "diagram",
        topic: "bfs vs dfs traversal",
        question: "state one structural difference between bfs tree and dfs forest on unweighted graphs.",
        points: [
          "bfs uses a fifo queue and yields shortest hop-count paths from source s.",
        ],
        example: "level-order shortest path in unweighted social graphs.",
      },
    ],
    formulas: [
      {
        title: "master theorem recurrence",
        unit: "unit 1",
        math: "T(n) = aT(n/b) + f(n), \\quad a \\ge 1,\\; b > 1",
        vars: ["a: subproblems per call", "n/b: split input size", "f(n): merge step work"],
      },
      {
        title: "0/1 knapsack recurrence",
        unit: "unit 3",
        math: "dp[i][w] = \\max(dp[i-1][w],\\; v_i + dp[i-1][w-w_i])",
        vars: ["v_i: item value", "w_i: item weight", "w: remaining capacity"],
      },
    ],
    noteTitle: "greedy vs dp rule",
    notePoints: [
      "use greedy when fractional split or matroid exchange holds.",
      "switch to 2d dp table when discrete choices conflict.",
    ],
    noteMath: "dp[i][w] = \\max(dp[i-1][w],\\; v_i + dp[i-1][w-w_i])",
  },
  {
    id: "os",
    name: "operating systems",
    code: "cs-302",
    totalQs: 64,
    doneBase: 28,
    clustersCount: 31,
    tierCounts: { "4x": 8, "3x": 12, "2x": 11 },
    examIn: "7d left",
    examDate: "dec 11",
    questions: [
      {
        id: "os-1",
        qno: "q.3(a)",
        year: "2025",
        yearVariant: "year2025",
        unit: "unit 2",
        marks: "7m",
        repeat: "4x",
        repeatVariant: "repeat4x",
        type: "numerical",
        topic: "banker's deadlock avoidance",
        question: "compute need matrix and verify safe sequence for 5 processes.",
        math: "\\text{Need}[i] = \\text{Max}[i] - \\text{Alloc}[i] \\le \\text{Work}",
        verified: "safe sequence verified",
      },
      {
        id: "os-2",
        qno: "q.2(a)",
        year: "2024",
        yearVariant: "year2024",
        unit: "unit 1",
        marks: "7m",
        repeat: "3x",
        repeatVariant: "repeat3x",
        type: "theory",
        topic: "process vs thread context switch",
        question: "explain why user-level thread switching avoids kernel mode trap overhead.",
        points: [
          "threads share virtual address space, open files, and heap memory.",
          "context switch only swaps registers, stack pointer, and pc.",
          "process switch invalidates tlb entries unless tagged with asid.",
        ],
        verified: "core concept ok",
      },
      {
        id: "os-3",
        qno: "q.5(c)",
        year: "2023",
        yearVariant: "year2023",
        unit: "unit 4",
        marks: "7m",
        repeat: "3x",
        repeatVariant: "repeat3x",
        type: "derivation",
        topic: "effective memory access time",
        question: "derive effective access time (eat) with tlb hit ratio alpha.",
        math: "\\text{EAT} = \\alpha(t_{tlb} + t_m) + (1-\\alpha)(t_{tlb} + 2t_m)",
        verified: "tlb equation verified",
      },
      {
        id: "os-4",
        qno: "q.1(a)",
        year: "2022",
        yearVariant: "year2022",
        unit: "unit 4",
        marks: "2m",
        repeat: "2x",
        repeatVariant: "repeat2x",
        type: "diagram",
        topic: "belady's anomaly",
        question: "define belady's anomaly in page replacement with one affected algorithm.",
        points: [
          "page faults increase when allocating more physical frames to a process.",
        ],
        example: "fifo page replacement with reference string 1,2,3,4,1,2,5,1,2,3,4,5.",
      },
    ],
    formulas: [
      {
        title: "effective memory access time",
        unit: "unit 4",
        math: "\\text{EAT} = \\alpha(t_{tlb} + t_m) + (1-\\alpha)(t_{tlb} + 2t_m)",
        vars: ["alpha: tlb hit ratio", "t_tlb: tlb lookup time", "t_m: physical memory read time"],
      },
      {
        title: "turnaround & waiting time",
        unit: "unit 2",
        math: "\\text{TAT} = CT - AT, \\quad WT = TAT - BT",
        vars: ["ct: completion time", "at: arrival time", "bt: cpu burst time"],
      },
    ],
    noteTitle: "belady's anomaly check",
    notePoints: [
      "stack algorithms (lru, optimal) satisfy the inclusion property.",
      "fifo violates inclusion, so f(4) > f(3) can occur.",
    ],
    noteMath: "\\text{FIFO: } F(4) > F(3) \\text{ possible}",
  },
  {
    id: "dbms",
    name: "dbms",
    code: "cs-304",
    totalQs: 54,
    doneBase: 24,
    clustersCount: 27,
    tierCounts: { "4x": 5, "3x": 11, "2x": 11 },
    examIn: "11d left",
    examDate: "dec 15",
    questions: [
      {
        id: "db-1",
        qno: "q.1(b)",
        year: "2025",
        yearVariant: "year2025",
        unit: "unit 3",
        marks: "7m",
        repeat: "4x",
        repeatVariant: "repeat4x",
        type: "numerical",
        topic: "b+ tree node order",
        question: "find maximum order p for a 4kb block internal node.",
        math: "p(8) + (p - 1)(12) \\le 4096 \\implies p = 205",
        verified: "block size verified",
      },
      {
        id: "db-2",
        qno: "q.4(a)",
        year: "2024",
        yearVariant: "year2024",
        unit: "unit 2",
        marks: "7m",
        repeat: "3x",
        repeatVariant: "repeat3x",
        type: "theory",
        topic: "3nf vs bcnf normalization",
        question: "distinguish between 3nf and bcnf with dependency preservation.",
        points: [
          "bcnf requires every non-trivial fd X -> Y to have X as a superkey.",
          "3nf allows prime attribute Y on rhs, guaranteeing dependency preservation.",
          "bcnf eliminates all fd redundancy but may lose cross-table fd checks.",
        ],
        verified: "normal form contrast ok",
      },
      {
        id: "db-3",
        qno: "q.6(a)",
        year: "2023",
        yearVariant: "year2023",
        unit: "unit 4",
        marks: "7m",
        repeat: "3x",
        repeatVariant: "repeat3x",
        type: "diagram",
        topic: "conflict serializability",
        question: "construct precedence graph to test schedule conflict serializability.",
        math: "G(V, E) \\text{ acyclic} \\implies \\text{conflict serializable}",
        points: [
          "add directed edge Ti -> Tj whenever conflicting ops read/write same item.",
        ],
        verified: "schedule acyclic",
      },
      {
        id: "db-4",
        qno: "q.2(d)",
        year: "2022",
        yearVariant: "year2022",
        unit: "unit 1",
        marks: "2m",
        repeat: "2x",
        repeatVariant: "repeat2x",
        type: "derivation",
        topic: "lossless join test",
        question: "state the condition for decomposing relation R into R1 and R2 losslessly.",
        math: "(R_1 \\cap R_2) \\to R_1 \\quad \\text{or} \\quad (R_1 \\cap R_2) \\to R_2",
        example: "common attribute must act as a candidate key in either R1 or R2.",
      },
    ],
    formulas: [
      {
        title: "b+ tree internal order",
        unit: "unit 3",
        math: "p \\cdot P_{\\text{block}} + (p - 1)K_{\\text{key}} \\le B_{\\text{size}}",
        vars: ["p: max child pointers", "p_block: block pointer bytes", "k_key: search key bytes"],
      },
      {
        title: "b+ tree leaf capacity",
        unit: "unit 3",
        math: "p_{\\text{leaf}}(K_{\\text{key}} + P_{\\text{rec}}) + P_{\\text{block}} \\le B_{\\text{size}}",
        vars: ["p_leaf: max records per leaf", "p_rec: record pointer bytes"],
      },
    ],
    noteTitle: "3nf vs bcnf check",
    notePoints: [
      "check closure X+ for every functional dependency X -> Y.",
      "if X+ covers all attributes, relation satisfies bcnf.",
    ],
    noteMath: "X \\to Y \\implies X \\text{ is superkey}",
  },
];

const WORKSPACE_NAV: { id: WorkspaceTabId; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>> }[] = [
  { id: "checklist", label: "question bank", icon: Task01Icon },
  { id: "formulas", label: "formulas", icon: FunctionOfXIcon },
  { id: "timetable", label: "timetable", icon: Calendar03Icon },
  { id: "notes", label: "notes", icon: Note01Icon },
];

export interface HeroSectionProps {
  initialStars?: number | null;
}

export function HeroSection({ initialStars = null }: HeroSectionProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Real Dashboard Showcase State
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>("checklist");
  const [activeSubjectId, setActiveSubjectId] = useState<DemoSubjectId>("algorithms");
  const [repeatFilter, setRepeatFilter] = useState<RepeatFilterId>("all");
  const [typeFilter, setTypeFilter] = useState<QuestionTypeFilterId>("all");
  const [timetableView, setTimetableView] = useState<TimetableViewId>("calendar");
  const [timetableFilter, setTimetableFilter] = useState<TimetableFilterId>("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "cs-1": true,
    "os-1": true,
    "db-1": true,
  });
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({
    "cs-1": true,
    "os-1": true,
    "db-1": true,
  });
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({
    "cs-1": true,
  });
  const [laterIds, setLaterIds] = useState<Record<string, boolean>>({
    "cs-2": true,
  });

  const reducedMotion = useReducedMotion() ?? false;

  const activeSubject =
    DEMO_SUBJECTS.find((s) => s.id === activeSubjectId) ?? DEMO_SUBJECTS[0];

  const hasActiveFilters = repeatFilter !== "all" || typeFilter !== "all";
  const filteredQuestions = activeSubject.questions.filter((q) => {
    if (repeatFilter !== "all" && q.repeat !== repeatFilter) return false;
    if (typeFilter !== "all" && q.type !== typeFilter) return false;
    return true;
  });

  const subjectCompletedCount = activeSubject.questions.filter(
    (q) => completedIds[q.id]
  ).length;
  const doneCount = activeSubject.doneBase + subjectCompletedCount;
  const progressPct = Math.round((doneCount / activeSubject.totalQs) * 100);

  const handleCardToggle = (qId: string, e: React.MouseEvent) => {
    const selection = typeof window !== "undefined" ? window.getSelection() : null;
    if (selection && selection.toString().trim().length > 0) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        "button, a, input, textarea, [role='checkbox'], [role='group']"
      )
    ) {
      return;
    }

    setExpandedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  return (
    <div id="top" className="relative bg-[var(--landing-canvas)] pt-[72px]">
      {/* Fixed White Top Header Navigation (no light/dark toggle) */}
      <header
        className="fixed top-0 inset-x-0 z-40 w-full bg-[var(--landing-canvas)]/95 backdrop-blur-md transition-[box-shadow] duration-200 ease-[var(--ease-out)]"
        style={{
          boxShadow: isScrolled ? "inset 0 -1px 0 var(--landing-divider)" : "none",
        }}
      >
        <div className="mx-auto flex h-[72px] max-w-[1140px] items-center justify-between gap-4 px-4 sm:px-8">
          <Button
            asChild
            variant="unstyled"
            size="sm"
            className="h-10 px-1 font-heading text-[16px] sm:text-[18px] font-bold tracking-[-0.03em] text-foreground lowercase transition-opacity duration-150 ease-[var(--ease-out)] [&_svg]:size-5 sm:[&_svg]:size-6 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 active:scale-[0.97]"
          >
            <Link href="#top">
              <span className="inline-flex items-center gap-2">
                <BrandLogo size={24} className="h-5 w-5 sm:h-6 sm:w-6" />
                <span>pyqs.site</span>
              </span>
            </Link>
          </Button>

          <div className="flex items-center gap-3 sm:gap-6">
            <nav aria-label="primary navigation" className="hidden md:flex items-center gap-5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="font-heading text-[13.5px] font-medium lowercase text-muted-foreground transition-colors duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              <GithubStarButton initialStars={initialStars} />

              <Button
                asChild
                variant="blue"
                size="sm"
                className="hidden sm:inline-flex h-9 rounded-full px-4 font-heading text-[13px] font-semibold lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
              >
                <Link href="/workspace">
                  <span>open app</span>
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "close menu" : "open menu"}
                aria-expanded={mobileMenuOpen}
                className="md:hidden h-9 w-9 rounded-full transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
              >
                {mobileMenuOpen ? (
                  <Cancel01Icon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu01Icon className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
              transition={{
                duration: reducedMotion ? 0.14 : 0.22,
                ease: LANDING_EASE_DRAWER,
              }}
              style={{
                transformOrigin: "top center",
                backgroundColor: "var(--landing-surface-inner)",
                boxShadow: "var(--landing-pill-shadow)",
              }}
              className="md:hidden mx-4 mt-1 rounded-2xl p-4"
            >
              <nav className="flex flex-col gap-1" aria-label="mobile navigation">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-2 font-heading text-sm font-medium lowercase text-foreground transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="mt-3 pt-2">
                <Button
                  asChild
                  variant="blue"
                  className="w-full rounded-full lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
                >
                  <Link href="/workspace" onClick={() => setMobileMenuOpen(false)}>
                    <span>open app</span>
                  </Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Headline + Real Dashboard Interactive Showcase */}
      <section
        aria-labelledby="hero-heading"
        className="mx-auto max-w-[1140px] px-4 pt-5 pb-12 sm:px-8 sm:pt-8 sm:pb-14"
      >
        <div className="mx-auto max-w-[780px] text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.35, ease: LANDING_EASE_OUT }}
            className="mb-4 flex items-center justify-center"
          >
            <Badge variant="sky" className="rounded-full px-3.5 py-1 text-[11.5px] font-medium lowercase">
              no signup · free · saved locally
            </Badge>
          </motion.div>

          <motion.h1
            id="hero-heading"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.5, ease: LANDING_EASE_OUT }}
            className="font-heading text-[32px] leading-[1.1] sm:text-[56px] sm:leading-[1.06] font-bold tracking-[-0.04em] lowercase text-foreground"
          >
            past exam papers,
            <br />
            sorted by{" "}
            <span className="text-[var(--accent-blue-fg)]">what repeats.</span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.44,
              delay: reducedMotion ? 0 : 0.07,
              ease: LANDING_EASE_OUT,
            }}
            className="mx-auto mt-4 max-w-[620px] text-[15px] leading-[25px] sm:text-[16px] sm:leading-[27px] lowercase text-muted-foreground text-pretty"
          >
            drop <InlinePdfIllustration />{" "}
            <span className="font-medium text-foreground">pdfs</span> or{" "}
            <InlineScreenshotIllustration />{" "}
            <span className="font-medium text-foreground">screenshots</span> in your browser
            <br className="hidden sm:inline" />{" "}
            for recurring questions, clean math steps, and{" "}
            <InlineDiagramIllustration />{" "}
            <span className="font-medium text-foreground">cropped diagrams</span>.
          </motion.p>

          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.4,
              delay: reducedMotion ? 0 : 0.12,
              ease: LANDING_EASE_OUT,
            }}
            className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Button
              asChild
              variant="blue"
              size="lg"
              className="h-11 w-full sm:w-auto rounded-full px-6 font-heading text-[14px] font-semibold lowercase gap-2 transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
            >
              <Link href="/workspace?action=build" prefetch={false}>
                <Upload01Icon className="h-4 w-4" aria-hidden="true" />
                <span>upload pyqs</span>
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="lg"
              className="h-11 w-full sm:w-auto rounded-full bg-secondary px-6 font-heading text-[14px] font-medium lowercase text-secondary-foreground shadow-none gap-2 transition-transform duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary/80 active:scale-[0.97]"
            >
              <Link href="/workspace">
                <span>explore demo</span>
                <ArrowRight01Icon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Interactive Real Dashboard Template Showcase with Left Sidebar */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: reducedMotion ? 0.14 : 0.5,
            delay: reducedMotion ? 0 : 0.16,
            ease: LANDING_EASE_OUT,
          }}
          className={cn("mt-7 sm:mt-8", LANDING_BLUE_FRAME_OUTER_CLASS)}
          style={{ background: "var(--landing-blue-frame-gradient)" }}
        >
          <div
            className={cn(
              "overflow-hidden bg-card shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)]",
              LANDING_BLUE_FRAME_INNER_RADIUS_CLASS
            )}
          >
            {/* Refined Browser Window Chrome Bar */}
            <div
              className="flex h-10 items-center justify-between gap-3 px-3.5 sm:px-4 text-[11px] lowercase text-muted-foreground"
              style={{
                backgroundColor: "var(--landing-surface-soft)",
                boxShadow: "inset 0 -1px 0 var(--landing-divider)",
              }}
            >
              {/* Left Window Dots */}
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: "var(--window-dot-close)" }}
                />
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: "var(--window-dot-minimize)" }}
                />
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: "var(--window-dot-zoom)" }}
                />
              </div>

              {/* Center Live Address Pill */}
              <div className="flex h-6 min-w-0 max-w-[340px] flex-1 items-center justify-center gap-1.5 rounded-full bg-card px-3 font-heading text-[11px] shadow-2xs">
                <Lock01Icon
                  className="h-3 w-3 shrink-0"
                  style={{ color: "var(--ans-pill-fg)" }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-foreground">
                  pyqs.site
                  <span className="text-muted-foreground">
                    /workspace/{activeSubject.code}
                  </span>
                </span>
              </div>

              {/* Right Spacer for Centered Address Pill */}
              <span className="w-10 shrink-0" aria-hidden="true" />
            </div>

            {/* Minimal 2-Column Dashboard Shell: Sidebar + Main Canvas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:h-[490px]">
              {/* Left Sidebar */}
              <aside
                aria-label="workspace sidebar preview"
                className={cn(
                  "flex flex-col justify-between p-2.5 sm:p-3 transition-[grid-column] duration-200 lg:shadow-[inset_-1px_0_0_var(--landing-divider)]",
                  sidebarCompact ? "lg:col-span-1 items-center" : "lg:col-span-3"
                )}
                style={{ backgroundColor: "var(--landing-surface-soft)" }}
              >
                <div className="space-y-3 w-full">
                  <div
                    className={cn(
                      "flex items-center px-1",
                      sidebarCompact ? "justify-center" : "justify-between"
                    )}
                  >
                    {!sidebarCompact && (
                      <span className="inline-flex items-center gap-2 font-heading text-[13px] font-bold lowercase text-foreground">
                        <BrandLogo className="h-5 w-5" />
                        <span>pyqs.site</span>
                      </span>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setSidebarCompact((prev) => !prev)}
                      aria-label={sidebarCompact ? "expand sidebar preview" : "collapse sidebar preview"}
                      className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground"
                    >
                      <SidebarLeftIcon className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>

                  {/* Primary Navigation Items */}
                  <div className="space-y-0.5">
                    {WORKSPACE_NAV.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      const navBadge =
                        item.id === "checklist"
                          ? String(activeSubject.totalQs)
                          : item.id === "formulas"
                          ? String(activeSubject.formulas.length)
                          : item.id === "notes"
                          ? "1"
                          : undefined;

                      return (
                        <Button
                          key={item.id}
                          type="button"
                          variant="unstyled"
                          onClick={() => setActiveTab(item.id)}
                          aria-label={item.label}
                          className={cn(
                            "relative flex h-9 w-full items-center rounded-xl font-heading text-[12.5px] lowercase transition-colors cursor-pointer",
                            sidebarCompact ? "justify-center px-0" : "justify-between px-2.5",
                            isActive
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-card/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="hero-preview-nav-pill"
                              transition={
                                reducedMotion
                                  ? { duration: 0.12, ease: LANDING_EASE_OUT }
                                  : tabSpringTransition
                              }
                              className="pill-3d-active pointer-events-none absolute inset-0 rounded-xl bg-card shadow-sm"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-2 min-w-0">
                            <Icon
                              className={cn(
                                "h-4 w-4 shrink-0 transition-colors duration-150",
                                isActive && "text-[var(--accent-blue-fg)]"
                              )}
                              aria-hidden="true"
                            />
                            {!sidebarCompact && (
                              <span className="truncate">{item.label}</span>
                            )}
                          </span>
                          {!sidebarCompact && navBadge && (
                            <span className="relative z-10 text-[10.5px] font-medium tabular-nums text-muted-foreground">
                              {navBadge}
                            </span>
                          )}
                        </Button>
                      );
                    })}
                  </div>

                  {/* Subjects List */}
                  {!sidebarCompact && (
                    <div className="space-y-1.5 pt-2">
                      <div className="flex items-center justify-between px-2 text-[10px] font-heading font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                        <span>subjects</span>
                        <Link
                          href="/workspace?action=build"
                          prefetch={false}
                          className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold lowercase text-muted-foreground hover:text-foreground"
                        >
                          <Add01Icon className="h-3 w-3" aria-hidden="true" />
                          <span>new</span>
                        </Link>
                      </div>

                      <div className="space-y-1">
                        {DEMO_SUBJECTS.map((sub) => {
                          const selected = sub.id === activeSubjectId;
                          const shortTag = (sub.name || "s").slice(0, 2);
                          return (
                            <Button
                              key={sub.id}
                              type="button"
                              variant="unstyled"
                              onClick={() => {
                                setActiveSubjectId(sub.id);
                                setRepeatFilter("all");
                                setTypeFilter("all");
                              }}
                              className={cn(
                                "flex h-auto w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors cursor-pointer",
                                selected
                                  ? "bg-card shadow-sm text-foreground"
                                  : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                              )}
                            >
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-heading text-[10.5px] font-bold lowercase text-foreground"
                                style={{ backgroundColor: "var(--landing-surface-soft)" }}
                              >
                                {shortTag}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-heading text-[12px] font-semibold lowercase text-foreground">
                                  {sub.name}
                                </div>
                                <div className="truncate text-[10.5px] lowercase text-muted-foreground">
                                  {sub.code} &bull; {sub.totalQs} qs
                                </div>
                              </div>
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </aside>

              {/* Right Main Dashboard Viewport */}
              <div
                className={cn(
                  "flex flex-col min-h-[460px] lg:min-h-0 lg:h-full p-4 sm:p-5 bg-card overflow-hidden",
                  sidebarCompact ? "lg:col-span-11" : "lg:col-span-9"
                )}
              >
                <div className="flex flex-col flex-1 min-h-0 space-y-3.5">
                  {/* Minimal Subject Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="font-heading text-[16px] sm:text-[17px] font-bold lowercase text-foreground truncate">
                        {activeSubject.name}
                      </p>
                      <Badge variant="sky" className="text-[10.5px] lowercase">
                        {activeSubject.code}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className="hidden sm:inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-heading lowercase text-muted-foreground tabular-nums"
                        style={{ backgroundColor: "var(--landing-surface-soft)" }}
                      >
                        <span className="h-1.5 w-10 overflow-hidden rounded-full bg-secondary">
                          <span
                            className="block h-full w-full origin-left rounded-full bg-[var(--accent-blue-solid)] transition-transform duration-300 ease-[var(--ease-out)]"
                            style={{ transform: `scaleX(${progressPct / 100})` }}
                          />
                        </span>
                        <span>
                          <strong className="font-semibold text-foreground">
                            {doneCount}/{activeSubject.totalQs}
                          </strong>{" "}
                          &bull; {progressPct}%
                        </span>
                      </span>

                      <Button
                        asChild
                        variant="blue"
                        size="sm"
                        className="h-8 rounded-full px-3.5 font-heading text-[11.5px] font-semibold lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
                      >
                        <Link href="/workspace">
                          <span>open app</span>
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Interactive Workspace Tab Content */}
                  <div className="flex-1 min-h-0 overflow-y-auto pr-1.5">
                    <AnimatePresence mode="wait" initial={false}>
                      {activeTab === "checklist" && (
                        <motion.div
                          key={`checklist-${activeSubject.id}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                          className="space-y-3"
                        >
                          {/* Minimal Single-Row Filter Bar */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="track-3d-recessed inline-flex items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5">
                              {(["all", "4x", "3x", "2x"] as RepeatFilterId[]).map((tier) => {
                                const active = repeatFilter === tier;
                                return (
                                  <Button
                                    key={tier}
                                    type="button"
                                    variant="unstyled"
                                    size="sm"
                                    onClick={() => setRepeatFilter(tier)}
                                    className={cn(
                                      "relative h-6 rounded-md px-2.5 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors",
                                      active
                                        ? "text-foreground font-semibold"
                                        : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                                    )}
                                  >
                                    {active && (
                                      <motion.span
                                        layoutId="hero-preview-repeat-pill"
                                        transition={
                                          reducedMotion
                                            ? { duration: 0.12, ease: LANDING_EASE_OUT }
                                            : filterSpringTransition
                                        }
                                        className="pointer-events-none absolute inset-0 rounded-md bg-card shadow-sm"
                                      />
                                    )}
                                    <span className="relative z-10">{tier}</span>
                                  </Button>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-1.5 max-w-full overflow-x-auto">
                              <div className="track-3d-recessed inline-flex items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5">
                                {(
                                  ["all", "numerical", "theory", "derivation", "diagram"] as QuestionTypeFilterId[]
                                ).map((kind) => {
                                  const active = typeFilter === kind;
                                  return (
                                    <Button
                                      key={kind}
                                      type="button"
                                      variant="unstyled"
                                      size="sm"
                                      onClick={() => setTypeFilter(kind)}
                                      className={cn(
                                        "relative h-6 rounded-md px-2 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors shrink-0",
                                        active
                                          ? "text-foreground font-semibold"
                                          : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                                      )}
                                    >
                                      {active && (
                                        <motion.span
                                          layoutId="hero-preview-type-pill"
                                          transition={
                                            reducedMotion
                                              ? { duration: 0.12, ease: LANDING_EASE_OUT }
                                              : filterSpringTransition
                                          }
                                          className="pointer-events-none absolute inset-0 rounded-md bg-card shadow-sm"
                                        />
                                      )}
                                      <span className="relative z-10">{kind}</span>
                                    </Button>
                                  );
                                })}
                              </div>

                              {hasActiveFilters && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setRepeatFilter("all");
                                    setTypeFilter("all");
                                  }}
                                  className="h-6 rounded-md px-2 font-heading text-[10.5px] font-medium lowercase text-muted-foreground hover:text-foreground shrink-0"
                                >
                                  reset
                                </Button>
                              )}
                            </div>
                          </div>

                        {/* Multi-Case Question List */}
                        {filteredQuestions.length === 0 ? (
                          <div
                            className="flex items-center justify-between rounded-xl px-3.5 py-3 text-[12px] lowercase text-muted-foreground"
                            style={{ backgroundColor: "var(--landing-surface-soft)" }}
                          >
                            <span>no matching question for these filters.</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setRepeatFilter("all");
                                setTypeFilter("all");
                              }}
                              className="h-7 rounded-lg px-2.5 text-[11.5px] font-semibold lowercase text-foreground"
                            >
                              reset
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {filteredQuestions.map((q) => {
                              const isOpen = !!expandedIds[q.id];
                              const isDone = !!completedIds[q.id];
                              const isStarred = !!starredIds[q.id];
                              const isLater = !!laterIds[q.id];

                              return (
                                <div
                                  key={q.id}
                                  onClick={(e) => handleCardToggle(q.id, e)}
                                  className={cn(
                                    "rounded-xl p-3 sm:px-3.5 sm:py-3 cursor-pointer transition-colors select-none",
                                    "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary/75"
                                  )}
                                  style={{ backgroundColor: "var(--landing-surface-soft)" }}
                                >
                                  {/* Row 1: Checkbox + Metadata Badges + Action Island */}
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <div
                                        className="flex items-center shrink-0 mr-0.5"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <Checkbox
                                          variant="success"
                                          checked={isDone}
                                          onCheckedChange={(checked) =>
                                            setCompletedIds((prev) => ({
                                              ...prev,
                                              [q.id]: checked,
                                            }))
                                          }
                                          aria-label={`mark ${q.qno} complete`}
                                          className="!h-[17px] !w-[17px]"
                                        />
                                      </div>
                                      <Badge variant={q.yearVariant} className="text-[10px]">
                                        {q.year}
                                      </Badge>
                                      <Badge variant={q.repeatVariant} className="text-[10px] tabular-nums">
                                        {q.repeat}
                                      </Badge>
                                      <Badge variant="subtle" className="text-[10px] lowercase">
                                        {q.type}
                                      </Badge>
                                      <Badge variant="subtle" className="text-[10px] lowercase">
                                        {q.marks}
                                      </Badge>
                                    </div>

                                    <div
                                      role="group"
                                      aria-label={`quick actions for ${q.qno}`}
                                      className="inline-flex items-center gap-0.5"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <Button
                                        type="button"
                                        variant="unstyled"
                                        size="icon"
                                        onClick={() =>
                                          setStarredIds((prev) => ({
                                            ...prev,
                                            [q.id]: !prev[q.id],
                                          }))
                                        }
                                        title={isStarred ? "remove star" : "star question"}
                                        aria-label={`star ${q.qno}`}
                                        aria-pressed={isStarred}
                                        className={cn(
                                          "action-island-btn !h-6 !w-6",
                                          isStarred && "is-active-star"
                                        )}
                                      >
                                        <StarIcon
                                          className={cn("h-3.5 w-3.5", isStarred && "fill-current")}
                                          aria-hidden="true"
                                        />
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="unstyled"
                                        size="icon"
                                        onClick={() =>
                                          setLaterIds((prev) => ({
                                            ...prev,
                                            [q.id]: !prev[q.id],
                                          }))
                                        }
                                        title={isLater ? "remove from later" : "save for later"}
                                        aria-label={`save ${q.qno} for later`}
                                        aria-pressed={isLater}
                                        className={cn(
                                          "action-island-btn !h-6 !w-6",
                                          isLater && "is-active-later"
                                        )}
                                      >
                                        <Clock01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="unstyled"
                                        size="icon"
                                        onClick={() => setActiveTab("notes")}
                                        title="open notes"
                                        aria-label={`open notes for ${q.qno}`}
                                        className="action-island-btn !h-6 !w-6"
                                      >
                                        <PencilEdit01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                      </Button>
                                    </div>
                                  </div>

                                  {/* Row 2: Question Statement + Subtle Chevron */}
                                  <div className="mt-2 flex items-center justify-between gap-3">
                                    <p className="font-heading text-[13px] font-medium leading-[19px] lowercase text-foreground">
                                      <span className="mr-1.5 font-semibold text-muted-foreground">
                                        {q.qno}
                                      </span>
                                      {q.question}
                                    </p>

                                    <ChevronDownIcon
                                      className={cn(
                                        "h-3.5 w-3.5 shrink-0 text-muted-foreground/65 transition-transform duration-150",
                                        isOpen && "rotate-180 text-foreground/75"
                                      )}
                                      aria-hidden="true"
                                    />
                                  </div>

                                  {/* Row 3: Smooth Expandable Answer Block */}
                                  <motion.div
                                    initial={false}
                                    animate={{
                                      gridTemplateRows: isOpen ? "1fr" : "0fr",
                                      opacity: isOpen ? 1 : 0,
                                    }}
                                    transition={{
                                      duration: reducedMotion ? 0.1 : 0.22,
                                      ease: LANDING_EASE_OUT,
                                    }}
                                    aria-hidden={!isOpen}
                                    className={cn("grid", !isOpen && "pointer-events-none")}
                                  >
                                    <div className="overflow-hidden">
                                      <div className="mt-2.5 flex flex-col items-start gap-2 rounded-lg bg-card px-3.5 py-2.5 text-[12px] select-text">
                                        {q.math && (
                                          <div className="w-full overflow-x-auto font-medium text-foreground">
                                            <MathRenderer content={q.math} />
                                          </div>
                                        )}

                                        {q.points && q.points.length > 0 && (
                                          <ul className="space-y-1 text-[12px] leading-[18px] lowercase text-foreground">
                                            {q.points.map((pt, idx) => (
                                              <li key={pt} className="flex items-start gap-2">
                                                <span className="font-heading font-semibold text-muted-foreground tabular-nums">
                                                  {idx + 1}.
                                                </span>
                                                <span>{pt}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        )}

                                        {q.example && (
                                          <div className="flex items-start gap-1.5 text-[11.5px] lowercase text-muted-foreground">
                                            <Badge variant="subtle" className="text-[9.5px] px-1.5 py-0">
                                              eg
                                            </Badge>
                                            <span>{q.example}</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </motion.div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </motion.div>
                    )}

                    {activeTab === "formulas" && (
                      <motion.div
                        key={`formulas-${activeSubject.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                      >
                        {activeSubject.formulas.map((f) => (
                          <div
                            key={f.title}
                            className="rounded-xl p-4 space-y-3"
                            style={{ backgroundColor: "var(--landing-surface-soft)" }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-heading text-[13.5px] font-semibold lowercase text-foreground">
                                {f.title}
                              </p>
                              <Badge variant="sky" className="text-[10px] lowercase">
                                {f.unit}
                              </Badge>
                            </div>

                            <div className="rounded-lg bg-card p-3 overflow-x-auto text-foreground">
                              <MathRenderer content={f.math} isDisplay />
                            </div>

                            <ul className="space-y-1 text-[11.5px] lowercase text-muted-foreground">
                              {f.vars.map((v) => (
                                <li key={v} className="flex items-center gap-2">
                                  <span className="size-1 rounded-full bg-foreground/45 shrink-0" />
                                  <span>{v}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </motion.div>
                    )}

                    {activeTab === "timetable" && (
                      <motion.div
                        key="timetable-tab"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="space-y-2.5"
                      >
                        {/* Timetable Controls Bar matching real Timetable UI */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="track-3d-recessed inline-flex items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5">
                            {(["all", "regular", "priority", "done"] as TimetableFilterId[]).map(
                              (flt) => {
                                const active = timetableFilter === flt;
                                return (
                                  <Button
                                    key={flt}
                                    type="button"
                                    variant="unstyled"
                                    size="sm"
                                    onClick={() => setTimetableFilter(flt)}
                                    className={cn(
                                      "relative h-6 rounded-md px-2 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors",
                                      active
                                        ? "text-foreground font-semibold"
                                        : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                                    )}
                                  >
                                    {active && (
                                      <motion.span
                                        layoutId="hero-preview-tt-filter"
                                        transition={
                                          reducedMotion
                                            ? { duration: 0.12, ease: LANDING_EASE_OUT }
                                            : filterSpringTransition
                                        }
                                        className="pointer-events-none absolute inset-0 rounded-md bg-card shadow-sm"
                                      />
                                    )}
                                    <span className="relative z-10">{flt}</span>
                                  </Button>
                                );
                              }
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="hidden sm:inline-flex items-center gap-1.5 font-heading text-[11px] lowercase text-muted-foreground">
                              <span className="status-dot" aria-hidden="true" />
                              <span>next in 3d</span>
                            </span>

                            <div className="track-3d-recessed inline-flex items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5">
                              {(["calendar", "table", "timeline"] as TimetableViewId[]).map(
                                (view) => {
                                  const active = timetableView === view;
                                  return (
                                    <Button
                                      key={view}
                                      type="button"
                                      variant="unstyled"
                                      size="sm"
                                      onClick={() => setTimetableView(view)}
                                      className={cn(
                                        "relative h-6 rounded-md px-2 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors",
                                        active
                                          ? "text-foreground font-semibold"
                                          : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
                                      )}
                                    >
                                      {active && (
                                        <motion.span
                                          layoutId="hero-preview-tt-view"
                                          transition={
                                            reducedMotion
                                              ? { duration: 0.12, ease: LANDING_EASE_OUT }
                                              : tabSpringTransition
                                          }
                                          className="pointer-events-none absolute inset-0 rounded-md bg-card shadow-sm"
                                        />
                                      )}
                                      <span className="relative z-10">{view}</span>
                                    </Button>
                                  );
                                }
                              )}
                            </div>
                          </div>
                        </div>

                        {(() => {
                          const filteredSchedule = DEMO_TIMETABLE.filter((item) => {
                            if (timetableFilter === "done") return Boolean(item.completed);
                            if (timetableFilter === "regular") {
                              return !item.completed && item.category === "regular";
                            }
                            if (timetableFilter === "priority") {
                              return !item.completed && item.category === "priority";
                            }
                            return true;
                          });

                          if (timetableView === "calendar") {
                            return (
                              <div
                                className="rounded-xl p-3"
                                style={{ backgroundColor: "var(--landing-surface-soft)" }}
                              >
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  <span className="font-heading text-[13.5px] font-semibold lowercase text-foreground">
                                    december 2026
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <Badge
                                      variant="sky"
                                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold lowercase"
                                    >
                                      today: 5 dec
                                    </Badge>
                                    <Badge
                                      variant="subtle"
                                      className="rounded-full px-2 py-0.5 text-[10px] lowercase"
                                    >
                                      {filteredSchedule.length}{" "}
                                      {filteredSchedule.length === 1 ? "paper" : "papers"}
                                    </Badge>
                                  </div>
                                </div>

                                <div
                                  className="cal-grid-vertical !gap-[3px]"
                                  style={{ gridTemplateColumns: "34px repeat(5, minmax(0, 1fr))" }}
                                >
                                  <div className="cal-col-label !text-[9.5px] !py-0.5">day</div>
                                  {[1, 2, 3, 4, 5].map((w) => (
                                    <div key={w} className="cal-col-label !text-[9.5px] !py-0.5">
                                      w{w}
                                    </div>
                                  ))}

                                  {TIMETABLE_DAYS.map((dayLabel, dow) => (
                                    <React.Fragment key={dayLabel}>
                                      <div className="cal-row-label !text-[10.5px] !py-0">
                                        {dayLabel.toLowerCase()}
                                      </div>
                                      {DEC_2026_GRID[dow].map((dayNum, weekIdx) => {
                                        if (dayNum === null) {
                                          return (
                                            <div
                                              key={`${dow}-${weekIdx}`}
                                              className="cal-cell empty !min-h-[34px]"
                                            >
                                              &mdash;
                                            </div>
                                          );
                                        }

                                        const isToday = dayNum === 5;
                                        const exam = filteredSchedule.find(
                                          (item) => item.dayNum === dayNum
                                        );

                                        return (
                                          <Button
                                            key={`${dow}-${weekIdx}`}
                                            type="button"
                                            variant="unstyled"
                                            onClick={() => {
                                              if (exam?.subjectId) {
                                                setActiveSubjectId(exam.subjectId);
                                              }
                                            }}
                                            title={
                                              exam
                                                ? `${exam.subject} (${exam.code})`
                                                : `${dayNum} dec 2026`
                                            }
                                            className={cn(
                                              "cal-cell !min-h-[34px] !h-[34px] !rounded-lg !text-[11px] !p-0.5 w-full",
                                              isToday && "today",
                                              exam?.completed && "exam-done",
                                              exam &&
                                                !exam.completed &&
                                                (exam.category === "priority"
                                                  ? "exam-old"
                                                  : "exam-reg")
                                            )}
                                          >
                                            <span className="leading-none tabular-nums">
                                              {dayNum}
                                            </span>
                                            {exam ? (
                                              exam.completed ? (
                                                <span className="cal-cell-tag cal-cell-tag-done !text-[8.5px] !leading-[10px]">
                                                  ✓ {exam.shortTag}
                                                </span>
                                              ) : (
                                                <span className="cal-cell-tag !text-[9px] !leading-[10px]">
                                                  {exam.shortTag}
                                                </span>
                                              )
                                            ) : isToday ? (
                                              <span className="cal-cell-tag !text-[8.5px] !leading-[10px]">
                                                today
                                              </span>
                                            ) : null}
                                          </Button>
                                        );
                                      })}
                                    </React.Fragment>
                                  ))}
                                </div>
                              </div>
                            );
                          }

                          if (timetableView === "table") {
                            return (
                              <div className="table-wrap !rounded-xl !overflow-x-auto">
                                <table className="!text-[12px]">
                                  <thead>
                                    <tr>
                                      <th className="!py-2 !px-3 !text-[10.5px] lowercase">date</th>
                                      <th className="!py-2 !px-3 !text-[10.5px] lowercase">code</th>
                                      <th className="!py-2 !px-3 !text-[10.5px] lowercase">subject</th>
                                      <th className="!py-2 !px-3 !text-[10.5px] lowercase">category</th>
                                      <th className="!py-2 !px-3 !text-[10.5px] lowercase">gap</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {filteredSchedule.map((item) => (
                                      <tr
                                        key={item.id}
                                        onClick={() => {
                                          if (item.subjectId) setActiveSubjectId(item.subjectId);
                                        }}
                                        className={cn(
                                          item.subjectId && "cursor-pointer",
                                          item.completed && "opacity-70"
                                        )}
                                      >
                                        <td className="!py-2 !px-3 font-medium lowercase tabular-nums">
                                          {item.dateLabel} ({item.dayShort})
                                        </td>
                                        <td className="!py-2 !px-3">
                                          <span className="code-tag !text-[10.5px]">{item.code}</span>
                                        </td>
                                        <td className="!py-2 !px-3 font-semibold lowercase">
                                          {item.subject}
                                        </td>
                                        <td className="!py-2 !px-3">
                                          <Badge
                                            variant={
                                              item.completed
                                                ? "done"
                                                : item.category === "priority"
                                                ? "peach"
                                                : "sage"
                                            }
                                            className="rounded-full px-2 py-0 text-[10px] lowercase"
                                          >
                                            {item.completed ? "done" : item.category}
                                          </Badge>
                                        </td>
                                        <td className="!py-2 !px-3 text-muted-foreground lowercase">
                                          {item.gap}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-2">
                              {filteredSchedule.map((item) => (
                                <Button
                                  key={item.id}
                                  type="button"
                                  variant="unstyled"
                                  onClick={() => {
                                    if (item.subjectId) setActiveSubjectId(item.subjectId);
                                  }}
                                  className={cn(
                                    "timeline-card !h-auto !w-full !px-3.5 !py-2.5 text-left cursor-pointer",
                                    item.completed
                                      ? "done"
                                      : item.category === "priority"
                                      ? "old"
                                      : "regular"
                                  )}
                                >
                                  <div className="min-w-[84px]">
                                    <div className="font-heading text-[13px] font-bold lowercase text-foreground tabular-nums">
                                      {item.dateLabel}
                                      {item.completed && " ✓"}
                                    </div>
                                    <div className="text-[10.5px] lowercase text-muted-foreground">
                                      {item.dayShort}
                                    </div>
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-0.5">
                                      <span className="code-tag !text-[10px]">{item.code}</span>
                                      <Badge
                                        variant={item.category === "priority" ? "peach" : "sage"}
                                        className="rounded-full px-2 py-0 text-[10px] lowercase"
                                      >
                                        {item.category}
                                      </Badge>
                                    </div>
                                    <div className="truncate font-heading text-[13px] font-semibold lowercase text-foreground">
                                      {item.subject}
                                    </div>
                                  </div>

                                  <span className="text-[11px] font-medium lowercase text-muted-foreground shrink-0">
                                    {item.gap}
                                  </span>
                                </Button>
                              ))}
                            </div>
                          );
                        })()}
                      </motion.div>
                    )}

                    {activeTab === "notes" && (
                      <motion.div
                        key={`notes-${activeSubject.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="space-y-3"
                      >
                        <div
                          className="rounded-xl p-4 space-y-3"
                          style={{ backgroundColor: "var(--landing-surface-soft)" }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-heading text-[14px] font-semibold lowercase text-foreground">
                              {activeSubject.noteTitle}
                            </p>
                            <Badge variant="sage" className="text-[10px] lowercase">
                              local synced
                            </Badge>
                          </div>
                          <ul className="space-y-1 text-[12.5px] leading-[19px] lowercase text-muted-foreground">
                            {activeSubject.notePoints.map((pt, idx) => (
                              <li key={pt} className="flex items-start gap-2">
                                <span className="font-heading font-semibold text-foreground tabular-nums">
                                  {idx + 1}.
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="rounded-lg bg-card px-3.5 py-2.5 overflow-x-auto text-[12.5px] text-foreground">
                            <MathRenderer content={activeSubject.noteMath} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
