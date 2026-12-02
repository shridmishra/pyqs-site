import React from "react";

export function SeoStructuredData() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://pyqs.site");

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "pyqs.site",
    url: siteUrl,
    description:
      "Open-source, local-first PYQ intelligence platform with Bring Your Own Gemini API Key subject generation.",
    inLanguage: "en-US",
    educationalUse: "Exam Preparation & Study",
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
    />
  );
}
