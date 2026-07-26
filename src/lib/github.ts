export const GITHUB_API_BASE = 'https://api.github.com';

export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = process.env.GITHUB_TOKEN;
  const headers = new Headers(options.headers || {});
  
  headers.set('Accept', 'application/vnd.github.v3+json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchGitHubProfile(username: string) {
  try {
    const profile = await fetchWithAuth(`${GITHUB_API_BASE}/users/${username}`);
    return profile;
  } catch (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
}

export async function fetchUserRepos(username: string) {
  try {
    let repos: any[] = [];
    let page = 1;
    // Fetch up to 200 repos for speed
    while (page <= 2) {
      const pageRepos = await fetchWithAuth(`${GITHUB_API_BASE}/users/${username}/repos?per_page=100&page=${page}&sort=pushed&direction=desc`);
      if (pageRepos.length === 0) break;
      repos = repos.concat(pageRepos);
      if (pageRepos.length < 100) break;
      page++;
    }
    return repos;
  } catch (error) {
    console.error('Error fetching repos:', error);
    return [];
  }
}

export async function fetchUserOrgs(username: string) {
  try {
    const orgs = await fetchWithAuth(`${GITHUB_API_BASE}/users/${username}/orgs`);
    return orgs;
  } catch (error) {
    console.error('Error fetching orgs:', error);
    return [];
  }
}

export async function fetchGraphQLContributions(username: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;

  const query = `
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables: { username } })
    });
    
    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.user?.contributionsCollection?.contributionCalendar;
  } catch (error) {
    console.error('Error fetching contributions:', error);
    return null;
  }
}

export async function fetchLastCommits(username: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return [];

  try {
    const res = await fetchWithAuth(`${GITHUB_API_BASE}/search/commits?q=author:${username}&sort=author-date&order=desc&per_page=100`, {
      headers: { 'Accept': 'application/vnd.github.cloak-preview+json' }
    });
    return res.items || [];
  } catch (error) {
    console.error('Error fetching commits:', error);
    return [];
  }
}
