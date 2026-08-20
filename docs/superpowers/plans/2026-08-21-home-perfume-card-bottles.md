# Homepage Perfume Card Bottles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the correct local perfume bottle into each of the 39 homepage product cards and add the approved one-shot 840ms selected-card animation.

**Architecture:** Keep the existing static card markup and add one JSON mapping block keyed by each card's existing `data-en`. A small initializer in `index.html` creates a shared bottle-stage structure for every card, while CSS owns ordinary/collector presentation and the one-shot animation. The existing scatter layout measures the real rendered card height so taller cards do not overlap.

**Tech Stack:** Static HTML/CSS/JavaScript, Node.js built-in test runner, Sharp metadata validation, Playwright CLI for 1440×900 browser verification.

## Global Constraints

- Desktop homepage only: 33 derivative cards and 6 collection cards.
- Modify only `index.html`, the focused automated test, verification artifacts, and handoff documentation.
- Reuse existing final local bottle assets; do not edit or generate bottle images.
- Preserve detail pages, pavilion pages, favorites, series switching, constellation layout, and collection rail.
- Add no third-party dependency.
- Under `prefers-reduced-motion: reduce`, remove translation animation and navigation delay.

---

### Task 1: Lock the 39-card bottle contract

**Files:**
- Create: `tests/home-perfume-card-bottles.test.mjs`
- Read: `index.html`
- Read: existing bottle assets under `images/` and `gallery/`

**Interfaces:**
- Consumes: `.frag-card[data-en]` and the future `<script id="perfumeBottleMap" type="application/json">` block.
- Produces: executable guarantees for exact product keys, local asset existence, image decodability, stage CSS, animation CSS, and reduced-motion behavior.

- [ ] **Step 1: Write the failing mapping test**

Create a Node test that reads `index.html`, extracts all 39 `data-en` card keys, parses `perfumeBottleMap`, and compares them to this exact key/path contract:

```js
const expected = {
  Blur: 'images/sojourn/sojourn-01-blur.png',
  Conflicts: 'images/sojourn/sojourn-02-conflicts.png',
  Flirt: 'images/sojourn/sojourn-03-flirt.png',
  Babel: 'images/sojourn/sojourn-04-babel.png',
  Breach: 'images/sojourn/sojourn-05-breach.png',
  Adieu: 'images/sojourn/sojourn-06-adieu.png',
  Iris: 'images/sojourn/sojourn-07-iris.png',
  'Sun&Moon': 'images/sojourn/sojourn-08-sun-and-moon.png',
  Pause: 'gallery/world/world-colors-01.png',
  'Our Melody': 'gallery/world/world-colors-02.png',
  'Last Word': 'gallery/world/world-colors-03.png',
  Respiration: 'gallery/world/world-colors-04.png',
  'Rising Sunset': 'gallery/world/world-colors-05.png',
  'Past Dream': 'gallery/world/world-colors-06.png',
  Prejudice: 'gallery/world/world-colors-07.png',
  Face: 'gallery/feast/assets/feast/rain_feast_01_face_cutout_v01.png',
  Gone: 'gallery/feast/assets/feast/rain_feast_02_gone_cutout_v01.png',
  Wait: 'gallery/feast/assets/feast/rain_feast_03_wait_cutout_v01.png',
  Bliss: 'gallery/feast/assets/feast/rain_feast_04_bliss_cutout_v01.png',
  Stay: 'gallery/feast/assets/feast/rain_feast_05_stay_cutout_v01.png',
  Decree: 'gallery/feast/assets/feast/rain_feast_06_decree_cutout_v01.png',
  Flash: 'gallery/cosmos/assets/perfume/cutouts/rain_cosmos_01_flash_cutout_v01.png',
  Present: 'gallery/cosmos/assets/perfume/cutouts/rain_cosmos_02_present_cutout_v02.png',
  Bygone: 'gallery/cosmos/assets/perfume/cutouts/rain_cosmos_03_bygone_cutout_v01.png',
  Lightyear: 'gallery/cosmos/assets/perfume/cutouts/rain_cosmos_04_lightyear_cutout_v01.png',
  Origin: 'gallery/cosmos/assets/perfume/cutouts/rain_cosmos_05_origin_cutout_v01.png',
  Spring: 'gallery/seasons/seasons-spring.png',
  Summer: 'gallery/seasons/seasons-summer.png',
  Autumn: 'gallery/seasons/seasons-autumn.png',
  Winter: 'gallery/seasons/seasons-winter.png',
  Fall: 'gallery/after/assets/perfume/cutouts/rain_after_01_fall_cutout_v02.png',
  Drift: 'gallery/after/assets/perfume/cutouts/rain_after_02_drift_cutout_v01.png',
  Shatter: 'gallery/after/assets/perfume/cutouts/rain_after_03_shatter_cutout_v02.png',
  Figment: 'images/sojourn/sojourn-collector-the-fable-i-tell-myself.png',
  Adorn: 'gallery/world/world-collector-prism-center-v01.png',
  Tonight: 'gallery/feast/assets/feast/rain_feast_collector_cutout_v01.png',
  Entropy: 'gallery/cosmos/assets/perfume/cutouts/rain_cosmos_entropy_cutout_v01.png',
  Migration: 'gallery/seasons/seasons-mother-recut-v2.png',
  Renew: 'gallery/after/assets/perfume/cutouts/rain_collection_06_to-what-comes-next_cutout_v01.png',
};
```

Assert exact deep equality, 39 unique cards, 39 unique entries, non-empty Chinese `alt`, finite `scale`/`y`, and a valid `tone` string.

- [ ] **Step 2: Add failing asset and behavior contracts**

