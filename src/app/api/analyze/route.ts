import { NextResponse } from 'next/server';
import { fetchGitHubProfile, fetchUserRepos, fetchUserOrgs, fetchGraphQLContributions, fetchLastCommits, GITHUB_API_BASE, fetchWithAuth } from '@/lib/github';
import Anthropic from '@anthropic-ai/sdk';

function computeHealthScore(repo: any) {
  let score = 0;
  const breakdown = { license: false, description: false, active: false, notArchived: false, issues: false };

  if (repo.license) { score += 20; breakdown.license = true; }
  if (repo.description) { score += 20; breakdown.description = true; }
  
  const pushedDate = new Date(repo.pushed_at);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  if (pushedDate > sixMonthsAgo) { score += 20; breakdown.active = true; }
  
  if (!repo.archived) { score += 20; breakdown.notArchived = true; }
  if (repo.has_issues) { score += 20; breakdown.issues = true; }
  
  return { score, breakdown };
}

function computeStreaks(calendar: any) {
  if (!calendar) return { currentStreak: 0, longestStreak: 0, total: 0 };
  
  const days = calendar.weeks.flatMap((w: any) => w.contributionDays);
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  
  for (const day of days) {
    if (day.contributionCount > 0) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  // Current streak (reverse order check)
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      currentStreak++;
    } else if (i !== days.length - 1) {
      break;
    }
  }

  return {
    currentStreak,
    longestStreak,
    total: calendar.totalContributions
  };
}

function classifyCommitActivity(commits: any[]) {
  if (!commits || commits.length === 0) return { label: 'Unknown', heatmap: [] };

  const hourBuckets = new Array(24).fill(0);
  commits.forEach(commit => {
    const date = new Date(commit.commit.author.date);
    hourBuckets[date.getUTCHours()]++;
  });

  const heatmap = hourBuckets.map((count, hour) => ({ hour, count }));

  // Classify
  let earlyBird = 0; // 4-9
  let nineToFive = 0; // 9-17
  let nightOwl = 0; // 20-4
  
  for (let i = 4; i < 9; i++) earlyBird += hourBuckets[i];
  for (let i = 9; i < 17; i++) nineToFive += hourBuckets[i];
  for (let i = 17; i < 24; i++) nightOwl += hourBuckets[i];
  for (let i = 0; i < 4; i++) nightOwl += hourBuckets[i];

  let label = '9-to-5 Coder';
  let max = nineToFive;
  
  if (earlyBird > max) { max = earlyBird; label = 'Early Bird'; }
  if (nightOwl > max) { max = nightOwl; label = 'Night Owl'; }

  // Check weekend warrior
  let weekend = 0;
  let weekday = 0;
  commits.forEach(commit => {
    const day = new Date(commit.commit.author.date).getUTCDay();
    if (day === 0 || day === 6) weekend++;
    else weekday++;
  });
  
  if (weekend > weekday) {
    label = 'Weekend Warrior';
  }

  return { label, heatmap };
}

async function generateSummary(stats: any) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return `${stats.name || stats.login} is a developer with ${stats.repoCount} repositories, earning ${stats.stars} stars and ${stats.forks} forks. They prefer coding in ${stats.topLanguage} and are a ${stats.coderType}.`;
  }

  try {
    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 150,
      system: "You are a GitHub profile analyzer. Write a 2-3 sentence engaging summary about this developer based on their stats. Don't invent numbers. Be positive.",
      messages: [{
        role: "user",
        content: JSON.stringify(stats)
      }]
    });
    // Type checking for anthropic response
    const block = msg.content[0];
    if (block.type === 'text') {
      return block.text;
    }
    return "Summary generated.";
  } catch (error) {
    console.error('Anthropic error:', error);
    return `${stats.name || stats.login} is a developer with ${stats.repoCount} repositories.`;
  }
}

export async function POST(req: Request) {
  try {
    const { username: rawUsername } = await req.json();
    if (!rawUsername) return NextResponse.json({ error: 'Username required' }, { status: 400 });

    // Normalize input (extract from URL if needed)
    let username = rawUsername;
    try {
      if (rawUsername.includes('github.com')) {
        const url = new URL(rawUsername.startsWith('http') ? rawUsername : `https://${rawUsername}`);
        username = url.pathname.split('/').filter(Boolean)[0];
      }
    } catch (e) {}

    const profile = await fetchGitHubProfile(username);
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

    const [repos, orgs, calendar, commits] = await Promise.all([
      fetchUserRepos(username),
      fetchUserOrgs(username),
      fetchGraphQLContributions(username),
      fetchLastCommits(username)
    ]);

    let totalStars = 0;
    let totalForks = 0;
    const languages: Record<string, number> = {};
    const yearLanguages: Record<string, Record<string, number>> = {};
    
    const enrichedRepos = repos.map(repo => {
      totalStars += repo.stargazers_count;
      totalForks += repo.forks_count;
      
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
        
        const year = new Date(repo.created_at).getFullYear().toString();
        if (!yearLanguages[year]) yearLanguages[year] = {};
        yearLanguages[year][repo.language] = (yearLanguages[year][repo.language] || 0) + 1;
      }

      const healthObj = computeHealthScore(repo);

      return {
        id: repo.id,
        name: repo.name,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        health: healthObj.score,
        healthBreakdown: healthObj.breakdown,
        hasLicense: !!repo.license,
        url: repo.html_url
      };
    });

    const topLanguages = Object.entries(languages)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
    
    // For trends, limit to top 6 languages
    const top6LangNames = new Set(topLanguages.slice(0, 6).map(l => l.name));
    
    const trends = Object.entries(yearLanguages).map(([year, langs]) => {
      const entry: any = { year };
      for (const [lang, count] of Object.entries(langs)) {
        if (top6LangNames.has(lang)) {
          entry[lang] = count;
        } else {
          entry['Other'] = (entry['Other'] || 0) + count;
        }
      }
      return entry;
    }).sort((a, b) => Number(a.year) - Number(b.year));

    const streaks = computeStreaks(calendar);
    const commitActivity = classifyCommitActivity(commits);

    const summaryStats = {
      login: profile.login,
      name: profile.name,
      repoCount: profile.public_repos,
      stars: totalStars,
      forks: totalForks,
      topLanguage: topLanguages[0]?.name || 'Unknown',
      coderType: commitActivity.label
    };

    const summary = await generateSummary(summaryStats);

    return NextResponse.json({
      profile: {
        login: profile.login,
        name: profile.name,
        avatarUrl: profile.avatar_url,
        bio: profile.bio,
        followers: profile.followers,
        following: profile.following,
        publicRepos: profile.public_repos,
        location: profile.location,
        url: profile.html_url,
      },
      stats: { totalStars, totalForks },
      languages: topLanguages,
      trends,
      repos: enrichedRepos.sort((a, b) => b.stars - a.stars).slice(0, 9),
      contributions: streaks,
      commitActivity,
      orgs: orgs.map((o: any) => ({ login: o.login, avatarUrl: o.avatar_url, url: o.url })),
      summary
    });

  } catch (error: any) {
    console.error('Analyze error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
