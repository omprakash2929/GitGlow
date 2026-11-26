import type {
  EvolutionEvent,
  LanguageData,
  LanguageChange,
  Dependency,
  DependencyChange,
  RepoMetadata,
} from './types';

/**
 * Generates structured evolution events from dependency and language changes.
 */
export function generateEvolutionEvents(
  depChanges: DependencyChange[],
  langChanges: LanguageChange[],
  scannedAt: string
): EvolutionEvent[] {
  const events: EvolutionEvent[] = [];
  let counter = 1;

  for (const change of langChanges) {
    if (change.changeType === 'unchanged') continue;

    if (change.changeType === 'new') {
      events.push({
        id: `evt-lang-${counter++}`,
        date: scannedAt,
        type: 'language',
        title: `${change.language} Introduced`,
        description: `${change.language} was detected in the codebase for the first time (${change.newPercentage}% of total code).`,
        relatedItem: change.language,
      });
    } else if (change.changeType === 'growing') {
      events.push({
        id: `evt-lang-${counter++}`,
        date: scannedAt,
        type: 'language',
        title: `${change.language} Usage Increased`,
        description: `${change.language} grew by ${change.changePoints?.toFixed(1)} percentage points to ${change.newPercentage}% of codebase.`,
        relatedItem: change.language,
      });
    } else if (change.changeType === 'declining') {
      events.push({
        id: `evt-lang-${counter++}`,
        date: scannedAt,
        type: 'language',
        title: `${change.language} Share Decreased`,
        description: `${change.language} dropped by ${Math.abs(change.changePoints || 0).toFixed(1)} percentage points to ${change.newPercentage}%.`,
        relatedItem: change.language,
      });
    } else if (change.changeType === 'removed') {
      events.push({
        id: `evt-lang-${counter++}`,
        date: scannedAt,
        type: 'language',
        title: `${change.language} Removed`,
        description: `${change.language} is no longer detected in the repository codebase.`,
        relatedItem: change.language,
      });
    }
  }

  for (const change of depChanges) {
    if (change.changeType === 'unchanged') continue;

    if (change.changeType === 'added') {
      events.push({
        id: `evt-dep-${counter++}`,
        date: scannedAt,
        type: 'dependency',
        title: `Package Added: ${change.name}`,
        description: `${change.name} (${change.newVersion}) was added to ${change.ecosystem.toUpperCase()} manifest (${change.manifestPath || 'root'}).`,
        relatedItem: change.name,
      });
    } else if (change.changeType === 'removed') {
      events.push({
        id: `evt-dep-${counter++}`,
        date: scannedAt,
        type: 'dependency',
        title: `Package Removed: ${change.name}`,
        description: `${change.name} (${change.oldVersion}) was removed from ${change.ecosystem.toUpperCase()}.`,
        relatedItem: change.name,
      });
    } else if (change.changeType === 'upgraded') {
      events.push({
        id: `evt-dep-${counter++}`,
        date: scannedAt,
        type: 'dependency',
        title: `Upgraded: ${change.name}`,
        description: `Version upgraded from ${change.oldVersion} to ${change.newVersion}.`,
        relatedItem: change.name,
      });
    } else if (change.changeType === 'downgraded') {
      events.push({
        id: `evt-dep-${counter++}`,
        date: scannedAt,
        type: 'dependency',
        title: `Downgraded: ${change.name}`,
        description: `Version rolled back from ${change.oldVersion} to ${change.newVersion}.`,
        relatedItem: change.name,
      });
    }
  }

  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Generates verified, fact-based technology insights without speculation.
 */
export function generateRepositoryInsights(
  metadata: RepoMetadata,
  languages: LanguageData[],
  dependencies: Dependency[],
  depChanges?: DependencyChange[],
  langChanges?: LanguageChange[]
): string[] {
  const insights: string[] = [];

  // Primary language insight
  if (languages.length > 0) {
    insights.push(
      `${languages[0].name} is currently the primary programming language, comprising ${languages[0].percentage}% of the codebase.`
    );
  }

  // Multi-language composition
  if (languages.length > 1) {
    const second = languages[1];
    insights.push(
      `Second most used language is ${second.name} (${second.percentage}%), across ${languages.length} detected languages.`
    );
  }

  // Ecosystem insights
  const ecosystems = Array.from(new Set(dependencies.map((d) => d.ecosystem.toUpperCase()))).sort();
  if (ecosystems.length > 1) {
    insights.push(
      `Multi-ecosystem project leveraging ${ecosystems.length} package managers: ${ecosystems.join(', ')}.`
    );
  } else if (ecosystems.length === 1) {
    insights.push(`Standardized on the ${ecosystems[0]} package ecosystem.`);
  }

  // Framework detection from real package names
  const depNameSet = new Set(dependencies.map((d) => d.name.toLowerCase()));
  const knownFrameworks: [string, string][] = [
    ['react', 'React'],
    ['next', 'Next.js'],
    ['vue', 'Vue.js'],
    ['@angular/core', 'Angular'],
    ['svelte', 'Svelte'],
    ['tailwindcss', 'Tailwind CSS'],
    ['express', 'Express.js'],
    ['fastapi', 'FastAPI'],
    ['django', 'Django'],
    ['flask', 'Flask'],
    ['tokio', 'Tokio async runtime'],
    ['gin-gonic/gin', 'Gin Web Framework'],
  ];

  for (const [pkg, name] of knownFrameworks) {
    if (depNameSet.has(pkg)) {
      insights.push(`Built with ${name}.`);
    }
  }

  // Dependency changes since last snapshot
  if (depChanges && depChanges.length > 0) {
    const added = depChanges.filter((c) => c.changeType === 'added').length;
    const removed = depChanges.filter((c) => c.changeType === 'removed').length;
    const upgraded = depChanges.filter((c) => c.changeType === 'upgraded').length;

    if (added > 0) {
      insights.push(`${added} new package dependencies were introduced since the previous snapshot.`);
    }
    if (removed > 0) {
      insights.push(`${removed} dependencies were pruned or removed.`);
    }
    if (upgraded > 0) {
      insights.push(`${upgraded} dependencies were upgraded to newer versions.`);
    }
  }

  // Language changes
  if (langChanges && langChanges.length > 0) {
    const growing = langChanges.filter((c) => c.changeType === 'growing');
    if (growing.length > 0 && (growing[0].changePoints || 0) > 0) {
      insights.push(
        `${growing[0].language} demonstrated the fastest growth, increasing by ${growing[0].changePoints?.toFixed(1)} percentage points.`
      );
    }
    const newLangs = langChanges.filter((c) => c.changeType === 'new');
    for (const l of newLangs) {
      insights.push(`${l.language} was introduced as a new language to the codebase.`);
    }
  }

  // Star & community scale
  if (metadata.stars > 1000) {
    insights.push(
      `Active open-source community with ${metadata.stars.toLocaleString('en-US')} stars and ${metadata.forks.toLocaleString('en-US')} forks.`
    );
  }

  return insights;
}
