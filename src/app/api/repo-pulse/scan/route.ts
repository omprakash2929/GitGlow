import { NextResponse } from 'next/server';
import { parseRepoUrl, fetchRepoMetadata, fetchRepoLanguages, fetchLatestCommitSha } from '@/lib/repo-pulse/github-repo';
import { scanDependencies, computeDependencyStats, compareDependencies } from '@/lib/repo-pulse/dependency-analyzer';
import { compareLanguages, generateEvolutionEvents, generateTechInsights, createSnapshot } from '@/lib/repo-pulse/evolution';
import type { RepoSnapshot, ScanResult } from '@/lib/repo-pulse/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { owner, repo, previousSnapshot } = body as {
      owner?: string;
      repo?: string;
      url?: string;
      previousSnapshot?: RepoSnapshot | null;
    };

    let resolvedOwner = owner;
    let resolvedRepo = repo;

    if (body.url) {
      const parsed = parseRepoUrl(body.url);
      if (!parsed) {
        return NextResponse.json(
          { error: 'Invalid GitHub repository URL. Expected format: https://github.com/owner/repo' },
          { status: 400 }
        );
      }
      resolvedOwner = parsed.owner;
      resolvedRepo = parsed.repo;
    }

    if (!resolvedOwner || !resolvedRepo) {
      return NextResponse.json(
        { error: 'Repository owner and name are required' },
        { status: 400 }
      );
    }

    if (!/^[A-Za-z0-9_.-]+$/.test(resolvedOwner) || !/^[A-Za-z0-9_.-]+$/.test(resolvedRepo)) {
      return NextResponse.json(
        { error: 'Invalid repository owner or name format' },
        { status: 400 }
      );
    }

    const [repoMetadata, languages, dependencies, commitSha] = await Promise.all([
      fetchRepoMetadata(resolvedOwner, resolvedRepo),
      fetchRepoLanguages(resolvedOwner, resolvedRepo),
      scanDependencies(resolvedOwner, resolvedRepo),
      fetchLatestCommitSha(resolvedOwner, resolvedRepo),
    ]);

    const dependencyStats = computeDependencyStats(dependencies);
    const snapshot = createSnapshot(resolvedOwner, resolvedRepo, languages, dependencies, commitSha);

    let changes = null;
    let evolutionEvents: ScanResult['evolutionEvents'] = [];

    if (previousSnapshot) {
      const depChanges = compareDependencies(previousSnapshot.dependencies, dependencies);
      const langChanges = compareLanguages(previousSnapshot.languages, languages);
      changes = { dependencyChanges: depChanges, languageChanges: langChanges };
      evolutionEvents = generateEvolutionEvents(depChanges, langChanges, snapshot.scannedAt);
    }

    const techInsights = generateTechInsights(
      languages, dependencies, changes?.dependencyChanges, changes?.languageChanges
    );

    const result: ScanResult = {
      repository: repoMetadata,
      languages, dependencies, dependencyStats, snapshot,
      previousSnapshot: previousSnapshot || null,
      changes, evolutionEvents, techInsights,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('RepoPulse scan error:', error);

    if (error.message?.includes('404') || error.message?.includes('Not Found')) {
      return NextResponse.json(
        { error: 'Repository not found. Make sure it exists and is public.' },
        { status: 404 }
      );
    }
    if (error.message?.includes('403') || error.message?.includes('rate limit')) {
      return NextResponse.json(
        { error: 'GitHub API rate limit reached. Please try again later or configure a GitHub token.' },
        { status: 429 }
      );
    }
    if (error.message?.includes('409')) {
      return NextResponse.json(
        { error: 'This repository appears to be empty.' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'An error occurred while scanning the repository. Please try again.' },
      { status: 500 }
    );
  }
}
