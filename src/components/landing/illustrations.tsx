"use client";

import React from "react";

/**
 * Compact inline illustration of angled paper + cropped diagram sheet
 * designed to sit seamlessly inline inside large headings.
 */
export function InlinePapersIllustration() {
  return (
    <svg
      viewBox="0 0 46 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[1.05em] w-[1.42em] align-[-0.16em] mx-1"
      aria-hidden="true"
    >
      {/* Back warm peach diagram sheet */}
      <g transform="rotate(8 28 17)">
        <rect
          x="17"
          y="3"
          width="24"
          height="28"
          rx="6"
          fill="var(--pastel-peach-bg)"
          stroke="var(--pastel-peach-foreground)"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <path
          d="M21 22L26 16L31 20L36 13"
          stroke="var(--pastel-peach-foreground)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="34.5" cy="10" r="2" fill="var(--pastel-peach-foreground)" opacity="0.5" />
      </g>

      {/* Front crisp sky PDF sheet */}
      <g transform="rotate(-7 15 17)">
        <rect
          x="4"
          y="3"
          width="23"
          height="28"
          rx="6"
          fill="var(--pastel-sky-bg)"
          stroke="var(--pastel-sky-foreground)"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <rect
          x="8.5"
          y="8.5"
          width="11"
          height="3.2"
          rx="1.6"
          fill="var(--pastel-sky-foreground)"
          opacity="0.7"
        />
        <rect
          x="8.5"
          y="14.5"
          width="14"
          height="2.5"
          rx="1.25"
          fill="var(--pastel-sky-foreground)"
          opacity="0.35"
        />
        <rect
          x="8.5"
          y="19.5"
          width="10"
          height="2.5"
          rx="1.25"
          fill="var(--pastel-sky-foreground)"
          opacity="0.35"
        />
      </g>
    </svg>
  );
}

/**
 * Compact inline illustration of stacked repeat question cards ("4x").
 */
export function InlineRepeatsIllustration() {
  return (
    <svg
      viewBox="0 0 42 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[1.05em] w-[1.3em] align-[-0.16em] mx-1"
      aria-hidden="true"
    >
      <rect
        x="8"
        y="3"
        width="26"
        height="18"
        rx="5"
        fill="var(--pastel-lavender-bg)"
        stroke="var(--pastel-lavender-foreground)"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <rect
        x="5"
        y="7.5"
        width="32"
        height="19"
        rx="5.5"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.2"
      />
      <rect
        x="3"
        y="12"
        width="36"
        height="19"
        rx="6"
        fill="var(--pastel-lavender-bg)"
        stroke="var(--pastel-lavender-foreground)"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />
      <rect
        x="8"
        y="18.5"
        width="13"
        height="6"
        rx="3"
        fill="var(--pastel-lavender-foreground)"
        opacity="0.82"
      />
      <rect
        x="23.5"
        y="19.5"
        width="10.5"
        height="4"
        rx="2"
        fill="var(--pastel-lavender-foreground)"
        opacity="0.28"
      />
    </svg>
  );
}

/**
 * Compact inline illustration of an open PC folder holding a synced paper card.
 */
