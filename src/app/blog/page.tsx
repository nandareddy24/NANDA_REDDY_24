import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { getPublishedContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function BlogListPage() {
  const content = await getPublishedContent();
  const posts = content.blogPosts.filter((p) => p.published);

  return (
    <main className="min-h-screen py-12 px-5 sm:px-8">
      <div className="max-w-[960px] mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm hover:border-[var(--accent)] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Portfolio
          </Link>
          <span className="font-mono-tech text-xs text-[var(--accent)]">TECHNICAL NOTES</span>
        </div>

        <header className="space-y-2">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">
            Engineering Notes & Write-Ups
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Architecture notes and practical lessons from AI/ML, cybersecurity, and software
            projects.
          </p>
        </header>

        {posts.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-[var(--text-secondary)]">
            No articles published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="card-surface p-6 space-y-3 group block"
              >
                <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--blue)]">
                    <BookOpen className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                  <span>{post.publishedAt}</span>
                </div>
                <h2 className="font-heading text-2xl font-bold group-hover:text-[var(--accent)] transition">
                  {post.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{post.excerpt}</p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono-tech text-xs text-[var(--text-secondary)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
