import type { RepoMetadata, LanguageData, RepoContributor } from './types';
import { getLanguageColor } from './lang-colors.ts';

export const GITHUB_API_BASE = 'https://api.github.com';
const TIMEOUT_MS = 10000;

// Simple in-memory cache with 5-minute TTL to respect GitHub rate limits
const apiCache = new Map<string, { data: any; expiry: number }>();
const CACHE_TTL = 5 * 60 * 1000;

export async function fetchGitHubWithAuth<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${GITHUB_API_BASE}${endpoint}`;
  const now = Date.now();

  // Cache check for GET requests
  const method = (options.method || 'GET').toUpperCase();
  if (method === 'GET') {
    const cached = apiCache.get(url);
    if (cached && cached.expiry > now) {
      return cached.data as T;
    }
  }

  const token = process.env.GITHUB_TOKEN;
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/vnd.github.v3+json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      next: { revalidate: 300 }, // 5 min Next.js cache
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(`Repository not found. Ensure the repository exists and is public.`);
      }
      if (res.status === 403) {
        const resetHeader = res.headers.get('x-ratelimit-reset');
        const resetMinutes = resetHeader
          ? Math.max(1, Math.ceil((parseInt(resetHeader, 10) * 1000 - Date.now()) / 60000))
          : 60;
        throw new Error(
          `GitHub API rate limit reached. Resets in ~${resetMinutes} min. Add a GITHUB_TOKEN to .env for 5,000 req/hr.`
        );
      }
      if (res.status === 409) {
        throw new Error(`The repository appears to be empty.`);
      }
      throw new Error(`GitHub API error (${res.status}): ${res.statusText}`);
    }

    const data = await res.json();
    if (method === 'GET') {
      apiCache.set(url, { data, expiry: now + CACHE_TTL });
    }
    return data as T;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error(`GitHub API request timed out after ${TIMEOUT_MS / 1000}s. Please try again.`);
    }
    throw error;
  }
}

/**
 * Validates and parses GitHub URL or owner/repo string.
 */
export function parseGitHubRepoUrl(input: string): { owner: string; repo: string } | null {
  const clean = input.trim();
  if (!clean) return null;

  try {
    if (clean.includes('github.com')) {
      const url = new URL(clean.startsWith('http') ? clean : `https://${clean}`);
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        const owner = parts[0];
        const repo = parts[1].replace(/\.git$/, '');
        if (/^[A-Za-z0-9_.-]+$/.test(owner) && /^[A-Za-z0-9_.-]+$/.test(repo)) {
          return { owner, repo };
        }
      }
    }
  } catch {}

  const match = clean.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (match) {
    return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
  }

  return null;
}

/**
 * Fetches repository metadata.
 */
export async function fetchRepositoryMetadata(owner: string, repo: string): Promise<RepoMetadata> {
  const data = await fetchGitHubWithAuth(`/repos/${owner}/${repo}`);
  return {
    owner: data.owner.login,
    name: data.name,
    fullName: data.full_name,
    description: data.description || null,
    url: data.html_url,
    stars: data.stargazers_count ?? 0,
    forks: data.forks_count ?? 0,
    watchers: data.subscribers_count ?? data.watchers_count ?? 0,
    openIssues: data.open_issues_count ?? 0,
    primaryLanguage: data.language || null,
    createdAt: data.created_at,
    lastUpdated: data.updated_at,
    lastPushed: data.pushed_at,
    defaultBranch: data.default_branch || 'main',
    license: data.license?.spdx_id || data.license?.name || null,
    visibility: data.visibility || (data.private ? 'private' : 'public'),
    size: data.size ?? 0,
    topics: data.topics || [],
    isArchived: Boolean(data.archived),
    isFork: Boolean(data.fork),
    hasIssues: Boolean(data.has_issues),
  };
}

/**
 * Fetches language breakdown for a repository.
 */
export async function fetchRepositoryLanguages(owner: string, repo: string): Promise<LanguageData[]> {
  const data = await fetchGitHubWithAuth<Record<string, number>>(`/repos/${owner}/${repo}/languages`);
  const total = Object.values(data).reduce((sum, bytes) => sum + bytes, 0);

  if (total === 0) return [];

  const languages: LanguageData[] = Object.entries(data)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Math.round((bytes / total) * 10000) / 100,
      color: getLanguageColor(name),
      rank: 0,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  languages.forEach((lang, index) => {
    lang.rank = index + 1;
  });

  return languages;
}

