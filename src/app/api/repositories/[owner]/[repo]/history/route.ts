import { NextResponse } from 'next/server';
import { getStoredSnapshots } from '@/lib/repository/storage';
import { buildHistoricalSeries } from '@/lib/repository/snapshot.service';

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

    const snapshots = await getStoredSnapshots(owner, repo);
    const { history, availableRanges } = buildHistoricalSeries(snapshots);

    return NextResponse.json({
      owner,
      repo,
      snapshotsCount: snapshots.length,
      snapshots,
      history,
      availableRanges,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch repository history' },
      { status: 500 }
    );
  }
}
