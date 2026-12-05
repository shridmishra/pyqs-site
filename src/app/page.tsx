import { LandingPage } from "@/components/landing/landing-page";
import { GITHUB_REPO_API_URL } from "@/lib/constants";

async function getGithubStars(): Promise<number | null> {
  try {
    const res = await fetch(GITHUB_REPO_API_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "pyqs.site",
      },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { stargazers_count?: unknown };
    return typeof data.stargazers_count === "number"
      ? data.stargazers_count
      : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const stars = await getGithubStars();
  return <LandingPage initialStars={stars} />;
}
