import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/auth";

interface GithubUserResponse {
  login: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  bio: string | null;
}

interface GithubRepoRaw {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  fork: boolean;
}

interface LeetCodeGraphQLResponse {
  data?: {
    matchedUser?: {
      username: string;
      profile?: {
        ranking?: number;
        realName?: string;
      };
      submitStatsGlobal?: {
        acSubmissionNum?: {
          difficulty: "All" | "Easy" | "Medium" | "Hard";
          count: number;
        }[];
      };
    } | null;
  };
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`profiles:${ip}`, 30, 60_000)) {
    return NextResponse.json({ github: null, leetcode: null }, { status: 429 });
  }
  const githubUser = (req.nextUrl.searchParams.get("github") || "nandareddy24").replace(
    /[^a-zA-Z0-9-]/g,
    ""
  );
  const leetcodeUser = (
    req.nextUrl.searchParams.get("leetcode") || "nandakumarreddy"
  ).replace(/[^a-zA-Z0-9_-]/g, "");

  const githubPromise = (async () => {
    if (!githubUser) return null;
    try {
      const headers = {
        Accept: "application/vnd.github+json",
        "User-Agent": "nandakumar-portfolio",
      };
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${githubUser}`, {
          headers,
          next: { revalidate: 1800 },
        }),
        fetch(`https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=12`, {
          headers,
          next: { revalidate: 1800 },
        }),
      ]);

      if (!userRes.ok || !reposRes.ok) return null;

      const user = (await userRes.json()) as GithubUserResponse;
      const rawRepos = (await reposRes.json()) as GithubRepoRaw[];
      const nonForks = rawRepos.filter((r) => !r.fork);

      const langCounts: Record<string, number> = {};
      for (const r of nonForks) {
        if (r.language) {
          langCounts[r.language] = (langCounts[r.language] || 0) + 1;
        }
      }
      const topLanguages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, count]) => ({ name, count }));

      return {
        username: user.login,
        url: user.html_url,
        publicRepos: user.public_repos,
        followers: user.followers,
        topLanguages,
        repos: nonForks.slice(0, 6).map((r) => ({
          id: r.id,
          name: r.name,
          description: r.description || "",
          url: r.html_url,
          language: r.language || "Code",
          stars: r.stargazers_count,
          updatedAt: r.updated_at,
        })),
      };
    } catch {
      return null;
    }
  })();

  const leetcodePromise = (async () => {
    if (!leetcodeUser) return null;
    try {
      const query = `
        query getUserProfile($username: String!) {
          matchedUser(username: $username) {
            username
            profile {
              ranking
              realName
            }
            submitStatsGlobal {
              acSubmissionNum {
                difficulty
                count
              }
            }
          }
        }
      `;
      const res = await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Referer: "https://leetcode.com",
          "User-Agent": "nandakumar-portfolio",
        },
        body: JSON.stringify({ query, variables: { username: leetcodeUser } }),
        next: { revalidate: 1800 },
      });

      if (!res.ok) return null;
      const json = (await res.json()) as LeetCodeGraphQLResponse;
      const user = json?.data?.matchedUser;
      if (!user) return null;

      const counts = user.submitStatsGlobal?.acSubmissionNum || [];
      const getCount = (diff: string) =>
        counts.find((c) => c.difficulty === diff)?.count ?? 0;

      return {
        username: user.username,
        ranking: user.profile?.ranking || null,
        totalSolved: getCount("All"),
        easySolved: getCount("Easy"),
        mediumSolved: getCount("Medium"),
        hardSolved: getCount("Hard"),
      };
    } catch {
      return null;
    }
  })();

  const [github, leetcode] = await Promise.all([githubPromise, leetcodePromise]);
  return NextResponse.json({ github, leetcode });
}
