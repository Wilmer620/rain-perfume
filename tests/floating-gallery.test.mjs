import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

test('golden horizon renders six direct gallery links and official assets', () => {
  const html = readFileSync(join(root, 'gallery', 'index.html'), 'utf8');
  const routes = ['sojourn', 'world', 'feast', 'cosmos', 'seasons', 'after'];
  assert.equal((html.match(/class="gallery-card"/g) || []).length, 6);
  for (const route of routes) assert.match(html, new RegExp(`href="${route}/index\\.html`));
  assert.match(html, /src="\.\.\/images\/rain-logo\.svg"/);
  assert.match(html, /seasons\/seasons-mother-recut-v2\.png/);
  assert.doesNotMatch(html, /collectors\/seasons\.png/);
});

test('glass cards use independent motion and an accessible static fallback', () => {
  const path = join(root, 'gallery', 'gallery.css');
  assert.equal(existsSync(path), true, 'gallery stylesheet should exist');
  const css = readFileSync(path, 'utf8');
  assert.match(css, /@keyframes gallery-float/);
  assert.match(css, /--float-range:/);
  assert.match(css, /animation-play-state:paused/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css, /animation:none!important/);
  assert.doesNotMatch(css, /\.gallery-card-name\{[^}]*background:/);
});
