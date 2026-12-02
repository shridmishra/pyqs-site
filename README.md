# pyqs.site

Open-source, local-first **Previous Year Question (PYQ) Intelligence & AI Subject Builder** at **pyqs.site**. Deployable as a 100% static/client-side Next.js app on Vercel with **zero database**, **zero login**, and **Bring Your Own Gemini API Key (BYOK)**.

## Features

- **Bring Your Own Gemini Key (Direct Browser-to-Gemini)**: Paste your API key from Google AI Studio. Calls run directly from your browser using `@google/genai`—your key never touches any backend server and avoids serverless timeouts or upload caps.
- **Pre-PYQ Customization Template**: Before generating a subject, configure:
  - Toggle **PYQ Question Screenshots & Diagram Cropping** (auto-crops diagrams from uploaded paper images + lets you attach/paste screenshots onto any question card)
  - Toggle **Formulas & Playbooks Tab** (enable for STEM/Math/CS, disable for pure theory subjects)
  - Optional **Syllabus / Unit Names** paste (or auto-organize into 4–5 units)
  - **Marking Scheme**, **Solution Depth & Style** (`Detailed`, `Concise`, `Code + Complexity`, `Custom Prompt`), and **Extract-Only vs Full AI Solutions** mode
- **Multimodal PYQ Input**: Paste raw text, upload PDFs, or upload/paste screenshots of exam papers.
- **Repeat Frequency Clustering & Incremental Growth**: Automatically detects `2x`, `3x`, `4x+` recurring concepts across distinct exam years. Use **+ Add Paper** anytime to merge a new year's paper into an existing subject.
- **3-Layer Stubborn Local PC Storage (\$0)**:
  1. **IndexedDB + Persistent Storage Lock** (`navigator.storage.persist()`)
  2. **PC Folder Auto-Sync** (File System Access API—connect a folder on your hard drive so every subject and note auto-saves as real files)
  3. **1-Click `.json` / `.pyqs.json` Export & Import** for portable backup and sharing with classmates
- **Editable Exam Timetable**: Local countdown, calendar, table, and timeline views.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

No environment variables or database setup required—push to GitHub and deploy directly on Vercel.
