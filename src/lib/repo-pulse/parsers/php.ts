import { Dependency } from '../types';

export function parsePHPDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];
  try {
    const composer = JSON.parse(content);
    const addDeps = (section: Record<string, string> | undefined, type: Dependency['type']) => {
      if (!section || typeof section !== 'object') return;
      for (const [name, version] of Object.entries(section)) {
        if (name === 'php' || name.startsWith('ext-')) continue;
        if (typeof version === 'string') {
          deps.push({
            name,
            version: version.replace(/^[\^~>=<|]*/g, '').split('|')[0]?.trim() || version,
            ecosystem: 'composer',
            type,
            manifestPath: filename,
          });
        }
      }
    };
    addDeps(composer.require, 'direct');
    addDeps(composer['require-dev'], 'dev');
  } catch {
    // Invalid JSON
  }
  return deps;
}
