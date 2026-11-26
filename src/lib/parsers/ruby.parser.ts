import type { Dependency } from '../repository/types';

export function parseRubyDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'Gemfile') {
      const lines = content.split('\n');
      let inGroup: Dependency['type'] = 'direct';

      for (const raw of lines) {
        const line = raw.trim();
        if (line.match(/group\s*:(?:development|test)/)) {
          inGroup = 'dev';
          continue;
        }
        if (line === 'end') {
          inGroup = 'direct';
          continue;
        }
        const match = line.match(/gem\s+['"]([^'"]+)['"](?:\s*,\s*['"]([^'"]+)['"])?/);
        if (match) {
          deps.push({
            name: match[1],
            version: match[2]?.replace(/^[~>=<]+\s*/, '') || 'latest',
            ecosystem: 'rubygems',
            type: inGroup,
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    } else if (filename === 'Gemfile.lock') {
      const lines = content.split('\n');
      let inSpecs = false;
      for (const raw of lines) {
        if (raw.trim() === 'specs:') {
          inSpecs = true;
          continue;
        }
        if (inSpecs) {
          if (/^[A-Z]/.test(raw) && !raw.startsWith(' ')) {
            inSpecs = false;
            continue;
          }
          const match = raw.match(/^\s{4}([A-Za-z0-9_.-]+)\s+\(([^)]+)\)/);
          if (match) {
            deps.push({
              name: match[1],
              version: match[2],
              ecosystem: 'rubygems',
              type: 'transitive',
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      }
    }
  } catch {}

  return deps;
}
