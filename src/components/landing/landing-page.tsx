"use client";

import React from "react";
import { HeroSection } from "./hero-section";
import { OverviewSection } from "./overview-section";
import { ByokFreeSection } from "./byok-free-section";
import { FeaturesShowcase } from "./features-showcase";
import { WorkflowSection } from "./workflow-section";
import { StorageSection } from "./storage-section";
import { FaqSection } from "./faq-section";
import { CtaFooterSection } from "./cta-footer-section";

export function LandingPage() {
  return (
    <div className="landing-light-lock min-h-screen bg-[var(--landing-canvas)] text-foreground">
      <main>
        <HeroSection />
        <OverviewSection />
        <ByokFreeSection />
        <FeaturesShowcase />
        <WorkflowSection />
        <StorageSection />
        <FaqSection />
        <CtaFooterSection />
      </main>
    </div>
  );
}
