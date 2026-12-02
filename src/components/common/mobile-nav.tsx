"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Task01Icon as ClipboardCheckIcon,
  FunctionOfXIcon,
  Calendar03Icon as CalendarIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { tabSpringTransition } from "@/lib/motion";

interface MobileNavProps {
  activeTab: "checklist" | "formulas" | "timetable" | "notes";
  setActiveTab: (tab: "checklist" | "formulas" | "timetable" | "notes") => void;
  enableFormulas?: boolean;
}

export const MobileNav = React.memo(function MobileNav({
  activeTab,
  setActiveTab,
  enableFormulas = true,
}: MobileNavProps) {
  const allTabs = [
    {
      id: "checklist" as const,
      label: "Checklist",
      icon: ClipboardCheckIcon,
    },
    {
      id: "formulas" as const,
      label: "Formulas",
      icon: FunctionOfXIcon,
    },
    {
      id: "timetable" as const,
      label: "Timetable",
      icon: CalendarIcon,
    },
  ];

  const tabs = enableFormulas
    ? allTabs
    : allTabs.filter((t) => t.id !== "formulas");

  return (
    <nav
      className="surface-header fixed bottom-0 left-0 right-0 z-40 md:hidden backdrop-blur-md border-0 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_-2px_12px_rgba(0,0,0,0.35)]"
      aria-label="Mobile Navigation"
    >
      <div className="flex h-14 items-center justify-around px-2 relative">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <Button
              key={tab.id}
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-1 h-11 py-1 rounded-xl transition-colors select-none active:scale-95 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 border-0 font-heading",
                isActive
                  ? "text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              )}
              aria-label={tab.label}
              title={tab.label}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-active-pill"
                  className="pill-3d-active absolute inset-0 rounded-xl bg-secondary"
                  transition={tabSpringTransition}
                />
              )}
              <span className="relative z-10 flex flex-col items-center justify-center gap-1">
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform duration-200",
                    isActive && "scale-105 text-[var(--accent-blue-fg)]"
                  )}
                  aria-hidden="true"
                />
                <span className="font-heading text-[11px] leading-none tracking-tight">
                  {tab.label}
                </span>
              </span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
});
