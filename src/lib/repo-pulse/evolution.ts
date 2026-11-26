import {
  EvolutionEvent,
  LanguageData,
  LanguageChange,
  Dependency,
  DependencyChange,
  RepoSnapshot,
} from './types';

/**
 * Compares two language snapshots and returns changes.
 */
export function compareLanguages(
  previous: LanguageData[],
  current: LanguageData[]
): LanguageChange[] {
  const changes: LanguageChange[] = [];
  const prevMap = new Map(previous.map(l => [l.name, l]));
  const currMap = new Map(current.map(l => [l.name, l]));

  for (const [name, lang] of currMap) {
    const prev = prevMap.get(name);
    if (!prev) {
      changes.push({ language: name, changeType: 'new', newPercentage: lang.percentage });
    } else {
      const diff = lang.percentage - prev.percentage;
      if (Math.abs(diff) < 0.5) {
        changes.push({
          language: name, changeType: 'unchanged',
          oldPercentage: prev.percentage, newPercentage: lang.percentage, changePoints: diff,
        });
      } else {
        changes.push({
          language: name, changeType: diff > 0 ? 'growing' : 'declining',
          oldPercentage: prev.percentage, newPercentage: lang.percentage,
          changePoints: Math.round(diff * 100) / 100,
        });
      }
    }
  }

  for (const [name, lang] of prevMap) {
    if (!currMap.has(name)) {
      changes.push({
        language: name, changeType: 'removed',
        oldPercentage: lang.percentage, newPercentage: 0, changePoints: -lang.percentage,
      });
    }
  }

  return changes.sort((a, b) => {
    const order = { new: 0, growing: 1, declining: 2, removed: 3, unchanged: 4 };
    return order[a.changeType] - order[b.changeType];
  });
}

/**
 * Generates evolution events from dependency and language changes.
 */
export function generateEvolutionEvents(
  depChanges: DependencyChange[],
  langChanges: LanguageChange[],
  scannedAt: string
): EvolutionEvent[] {
  const events: EvolutionEvent[] = [];
  let id = 0;

  for (const change of langChanges) {
    if (change.changeType === 'unchanged') continue;
    const descriptions: Record<string, string> = {
      new: `${change.language} was detected for the first time (${change.newPercentage}% of codebase)`,
      removed: `${change.language} is no longer detected in the codebase`,
      growing: `${change.language} usage increased by ${change.changePoints?.toFixed(1)} percentage points to ${change.newPercentage}%`,
      declining: `${change.language} usage decreased by ${Math.abs(change.changePoints || 0).toFixed(1)} percentage points to ${change.newPercentage}%`,
    };
    events.push({
      id: `evt-${id++}`, date: scannedAt, type: 'language',
      title: `${change.language} ${change.changeType}`,
      description: descriptions[change.changeType] || '', relatedItem: change.language,
    });
  }

  for (const change of depChanges) {
    if (change.changeType === 'unchanged') continue;
    const descriptions: Record<string, string> = {
      added: `${change.name} (${change.newVersion}) was added to ${change.ecosystem}`,
      removed: `${change.name} (${change.oldVersion}) was removed from ${change.ecosystem}`,
      upgraded: `${change.name} upgraded from ${change.oldVersion} to ${change.newVersion}`,
      downgraded: `${change.name} downgraded from ${change.oldVersion} to ${change.newVersion}`,
    };
    events.push({
      id: `evt-${id++}`, date: scannedAt, type: 'dependency',
      title: `${change.name} ${change.changeType}`,
      description: descriptions[change.changeType] || '', relatedItem: change.name,
    });
  }

  return events;
}

/**
 * Generates technology insights from the current scan.
 */
export function generateTechInsights(
  languages: LanguageData[],
  dependencies: Dependency[],
  depChanges?: DependencyChange[],
  langChanges?: LanguageChange[]
): string[] {
  const insights: string[] = [];

  if (languages.length > 0) {
    insights.push(`Primary language: ${languages[0].name} (${languages[0].percentage}% of codebase)`);
  }
  if (languages.length > 3) {
    insights.push(`Multi-language project with ${languages.length} languages detected`);
  }

  const ecosystems = new Set(dependencies.map(d => d.ecosystem));
  if (ecosystems.size > 1) {
    insights.push(`Uses ${ecosystems.size} package ecosystems: ${Array.from(ecosystems).join(', ')}`);
  }

  if (dependencies.length > 100) {
    insights.push(`Large dependency footprint with ${dependencies.length} total dependencies`);
  } else if (dependencies.length > 0) {
    insights.push(`${dependencies.length} dependencies across ${ecosystems.size} ecosystem(s)`);
  }

  const depNames = new Set(dependencies.map(d => d.name));
  const frameworks: [string, string][] = [
    ['react', 'React'], ['next', 'Next.js'], ['vue', 'Vue.js'],
    ['@angular/core', 'Angular'], ['svelte', 'Svelte'], ['express', 'Express.js'],
    ['fastapi', 'FastAPI'], ['django', 'Django'], ['flask', 'Flask'],
    ['laravel/framework', 'Laravel'],
  ];
  for (const [pkg, name] of frameworks) {
    if (depNames.has(pkg)) insights.push(`Uses ${name} framework`);
  }

  if (depChanges) {
    const added = depChanges.filter(c => c.changeType === 'added').length;
    const removed = depChanges.filter(c => c.changeType === 'removed').length;
    const upgraded = depChanges.filter(c => c.changeType === 'upgraded').length;
    if (added > 0) insights.push(`${added} new dependencies added since last scan`);
    if (removed > 0) insights.push(`${removed} dependencies removed since last scan`);
    if (upgraded > 0) insights.push(`${upgraded} dependencies upgraded since last scan`);
  }

  if (langChanges) {
    const newLangs = langChanges.filter(c => c.changeType === 'new');
    for (const l of newLangs) insights.push(`${l.language} was introduced to the project`);
  }

  return insights;
}

/**
 * Creates a snapshot from current scan data.
 */
export function createSnapshot(
  owner: string,
  repo: string,
  languages: LanguageData[],
  dependencies: Dependency[],
  commitSha?: string | null
): RepoSnapshot {
  return {
    id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    owner, repo,
    scannedAt: new Date().toISOString(),
    commitSha: commitSha || undefined,
    languages, dependencies,
    totalLanguages: languages.length,
    totalDependencies: dependencies.length,
  };
}
