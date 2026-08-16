import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = readFileSync(join(root, 'build-final.py'), 'utf8');
const homepage = readFileSync(join(root, 'index.html'), 'utf8');
const gallery = readFileSync(join(root, 'gallery', 'index.html'), 'utf8');

const halls = [
  ['sojourn', '01', '驻足苦旅'],
  ['world', '02', '世界之色'],
  ['feast', '03', '灵感盛宴'],
  ['cosmos', '04', '宙宇寰星'],
  ['seasons', '05', '四季所生'],
  ['after', '06', '雨后'],
];

test('homepage routes its only gallery CTA through the marked floating-gallery entrance', () => {
  for (const artifact of [source, homepage]) {
    assert.equal((artifact.match(/class="hero-halls"/g) || []).length, 1);
    assert.match(artifact, /class="hero-halls" href="gallery\/\?entry=rain"/);
  }
});

test('homepage renders six ordered, non-navigating open-status badges', () => {
  for (const artifact of [source, homepage]) {
    assert.match(artifact, /class="hero-hall-status"/);
    assert.equal((artifact.match(/class="hero-hall-badge"/g) || []).length, 6);
    assert.doesNotMatch(artifact, /<a[^>]+class="hero-hall-badge"/);
    assert.match(artifact, /系列展馆建议使用桌面端体验/);
  }

  const positions = halls.map(([id, number, name]) => {
    const marker = `data-hall="${id}"`;
    const index = homepage.indexOf(marker);
    assert.notEqual(index, -1, `${name} should be present`);
    const badge = homepage.slice(index, index + 180);
    assert.match(badge, new RegExp(`aria-label="${number} ${name} 已开放"`));
    return index;
  });
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});

test('homepage supplies the approved mobile badge layout and reduced-motion fallback', () => {
  assert.match(homepage, /@media \(max-width:768px\)[\s\S]*?hero-hall-status[\s\S]*?repeat\(3,32px\)/);
  assert.match(homepage, /hero-halls-mobile-note\{display:block/);
  assert.match(homepage, /@media\(prefers-reduced-motion:reduce\)[\s\S]*?hero-hall-status/);
});

test('gallery consumes the marked main-site entrance exactly once', () => {
  assert.match(gallery, /searchParams\.get\(['"]entry['"]\)\s*===\s*['"]rain['"]/);
  assert.match(gallery, /documentElement\.classList\.add\(['"]gallery-from-rain['"]\)/);
  assert.match(gallery, /searchParams\.delete\(['"]entry['"]\)/);
  assert.match(gallery, /history\.replaceState\(/);
  assert.match(gallery, /class="gallery-arrival"/);
  assert.match(gallery, /gallery-arrival-ready/);
});

test('gallery exposes a direct main-site return without changing pavilion routes', () => {
  assert.match(gallery, /class="home-return" href="\.\.\/index\.html"/);
  assert.match(gallery, /sessionStorage\.setItem\(['"]_rv['"],['"]1['"]\)/);
  assert.equal((gallery.match(/class="hall /g) || []).length, 6);
  for (const directory of halls.map(([id]) => id)) {
    assert.match(gallery, new RegExp(`location\\.href=['"]${directory}/index\\.html\\?v=`));
  }
});

test('gallery keeps mobile access and provides a reduced-motion arrival fallback', () => {
  assert.match(gallery, /class="mobile-advisory"/);
  assert.match(gallery, /建议使用桌面端体验/);
  assert.match(gallery, /@media\(prefers-reduced-motion:reduce\)[\s\S]*?gallery-arrival/);
});
