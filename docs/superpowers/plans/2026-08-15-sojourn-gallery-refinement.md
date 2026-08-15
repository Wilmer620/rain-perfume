# SOJOURN Gallery Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the gated, split, manually dragged SOJOURN experience with one desktop living-route-book that automatically visits eight scent-derived stations, preserves canonical product content, and resolves into an editorial collector ending.

**Architecture:** Keep the existing vanilla HTML/CSS/JavaScript stack and three production files. `index.html` provides one semantic route-book stage and one reusable focus dialog; `sojourn.js` owns immutable canonical product data plus a timer-safe `AutoTourController`; `sojourn.css` owns the asymmetric editorial layout, wet-route layers, fixed afterimages, eight ingredient-specific motion scenes, collector folio, focus view, and reduced-motion rendering.

**Tech Stack:** HTML5, CSS custom properties/SVG, vanilla ES2022 JavaScript, Node.js built-in test runner, Playwright CLI, Python Pillow only for contact-sheet assembly.

## Global Constraints

- Modify only `gallery/sojourn/index.html`, `gallery/sojourn/sojourn.css`, `gallery/sojourn/sojourn.js`, the SOJOURN test, verification helpers, visual outputs, and handoff documents.
- Never modify `build-final.py`, product detail pages, bottle PNGs, other galleries, or mobile/responsive behavior.
- Product names and scent pyramids must match `build-final.py`; narratives must match the nine canonical detail pages; vessel copy must match the approved refinement manual.
- Product spelling is fixed: `Sun&Moon`; collector English is `The Fable I Tell Myself`.
- Page loads directly into the automatic route; no entrance button, route slider, pointer drag, path hit target, snap behavior, or route keyboard control.
- Normal timing: 800ms initial settle, 5400ms station dwell, 1100ms station travel, strict order 01–08, stop after 08, never loop automatically.
- Only the active station runs its full scent-derived animation.
- `prefers-reduced-motion: reduce` removes continuous motion but preserves the complete experience.
- All source text and files remain UTF-8.
- Desktop validation viewports are exactly 1440×900 and 1920×1080.

## File Structure

- Modify `gallery/sojourn/index.html`: one route-book DOM, left chapter rail, route SVG layers, station container, collector folio, controls, and focus dialog.
- Modify `gallery/sojourn/sojourn.js`: canonical data, station/motion markup rendering, automatic tour state machine, wet reveal, afterimages, focus dialog, pause/resume/replay, reduced motion, visibility handling, image fallback.
- Modify `gallery/sojourn/sojourn.css`: editorial grid, route/station positions, scent motions, wet masks, afterimages, collector folio, focus view, focus states, reduced motion.
- Create `tests/sojourn-gallery.test.mjs`: canonical-data, semantic DOM, forbidden-manual-interaction, state-interface, motion-mapping, and reduced-motion static gates.
- Create `work/make-sojourn-refinement-contact-sheets.py`: assemble 2×4 route and 2×4 focus contact sheets from verified screenshots.
- Update `SOJOURN-GALLERY-HANDOFF.md` and workspace `HANDOFF.md`: implementation, outputs, test results, and next human gate.

---

### Task 1: Lock Canonical Data and Forbidden Legacy Mechanics

**Files:**
- Create: `tests/sojourn-gallery.test.mjs`
- Read: `build-final.py`
- Read: `perfume/{blur,conflicts,flirt,babel,breach,adieu,iris,sunandmoon,figment}.html`
- Test: `tests/sojourn-gallery.test.mjs`

**Interfaces:**
- Consumes: canonical tuples from `build-final.py`, canonical `.narr-text` HTML from detail pages.
- Produces: `EXPECTED_NOTES`, `EXPECTED_NAMES`, `DETAIL_FILES`, and source assertions reused by later tasks.

- [ ] **Step 1: Write failing source-contract tests**

Add exact expectations:

