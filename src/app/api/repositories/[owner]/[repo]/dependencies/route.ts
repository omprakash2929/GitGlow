import { NextResponse } from 'next/server';
import { scanRepositoryDependencies, computeDependencyStatistics } from '@/lib/repository/dependency.service';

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

    const dependencies = await scanRepositoryDependencies(owner, repo);
    const stats = computeDependencyStatistics(dependencies);

    return NextResponse.json({
      owner,
      repo,
      totalDependencies: dependencies.length,
      stats,
      dependencies,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to scan repository dependencies' },
      { status: error.message?.includes('not found') ? 404 : 500 }
    );
  }
}
