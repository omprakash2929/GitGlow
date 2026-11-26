import type { Dependency } from '../repository/types';

export function parseGoDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'go.mod') {
      const requireBlock = content.match(/require\s*\(([\s\S]*?)\)/g);
      if (requireBlock) {
        for (const block of requireBlock) {
          const inner = block.replace(/require\s*\(/, '').replace(/\)$/, '');
          const lines = inner.split('\n');
          for (const raw of lines) {
            const line = raw.trim();
            if (!line || line.startsWith('//')) continue;
            const isIndirect = line.includes('// indirect');
            const match = line.match(/^(\S+)\s+(\S+)/);
            if (match) {
              deps.push({
                name: match[1],
                version: match[2],
                ecosystem: 'go',
                type: isIndirect ? 'transitive' : 'direct',
                manifestPath: filename,
                status: 'active',
              });
            }
          }
        }
      }

      const singleRequires = content.match(/^require\s+([^\s(]+)\s+(\S+)/gm);
      if (singleRequires) {
        for (const line of singleRequires) {
          const match = line.match(/^require\s+([^\s(]+)\s+(\S+)/);
          if (match && match[1] !== '(') {
            deps.push({
              name: match[1],
              version: match[2],
              ecosystem: 'go',
              type: 'direct',
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      }
    } else if (filename === 'go.sum') {
      const seen = new Set<string>();
      const lines = content.split('\n');
      for (const raw of lines) {
        const line = raw.trim();
        if (!line) continue;
        const parts = line.split(/\s+/);
        if (parts.length >= 2) {
          const name = parts[0];
          const version = parts[1].replace(/\/go\.mod$/, '');
          const key = `${name}@${version}`;
          if (!seen.has(key)) {
            seen.add(key);
            deps.push({
              name,
              version,
              ecosystem: 'go',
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
