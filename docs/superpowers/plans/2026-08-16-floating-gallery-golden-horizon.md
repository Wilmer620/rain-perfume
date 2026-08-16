# Floating Gallery Golden Horizon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the total gallery's 3×2 card grid with six independently floating glass vitrines along a warm gold horizon.

**Architecture:** Keep `gallery/index.html` semantic and data-light, move all visual behavior to `gallery/gallery.css`, and use direct anchor links so navigation works without JavaScript. CSS custom properties hold each card's static offset, scale, amplitude, duration and phase.

**Tech Stack:** HTML5, CSS animations/custom properties, Node.js built-in test runner, Playwright CLI.

## Global Constraints

- Desktop only, single screen, no carousel, drag, modal or new state machine.
- Use the official centered `../images/rain-logo.svg` at about `170px` wide.
- Preserve warm ivory/gold with gold at about 10%.
- Chinese is primary; English is at most one-third of its visual height and has no text plate.
- Cards float independently by `7–9px` over `6.7–8.8s`; hover pauses; reduced motion stops.
- Four Seasons uses `seasons/seasons-mother-recut-v2.png`.

---

### Task 1: Add the total-gallery contract test

**Files:**
- Create: `tests/floating-gallery.test.mjs`

**Interfaces:**
- Consumes: `gallery/index.html` and `gallery/gallery.css`.
- Produces: route, asset, typography and motion gates.

- [ ] **Step 1: Write the failing test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'gallery', 'index.html'), 'utf8');
const css = readFileSync(join(root, 'gallery', 'gallery.css'), 'utf8');

