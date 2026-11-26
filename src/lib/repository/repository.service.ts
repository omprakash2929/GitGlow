import {
  RepositoryAnalysis,
  RepoSnapshot,
  DependencyChange,
  LanguageChange,
  EvolutionEvent,
} from './types';
import {
  fetchRepositoryMetadata,
  fetchRepositoryLanguages,
  fetchRepositoryCommits,
  fetchRepositoryContributors,
} from './github.service';
import { calculateLanguageChanges, computeLanguageRanking } from './language.service';
import {
  scanRepositoryDependencies,
  computeDependencyStatistics,
  compareDependencySnapshots,
} from './dependency.service';
import {
  getStoredSnapshots,
  saveStoredSnapshot,
  clearReconstructedSnapshots,
} from './storage';
import {
  buildSnapshot,
  reconstructHistoryFromCommits,
  buildHistoricalSeries,
} from './snapshot.service';
import { generateEvolutionEvents, generateRepositoryInsights } from './evolution.service';

/**
 * Orchestrates a complete repository analysis, utilizing stored snapshots and
 * capturing a new snapshot when appropriate or requested.
 */
export async function analyzeRepository(
  owner: string,
  repo: string,
  options: { forceScan?: boolean } = {}
): Promise<RepositoryAnalysis> {
  const { forceScan = false } = options;

  // 1. Fetch live repository metadata, languages, commits, and top 15 contributors in parallel
  const [metadata, currentLanguages, commits, contributors] = await Promise.all([
    fetchRepositoryMetadata(owner, repo),
    fetchRepositoryLanguages(owner, repo),
    fetchRepositoryCommits(owner, repo, 10),
    fetchRepositoryContributors(owner, repo, 15),
  ]);

  const latestCommitSha = commits[0]?.sha;

  // 2. Fetch existing snapshots from storage
  let storedSnapshots = await getStoredSnapshots(owner, repo);
  const previousSnapshot = storedSnapshots.length > 0 ? storedSnapshots[storedSnapshots.length - 1] : null;

  // 3. Scan dependencies
  const currentDependencies = await scanRepositoryDependencies(owner, repo, latestCommitSha);

  // 4. Check if a new snapshot is needed
  // Avoid duplicate snapshots if commit SHA has not changed unless forced
  const isDuplicateCommit =
    !forceScan &&
    previousSnapshot &&
    latestCommitSha &&
    previousSnapshot.commitSha === latestCommitSha;

  let currentSnapshot: RepoSnapshot;

  if (isDuplicateCommit && previousSnapshot) {
    currentSnapshot = previousSnapshot;
  } else {
    currentSnapshot = buildSnapshot(
      owner,
      repo,
      latestCommitSha,
      metadata,
      currentLanguages,
      currentDependencies,
      false,
      new Date().toISOString()
    );
    await saveStoredSnapshot(currentSnapshot);
    storedSnapshots = await getStoredSnapshots(owner, repo);
  }

  // 5. Reconstruct history from Git Trees API if fewer than 2 snapshots exist,
  // if forceScan is requested, or if existing reconstructed snapshots are flat/stale
  const reconstructedSnaps = storedSnapshots.filter((s) => s.isReconstructed);
  const currentSignature = currentLanguages.map((l) => `${l.name}:${l.percentage}`).join('|');
  const hasStaleReconstructed =
    reconstructedSnaps.length > 0 &&
    reconstructedSnaps.every(
      (s) => s.languages.map((l) => `${l.name}:${l.percentage}`).join('|') === currentSignature
    );

  if (storedSnapshots.length < 2 || forceScan || hasStaleReconstructed) {
    try {
      if (reconstructedSnaps.length > 0) {
        await clearReconstructedSnapshots(owner, repo);
      }
      const reconstructed = await reconstructHistoryFromCommits(
        owner,
        repo,
        metadata,
        currentLanguages,
        currentDependencies
      );
      if (reconstructed.length > 0) {
        for (const r of reconstructed) {
          await saveStoredSnapshot(r);
        }
      }
      storedSnapshots = await getStoredSnapshots(owner, repo);
    } catch {}
  }

  // 6. Compare with previous snapshot (if one exists before current)
  const prevToCompare =
    storedSnapshots.length > 1
      ? storedSnapshots[storedSnapshots.length - 2]
      : null;

  let dependencyChanges: DependencyChange[] = [];
  let languageChanges: LanguageChange[] = [];

  if (prevToCompare) {
    dependencyChanges = compareDependencySnapshots(
      prevToCompare.dependencies,
      currentSnapshot.dependencies
    );
    languageChanges = calculateLanguageChanges(
      prevToCompare.languages,
      currentSnapshot.languages
    );
  }

  // 7. Compute statistics & rankings
  const dependencyStats = computeDependencyStatistics(currentSnapshot.dependencies, dependencyChanges);
  const languageRanking = computeLanguageRanking(currentSnapshot.languages, languageChanges);

  // 8. Generate chronological evolution events
  const evolutionEvents = generateEvolutionEvents(
    dependencyChanges,
    languageChanges,
    currentSnapshot.scannedAt
  );

  // 9. Generate technology insights
  const techInsights = generateRepositoryInsights(
    metadata,
    currentSnapshot.languages,
    currentSnapshot.dependencies,
    dependencyChanges,
    languageChanges
  );

  // 10. Build historical series for charts
  const { history, availableRanges } = buildHistoricalSeries(storedSnapshots);

  return {
    repository: metadata,
    contributors,
    languages: currentSnapshot.languages,
    languageRanking,
    languageHistory: history,
    dependencies: currentSnapshot.dependencies,
    dependencyStats,
    dependencyHistory: history,
    snapshot: currentSnapshot,
    previousSnapshot: prevToCompare,
    changes: prevToCompare
      ? {
          dependencyChanges,
          languageChanges,
        }
      : null,
    evolutionEvents,
    techInsights,
    snapshotsCount: storedSnapshots.length,
    availableRanges,
  };
}
