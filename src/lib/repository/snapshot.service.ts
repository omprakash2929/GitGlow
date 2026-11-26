import {
  RepoSnapshot,
  HistoricalDataPoint,
  RepoMetadata,
  LanguageData,
  Dependency,
} from './types';
import {
  fetchRepositoryCommits,
  fetchRepositoryTree,
} from './github.service';
import { detectLanguagesFromTree } from './lang-detector';
import { scanRepositoryDependencies } from './dependency.service';

/**
 * Creates a snapshot object.
 */
export function buildSnapshot(
  owner: string,
  repo: string,
  commitSha: string | undefined,
  metadata: RepoMetadata,
  languages: LanguageData[],
  dependencies: Dependency[],
  isReconstructed = false,
  scannedAt = new Date().toISOString()
): RepoSnapshot {
  return {
    id: `snap-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    owner,
    repo,
    scannedAt,
    commitSha,
    isReconstructed,
    metadata,
    languages,
    dependencies,
    totalLanguages: languages.length,
    totalDependencies: dependencies.length,
  };
}

/**
 * Reconstructs historical snapshots before the first automated scan
 * using actual GitHub commit history and Git Trees API for real per-commit
 * language byte distributions.
 */
export async function reconstructHistoryFromCommits(
  owner: string,
  repo: string,
  metadata: RepoMetadata,
  currentLanguages: LanguageData[],
  currentDeps: Dependency[]
): Promise<RepoSnapshot[]> {
  // Fetch up to 100 recent commits
  const recentCommits = await fetchRepositoryCommits(owner, repo, 100);
  if (recentCommits.length < 2) return [];

  // Also sample older commits if repository createdAt is older than the oldest commit in recentCommits
  const oldestRecent = recentCommits[recentCommits.length - 1];
  const createdMs = new Date(metadata.createdAt).getTime();
  const oldestRecentMs = new Date(oldestRecent.date).getTime();
  let allCommits = [...recentCommits];

  if (oldestRecentMs - createdMs > 30 * 24 * 60 * 60 * 1000) {
    const midDate = new Date(createdMs + (oldestRecentMs - createdMs) / 2).toISOString();
    const olderCommits = await fetchRepositoryCommits(owner, repo, 20, midDate);
    if (olderCommits.length > 0) {
      allCommits = [...allCommits, ...olderCommits];
    }
  }

  // Deduplicate commits by calendar day (YYYY-MM-DD), skipping the very latest commit (already live-scanned)
  const latestSha = recentCommits[0]?.sha;
  const latestDay = recentCommits[0]?.date.slice(0, 10);
  const byDay = new Map<string, (typeof allCommits)[number]>();

  for (const commit of allCommits) {
    if (commit.sha === latestSha) continue;
    const day = commit.date.slice(0, 10);
    if (day === latestDay) continue;
    if (!byDay.has(day)) {
      byDay.set(day, commit);
    }
  }

  const uniqueDayCommits = Array.from(byDay.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  if (uniqueDayCommits.length === 0) return [];

  // Pick up to 6 evenly spaced commits across the available history
  const maxPoints = 6;
  const selectedCommits: typeof uniqueDayCommits = [];
  if (uniqueDayCommits.length <= maxPoints) {
    selectedCommits.push(...uniqueDayCommits);
  } else {
    for (let i = 0; i < maxPoints; i++) {
      const idx = Math.min(
        uniqueDayCommits.length - 1,
        Math.round((i * (uniqueDayCommits.length - 1)) / (maxPoints - 1))
      );
      const candidate = uniqueDayCommits[idx];
      if (!selectedCommits.some((c) => c.sha === candidate.sha)) {
        selectedCommits.push(candidate);
      }
    }
  }

  // Fetch real Git trees & dependencies in parallel for each selected historical commit
  const snapshots = await Promise.all(
    selectedCommits.map(async (commit) => {
      const [tree, historicalDeps] = await Promise.all([
        fetchRepositoryTree(owner, repo, commit.sha),
        scanRepositoryDependencies(owner, repo, commit.sha).catch(() => [] as Dependency[]),
      ]);

      const detectedLanguages = detectLanguagesFromTree(tree);
      if (detectedLanguages.length === 0) {
        return null;
      }

      const depsToUse = historicalDeps.length > 0 ? historicalDeps : currentDeps;

      const snapshot: RepoSnapshot = {
        id: `hist-${commit.sha.substring(0, 7)}`,
        owner,
        repo,
        scannedAt: commit.date,
        commitSha: commit.sha,
        isReconstructed: true,
        languages: detectedLanguages,
        dependencies: depsToUse,
        totalLanguages: detectedLanguages.length,
        totalDependencies: depsToUse.length,
        metadata: {
          ...metadata,
          lastPushed: commit.date,
        },
      };

      return snapshot;
    })
  );

  return snapshots
    .filter((s): s is RepoSnapshot => s !== null)
    .sort((a, b) => new Date(a.scannedAt).getTime() - new Date(b.scannedAt).getTime());
}

/**
 * Converts a list of snapshots into normalized historical data points for charts.
 */
export function buildHistoricalSeries(
  snapshots: RepoSnapshot[]
): {
  history: HistoricalDataPoint[];
  availableRanges: ('7d' | '30d' | '90d' | '6m' | '1y' | 'all')[];
} {
  if (snapshots.length === 0) {
    return { history: [], availableRanges: ['all'] };
  }

  const sorted = [...snapshots].sort(
    (a, b) => new Date(a.scannedAt).getTime() - new Date(b.scannedAt).getTime()
  );

  // Collect all languages seen across all snapshots so every point has numeric values (0 if absent)
  const allLangs = new Set<string>();
  for (const s of sorted) {
    for (const l of s.languages) {
      allLangs.add(l.name);
    }
  }

  const history: HistoricalDataPoint[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const snap = sorted[i];
    const prev = i > 0 ? sorted[i - 1] : null;
    const dateObj = new Date(snap.scannedAt);
    const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

    let added = 0;
    let removed = 0;
    let updated = 0;

    if (prev) {
      const prevMap = new Map(prev.dependencies.map((d) => [`${d.ecosystem}:${d.name}`, d]));
      const currMap = new Map(snap.dependencies.map((d) => [`${d.ecosystem}:${d.name}`, d]));

      for (const [key, dep] of currMap) {
        const p = prevMap.get(key);
        if (!p) added++;
        else if (p.version !== dep.version) updated++;
      }
      for (const [key] of prevMap) {
        if (!currMap.has(key)) removed++;
      }
    }

    const directCount = snap.dependencies.filter((d) => d.type === 'direct').length;
    const transitiveCount = snap.dependencies.filter((d) => d.type === 'transitive').length;

    const point: HistoricalDataPoint = {
      date: dateStr,
      timestamp: dateObj.getTime(),
      commitSha: snap.commitSha?.substring(0, 7),
      isReconstructed: snap.isReconstructed,
      totalDependencies: snap.totalDependencies,
      directDependencies: directCount,
      transitiveDependencies: transitiveCount,
      addedDependencies: added,
      removedDependencies: removed,
      updatedDependencies: updated,
    };

    // Add language percentages (defaulting to 0 if not present in this snapshot)
    const langMap = new Map(snap.languages.map((l) => [l.name, l.percentage]));
    for (const langName of allLangs) {
      point[langName] = langMap.get(langName) ?? 0;
    }

    history.push(point);
  }

  // Calculate available ranges based on span between first and last data point
  const firstTime = history[0].timestamp;
  const lastTime = history[history.length - 1].timestamp;
  const spanDays = Math.max(0, (lastTime - firstTime) / (1000 * 60 * 60 * 24));

  const availableRanges: ('7d' | '30d' | '90d' | '6m' | '1y' | 'all')[] = ['all'];
  if (spanDays >= 7) availableRanges.push('7d');
  if (spanDays >= 30) availableRanges.push('30d');
  if (spanDays >= 90) availableRanges.push('90d');
  if (spanDays >= 180) availableRanges.push('6m');
  if (spanDays >= 365) availableRanges.push('1y');

  return { history, availableRanges };
}
