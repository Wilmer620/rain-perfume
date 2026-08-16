# Six Gallery Unified Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give all six RAIN galleries the same centered official Logo and right-aligned plain-text return link without touching gallery content or mechanisms.

**Architecture:** Add one shared `gallery/rain-shell.css` module and repeat one semantic shell fragment in the six gallery HTML files. Each page selects a color modifier while preserving its existing hall label; legacy header selectors are overridden only inside the shell.

**Tech Stack:** HTML5, CSS custom properties, inline SVG, Node.js built-in test runner, Playwright CLI.

## Global Constraints

- Desktop only; do not add or change responsive layouts.
- Modify only header/return/Logo markup and shell-related CSS.
- Logo is centered at `top:20px`, width `156px`; return text is at `top:30px; right:32px`.
- Return copy is exactly `← 返回漂浮总馆`; no pill, background, border, blur or rounded container.
- Logo goes to `../../index.html`; return goes to `../index.html`.
- Preserve UTF-8 and `prefers-reduced-motion`.

---

### Task 1: Add the shell contract test

**Files:**
- Create: `tests/gallery-shell.test.mjs`

**Interfaces:**
- Consumes: the six gallery `index.html` files and `gallery/rain-shell.css`.
- Produces: structural and styling gates for the shared shell.

- [ ] **Step 1: Write the failing test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const halls = ['sojourn', 'world', 'feast', 'seasons', 'cosmos', 'after'];

test('six galleries expose the same semantic RAIN shell', () => {
  for (const hall of halls) {
    const html = readFileSync(join(root, 'gallery', hall, 'index.html'), 'utf8');
    assert.match(html, /href="\.\.\/rain-shell\.css"/);
    assert.match(html, /class="rain-shell-logo" href="\.\.\/\.\.\/index\.html"/);
    assert.match(html, /class="rain-shell-return" href="\.\.\/index\.html"/);
    assert.match(html, /返回漂浮总馆/);
    assert.match(html, /viewBox="0 0 260 64"/);
    assert.equal((html.match(/class="rain-shell-drop"/g) || []).length, 3);
    assert.match(html, /香水之雨/);
  }
});

