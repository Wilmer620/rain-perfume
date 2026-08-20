import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildSource = fs.readFileSync(path.join(root, 'build-final.py'), 'utf8');

test('build-final only writes the homepage when executed directly', () => {
  assert.ok(buildSource.includes('def main():'), 'builder should expose a main function');
  assert.ok(buildSource.includes("if __name__ == '__main__':\n  main()") ||
    buildSource.includes("if __name__ == '__main__':\r\n  main()"),
  'builder should call main only when executed directly');
  const mainStart = buildSource.indexOf('def main():');
  const writeStart = buildSource.indexOf("with open(output_path, 'w'", mainStart);
  const guardStart = buildSource.indexOf("if __name__ == '__main__':", writeStart);
  assert.ok(mainStart >= 0 && writeStart > mainStart && guardStart > writeStart,
    'homepage write should remain inside main and before the direct-execution guard');
});
