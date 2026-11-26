import { Dependency } from '../types';

export function parseRustDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];
  const sections = [
    { regex: /\[dependencies\]\s*\n([\s\S]*?)(?:\n\[|$)/, type: 'direct' as const },
    { regex: /\[dev-dependencies\]\s*\n([\s\S]*?)(?:\n\[|$)/, type: 'dev' as const },
    { regex: /\[build-dependencies\]\s*\n([\s\S]*?)(?:\n\[|$)/, type: 'dev' as const },
  ];
  for (const { regex, type } of sections) {
    const section = content.match(regex);
    if (!section) continue;
    const lines = section[1].split('\n');
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || line.startsWith('[')) break;
      const simpleMatch = line.match(/^([A-Za-z0-9_-]+)\s*=\s*"([^"]+)"/);
      if (simpleMatch) {
        deps.push({ name: simpleMatch[1], version: simpleMatch[2], ecosystem: 'cargo', type, manifestPath: filename });
        continue;
      }
      const tableMatch = line.match(/^([A-Za-z0-9_-]+)\s*=\s*\{.*version\s*=\s*"([^"]+)"/);
      if (tableMatch) {
        deps.push({ name: tableMatch[1], version: tableMatch[2], ecosystem: 'cargo', type, manifestPath: filename });
      }
    }
  }
  return deps;
}
