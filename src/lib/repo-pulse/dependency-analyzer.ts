import { Dependency, DependencyStats, DependencyChange } from './types';
import { getAllManifestFiles, getParserForFile } from './parsers';
import { fetchFileContent, fetchRootFiles } from './github-repo';

/**
 * Scans a repository for dependencies by detecting and parsing manifest files.
 */
export async function scanDependencies(owner: string, repo: string): Promise<Dependency[]> {
  const rootFiles = await fetchRootFiles(owner, repo);
  const manifestFiles = getAllManifestFiles();
  const foundManifests = rootFiles.filter(f => manifestFiles.includes(f));

  if (foundManifests.length === 0) return [];

  const results = await Promise.all(
    foundManifests.map(async (filename) => {
      const content = await fetchFileContent(owner, repo, filename);
      if (!content) return [];
      const parser = getParserForFile(filename);
      if (!parser) return [];
      try {
        return parser.parse(content, filename);
      } catch {
        return [];
      }
    })
  );

  const seen = new Set<string>();
  const deps: Dependency[] = [];
  for (const batch of results) {
    for (const dep of batch) {
      const key = `${dep.ecosystem}:${dep.name}`;
      if (!seen.has(key)) {
        seen.add(key);
        deps.push(dep);
      }
    }
  }

  return deps;
}

/**
 * Computes dependency statistics.
 */
export function computeDependencyStats(deps: Dependency[]): DependencyStats {
  const ecosystemMap = new Map<string, number>();
  let direct = 0, dev = 0, peer = 0, optional = 0;

  for (const dep of deps) {
    ecosystemMap.set(dep.ecosystem, (ecosystemMap.get(dep.ecosystem) || 0) + 1);
    switch (dep.type) {
      case 'direct': direct++; break;
      case 'dev': dev++; break;
      case 'peer': peer++; break;
      case 'optional': optional++; break;
    }
  }

  return {
    total: deps.length,
    direct,
    dev,
    peer,
    optional,
    ecosystems: Array.from(ecosystemMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  };
}

/**
 * Compares two sets of dependencies and returns the changes.
 */
export function compareDependencies(
  previous: Dependency[],
  current: Dependency[]
): DependencyChange[] {
  const changes: DependencyChange[] = [];
  const prevMap = new Map(previous.map(d => [`${d.ecosystem}:${d.name}`, d]));
  const currMap = new Map(current.map(d => [`${d.ecosystem}:${d.name}`, d]));

  for (const [key, dep] of currMap) {
    const prev = prevMap.get(key);
    if (!prev) {
      changes.push({ name: dep.name, ecosystem: dep.ecosystem, changeType: 'added', newVersion: dep.version });
    } else if (prev.version !== dep.version) {
      const isUpgrade = dep.version > prev.version;
      changes.push({
        name: dep.name,
        ecosystem: dep.ecosystem,
        changeType: isUpgrade ? 'upgraded' : 'downgraded',
        oldVersion: prev.version,
        newVersion: dep.version,
      });
    } else {
      changes.push({
        name: dep.name,
        ecosystem: dep.ecosystem,
        changeType: 'unchanged',
        oldVersion: prev.version,
        newVersion: dep.version,
      });
    }
  }

  for (const [key, dep] of prevMap) {
    if (!currMap.has(key)) {
      changes.push({ name: dep.name, ecosystem: dep.ecosystem, changeType: 'removed', oldVersion: dep.version });
    }
  }

  return changes.sort((a, b) => {
    const order = { added: 0, removed: 1, upgraded: 2, downgraded: 3, unchanged: 4 };
    return order[a.changeType] - order[b.changeType];
  });
}
