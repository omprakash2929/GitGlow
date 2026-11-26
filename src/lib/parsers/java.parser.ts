import type { Dependency } from '../repository/types';

export function parseJavaDependencies(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];

  try {
    if (filename === 'pom.xml') {
      const blocks = content.split(/<\/dependency>/i);
      for (const block of blocks) {
        if (!block.includes('<groupId>')) continue;
        const groupId = block.match(/<groupId>([^<]+)<\/groupId>/i)?.[1]?.trim();
        const artifactId = block.match(/<artifactId>([^<]+)<\/artifactId>/i)?.[1]?.trim();
        const version = block.match(/<version>([^<]+)<\/version>/i)?.[1]?.trim() || 'managed';
        const scope = block.match(/<scope>([^<]+)<\/scope>/i)?.[1]?.trim() || 'compile';

        if (groupId && artifactId) {
          deps.push({
            name: `${groupId}:${artifactId}`,
            version,
            ecosystem: 'maven',
            type: scope === 'test' ? 'dev' : scope === 'provided' ? 'optional' : 'direct',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    } else if (filename === 'build.gradle' || filename === 'build.gradle.kts') {
      const gradleRegex = /(?:implementation|api|compileOnly|runtimeOnly|testImplementation|testRuntimeOnly)\s*[\s(]['"]([^'"]+)['"]/g;
      let match;
      while ((match = gradleRegex.exec(content)) !== null) {
        const parts = match[1].split(':');
        if (parts.length >= 2) {
          const isTest = match[0].includes('test');
          deps.push({
            name: `${parts[0]}:${parts[1]}`,
            version: parts[2] || 'latest',
            ecosystem: 'maven',
            type: isTest ? 'dev' : 'direct',
            manifestPath: filename,
            status: 'active',
          });
        }
      }
    }
  } catch {}

  return deps;
}