export function InlineFolderIllustration() {
  return (
    <svg
      viewBox="0 0 42 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[1.05em] w-[1.3em] align-[-0.16em] mx-1"
      aria-hidden="true"
    >
      <path
        d="M4 9C4 6.79086 5.79086 5 8 5H15.2C16.25 5 17.24 5.46 17.92 6.26L19.4 8H34C36.2091 8 38 9.79086 38 12V25C38 27.2091 36.2091 29 34 29H8C5.79086 29 4 27.2091 4 25V9Z"
        fill="var(--pastel-sage-bg)"
        stroke="var(--pastel-sage-foreground)"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
      <rect
        x="9"
        y="9.5"
        width="24"
        height="12"
        rx="3.5"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1"
      />
      <rect
        x="4"
        y="13.5"
        width="34"
        height="15.5"
        rx="5.5"
        fill="var(--pastel-sage-bg)"
        stroke="var(--pastel-sage-foreground)"
        strokeOpacity="0.34"
        strokeWidth="1.2"
      />
      <path
        d="M16.5 21.3L19.5 24L25.5 18.2"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Feature Card 1 illustration: Multiple yearly papers converging into 1 highlighted repeated topic.
 */
export function RepeatGroupingIllustration() {
  return (
    <svg
      viewBox="0 0 360 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      {/* Left column: 4 yearly exam paper badges */}
      {[
        { y: 8, label: "2025.pdf", bg: "var(--badge-year-2025-bg)", fg: "var(--badge-year-2025-fg)" },
        { y: 36, label: "2024.pdf", bg: "var(--badge-year-2024-bg)", fg: "var(--badge-year-2024-fg)" },
        { y: 64, label: "2023.png", bg: "var(--badge-year-2023-bg)", fg: "var(--badge-year-2023-fg)" },
        { y: 92, label: "2022.pdf", bg: "var(--badge-year-2022-bg)", fg: "var(--badge-year-2022-fg)" },
      ].map((paper, idx) => (
        <g key={paper.label}>
          <rect
            x="6"
            y={paper.y}
            width="86"
            height="22"
            rx="8"
            fill="var(--landing-surface-inner)"
            stroke="var(--landing-divider)"
            strokeWidth="1"
          />
          <rect x="12" y={paper.y + 5} width="12" height="12" rx="4" fill={paper.bg} />
          <text
            x="30"
            y={paper.y + 14.5}
            fill="hsl(var(--foreground))"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="var(--font-mono)"
          >
            {paper.label}
          </text>
          {/* Converging bezier path to grouped topic */}
          <path
            d={`M94 ${paper.y + 11} C122 ${paper.y + 11}, 124 62, 150 62`}
            stroke="var(--pastel-lavender-foreground)"
            strokeOpacity={0.25 + idx * 0.12}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        </g>
      ))}

      {/* Central collector dot */}
      <circle cx="152" cy="62" r="4" fill="var(--pastel-lavender-foreground)" />

      {/* Right consolidated repeated question card */}
      <rect
        x="158"
        y="16"
        width="196"
        height="92"
        rx="16"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.3"
      />
      <text
        x="174"
        y="40"
        fill="hsl(var(--foreground))"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        master theorem
      </text>
      <rect x="284" y="25" width="56" height="20" rx="10" fill="var(--badge-repeat-4x-bg)" />
      <text
        x="293"
        y="38.5"
        fill="var(--badge-repeat-4x-fg)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        asked 4x
      </text>

      <text
        x="174"
        y="62"
        fill="hsl(var(--muted-foreground))"
        fontSize="10.5"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        matched in all 4 papers:
      </text>

      {/* Clean single row of all 4 years */}
      {[
        { x: 174, yr: "2025", bg: "var(--badge-year-2025-bg)", fg: "var(--badge-year-2025-fg)" },
        { x: 214, yr: "2024", bg: "var(--badge-year-2024-bg)", fg: "var(--badge-year-2024-fg)" },
        { x: 254, yr: "2023", bg: "var(--badge-year-2023-bg)", fg: "var(--badge-year-2023-fg)" },
        { x: 294, yr: "2022", bg: "var(--badge-year-2022-bg)", fg: "var(--badge-year-2022-fg)" },
      ].map((y) => (
        <g key={y.yr}>
          <rect x={y.x} y="74" width="36" height="19" rx="6" fill={y.bg} />
          <text
            x={y.x + 18}
            y="87"
            textAnchor="middle"
            fill={y.fg}
            fontSize="9.5"
            fontWeight="700"
            fontFamily="var(--font-heading)"
          >
            {y.yr}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * Crop-box schematic illustration shown inside the Sky answer/diagram feature card.
 */
export function DiagramCropIllustration() {
  return (
    <svg
      viewBox="0 0 180 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="178"
        height="70"
        rx="12"
        fill="var(--landing-surface-soft)"
        stroke="var(--landing-divider)"
      />
      <path
        d="M24 54H156M28 16V58"
        stroke="hsl(var(--muted-foreground))"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <rect
        x="44"
        y="14"
        width="96"
        height="34"
        rx="6"
        fill="var(--pastel-sky-bg)"
        fillOpacity="0.65"
        stroke="var(--accent-blue-solid)"
        strokeWidth="1.4"
        strokeDasharray="3.5 3"
      />
      <rect x="41" y="11" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="137" y="11" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="41" y="45" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="137" y="45" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <path
        d="M52 41C68 39 78 22 94 22C110 22 118 37 132 37"
        stroke="var(--pastel-sky-foreground)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Storage Column 1 illustration: Offline browser session with saved progress & zero login.
 */
export function StorageBrowserIllustration() {
  return (
    <svg
      viewBox="0 0 260 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect
        x="14"
        y="10"
        width="232"
        height="96"
        rx="14"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.2"
      />
      {/* Top address bar */}
      <circle cx="28" cy="23" r="3" fill="var(--pastel-sky-foreground)" opacity="0.28" />
      <circle cx="38" cy="23" r="3" fill="var(--pastel-sky-foreground)" opacity="0.28" />
      <rect x="50" y="16" width="118" height="14" rx="7" fill="var(--landing-surface-soft)" />
      <text
        x="62"
        y="26"
        fill="hsl(var(--muted-foreground))"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="var(--font-mono)"
      >
        pyqs.site/workspace
      </text>
      <rect x="176" y="16" width="58" height="14" rx="7" fill="var(--pastel-sage-bg)" />
      <text
        x="184"
        y="26"
        fill="var(--pastel-sage-foreground)"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        no sign-in
      </text>

      {/* Progress ring + saved note preview */}
      <circle
        cx="46"
        cy="68"
        r="19"
        stroke="var(--landing-surface-soft)"
        strokeWidth="5"
      />
      <path
        d="M46 49 A19 19 0 1 1 28.5 75.5"
        stroke="var(--accent-blue-solid)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <text
        x="46"
        y="71.5"
        textAnchor="middle"
        fill="hsl(var(--foreground))"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        72%
      </text>

      <rect x="78" y="48" width="156" height="20" rx="7" fill="var(--landing-surface-soft)" />
      <text
        x="88"
        y="61"
        fill="hsl(var(--foreground))"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        76 / 106 questions done
      </text>
      <rect x="78" y="74" width="156" height="20" rx="7" fill="var(--pastel-sky-bg)" />
      <text
        x="88"
        y="87"
        fill="var(--pastel-sky-foreground)"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        notes + starred saved here
      </text>
    </svg>
  );
}

/**
 * Storage Column 2 illustration: Open desktop folder holding real JSON files.
 */
export function StorageFolderIllustration() {
  return (
    <svg
      viewBox="0 0 260 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <path
        d="M24 22C24 15.3726 29.3726 10 36 10H90C94.2 10 98.1 12.1 100.3 15.6L105 22H224C230.627 22 236 27.3726 236 34V94C236 100.627 230.627 106 224 106H36C29.3726 106 24 100.627 24 94V22Z"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.2"
      />
      <g transform="rotate(-2.5 92 42)">
        <rect
          x="40"
          y="20"
          width="92"
          height="52"
          rx="9"
          fill="var(--landing-surface-soft)"
          stroke="var(--landing-divider)"
          strokeWidth="1"
        />
        <text
          x="50"
          y="37"
          fill="var(--pastel-peach-foreground)"
          fontSize="9"
          fontWeight="600"
          fontFamily="var(--font-mono)"
        >
          notes.json
        </text>
      </g>
      <g transform="rotate(2 170 42)">
        <rect
          x="126"
          y="18"
          width="94"
          height="54"
          rx="9"
          fill="var(--landing-surface-inner)"
          stroke="var(--landing-divider)"
          strokeWidth="1"
        />
        <text
          x="136"
          y="35"
          fill="var(--pastel-peach-foreground)"
          fontSize="9"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          geotech.json
        </text>
      </g>
      <rect
        x="24"
        y="46"
        width="212"
        height="60"
        rx="12"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.2"
      />
      <rect x="40" y="60" width="94" height="16" rx="8" fill="var(--pastel-peach-bg)" />
      <text
        x="49"
        y="71"
        fill="var(--pastel-peach-foreground)"
        fontSize="8.8"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        ~/my-subjects/
      </text>
      <text
        x="40"
        y="92"
        fill="hsl(var(--muted-foreground))"
        fontSize="9.5"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        auto-updates on your drive
      </text>
      <rect x="168" y="60" width="54" height="18" rx="9" fill="var(--pastel-sage-bg)" />
      <text
        x="177"
        y="72"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        synced
      </text>
    </svg>
  );
}

/**
 * Storage Column 3 illustration: Exporting a single study file to a classmate's laptop (no AI key needed).
 */
export function StorageBundleIllustration() {
  return (
    <svg
      viewBox="0 0 260 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      {/* Exported study file card */}
      <rect
        x="12"
        y="16"
        width="104"
        height="84"
        rx="14"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.2"
      />
      <rect x="22" y="28" width="82" height="17" rx="8.5" fill="var(--pastel-lavender-bg)" />
      <text
        x="30"
        y="39.5"
        fill="var(--pastel-lavender-foreground)"
        fontSize="8.8"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        cs.pyqs.json
      </text>
      <text
        x="24"
        y="61"
        fill="hsl(var(--foreground))"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        all answers +
      </text>
      <text
        x="24"
        y="74"
        fill="hsl(var(--muted-foreground))"
        fontSize="9"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        diagrams inside
      </text>

      {/* Transfer arc */}
      <path
        d="M119 56C128 45 135 45 144 56"
        stroke="var(--pastel-lavender-foreground)"
        strokeWidth="1.8"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <path
        d="M140 50L145 56L138 57"
        stroke="var(--pastel-lavender-foreground)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Classmate screen opening it without AI key */}
      <rect
        x="148"
        y="16"
        width="100"
        height="84"
        rx="14"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.2"
      />
      <text
        x="159"
        y="35"
        fill="hsl(var(--foreground))"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        classmate view
      </text>
      <rect x="158" y="45" width="80" height="18" rx="6" fill="var(--pastel-sage-bg)" />
      <text
        x="166"
        y="57"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        42 qs loaded
      </text>
      <rect x="158" y="69" width="80" height="18" rx="6" fill="var(--landing-surface-soft)" />
      <text
        x="165"
        y="81"
        fill="hsl(var(--muted-foreground))"
        fontSize="8.2"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        no ai key needed
      </text>
    </svg>
  );
}

/**
 * FAQ left-column visual showing Q&A + starter template ready without any key.
 */
export function FaqCardsIllustration() {
  return (
    <svg
      viewBox="0 0 280 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[270px] h-auto"
      aria-hidden="true"
    >
      {/* Subtle tilted warm layer behind */}
      <g transform="rotate(-4 142 86)">
        <rect
          x="22"
          y="22"
          width="224"
          height="112"
          rx="18"
          fill="var(--pastel-lavender-bg)"
          stroke="var(--landing-divider)"
          strokeWidth="1.2"
        />
      </g>

      {/* Front starter template preview card */}
      <rect
        x="12"
        y="30"
        width="244"
        height="122"
        rx="18"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.4"
      />

      {/* Question bubble header */}
      <rect x="26" y="44" width="132" height="22" rx="11" fill="var(--pastel-sky-bg)" />
      <text
        x="37"
        y="58.5"
        fill="var(--pastel-sky-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        ? need a key to try it
      </text>

      {/* Answer bubble right */}
      <rect x="114" y="74" width="128" height="24" rx="12" fill="var(--pastel-sage-bg)" />
      <text
        x="125"
        y="89.5"
        fill="var(--pastel-sage-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        nope — sample included
      </text>

      {/* Mini starter template footer */}
      <rect x="26" y="108" width="216" height="30" rx="10" fill="var(--landing-surface-soft)" />
      <text
        x="38"
        y="126.5"
        fill="hsl(var(--foreground))"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        geotech-2 • 106 questions ready
      </text>
    </svg>
  );
}

/**
 * Editorial illustration for the CTA banner showing raw papers turning into sorted cards.
 */
export function StudyPipelineIllustration() {
  return (
    <svg
      viewBox="0 0 390 236"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[375px] h-auto mx-auto"
      aria-hidden="true"
    >
      <circle cx="100" cy="120" r="72" fill="var(--pastel-lavender-bg)" opacity="0.55" />
      <circle cx="288" cy="116" r="76" fill="var(--pastel-sky-bg)" opacity="0.55" />

      {/* Back tilted PDF sheet */}
      <g transform="rotate(-7 74 115)">
        <rect
          x="22"
          y="46"
          width="104"
          height="136"
          rx="14"
          fill="var(--pastel-lavender-bg)"
          stroke="var(--landing-divider)"
          strokeWidth="1.4"
        />
        <rect x="36" y="66" width="52" height="8" rx="4" fill="var(--pastel-lavender-foreground)" opacity="0.3" />
        <rect x="36" y="84" width="76" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.88" />
        <rect x="36" y="96" width="64" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.88" />
        <rect x="36" y="108" width="70" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.88" />
        <text
          x="36"
          y="162"
          fill="var(--pastel-lavender-foreground)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-heading)"
        >
          2024.pdf
        </text>
      </g>

      {/* Front PDF sheet with diagram */}
      <g transform="rotate(-1.5 96 128)">
        <rect
          x="44"
          y="60"
          width="114"
          height="144"
          rx="16"
          fill="var(--landing-surface-inner)"
          stroke="var(--landing-divider)"
          strokeWidth="1.5"
        />
        <rect x="58" y="76" width="48" height="17" rx="8.5" fill="var(--pastel-sky-bg)" />
        <text
          x="67"
          y="88"
          fill="var(--pastel-sky-foreground)"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="var(--font-heading)"
        >
          2025.pdf
        </text>
        <rect x="58" y="104" width="84" height="7" rx="3.5" fill="var(--landing-surface-soft)" />
        <rect x="58" y="118" width="66" height="7" rx="3.5" fill="var(--landing-surface-soft)" />
        <rect x="58" y="135" width="86" height="44" rx="10" fill="var(--pastel-peach-bg)" />
        <path
          d="M70 166C84 166 90 148 104 148C116 148 122 159 134 157"
          stroke="var(--pastel-peach-foreground)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>

      {/* Flowing dashed connectors */}
      <path
        d="M164 114C186 114 190 82 214 82"
        stroke="var(--accent-blue-solid)"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d="M164 138C186 138 190 160 214 160"
        stroke="var(--pastel-sage-foreground)"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle cx="188" cy="114" r="3.5" fill="var(--accent-blue-solid)" />

      {/* Top sorted repeat card */}
      <rect
        x="216"
        y="34"
        width="154"
        height="84"
        rx="16"
        fill="var(--landing-surface-inner)"
        stroke="var(--landing-divider)"
        strokeWidth="1.5"
      />
      <rect x="230" y="48" width="60" height="19" rx="9.5" fill="var(--pastel-sky-bg)" />
      <text
        x="240"
        y="61"
        fill="var(--pastel-sky-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        asked 4x
      </text>
      <circle cx="350" cy="57" r="9.5" fill="var(--pastel-sage-bg)" />
      <path
        d="M346 57L349 60L354 54"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="230" y="77" width="122" height="8" rx="4" fill="var(--landing-surface-soft)" />
      <rect x="230" y="92" width="88" height="8" rx="4" fill="var(--landing-surface-soft)" />

      {/* Bottom verified answer card */}
      <rect
        x="216"
        y="128"
        width="154"
        height="78"
        rx="16"
        fill="var(--pastel-sage-bg)"
        stroke="var(--landing-divider)"
        strokeWidth="1.4"
      />
      <rect x="230" y="142" width="126" height="30" rx="9" fill="var(--landing-surface-inner)" />
      <text
        x="241"
        y="161"
        fill="var(--pastel-sage-foreground)"
        fontSize="11"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        q_u = cN_c + γD_f
      </text>
      <text
        x="232"
        y="190"
        fill="var(--pastel-sage-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        saved to your pc folder
      </text>
    </svg>
  );
}
