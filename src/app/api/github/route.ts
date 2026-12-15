import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const username = (req.nextUrl.searchParams.get("username") || "nandareddy24").replace(
    /[^a-zA-Z0-9-]/g,
    ""
  );
  if (!username) {
    return NextResponse.json({ repos: [] });
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?sort=updated&per_page=6`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "nandakumar-portfolio",
        },
        next: { revalidate: 1800 },
      }
    );

    if (!res.ok) {
      return NextResponse.json({ repos: [], unavailable: true });
    }

    const raw = (await res.json()) as {
      id: number;
      name: string;
      description: string | null;
      html_url: string;
      language: string | null;
      stargazers_count: number;
      updated_at: string;
      fork: boolean;
    }[];

    const repos = raw
      .filter((r) => !r.fork)
      .slice(0, 6)
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description || "",
        url: r.html_url,
        language: r.language || "Code",
        stars: r.stargazers_count,
        updatedAt: r.updated_at,
      }));

    return NextResponse.json({ repos, unavailable: false });
  } catch {
    return NextResponse.json({ repos: [], unavailable: true });
  }
}
