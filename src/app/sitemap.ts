import type { MetadataRoute } from "next";
import { getPublishedContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getPublishedContent();
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (content.features.customDomain && content.features.customDomain.startsWith("http")
      ? content.features.customDomain.replace(/\/+$/, "")
      : "http://localhost:3000");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date(), priority: 1 },
    { url: `${base}/print`, lastModified: new Date(), priority: 0.7 },
    { url: `${base}/privacy`, lastModified: new Date(), priority: 0.4 },
    { url: `${base}/terms`, lastModified: new Date(), priority: 0.4 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = content.projects.map((p) => ({
    url: `${base}/projects/${p.slug}`,
    lastModified: new Date(),
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = content.blogPosts
    .filter((b) => b.published)
    .map((b) => ({
      url: `${base}/blog/${b.slug}`,
      lastModified: new Date(b.publishedAt || Date.now()),
      priority: 0.6,
    }));

  return [...staticRoutes, ...projectRoutes, ...blogRoutes];
}
