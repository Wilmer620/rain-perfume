import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const halls = ['sojourn', 'world', 'feast', 'seasons', 'cosmos', 'after'];

test('six galleries expose the same semantic RAIN shell', () => {
  for (const hall of halls) {
    const html = readFileSync(join(root, 'gallery', hall, 'index.html'), 'utf8');
    assert.match(html, /href="\.\.\/rain-shell\.css"/, `${hall}: shared stylesheet`);
    assert.match(html, /class="rain-shell-logo" href="\.\.\/\.\.\/index\.html"/, `${hall}: logo route`);
    assert.match(html, /class="rain-shell-return" href="\.\.\/index\.html"/, `${hall}: gallery route`);
    assert.match(html, /返回漂浮总馆/, `${hall}: return label`);
    assert.match(html, /viewBox="0 0 260 64"/, `${hall}: official logo geometry`);
    assert.equal((html.match(/class="rain-shell-drop"/g) || []).length, 3, `${hall}: three rain lines`);
    assert.match(html, /香水之雨/, `${hall}: complete brand signature`);
  }
});

test('shared shell fixes geometry, plain text return and reduced motion', () => {
  const path = join(root, 'gallery', 'rain-shell.css');
  assert.equal(existsSync(path), true, 'shared shell stylesheet should exist');
  const css = readFileSync(path, 'utf8');
  assert.match(css, /\.rain-shell-logo\{[\s\S]*?left:50%[\s\S]*?top:20px[\s\S]*?width:156px/);
  assert.match(css, /\.rain-shell-return\{[\s\S]*?right:32px[\s\S]*?top:30px/);
  assert.match(css, /background:none/);
  assert.match(css, /border:0/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
});
