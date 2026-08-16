# RAIN Main-to-Gallery Connection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect the RAIN homepage Hero to the floating gallery with six open-status badges, a source-aware one-second arrival, an explicit return to the homepage, and non-blocking mobile guidance.

**Architecture:** `build-final.py` remains the only homepage source and generates `index.html`; `gallery/index.html` remains a standalone static hub. The homepage marks intentional entry with `?entry=rain`; the gallery consumes and removes that marker, while all parameter-free gallery visits remain immediate.

**Tech Stack:** Python 3 static-site build, HTML5, CSS, vanilla JavaScript, Node.js built-in test runner, Playwright-based browser screenshots.

## Global Constraints

- Modify only `build-final.py`, generated `index.html`, `gallery/index.html`, the new connection contract test, screenshots, and `HANDOFF.md`.
- Do not modify any file under `gallery/{sojourn,world,feast,seasons,cosmos,after}/`.
- Do not add a gallery block to 「寻雨之路」.
- Preserve all product and series names from `build-final.py`.
- Homepage changes must be authored in `build-final.py`; never hand-edit generated `index.html`.
- If homepage JavaScript is required, insert it before `console.log("%c[RAIN] Perfume as Rain`.
- Rebuild with `python build-final.py` and then `python regen_detail.py`.
- Validate JavaScript syntax/braces, exactly 39 product cards, and every `frag-link` target.
- Preserve warm beige/gold, roughly 10% gold accents, generous whitespace, slow staggered motion, UTF-8, and `prefers-reduced-motion`.
- Mobile work is limited to the already-responsive homepage and gallery hub; do not adapt the six pavilions.
- The worktree is already dirty and both target files contain user-owned work. Do not stage or commit implementation files unless an exact isolated staging diff is proven safe.

## File Map

- Modify `build-final.py`: Hero CTA URL, six status badges, desktop/mobile badge styling, mobile advisory.
- Regenerate `index.html`: build output only.
- Modify `gallery/index.html`: source-aware arrival overlay, explicit homepage return, mobile advisory.
- Create `tests/main-gallery-connection.test.mjs`: static connection contracts plus main build integrity gates.
- Create/update `HANDOFF.md`: final progress, artifacts, validation, and next action; maximum 100 lines.
- Create screenshots under `output/playwright/`: user-facing visual checkpoints.

---

### Task 1: Homepage Hero Portal

**Files:**
- Create: `tests/main-gallery-connection.test.mjs`
- Modify: `build-final.py:982-1000`
- Modify: `build-final.py:2736-2752`
- Generated: `index.html`

**Interfaces:**
- Produces: homepage URL `gallery/?entry=rain`.
- Produces: `.hero-hall-status`, six `.hero-hall-badge` list items, and `.hero-halls-mobile-note`.
- Consumes: existing `.hero-halls`, main brand variables, and current `768px` responsive breakpoint.

- [ ] **Step 1: Add the failing homepage contract test**

Create `tests/main-gallery-connection.test.mjs` with imports from `node:test`, `node:assert/strict`, `node:fs`, `node:path`, and `node:url`. Read `build-final.py` and generated `index.html`, then assert in both files:

```js
assert.match(text, /href="gallery\/\?entry=rain"/);
assert.equal((text.match(/class="hero-hall-badge"/g) || []).length, 6);
assert.match(text, /class="hero-hall-status"/);
assert.match(text, /系列展馆建议使用桌面端体验/);
assert.doesNotMatch(text, /<a[^>]+class="hero-hall-badge"/);
```

Also assert `data-hall` values `sojourn`, `world`, `feast`, `cosmos`, `seasons`, and `after`, plus a mobile rule containing `.hero-hall-status`.

- [ ] **Step 2: Run the test and verify the intended failure**

Run: `node --test tests/main-gallery-connection.test.mjs`

Expected: FAIL because the CTA still points to `gallery/` and no status badges exist.

- [ ] **Step 3: Add the Hero markup in the source template**

