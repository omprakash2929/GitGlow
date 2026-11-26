import { Dependency } from '../types';

export function parseGoDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];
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
          });
        }
      }
    }
  }
  const singleRequires = content.match(/^require\s+(\S+)\s+(\S+)/gm);
  if (singleRequires) {
    for (const line of singleRequires) {
      const match = line.match(/^require\s+(\S+)\s+(\S+)/);
      if (match) {
        deps.push({
          name: match[1],
          version: match[2],
          ecosystem: 'go',
          type: 'direct',
          manifestPath: filename,
        });
      }
    }
  }
  return deps;
}