```js
const EXPECTED_NOTES = {
  Blur: ['白牡丹 · 梨 · 薄雾', '茉莉 · 桂花 · 蚕丝', '白麝香 · 降龙涎香醚 · 金色木'],
  Conflicts: ['小豆蔻 · 黑胡椒 · 佛手柑', '雪松 · 丁香 · 劳丹脂', '沉香 · 皮革 · 桦木焦油'],
  Flirt: ['粉红胡椒 · 佛手柑 · 藏红花', '五月玫瑰 · 牡丹 · 紫罗兰', '麝香 · 檀木 · 香草'],
  Babel: ['杜松 · 柠檬 · 金属调', '雪松 · 鸢尾 · 紫罗兰叶', '麝香 · 琥珀 · 水泥调'],
  Breach: ['焚香 · 榄香 · 佛手柑', '玫瑰 · 没药 · 广藿香', '乳香 · 檀木 · 安息香'],
  Adieu: ['佛手柑 · 红茶 · 柠檬', '鸢尾 · 纸莎草 · 紫罗兰', '雪松 · 香草 · 麝香'],
  Iris: ['胡萝卜籽 · 醛香 · 柑橘', '鸢尾 · 含羞草 · 紫罗兰', '麝香 · 檀木 · 琥珀种子'],
  'Sun&Moon': ['当归 · 苦橙叶 · 佛手柑', '没药 · 纸莎草 · 沉香', '安息香 · 檀木 · 琥珀'],
};

const EXPECTED_COLLECTOR = {
  cn: '我故臆想',
  en: 'The Fable I Tell Myself',
  notes: ['当归·没药·粉红胡椒', '鸢尾·紫罗兰·纸莎草', '檀木·香草·安息香'],
};
```

Test that the gallery has no legacy tokens after implementation:

```js
for (const forbidden of [
  'enterJourney', 'journey-panel', 'routeHit', 'role="slider"',
  'pointerdown', 'setPointerCapture', 'projectPointerToRoute', 'snapToStation'
]) assert.doesNotMatch(html + js, new RegExp(forbidden));
```

- [ ] **Step 2: Run the test and verify it fails against the current gallery**

Run: `node --test tests/sojourn-gallery.test.mjs`

Expected: FAIL because the current gallery still includes `enterJourney`, `journey-panel`, route drag functions, incomplete notes, and rewritten narratives.

- [ ] **Step 3: Commit only the failing contract test**

Run:

```powershell
git add tests/sojourn-gallery.test.mjs
git commit -m "test: lock sojourn gallery contract"
```

Expected: one commit containing only the new test file.

### Task 2: Replace the Three-Screen DOM with One Living Route Book

**Files:**
- Modify: `gallery/sojourn/index.html`
- Test: `tests/sojourn-gallery.test.mjs`

**Interfaces:**
- Consumes: IDs expected by the test.
- Produces: `routeBook`, `chapterRail`, `stationChapter`, `autoRoute`, `routeWetProgress`, `routeRevealHalo`, `routeDrop`, `stationTraces`, `stations`, `collectorStation`, `tourToggle`, `tourReplay`, and the existing focus field IDs.

- [ ] **Step 1: Extend the failing semantic-DOM test**

Require the new structure and exact thesis:

```js
for (const id of [
  'routeBook', 'chapterRail', 'stationChapter', 'autoRoute',
  'routeWetProgress', 'routeRevealHalo', 'routeDrop', 'stationTraces',
  'stations', 'collectorStation', 'tourToggle', 'tourReplay', 'focusPanel'
]) assert.match(html, new RegExp(`id="${id}"`));
assert.match(html, /真正的旅行，发生在你停下来的时候/);
assert.match(html, /献给仍在行走的人。/);
assert.doesNotMatch(html, /进入雨路|跳至八座驿站|拖动雨滴探索/);
```

- [ ] **Step 2: Run the targeted test and confirm failure**

Run: `node --test --test-name-pattern="semantic" tests/sojourn-gallery.test.mjs`

Expected: FAIL with missing `routeBook` and legacy entrance content still present.

- [ ] **Step 3: Implement the semantic route-book markup**

Use one `<main>` with this stable hierarchy:

```html
<main class="route-book" id="routeBook" aria-labelledby="route-book-title">
  <aside class="chapter-rail" id="chapterRail">
    <p class="eyebrow">SOJOURN · A ROAD WRITTEN IN RAIN</p>
    <h1 id="route-book-title">真正的旅行，<br>发生在你停下来的时候</h1>
    <p class="route-dedication">献给仍在行走的人。</p>
    <article class="station-chapter" id="stationChapter" aria-live="polite">…</article>
  </aside>
  <section class="route-stage" aria-label="驻足苦旅八站自动雨路">…</section>
  <div class="tour-controls">…</div>
</main>
```