test('shared shell fixes geometry, plain text return and reduced motion', () => {
  const css = readFileSync(join(root, 'gallery', 'rain-shell.css'), 'utf8');
  assert.match(css, /\.rain-shell-logo\{[\s\S]*?left:50%[\s\S]*?top:20px[\s\S]*?width:156px/);
  assert.match(css, /\.rain-shell-return\{[\s\S]*?right:32px[\s\S]*?top:30px/);
  assert.match(css, /background:none/);
  assert.match(css, /border:0/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `node --test tests/gallery-shell.test.mjs`  
Expected: FAIL because `gallery/rain-shell.css` and `.rain-shell-logo` do not exist.

### Task 2: Build the shared shell module

**Files:**
- Create: `gallery/rain-shell.css`
- Modify: `gallery/sojourn/index.html`
- Modify: `gallery/world/index.html`
- Modify: `gallery/feast/index.html`
- Modify: `gallery/seasons/index.html`
- Modify: `gallery/cosmos/index.html`
- Modify: `gallery/after/index.html`

**Interfaces:**
- Consumes: `images/rain-logo.svg` geometry and page-specific hall labels.
- Produces: `.rain-shell`, `.rain-shell-logo`, `.rain-shell-return`, `.rain-shell-hall-mark`.

- [ ] **Step 1: Add the shared component stylesheet**

```css
.rain-shell{position:fixed;z-index:80;inset:0 0 auto;height:82px;display:block!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;backdrop-filter:none!important;pointer-events:none}
.rain-shell-logo{position:absolute;left:50%;top:20px;width:156px;height:38px;transform:translateX(-50%);color:var(--rain-shell-ink);text-decoration:none;pointer-events:auto}
.rain-shell-logo svg{display:block;width:100%;height:100%;overflow:visible}.rain-shell-drop,.rain-shell-word,.rain-shell-sub{fill:var(--rain-shell-ink)}.rain-shell-drop{stroke:var(--rain-shell-ink);fill:none}.rain-shell-gold{stroke:var(--rain-shell-gold);fill:var(--rain-shell-gold)}
.rain-shell-return{position:absolute;right:32px;top:30px;display:inline-flex;gap:9px;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;backdrop-filter:none!important;color:var(--rain-shell-return);font:300 11px/1 "Noto Serif SC",serif;letter-spacing:.13em;text-decoration:none;pointer-events:auto;transition:color .24s ease}
.rain-shell-return-arrow{color:var(--rain-shell-gold);transition:transform .24s ease}.rain-shell-return:hover,.rain-shell-return:focus-visible{color:var(--rain-shell-ink);outline:0;border-bottom:1px solid var(--rain-shell-gold)!important}.rain-shell-return:hover .rain-shell-return-arrow,.rain-shell-return:focus-visible .rain-shell-return-arrow{transform:translateX(-3px)}
.rain-shell-hall-mark{position:absolute;left:32px;top:30px;margin:0!important;color:var(--rain-shell-return);pointer-events:none}
.rain-shell--sojourn{--rain-shell-ink:#2a2118;--rain-shell-return:rgba(42,33,24,.66);--rain-shell-gold:#b8943e}.rain-shell--world{--rain-shell-ink:#f4efe0;--rain-shell-return:rgba(244,239,224,.62);--rain-shell-gold:#d1aa5a}.rain-shell--feast{--rain-shell-ink:#f8efe0;--rain-shell-return:rgba(248,239,224,.68);--rain-shell-gold:#d4b660}.rain-shell--seasons{--rain-shell-ink:#f3ead9;--rain-shell-return:rgba(243,234,217,.66);--rain-shell-gold:#c2a25c}.rain-shell--cosmos{--rain-shell-ink:#f2eee7;--rain-shell-return:rgba(242,238,231,.64);--rain-shell-gold:#c5aa6c}.rain-shell--after{--rain-shell-ink:#eef4f0;--rain-shell-return:rgba(238,244,240,.66);--rain-shell-gold:#c6a664}
@media(prefers-reduced-motion:reduce){.rain-shell-return,.rain-shell-return-arrow{transition:none!important}.rain-shell-return:hover .rain-shell-return-arrow,.rain-shell-return:focus-visible .rain-shell-return-arrow{transform:none}}
```

- [ ] **Step 2: Use the exact shell markup in each gallery**

```html
<header class="rain-shell rain-shell--sojourn">
  <p class="rain-shell-hall-mark">HALL 01 · THE LONG SOJOURN</p>
  <a class="rain-shell-logo" href="../../index.html" aria-label="返回 RAIN 主站">
    <svg viewBox="0 0 260 64" aria-hidden="true"><line class="rain-shell-drop" x1="122" y1="4" x2="122" y2="18" stroke-width=".7"/><line class="rain-shell-drop" x1="130" y1="2" x2="130" y2="20" stroke-width=".9"/><line class="rain-shell-drop" x1="138" y1="6" x2="138" y2="16" stroke-width=".5"/><circle class="rain-shell-gold" cx="130" cy="1" r=".8"/><text class="rain-shell-word" x="130" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="26" letter-spacing="10">RAIN</text><line class="rain-shell-gold" x1="28" y1="43.5" x2="232" y2="43.5" stroke-width=".25"/><text class="rain-shell-sub" x="130" y="53" text-anchor="middle" font-family="Inter,sans-serif" font-size="6" letter-spacing="6" opacity=".55">PERFUME AS RAIN</text><text class="rain-shell-sub" x="130" y="62" text-anchor="middle" font-family="Noto Serif SC,serif" font-size="7" letter-spacing="4" opacity=".5">香水之雨</text></svg>
  </a>
  <a class="rain-shell-return" href="../index.html"><span class="rain-shell-return-arrow" aria-hidden="true">←</span><span>返回漂浮总馆</span></a>
</header>
```

Repeat the exact geometry while changing only the modifier and left hall label.

- [ ] **Step 3: Run the contract test**

Run: `node --test tests/gallery-shell.test.mjs`  
Expected: PASS.

### Task 3: Verify no gallery mechanism regressed

**Files:**
- Test: existing `tests/*.test.mjs`

**Interfaces:**
- Consumes: the updated six pages.
- Produces: screenshot artifacts in `output/playwright/`.

- [ ] **Step 1: Run the existing Node suite**

Run: `node --test tests/*.test.mjs`  
Expected: PASS.

- [ ] **Step 2: Capture six 1440×900 screenshots and one contact sheet**

Use Playwright CLI at `/gallery/{hall}/`, verify centered Logo, right return text, correct link targets, no console errors, and save `shell-final-{hall}-1440x900.png`.

- [ ] **Step 3: Commit the shell milestone**

```bash
git add gallery/rain-shell.css gallery/sojourn/index.html gallery/world/index.html gallery/feast/index.html gallery/seasons/index.html gallery/cosmos/index.html gallery/after/index.html tests/gallery-shell.test.mjs
git commit -m "feat: unify gallery brand shell"
```

