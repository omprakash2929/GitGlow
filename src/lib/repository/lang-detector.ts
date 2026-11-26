import type { LanguageData } from './types';
import { getLanguageColor } from './lang-colors.ts';

export interface GitTreeEntry {
  path: string;
  type: string;
  size?: number;
}

const IGNORED_DIRS = [
  'node_modules/',
  'vendor/',
  '.git/',
  'dist/',
  'build/',
  '.next/',
  'out/',
  'target/',
  '__pycache__/',
  '.venv/',
  'venv/',
  'coverage/',
  '.idea/',
  '.vscode/',
];

const IGNORED_EXTENSIONS = new Set([
  '.json', '.lock', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf',
  '.md', '.mdx', '.txt', '.rst', '.csv', '.tsv', '.xml', '.svg',
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.bmp', '.pdf',
  '.woff', '.woff2', '.ttf', '.eot', '.otf', '.mp4', '.mp3', '.wav',
  '.zip', '.tar', '.gz', '.bz2', '.7z', '.exe', '.dll', '.so', '.dylib',
  '.map', '.sum', '.mod',
]);

const EXACT_FILENAMES: Record<string, string> = {
  dockerfile: 'Dockerfile',
  makefile: 'Makefile',
  cmakelists: 'CMake',
  gemfile: 'Ruby',
  rakefile: 'Ruby',
  podfile: 'Ruby',
  vagrantfile: 'Ruby',
};

const EXT_TO_LANG: Record<string, string> = {
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript',
  '.mts': 'TypeScript',
  '.cts': 'TypeScript',
  '.js': 'JavaScript',
  '.jsx': 'JavaScript',
  '.mjs': 'JavaScript',
  '.cjs': 'JavaScript',
  '.py': 'Python',
  '.pyw': 'Python',
  '.go': 'Go',
  '.rs': 'Rust',
  '.java': 'Java',
  '.kt': 'Kotlin',
  '.kts': 'Kotlin',
  '.rb': 'Ruby',
  '.php': 'PHP',
  '.c': 'C',
  '.h': 'C',
  '.cpp': 'C++',
  '.cc': 'C++',
  '.cxx': 'C++',
  '.hpp': 'C++',
  '.hxx': 'C++',
  '.cs': 'C#',
  '.swift': 'Swift',
  '.dart': 'Dart',
  '.scala': 'Scala',
  '.sh': 'Shell',
  '.bash': 'Shell',
  '.zsh': 'Shell',
  '.ps1': 'PowerShell',
  '.html': 'HTML',
  '.htm': 'HTML',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.sass': 'SCSS',
  '.less': 'Less',
  '.vue': 'Vue',
  '.svelte': 'Svelte',
  '.ex': 'Elixir',
  '.exs': 'Elixir',
  '.hs': 'Haskell',
  '.clj': 'Clojure',
  '.cljs': 'Clojure',
  '.lua': 'Lua',
  '.r': 'R',
  '.pl': 'Perl',
  '.pm': 'Perl',
  '.jl': 'Julia',
  '.zig': 'Zig',
  '.nim': 'Nim',
  '.ml': 'OCaml',
  '.mli': 'OCaml',
  '.sol': 'Solidity',
  '.sql': 'SQL',
};

/**
 * Detects programming language byte distribution from a GitHub Git Tree response.
 * Mirrors GitHub Linguist filtering (ignores vendor dirs, binaries, minified files, docs).
 */
export function detectLanguagesFromTree(tree: GitTreeEntry[]): LanguageData[] {
  const bytesByLang = new Map<string, number>();

  for (const entry of tree) {
    if (entry.type !== 'blob' || !entry.size || entry.size <= 0) continue;

    const lowerPath = entry.path.toLowerCase();

    // Skip ignored directories
    if (IGNORED_DIRS.some((dir) => lowerPath.includes(dir))) continue;

    const filename = lowerPath.split('/').pop() || '';
    if (!filename) continue;

    // Skip minified / generated bundles
    if (filename.endsWith('.min.js') || filename.endsWith('.min.css') || filename.endsWith('.d.ts')) {
      continue;
    }

    let language: string | undefined;

    if (EXACT_FILENAMES[filename]) {
      language = EXACT_FILENAMES[filename];
    } else {
      const dotIdx = filename.lastIndexOf('.');
      if (dotIdx !== -1) {
        const ext = filename.slice(dotIdx);
        if (IGNORED_EXTENSIONS.has(ext)) continue;
        language = EXT_TO_LANG[ext];
      }
    }

    if (language) {
      bytesByLang.set(language, (bytesByLang.get(language) || 0) + entry.size);
    }
  }

  const totalBytes = Array.from(bytesByLang.values()).reduce((sum, b) => sum + b, 0);
  if (totalBytes === 0) return [];

  const result: LanguageData[] = Array.from(bytesByLang.entries())
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Math.round((bytes / totalBytes) * 10000) / 100,
      color: getLanguageColor(name),
      rank: 0,
    }))
    .sort((a, b) => b.bytes - a.bytes);

  result.forEach((lang, idx) => {
    lang.rank = idx + 1;
  });

  return result;
}