Inside the route SVG keep separate static guide, persistent wet progress, and reveal halo layers. Remove all route hit/slider/drag markup. Preserve the focus dialog but rename labels to “中调” and “尾调”.

- [ ] **Step 4: Run the semantic test**

Run: `node --test --test-name-pattern="semantic" tests/sojourn-gallery.test.mjs`

Expected: PASS for structure; other contract tests may still fail until JavaScript and CSS are replaced.

- [ ] **Step 5: Commit the structural replacement**

Run:

```powershell
git add gallery/sojourn/index.html tests/sojourn-gallery.test.mjs
git commit -m "refactor: unify sojourn into a living route book"
```

### Task 3: Install Canonical Product Data and Automatic Tour State Machine

**Files:**
- Modify: `gallery/sojourn/sojourn.js`
- Test: `tests/sojourn-gallery.test.mjs`

**Interfaces:**
- Consumes: DOM IDs from Task 2 and canonical data contract from Task 1.
- Produces: `PRODUCTS`, `COLLECTOR`, `TOUR_TIMING`, `AutoTourController`, `renderStations`, `renderChapter`, `setRouteProgress`, `renderAfterimages`, `focusProduct`, `focusCollector`, `resetFocus`.

- [ ] **Step 1: Add failing JavaScript-interface and content tests**

Require exact interfaces:

```js
for (const token of [
  'const PRODUCTS = Object.freeze',
  'const COLLECTOR = Object.freeze',
  'const TOUR_TIMING = Object.freeze',
  'class AutoTourController',
  'function renderStations(', 'function renderChapter(',
  'function renderAfterimages(', 'function focusProduct('
]) assert.match(js, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
```

Parse the local product objects and assert all expected notes and full English names occur. Read each detail page’s `.narr-text` inner HTML and assert the gallery contains the same normalized narrative.

- [ ] **Step 2: Run the targeted tests and confirm failure**

Run: `node --test --test-name-pattern="data|state|narrative" tests/sojourn-gallery.test.mjs`

Expected: FAIL because the current JS has mutable arrays, partial notes, short rewritten stories, and manual route code.

- [ ] **Step 3: Replace the data block with immutable canonical records**

Each product record must contain:

```js
Object.freeze({
  number: '01', en: 'Blur', cn: '花非花·雾非雾', motion: 'blur',
  file: 'sojourn-01-blur.png', accent: '#cbb98f',
  opening: '雨，落在雾中若隐若现的花蕊。',
  narrativeHtml: '…exact canonical narr-text inner HTML…',
  vessel: '磨砂白玻璃蒙雾，瓶颈缠半透明蚕丝，柔光穿雾面。',
  notes: Object.freeze({ top: '…', heart: '…', base: '…' }),
  x: '…', y: '…', depth: 0.9,
})
```

Use the exact approved manual vessel sentence for every product and collector; do not preserve the old expanded `story`, `art`, or `inscription` text.

- [ ] **Step 4: Implement the timer-safe controller**

Use these exact constants and public methods:

```js
const TOUR_TIMING = Object.freeze({ settle: 800, dwell: 5400, travel: 1100 });

class AutoTourController {
  start({ reset = false } = {}) { /* clear timer; reset when asked; show index; schedule dwell */ }
  pause(reason = 'user') { /* preserve remaining dwell and update control */ }
  resume() { /* continue remaining dwell without duplicate timers */ }
  travelNext() { /* set phase travel; animate progress; arrive once */ }
  complete() { /* phase complete; clear timer; keep index 7; reveal all */ }
  openFocus(index) { /* pause as focus and render detail */ }
  closeFocus() { /* restore previous phase or remain complete */ }
  destroyTimer() { window.clearTimeout(this.timer); this.timer = 0; }
}
```

Use `performance.now()` to calculate remaining dwell. Pause on `document.hidden`; resume only if the user had not explicitly paused. Start after `DOMContentLoaded`/deferred script initialization with the 800ms settle delay.

- [ ] **Step 5: Implement route, chapter, afterimage, and focus rendering**

`setRouteProgress(progress)` must update:

- persistent SVG `strokeDashoffset` from 100 to 0,
- droplet position via `getPointAtLength`,
- reveal halo CSS variables,
- body `data-active-station` and `data-tour-phase`.

`renderAfterimages()` must create one non-animated trace per visited station with the product motion name and number. `renderChapter()` uses `textContent` for headings/notes and the trusted local `opening`; `renderFocus()` assigns the trusted local `narrativeHtml` to the narrative container and vessel text to the vessel container.

