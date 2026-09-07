# Seasons River 2.5D Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat glowing river and uncanny crest with a layered 2.5D water ring and a surface-bound ripple, while making all 28 ingredient cutouts static.

**Architecture:** Keep the existing journey and product state machine. Split river rendering into a rear full-ring SVG, a front-arc SVG, and an independently depth-switched wave SVG; keep the collection bottle between rear and front layers. Preserve ingredient layouts and remove only their role animations.

**Tech Stack:** Semantic HTML, SVG, CSS, vanilla ES modules, Node `node:test`, Playwright CLI.

## Global Constraints

- Scope is `work/seasons-river-simulation/` desktop only; do not overwrite the formal seasons gallery.
- Use existing bottle and ingredient assets only; generate no new images.
- Preserve five products, 28 ingredients, the four-season automatic detail flow, collection click-only behavior, and `prefers-reduced-motion`.
- Summer top notes remain exactly `无花果 · 杜松`.
- Ingredient cutouts may appear but must not drift, rotate, pulse, scale, fall, rise, or otherwise move after rendering.

---

### Task 1: Lock the new visual contract with failing tests

**Files:**
- Modify: `tests/seasons-river-simulation.test.mjs`
- Test: `tests/seasons-river-simulation.test.mjs`

**Interfaces:**
- Consumes: existing simulation HTML/CSS/JS files.
- Produces: contract checks for layered river SVGs, low ripple geometry, wave depth state, and static ingredient roles.

- [ ] **Step 1: Add the failing contract test**

Add assertions that require `river-svg-back`, `river-svg-front`, and `river-svg-wave`; require `river-depth`, `river-surface`, and `river-inner-light`; reject `waveGlow`, wave `<ellipse>`, and wave `<circle>`; require `wave-ripple-primary` and `wave-ripple-secondary`; reject every `.role-* { animation: ... }` rule.

```js
test('the river is layered 2.5D water with a low surface ripple', () => {
  for (const name of ['river-svg-back', 'river-svg-front', 'river-svg-wave', 'river-depth', 'river-surface', 'river-inner-light']) {
    assert.match(html, new RegExp(name));
  }
  assert.doesNotMatch(html, /waveGlow|<ellipse[^>]*class="wave|<circle[^>]*class="wave/);
  assert.match(html, /wave-ripple-primary/);
  assert.match(html, /wave-ripple-secondary/);
  assert.match(appSource, /dataset\.waveDepth/);
});

test('all ingredient role classes are static', () => {
  assert.doesNotMatch(css, /\.role-[^{]+\{[^}]*animation\s*:/s);
});
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tests/seasons-river-simulation.test.mjs`  
Expected: the two new tests fail because the simulation still has one flat SVG, `waveGlow`, ellipse/circle crest geometry, and role animations.

### Task 2: Build the 2.5D water ring and low ripple

**Files:**
- Modify: `work/seasons-river-simulation/index.html:40-69`
- Modify: `work/seasons-river-simulation/styles.css:248-300`
- Modify: `work/seasons-river-simulation/app.js:197-205`
- Test: `tests/seasons-river-simulation.test.mjs`

**Interfaces:**
- Consumes: `riverPath`, `waveCrest`, `placeWave(value)` and the existing four-season gradient.
- Produces: `river-system[data-wave-depth="front|back"]`; rear/full, front/partial, and wave SVG layers.

- [ ] **Step 1: Replace the single SVG with three coordinated layers**

Use the existing closed path for the rear ring. Add a front-only lower arc `M901 348 C913 520 730 624 500 620 C270 624 87 520 99 348`. Place the collection station between the rear and front layers by z-index. Keep the guide path in the rear SVG.

The wave SVG contains only open paths:

```html
<g class="wave-crest" id="waveCrest">
  <path class="wave-ripple-primary" d="M-28 1 C-18 -3 -9 -3 0 -1 C10 2 19 0 28 -3"/>
  <path class="wave-ripple-secondary" d="M-20 7 C-11 4 -3 4 6 5 C13 6 19 4 24 2"/>
  <path class="wave-ripple-foam" d="M-11 -3 C-7 -5 -4 -5 0 -4 M9 -5 C13 -7 16 -7 19 -6"/>
</g>
```

