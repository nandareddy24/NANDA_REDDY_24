import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-20 editorial-grid-bg">
      <div className="card-surface max-w-lg w-full p-8 md:p-10 text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--border)]">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="font-mono-tech text-xs tracking-widest uppercase text-[var(--blue)]">
            ERROR 404 — ROUTE NOT FOUND
          </p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight">
            This page doesn&apos;t exist.
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            The link you followed may have been moved or renamed. Return to Nandakumar Reddy&apos;s
            portfolio to browse projects, certifications, and resume.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolio
          </Link>
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium border border-[var(--border)] hover:border-[var(--accent)] transition"
          >
            View Projects
          </Link>
        </div>
      </div>
    </main>
  );
}
