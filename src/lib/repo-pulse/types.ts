// RepoPulse Types

export interface RepoMetadata {
  owner: string;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  stars: number;
  forks: number;
  primaryLanguage: string | null;
  lastUpdated: string;
  createdAt: string;
  defaultBranch: string;
  size: number;
  openIssues: number;
  license: string | null;
  topics: string[];
}

export interface LanguageData {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface Dependency {
  name: string;
  version: string;
  ecosystem: string;
  type: 'direct' | 'dev' | 'peer' | 'optional' | 'transitive';
  manifestPath: string;
}

export interface DependencyChange {
  name: string;
  ecosystem: string;
  changeType: 'added' | 'removed' | 'upgraded' | 'downgraded' | 'unchanged';
  oldVersion?: string;
  newVersion?: string;
}

export interface LanguageChange {
  language: string;
  changeType: 'growing' | 'declining' | 'new' | 'removed' | 'unchanged';
  oldPercentage?: number;
  newPercentage: number;
  changePoints?: number;
}

export interface EvolutionEvent {
  id: string;
  date: string;
  type: 'language' | 'dependency' | 'config' | 'security';
  title: string;
  description: string;
  relatedItem?: string;
}

export interface RepoSnapshot {
  id: string;
  owner: string;
  repo: string;
  scannedAt: string;
  commitSha?: string;
  languages: LanguageData[];
  dependencies: Dependency[];
  totalLanguages: number;
  totalDependencies: number;
}

export interface DependencyStats {
  total: number;
  direct: number;
  dev: number;
  peer: number;
  optional: number;
  ecosystems: { name: string; count: number }[];
}

export interface ScanResult {
  repository: RepoMetadata;
  languages: LanguageData[];
  dependencies: Dependency[];
  dependencyStats: DependencyStats;
  snapshot: RepoSnapshot;
  previousSnapshot?: RepoSnapshot | null;
  changes?: {
    dependencyChanges: DependencyChange[];
    languageChanges: LanguageChange[];
  } | null;
  evolutionEvents: EvolutionEvent[];
  techInsights: string[];
}
