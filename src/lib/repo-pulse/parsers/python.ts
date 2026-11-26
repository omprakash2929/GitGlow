import { Dependency } from '../types';

export function parsePythonDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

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
        });
      }
    }
  } else if (filename === 'pyproject.toml') {
    const depSection = content.match(/\[project\]\s*\n([\s\S]*?)(?:\n\[|$)/);
    if (depSection) {
      const depsMatch = depSection[1].match(/dependencies\s*=\s*\[([\s\S]*?)\]/);
      if (depsMatch) {
        const items = depsMatch[1].match(/"([^"]+)"/g) || [];
        for (const item of items) {
          const clean = item.replace(/"/g, '');
          const match = clean.match(/^([A-Za-z0-9_.-]+)\s*(?:[><=~!]+\s*(.+?))?$/);
          if (match) {
            deps.push({
              name: match[1],
              version: match[2]?.split(',')[0]?.trim() || 'latest',
              ecosystem: 'pip',
              type: 'direct',
              manifestPath: filename,
            });
          }
        }
      }
    }
    const poetrySection = content.match(/\[tool\.poetry\.dependencies\]\s*\n([\s\S]*?)(?:\n\[|$)/);
    if (poetrySection) {
      const lines = poetrySection[1].split('\n');
      for (const line of lines) {
        const match = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*"?([^"\n]+)"?/);
        if (match && match[1] !== 'python') {
          deps.push({
            name: match[1],
            version: match[2].trim(),
            ecosystem: 'pip',
            type: 'direct',
            manifestPath: filename,
          });
        }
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
            });
          }
        }
      }
    }
  }

  return deps;
}
