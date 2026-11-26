import { Dependency } from '../types';

export function parseJavaDeps(content: string, filename: string): Dependency[] {
  const deps: Dependency[] = [];
  if (filename === 'pom.xml') {
    const depRegex = /<dependency>\s*<groupId>([^<]+)<\/groupId>\s*<artifactId>([^<]+)<\/artifactId>(?:\s*<version>([^<]+)<\/version>)?(?:\s*<scope>([^<]+)<\/scope>)?/g;
    let match;
    while ((match = depRegex.exec(content)) !== null) {
      const scope = match[4] || 'compile';
      deps.push({
        name: `${match[1]}:${match[2]}`,
        version: match[3] || 'managed',
        ecosystem: 'maven',
        type: scope === 'test' ? 'dev' : scope === 'provided' ? 'optional' : 'direct',
        manifestPath: filename,
      });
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
        });
      }
    }
  }
  return deps;
}
