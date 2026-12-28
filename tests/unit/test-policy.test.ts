/** Enforces the parts of TESTING.md a machine can check, so weakening a rule fails the build. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
const testFiles = ['src', 'tests'].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(test|spec)\.ts$/.test(f))
    .map((f) => join(dir, f)),
);

const DISABLED = /\b(?:it|test|describe)(?:\.\w+)*\.(?:skip|skipIf|runIf|only|todo|fixme|fail|fails)\b|\bx(?:it|test|describe)\(/;
const COVERAGE_OPT_OUT = /(?:v8|c8|istanbul) ignore/;

describe('tests cannot be switched off', () => {
  it('recognises disabled tests', () => {
    const disabled = ['it', 'test', 'describe'].flatMap((fn) => ['skip', 'only', 'todo', 'fixme', 'fails'].map((m) => `${fn}.${m}(`));
    for (const code of [...disabled, `test.describe.${'skip'}(`, `x${'it'}(`]) expect(code).toMatch(DISABLED);
    for (const code of ['it(', 'it.each([', 'test.describe(', 'exit(']) expect(code).not.toMatch(DISABLED);
  });

  it('finds the test files', () => expect(testFiles.length).toBeGreaterThanOrEqual(6));

  it.each(testFiles)('%s has no skipped, focused or expected-to-fail tests', (file) => {
    expect(read(file).split('\n').filter((line) => DISABLED.test(line))).toEqual([]);
  });

  it('src/lib has no coverage opt-outs', () => {
    const files = readdirSync('src/lib').map((f) => join('src/lib', f));
    expect(files.filter((f) => COVERAGE_OPT_OUT.test(read(f)))).toEqual([]);
  });
});

describe('CI runs every mandatory check', () => {
  const ci = read('.github/workflows/ci.yml');
  const deploy = read('.github/workflows/deploy.yml');

  it.each([
    'npm ci',
    'npm audit --audit-level=moderate',
    'npm run check',
    'npm run test:unit',
    'npm run build',
    'npm run test:integration',
    'npm run test:e2e',
  ])('%s', (command) => {
    // Anchored to the end of the line, so nothing like "|| true" can follow.
    expect(ci.split('\n').some((line) => line.trim().replace(/^- /, '') === `run: ${command}`)).toBe(true);
  });

  it('reviews new dependencies on pull requests', () => {
    expect(ci).toMatch(/actions\/dependency-review-action@/);
    expect(ci).toContain('fail-on-severity: moderate');
  });

  it('never ignores a failure', () => {
    for (const workflow of [ci, deploy]) expect(workflow).not.toMatch(/continue-on-error|\|\| true|--force|--legacy-peer-deps/);
  });

  it('deploys only what passed CI', () => {
    expect(deploy).toMatch(/\n {2}test:\n {4}uses: \.\/\.github\/workflows\/ci\.yml\n/);
    expect(deploy).toMatch(/\n {2}package:\n {4}needs: test\n/);
    expect(deploy).toMatch(/\n {2}deploy:\n {4}needs: package\n/);
  });
});
