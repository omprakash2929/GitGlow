import { NextResponse } from 'next/server';
import { fetchRepositoryLanguages } from '@/lib/repository/github.service';
import { computeLanguageRanking } from '@/lib/repository/language.service';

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

    const languages = await fetchRepositoryLanguages(owner, repo);
    const ranking = computeLanguageRanking(languages);

    return NextResponse.json({
      owner,
      repo,
      totalBytes: languages.reduce((s, l) => s + l.bytes, 0),
      totalLanguages: languages.length,
      languages,
      ranking,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch repository languages' },
      { status: error.message?.includes('not found') ? 404 : 500 }
    );
  }
}
