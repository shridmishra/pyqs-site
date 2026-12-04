import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/workspace/workspace-app";

export const metadata: Metadata = {
  title: "Workspace",
  description:
    "Interactive PYQ Checklist, Repeat Frequency Radar, Master Formulas, Timetable, and Local Storage Workspace on pyqs.site.",
};

export default function WorkspacePage() {
  return <WorkspaceApp />;
}
