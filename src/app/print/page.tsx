import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublishedContent } from "@/lib/cms";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function PrintPortfolioPage() {
  const c = await getPublishedContent();

  return (
    <div className="min-h-screen bg-white text-slate-900 py-8 px-4 sm:px-8">
      <div className="max-w-[850px] mx-auto space-y-6">
        <div className="no-print flex items-center justify-between border-b border-slate-200 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Interactive Portfolio
          </Link>
          <PrintButton />
        </div>

        {/* Printable Sheet */}
        <article className="space-y-6 text-sm leading-relaxed">
          <header className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-950">
                {c.hero.fullLegalName}
              </h1>
              <p className="font-medium text-slate-700 mt-1">{c.hero.roleLine}</p>
              {c.hero.showPlacementHighlight && (
                <p className="text-xs font-semibold text-emerald-800 mt-1">
                  {c.hero.placementHighlight}
                </p>
              )}
            </div>
            <div className="text-xs text-slate-700 sm:text-right space-y-0.5">
              <p>{c.contact.email}</p>
              <p>{c.contact.location}</p>
              {c.contact.githubUrl && <p>{c.contact.githubUrl}</p>}
              {c.contact.linkedinUrl && <p>{c.contact.linkedinUrl}</p>}
              {c.contact.leetcodeUrl && <p>{c.contact.leetcodeUrl}</p>}
            </div>
          </header>

          <section className="space-y-1.5">
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-500">
              Profile Summary
            </h2>
            <p className="text-slate-800">{c.about.paragraphs[0]}</p>
            <p className="text-slate-700">{c.about.careerGoals}</p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-500">
              Experience & Selection
            </h2>
            {c.experiences.map((exp) => (
              <div key={exp.id} className="space-y-1">
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>
                    {exp.role} — {exp.organization}
                  </span>
                  <span className="text-xs font-normal text-slate-600">{exp.period}</span>
                </div>
                <p className="text-xs text-slate-700">{exp.description}</p>
              </div>
            ))}
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-500">
              Featured Projects
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {c.projects.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-lg p-3 space-y-1">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold text-slate-900">{p.name}</h3>
                    <span className="text-xs text-slate-500">{p.techStack.join(", ")}</span>
                  </div>
                  <p className="text-xs text-slate-700">{p.shortDescription}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-500">
              Education
            </h2>
            {c.education.map((edu) => (
              <div key={edu.id} className="flex justify-between gap-4 text-xs">
                <div>
                  <span className="font-semibold text-slate-900">{edu.degree}</span> ·{" "}
                  <span className="text-slate-700">{edu.institution}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-semibold">{edu.scoreValue}</span> ({edu.period})
                </div>
              </div>
            ))}
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <section className="space-y-1.5">
              <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-500">
                Technical Skills
              </h2>
              {c.skills.map((s) => (
                <p key={s.id} className="text-xs text-slate-700">
                  <strong className="text-slate-900">{s.name}:</strong> {s.items.join(", ")}
                </p>
              ))}
            </section>

            <section className="space-y-1.5">
              <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-500">
                Certifications & Awards
              </h2>
              <ul className="list-disc pl-4 text-xs text-slate-700 space-y-0.5">
                {c.certifications.map((cert) => (
                  <li key={cert.id}>{cert.name}</li>
                ))}
                {c.achievements.slice(0, 2).map((ach) => (
                  <li key={ach.id}>{ach.title}</li>
                ))}
              </ul>
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}
