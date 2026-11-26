import { Dependency } from '../types';
import { parseJavaScriptDeps } from './javascript';
import { parsePythonDeps } from './python';
import { parseGoDeps } from './golang';
import { parseRustDeps } from './rust';
import { parseJavaDeps } from './java';
import { parseRubyDeps } from './ruby';
import { parsePHPDeps } from './php';

export interface ParserInfo {
  ecosystem: string;
  files: string[];
  parse: (content: string, filename: string) => Dependency[];
}

export const PARSERS: ParserInfo[] = [
  { ecosystem: 'npm', files: ['package.json'], parse: parseJavaScriptDeps },
  { ecosystem: 'pip', files: ['requirements.txt', 'pyproject.toml', 'Pipfile'], parse: parsePythonDeps },
  { ecosystem: 'go', files: ['go.mod'], parse: parseGoDeps },
  { ecosystem: 'cargo', files: ['Cargo.toml'], parse: parseRustDeps },
  { ecosystem: 'maven', files: ['pom.xml', 'build.gradle', 'build.gradle.kts'], parse: parseJavaDeps },
  { ecosystem: 'rubygems', files: ['Gemfile'], parse: parseRubyDeps },
  { ecosystem: 'composer', files: ['composer.json'], parse: parsePHPDeps },
];

export function getAllManifestFiles(): string[] {
  const files = new Set<string>();
  for (const parser of PARSERS) {
    for (const f of parser.files) {
      files.add(f);
    }
  }
  return Array.from(files);
}

export function getParserForFile(filename: string): ParserInfo | undefined {
  return PARSERS.find(p => p.files.includes(filename));
}
