import { SITE } from "./site";

export interface RepoItem {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
}

export const FALLBACK_REPOS: RepoItem[] = [
  {
    id: 1,
    name: SITE.handle,
    description: "GitHub profile & security tooling.",
    html_url: SITE.githubUrl,
    language: "Python",
    stargazers_count: 0,
    forks_count: 0,
    pushed_at: new Date().toISOString(),
    fork: false,
  },
];

export async function fetchPublicRepos(
  username = SITE.handle
): Promise<RepoItem[]> {
  const res = await fetch(
    `https://api.github.com/users/${username}/repos?per_page=100&type=public&sort=pushed`
  );
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const data = (await res.json()) as RepoItem[];
  const publicRepos = data.filter((r) => !r.fork);
  const list = publicRepos.length ? publicRepos : data;
  list.sort(
    (a, b) =>
      b.stargazers_count - a.stargazers_count ||
      new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
  );
  return list.length ? list : FALLBACK_REPOS;
}
