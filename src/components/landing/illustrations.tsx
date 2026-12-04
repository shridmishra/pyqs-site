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
      <g transform="rotate(8 28 17)">
        <rect
          x="17"
          y="3"
          width="24"
          height="28"
          rx="6"
          fill="var(--pastel-peach-bg)"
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

      <g transform="rotate(-7 15 17)">
        <rect
          x="4"
          y="3"
          width="23"
          height="28"
          rx="6"
          fill="var(--pastel-sky-bg)"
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
 * Compact inline illustration of stacked repeat question cards.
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
      />
      <rect
        x="5"
        y="7.5"
        width="32"
        height="19"
        rx="5.5"
        fill="var(--landing-surface-inner)"
      />
      <rect
        x="3"
        y="12"
        width="36"
        height="19"
        rx="6"
        fill="var(--pastel-lavender-bg)"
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
      />
      <rect
        x="9"
        y="9.5"
        width="24"
        height="12"
        rx="3.5"
        fill="var(--landing-surface-inner)"
      />
      <rect
        x="4"
        y="13.5"
        width="34"
        height="15.5"
        rx="5.5"
        fill="var(--pastel-sage-bg)"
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
 * Feature Card 1 illustration: 4 yearly exam sheets converging into 1 repeated topic card.
 */
export function RepeatGroupingIllustration() {
  return (
    <svg
      viewBox="0 0 360 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      {[
        { y: 8, label: "2025", bg: "var(--badge-year-2025-bg)" },
        { y: 35, label: "2024", bg: "var(--badge-year-2024-bg)" },
        { y: 62, label: "2023", bg: "var(--badge-year-2023-bg)" },
        { y: 89, label: "2022", bg: "var(--badge-year-2022-bg)" },
      ].map((paper, idx) => (
        <g key={paper.label}>
          <rect
            x="8"
            y={paper.y}
            width="68"
            height="21"
            rx="10.5"
            fill="var(--landing-surface-inner)"
            fillOpacity="0.88"
          />
          <circle cx="19" cy={paper.y + 10.5} r="4.5" fill={paper.bg} />
          <text
            x="30"
            y={paper.y + 14}
            fill="hsl(var(--foreground))"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="var(--font-heading)"
          >
            {paper.label}
          </text>
          <path
            d={`M78 ${paper.y + 10.5} C112 ${paper.y + 10.5}, 116 60, 146 60`}
            stroke="var(--pastel-lavender-foreground)"
            strokeOpacity={0.25 + idx * 0.12}
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
        </g>
      ))}

      <circle cx="148" cy="60" r="4" fill="var(--pastel-lavender-foreground)" />

      {/* Consolidated grouped card with readable topic anchor */}
      <rect
        x="156"
        y="16"
        width="196"
        height="88"
        rx="16"
        fill="var(--landing-surface-inner)"
      />
      <text
        x="172"
        y="40"
        fill="hsl(var(--foreground))"
        fontSize="12"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        master theorem
      </text>
      <rect x="290" y="25" width="46" height="19" rx="9.5" fill="var(--badge-repeat-4x-bg)" />
      <text
        x="313"
        y="38"
        textAnchor="middle"
        fill="var(--badge-repeat-4x-fg)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        4x
      </text>
      <text
        x="172"
        y="57"
        fill="hsl(var(--muted-foreground))"
        fontSize="9.5"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        4 papers
      </text>

      {[
        { x: 172, yr: "25", bg: "var(--badge-year-2025-bg)", fg: "var(--badge-year-2025-fg)" },
        { x: 210, yr: "24", bg: "var(--badge-year-2024-bg)", fg: "var(--badge-year-2024-fg)" },
        { x: 248, yr: "23", bg: "var(--badge-year-2023-bg)", fg: "var(--badge-year-2023-fg)" },
        { x: 286, yr: "22", bg: "var(--badge-year-2022-bg)", fg: "var(--badge-year-2022-fg)" },
      ].map((y) => (
        <g key={y.yr}>
          <rect x={y.x} y="68" width="32" height="19" rx="7" fill={y.bg} />
          <text
            x={y.x + 16}
            y="81"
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
      viewBox="0 0 180 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="178"
        height="60"
        rx="12"
        fill="var(--landing-surface-soft)"
      />
      <path
        d="M24 46H156M28 14V50"
        stroke="hsl(var(--muted-foreground))"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <rect
        x="44"
        y="12"
        width="96"
        height="30"
        rx="6"
        fill="var(--pastel-sky-bg)"
        fillOpacity="0.65"
        stroke="var(--accent-blue-solid)"
        strokeWidth="1.4"
        strokeDasharray="3.5 3"
      />
      <rect x="41" y="9" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="137" y="9" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="41" y="39" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="137" y="39" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <path
        d="M52 36C68 34 78 19 94 19C110 19 118 32 132 32"
        stroke="var(--pastel-sky-foreground)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Storage Column 1 illustration: Minimal browser session with progress ring and saved visual rows.
 */
export function StorageBrowserIllustration() {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-hidden="true"
    >
      <rect
        x="24"
        y="12"
        width="212"
        height="182"
        rx="16"
        fill="var(--landing-surface-inner)"
        fillOpacity="0.55"
      />

      <rect
        x="12"
        y="22"
        width="236"
        height="184"
        rx="18"
        fill="var(--landing-surface-inner)"
      />

      {/* Window dots + minimal address & offline pill */}
      <circle cx="28" cy="38" r="3.5" fill="var(--pastel-sky-foreground)" opacity="0.24" />
      <circle cx="39" cy="38" r="3.5" fill="var(--pastel-sky-foreground)" opacity="0.24" />
      <rect x="52" y="30" width="96" height="16" rx="8" fill="var(--landing-surface-soft)" />
      <text
        x="100"
        y="41"
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="var(--font-mono)"
      >
        pyqs.site
      </text>
      <rect x="180" y="30" width="52" height="16" rx="8" fill="var(--pastel-sage-bg)" />
      <text
        x="206"
        y="41"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        offline
      </text>

      {/* Big progress ring + clean stats */}
      <circle cx="54" cy="88" r="24" stroke="var(--landing-surface-soft)" strokeWidth="6" />
      <path
        d="M54 64 A24 24 0 1 1 32 98"
        stroke="var(--accent-blue-solid)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <text
        x="54"
        y="92"
        textAnchor="middle"
        fill="hsl(var(--foreground))"
        fontSize="11"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        72%
      </text>

      <rect x="92" y="69" width="136" height="17" rx="7" fill="var(--landing-surface-soft)" />
      <text
        x="102"
        y="80.5"
        fill="hsl(var(--foreground))"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        30 / 42 done
      </text>
      <rect x="92" y="92" width="98" height="17" rx="7" fill="var(--pastel-sky-bg)" />
      <text
        x="102"
        y="103.5"
        fill="var(--pastel-sky-foreground)"
        fontSize="8.8"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        saved locally
      </text>

      {/* Two clean checked items */}
      <rect x="26" y="128" width="208" height="28" rx="9" fill="var(--landing-surface-soft)" />
      <rect x="35" y="135" width="14" height="14" rx="4.5" fill="var(--pastel-sage-bg)" />
      <path
        d="M38.5 142L41 144.5L45.5 139.5"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="57"
        y="145"
        fill="hsl(var(--foreground))"
        fontSize="9.2"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        master theorem
      </text>
      <rect x="192" y="136" width="32" height="13" rx="6.5" fill="var(--pastel-sky-bg)" />
      <text
        x="208"
        y="145.5"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
        fontSize="8.2"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        4x
      </text>

      <rect x="26" y="164" width="208" height="28" rx="9" fill="var(--landing-surface-soft)" />
      <rect x="35" y="171" width="14" height="14" rx="4.5" fill="var(--pastel-sage-bg)" />
      <path
        d="M38.5 178L41 180.5L45.5 175.5"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="57"
        y="181"
        fill="hsl(var(--foreground))"
        fontSize="9.2"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        notes saved
      </text>
      <circle cx="217" cy="178" r="5" fill="var(--pastel-peach-bg)" />
    </svg>
  );
}

/**
 * Storage Column 2 illustration: Open desktop folder holding clean JSON files.
 */
export function StorageFolderIllustration() {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-hidden="true"
    >
      {/* Folder shell using tonal surface separation */}
      <path
        d="M20 34C20 26.268 26.268 20 34 20H94C98.8 20 103.3 22.4 105.9 26.4L112 34H226C233.732 34 240 40.268 240 48V192C240 199.732 233.732 206 226 206H34C26.268 206 20 199.732 20 192V34Z"
        fill="var(--landing-surface-inner)"
        fillOpacity="0.65"
      />

      {/* Two clean peeking JSON sheets */}
      <g transform="rotate(-3.5 84 62)">
        <rect
          x="34"
          y="36"
          width="96"
          height="68"
          rx="11"
          fill="var(--landing-surface-soft)"
        />
        <rect x="46" y="50" width="52" height="7" rx="3.5" fill="var(--pastel-peach-bg)" />
        <rect x="46" y="64" width="70" height="6" rx="3" fill="var(--landing-divider)" />
      </g>

      <g transform="rotate(3 174 62)">
        <rect
          x="128"
          y="32"
          width="96"
          height="72"
          rx="11"
          fill="var(--landing-surface-inner)"
        />
        <rect x="140" y="46" width="56" height="7" rx="3.5" fill="var(--pastel-sky-bg)" />
        <rect x="140" y="60" width="70" height="6" rx="3" fill="var(--landing-surface-soft)" />
      </g>

      {/* Main front folder body */}
      <rect
        x="20"
        y="78"
        width="220"
        height="128"
        rx="16"
        fill="var(--landing-surface-inner)"
      />

      <rect x="36" y="94" width="84" height="20" rx="10" fill="var(--pastel-peach-bg)" />
      <text
        x="78"
        y="107"
        textAnchor="middle"
        fill="var(--pastel-peach-foreground)"
        fontSize="9.2"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        ~/subjects/
      </text>

      <rect x="172" y="94" width="52" height="20" rx="10" fill="var(--pastel-sage-bg)" />
      <text
        x="198"
        y="107"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        synced
      </text>

      {/* Clean visual file rows */}
      <rect x="36" y="128" width="188" height="26" rx="8" fill="var(--landing-surface-soft)" />
      <circle cx="49" cy="141" r="4" fill="var(--pastel-sage-foreground)" />
      <text
        x="60"
        y="144.5"
        fill="hsl(var(--foreground))"
        fontSize="9.2"
        fontWeight="600"
        fontFamily="var(--font-mono)"
      >
        papers.pyqs.json
      </text>

      <rect x="36" y="162" width="188" height="26" rx="8" fill="var(--landing-surface-soft)" />
      <circle cx="49" cy="175" r="4" fill="var(--pastel-sage-foreground)" />
      <text
        x="60"
        y="178.5"
        fill="hsl(var(--foreground))"
        fontSize="9.2"
        fontWeight="600"
        fontFamily="var(--font-mono)"
      >
        notes.json
      </text>
    </svg>
  );
}

/**
 * Storage Column 3 illustration: Portable .pyqs.json file shared cleanly to another device.
 */
export function StorageBundleIllustration() {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-hidden="true"
    >
      {/* Exported file card */}
      <rect
        x="16"
        y="18"
        width="164"
        height="82"
        rx="16"
        fill="var(--landing-surface-inner)"
      />
      <rect x="28" y="30" width="82" height="19" rx="9.5" fill="var(--pastel-lavender-bg)" />
      <text
        x="69"
        y="42.5"
        textAnchor="middle"
        fill="var(--pastel-lavender-foreground)"
        fontSize="9.2"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        .pyqs.json
      </text>
      <text
        x="28"
        y="68"
        fill="hsl(var(--foreground))"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        questions + solutions
      </text>
      <text
        x="28"
        y="82"
        fill="hsl(var(--muted-foreground))"
        fontSize="8.8"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        diagrams + formulas
      </text>

      {/* Dashed transfer path */}
      <path
        d="M188 58C222 58 226 96 204 114"
        stroke="var(--pastel-lavender-foreground)"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d="M212 108L203 115L210 119"
        stroke="var(--pastel-lavender-foreground)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Recipient workspace window */}
      <rect
        x="52"
        y="114"
        width="192"
        height="90"
        rx="16"
        fill="var(--landing-surface-inner)"
      />
      <circle cx="78" cy="142" r="13" fill="var(--pastel-sage-bg)" />
      <path
        d="M72.5 142L76 145.5L83.5 138"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="100"
        y="139"
        fill="hsl(var(--foreground))"
        fontSize="9.8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        classmate view
      </text>
      <text
        x="100"
        y="153"
        fill="hsl(var(--muted-foreground))"
        fontSize="8.8"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        42 qs ready
      </text>

      <rect x="64" y="170" width="76" height="19" rx="9.5" fill="var(--pastel-sage-bg)" />
      <text
        x="102"
        y="182.5"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        no ai key
      </text>
    </svg>
  );
}

