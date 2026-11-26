import type { Dependency } from '../repository/types';

export function parseRustDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'Cargo.toml') {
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
          if (!line || line.startsWith('#') || line.startsWith('[')) continue;
          const simpleMatch = line.match(/^([A-Za-z0-9_-]+)\s*=\s*"([^"]+)"/);
          if (simpleMatch) {
            deps.push({
              name: simpleMatch[1],
              version: simpleMatch[2],
              ecosystem: 'cargo',
              type,
              manifestPath: filename,
              status: 'active',
            });
            continue;
          }
          const tableMatch = line.match(/^([A-Za-z0-9_-]+)\s*=\s*\{.*version\s*=\s*"([^"]+)".*\}/);
          if (tableMatch) {
            deps.push({
              name: tableMatch[1],
              version: tableMatch[2],
              ecosystem: 'cargo',
              type,
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      }
    } else if (filename === 'Cargo.lock') {
      const packages = content.split(/\[\[package\]\]/);
      for (const block of packages) {
        const nameMatch = block.match(/name\s*=\s*"([^"]+)"/);
        const versionMatch = block.match(/version\s*=\s*"([^"]+)"/);
        if (nameMatch && versionMatch) {
          deps.push({
            name: nameMatch[1],
            version: versionMatch[1],
            ecosystem: 'cargo',
            type: 'transitive',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    }
  } catch {}

  return deps;
}
