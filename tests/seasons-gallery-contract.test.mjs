import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'gallery', 'seasons', 'index.html'), 'utf8');
const css = readFileSync(join(root, 'gallery', 'seasons', 'seasons.css'), 'utf8');
const js = readFileSync(join(root, 'gallery', 'seasons', 'seasons.js'), 'utf8');

test('all visual recipes are ingredient-specific and Summer contains no removed top notes', () => {
  for (const key of ['spring', 'summer', 'autumn', 'winter', 'collection']) {
    assert.match(js, new RegExp(`${key}: \\{`));
  }
  const summer = js.slice(js.indexOf('summer: {'), js.indexOf('autumn: {'));
  assert.match(summer, /无花果/);
  assert.match(summer, /杜松/);
  assert.doesNotMatch(summer, /薄荷|柑橘|mint|citrus/i);
  assert.doesNotMatch(html + css + js, /class=["']petal|\.petal\b/);
});

test('the orbit uses independent quarter phases, ellipse geometry, depth and bottle calibration', () => {
  assert.match(js, /index \* Math\.PI \/ 2/);
  assert.match(js, /Math\.cos\(angle\) \* radiusX/);
  assert.match(js, /Math\.sin\(angle\) \* radiusY/);
  assert.match(js, /zIndex/);
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    assert.match(css, new RegExp(`\\.bottle\\.${season} img`));
  }
});

test('journey timing, rain cover and four collection motifs match the approved spec', () => {
  assert.match(js, /1900/);
  assert.match(js, /triggerRain\(recipe\.rain, 420\)/);
  for (const motif of ['竹叶', '桂花', '白茶', '紫藤']) {
    assert.match(html, new RegExp(`data-collection-motif="${motif}"`));
  }
  assert.match(js, /collectionMotifs\.forEach/);
});

test('the desktop experience has a reduced-motion static path and accessible focus', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(js, /prefersReducedMotion\.matches/);
  assert.match(js, /if \(prefersReducedMotion\.matches\) return/);
  assert.match(css, /:focus-visible/);
  assert.match(html, /aria-live="polite"/);
});
