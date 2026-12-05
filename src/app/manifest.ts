import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "pyqs.site — Exam Intelligence & AI Study Builder",
    short_name: "pyqs.site",
    description:
      "Local-first PYQ intelligence, repeat frequency analysis, formulas, and BYOK Gemini or Claude subject generation.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7fa",
    theme_color: "#f6f7fa",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
