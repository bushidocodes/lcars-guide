import launch from '../.claude/launch.json';
import ci from '../.github/workflows/ci.yml?raw';
import deploy from '../.github/workflows/deploy.yml?raw';
import nodeVersion from '../.node-version?raw';
import claude from '../CLAUDE.md?raw';
import license from '../LICENSE?raw';
import pkg from '../package.json';
import lockfile from '../pnpm-lock.yaml?raw';
import readme from '../README.md?raw';

function lockfileNodeEngine(source: string, name: string): string {
  const match = source.match(
    new RegExp(
      `^  ${name}@\\d+\\.\\d+\\.\\d+:\\n(?:    .+\\n)*?    engines: \\{node: ([^}\\n]+)\\}`,
      'm'
    )
  );
  if (!match) {
    throw new Error(`no node engines for ${name} in pnpm-lock.yaml`);
  }
  return match[1];
}

function parseVersion(version: string): [number, number, number] {
  const [major = 0, minor = 0, patch = 0] = version
    .split('.')
    .map((part) => Number(part));
  return [major, minor, patch];
}

function compare(
  left: [number, number, number],
  right: [number, number, number]
): number {
  for (let i = 0; i < 3; i++) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return 0;
}

/** Covers the `^` and `>=` clauses this repo's engines field uses. */
function satisfies(version: string, range: string): boolean {
  const current = parseVersion(version);
  return range.split('||').some((part) => {
    const clause = part.trim();
    if (clause.startsWith('^')) {
      const min = parseVersion(clause.slice(1));
      const nextMajor: [number, number, number] = [min[0] + 1, 0, 0];
      return compare(current, min) >= 0 && compare(current, nextMajor) < 0;
    }
    if (clause.startsWith('>=')) {
      return compare(current, parseVersion(clause.slice(2).trim())) >= 0;
    }
    throw new Error(`unsupported range clause: ${clause}`);
  });
}

const REJECTED_NODE_VERSIONS = [
  '20.19.5',
  '21.7.3',
  '22.22.1',
  '23.11.0',
  '24.14.9',
  '25.2.1',
];

const ACCEPTED_NODE_VERSIONS = ['22.22.2', '22.23.4', '24.15.0', '26.0.0'];

describe('documented setup matches the toolchain', () => {
  // jsdom is the strictest engines range pnpm install enforces.
  const jsdomRange = lockfileNodeEngine(lockfile, 'jsdom');
  const vitestRange = lockfileNodeEngine(lockfile, 'vitest');

  it('declares the Node range engine-strict install accepts', () => {
    expect(pkg.packageManager).toMatch(/^pnpm@/);
    expect(jsdomRange).toBe('^22.22.2 || ^24.15.0 || >=26.0.0');
    expect(pkg.engines.node).toBe(jsdomRange);

    for (const version of REJECTED_NODE_VERSIONS) {
      expect(satisfies(version, jsdomRange)).toBe(false);
      expect(satisfies(version, pkg.engines.node)).toBe(false);
    }
    for (const version of ACCEPTED_NODE_VERSIONS) {
      expect(satisfies(version, pkg.engines.node)).toBe(true);
      expect(satisfies(version, vitestRange)).toBe(true);
    }
  });

  it('tells people to use pnpm and that Node range', () => {
    expect(readme).toContain(pkg.engines.node);
    expect(readme).toContain('engine-strict=true');
    expect(readme).toContain('pnpm install');
    expect(readme).toContain('pnpm run dev');
    expect(readme).not.toMatch(/(^|\s)npm (install|run)\b/);
    expect(readme).not.toMatch(/Node\.js\s+20/);

    expect(claude).toContain('pnpm install');
    expect(claude).toContain('pnpm run dev');
    expect(claude).toContain('pnpm run lint');
    expect(claude).not.toMatch(/(^|\s)npm (install|run)\b/);

    expect(launch.configurations[0]?.runtimeExecutable).toBe('pnpm');
    expect(launch.configurations[0]?.runtimeArgs).toEqual(['run', 'dev']);
  });

  it('pins Node 24, matching CI', () => {
    expect(nodeVersion.trim()).toBe('24');
    expect(ci).toMatch(/node-version:\s*24\b/);
    expect(deploy).toMatch(/node-version:\s*24\b/);
  });

  it('describes one shared episodes query, filtered per season', () => {
    expect(claude).toContain("['episodes']");
    expect(claude).not.toContain("['episodes', seasonId]");
    expect(claude).not.toMatch(/cached per season/i);
  });

  it('matches the MIT license and does not point main at a missing file', () => {
    expect(license).toMatch(/^MIT License/);
    expect(pkg.license).toBe('MIT');
    expect(pkg).not.toHaveProperty('main');
  });
});
