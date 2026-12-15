import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { getPublishedContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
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
            <Shield className="w-3.5 h-3.5" />
            PRIVACY POLICY
          </span>
        </div>

        <article className="card-surface p-6 sm:p-10 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          <header className="space-y-2 border-b border-[var(--border)] pb-5">
            <h1 className="font-heading text-3xl font-bold text-[var(--text-primary)]">
              Privacy Policy
            </h1>
            <p className="font-mono-tech text-xs text-[var(--text-secondary)]">
              Effective Date: December 15, 2026 | Owner: {content.hero.fullLegalName}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              1. Information Collected
            </h2>
            <p>
              This portfolio website collects personal information only when you voluntarily submit
              it through the contact form (name, email address, subject, and message). No third-party
              advertising trackers, behavioral profiles, or cross-site tracking cookies are used on
              public pages.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              2. Aggregate Usage Counters
            </h2>
            <p>
              When enabled, the site records anonymous aggregate counters (total page views, resume
              downloads, and project detail opens) without storing visitor IP addresses, browser
              fingerprints, or personal identities.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              3. How Contact Information Is Used
            </h2>
            <p>
              Messages submitted via the contact form are used solely to respond to recruitment,
              internship, project collaboration, or technical inquiries. Your contact details are
              never sold, rented, or shared with third-party marketers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              4. External Links & Third-Party Services
            </h2>
            <p>
              Links to GitHub, LinkedIn, LeetCode, and WhatsApp take you to external platforms governed
              by their respective privacy policies. Public GitHub and LeetCode profile summaries are
              fetched server-side using public APIs.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              5. Data Deletion Requests
            </h2>
            <p>
              To request deletion of any contact inquiry you previously sent, please email{" "}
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
