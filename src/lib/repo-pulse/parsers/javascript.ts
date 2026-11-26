import { Dependency } from '../types';

export function parseJavaScriptDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    const pkg = JSON.parse(content);

    const addDeps = (section: Record<string, string> | undefined, type: Dependency['type']) => {
      if (!section || typeof section !== 'object') return;
      for (const [name, version] of Object.entries(section)) {
        if (typeof version === 'string') {
          deps.push({
            name,
            version: version.replace(/^[\^~>=<]*/g, '').trim() || version,
            ecosystem: 'npm',
            type,
            manifestPath: filename,
          });
        }
      }
    };

    addDeps(pkg.dependencies, 'direct');
    addDeps(pkg.devDependencies, 'dev');
    addDeps(pkg.peerDependencies, 'peer');
    addDeps(pkg.optionalDependencies, 'optional');
  } catch {
    // Invalid JSON
  }

  return deps;
}
