// Repository Analyzer Types

export interface RepoMetadata {
  owner: string;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  primaryLanguage: string | null;
  createdAt: string;
  lastUpdated: string;
  lastPushed: string;
  defaultBranch: string;
  license: string | null;
  visibility: 'public' | 'private' | 'internal';
  size: number;
  topics: string[];
  isArchived: boolean;
  isFork: boolean;
  hasIssues: boolean;
}

export interface LanguageData {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
  rank: number;
}

export interface LanguageChange {
  language: string;
  changeType: 'growing' | 'declining' | 'new' | 'removed' | 'unchanged';
  oldPercentage?: number;
  newPercentage: number;
  changePoints?: number;
  byteGrowth?: number;
  byteGrowthPercentage?: number;
}

export interface LanguageRanking {
  mostUsed: LanguageData | null;
  secondMostUsed: LanguageData | null;
  fastestGrowing: LanguageChange | null;
  declining: LanguageChange | null;
  newlyIntroduced: LanguageChange | null;
}

export type DependencyType = 'direct' | 'dev' | 'peer' | 'optional' | 'transitive';

export interface Dependency {
  name: string;
  version: string;
  ecosystem: 'npm' | 'pip' | 'go' | 'cargo' | 'maven' | 'composer' | 'rubygems' | string;
  type: DependencyType;
  manifestPath: string;
  latestVersion?: string;
  isOutdated?: boolean;
  status?: 'active' | 'outdated' | 'vulnerable';
}

export interface DependencyChange {
  name: string;
  ecosystem: string;
  changeType: 'added' | 'removed' | 'upgraded' | 'downgraded' | 'unchanged';
  oldVersion?: string;
  newVersion?: string;
  type?: DependencyType;
  manifestPath?: string;
}

export interface DependencyStats {
  total: number;
  direct: number;
  dev: number;
  peer: number;
  optional: number;
  transitive: number;
  ecosystems: { name: string; count: number }[];
  addedCount?: number;
  removedCount?: number;
  updatedCount?: number;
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
  isReconstructed?: boolean;
  languages: LanguageData[];
  dependencies: Dependency[];
  totalLanguages: number;
  totalDependencies: number;
  metadata?: Partial<RepoMetadata>;
}

export interface HistoricalDataPoint {
  date: string;
  timestamp: number;
  commitSha?: string;
  isReconstructed?: boolean;
  totalDependencies?: number;
  directDependencies?: number;
  transitiveDependencies?: number;
  addedDependencies?: number;
  removedDependencies?: number;
  updatedDependencies?: number;
  [language: string]: any; // percentage values per language
}

export interface RepoContributor {
  login: string;
  avatarUrl: string;
  profileUrl: string;
  contributions: number;
  type: string;
  rank: number;
}

export interface RepositoryAnalysis {
  repository: RepoMetadata;
  contributors?: RepoContributor[];
  languages: LanguageData[];
  languageRanking: LanguageRanking;
  languageHistory: HistoricalDataPoint[];
  dependencies: Dependency[];
  dependencyStats: DependencyStats;
  dependencyHistory: HistoricalDataPoint[];
  snapshot: RepoSnapshot;
  previousSnapshot: RepoSnapshot | null;
  changes: {
    dependencyChanges: DependencyChange[];
    languageChanges: LanguageChange[];
  } | null;
  evolutionEvents: EvolutionEvent[];
  techInsights: string[];
  snapshotsCount: number;
  availableRanges: ('7d' | '30d' | '90d' | '6m' | '1y' | 'all')[];
}
