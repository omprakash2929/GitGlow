import { NextResponse } from 'next/server';
import { analyzeRepository } from '@/lib/repository/repository.service';

export async function GET(
  _req: Request,
  props: { params: Promise<{ owner: string; repo: string }> }
) {
  try {
    const params = await props.params;
    const { owner, repo } = params;

    if (!owner || !repo || !/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) {
      return NextResponse.json(
        { error: 'Invalid repository owner or name' },
        { status: 400 }
      );
    }

    const analysis = await analyzeRepository(owner, repo);
    return NextResponse.json({
      owner,
      repo,
      insights: analysis.techInsights,
      events: analysis.evolutionEvents,
      ranking: analysis.languageRanking,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch repository insights' },
      { status: 500 }
    );
  }
}