Change the CTA to `href="gallery/?entry=rain"`. Immediately after it add a semantic `<ul class="hero-hall-status" aria-label="六座系列展馆开放状态">` containing exactly six non-interactive `<li class="hero-hall-badge">` items numbered `01`–`06`, ordered 驻足苦旅、世界之色、灵感盛宴、宙宇寰星、四季所生、雨后. Each item carries its `data-hall`, an `aria-label` ending in `已开放`, a tiny status dot, and a supplemental Chinese-name tooltip. Add `<p class="hero-halls-mobile-note">系列展馆建议使用桌面端体验</p>` after the list.

- [ ] **Step 4: Add restrained desktop and mobile styling**

Beside `.hero-halls`, add a six-column 32px badge grid, 1px low-opacity gold borders, 3px status dots, a small hover tooltip, and no large gold fills. At `max-width:768px`, change the badge grid to three columns and show `.hero-halls-mobile-note`. Under `prefers-reduced-motion:reduce`, remove badge entrance/tooltip motion and leave badges visible.

- [ ] **Step 5: Rebuild both homepage and detail pages**

Run:

```text
python build-final.py
python regen_detail.py
```

Expected: both commands exit 0; the build reports 39 cards.

- [ ] **Step 6: Run the homepage contract test**

Run: `node --test tests/main-gallery-connection.test.mjs`

Expected: PASS.

- [ ] **Step 7: Capture and present the first visual checkpoint**

Capture `output/playwright/main-gallery-main-desktop-1440x900.png` and `output/playwright/main-gallery-main-mobile-390x844.png`. Verify programmatically that desktop is one row of six and mobile is two rows of three. Present both screenshots and wait for user approval before Task 2.

---

### Task 2: Source-Aware Floating Gallery Arrival and Return

**Files:**
- Modify: `tests/main-gallery-connection.test.mjs`
- Modify: `gallery/index.html:1-54`

**Interfaces:**
- Consumes: `?entry=rain` produced by Task 1.
- Produces: root class `gallery-from-rain`, overlay `.gallery-arrival`, return link `.home-return`, and mobile note `.mobile-advisory`.
- Preserves: all six `.hall` buttons and their existing destination URLs.

- [ ] **Step 1: Extend the test with failing gallery contracts**

Read `gallery/index.html` and assert:

```js
assert.match(gallery, /searchParams\.get\(['"]entry['"]\)\s*===\s*['"]rain['"]/);
assert.match(gallery, /searchParams\.delete\(['"]entry['"]\)/);
assert.match(gallery, /history\.replaceState/);
assert.match(gallery, /class="gallery-arrival"/);
assert.match(gallery, /class="home-return" href="\.\.\/index\.html"/);
assert.match(gallery, /sessionStorage\.setItem\(['"]_rv['"],\s*['"]1['"]\)/);
assert.match(gallery, /class="mobile-advisory"/);
assert.equal((gallery.match(/class="hall h\d has-bottle"/g) || []).length, 6);
```

Also assert the reduced-motion block mentions `.gallery-arrival`.

- [ ] **Step 2: Run the test and verify the intended failure**

Run: `node --test tests/main-gallery-connection.test.mjs`

Expected: homepage test passes; gallery contract fails.

- [ ] **Step 3: Add early source detection in the gallery `<head>`**

Before first paint, create `new URL(location.href)`, test `searchParams.get('entry') === 'rain'`, add `gallery-from-rain` to `document.documentElement`, delete `entry`, and call `history.replaceState(null, '', galleryUrl.href)`. Wrap this block in `try/catch` for local `file:` preview resilience.

- [ ] **Step 4: Add arrival overlay and explicit homepage return**

Add `.gallery-arrival` with three decorative rain spans, one gold line, and `SIX FLOATING HALLS`. Change the top header to contain an ordinary `<a class="home-return" href="../index.html">← 返回 RAIN 主站</a>`, the existing RAIN brand, and the existing level marker. The return link must set `_rv` to `1` inside `try/catch` before normal navigation. Add `.mobile-advisory` after the existing intro description. Do not edit any `.hall` button.

- [ ] **Step 5: Add arrival, focus, mobile, and reduced-motion styling**