/**
 * Fetches file content from a repository (up to 512KB).
 */
export async function fetchRepositoryFileContent(
  owner: string,
  repo: string,
  path: string,
  ref?: string
): Promise<string | null> {
  try {
    const query = ref ? `?ref=${encodeURIComponent(ref)}` : '';
    const data = await fetchGitHubWithAuth(`/repos/${owner}/${repo}/contents/${path}${query}`);
    if (data.type !== 'file' || !data.content) return null;
    const content = Buffer.from(data.content, 'base64').toString('utf-8');
    if (content.length > 512000) return null;
    return content;
  } catch {
    return null;
  }
}

/**
 * Fetches repository root files.
 */
export async function fetchRepositoryRootFiles(
  owner: string,
  repo: string,
  ref?: string
): Promise<{ name: string; path: string; type: string }[]> {
  try {
    const query = ref ? `?ref=${encodeURIComponent(ref)}` : '';
    const data = await fetchGitHubWithAuth(`/repos/${owner}/${repo}/contents/${query}`);
    if (!Array.isArray(data)) return [];
    return data.map((item: any) => ({
      name: item.name,
      path: item.path,
      type: item.type,
    }));
  } catch {
    return [];
  }
}

/**
 * Fetches recent commits from the default branch.
 */
export async function fetchRepositoryCommits(
  owner: string,
  repo: string,
  perPage = 30,
  until?: string
): Promise<{ sha: string; message: string; date: string; author: string }[]> {
  try {
    const untilQuery = until ? `&until=${encodeURIComponent(until)}` : '';
    const data = await fetchGitHubWithAuth<any[]>(
      `/repos/${owner}/${repo}/commits?per_page=${perPage}${untilQuery}`
    );
    if (!Array.isArray(data)) return [];
    return data.map((c) => ({
      sha: c.sha,
      message: c.commit?.message?.split('\n')[0] || '',
      date: c.commit?.author?.date || c.commit?.committer?.date || new Date().toISOString(),
      author: c.commit?.author?.name || c.author?.login || 'Unknown',
    }));
  } catch {
    return [];
  }
}

/**
 * Fetches the full file tree (with byte sizes) at a specific commit SHA or branch.
 */
export async function fetchRepositoryTree(
  owner: string,
  repo: string,
  treeSha: string
): Promise<{ path: string; type: string; size?: number }[]> {
  try {
    const data = await fetchGitHubWithAuth<{ tree?: any[]; truncated?: boolean }>(
      `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(treeSha)}?recursive=1`
    );
    if (!data || !Array.isArray(data.tree)) return [];
    return data.tree.map((item) => ({
      path: item.path,
      type: item.type,
      size: item.size,
    }));
  } catch {
    return [];
  }
}

/**
 * Fetches top contributors for a repository.
 */
export async function fetchRepositoryContributors(
  owner: string,
  repo: string,
  limit = 15
): Promise<RepoContributor[]> {
  try {
    const data = await fetchGitHubWithAuth<any[]>(
      `/repos/${owner}/${repo}/contributors?per_page=${limit}`
    );
    if (!Array.isArray(data)) return [];
    return data.slice(0, limit).map((c, idx) => ({
      login: c.login || 'Anonymous',
      avatarUrl: c.avatar_url || '',
      profileUrl: c.html_url || `https://github.com/${c.login}`,
      contributions: c.contributions ?? 0,
      type: c.type || 'User',
      rank: idx + 1,
    }));
  } catch {
    return [];
  }
}

/**
 * Fetches dependency graph SBOM if supported by GitHub repository.
 */
export async function fetchRepositorySBOM(owner: string, repo: string): Promise<any | null> {
  try {
    const data = await fetchGitHubWithAuth(`/repos/${owner}/${repo}/dependency-graph/sbom`);
    return data?.sbom || null;
  } catch {
    return null; // Gracefully fall back to manifest parsing
  }
}
