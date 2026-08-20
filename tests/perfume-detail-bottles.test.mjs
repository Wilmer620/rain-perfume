import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildSource = fs.readFileSync(path.join(root, 'build-final.py'), 'utf8');
const generatorSource = fs.readFileSync(path.join(root, 'regen_detail.py'), 'utf8');
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mapMatch = homepage.match(/<script id="perfumeBottleMap" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(mapMatch, 'homepage bottle map should exist');
const bottleMap = JSON.parse(mapMatch[1]);
const slug = (name) => name.replaceAll('&', 'and').replaceAll(' ', '-').replaceAll("'", '').toLowerCase();
const pageFiles = fs.readdirSync(path.join(root, 'perfume')).filter((name) => name.endsWith('.html')).sort();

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

test('the homepage map and detail directory both cover all 39 perfumes', () => {
  assert.equal(Object.keys(bottleMap).length, 39, 'bottle map count');
  assert.equal(pageFiles.length, 39, 'detail page count');
  assert.deepEqual(pageFiles, Object.keys(bottleMap).map((key) => `${slug(key)}.html`).sort());
});

test('all detail pages contain exactly one mapped bottle with accessible metadata', () => {
  for (const [key, config] of Object.entries(bottleMap)) {
    const file = path.join(root, 'perfume', `${slug(key)}.html`);
    const html = fs.readFileSync(file, 'utf8');
    assert.equal((html.match(/class="detail-bottle"/g) || []).length, 1, `${key}: detail bottle count`);
    assert.ok(html.includes(`src="../${config.src}"`), `${key}: mapped image source`);
    assert.ok(html.includes(`alt="${config.alt}"`), `${key}: mapped alt text`);
    assert.ok(html.includes('fetchpriority="high"'), `${key}: fetch priority`);
    assert.ok(html.includes('onerror="this.parentElement.classList.add(\'is-unavailable\')"'), `${key}: graceful fallback`);
  }
});

test('all mapped bottle assets exist and decode', async () => {
  for (const [key, config] of Object.entries(bottleMap)) {
    const asset = path.join(root, config.src);
    assert.ok(fs.existsSync(asset), `${key}: asset exists`);
    const metadata = await sharp(asset).metadata();
    assert.ok((metadata.width ?? 0) > 0 && (metadata.height ?? 0) > 0, `${key}: asset decodes`);
  }
});

test('the shared generator owns staging, entrance motion, and reduced-motion behavior', () => {
  for (const contract of [
    'def load_bottle_map',
    '.detail-bottle-stage',
    '.detail-bottle',
    '@keyframes detail-bottle-arrive',
    '@keyframes detail-halo-arrive',
    '@media (prefers-reduced-motion:reduce)',
    'fetchpriority="high"',
    'is-unavailable',
    "if __name__ == '__main__':",
  ]) {
    assert.ok(generatorSource.includes(contract), `generator should include ${contract}`);
  }
});