Use the current warm paper color, three 1px staggered rain lines, one low-opacity 110px gold line, and a 1s `cubic-bezier(.16,1,.3,1)` veil exit. Use a three-column header grid so the return is left, RAIN stays centered, and the level marker is right. Show `.mobile-advisory` only at `max-width:850px`. Provide `:focus-visible` on `.home-return`. Reduced motion removes rain/line movement and caps the veil fade at 150ms.

- [ ] **Step 6: Start and end the one-time arrival**

Before the existing gallery click listeners, check `gallery-from-rain`, add `gallery-arrival-ready` in `requestAnimationFrame`, then remove both root classes after `1100ms`, or `150ms` under reduced motion. Do not change the six existing hall click handlers.

- [ ] **Step 7: Run the complete connection contract**

Run: `node --test tests/main-gallery-connection.test.mjs`

Expected: PASS, including six unchanged gallery cards.

- [ ] **Step 8: Capture and present the second visual checkpoint**

Capture `output/playwright/main-gallery-arrival-mid-1440x900.png` around 350–500ms, `output/playwright/main-gallery-settled-1440x900.png`, and `output/playwright/main-gallery-mobile-390x844.png`. Load `gallery/` without parameters and confirm the overlay is never visible. Present screenshots and wait for approval before Task 3.

---

### Task 3: Build Integrity, Return Closure, and Final Handoff

**Files:**
- Modify: `tests/main-gallery-connection.test.mjs`
- Generated: `index.html`, `perfume/*.html`
- Create/Update: `HANDOFF.md`
- Create: `output/playwright/main-gallery-return-main-1440x900.png`
- Create: `output/playwright/main-gallery-connection-contact-sheet.png`

**Interfaces:**
- Consumes: all Task 1 and Task 2 class names and URL behavior.
- Produces: automated hard-gate evidence, final screenshot set, and handoff.

- [ ] **Step 1: Add executable build-integrity gates**

Extend the test to collect all inline homepage scripts, join them, assert `{` and `}` counts match, write the JavaScript to a temporary directory, and run `node --check` through `spawnSync`. Extract exactly 39 `frag-link` targets and assert every target exists under `perfume/`. Always remove the temporary directory in `finally`.

- [ ] **Step 2: Run the canonical rebuild again**

Run `python build-final.py` and then `python regen_detail.py`.

Expected: both exit 0; 39 detail pages are regenerated.

- [ ] **Step 3: Run connection and relevant regression tests**

Run:

```text
node --test tests/main-gallery-connection.test.mjs
node --test tests/after-data.test.mjs
node --test tests/seasons-gallery-contract.test.mjs
```

Expected: all PASS. Record any unrelated pre-existing failure without modifying out-of-scope pavilion files.

- [ ] **Step 4: Verify the full browser loop**

Open the homepage, wait for its existing entrance, click `.hero-halls`, verify `entry=rain` is consumed, wait for the gallery, click `.home-return`, and verify `#entrance` does not block the returned Hero. Capture `output/playwright/main-gallery-return-main-1440x900.png`. Also verify direct `gallery/`, refresh, and parameter-free navigation never show the arrival overlay.

- [ ] **Step 5: Produce one visual contact sheet**

Combine the approved desktop homepage, mobile homepage, arrival midpoint, settled gallery, mobile gallery, and returned homepage into `output/playwright/main-gallery-connection-contact-sheet.png`. Preserve the individual screenshots.

- [ ] **Step 6: Inspect scope and preserve user changes**

Run `git diff -- build-final.py gallery/index.html tests/main-gallery-connection.test.mjs HANDOFF.md` and `git status --short`. Confirm no six-pavilion file changed because of this task. Do not use `git add` on dirty target files.

- [ ] **Step 7: Write the final handoff**

Update `HANDOFF.md` to at most 100 lines: status, modified source paths, generated paths, test results, screenshot paths, explicit confirmation that six pavilion files were untouched, and next step `none` if accepted.

- [ ] **Step 8: Deliver and stop**

Present only changed behavior, validation differences, screenshot links, and `HANDOFF.md`. End with `TASK_COMPLETE`; do not start another stage.
