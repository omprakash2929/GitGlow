import { Dependency } from '../types';

export function parseRubyDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];
  const lines = content.split('\n');
  let inGroup: Dependency['type'] = 'direct';
  for (const raw of lines) {
    const line = raw.trim();
    if (line.match(/group\s*:(?:development|test)/)) { inGroup = 'dev'; continue; }
    if (line === 'end') { inGroup = 'direct'; continue; }
    const match = line.match(/gem\s+['"]([^'"]+)['"](?:\s*,\s*['"]([^'"]+)['"])?/);
    if (match) {
      deps.push({
        name: match[1],
        version: match[2]?.replace(/^[~>=<]+\s*/, '') || 'latest',
        ecosystem: 'rubygems',
        type: inGroup,
        manifestPath: filename,
      });
    }
  }
  return deps;
}