- [ ] **Step 6: Run all static tests**

Run: `node --test tests/sojourn-gallery.test.mjs`

Expected: data, narrative, state-interface, and forbidden-interaction tests PASS; CSS motion tests may remain failing until Task 4.

- [ ] **Step 7: Commit the data and controller**

Run:

```powershell
git add gallery/sojourn/sojourn.js tests/sojourn-gallery.test.mjs
git commit -m "feat: automate the eight-station sojourn"
```

### Task 4: Build the Editorial Layout, Wet Route, Afterimages, and Eight Scent Motions

**Files:**
- Modify: `gallery/sojourn/sojourn.css`
- Test: `tests/sojourn-gallery.test.mjs`

**Interfaces:**
- Consumes: body datasets and motion scene classes from Task 3.
- Produces: desktop grid, active/inactive station presentation, `.route-wet-progress`, `.route-reveal-halo`, `.station-trace`, eight `.motion-scene--*` families, collector folio, reduced-motion override.

- [ ] **Step 1: Add failing CSS contract tests**

Require all motion ingredient tokens and the no-motion gate:

```js
const requiredCss = [
  'grid-template-columns', '.route-wet-progress', '.route-reveal-halo', '.station-trace',
  '.motion-silk', '.motion-peony', '.motion-leather-cord', '.motion-spice-seed',
  '.motion-saffron-thread', '.motion-glass-rain', '.motion-incense', '.motion-gold-breach',
  '.motion-tea-steam', '.motion-ticket', '.motion-ink-bloom', '.motion-iris-ring',
  '.motion-gold-pupil', '.motion-eclipse', '.collector-book-page', '.collector-spine',
  '.collector-papyrus', '.collector-lamp', '@media (prefers-reduced-motion: reduce)'
];
for (const token of requiredCss) assert.match(css, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
```

- [ ] **Step 2: Run CSS tests and confirm failure**

Run: `node --test --test-name-pattern="motion|layout|reduced" tests/sojourn-gallery.test.mjs`

Expected: FAIL because the current CSS still styles the intro/journey/manual route and lacks the approved ingredient classes.

- [ ] **Step 3: Replace legacy layout CSS with the 30/70 editorial composition**

At desktop widths use:

```css
.route-book { min-height: 100vh; display: grid; grid-template-columns: minmax(330px, 30vw) 1fr; }
.chapter-rail { padding: clamp(128px, 15vh, 160px) 2vw 72px clamp(48px, 5.2vw, 82px); }
.route-stage { position: relative; min-width: 0; overflow: hidden; }
```

Keep header-safe top spacing, readable contrast, and no card border around the chapter. Do not add mobile media-query work; preserve only a basic overflow-safe fallback if already present.

- [ ] **Step 4: Implement the wet reveal and fixed traces**

The progress path uses `stroke-dasharray:100; stroke-dashoffset:100`; the local reveal halo uses a radial mask centered by `--reveal-x` and `--reveal-y`; `.station-trace` stays at the station coordinate and has no animation. Completed wet path settles to approximately 0.28 opacity.

- [ ] **Step 5: Implement the eight ingredient-specific motion families**

Build all motion classes listed in the approved spec. Animations must be 9–14 seconds, use only transform/opacity/stroke, keep normal translations within 8px and scale deltas within 4%, and pause descendants of `.station:not(.is-active)`. Remove the generic Blur focus ring and the old four-line `.migration-trace` rules.

- [ ] **Step 6: Implement the collector folio and focus layout**

Replace the black arch/capsule with book page, spine, papyrus, and lamp layers. Keep the collector bottle visible and independent from the route. The focus view keeps a fixed large bottle left and editorial copy right; allow internal copy scrolling only on short desktop heights.

- [ ] **Step 7: Add reduced-motion rules**

Under `prefers-reduced-motion: reduce`, disable continuous route interpolation, scent keyframes, lamp breathing, glints, and trace transitions. Keep active-station contrast, controls, focus dialog, and all copy available.

- [ ] **Step 8: Run all static tests**

Run: `node --test tests/sojourn-gallery.test.mjs`

Expected: all tests PASS.

- [ ] **Step 9: Commit the visual implementation**

Run:

```powershell
git add gallery/sojourn/sojourn.css tests/sojourn-gallery.test.mjs
git commit -m "style: refine the sojourn living route book"
```

