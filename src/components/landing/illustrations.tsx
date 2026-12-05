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
 * Compact inline illustration of a folded PDF document badge for body copy.
 */
export function InlinePdfIllustration() {
  return (
    <svg
      viewBox="0 0 30 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[1.35em] w-[1.6em] align-[-0.26em] mx-0.5"
      aria-hidden="true"
    >
      <g transform="rotate(-6 15 12)">
        <rect
          x="7"
          y="2"
          width="17"
          height="20"
          rx="4"
          fill="var(--pastel-sky-bg)"
        />
        <rect
          x="5"
          y="3.5"
          width="17.5"
          height="19"
          rx="4"
          fill="var(--landing-surface-inner)"
        />
        <rect
          x="5"
          y="3.5"
          width="17.5"
          height="19"
          rx="4"
          fill="var(--pastel-sky-bg)"
          opacity="0.7"
        />
        <rect
          x="8.2"
          y="7.8"
          width="8"
          height="3.2"
          rx="1.6"
          fill="var(--pastel-sky-foreground)"
          opacity="0.9"
        />
        <rect
          x="8.2"
          y="13.2"
          width="11"
          height="2"
          rx="1"
          fill="var(--pastel-sky-foreground)"
          opacity="0.4"
        />
        <rect
          x="8.2"
          y="16.8"
          width="7.8"
          height="2"
          rx="1"
          fill="var(--pastel-sky-foreground)"
          opacity="0.4"
        />
      </g>
    </svg>
  );
}

/**
 * Compact inline illustration of a cropped screenshot frame for body copy.
 */
export function InlineScreenshotIllustration() {
  return (
    <svg
      viewBox="0 0 30 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[1.35em] w-[1.6em] align-[-0.26em] mx-0.5"
      aria-hidden="true"
    >
      <g transform="rotate(4 15 12)">
        <rect
          x="2.5"
          y="2.5"
          width="25"
          height="19"
          rx="5"
          fill="var(--pastel-sky-bg)"
        />
        <rect
          x="6.2"
          y="6"
          width="17.6"
          height="12"
          rx="2.6"
          fill="var(--landing-surface-inner)"
          opacity="0.75"
        />
        <path
          d="M8.5 10V8H10.5M19.5 8H21.5V10M8.5 14V16H10.5M19.5 16H21.5V14"
          stroke="var(--pastel-sky-foreground)"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="12"
          y="10.6"
          width="6"
          height="2.8"
          rx="1.4"
          fill="var(--pastel-sky-foreground)"
          opacity="0.6"
        />
      </g>
    </svg>
  );
}

/**
 * Compact inline illustration of a cropped image/diagram card for body copy.
 */