- [ ] **Step 2: Style visible water volume instead of a glowing stroke**

Give the full ring a soft shadow, a downward-offset dark depth stroke, a translucent surface stroke, a narrow inner-bank light, and a restrained dashed glint. Give the lower front arc matching surface/depth strokes above the collection bottle. Remove `waterBlur` source merging and remove `waveGlow` entirely.

- [ ] **Step 3: Make wave perspective and depth follow its path point**

Update `placeWave(value)` so the wave is smaller on the rear arc and larger on the front arc, and so `riverSystem.dataset.waveDepth` is `front` for points at or below the horizontal midpoint.

```js
const perspective = .82 + Math.max(0, Math.min(1, (point.y - 82) / 538)) * .22;
riverSystem.dataset.waveDepth = point.y >= 348 ? 'front' : 'back';
waveCrest.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle}) scale(${perspective})`);
```

- [ ] **Step 4: Run the focused test**

Run: `node tests/seasons-river-simulation.test.mjs`  
Expected: layered river and wave assertions pass; existing seven tests remain green except the static-role test until Task 3.

### Task 3: Freeze all 28 ingredient cutouts

**Files:**
- Modify: `work/seasons-river-simulation/styles.css:571-686`
- Test: `tests/seasons-river-simulation.test.mjs`

**Interfaces:**
- Consumes: existing `LAYOUTS`, `renderIngredients(id)`, ingredient role class names, and local RGBA files.
- Produces: unchanged ingredient placement with zero continuous or entrance motion on individual assets.

- [ ] **Step 1: Remove role animation declarations and keyframes**

Delete animation rules for drift, fall, unfurl, rise, splash, match, hero, roll, bloom, sway, glow, spiral, wipe, settle, and grow. Preserve only static visual distinctions such as reduced opacity for shadow/texture and a fixed subtle glow for resin/light roles.

```css
.role-shadow { opacity: .24; filter: grayscale(.15) blur(.2px); }
.role-texture { opacity: .22; mix-blend-mode: soft-light; }
.role-glow,
.role-light { filter: saturate(.95) drop-shadow(0 0 22px var(--detail-glow)); }
```

- [ ] **Step 2: Run the full simulation test**

Run: `node tests/seasons-river-simulation.test.mjs`  
Expected: all contract, data, reduced-motion, RGBA, wave, and static ingredient tests pass.

### Task 4: Browser verification and visual handoff

**Files:**
- Modify: `work/seasons-river-simulation/HANDOFF.md`
- Create: `output/playwright/river-2-5d-contact-sheet.png`

**Interfaces:**
- Consumes: local server URL on port 3011 and `window.SeasonsRiver` preview helpers.
- Produces: browser evidence for overview, four seasons, collection, image decoding, ingredient immobility, and console health.

- [ ] **Step 1: Verify all runtime assets and static positions**

Open the simulation at 1440×900. For each detail, assert every `.ingredient` has `complete === true` and `naturalWidth > 0`; record two bounding-rect snapshots 700ms apart and require exact equality.

- [ ] **Step 2: Capture the six-screen contact sheet**

Capture overview plus Spring, Summer, Autumn, Winter, and Collection details. Combine them into `output/playwright/river-2-5d-contact-sheet.png` for one-pass visual review.

- [ ] **Step 3: Run final gates**

Run: `node tests/seasons-river-simulation.test.mjs`  
Run: `python -m unittest tests.test_seasons_ingredient_cutouts -v`  
Expected: all tests pass; browser console reports 0 errors and 0 warnings.

- [ ] **Step 4: Update handoff**

Record implemented files, test counts, screenshot path, and any explicitly deferred visual issues in `work/seasons-river-simulation/HANDOFF.md`, keeping the file under 100 lines.
