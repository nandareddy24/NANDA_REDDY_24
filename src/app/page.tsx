import { getAdminSession } from "@/lib/auth";
import { getDraftContent, getPublishedContent } from "@/lib/cms";
import { PortfolioView } from "@/components/PortfolioView";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const params = await searchParams;
  const wantsDraft = params?.preview === "draft";

  if (wantsDraft) {
    const session = await getAdminSession();
    if (session.authenticated) {
      const draft = await getDraftContent();
      return <PortfolioView content={draft} isDraftPreview />;
    }
  }

  const published = await getPublishedContent();
  return <PortfolioView content={published} />;
}
