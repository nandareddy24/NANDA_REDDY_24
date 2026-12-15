import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { getPublishedContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const content = await getPublishedContent();

  return (
    <main className="min-h-screen py-12 px-5 sm:px-8">
      <div className="max-w-[820px] mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm hover:border-[var(--accent)] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolio
          </Link>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)]">
            <FileText className="w-3.5 h-3.5" />
            TERMS & CONDITIONS
          </span>
        </div>

        <article className="card-surface p-6 sm:p-10 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          <header className="space-y-2 border-b border-[var(--border)] pb-5">
            <h1 className="font-heading text-3xl font-bold text-[var(--text-primary)]">
              Terms and Conditions
            </h1>
            <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
              Effective Date: December 15, 2026 | Owner: {content.hero.fullLegalName}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              1. Purpose of This Website
            </h2>
            <p>
              This website serves as the personal engineering portfolio, project showcase, and
              recruiter information hub of {content.hero.fullLegalName}. By accessing or using this
              website, you agree to these terms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              2. Intellectual Property
            </h2>
            <p>
              All original project descriptions, architecture write-ups, photographs, and downloadable
              resume materials belong to {content.hero.fullLegalName}, unless otherwise noted (such
              as linked open-source repositories under their respective licenses or third-party
              certification marks issued by Oracle).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              3. Acceptable Use
            </h2>
            <p>
              You agree not to attempt unauthorized access to private routes, test or bypass
              authentication controls, submit automated spam through the contact form, or disrupt the
              availability of this service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              4. Accuracy of Information
            </h2>
            <p>
              Academic records, project details, and certifications are kept accurate and updated as
              of the published date. Official verification of academic transcripts or certification
              credentials may be requested directly via{" "}
              <a
                href={`mailto:${content.contact.email}`}
                className="text-[var(--accent)] hover:underline"
              >
                {content.contact.email}
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
