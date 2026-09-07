# Seasons Circular River Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an isolated, high-fidelity desktop simulation of the approved RAIN「四季所生」circular-river experience without modifying the live gallery.

**Architecture:** A standalone HTML/CSS/JavaScript microsite under `work/seasons-river-simulation/` loads the existing five bottle images and ingredient manifest from the live repository through a local static server rooted at `C:\Users\Ara`. A small state controller owns intro, river, seasonal-detail, closure, and collection-detail states; CSS custom properties receive the wave progress and interpolate the background between seasonal OKLCH palettes.

**Tech Stack:** Semantic HTML5, modern CSS/OKLCH/SVG, vanilla JavaScript, Node `node:test`, Playwright CLI.

## Global Constraints

- Do not modify `C:\Users\Ara\rain-website\gallery\seasons\` or any other gallery.
- Use only the five existing bottle images and the 28 existing ingredient images.
- Desktop only: validate 1440×900 and 1920×1080.
- Summer top notes are exactly `无花果 · 杜松`.
- The automatic sequence is spring → summer → autumn → winter → spring.
- The collection detail opens only by explicit user activation.
- Honor `prefers-reduced-motion`, UTF-8, keyboard activation, and `../index.html` semantics in the eventual production design.

---

### Task 1: Contract test and simulation shell

**Files:**
- Create: `tests/seasons-river-simulation.test.mjs`
- Create: `work/seasons-river-simulation/index.html`
- Create: `work/seasons-river-simulation/styles.css`
- Create: `work/seasons-river-simulation/app.js`

**Interfaces:**
- Consumes: Existing manifest and bottle paths below `/rain-website/gallery/seasons/`.
- Produces: `window.SeasonsRiver`, with `openDetail(id)`, `closeDetail()`, `toggleFlow()`, `skipIntro()`, and `setWaveProgress(value)`.

- [ ] **Step 1: Write the failing contract test**

Use Node `node:test` to load the simulation files and assert observable contracts: all files exist; HTML contains five bottle controls, pause/skip/back controls, and semantic detail regions; JS exports the public controller, exact season order and exact fragrance notes; CSS contains a reduced-motion media query.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: FAIL because the simulation files do not exist.

- [ ] **Step 3: Add the minimal semantic shell**

Create the three simulation files with the required DOM regions and controller signatures, but no visual polish beyond making the states addressable.

- [ ] **Step 4: Run the test and verify GREEN**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: PASS with zero failures.

### Task 2: Circular-river composition and gradient engine

**Files:**
- Modify: `work/seasons-river-simulation/index.html`
- Modify: `work/seasons-river-simulation/styles.css`
- Modify: `work/seasons-river-simulation/app.js`
- Modify: `tests/seasons-river-simulation.test.mjs`

**Interfaces:**
- Consumes: `setWaveProgress(value)` where `value` is normalized to `[0, 1)`.
- Produces: CSS properties `--wave-x`, `--wave-y`, `--season-from`, `--season-to`, `--season-mix`, and `data-active-season`.

- [ ] **Step 1: Add failing behavioral assertions**

Test the pure interpolation helpers with literal expected values at progress `0`, `.125`, `.25`, `.5`, `.75`, and `.875`; verify `.875` maps winter toward spring rather than back to black.

- [ ] **Step 2: Run RED**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: FAIL because interpolation helpers and river composition are absent.

- [ ] **Step 3: Implement the river and color interpolation**

Build an irregular SVG water ring, four fixed cardinal bottle stations, centered collection bottle, conic seasonal underpainting, moving wave crest, and a two-layer OKLCH background that continuously interpolates between adjacent seasons.

- [ ] **Step 4: Run GREEN**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: PASS.

### Task 3: Automatic journey and full-screen details

**Files:**
- Modify: `work/seasons-river-simulation/index.html`
- Modify: `work/seasons-river-simulation/styles.css`
- Modify: `work/seasons-river-simulation/app.js`
- Modify: `tests/seasons-river-simulation.test.mjs`

**Interfaces:**
- Consumes: Season records `{id, nameCn, nameEn, number, notes, story, rainClass}` and manifest assets.
- Produces: Deterministic controller states `intro`, `river`, `season-detail`, `closure`, `collection-detail`, plus `data-simulation-state` on `<body>`.

- [ ] **Step 1: Add failing state-transition tests**

Assert that arrivals open only the corresponding seasonal detail, winter transitions to closure and then spring, collection cannot be opened by `arriveAtSeason`, and explicit `openDetail('collection')` works.

- [ ] **Step 2: Run RED**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: FAIL on missing transitions.

- [ ] **Step 3: Implement the state controller and detail renderer**

Add auto movement, rain triggers, pause/resume, skip, Escape/back, pointer/keyboard pause, four seasonal detail layouts, and collection-only manual entry. Fetch the manifest and render every ingredient once in its corresponding detail background with classes derived from `motionRole`.

- [ ] **Step 4: Run GREEN**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: PASS.

### Task 4: Desktop visual polish and reduced motion

**Files:**
- Modify: `work/seasons-river-simulation/styles.css`
- Modify: `work/seasons-river-simulation/app.js`

**Interfaces:**
- Consumes: State and motion-role classes from Tasks 2–3.
- Produces: Finished 1440×900 and 1920×1080 visual simulation.

- [ ] **Step 1: Apply the approved art direction**

Use a deep-water neutral, spatial conic seasonal field, wave-synchronized temporal gradient, mist/noise layers, restrained serif typography, fixed cardinal stations, large product scale, and background-only ingredient staging. Avoid glass-card UI, neon edges, decorative gold, and hard color sectors.

- [ ] **Step 2: Add meaningful motion only**

Use linear motion only for the wave path, long ease-out for seasonal rain/detail entries, asymmetric faster exits, and distinct motion-role keyframes. Keep labels stable while backgrounds move.

- [ ] **Step 3: Add reduced-motion behavior**

Disable automatic travel and detail opening, hide repeated rain/wave motion, show the completed static ring, and retain click/keyboard access to all five details.

- [ ] **Step 4: Re-run contract tests**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Expected: PASS with zero failures.

### Task 5: Browser QA, contact sheet, and handoff

**Files:**
- Create: `output/playwright/seasons-river-*.png`
- Create: `output/playwright/seasons-river-contact-sheet.png`
- Create: `HANDOFF.md`

**Interfaces:**
- Consumes: The completed simulation served from `C:\Users\Ara`.
- Produces: Visual evidence and a ≤100-line continuation handoff.

- [ ] **Step 1: Serve and inspect in a real browser**

Run a static server rooted at `C:\Users\Ara`, open the simulation at 1440×900, snapshot before using element refs, and inspect console/network errors.

- [ ] **Step 2: Capture required visual states**

Capture intro, river overview, spring detail, summer detail, autumn detail, winter detail, winter→spring midpoint, closure, and collection detail.

- [ ] **Step 3: Programmatically build one contact sheet**

Assemble the captures into a labeled grid and inspect the sheet once instead of opening every full-resolution screenshot separately.

- [ ] **Step 4: Run final verification**

Run: `node --test tests/seasons-river-simulation.test.mjs`  
Check: no failed requests, no console errors, five bottles visible, 28 ingredients rendered, collection manual-only, winter→spring gradient continuous.

- [ ] **Step 5: Write handoff**

Record progress, preview URL, artifact paths, test command/result, and the single next step: await user visual approval before touching the live gallery.
