import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BackToTop } from "@/components/common/back-to-top";
import { Toaster } from "@/components/ui/sonner";
import { SeoStructuredData } from "@/components/common/seo-structured-data";
import { STORAGE_KEYS } from "@/lib/constants";
import "katex/dist/katex.min.css";
import "./globals.css";
import "@/styles/answer.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const googleSans = localFont({
  src: [
    {
      path: "./_fonts/GoogleSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./_fonts/GoogleSans-Italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./_fonts/GoogleSans-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./_fonts/GoogleSans-MediumItalic.woff2",
      weight: "500",
      style: "italic",
    },
    {
      path: "./_fonts/GoogleSans-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./_fonts/GoogleSans-SemiBoldItalic.woff2",
      weight: "600",
      style: "italic",
    },
    {
      path: "./_fonts/GoogleSans-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./_fonts/GoogleSans-BoldItalic.woff2",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-google-sans",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://pyqs.site");

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a1e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "pyqs.site — Open-Source Exam Intelligence & AI Study Builder",
    template: "%s | pyqs.site",
  },
  description:
    "Bring your own Gemini API key to turn previous year question papers (text, PDFs, screenshots) into structured checklists, repeat trend clusters, formulas, and local-first exam prep.",
  applicationName: "pyqs.site",
  publisher: "pyqs.site",
  keywords: [
    "pyqs.site",
    "Previous Year Questions",
    "Exam Intelligence",
    "BYOK Gemini",
    "Open Source Exam Prep",
    "Local-first Study App",
    "Formula Cheat Sheet",
    "Exam Timetable",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "pyqs.site — Open-Source Exam Intelligence & AI Study Builder",
    description:
      "Bring your own Gemini API key to transform past exam papers into repeat-clustered study checklists, formulas, and solutions stored locally on your PC.",
    url: "/",
    siteName: "pyqs.site",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/favicon.svg",
        width: 512,
        height: 512,
        alt: "pyqs.site Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "pyqs.site — Open-Source Exam Intelligence & AI Study Builder",
    description:
      "Bring your own Gemini API key to turn previous year question papers into structured checklists, repeat trends, and local-first study workspaces.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
    ],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  category: "education",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${googleSans.variable} ${inter.variable}`}
    >
      <head>
        <SeoStructuredData />
      </head>
      <body
        className={`${googleSans.variable} ${inter.variable} min-h-screen bg-background font-sans antialiased text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          storageKey={STORAGE_KEYS.THEME}
        >
          <TooltipProvider delayDuration={120} skipDelayDuration={300}>
            {children}
          </TooltipProvider>
          <BackToTop />
          <Toaster position="top-right" richColors visibleToasts={1} closeButton />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}