test('golden horizon renders six direct gallery links and official assets', () => {
  const routes = ['sojourn','world','feast','cosmos','seasons','after'];
  assert.equal((html.match(/class="gallery-card/g) || []).length, 6);
  for (const route of routes) assert.match(html, new RegExp(`href="${route}/index\\.html`));
  assert.match(html, /src="\.\.\/images\/rain-logo\.svg"/);
  assert.match(html, /seasons\/seasons-mother-recut-v2\.png/);
  assert.doesNotMatch(html, /collectors\/seasons\.png/);
});

test('glass cards use independent motion and an accessible static fallback', () => {
  assert.match(css, /@keyframes gallery-float/);
  assert.match(css, /--float-range:/);
  assert.match(css, /animation-play-state:paused/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css, /animation:none!important/);
  assert.doesNotMatch(css, /\.gallery-card-name\{[^}]*background:/);
});
```

- [ ] **Step 2: Run the test and verify it fails**

Run: `node --test tests/floating-gallery.test.mjs`  
Expected: FAIL because `gallery/gallery.css` and `.gallery-card` do not exist.

### Task 2: Build semantic golden-horizon markup

**Files:**
- Modify: `gallery/index.html`
- Create: `gallery/gallery.css`

**Interfaces:**
- Consumes: six existing bottle assets and route destinations.
- Produces: `.gallery-shell`, `.gallery-horizon`, `.gallery-card`, `.gallery-card-name`, `.gallery-card-en`.

- [ ] **Step 1: Replace the old inline layout with direct anchors**

```html
<body>
  <div class="paper-grain" aria-hidden="true"></div>
  <header class="gallery-brand"><a href="../index.html" aria-label="返回 RAIN 主站"><img src="../images/rain-logo.svg" alt="RAIN · PERFUME AS RAIN · 香水之雨"></a></header>
  <main class="gallery-shell" aria-label="RAIN 六个漂浮系列展馆">
    <div class="gallery-horizon" aria-hidden="true"></div>
    <nav class="gallery-cards" aria-label="选择系列展馆">
      <a class="gallery-card" href="sojourn/index.html" style="--offset:23px;--scale:.9;--float-range:7px;--duration:7.8s;--delay:-4.1s"><span class="gallery-card-no">01</span><img src="collectors/sojourn.png" alt=""><span class="gallery-card-name">驻足苦旅</span><span class="gallery-card-en">THE LONG SOJOURN</span></a>
      <a class="gallery-card" href="world/index.html" style="--offset:-23px;--scale:1;--float-range:9px;--duration:6.7s;--delay:-1.6s"><span class="gallery-card-no">02</span><img src="collectors/world.png" alt=""><span class="gallery-card-name">世界之色</span><span class="gallery-card-en">COLORS OF THE WORLD</span></a>
      <a class="gallery-card" href="feast/index.html" style="--offset:10px;--scale:1.04;--float-range:8px;--duration:8.4s;--delay:-5.3s"><span class="gallery-card-no">03</span><img src="collectors/feast.png" alt=""><span class="gallery-card-name">灵感盛宴</span><span class="gallery-card-en">A FEAST OF INSTINCT</span></a>
      <a class="gallery-card" href="cosmos/index.html" style="--offset:-12px;--scale:1.04;--float-range:7px;--duration:7.2s;--delay:-2.7s"><span class="gallery-card-no">04</span><img src="collectors/cosmos.png" alt=""><span class="gallery-card-name">宙宇寰星</span><span class="gallery-card-en">ORBITAL RAIN</span></a>
      <a class="gallery-card" href="seasons/index.html" style="--offset:25px;--scale:1;--float-range:9px;--duration:8.8s;--delay:-6.2s"><span class="gallery-card-no">05</span><img src="seasons/seasons-mother-recut-v2.png" alt=""><span class="gallery-card-name">四季所生</span><span class="gallery-card-en">BORN OF SEASONS</span></a>
      <a class="gallery-card" href="after/index.html" style="--offset:-21px;--scale:.9;--float-range:8px;--duration:7.5s;--delay:-.8s"><span class="gallery-card-no">06</span><img src="collectors/after.png" alt=""><span class="gallery-card-name">雨后</span><span class="gallery-card-en">AFTER THE RAIN</span></a>
    </nav>
  </main>
</body>
```

- [ ] **Step 2: Implement glass, horizon, typography and motion in `gallery.css`**

```css
:root{--paper:#f3ecdc;--ink:#29251e;--gold:#b8943e}*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden}body{background:radial-gradient(ellipse at 50% 0,#fffaf0,#f3e9d7 49%,#dbcaaa);color:var(--ink);font-family:"Noto Serif SC",serif}.gallery-brand{position:fixed;z-index:20;left:50%;top:18px;transform:translateX(-50%)}.gallery-brand img{display:block;width:170px}.gallery-shell{position:relative;width:100%;height:100%;padding:118px 5vw 42px}.gallery-horizon{position:absolute;z-index:0;left:4vw;right:4vw;top:72%;height:1px;background:linear-gradient(90deg,transparent,rgba(184,148,62,.72),transparent)}.gallery-cards{position:relative;z-index:2;height:100%;display:flex;align-items:center;justify-content:space-between;gap:18px}.gallery-card{position:relative;width:14%;height:54%;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.84);background:linear-gradient(148deg,rgba(255,255,255,.54),rgba(184,148,62,.075));box-shadow:inset 0 0 34px rgba(255,255,255,.6),0 20px 39px rgba(56,41,14,.13);backdrop-filter:blur(9px);color:inherit;text-decoration:none;animation:gallery-float var(--duration) ease-in-out infinite alternate;animation-delay:var(--delay)}.gallery-card img{width:46%;height:56%;object-fit:contain;filter:drop-shadow(0 14px 10px rgba(53,39,16,.2))}.gallery-card-no{position:absolute;left:12px;top:12px;color:var(--gold);font:italic 10px Georgia,serif}.gallery-card-name{font-size:15px;font-weight:300;letter-spacing:.2em;text-indent:.2em}.gallery-card-en{margin-top:7px;color:rgba(139,105,30,.54);font:italic 5px Georgia,serif;letter-spacing:.1em}.gallery-card:hover,.gallery-card:focus-visible{animation-play-state:paused;outline:1px solid rgba(184,148,62,.7);outline-offset:5px}@keyframes gallery-float{from{transform:translateY(calc(var(--offset) - var(--float-range))) scale(var(--scale))}to{transform:translateY(calc(var(--offset) + var(--float-range))) scale(var(--scale))}}@media(prefers-reduced-motion:reduce){.gallery-card{animation:none!important;transform:translateY(var(--offset)) scale(var(--scale))}}
```

- [ ] **Step 3: Run the contract test**

Run: `node --test tests/floating-gallery.test.mjs`  
Expected: PASS.

### Task 3: Verify the final total gallery

**Files:**
- Test: `tests/floating-gallery.test.mjs`
- Artifact: `output/playwright/gallery-golden-horizon-1440x900.png`

**Interfaces:**
- Consumes: final total-gallery HTML/CSS.
- Produces: a user-review screenshot and stable route behavior.

- [ ] **Step 1: Run all Node tests**

Run: `node --test tests/*.test.mjs`  
Expected: PASS.

- [ ] **Step 2: Inspect at 1440×900 with Playwright**

Verify six loaded assets, centered official Logo, non-overlapping strong rhythm, independent motion, paused hovered card, correct links and no new console errors.

- [ ] **Step 3: Commit the total-gallery milestone**

```bash
git add gallery/index.html gallery/gallery.css tests/floating-gallery.test.mjs
git commit -m "feat: rebuild floating gallery horizon"
```
