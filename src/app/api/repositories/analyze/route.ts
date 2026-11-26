import { NextResponse } from 'next/server';
import { parseGitHubRepoUrl, fetchRepositoryMetadata } from '@/lib/repository/github.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const urlParam = searchParams.get('url') || searchParams.get('repo');

    if (!urlParam) {
      return NextResponse.json(
        { error: 'Repository URL or owner/repo is required as a query parameter (e.g. ?url=https://github.com/facebook/react)' },
        { status: 400 }
      );
    }

    const parsed = parseGitHubRepoUrl(urlParam);
    if (!parsed) {
      return NextResponse.json(
        { error: 'Invalid GitHub repository URL or format. Expected format: https://github.com/owner/repo or owner/repo' },
        { status: 400 }
      );
    }

    const metadata = await fetchRepositoryMetadata(parsed.owner, parsed.repo);
    return NextResponse.json({
      valid: true,
      owner: parsed.owner,
      repo: parsed.repo,
      repository: metadata,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to inspect repository' },
      { status: error.message?.includes('404') || error.message?.includes('not found') ? 404 : 500 }
    );
  }
}