export function InlineDiagramIllustration() {
  return (
    <svg
      viewBox="0 0 30 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[1.35em] w-[1.6em] align-[-0.26em] mx-0.5"
      aria-hidden="true"
    >
      <g transform="rotate(-4 15 12)">
        <rect
          x="2.5"
          y="2.5"
          width="25"
          height="19"
          rx="5"
          fill="var(--pastel-sky-bg)"
        />
        <rect
          x="5.5"
          y="5.5"
          width="19"
          height="13"
          rx="3"
          fill="var(--landing-surface-inner)"
          opacity="0.55"
        />
        <circle
          cx="10.2"
          cy="9.2"
          r="1.9"
          fill="var(--pastel-sky-foreground)"
          opacity="0.85"
        />
        <path
          d="M7 17L11.6 12.2L15.2 15.2L18.8 11.2L23 17H7Z"
          fill="var(--pastel-sky-foreground)"
          opacity="0.72"
        />
      </g>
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
      viewBox="0 0 220 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="218"
        height="72"
        rx="12"
        fill="var(--landing-surface-soft)"
      />
      {/* Cropped marquee around weighted shortest-path graph */}
      <rect
        x="24"
        y="9"
        width="172"
        height="56"
        rx="8"
        fill="var(--landing-surface-inner)"
        stroke="var(--accent-blue-solid)"
        strokeWidth="1.4"
        strokeDasharray="3.5 3"
      />
      <rect x="21" y="6" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="193" y="6" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="21" y="62" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />
      <rect x="193" y="62" width="6" height="6" rx="1.5" fill="var(--landing-surface-inner)" stroke="var(--accent-blue-solid)" strokeWidth="1.4" />

      {/* Alternate path S -> B -> T (muted) */}
      <path d="M52 38L108 53L168 38" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Shortest path S -> A -> T (highlighted) */}
      <path d="M52 36L108 21L168 36" stroke="var(--accent-blue-solid)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />

      {/* Edge weights */}
      <text x="76" y="23" textAnchor="middle" fill="var(--accent-blue-fg)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">2</text>
      <text x="142" y="23" textAnchor="middle" fill="var(--accent-blue-fg)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-mono)">3</text>
      <text x="76" y="57" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8.5" fontWeight="600" fontFamily="var(--font-mono)">6</text>
      <text x="142" y="57" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8.5" fontWeight="600" fontFamily="var(--font-mono)">1</text>

      {/* Nodes */}
      <circle cx="52" cy="37" r="9" fill="var(--pastel-sky-bg)" stroke="var(--accent-blue-solid)" strokeWidth="1.5" />
      <text x="52" y="40" textAnchor="middle" fill="var(--accent-blue-fg)" fontSize="9" fontWeight="700" fontFamily="var(--font-heading)">S</text>

      <circle cx="108" cy="21" r="8.5" fill="var(--pastel-sky-bg)" stroke="var(--accent-blue-solid)" strokeWidth="1.5" />
      <text x="108" y="24" textAnchor="middle" fill="var(--accent-blue-fg)" fontSize="8.5" fontWeight="700" fontFamily="var(--font-heading)">A</text>

      <circle cx="108" cy="53" r="8" fill="var(--landing-surface-soft)" stroke="hsl(var(--muted-foreground))" strokeOpacity="0.45" strokeWidth="1.3" />
      <text x="108" y="56" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8.5" fontWeight="600" fontFamily="var(--font-heading)">B</text>

      <circle cx="168" cy="37" r="9" fill="var(--pastel-sage-bg)" stroke="var(--pastel-sage-foreground)" strokeWidth="1.5" />
      <text x="168" y="40" textAnchor="middle" fill="var(--pastel-sage-foreground)" fontSize="9" fontWeight="700" fontFamily="var(--font-heading)">T</text>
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
      {/* Folder shell over pastel sky */}
      <path
        d="M20 34C20 26.268 26.268 20 34 20H94C98.8 20 103.3 22.4 105.9 26.4L112 34H226C233.732 34 240 40.268 240 48V192C240 199.732 233.732 206 226 206H34C26.268 206 20 199.732 20 192V34Z"
        fill="var(--landing-surface-inner)"
        fillOpacity="0.6"
      />

      {/* Two sky-matched peeking JSON sheets */}
      <g transform="rotate(-3.5 84 62)">
        <rect
          x="34"
          y="36"
          width="96"
          height="68"
          rx="11"
          fill="var(--landing-surface-inner)"
          fillOpacity="0.92"
          stroke="var(--pastel-sky-bg)"
          strokeWidth="1.2"
        />
        <rect x="46" y="50" width="52" height="7" rx="3.5" fill="var(--pastel-sky-bg)" />
        <rect
          x="46"
          y="64"
          width="70"
          height="6"
          rx="3"
          fill="var(--pastel-sky-foreground)"
          opacity="0.16"
        />
      </g>

      <g transform="rotate(3 174 62)">
        <rect
          x="128"
          y="32"
          width="96"
          height="72"
          rx="11"
          fill="var(--landing-surface-inner)"
          stroke="var(--pastel-sky-bg)"
          strokeWidth="1.2"
        />
        <rect x="140" y="46" width="56" height="7" rx="3.5" fill="var(--pastel-sage-bg)" />
        <rect
          x="140"
          y="60"
          width="70"
          height="6"
          rx="3"
          fill="var(--pastel-sky-foreground)"
          opacity="0.14"
        />
      </g>

      {/* Main front folder body */}
      <rect
        x="20"
        y="78"
        width="220"
        height="128"
        rx="16"
        fill="var(--landing-surface-inner)"
        stroke="var(--pastel-sky-bg)"
        strokeWidth="1.4"
      />

      <rect x="36" y="94" width="84" height="20" rx="10" fill="var(--pastel-sky-bg)" />
      <text
        x="78"
        y="107"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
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

      {/* Clean sky-tinted file rows with soft sage checkmarks */}
      <rect
        x="36"
        y="128"
        width="188"
        height="26"
        rx="8"
        fill="var(--landing-surface-soft)"
      />
      <rect x="44" y="134" width="14" height="14" rx="4.5" fill="var(--pastel-sage-bg)" />
      <path
        d="M47.5 141L50 143.5L54.5 138.5"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="65"
        y="144.5"
        fill="hsl(var(--foreground))"
        fontSize="9.2"
        fontWeight="600"
        fontFamily="var(--font-mono)"
      >
        papers.pyqs.json
      </text>

      <rect
        x="36"
        y="162"
        width="188"
        height="26"
        rx="8"
        fill="var(--landing-surface-soft)"
      />
      <rect x="44" y="168" width="14" height="14" rx="4.5" fill="var(--pastel-sage-bg)" />
      <path
        d="M47.5 175L50 177.5L54.5 172.5"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="65"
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
      <rect x="28" y="30" width="82" height="19" rx="9.5" fill="var(--pastel-sky-bg)" />
      <text
        x="69"
        y="42.5"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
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
        stroke="var(--pastel-sky-foreground)"
        strokeWidth="2"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d="M212 108L203 115L210 119"
        stroke="var(--pastel-sky-foreground)"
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
 * FAQ left-column visual showing layered pastel Q&A + starter template card.
 */
export function FaqCardsIllustration() {
  const uid = React.useId().replace(/:/g, "");
  const cardShadowId = `faq-card-shadow-${uid}`;

  return (
    <svg
      viewBox="0 0 288 184"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[288px] h-auto overflow-visible block"
      aria-hidden="true"
    >
      <defs>
        <filter id={cardShadowId} x="-14%" y="-14%" width="128%" height="136%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="currentColor" floodOpacity="0.08" />
        </filter>
      </defs>

      {/* Back left tilted lavender card */}
      <g transform="rotate(-5 130 88)">
        <rect
          x="10"
          y="10"
          width="232"
          height="136"
          rx="20"
          fill="var(--pastel-lavender-bg)"
        />
      </g>

      {/* Back right tilted peach card */}
      <g transform="rotate(4 148 92)">
        <rect
          x="22"
          y="16"
          width="236"
          height="136"
          rx="20"
          fill="var(--pastel-peach-bg)"
        />
      </g>

      {/* Main foreground crisp card flush with left margin */}
      <g filter={`url(#${cardShadowId})`} className="text-foreground">
        <rect
          x="0"
          y="20"
          width="264"
          height="144"
          rx="20"
          fill="var(--landing-surface-inner)"
        />
      </g>

      {/* Question bubble */}
      <rect x="16" y="38" width="142" height="28" rx="14" fill="var(--pastel-sky-bg)" />
      <circle cx="30" cy="52" r="7" fill="var(--pastel-sky-foreground)" opacity="0.16" />
      <text
        x="30"
        y="55.5"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="var(--font-heading)"
      >
        ?
      </text>
      <text
        x="43"
        y="55.5"
        fill="var(--pastel-sky-foreground)"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        need a key first?
      </text>

      {/* Answer bubble */}
      <rect x="94" y="76" width="154" height="28" rx="14" fill="var(--pastel-sage-bg)" />
      <circle cx="109" cy="90" r="7" fill="var(--pastel-sage-foreground)" opacity="0.18" />
      <path
        d="M106 90L108.2 92.2L112.5 87.8"
        stroke="var(--pastel-sage-foreground)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="122"
        y="93.5"
        fill="var(--pastel-sage-foreground)"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        try sample right away
      </text>

      {/* Footer status strip inside card */}
      <rect x="16" y="116" width="232" height="32" rx="11" fill="var(--landing-surface-soft)" />
      <circle cx="31" cy="132" r="4" fill="var(--accent-blue-solid)" />
      <text
        x="42"
        y="135.5"
        fill="hsl(var(--foreground))"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        starter template · 106 qs
      </text>
      <rect x="196" y="123" width="44" height="18" rx="9" fill="var(--accent-blue-bg)" />
      <text
        x="218"
        y="135"
        textAnchor="middle"
        fill="var(--accent-blue-fg)"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        ready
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
      {/* Back paper (2024) */}
      <g transform="rotate(-7 74 115)">
        <rect
          x="22"
          y="46"
          width="104"
          height="136"
          rx="14"
          fill="var(--badge-year-2024-bg)"
        />
        <rect
          x="36"
          y="64"
          width="38"
          height="15"
          rx="7.5"
          fill="var(--landing-surface-inner)"
          opacity="0.95"
        />
        <text
          x="55"
          y="74.5"
          textAnchor="middle"
          fill="var(--badge-year-2024-fg)"
          fontSize="8.8"
          fontWeight="700"
          fontFamily="var(--font-heading)"
        >
          2024
        </text>
        <rect x="36" y="88" width="76" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.9" />
        <rect x="36" y="100" width="60" height="6" rx="3" fill="var(--landing-surface-inner)" opacity="0.9" />
      </g>

      {/* Front paper (2025) */}
      <g transform="rotate(-1.5 96 128)">
        <rect
          x="44"
          y="60"
          width="114"
          height="144"
          rx="16"
          fill="var(--landing-surface-soft)"
        />
        <rect x="58" y="76" width="42" height="17" rx="8.5" fill="var(--badge-year-2025-bg)" />
        <text
          x="79"
          y="88"
          textAnchor="middle"
          fill="var(--badge-year-2025-fg)"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="var(--font-heading)"
        >
          2025
        </text>
        <rect x="58" y="104" width="84" height="7" rx="3.5" fill="var(--landing-surface-inner)" />
        <rect x="58" y="118" width="64" height="7" rx="3.5" fill="var(--landing-surface-inner)" />
        <rect x="58" y="135" width="86" height="44" rx="10" fill="var(--landing-surface-inner)" />
        <path
          d="M70 166C84 166 90 148 104 148C116 148 122 159 134 157"
          stroke="var(--accent-blue-solid)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>

      {/* Clean dashed connectors */}
      <path
        d="M162 110C186 110 190 76 214 76"
        stroke="var(--accent-blue-solid)"
        strokeOpacity="0.38"
        strokeWidth="1.8"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d="M162 138C186 138 190 164 214 164"
        stroke="var(--accent-blue-solid)"
        strokeOpacity="0.38"
        strokeWidth="1.8"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle cx="162" cy="110" r="2.8" fill="var(--accent-blue-solid)" opacity="0.7" />
      <circle cx="162" cy="138" r="2.8" fill="var(--accent-blue-solid)" opacity="0.7" />

      {/* Top sorted repeat card */}
      <rect
        x="216"
        y="34"
        width="154"
        height="84"
        rx="16"
        fill="var(--landing-surface-soft)"
      />
      <rect x="230" y="48" width="38" height="18" rx="9" fill="var(--badge-repeat-4x-bg)" />
      <text
        x="249"
        y="60.5"
        textAnchor="middle"
        fill="var(--badge-repeat-4x-fg)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        4x
      </text>
      <circle cx="350" cy="57" r="9" fill="var(--badge-year-2025-bg)" />
      <path
        d="M346.5 57L349 59.5L353.5 54.5"
        stroke="var(--badge-year-2025-fg)"
        strokeWidth="1.8"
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
        fill="var(--landing-surface-soft)"
      />
      <rect x="230" y="142" width="126" height="30" rx="9" fill="var(--landing-surface-inner)" />
      <text
        x="293"
        y="160.5"
        textAnchor="middle"
        fill="hsl(var(--foreground))"
        fontSize="10.2"
        fontWeight="600"
        fontFamily="var(--font-mono)"
      >
        T(n) = 2T(n/2) + n
      </text>
      <circle cx="234" cy="186" r="2.5" fill="var(--badge-year-2025-fg)" />
      <text
        x="242"
        y="189"
        fill="hsl(var(--muted-foreground))"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        saved locally
      </text>
    </svg>
  );
}

/**
 * Compact 16:9-ish mini illustration for Overview Card 1: Repeat Finder.
 */
export function OverviewRepeatIllustration() {
  return (
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect x="20" y="6" width="180" height="22" rx="8" fill="var(--landing-surface-inner)" opacity="0.72" />
      <rect x="12" y="18" width="196" height="26" rx="9" fill="var(--landing-surface-inner)" opacity="0.9" />
      <rect x="4" y="32" width="212" height="58" rx="12" fill="var(--landing-surface-inner)" />
      <rect x="16" y="43" width="32" height="16" rx="8" fill="var(--pastel-sky-bg)" />
      <text
        x="32"
        y="54"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        4x
      </text>
      <rect x="54" y="43" width="34" height="16" rx="8" fill="var(--badge-year-2025-bg)" />
      <text
        x="71"
        y="54"
        textAnchor="middle"
        fill="var(--badge-year-2025-fg)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        2025
      </text>
      <rect x="93" y="43" width="34" height="16" rx="8" fill="var(--badge-year-2024-bg)" />
      <text
        x="110"
        y="54"
        textAnchor="middle"
        fill="var(--badge-year-2024-fg)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        2024
      </text>
      <rect x="132" y="43" width="34" height="16" rx="8" fill="var(--badge-year-2023-bg)" />
      <text
        x="149"
        y="54"
        textAnchor="middle"
        fill="var(--badge-year-2023-fg)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        2023
      </text>
      <text
        x="16"
        y="73"
        fill="hsl(var(--foreground))"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        master theorem
      </text>
      <rect x="16" y="79" width="84" height="4.5" rx="2.25" fill="var(--landing-surface-soft)" />
    </svg>
  );
}

/**
 * Compact mini illustration for Overview Card 2: Diagram Crop.
 */
export function OverviewCropIllustration() {
  return (
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect x="10" y="6" width="200" height="84" rx="12" fill="var(--landing-surface-inner)" />
      <text
        x="22"
        y="22"
        fill="hsl(var(--foreground))"
        fontSize="9"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        fig 2.1 graph
      </text>
      <rect x="22" y="27" width="46" height="4" rx="2" fill="var(--landing-surface-soft)" />
      <rect
        x="24"
        y="37"
        width="172"
        height="43"
        rx="8"
        fill="var(--pastel-peach-bg)"
        stroke="var(--pastel-peach-foreground)"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <path
        d="M42 70C62 70 72 47 96 47C120 47 130 66 154 64C166 63 174 54 182 50"
        stroke="var(--pastel-peach-foreground)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="37" r="3" fill="var(--pastel-peach-foreground)" />
      <circle cx="196" cy="37" r="3" fill="var(--pastel-peach-foreground)" />
      <circle cx="24" cy="80" r="3" fill="var(--pastel-peach-foreground)" />
      <circle cx="196" cy="80" r="3" fill="var(--pastel-peach-foreground)" />
      <rect x="148" y="14" width="48" height="16" rx="8" fill="var(--pastel-peach-bg)" />
      <text
        x="172"
        y="25"
        textAnchor="middle"
        fill="var(--pastel-peach-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        cropped
      </text>
    </svg>
  );
}

/**
 * Compact mini illustration for Overview Card 3: Clean Math.
 */
export function OverviewMathIllustration() {
  return (
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect x="8" y="6" width="204" height="84" rx="12" fill="var(--landing-surface-inner)" />
      <rect x="20" y="16" width="180" height="32" rx="8" fill="var(--pastel-lavender-bg)" />
      <text
        x="110"
        y="36"
        textAnchor="middle"
        fill="var(--pastel-lavender-foreground)"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        T(n) = 2T(n/2) + cn
      </text>
      <circle cx="25" cy="60" r="2.8" fill="var(--pastel-lavender-foreground)" opacity="0.75" />
      <text
        x="34"
        y="63"
        fill="hsl(var(--foreground))"
        fontSize="8.8"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        case 2: a = 2, b = 2
      </text>
      <circle cx="25" cy="74" r="2.8" fill="var(--pastel-lavender-foreground)" opacity="0.4" />
      <rect x="34" y="71.5" width="58" height="5" rx="2.5" fill="var(--landing-surface-soft)" />
      <rect x="148" y="57" width="52" height="18" rx="9" fill="var(--pastel-sage-bg)" />
      <text
        x="174"
        y="69"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        verified
      </text>
    </svg>
  );
}

/**
 * Compact mini illustration for Overview Card 4: Custom Rules.
 */
export function OverviewRulesIllustration() {
  return (
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect x="8" y="6" width="204" height="84" rx="12" fill="var(--landing-surface-inner)" />
      {/* Marks pills row */}
      <rect x="20" y="17" width="38" height="20" rx="10" fill="var(--landing-surface-soft)" />
      <text
        x="39"
        y="30"
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        2m
      </text>
      <rect x="64" y="17" width="38" height="20" rx="10" fill="var(--landing-surface-soft)" />
      <text
        x="83"
        y="30"
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        3m
      </text>
      <rect x="108" y="17" width="46" height="20" rx="10" fill="var(--pastel-sage-bg)" />
      <text
        x="131"
        y="30"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="9"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        7m
      </text>
      {/* Active toggle */}
      <rect x="166" y="18" width="34" height="18" rx="9" fill="var(--pastel-sage-foreground)" />
      <circle cx="191" cy="27" r="6.5" fill="var(--landing-surface-inner)" />
      {/* Bottom rule row */}
      <rect x="20" y="48" width="180" height="30" rx="8" fill="var(--landing-surface-soft)" />
      <text
        x="30"
        y="66"
        fill="hsl(var(--foreground))"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        answer depth
      </text>
      <rect x="140" y="55" width="50" height="16" rx="8" fill="var(--pastel-sage-bg)" />
      <text
        x="165"
        y="66"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        stepwise
      </text>
    </svg>
  );
}

/**
 * Compact mini illustration for Overview Card 5: Local PC Sync.
 */
export function OverviewSyncIllustration() {
  return (
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      {/* Left browser node */}
      <rect x="8" y="14" width="76" height="68" rx="12" fill="var(--landing-surface-inner)" />
      <text
        x="18"
        y="31"
        fill="hsl(var(--foreground))"
        fontSize="8.8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        3 subjects
      </text>
      <rect x="18" y="38" width="52" height="5" rx="2.5" fill="var(--landing-surface-soft)" />
      <rect x="18" y="48" width="38" height="5" rx="2.5" fill="var(--landing-surface-soft)" />
      <rect x="18" y="61" width="46" height="12" rx="6" fill="var(--pastel-sage-bg)" />
      <text
        x="41"
        y="70"
        textAnchor="middle"
        fill="var(--pastel-sage-foreground)"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        local db
      </text>

      {/* Sync bridge */}
      <path
        d="M88 48H126"
        stroke="var(--pastel-peach-foreground)"
        strokeWidth="1.8"
        strokeDasharray="3.5 3.5"
        strokeLinecap="round"
      />
      <circle cx="107" cy="48" r="4" fill="var(--pastel-peach-bg)" stroke="var(--pastel-peach-foreground)" strokeWidth="1.5" />

      {/* Right PC folder */}
      <path
        d="M130 22C130 18.6863 132.686 16 136 16H156L164 24H206C209.314 24 212 26.6863 212 30V76C212 79.3137 209.314 82 206 82H136C132.686 82 130 79.3137 130 76V22Z"
        fill="var(--pastel-peach-bg)"
      />
      <rect x="140" y="36" width="62" height="36" rx="8" fill="var(--landing-surface-inner)" />
      <text
        x="171"
        y="52"
        textAnchor="middle"
        fill="var(--pastel-peach-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        .pyqs.json
      </text>
      <text
        x="171"
        y="64"
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontSize="7.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        auto-saved
      </text>
    </svg>
  );
}

/**
 * Compact mini illustration for Overview Card 6: Exam Timetable.
 */
export function OverviewTimetableIllustration() {
  return (
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <rect x="8" y="6" width="204" height="84" rx="12" fill="var(--landing-surface-inner)" />
      {/* Top countdown pill + cmd+k */}
      <rect x="20" y="16" width="64" height="18" rx="9" fill="var(--pastel-sky-bg)" />
      <text
        x="52"
        y="28"
        textAnchor="middle"
        fill="var(--pastel-sky-foreground)"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        4d left
      </text>
      <rect x="160" y="16" width="40" height="18" rx="6" fill="var(--landing-surface-soft)" />
      <text
        x="180"
        y="28"
        textAnchor="middle"
        fill="hsl(var(--foreground))"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        ⌘k
      </text>
      {/* Exam rows */}
      <rect x="20" y="42" width="180" height="18" rx="6" fill="var(--landing-surface-soft)" />
      <circle cx="31" cy="51" r="3" fill="var(--accent-blue-solid)" />
      <text
        x="40"
        y="54"
        fill="hsl(var(--foreground))"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        algorithms
      </text>
      <text
        x="190"
        y="54"
        textAnchor="end"
        fill="var(--accent-blue-fg)"
        fontSize="8"
        fontWeight="700"
        fontFamily="var(--font-heading)"
      >
        dec 08
      </text>
      <rect x="20" y="65" width="180" height="16" rx="6" fill="var(--landing-surface-soft)" opacity="0.7" />
      <circle cx="31" cy="73" r="3" fill="var(--pastel-lavender-foreground)" opacity="0.7" />
      <rect x="40" y="70.5" width="60" height="5" rx="2.5" fill="var(--landing-surface-inner)" />
      <text
        x="190"
        y="76"
        textAnchor="end"
        fill="hsl(var(--muted-foreground))"
        fontSize="7.8"
        fontWeight="600"
        fontFamily="var(--font-heading)"
      >
        dec 11
      </text>
    </svg>
  );
}
