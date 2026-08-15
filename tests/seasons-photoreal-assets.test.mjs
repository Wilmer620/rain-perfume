import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const assetRoot = join(root, 'gallery', 'seasons', 'assets', 'ingredients');
const manifest = JSON.parse(readFileSync(join(assetRoot, 'manifest.json'), 'utf8'));

test('manifest exposes exactly 28 uniquely addressable assets', () => {
  assert.equal(manifest.version, 1);
  assert.equal(manifest.assets.length, 28);
  assert.equal(new Set(manifest.assets.map(({ id }) => id)).size, 28);
  assert.equal(new Set(manifest.assets.map(({ filename }) => filename)).size, 28);
});

test('manifest season counts match the approved asset library', () => {
  const counts = Object.fromEntries(['spring', 'summer', 'autumn', 'winter', 'collection'].map((season) => [season, manifest.assets.filter((asset) => asset.season === season).length]));
  assert.deepEqual(counts, { spring: 6, summer: 7, autumn: 7, winter: 6, collection: 2 });
});

test('Summer uses whole and sliced fig and contains no removed top notes', () => {
  const summer = manifest.assets.filter((asset) => asset.season === 'summer');
  assert.ok(summer.some(({ id }) => id === 'summer-fig-whole'));
  assert.ok(summer.some(({ id, hero }) => id === 'summer-fig-half' && hero));
  assert.doesNotMatch(JSON.stringify(summer), /mint|citrus|薄荷|柑橘/i);
});

test('all manifest PNG files are present', () => {
  const missing = manifest.assets.map(({ filename }) => filename).filter((filename) => !existsSync(join(assetRoot, filename)));
  assert.deepEqual(missing, [], `missing ${missing.length} photoreal assets:\n${missing.join('\n')}`);
});