### Task 5: Browser Verification and Visual Contact Sheets

**Files:**
- Create: `work/make-sojourn-refinement-contact-sheets.py`
- Create: `output/playwright/sojourn-refined-*.png`
- Create: `outputs/sojourn-refined-route-contact-sheet.png`
- Create: `outputs/sojourn-refined-focus-contact-sheet.png`
- Test: live `http://localhost:3000/gallery/sojourn/`

**Interfaces:**
- Consumes: completed production files and global browser state/functions.
- Produces: objective browser results and human-review images.

- [ ] **Step 1: Reload the live URL at 1440×900 and snapshot the semantic tree**

Use Playwright CLI session `sojourn-refined`. Confirm the route book is visible without clicking and the first station becomes active automatically.

- [ ] **Step 2: Verify automatic behavior and absence of legacy interaction**

In Chromium assert:

- active sequence starts at 1 and advances to 2 after the dwell/travel interval,
- pause freezes the active station and resume continues,
- opening focus pauses and closing restores,
- replay returns to station 1 and clears traces,
- no route element has slider role,
- no pointer drag changes progress,
- completion stays at station 8 for at least two dwell intervals,
- collector is clickable before and after completion,
- console errors = 0 and failed image/style requests = 0.

- [ ] **Step 3: Verify 1920×1080 and reduced motion**

At both desktop viewports assert `document.documentElement.scrollWidth === window.innerWidth`, all station/collector rectangles stay within the viewport, and no pair of important text/bottle rectangles overlaps beyond the intended composition. Emulate reduced motion and assert motion animations are absent while all eight station buttons and focus content remain available.

- [ ] **Step 4: Capture route and focus screenshots in one batch**

Capture eight route frames with each station active, eight focus frames, one collector overview, one collector focus, one completed route, and one reduced-motion frame. Raw screenshots must be exactly 1440×900.

- [ ] **Step 5: Assemble and programmatically verify contact sheets**

The Pillow helper reads the eight route images and eight focus images, makes 2×4 labeled sheets, and fails if any source is not 1440×900. Verify output dimensions, mode RGB, and readable labels before visual review.

- [ ] **Step 6: Show both contact sheets to the user**

Provide clickable/rendered absolute paths. The user’s human visual approval is the final aesthetic gate; automated checks alone do not close the task.

### Task 6: Final Verification, Handoff, and Scoped Commit

**Files:**
- Update: `SOJOURN-GALLERY-HANDOFF.md`
- Update: `C:\Users\Ara\Documents\ChatGPT\rain网站\HANDOFF.md`
- Verify: all production, test, helper, and visual files from Tasks 1–5.

**Interfaces:**
- Consumes: all test/browser/visual results.
- Produces: a ≤100-line takeover record and a final scoped commit.

- [ ] **Step 1: Run the complete static and syntax gate**

Run:

```powershell
node --test tests/sojourn-gallery.test.mjs
node --check gallery/sojourn/sojourn.js
git diff --check -- gallery/sojourn/index.html gallery/sojourn/sojourn.css gallery/sojourn/sojourn.js tests/sojourn-gallery.test.mjs
```

Expected: all tests PASS, syntax exit 0, diff check exit 0.

- [ ] **Step 2: Re-run asset metrics**

Verify all nine SOJOURN PNGs remain 1122×1402, RGBA, and four-corner alpha 0. Record the result in the handoff.

- [ ] **Step 3: Write both handoff files in 100 lines or fewer**

Include status, changed files, canonical sources, behavior, test counts, browser viewports, screenshot/contact-sheet paths, commit, remaining human visual gate, and `TASK_COMPLETE` only when all required work is complete.

- [ ] **Step 4: Commit only scoped task files**

Run:

```powershell
git add gallery/sojourn/index.html gallery/sojourn/sojourn.css gallery/sojourn/sojourn.js tests/sojourn-gallery.test.mjs work/make-sojourn-refinement-contact-sheets.py SOJOURN-GALLERY-HANDOFF.md
git commit -m "feat: refine the sojourn gallery journey"
```

Do not stage existing unrelated modifications or untracked files.

- [ ] **Step 5: Report only differences and conclusions**

Return the live URL, two contact sheets, collector/reduced-motion images, test/browser conclusions, handoff path, and final commit. Do not propose another phase.
