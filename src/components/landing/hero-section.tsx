"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { BrandLogo } from "@/components/common/brand-logo";
import { MathRenderer } from "@/components/common/math-renderer";
import {
  Add01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Clock01Icon,
  CpuIcon,
  Folder01Icon,
  FunctionOfXIcon,
  GithubIcon,
  Lock01Icon,
  Menu01Icon,
  Note01Icon,
  PencilEdit01Icon,
  Search01Icon,
  SidebarLeftIcon,
  StarIcon,
  Task01Icon,
  Tick02Icon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { LANDING_EASE_DRAWER, LANDING_EASE_OUT } from "./shared-primitives";

const NAV_LINKS = [
  { label: "features", href: "#features" },
  { label: "workflow", href: "#workflow" },
  { label: "storage", href: "#storage" },
  { label: "questions", href: "#faq" },
];

type DemoSubjectId = "geotech" | "cs201" | "dhs";
type WorkspaceTabId = "checklist" | "formulas" | "timetable" | "notes";
type RepeatFilterId = "all" | "4x" | "3x" | "2x";

interface DemoQuestion {
  id: string;
  qno: string;
  year: string;
  yearVariant: "year2025" | "year2024" | "year2023" | "year2022";
  unit: string;
  marks: string;
  repeat: "4x" | "3x" | "2x";
  topic: string;
  question: string;
  conciseMath: string;
  detailedMath: string;
  verified: string;
}

interface DemoSubject {
  id: DemoSubjectId;
  name: string;
  shortName: string;
  code: string;
  totalQs: number;
  doneBase: number;
  clustersCount: number;
  examIn: string;
  examDate: string;
  questions: DemoQuestion[];
  formulaTitle: string;
  formulaUnit: string;
  formulaMath: string;
  formulaVars: string[];
  noteTitle: string;
  noteBody: string;
  noteMath: string;
}

const DEMO_SUBJECTS: DemoSubject[] = [
  {
    id: "geotech",
    name: "geotech-2",
    shortName: "starter template",
    code: "ce-304",
    totalQs: 106,
    doneBase: 41,
    clustersCount: 59,
    examIn: "4d left",
    examDate: "dec 08",
    questions: [
      {
        id: "gt-1",
        qno: "q.3(a)",
        year: "2025",
        yearVariant: "year2025",
        unit: "unit 1",
        marks: "7m",
        repeat: "4x",
        topic: "terzaghi bearing capacity",
        question:
          "compute ultimate bearing capacity for a strip footing under submerged water table.",
        conciseMath:
          "q_u = c'N_c + \\gamma' D_f N_q + 0.5\\gamma' B N_\\gamma",
        detailedMath:
          "q_u = 1.3c'N_c + \\gamma' D_f N_q + 0.4\\gamma' B N_\\gamma",
        verified: "safe against shear",
      },
      {
        id: "gt-2",
        qno: "q.5(b)",
        year: "2024",
        yearVariant: "year2024",
        unit: "unit 3",
        marks: "7m",
        repeat: "3x",
        topic: "rankine active pressure",
        question:
          "derive total active earth thrust per meter wall height for cohesive backfill.",
        conciseMath: "K_a = \\frac{1 - \\sin\\phi}{1 + \\sin\\phi}",
        detailedMath:
          "z_c = \\frac{2c}{\\gamma\\sqrt{K_a}}, \\quad P_a = \\frac{1}{2}\\gamma H^2 K_a - 2cH\\sqrt{K_a}",
        verified: "tension crack checked",
      },
    ],
    formulaTitle: "terzaghi ultimate bearing capacity",
    formulaUnit: "unit 1",
    formulaMath: "q_u = cN_c + \\gamma D_f N_q + 0.5\\gamma B N_\\gamma",
    formulaVars: [
      "c: cohesion intercept (kpa)",
      "df: foundation embedment depth (m)",
      "nc, nq, ngamma: bearing capacity factors",
    ],
    noteTitle: "water table correction reminder",
    noteBody: "reduce unit weight to submerged gamma when water reaches base.",
    noteMath: "\\gamma' = \\gamma_{\\text{sat}} - \\gamma_w",
  },
  {
    id: "cs201",
    name: "algorithms",
    shortName: "algorithms",
    code: "cs-201",
    totalQs: 42,
    doneBase: 19,
    clustersCount: 24,
    examIn: "7d left",
    examDate: "dec 11",
    questions: [
      {
        id: "cs-1",
        qno: "q.2(b)",
        year: "2025",
        yearVariant: "year2025",
        unit: "unit 1",
        marks: "7m",
        repeat: "4x",
        topic: "master theorem",
        question:
          "solve recurrence T(n) = 2T(n/2) + n using master theorem or recursion tree.",
        conciseMath: "T(n) = \\Theta(n \\log n)",
        detailedMath:
          "n^{\\log_2 2} = n \\implies T(n) = 2T\\left(\\frac{n}{2}\\right) + cn = \\Theta(n \\log n)",
        verified: "case 2 verified",
      },
      {
        id: "cs-2",
        qno: "q.4(a)",
        year: "2023",
        yearVariant: "year2023",
        unit: "unit 4",
        marks: "7m",
        repeat: "3x",
        topic: "bellman-ford shortest path",
        question:
          "explain edge relaxation across V-1 iterations and negative cycle detection.",
        conciseMath: "O(V \\cdot E)",
        detailedMath:
          "d[v] \\leftarrow \\min(d[v],\\; d[u] + w(u,v)) \\quad \\forall (u,v) \\in E",
        verified: "optimal substructure ok",
      },
    ],
    formulaTitle: "master theorem recurrence bound",
    formulaUnit: "unit 1",
    formulaMath: "T(n) = aT(n/b) + f(n), \\quad a \\ge 1,\\; b > 1",
    formulaVars: [
      "a: recursive subproblems per level",
      "n/b: reduced input size per branch",
      "f(n): combine cost outside recursion",
    ],
    noteTitle: "greedy vs dp rule of thumb",
    noteBody: "verify 0/1 knapsack with 2d table when fractional split fails.",
    noteMath: "dp[i][w] = \\max(dp[i-1][w],\\; v_i + dp[i-1][w-w_i])",
  },
  {
    id: "dhs",
    name: "hydraulics",
    shortName: "hydraulics",
    code: "ce-402",
    totalQs: 78,
    doneBase: 32,
    clustersCount: 38,
    examIn: "11d left",
    examDate: "dec 15",
    questions: [
      {
        id: "dh-1",
        qno: "q.1(c)",
        year: "2024",
        yearVariant: "year2024",
        unit: "unit 2",
        marks: "7m",
        repeat: "3x",
        topic: "khosla exit gradient",
        question:
          "check exit gradient safety factor at downstream cutoff of permeable weir floor.",
        conciseMath: "G_E = \\frac{H}{d} \\cdot \\frac{1}{\\pi\\sqrt{\\lambda}}",
        detailedMath:
          "G_E = \\frac{H}{d \\cdot \\pi\\sqrt{\\lambda}} \\le G_{\\text{safe}}",
        verified: "safe against piping",
      },
      {
        id: "dh-2",
        qno: "q.6(a)",
        year: "2022",
        yearVariant: "year2022",
        unit: "unit 3",
        marks: "7m",
        repeat: "2x",
        topic: "gravity dam elementary profile",
        question:
          "determine base width b of an elementary gravity dam satisfying no-tension criteria.",
        conciseMath: "b = \\frac{H}{\\sqrt{S_c - c}}",
        detailedMath:
          "e = \\frac{b}{6}, \\quad b = \\frac{H}{\\sqrt{G - C}}",
        verified: "no tension at heel",
      },
    ],
    formulaTitle: "khosla safe exit gradient",
    formulaUnit: "unit 2",
    formulaMath: "G_E = \\frac{H}{d} \\cdot \\frac{1}{\\pi\\sqrt{\\lambda}}",
    formulaVars: [
      "h: total seepage head across weir (m)",
      "d: depth of downstream sheet pile (m)",
      "lambda: (1 + sqrt(1 + alpha^2)) / 2",
    ],
    noteTitle: "piping failure threshold",
    noteBody: "maintain factor of safety 4 to 5 for fine sand foundations.",
    noteMath: "F.S. = \\frac{G_{\\text{critical}}}{G_E} \\ge 4.0",
  },
];

const WORKSPACE_NAV: { id: WorkspaceTabId; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>> }[] = [
  { id: "checklist", label: "question bank", icon: Task01Icon },
  { id: "formulas", label: "formulas", icon: FunctionOfXIcon },
  { id: "timetable", label: "timetable", icon: Calendar03Icon },
  { id: "notes", label: "notes", icon: Note01Icon },
];

export function HeroSection() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real Dashboard Showcase State
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>("checklist");
  const [activeSubjectId, setActiveSubjectId] = useState<DemoSubjectId>("geotech");
  const [repeatFilter, setRepeatFilter] = useState<RepeatFilterId>("all");
  const [depthChoice, setDepthChoice] = useState<"concise" | "detailed">("detailed");
  const [autoCrop, setAutoCrop] = useState(true);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({
    "gt-1": true,
    "cs-1": true,
  });
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({
    "gt-1": true,
  });
  const [laterIds, setLaterIds] = useState<Record<string, boolean>>({});

  const reducedMotion = useReducedMotion() ?? false;

  const activeSubject =
    DEMO_SUBJECTS.find((s) => s.id === activeSubjectId) ?? DEMO_SUBJECTS[0];

  const activeQuestion =
    repeatFilter === "all"
      ? activeSubject.questions[0]
      : activeSubject.questions.find((q) => q.repeat === repeatFilter) ??
        activeSubject.questions[0];

  const doneCount =
    activeSubject.doneBase +
    (completedIds[activeQuestion.id] ? 1 : 0);
  const progressPct = Math.round((doneCount / activeSubject.totalQs) * 100);

  return (
    <div id="top" className="relative bg-[var(--landing-canvas)]">
      {/* Clean White Top Header Navigation (no light/dark toggle) */}
      <header className="sticky top-0 z-40 w-full bg-[var(--landing-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-4 px-4 sm:px-8">
          <Button
            asChild
            variant="unstyled"
            size="sm"
            className="h-9 px-1 font-heading text-[15px] font-bold tracking-tight text-foreground lowercase transition-opacity duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80 active:scale-[0.97]"
          >
            <Link href="#top">
              <span className="inline-flex items-center gap-2">
                <BrandLogo className="h-6 w-6" />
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

            <Button
              asChild
              variant="blue"
              size="sm"
              className="hidden sm:inline-flex h-9 rounded-full px-4 font-heading text-[13px] font-semibold lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
            >
              <Link href="/workspace">
                <span>open workspace</span>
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
              <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--landing-divider)" }}>
                <Button
                  asChild
                  variant="blue"
                  className="w-full rounded-full lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
                >
                  <Link href="/workspace" onClick={() => setMobileMenuOpen(false)}>
                    <span>open workspace</span>
                    <ArrowRight01Icon className="h-4 w-4" aria-hidden="true" />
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
        className="mx-auto max-w-[1140px] px-4 pt-6 pb-14 sm:px-8 sm:pt-8 sm:pb-16"
      >
        <div className="mx-auto max-w-[680px] text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.35, ease: LANDING_EASE_OUT }}
            className="mb-4 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full px-3.5 py-1 text-[11.5px] font-heading lowercase text-muted-foreground"
            style={{ backgroundColor: "var(--landing-surface-soft)" }}
          >
            <span>open-source</span>
            <span aria-hidden="true">&bull;</span>
            <span>your own gemini key</span>
            <span aria-hidden="true">&bull;</span>
            <span>saved on your pc</span>
          </motion.div>

          <motion.h1
            id="hero-heading"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.5, ease: LANDING_EASE_OUT }}
            className="flex flex-wrap items-center justify-center gap-3 font-heading text-[40px] leading-[1.06] sm:text-[56px] sm:leading-[1.04] font-bold tracking-[-0.04em] lowercase text-foreground"
          >
            <span>meet</span>
            <span
              className="inline-flex h-11 w-11 sm:h-[52px] sm:w-[52px] items-center justify-center rounded-2xl shadow-sm"
              style={{ backgroundColor: "var(--pastel-sky-bg)" }}
            >
              <BrandLogo className="h-7 w-7 sm:h-8 sm:w-8" />
            </span>
            <span>pyqs.site</span>
          </motion.h1>

          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.44,
              delay: reducedMotion ? 0 : 0.07,
              ease: LANDING_EASE_OUT,
            }}
            className="mx-auto mt-4 max-w-[540px] space-y-2.5"
          >
            <p className="text-[15px] leading-[24px] sm:text-[16px] sm:leading-[25px] lowercase text-muted-foreground">
              turn old exam papers into what actually repeats on the test—right in your browser.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <Badge variant="sky" className="text-[11px] lowercase">
                repeated questions
              </Badge>
              <Badge variant="lavender" className="text-[11px] lowercase">
                clean math steps
              </Badge>
              <Badge variant="peach" className="text-[11px] lowercase">
                cropped diagrams
              </Badge>
              <Badge variant="sage" className="text-[11px] lowercase">
                pc folder backup
              </Badge>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.4,
              delay: reducedMotion ? 0 : 0.12,
              ease: LANDING_EASE_OUT,
            }}
            className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5"
          >
            <Button
              asChild
              variant="blue"
              size="lg"
              className="h-11 w-full sm:w-auto rounded-full px-6 font-heading text-[13.5px] font-semibold lowercase transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.97]"
            >
              <Link href="/workspace">
                <span>open workspace — free</span>
                <ArrowRight01Icon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>

            <Button
              asChild
              variant="unstyled"
              size="lg"
              className="h-11 w-full sm:w-auto rounded-full border border-border bg-card px-5 font-heading text-[13.5px] font-medium lowercase text-foreground shadow-sm transition-[background-color,transform] duration-150 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary/60 active:scale-[0.97]"
            >
              <Link href="/workspace?action=build" prefetch={false}>
                <GithubIcon className="h-4 w-4" aria-hidden="true" />
                <span>build with your key</span>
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
          className="mt-8 rounded-[26px] border border-border/70 p-3 sm:p-5"
          style={{ backgroundColor: "var(--landing-surface-soft)" }}
        >
          <div className="overflow-hidden rounded-[20px] bg-card shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)]">
            {/* Showcase Chrome Top Bar */}
            <div
              className="flex h-10 items-center justify-between px-4 text-[11.5px] lowercase text-muted-foreground"
              style={{
                backgroundColor: "var(--landing-surface-soft)",
                borderBottom: "1px solid var(--landing-divider)",
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="size-2.5 rounded-full bg-foreground/15" />
              </div>
              <span className="font-heading font-medium text-foreground">
                pyqs.site / workspace
              </span>
              <span className="hidden sm:inline font-heading text-[11px] text-muted-foreground">
                interactive dashboard preview
              </span>
            </div>

            {/* Real 2-Column Dashboard Shell: Sidebar + Main Canvas */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Real Dashboard Sidebar */}
              <aside
                aria-label="workspace sidebar preview"
                className={cn(
                  "flex flex-col justify-between p-2.5 sm:p-3 transition-[grid-column] duration-200",
                  sidebarCompact ? "lg:col-span-1 items-center" : "lg:col-span-3"
                )}
                style={{
                  backgroundColor: "var(--landing-surface-soft)",
                  borderRight: "1px solid var(--landing-divider)",
                }}
              >
                <div className="space-y-3 w-full">
                  {/* Brand + Sidebar Collapse Button */}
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

                  {/* Primary Navigation Items matching real Sidebar */}
                  <div className="space-y-1">
                    {WORKSPACE_NAV.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      const navBadge =
                        item.id === "checklist"
                          ? String(activeSubject.totalQs)
                          : item.id === "notes"
                          ? "3"
                          : undefined;

                      return (
                        <Button
                          key={item.id}
                          type="button"
                          variant="unstyled"
                          onClick={() => setActiveTab(item.id)}
                          aria-label={item.label}
                          className={cn(
                            "flex h-9 w-full items-center rounded-xl font-heading text-[12.5px] lowercase transition-colors cursor-pointer",
                            sidebarCompact ? "justify-center px-0" : "justify-between px-2.5",
                            isActive
                              ? "pill-3d-active bg-card font-semibold text-foreground shadow-sm"
                              : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                          )}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Icon
                              className={cn(
                                "h-4 w-4 shrink-0",
                                isActive && "text-[var(--accent-blue-fg)]"
                              )}
                              aria-hidden="true"
                            />
                            {!sidebarCompact && (
                              <span className="truncate">{item.label}</span>
                            )}
                          </span>
                          {!sidebarCompact && navBadge && (
                            <Badge
                              variant="subtle"
                              className="text-[10px] px-1.5 py-0 tabular-nums shrink-0"
                            >
                              {navBadge}
                            </Badge>
                          )}
                        </Button>
                      );
                    })}
                  </div>

                  {/* Real Subjects List inside Sidebar */}
                  {!sidebarCompact && (
                    <div className="space-y-1.5 pt-2" style={{ borderTop: "1px solid var(--landing-divider)" }}>
                      <div className="flex items-center justify-between px-2 text-[10.5px] font-heading font-semibold uppercase tracking-[0.04em] text-muted-foreground">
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
                              onClick={() => setActiveSubjectId(sub.id)}
                              className={cn(
                                "flex h-auto w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors cursor-pointer",
                                selected
                                  ? "bg-card shadow-sm text-foreground"
                                  : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
                              )}
                            >
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-heading text-[11px] font-bold lowercase"
                                style={
                                  selected
                                    ? {
                                        backgroundColor: "var(--landing-surface-soft)",
                                        color: "var(--foreground)",
                                      }
                                    : { backgroundColor: "var(--landing-surface-soft)" }
                                }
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

                {/* Real Sidebar Footer: Local Folder Sync + BYOK Status */}
                {!sidebarCompact && (
                  <div
                    className="mt-4 pt-3 space-y-1.5 text-[11px] lowercase"
                    style={{ borderTop: "1px solid var(--landing-divider)" }}
                  >
                    <div className="flex items-center justify-between rounded-lg bg-card px-2.5 py-1.5 text-foreground">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Folder01Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                        <span>pc folder</span>
                      </span>
                      <span className="text-[10.5px] font-semibold text-[var(--pastel-sage-foreground)]">
                        synced
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-card px-2.5 py-1.5 text-foreground">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Lock01Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                        <span>gemini key</span>
                      </span>
                      <span className="text-[10.5px] font-semibold text-muted-foreground">
                        local only
                      </span>
                    </div>
                  </div>
                )}
              </aside>

              {/* Right Main Dashboard Viewport */}
              <div
                className={cn(
                  "flex flex-col justify-between p-4 sm:p-5 bg-card",
                  sidebarCompact ? "lg:col-span-11" : "lg:col-span-9"
                )}
              >
                {/* Dashboard Top Subject Bar */}
                <div className="space-y-4">
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 pb-3.5"
                    style={{ borderBottom: "1px solid var(--landing-divider)" }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <h2 className="font-heading text-[16px] sm:text-[18px] font-bold lowercase text-foreground truncate">
                        {activeSubject.name}
                      </h2>
                      <Badge variant="sky" className="text-[10.5px] lowercase">
                        {activeSubject.id === "geotech"
                          ? activeSubject.shortName
                          : activeSubject.code}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="hidden sm:flex items-center gap-2 rounded-lg bg-secondary/70 px-2.5 py-1 text-[11px] font-heading lowercase text-muted-foreground">
                        <span className="font-semibold text-foreground tabular-nums">
                          {doneCount} / {activeSubject.totalQs} done
                        </span>
                        <span>&bull;</span>
                        <span className="font-semibold text-foreground tabular-nums">
                          {progressPct}%
                        </span>
                      </div>

                      <span className="kbd-cap hidden md:inline-flex">⌘k jump</span>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg px-3 font-heading text-[12px] font-semibold lowercase"
                      >
                        <Link href="/workspace">
                          <Add01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>open real app</span>
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Interactive Workspace Tab Content */}
                  <AnimatePresence mode="wait" initial={false}>
                    {activeTab === "checklist" && (
                      <motion.div
                        key={`checklist-${activeSubject.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="space-y-3.5"
                      >
                        {/* Mini Replica of Real Control Panel Filter Grid */}
                        <div className="rounded-2xl border border-border/80 bg-card p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 rounded-lg bg-secondary/60 px-2.5 py-1.5 text-[11.5px] text-muted-foreground flex-1 min-w-[180px]">
                              <Search01Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate lowercase">
                                search {activeSubject.totalQs} verified pyqs...
                              </span>
                            </div>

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
                                      "h-6 rounded-md px-2 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors",
                                      active
                                        ? "bg-card text-foreground font-semibold shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                    )}
                                  >
                                    {tier}
                                  </Button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] lowercase">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-heading font-semibold uppercase tracking-[0.04em] text-[10px] text-muted-foreground">
                                years:
                              </span>
                              <Badge variant="year2025" className="text-[10px]">2025</Badge>
                              <Badge variant="year2024" className="text-[10px]">2024</Badge>
                              <Badge variant="year2023" className="text-[10px]">2023</Badge>
                              <Badge variant="year2022" className="text-[10px]">2022</Badge>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-heading text-[11px] text-muted-foreground">
                                diagram auto-crop
                              </span>
                              <Switch
                                checked={autoCrop}
                                onCheckedChange={setAutoCrop}
                                aria-label="toggle diagram auto crop preview"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Real Topic Cluster Header + Interactive Question Card */}
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                            <div className="flex items-center gap-2">
                              <span className="font-heading text-[13px] font-bold lowercase text-foreground">
                                {activeQuestion.topic}
                              </span>
                              <Badge variant="repeat4x" className="text-[10px] tabular-nums">
                                {activeQuestion.repeat} repeat
                              </Badge>
                            </div>
                            <span className="text-[11px] lowercase text-muted-foreground">
                              {activeSubject.clustersCount} clustered topics
                            </span>
                          </div>

                          <div className="rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 space-y-2.5">
                            {/* Question Card Header: Checkbox + Badges Left, Action Island Right */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Button
                                  type="button"
                                  variant="unstyled"
                                  size="icon"
                                  onClick={() =>
                                    setCompletedIds((prev) => ({
                                      ...prev,
                                      [activeQuestion.id]: !prev[activeQuestion.id],
                                    }))
                                  }
                                  aria-label="mark showcase question complete"
                                  className={cn(
                                    "checkbox-control flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border border-solid cursor-pointer transition-colors",
                                    completedIds[activeQuestion.id]
                                      ? "bg-[var(--checkbox-checked-bg)] text-[var(--checkbox-checked-fg)] border-transparent"
                                      : "bg-[var(--checkbox-bg)] border-[var(--checkbox-border)]"
                                  )}
                                >
                                  {completedIds[activeQuestion.id] && (
                                    <Tick02Icon className="h-3 w-3" />
                                  )}
                                </Button>
                                <Badge variant={activeQuestion.yearVariant} className="text-[10.5px]">
                                  {activeQuestion.year}
                                </Badge>
                                <Badge variant="subtle" className="text-[10.5px] lowercase">
                                  {activeQuestion.unit}
                                </Badge>
                                <Badge variant="subtle" className="text-[10.5px] lowercase">
                                  {activeQuestion.marks}
                                </Badge>
                              </div>

                              {/* Real Quick Action Island */}
                              <div
                                className="inline-flex items-center gap-0.5 rounded-lg px-1 py-0.5"
                                style={{ backgroundColor: "hsl(var(--island-bg))" }}
                              >
                                <Button
                                  type="button"
                                  variant="unstyled"
                                  size="icon"
                                  onClick={() =>
                                    setStarredIds((prev) => ({
                                      ...prev,
                                      [activeQuestion.id]: !prev[activeQuestion.id],
                                    }))
                                  }
                                  aria-label="star question"
                                  className={cn(
                                    "h-6 w-6 rounded-md cursor-pointer",
                                    starredIds[activeQuestion.id]
                                      ? "text-[hsl(var(--island-star))] bg-card"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  <StarIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="unstyled"
                                  size="icon"
                                  onClick={() =>
                                    setLaterIds((prev) => ({
                                      ...prev,
                                      [activeQuestion.id]: !prev[activeQuestion.id],
                                    }))
                                  }
                                  aria-label="save for later"
                                  className={cn(
                                    "h-6 w-6 rounded-md cursor-pointer",
                                    laterIds[activeQuestion.id]
                                      ? "text-[var(--accent-blue-fg)] bg-card"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  <Clock01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="unstyled"
                                  size="icon"
                                  onClick={() => setActiveTab("notes")}
                                  aria-label="open note preview"
                                  className="h-6 w-6 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                  <PencilEdit01Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                              </div>
                            </div>

                            {/* Verbatim Question Title */}
                            <p className="font-heading text-[13.5px] font-medium leading-[20px] lowercase text-foreground">
                              <span className="mr-1.5 font-semibold text-muted-foreground">
                                {activeQuestion.qno}
                              </span>
                              {activeQuestion.question}
                            </p>

                            {/* Subtle Solution Depth Switcher */}
                            <div className="track-3d-recessed inline-flex items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5">
                              <Button
                                type="button"
                                variant="unstyled"
                                size="sm"
                                onClick={() => setDepthChoice("concise")}
                                className={cn(
                                  "h-6 rounded-md px-2.5 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors",
                                  depthChoice === "concise"
                                    ? "bg-card text-foreground font-semibold shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                                )}
                              >
                                2m concise
                              </Button>
                              <Button
                                type="button"
                                variant="unstyled"
                                size="sm"
                                onClick={() => setDepthChoice("detailed")}
                                className={cn(
                                  "h-6 rounded-md px-2.5 font-heading text-[11px] font-medium lowercase cursor-pointer transition-colors",
                                  depthChoice === "detailed"
                                    ? "bg-card text-foreground font-semibold shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                                )}
                              >
                                7m step-by-step
                              </Button>
                            </div>

                            {/* KaTeX Answer Box + Muted Sage Verification Pill */}
                            <div
                              className="flex flex-col items-start gap-2 rounded-xl px-3.5 py-2.5 text-[12.5px]"
                              style={{ backgroundColor: "var(--ans-muted-bg)" }}
                            >
                              <div className="w-full overflow-x-auto font-medium text-foreground">
                                <MathRenderer
                                  content={
                                    depthChoice === "concise"
                                      ? activeQuestion.conciseMath
                                      : activeQuestion.detailedMath
                                  }
                                />
                              </div>
                              <span
                                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold lowercase"
                                style={{
                                  backgroundColor: "var(--ans-pill-bg)",
                                  color: "var(--ans-pill-fg)",
                                }}
                              >
                                <Tick02Icon className="h-3 w-3" aria-hidden="true" />
                                {activeQuestion.verified}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === "formulas" && (
                      <motion.div
                        key={`formulas-${activeSubject.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="surface-card rounded-2xl p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-heading text-[14px] font-semibold lowercase text-foreground">
                            {activeSubject.formulaTitle}
                          </h3>
                          <Badge variant="sky" className="text-[10.5px] lowercase">
                            {activeSubject.formulaUnit}
                          </Badge>
                        </div>

                        <div
                          className="rounded-xl p-4 overflow-x-auto text-foreground"
                          style={{ backgroundColor: "var(--landing-surface-soft)" }}
                        >
                          <MathRenderer content={activeSubject.formulaMath} isDisplay />
                        </div>

                        <ul className="space-y-1.5 text-[12.5px] lowercase text-muted-foreground">
                          {activeSubject.formulaVars.map((v) => (
                            <li key={v} className="flex items-center gap-2">
                              <span className="size-1.5 rounded-full bg-foreground/45 shrink-0" />
                              <span>{v}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}

                    {activeTab === "timetable" && (
                      <motion.div
                        key="timetable-tab"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                      >
                        {DEMO_SUBJECTS.map((sub, i) => {
                          const pastels = [
                            "var(--pastel-sky-bg)",
                            "var(--pastel-lavender-bg)",
                            "var(--pastel-peach-bg)",
                          ];
                          const fgs = [
                            "var(--pastel-sky-foreground)",
                            "var(--pastel-lavender-foreground)",
                            "var(--pastel-peach-foreground)",
                          ];
                          return (
                            <Button
                              key={sub.id}
                              type="button"
                              variant="unstyled"
                              onClick={() => setActiveSubjectId(sub.id)}
                              className="h-auto rounded-2xl p-4 flex flex-col items-start gap-2.5 text-left cursor-pointer transition-transform duration-150 active:scale-[0.98]"
                              style={{ backgroundColor: pastels[i % pastels.length] }}
                            >
                              <div className="flex w-full items-center justify-between text-[11px] font-heading font-semibold lowercase">
                                <span style={{ color: fgs[i % fgs.length] }}>{sub.code}</span>
                                <span style={{ color: fgs[i % fgs.length] }}>{sub.examIn}</span>
                              </div>
                              <div className="font-heading text-[14.5px] font-bold lowercase text-foreground">
                                {sub.name}
                              </div>
                              <div className="text-[11.5px] lowercase text-muted-foreground">
                                exam {sub.examDate} &bull; {sub.totalQs} qs
                              </div>
                            </Button>
                          );
                        })}
                      </motion.div>
                    )}

                    {activeTab === "notes" && (
                      <motion.div
                        key={`notes-${activeSubject.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.14, ease: LANDING_EASE_OUT }}
                        className="surface-card rounded-2xl p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-heading text-[14px] font-semibold lowercase text-foreground">
                            {activeSubject.noteTitle}
                          </h3>
                          <Badge variant="sage" className="text-[10.5px] lowercase">
                            local synced
                          </Badge>
                        </div>
                        <p className="text-[13px] leading-[20px] lowercase text-muted-foreground">
                          {activeSubject.noteBody}
                        </p>
                        <div
                          className="rounded-xl px-3.5 py-2.5 overflow-x-auto text-[12.5px] text-foreground"
                          style={{ backgroundColor: "var(--landing-surface-soft)" }}
                        >
                          <MathRenderer content={activeSubject.noteMath} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Bottom Status Strip inside Dashboard Viewport */}
                <div
                  className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] lowercase text-muted-foreground"
                  style={{ borderTop: "1px solid var(--landing-divider)" }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <CpuIcon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    <span>gemini 4 ready (your key)</span>
                  </span>
                  <span>
                    {autoCrop ? "auto-crop enabled" : "text-only parsing"} &bull; {activeSubject.code}.pyqs.json
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
