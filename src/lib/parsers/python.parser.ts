import type { Dependency } from '../repository/types';

export function parsePythonDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'requirements.txt') {
      const lines = content.split('\n');
      for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith('#') || line.startsWith('-')) continue;
        const match = line.match(/^([A-Za-z0-9_.-]+)\s*(?:[><=~!]+\s*(.+?))?(?:\s*;.*)?(?:\s*#.*)?$/);
        if (match) {
          deps.push({
            name: match[1],
            version: match[2]?.split(',')[0]?.trim() || 'latest',
            ecosystem: 'pip',
            type: 'direct',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    } else if (filename === 'pyproject.toml') {
      // Standard [project.dependencies]
      const projectDepSection = content.match(/\[project\]\s*\n([\s\S]*?)(?=(?:\n\s*\[[a-zA-Z0-9_.-]+\]|$))/);
      if (projectDepSection) {
        const depsMatch = projectDepSection[1].match(/dependencies\s*=\s*\[([\s\S]*?\n\s*\])/);
        if (depsMatch) {
          const items = depsMatch[1].match(/"([^"]+)"|'([^']+)'/g) || [];
          for (const item of items) {
            const clean = item.replace(/['"]/g, '');
            const match = clean.match(/^([A-Za-z0-9_.-]+)(?:\[[^\]]*\])?\s*(?:[><=~!]+\s*(.+?))?$/);
            if (match) {
              deps.push({
                name: match[1],
                version: match[2]?.split(',')[0]?.trim() || 'latest',
                ecosystem: 'pip',
                type: 'direct',
                manifestPath: filename,
                status: 'active',
              });
            }
          }
        }
      }

      // Poetry [tool.poetry.dependencies]
      const poetrySection = content.match(/\[tool\.poetry\.dependencies\]\s*\n([\s\S]*?)(?:\n\[|$)/);
      if (poetrySection) {
        const lines = poetrySection[1].split('\n');
        for (const line of lines) {
          const match = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*"?([^"\n]+)"?/);
          if (match && match[1].toLowerCase() !== 'python') {
            deps.push({
              name: match[1],
              version: match[2].replace(/^[~^>=<]/, '').trim() || match[2].trim(),
              ecosystem: 'pip',
              type: 'direct',
              manifestPath: filename,
              status: 'active',
            });
          }
        }
      }
    } else if (filename === 'poetry.lock') {
      // [[package]] blocks in poetry.lock
      const packages = content.split(/\[\[package\]\]/);
      for (const block of packages) {
        const nameMatch = block.match(/name\s*=\s*"([^"]+)"/);
        const versionMatch = block.match(/version\s*=\s*"([^"]+)"/);
        const categoryMatch = block.match(/category\s*=\s*"([^"]+)"/);
        if (nameMatch && versionMatch) {
          deps.push({
            name: nameMatch[1],
            version: versionMatch[1],
            ecosystem: 'pip',
            type: categoryMatch?.[1] === 'dev' ? 'dev' : 'transitive',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    } else if (filename === 'Pipfile') {
      const sections = [
        { regex: /\[packages\]\s*\n([\s\S]*?)(?:\n\[|$)/, type: 'direct' as const },
        { regex: /\[dev-packages\]\s*\n([\s\S]*?)(?:\n\[|$)/, type: 'dev' as const },
      ];
      for (const { regex, type } of sections) {
        const section = content.match(regex);
        if (section) {
          const lines = section[1].split('\n');
          for (const line of lines) {
            const match = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*"?([^"\n]*)"?/);
            if (match) {
              deps.push({
                name: match[1],
                version: match[2]?.replace(/['"*]/g, '').trim() || 'latest',
                ecosystem: 'pip',
                type,
                manifestPath: filename,
                status: 'active',
              });
            }
          }
        }
      }
    } else if (filename === 'Pipfile.lock') {
      const lock = JSON.parse(content);
      const parseGroup = (group: any, type: Dependency['type']) => {
        if (!group || typeof group !== 'object') return;
        for (const [name, meta] of Object.entries<any>(group)) {
          deps.push({
            name,
            version: meta?.version?.replace(/^==/, '') || 'unknown',
            ecosystem: 'pip',
            type,
            manifestPath: filename,
            status: 'active',
          });
        }
      };
      parseGroup(lock.default, 'direct');
      parseGroup(lock.develop, 'dev');
    }
  } catch {
    // Malformed python manifest or lockfile
  }

  return deps;
}