/**
 * FAQ left-column visual showing minimal Q&A + starter template card.
 */
export function FaqCardsIllustration() {
  return (
    <svg
      viewBox="0 0 280 162"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[260px] h-auto"
      aria-hidden="true"
    >
      <g transform="rotate(-4 142 82)">
        <rect
          x="22"
          y="20"
          width="224"
          height="108"
          rx="18"
          fill="var(--pastel-lavender-bg)"
        />
      </g>

      <rect
        x="12"
        y="28"
        width="244"
        height="118"
        rx="18"
        fill="var(--landing-surface-soft)"
      />

      <rect x="26" y="44" width="96" height="22" rx="11" fill="var(--pastel-sky-bg)" />
      <text
        x="38"
        y="58.5"
        fill="var(--pastel-sky-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        ? need a key
      </text>

      <rect x="134" y="74" width="108" height="22" rx="11" fill="var(--pastel-sage-bg)" />
      <text
        x="146"
        y="88.5"
        fill="var(--pastel-sage-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        sample ready ✓
      </text>

      <rect x="26" y="108" width="186" height="22" rx="8" fill="var(--landing-surface-soft)" />
      <text
        x="36"
        y="122.5"
        fill="hsl(var(--foreground))"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        starter template • 106 qs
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
      viewBox="0 0 390 230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[375px] h-auto mx-auto"
      aria-hidden="true"
    >
      <circle cx="100" cy="118" r="70" fill="var(--pastel-lavender-bg)" opacity="0.55" />
      <circle cx="288" cy="114" r="74" fill="var(--pastel-sky-bg)" opacity="0.55" />

      <g transform="rotate(-7 74 115)">
        <rect
          x="22"
          y="46"
          width="104"
          height="136"
          rx="14"
          fill="var(--pastel-lavender-bg)"
        />
        <rect x="36" y="66" width="52" height="8" rx="4" fill="var(--pastel-lavender-foreground)" opacity="0.3" />
        <rect x="36" y="84" width="76" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.88" />
        <rect x="36" y="96" width="64" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.88" />
        <text
          x="36"
          y="162"
          fill="var(--pastel-lavender-foreground)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-heading)"
        >
          2024
        </text>
      </g>

      <g transform="rotate(-1.5 96 128)">
        <rect
          x="44"
          y="60"
          width="114"
          height="144"
          rx="16"
          fill="var(--landing-surface-soft)"
        />
        <rect x="58" y="76" width="42" height="17" rx="8.5" fill="var(--pastel-sky-bg)" />
        <text
          x="67"
          y="88"
          fill="var(--pastel-sky-foreground)"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="var(--font-heading)"
        >
          2025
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
        fill="var(--landing-surface-soft)"
      />
      <rect x="230" y="48" width="40" height="19" rx="9.5" fill="var(--pastel-sky-bg)" />
      <text
        x="250"
        y="61"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        4x
      </text>
      <circle cx="350" cy="57" r="9.5" fill="var(--pastel-sage-bg)" />
      <path
        d="M346 57L349 60L354 54"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="230"
        y="86"
        fill="hsl(var(--foreground))"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        master theorem
      </text>
      <text
        x="230"
        y="101"
        fill="hsl(var(--muted-foreground))"
        fontSize="9"
        fontWeight="500"
        fontFamily="var(--font-heading)"
      >
        matched across 4 years
      </text>

      {/* Bottom clean math card */}
      <rect
        x="216"
        y="128"
        width="154"
        height="74"
        rx="16"
        fill="var(--pastel-sage-bg)"
      />
      <rect x="230" y="142" width="126" height="30" rx="9" fill="var(--landing-surface-inner)" />
      <text
        x="241"
        y="161"
        fill="var(--pastel-sage-foreground)"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        T(n) = 2T(n/2)+n
      </text>
      <text
        x="232"
        y="188"
        fill="var(--pastel-sage-foreground)"
        fontSize="9.2"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        saved locally
      </text>
    </svg>
  );
}