For every `src`, resolve it from the repository root, assert `existsSync`, and use `sharp(path).metadata()` to assert width and height are positive. Also assert `index.html` contains `.frag-bottle-stage`, `@keyframes bottle-awaken`, `840ms`, `.bottle-awake`, `prefers-reduced-motion`, and the `is-unavailable` image fallback.

- [ ] **Step 3: Run the test and verify RED**

Run: `node --test tests/home-perfume-card-bottles.test.mjs`

Expected: FAIL because `perfumeBottleMap` and bottle-stage behavior do not exist.

---

### Task 2: Render bottles and preserve the layouts

**Files:**
- Modify: `index.html` card CSS, mapping data, initializer, and `scatterPanel()` measurement.
- Test: `tests/home-perfume-card-bottles.test.mjs`

**Interfaces:**
- Consumes: the exact 39-entry mapping from Task 1.
- Produces: `.frag-bottle-stage`, `.frag-bottle-drop`, and `.frag-bottle` inside every `.frag-card[data-en]`.

- [ ] **Step 1: Add the exact JSON mapping**

Add `<script id="perfumeBottleMap" type="application/json">` containing all Task 1 keys. Each value has:

```json
{"src":"local/path.png","alt":"中文名香水瓶","tone":"196,174,136","scale":1,"y":0}
```

Use each series' restrained glow tone; adjust `scale` and `y` only where transparent canvas padding makes the bottle visibly inconsistent.

- [ ] **Step 2: Add the bottle-stage initializer**

Add an initializer that parses the JSON, loops through `.frag-card[data-en]`, creates this markup, applies `--card-bottle-tone`, `--card-bottle-scale`, and `--card-bottle-y`, and inserts it before `.frag-series`:

```html
<div class="frag-bottle-stage">
  <i class="frag-bottle-drop" aria-hidden="true"></i>
  <img class="frag-bottle" src="…" alt="…" loading="lazy" decoding="async">
</div>
```

On `error`, add `is-unavailable` to the stage. Do not remove or replace existing card text or controls.

- [ ] **Step 3: Add ordinary and collector stage CSS**

Implement the approved 150–170px stage, centered `object-fit: contain` bottle, series-tone halo, elliptical floor shadow, subtle drop-shadow, and collector-specific gold backlight. Raise ordinary card minimum height to fit the stage and raise `.re-collection-gallery .collection-card-v2` minimum height so its text remains clear.

- [ ] **Step 4: Measure real card height in the scatter algorithm**

Replace fixed `CH=137` with the maximum rendered `.frag-link` height after bottle injection, with a desktop floor matching the new ordinary card height. Continue to use that `CH` for grid height, collision bounds, and constellation anchors.

- [ ] **Step 5: Run the focused test and verify GREEN**

Run: `node --test tests/home-perfume-card-bottles.test.mjs`

Expected: all focused tests PASS.

---

### Task 3: Add one-shot selected-card navigation motion

**Files:**
- Modify: `index.html` selected-state CSS and click behavior.
- Test: `tests/home-perfume-card-bottles.test.mjs`

**Interfaces:**
- Consumes: `.frag-bottle-stage` from Task 2 and existing `.frag-link` anchors.
- Produces: one replayable `.bottle-awake` state per unmodified primary activation.

- [ ] **Step 1: Add the approved animation CSS**

Create `bottle-awaken`, `bottle-halo-awaken`, `bottle-ripple-awaken`, and `bottle-drop-awaken` keyframes. The bottle peaks at `translateY(-11px) scale(1.018)` and settles at `translateY(-4px)` within 840ms. The selected card gets a restrained border/shadow change. No selected animation is infinite.

- [ ] **Step 2: Add replayable activation and delayed navigation**

For every `.frag-link`, ignore favorite-button clicks, non-primary clicks, modifier-key clicks, downloads, and `_blank`. If reduced motion is active, preserve immediate navigation. Otherwise prevent the default, remove `.bottle-awake` from all cards, force one layout read, add it to the chosen card, and call `window.location.assign(link.href)` after 840ms. Guard against duplicate activation with `data-bottle-navigating`.

- [ ] **Step 3: Run focused and repository tests**

Run:

```powershell
node --test tests/home-perfume-card-bottles.test.mjs
node --test tests/*.test.mjs
```

Expected: all tests PASS, zero failures.

---

### Task 4: Browser and visual verification

**Files:**
- Create: `output/playwright/home-card-bottles/` screenshots and contact sheet.
- Modify: `HANDOFF.md`

**Interfaces:**
- Consumes: completed homepage behavior.
- Produces: objective browser evidence and one low-cost visual review sheet.

- [ ] **Step 1: Run Playwright at 1440×900**

Open `http://localhost:3000/#series`, skip the entrance, and verify each of the six `.series-tab` states. For every state assert the active panel's image count equals its card count, every image is `complete` with positive `naturalWidth`, and no pair of card rectangles overlaps.

- [ ] **Step 2: Verify interaction behavior**

Intercept navigation on one ordinary and one collector card, activate each, and assert `.bottle-awake` appears immediately. Verify a favorite-button click does not add the class or navigate. Verify console errors remain zero.

- [ ] **Step 3: Capture and compose one review sheet**

Capture one 1440×900 state for each series plus the collection rail. Use Sharp to compose a labeled contact sheet and inspect only that sheet. Confirm bottle containment, optical sizing, text/control clearance, and ordinary/collector contrast.

- [ ] **Step 4: Write handoff and final verification**

Update `HANDOFF.md` to no more than 100 lines with status, changed files, test totals, artifact paths, and no further work. Run `git diff --check`, the focused test, the full Node suite, and a final Sharp metadata check on the review sheet before reporting completion.
