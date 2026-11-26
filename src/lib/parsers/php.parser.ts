import type { Dependency } from '../repository/types';

export function parsePHPDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'composer.json') {
      const composer = JSON.parse(content);
      const addDeps = (section: any, type: Dependency['type']) => {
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
              status: 'active',
            });
          }
        }
      };
      addDeps(composer.require, 'direct');
      addDeps(composer['require-dev'], 'dev');
    } else if (filename === 'composer.lock') {
      const lock = JSON.parse(content);
      const parseList = (packages: any[], type: Dependency['type']) => {
        if (!Array.isArray(packages)) return;
        for (const pkg of packages) {
          if (pkg.name && typeof pkg.name === 'string') {
            deps.push({
              name: pkg.name,
              version: pkg.version?.replace(/^v/, '') || 'unknown',
              ecosystem: 'composer',
              type,
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      };
      parseList(lock.packages, 'transitive');
      parseList(lock['packages-dev'], 'dev');
    }
  } catch {}

  return deps;
}
