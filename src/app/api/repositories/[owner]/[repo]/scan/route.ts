import { NextResponse } from 'next/server';
import { analyzeRepository } from '@/lib/repository/repository.service';

export async function POST(
  req: Request,
  props: { params: Promise<{ owner: string; repo: string }> }
) {
  try {
    const params = await props.params;
    const { owner, repo } = params;

    if (!owner || !repo || !/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) {
      return NextResponse.json(
        { error: 'Invalid repository owner or name format' },
        { status: 400 }
      );
    }

    let forceScan = true;
    try {
      const body = await req.json();
      if (typeof body?.force === 'boolean') {
        forceScan = body.force;
      }
    } catch {}

    const analysis = await analyzeRepository(owner, repo, { forceScan });
    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error('Manual scan error:', error);
    const isNotFound = error.message?.includes('not found') || error.message?.includes('404');
    const isRateLimit = error.message?.includes('rate limit') || error.message?.includes('429');

    return NextResponse.json(
      { error: error.message || 'Failed to execute repository scan.' },
      { status: isNotFound ? 404 : isRateLimit ? 429 : 500 }
    );
  }
}
