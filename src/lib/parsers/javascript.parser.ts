import type { Dependency } from '../repository/types';

export function parseJavaScriptDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'package.json') {
      const pkg = JSON.parse(content);

      const addGroup = (section: any, type: Dependency['type']) => {
        if (!section || typeof section !== 'object') return;
        for (const [name, rawVersion] of Object.entries(section)) {
          if (typeof rawVersion === 'string') {
            const cleanVersion = rawVersion.replace(/^[\^~>=<*]/g, '').trim() || rawVersion;
            deps.push({
              name,
              version: cleanVersion,
              ecosystem: 'npm',
              type,
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      };

      addGroup(pkg.dependencies, 'direct');
      addGroup(pkg.devDependencies, 'dev');
      addGroup(pkg.peerDependencies, 'peer');
      addGroup(pkg.optionalDependencies, 'optional');
    } else if (filename === 'package-lock.json') {
      const lock = JSON.parse(content);
      if (lock.packages) {
        for (const [path, pkg] of Object.entries<any>(lock.packages)) {
          if (!path || path === '') continue; // root
          const name = path.replace(/^node_modules\//, '');
          if (!name || name.includes('node_modules')) continue; // only top-level
          deps.push({
            name,
            version: pkg.version || 'unknown',
            ecosystem: 'npm',
            type: pkg.dev ? 'dev' : 'transitive',
            manifestPath: filename,
            status: 'active',
          });
        }
      } else if (lock.dependencies) {
        for (const [name, pkg] of Object.entries<any>(lock.dependencies)) {
          deps.push({
            name,
            version: pkg.version || 'unknown',
            ecosystem: 'npm',
            type: pkg.dev ? 'dev' : 'transitive',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    } else if (filename === 'yarn.lock') {
      // Yarn lockfile v1 or v2 format
      const blocks = content.split(/\n(?=[^\s#])/);
      for (const block of blocks) {
        const lines = block.trim().split('\n');
        const header = lines[0]?.trim();
        if (!header || header.startsWith('#')) continue;

        const nameMatch = header.match(/^"?(@?[^@\s",:]+)/);
        const versionLine = lines.find((l) => l.trim().startsWith('version '));
        const versionMatch = versionLine?.match(/version\s+"?([^"\s]+)"?/);

        if (nameMatch && versionMatch) {
          deps.push({
            name: nameMatch[1],
            version: versionMatch[1],
            ecosystem: 'npm',
            type: 'transitive',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    } else if (filename === 'pnpm-lock.yaml') {
      // Pnpm lockfile: packages section
      const lines = content.split('\n');
      let inPackages = false;
      for (const raw of lines) {
        if (raw.startsWith('packages:')) {
          inPackages = true;
          continue;
        }
        if (inPackages) {
          if (/^[a-zA-Z]/.test(raw) && !raw.startsWith(' ')) {
            inPackages = false;
            continue;
          }
          const match = raw.match(/^\s+['"]?(\/|@?[^@:]+)@([0-9][^'":()]+)/);
          if (match) {
            const name = match[1].replace(/^\//, '');
            const version = match[2];
            deps.push({
              name,
              version,
              ecosystem: 'npm',
              type: 'transitive',
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      }
    }
  } catch {
    // Malformed manifest or lockfile
  }

  return deps;
}
