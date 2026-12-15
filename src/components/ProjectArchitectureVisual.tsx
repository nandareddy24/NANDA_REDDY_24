"use client";

import { ShieldCheck, BrainCircuit, ScanFace, Link2 } from "lucide-react";
import { ProjectItem } from "@/types/portfolio";

export function ProjectArchitectureVisual({ project }: { project: ProjectItem }) {
  if (project.thumbnailUrl) {
    return (
      <img
        src={project.thumbnailUrl}
        alt={`${project.name} preview`}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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
    <div className="relative w-full h-full min-h-[210px] bg-[var(--bg)] p-5 flex flex-col justify-between overflow-hidden border-b border-[var(--border)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(182, 243, 107, 0.16), transparent 45%), radial-gradient(circle at 15% 85%, rgba(119, 167, 255, 0.14), transparent 45%)",
        }}
      />
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--accent)]">
          <Icon className="w-3.5 h-3.5" />
          SYSTEM ARCHITECTURE
        </span>
        <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
          {project.category}
        </span>
      </div>

      <div className="relative z-10 my-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/90 p-3 flex flex-col gap-1.5"
          >
            <span className="font-mono-tech text-[10px] text-[var(--blue)]">
              0{idx + 1} · STAGE
            </span>
            <p className="text-xs text-[var(--text-primary)] leading-snug line-clamp-2">
              {step}
            </p>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech text-[var(--text-secondary)]">
        <span className="truncate">{project.techStack.slice(0, 4).join(" · ")}</span>
        <span className="text-[var(--accent)] shrink-0 ml-2">Case Study →</span>
      </div>
    </div>
  );
}
