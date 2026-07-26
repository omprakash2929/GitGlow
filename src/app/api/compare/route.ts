import { NextResponse } from 'next/server';
import { fetchGitHubProfile, fetchUserRepos, fetchGraphQLContributions } from '@/lib/github';

async function getStats(username: string) {
  const profile = await fetchGitHubProfile(username);
  if (!profile) return null;
  const repos = await fetchUserRepos(username);
  const calendar = await fetchGraphQLContributions(username);

  let stars = 0;
  const langs: Record<string, number> = {};
  repos.forEach(r => {
    stars += r.stargazers_count;
    if (r.language) {
      langs[r.language] = (langs[r.language] || 0) + 1;
    }
  });

  const topLang = Object.entries(langs).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

  let currentStreak = 0;
  let totalContribs = 0;
  if (calendar) {
    totalContribs = calendar.totalContributions;
    const days = calendar.weeks.flatMap((w: any) => w.contributionDays);
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].contributionCount > 0) currentStreak++;
      else if (i !== days.length - 1) break;
    }
  }

  return {
    login: profile.login,
    avatarUrl: profile.avatar_url,
    followers: profile.followers,
    repoCount: profile.public_repos,
    stars,
    topLang,
    currentStreak,
    totalContribs
  };
}

export async function POST(req: Request) {
  try {
    const { user1, user2 } = await req.json();
    if (!user1 || !user2) return NextResponse.json({ error: 'Both users required' }, { status: 400 });

    const [stats1, stats2] = await Promise.all([
      getStats(user1),
      getStats(user2)
    ]);

    if (!stats1 || !stats2) {
      return NextResponse.json({ error: 'One or both profiles not found' }, { status: 404 });
    }

    return NextResponse.json({ user1: stats1, user2: stats2 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
