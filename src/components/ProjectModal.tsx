"use client";

import { useState } from "react";
import Link from "next/link";
import {
  X,
  ExternalLink,
  Layers,
  CheckCircle2,
  ArrowRight,
  Maximize2,
} from "lucide-react";
import { ProjectItem } from "@/types/portfolio";
import { ProjectArchitectureVisual } from "@/components/ProjectArchitectureVisual";
import { GitHubIcon } from "@/components/BrandIcons";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} details`}
      onClick={onClose}
    >
      <div
        className="surface-panel w-full max-w-4xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="space-y-1.5">
            <span className="font-mono-tech text-xs text-[var(--accent)]">
              {project.category} · Case study
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight">
              {project.name}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {project.shortDescription}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="p-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="rounded-lg overflow-hidden border border-[var(--border)]">
          <ProjectArchitectureVisual project={project} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-5 space-y-2">
            <h3 className="font-mono-tech text-xs text-[var(--text-muted)]">
              Problem statement
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {project.problemStatement}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-5 space-y-2">
            <h3 className="font-mono-tech text-xs text-[var(--accent)]">
              Direct contribution
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {project.contribution}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--text-muted)]" strokeWidth={1.5} />
            <h3 className="font-mono-tech text-xs text-[var(--text-primary)]">
              Architecture and workflow
            </h3>
          </div>
          <p className="text-xs sm:text-sm font-mono-tech text-[var(--text-secondary)] bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3">
            {project.architectureSummary}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {project.workflowSteps.map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
              >
                <span className="font-mono-tech text-xs text-[var(--accent)] mt-0.5">
                  0{i + 1}
                </span>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-mono-tech text-xs text-[var(--text-muted)]">Key features</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {project.keyFeatures.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
              >
                <CheckCircle2
                  className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                  strokeWidth={1.5}
                />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {project.screenshots.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-mono-tech text-xs text-[var(--text-muted)]">
              Project screenshots
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.screenshots.map((shot, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImage(shot)}
                  className="group relative rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--bg)] text-left"
                >
                  <img
                    src={shot.url}
                    alt={shot.alt || shot.caption || project.name}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-2.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span className="truncate">{shot.caption || `Screenshot ${idx + 1}`}</span>
                    <Maximize2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.5} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono-tech text-xs text-[var(--text-secondary)]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium"
              >
                <GitHubIcon className="w-4 h-4" />
                GitHub repository
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium"
              >
                <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                Live demo
              </a>
            )}
          </div>
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Open full case study page
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {lightboxImage && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxImage(null);
          }}
        >
          <div className="max-w-5xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <p className="text-sm">{lightboxImage.caption}</p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="w-full max-h-[82vh] object-contain rounded-lg border border-white/15"
            />
          </div>
        </div>
      )}
    </div>
  );
}
