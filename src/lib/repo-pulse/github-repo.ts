import { fetchWithAuth, GITHUB_API_BASE } from '@/lib/github';
import { RepoMetadata, LanguageData } from './types';
import { getLanguageColor } from './lang-colors';

/**
 * Validates a GitHub repository URL and extracts owner/repo.
 */
export function parseRepoUrl(input: string): { owner: string; repo: string } | null {
  try {
    if (input.includes('github.com')) {
      const url = new URL(input.startsWith('http') ? input : `https://${input}`);
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        return { owner: parts[0], repo: parts[1].replace(/\.git$/, '') };
      }
    }
  } catch {}

  const match = input.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (match) {
    return { owner: match[1], repo: match[2] };
  }

  return null;
}

/**
 * Fetches repository metadata from GitHub.
 */
export async function fetchRepoMetadata(owner: string, repo: string): Promise<RepoMetadata> {
  const data = await fetchWithAuth(`${GITHUB_API_BASE}/repos/${owner}/${repo}`);
  return {
    owner: data.owner.login,
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    url: data.html_url,
    stars: data.stargazers_count,
    forks: data.forks_count,
    primaryLanguage: data.language,
    lastUpdated: data.updated_at,
    createdAt: data.created_at,
    defaultBranch: data.default_branch,
    size: data.size,
    openIssues: data.open_issues_count,
    license: data.license?.spdx_id || null,
    topics: data.topics || [],
  };
}

/**
 * Fetches language breakdown for a repository.
 */
export async function fetchRepoLanguages(owner: string, repo: string): Promise<LanguageData[]> {
  const data = await fetchWithAuth(`${GITHUB_API_BASE}/repos/${owner}/${repo}/languages`);
  const total = Object.values(data as Record<string, number>).reduce((sum: number, bytes: number) => sum + bytes, 0);

  if (total === 0) return [];

  return Object.entries(data as Record<string, number>)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Math.round((bytes / total) * 10000) / 100,
      color: getLanguageColor(name),
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

/**
 * Fetches a file's content from a repository.
 */
export async function fetchFileContent(owner: string, repo: string, path: string): Promise<string | null> {
  try {
    const data = await fetchWithAuth(`${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}`);
    if (data.type !== 'file' || !data.content) return null;
    const content = Buffer.from(data.content, 'base64').toString('utf-8');
    if (content.length > 512000) return null;
    return content;
  } catch {
    return null;
  }
}

/**
 * Lists files in the root directory of a repository.
 */
export async function fetchRootFiles(owner: string, repo: string): Promise<string[]> {
  try {
    const data = await fetchWithAuth(`${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/`);
    if (!Array.isArray(data)) return [];
    return data.filter((f: any) => f.type === 'file').map((f: any) => f.name);
  } catch {
    return [];
  }
}

/**
 * Fetches the latest commit SHA for the default branch.
 */
export async function fetchLatestCommitSha(owner: string, repo: string): Promise<string | null> {
  try {
    const data = await fetchWithAuth(`${GITHUB_API_BASE}/repos/${owner}/${repo}/commits?per_page=1`);
    if (Array.isArray(data) && data.length > 0) {
      return data[0].sha;
    }
    return null;
  } catch {
    return null;
  }
}
