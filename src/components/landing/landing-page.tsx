"use client";

import React from "react";
import { HeroSection } from "./hero-section";
import { OverviewSection } from "./overview-section";
import { FeaturesShowcase } from "./features-showcase";
import { WorkflowSection } from "./workflow-section";
import { StorageSection } from "./storage-section";
import { FaqSection } from "./faq-section";
import { CtaFooterSection } from "./cta-footer-section";

export interface LandingPageProps {
  initialStars?: number | null;
}

export function LandingPage({ initialStars = null }: LandingPageProps) {
  return (
    <div className="landing-light-lock min-h-screen bg-[var(--landing-canvas)] text-foreground">
      <main>
        <HeroSection initialStars={initialStars} />
        <OverviewSection />
        <FeaturesShowcase />
        <WorkflowSection />
        <StorageSection />
        <FaqSection />
        <CtaFooterSection />
      </main>
    </div>
  );
}
