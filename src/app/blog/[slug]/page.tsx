import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { getPublishedContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getPublishedContent();
  const post = content.blogPosts.find((p) => p.slug === slug && p.published);

  if (!post) {
    notFound();
  }

  const blocks = post.content.split(/\n\n+/);

  return (
    <main className="min-h-screen py-12 px-5 sm:px-8">
      <article className="max-w-[780px] mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm hover:border-[var(--accent)] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All Notes
          </Link>
          <Link href="/" className="font-mono-tech text-xs text-[var(--blue)] hover:underline">
            Home →
          </Link>
        </div>

        <header className="space-y-4 border-b border-[var(--border)] pb-6">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tech text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[var(--blue)]" />
              {post.readTime}
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold leading-tight">
            {post.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)]">{post.excerpt}</p>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <span
                key={t}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono-tech text-xs"
              >
                {t}
              </span>
            ))}
          </div>
        </header>

        <div className="space-y-4 text-[15px] sm:text-base leading-relaxed text-[var(--text-secondary)]">
          {blocks.map((block, idx) => {
            if (block.startsWith("## ")) {
              return (
                <h2 key={idx} className="font-heading text-2xl font-bold text-[var(--text-primary)] pt-3">
                  {block.replace(/^##\s+/, "")}
                </h2>
              );
            }
            if (block.startsWith("### ")) {
              return (
                <h3 key={idx} className="font-heading text-lg font-semibold text-[var(--accent)] pt-2">
                  {block.replace(/^###\s+/, "")}
                </h3>
              );
            }
            if (block.includes("\n1. ") || block.startsWith("1. ")) {
              const lines = block.split("\n").filter(Boolean);
              return (
                <ol key={idx} className="list-decimal pl-5 space-y-2">
                  {lines.map((line, i) => (
                    <li key={i}>{line.replace(/^\d+\.\s+/, "").replace(/\*\*/g, "")}</li>
                  ))}
                </ol>
              );
            }
            return <p key={idx}>{block.replace(/\*\*/g, "")}</p>;
          })}
        </div>
      </article>
    </main>
  );
}
