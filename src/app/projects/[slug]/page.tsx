import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Layers,
} from "lucide-react";
import { getPublishedContent } from "@/lib/cms";
import { ProjectArchitectureVisual } from "@/components/ProjectArchitectureVisual";
import { GitHubIcon } from "@/components/BrandIcons";

export const dynamic = "force-dynamic";

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getPublishedContent();
  const project = content.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <main className="min-h-screen py-12 px-5 sm:px-8">
      <div className="max-w-[1000px] mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm hover:border-[var(--accent)] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </Link>
          <span className="font-mono-tech text-xs text-[var(--accent)] uppercase">
            {project.category} · CASE STUDY
          </span>
        </div>

        <header className="space-y-4">
          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight">
            {project.name}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            {project.shortDescription}
          </p>
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono-tech text-xs text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </header>

        <div className="card-surface overflow-hidden">
          <ProjectArchitectureVisual project={project} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="card-surface p-6 space-y-2.5">
            <h2 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--blue)]">
              Problem Statement
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {project.problemStatement}
            </p>
          </section>
          <section className="card-surface p-6 space-y-2.5">
            <h2 className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
              My Contribution
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {project.contribution}
            </p>
          </section>
        </div>

        <section className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--blue)]" />
            <h2 className="font-heading text-xl font-semibold">Architecture & Workflow</h2>
          </div>
          <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono-tech text-xs sm:text-sm text-[var(--text-secondary)]">
            {project.architectureSummary}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {project.workflowSteps.map((step, i) => (
              <div
                key={i}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex items-start gap-3"
              >
                <span className="font-mono-tech text-xs text-[var(--accent)] font-semibold">
                  0{i + 1}
                </span>
                <p className="text-sm text-[var(--text-secondary)]">{step}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-heading text-xl font-semibold">Key Features</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {project.keyFeatures.map((f, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>

        {project.screenshots.length > 0 && (
          <section className="card-surface p-6 space-y-4">
            <h2 className="font-heading text-xl font-semibold">Screenshots</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.screenshots.map((shot, idx) => (
                <figure
                  key={idx}
                  className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg)]"
                >
                  <img
                    src={shot.url}
                    alt={shot.alt || shot.caption}
                    className="w-full h-56 object-cover"
                  />
                  {shot.caption && (
                    <figcaption className="p-3 text-xs text-[var(--text-secondary)]">
                      {shot.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium hover:border-[var(--accent)] transition"
            >
              <GitHubIcon className="w-4 h-4" />
              GitHub Repository
            </a>
          )}
          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition"
            >
              <ExternalLink className="w-4 h-4" />
              Live Demo
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
