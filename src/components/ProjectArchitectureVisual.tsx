"use client";

import { ShieldCheck, BrainCircuit, ScanFace, Link2 } from "lucide-react";
import { ProjectItem } from "@/types/portfolio";

export function ProjectArchitectureVisual({ project }: { project: ProjectItem }) {
  if (project.thumbnailUrl) {
    return (
      <img
        src={project.thumbnailUrl}
        alt={`${project.name} screenshot`}
        className="w-full h-full object-cover"
      />
    );
  }

  const slug = project.slug.toLowerCase();
  const Icon = slug.includes("face")
    ? ScanFace
    : slug.includes("url")
      ? Link2
      : slug.includes("ai-scam")
        ? BrainCircuit
        : ShieldCheck;

  const steps = project.workflowSteps.slice(0, 3);

  return (
    <div className="w-full h-full min-h-[220px] bg-[var(--surface-raised)] p-5 flex flex-col justify-between border-b border-[var(--border)]">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
        <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[var(--text-secondary)]">
          <Icon className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
          Architecture flow
        </span>
        <span className="text-xs font-mono-tech text-[var(--text-muted)]">
          {project.category}
        </span>
      </div>

      <div className="my-4 space-y-2">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="flex items-baseline gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
          >
            <span className="font-mono-tech text-[11px] text-[var(--accent)] shrink-0">
              0{idx + 1}
            </span>
            <p className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-1">
              {step}
            </p>
          </div>
        ))}
      </div>

      <p className="text-[11px] font-mono-tech text-[var(--text-muted)] truncate pt-2 border-t border-[var(--border)]">
        {project.architectureSummary}
      </p>
    </div>
  );
}
