import type { Dependency } from '../repository/types';
import { parseJavaScriptDependencies } from './javascript.parser.ts';
import { parsePythonDependencies } from './python.parser.ts';
import { parseGoDependencies } from './golang.parser.ts';
import { parseRustDependencies } from './rust.parser.ts';
import { parseJavaDependencies } from './java.parser.ts';
import { parsePHPDependencies } from './php.parser.ts';
import { parseRubyDependencies } from './ruby.parser.ts';

export interface ParserDefinition {
  ecosystem: string;
  filenames: string[];
  parse: (content: string, filename: string) => Dependency[];
}

export const PARSER_REGISTRY: ParserDefinition[] = [
  {
    ecosystem: 'npm',
    filenames: ['package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'],
    parse: parseJavaScriptDependencies,
  },
  {
    ecosystem: 'pip',
    filenames: ['requirements.txt', 'pyproject.toml', 'poetry.lock', 'Pipfile', 'Pipfile.lock'],
    parse: parsePythonDependencies,
  },
  {
    ecosystem: 'go',
    filenames: ['go.mod', 'go.sum'],
    parse: parseGoDependencies,
  },
  {
    ecosystem: 'cargo',
    filenames: ['Cargo.toml', 'Cargo.lock'],
    parse: parseRustDependencies,
  },
  {
    ecosystem: 'maven',
    filenames: ['pom.xml', 'build.gradle', 'build.gradle.kts'],
    parse: parseJavaDependencies,
  },
  {
    ecosystem: 'composer',
    filenames: ['composer.json', 'composer.lock'],
    parse: parsePHPDependencies,
  },
  {
    ecosystem: 'rubygems',
    filenames: ['Gemfile', 'Gemfile.lock'],
    parse: parseRubyDependencies,
  },
];

export function getSupportedManifestFiles(): string[] {
  const set = new Set<string>();
  for (const p of PARSER_REGISTRY) {
    for (const f of p.filenames) {
      set.add(f);
    }
  }
  return Array.from(set);
}

export function findParserForFile(filename: string): ParserDefinition | undefined {
  return PARSER_REGISTRY.find((p) => p.filenames.includes(filename));
}
