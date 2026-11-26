import type { Dependency, DependencyStats, DependencyChange } from './types';
import { getSupportedManifestFiles, findParserForFile } from '../parsers/index.ts';
import { fetchRepositoryFileContent, fetchRepositoryRootFiles, fetchRepositorySBOM } from './github.service.ts';

/**
 * Scans a GitHub repository for dependencies by checking supported manifests and lockfiles.
 */
export async function scanRepositoryDependencies(
  owner: string,
  repo: string,
  ref?: string
): Promise<Dependency[]> {
  // Check if GitHub Dependency Graph SBOM is available first
  const sbom = await fetchRepositorySBOM(owner, repo);
  if (sbom && Array.isArray(sbom.packages) && sbom.packages.length > 0) {
    const sbomDeps: Dependency[] = [];
    for (const pkg of sbom.packages) {
      if (!pkg.name || pkg.name === `${owner}/${repo}`) continue;
      const purl = pkg.externalRefs?.find((r: any) => r.referenceType === 'purl')?.referenceLocator || '';
      let ecosystem = 'unknown';
      if (purl.includes('pkg:npm/')) ecosystem = 'npm';
      else if (purl.includes('pkg:pypi/')) ecosystem = 'pip';
      else if (purl.includes('pkg:golang/')) ecosystem = 'go';
      else if (purl.includes('pkg:cargo/')) ecosystem = 'cargo';
      else if (purl.includes('pkg:maven/')) ecosystem = 'maven';
      else if (purl.includes('pkg:composer/')) ecosystem = 'composer';
      else if (purl.includes('pkg:gem/')) ecosystem = 'rubygems';

      sbomDeps.push({
        name: pkg.name,
        version: pkg.versionInfo || 'unknown',
        ecosystem,
        type: 'direct',
        manifestPath: 'github-sbom',
        status: 'active',
      });
    }

    if (sbomDeps.length > 0) {
      return deduplicateDependencies(sbomDeps);
    }
  }

  // Fallback to manifest and lockfile discovery from repository tree
  const rootFiles = await fetchRepositoryRootFiles(owner, repo, ref);
  const supportedManifests = getSupportedManifestFiles();
  const matchedFiles = rootFiles.filter((f) => supportedManifests.includes(f.name));

  if (matchedFiles.length === 0) {
    return [];
  }

  // Fetch and parse each found manifest
  const results = await Promise.all(
    matchedFiles.map(async (file) => {
      const parser = findParserForFile(file.name);
      if (!parser) return [];

      const content = await fetchRepositoryFileContent(owner, repo, file.name, ref);
      if (!content) return [];

      try {
        return parser.parse(content, file.name);
      } catch {
        return [];
      }
    })
  );

  const flat = results.flat();
  return deduplicateDependencies(flat);
}

/**
 * Deduplicates dependencies by ecosystem and name, prioritizing direct/dev manifests over lockfiles.
 */
export function deduplicateDependencies(deps: Dependency[]): Dependency[] {
  const map = new Map<string, Dependency>();

  for (const dep of deps) {
    const key = `${dep.ecosystem}:${dep.name.toLowerCase()}`;
    const existing = map.get(key);

    if (!existing) {
      map.set(key, dep);
    } else {
      // Prioritize direct types over transitive lockfile entries
      if (existing.type === 'transitive' && dep.type !== 'transitive') {
        map.set(key, dep);
      } else if (existing.version === 'latest' && dep.version !== 'latest') {
        map.set(key, dep);
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Computes dependency summary statistics.
 */
export function computeDependencyStatistics(
  deps: Dependency[],
  changes?: DependencyChange[]
): DependencyStats {
  const ecosystemMap = new Map<string, number>();
  let direct = 0;
  let dev = 0;
  let peer = 0;
  let optional = 0;
  let transitive = 0;

  for (const dep of deps) {
    ecosystemMap.set(dep.ecosystem, (ecosystemMap.get(dep.ecosystem) || 0) + 1);
    switch (dep.type) {
      case 'direct':
        direct++;
        break;
      case 'dev':
        dev++;
        break;
      case 'peer':
        peer++;
        break;
      case 'optional':
        optional++;
        break;
      case 'transitive':
        transitive++;
        break;
    }
  }

  let addedCount = 0;
  let removedCount = 0;
  let updatedCount = 0;

  if (changes) {
    for (const c of changes) {
      if (c.changeType === 'added') addedCount++;
      else if (c.changeType === 'removed') removedCount++;
      else if (c.changeType === 'upgraded' || c.changeType === 'downgraded') updatedCount++;
    }
  }

  return {
    total: deps.length,
    direct,
    dev,
    peer,
    optional,
    transitive,
    ecosystems: Array.from(ecosystemMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    addedCount,
    removedCount,
    updatedCount,
  };
}

/**
 * Compares two snapshots of dependencies.
 */
export function compareDependencySnapshots(
  previous: Dependency[],
  current: Dependency[]
): DependencyChange[] {
  const changes: DependencyChange[] = [];
  const prevMap = new Map(previous.map((d) => [`${d.ecosystem}:${d.name.toLowerCase()}`, d]));
  const currMap = new Map(current.map((d) => [`${d.ecosystem}:${d.name.toLowerCase()}`, d]));

  for (const [key, curr] of currMap) {
    const prev = prevMap.get(key);
    if (!prev) {
      changes.push({
        name: curr.name,
        ecosystem: curr.ecosystem,
        changeType: 'added',
        newVersion: curr.version,
        type: curr.type,
        manifestPath: curr.manifestPath,
      });
    } else if (prev.version !== curr.version && prev.version !== 'unknown' && curr.version !== 'unknown') {
      const isUp = curr.version > prev.version;
      changes.push({
        name: curr.name,
        ecosystem: curr.ecosystem,
        changeType: isUp ? 'upgraded' : 'downgraded',
        oldVersion: prev.version,
        newVersion: curr.version,
        type: curr.type,
        manifestPath: curr.manifestPath,
      });
    } else {
      changes.push({
        name: curr.name,
        ecosystem: curr.ecosystem,
        changeType: 'unchanged',
        oldVersion: prev.version,
        newVersion: curr.version,
        type: curr.type,
        manifestPath: curr.manifestPath,
      });
    }
  }

  for (const [key, prev] of prevMap) {
    if (!currMap.has(key)) {
      changes.push({
        name: prev.name,
        ecosystem: prev.ecosystem,
        changeType: 'removed',
        oldVersion: prev.version,
        type: prev.type,
        manifestPath: prev.manifestPath,
      });
    }
  }

  const order = { added: 0, removed: 1, upgraded: 2, downgraded: 3, unchanged: 4 };
  return changes.sort((a, b) => order[a.changeType] - order[b.changeType]);
}
