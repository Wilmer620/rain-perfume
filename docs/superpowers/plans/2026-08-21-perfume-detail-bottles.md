# Perfume Detail Bottle Displays Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the same correct real perfume bottle from each homepage card in the centered hero display of all 39 perfume detail pages.

**Architecture:** Keep `regen_detail.py` as the only detail-page template and treat the existing homepage `perfumeBottleMap` JSON as the canonical bottle metadata. Make `build-final.py` safe to import, load and validate the 39-item map during detail generation, attach one bottle configuration to each product, and regenerate all static detail pages from the shared template.

**Tech Stack:** Python 3 static generation, standalone HTML/CSS/JavaScript, Node.js test runner, Sharp image decoding, Playwright CLI, Sharp contact-sheet composition.

## Global Constraints

- Implement approved B「中央藏品台」 only.
- Preserve all existing copy, notes, narrative, navigation, SEO titles, and route targets.
- Use the exact 39 image paths already present in homepage `perfumeBottleMap`.
- Ordinary products retain the warm cream hero; the six collection products retain the dark gold hero.
- Use no new fonts, runtime libraries, or external network assets.
- Add a one-shot approximately 900ms bottle entrance and a `prefers-reduced-motion` fallback.
- Hide the bottle stage on image failure without hiding the rest of the detail page.
- Desktop is the acceptance target; do not add a new mobile/responsive redesign.

## File Structure

- Modify `build-final.py`: prevent an import from rewriting `index.html`; direct execution still rebuilds the homepage.
- Modify `regen_detail.py`: load/validate homepage bottle metadata, attach it to 39 products, output the centered bottle stage and its CSS.
- Create `tests/perfume-detail-bottles.test.mjs`: contract tests for import safety, 39 routes, map parity, decoded assets, markup, accessibility, motion, and fallback.
- Regenerate `perfume/*.html`: 39 generated artifacts; never hand-edit individual pages.
- Create untracked `output/playwright/perfume-detail-bottles/`: seven 1440×900 representative screenshots and one contact sheet.

---

### Task 1: Make the data module safe to import

**Files:**
- Modify: `build-final.py:3038-3044`
- Create: `tests/perfume-detail-bottles.test.mjs`

**Interfaces:**
- Consumes: existing top-level `html` and `output_path` values in `build-final.py`.
- Produces: direct execution writes `index.html`; module import exposes data/functions without a filesystem write.

- [ ] **Step 1: Write the failing import-safety test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildSource = fs.readFileSync(path.join(root, 'build-final.py'), 'utf8');

test('build-final only writes the homepage when executed directly', () => {
  assert.match(buildSource, /if __name__ == ['"]__main__['"]:/);
  assert.match(buildSource, /if __name__ == ['"]__main__['"]:[\s\S]*with open\(output_path/);
});
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test tests/perfume-detail-bottles.test.mjs`

Expected: FAIL because `build-final.py` writes `index.html` unconditionally.

- [ ] **Step 3: Guard the homepage write**

Replace the final write block with:

```python
def main():
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f'Built: {output_path}')

if __name__ == '__main__':
    main()
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node --test tests/perfume-detail-bottles.test.mjs`

Expected: 1 test passes.

- [ ] **Step 5: Commit the import-safety change**

```bash
git add build-final.py tests/perfume-detail-bottles.test.mjs
git commit -m "fix: make homepage builder import safe"
```

---

### Task 2: Specify the 39-page bottle contract

**Files:**
- Modify: `tests/perfume-detail-bottles.test.mjs`
- Test: `index.html`, `regen_detail.py`, `perfume/*.html`, all mapped PNG assets

**Interfaces:**
- Consumes: `<script id="perfumeBottleMap" type="application/json">` from `index.html`.
- Produces: assertions that every generated detail route exposes exactly one matching `.detail-bottle`.

- [ ] **Step 1: Add helpers that parse the canonical homepage map**

```js
import sharp from 'sharp';

const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mapMatch = homepage.match(/<script id="perfumeBottleMap" type="application\/json">([\s\S]*?)<\/script>/);
assert.ok(mapMatch, 'homepage bottle map must exist');
const bottleMap = JSON.parse(mapMatch[1]);
const pages = fs.readdirSync(path.join(root, 'perfume')).filter((name) => name.endsWith('.html'));
```

- [ ] **Step 2: Add failing route, asset, and markup tests**

```js
test('all 39 detail pages render the homepage bottle asset once', () => {
  assert.equal(Object.keys(bottleMap).length, 39);
  assert.equal(pages.length, 39);
  for (const [key, config] of Object.entries(bottleMap)) {
    const slug = key.replaceAll('&', 'and').replaceAll(' ', '-').replaceAll("'", '').toLowerCase();
    const html = fs.readFileSync(path.join(root, 'perfume', `${slug}.html`), 'utf8');
    assert.equal((html.match(/class="detail-bottle"/g) || []).length, 1, key);
    assert.match(html, new RegExp(`src="\\.\\./${config.src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), key);
    assert.match(html, new RegExp(`alt="${config.alt}"`), key);
  }
});

test('all canonical bottle assets exist and decode', async () => {
  await Promise.all(Object.values(bottleMap).map(async ({ src }) => {
    const asset = path.join(root, src);
    assert.ok(fs.existsSync(asset), src);
    const metadata = await sharp(asset).metadata();
    assert.ok(metadata.width > 0 && metadata.height > 0, src);
  }));
});

test('detail generator defines the approved stage, motion and fallbacks', () => {
  const source = fs.readFileSync(path.join(root, 'regen_detail.py'), 'utf8');
  assert.match(source, /def load_bottle_map\(/);
  assert.match(source, /detail-bottle-stage/);
  assert.match(source, /@keyframes detail-bottle-arrive/);
  assert.match(source, /prefers-reduced-motion:reduce/);
  assert.match(source, /fetchpriority="high"/);
  assert.match(source, /onerror=/);
});
```

- [ ] **Step 3: Run and verify RED**

Run: `node --test tests/perfume-detail-bottles.test.mjs`

Expected: import-safety test passes; detail bottle tests fail because the generated pages have no bottle stage.

- [ ] **Step 4: Commit the failing contract**

```bash
git add tests/perfume-detail-bottles.test.mjs
git commit -m "test: specify detail page bottle displays"
```

---

### Task 3: Generate the approved centered bottle stage

**Files:**
- Modify: `regen_detail.py:1-320`
- Regenerate: `perfume/*.html`
- Test: `tests/perfume-detail-bottles.test.mjs`

**Interfaces:**
- Consumes: `load_bottle_map() -> dict[str, dict]` with `src`, `alt`, `tone`, `scale`, and `y`.
- Produces: each product has `bottle`; `gen_page(product) -> str` emits one `.detail-bottle-stage`.

- [ ] **Step 1: Load and validate the canonical map**

Add `json` to imports and define:

```python
ROOT = os.path.dirname(os.path.abspath(__file__))

def load_bottle_map():
    with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as handle:
        homepage = handle.read()
    match = re.search(
        r'<script id="perfumeBottleMap" type="application/json">([\s\S]*?)</script>',
        homepage,
    )
    if not match:
        raise RuntimeError('index.html is missing perfumeBottleMap')
    bottle_map = json.loads(match.group(1))
    if len(bottle_map) != 39:
        raise RuntimeError(f'expected 39 bottle mappings, found {len(bottle_map)}')
    return bottle_map
```

- [ ] **Step 2: Attach one bottle configuration to every product**

After assembling products, use the English key (`en_slug` for collection products) and fail on any missing mapping:

```python
bottle_map = load_bottle_map()
missing = []
for product in products:
    key = product.get('en_slug', product['en'])
    config = bottle_map.get(key)
    if config is None:
        missing.append(key)
        continue
    product['bottle'] = config
if missing:
    raise RuntimeError('missing bottle mappings: ' + ', '.join(missing))
return products
```

- [ ] **Step 3: Add the centered display CSS**

Add to the shared `CSS` template:

```css
.detail-bottle-stage{position:relative;isolation:isolate;width:min(330px,62vw);height:clamp(220px,32vh,292px);display:grid;place-items:center;margin:.8rem auto 1.35rem;pointer-events:none;--detail-tone:184,148,62;--detail-scale:1;--detail-y:0px}
.detail-bottle-stage::before{content:'';position:absolute;z-index:0;left:50%;bottom:12%;width:105%;height:54%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(var(--detail-tone),.20),transparent 68%);filter:blur(18px);animation:detail-halo-arrive 1.05s .12s cubic-bezier(.16,1,.3,1) both}
.detail-bottle-stage::after{content:'';position:absolute;z-index:1;left:50%;bottom:7%;width:62%;height:14px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(75,49,14,.24),rgba(var(--detail-tone),.08) 54%,transparent 74%);filter:blur(2px)}
.detail-bottle{position:relative;z-index:2;display:block;width:auto;height:100%;max-width:94%;object-fit:contain;transform:translateY(var(--detail-y)) scale(var(--detail-scale));transform-origin:center bottom;filter:drop-shadow(0 18px 16px rgba(66,44,13,.22)) saturate(.96);animation:detail-bottle-arrive .9s cubic-bezier(.16,1,.3,1) both}
.detail-bottle-stage.is-unavailable{display:none}
@keyframes detail-bottle-arrive{from{opacity:0;transform:translateY(calc(var(--detail-y) + 18px)) scale(var(--detail-enter-scale))}to{opacity:1;transform:translateY(var(--detail-y)) scale(var(--detail-scale))}}
@keyframes detail-halo-arrive{from{opacity:0;transform:translateX(-50%) scale(.72)}to{opacity:1;transform:translateX(-50%) scale(1)}}
.hero.collection .detail-bottle-stage::before{background:radial-gradient(ellipse,rgba(220,178,78,.3),transparent 70%)}
.hero.collection .detail-bottle-stage::after{background:radial-gradient(ellipse,rgba(232,193,100,.22),rgba(149,109,35,.08) 55%,transparent 74%)}
.hero.collection .detail-bottle{filter:drop-shadow(0 20px 18px rgba(0,0,0,.62)) brightness(1.04)}
@media(prefers-reduced-motion:reduce){.detail-bottle,.detail-bottle-stage::before{animation:none!important}}
```

- [ ] **Step 4: Emit the stage between kicker and title**

Build the inline custom properties from the mapped metadata and insert this markup immediately after `.hero-kicker`:

```python
bottle = p['bottle']
bottle_style = (
    f"--detail-tone:{bottle['tone']};"
    f"--detail-scale:{bottle['scale']};"
    f"--detail-enter-scale:{bottle['scale'] * .97};"
    f"--detail-y:{bottle['y']}px"
)
bottle_html = f'''<div class="detail-bottle-stage" style="{bottle_style}">
<img class="detail-bottle" src="../{bottle['src']}" alt="{bottle['alt']}" loading="eager" fetchpriority="high" decoding="async" onerror="this.parentElement.classList.add('is-unavailable')">
</div>'''
```

- [ ] **Step 5: Put generation behind a callable entry point**

```python
def main():
    print(f'组装产品数据: {len(PRODUCTS)} 款')
    for product in PRODUCTS:
        slug = _slug(product.get('en_slug', product['en']))
        path = os.path.join(ROOT, 'perfume', slug + '.html')
        with open(path, 'w', encoding='utf-8') as handle:
            handle.write(gen_page(product))
    print(f'生成详情页: {len(PRODUCTS)}/39')

if __name__ == '__main__':
    main()
```

- [ ] **Step 6: Regenerate all pages**

Run: `python regen_detail.py`

Expected: `组装产品数据: 39 款` and `生成详情页: 39/39`.

- [ ] **Step 7: Run focused tests and verify GREEN**

Run: `node --test tests/perfume-detail-bottles.test.mjs`

Expected: all detail bottle tests pass; all 39 mapped assets decode.

- [ ] **Step 8: Verify generated scope and commit**

Run: `git diff --check`

Run: `git status --short perfume regen_detail.py tests/perfume-detail-bottles.test.mjs build-final.py`

Expected: only the generator, test, and 39 intended detail pages are changed.

```bash
git add regen_detail.py perfume tests/perfume-detail-bottles.test.mjs
git commit -m "feat: add bottles to perfume detail heroes"
```

---

### Task 4: Browser verification and visual closeout

**Files:**
- Create, untracked: `output/playwright/perfume-detail-bottles/01-sojourn.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/02-world.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/03-feast.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/04-cosmos.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/05-seasons.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/06-after.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/07-collection.png`
- Create, untracked: `output/playwright/perfume-detail-bottles/perfume-detail-bottles-contact-sheet.png`
- Modify: `C:\Users\Ara\Documents\ChatGPT\rain网站\HANDOFF.md`

**Interfaces:**
- Consumes: generated pages served from `http://localhost:3000/perfume/`.
- Produces: one evidence report and one visual contact sheet; no production API.

- [ ] **Step 1: Run the complete JavaScript suite**

Run: `node --test tests/*.test.mjs`

Expected: the new focused tests pass. Record any existing unrelated baseline failures without modifying their pages or tests.

- [ ] **Step 2: Open representative routes at 1440×900**

Use these exact routes:

```text
http://localhost:3000/perfume/breach.html
http://localhost:3000/perfume/pause.html
http://localhost:3000/perfume/face.html
http://localhost:3000/perfume/present.html
http://localhost:3000/perfume/autumn.html
http://localhost:3000/perfume/fall.html
http://localhost:3000/perfume/entropy.html
```

- [ ] **Step 3: Programmatically verify every page**

For all 39 routes assert:

```js
const bottle = page.locator('.detail-bottle');
await bottle.waitFor({ state: 'visible' });
const state = await bottle.evaluate((img) => ({
  complete: img.complete,
  naturalWidth: img.naturalWidth,
  rect: img.getBoundingClientRect().toJSON(),
  viewport: { width: innerWidth, height: innerHeight },
}));
```

Require `complete === true`, `naturalWidth > 0`, and the bottle rectangle fully inside the 1440×900 viewport. Check the bottle, Chinese title, rain sentence, and tags for pairwise intersections; require zero overlap area greater than one square pixel.

- [ ] **Step 4: Capture seven representative screenshots**

Wait for `document.fonts.ready`, image decode, and 1.2 seconds of entrance motion before each screenshot. Save the routes in the order listed above using the seven filenames in this task.

- [ ] **Step 5: Build and inspect one contact sheet**

Use Sharp to resize the seven screenshots into a warm cream 4×2 grid with fine gold dividers and Chinese labels. The eighth tile contains the acceptance summary. Inspect only the contact sheet, not seven full-resolution images separately.

- [ ] **Step 6: Apply only evidence-backed global corrections**

If the contact sheet shows a systemic sizing or vertical-spacing issue, change only the shared `.detail-bottle-stage` dimensions or margins, rerun `python regen_detail.py`, and rerun focused tests and screenshots. Do not alter the already approved homepage card calibration, copy, routes, or the selected B composition.

- [ ] **Step 7: Write the handoff and final verification**

Write at most 100 lines to `C:\Users\Ara\Documents\ChatGPT\rain网站\HANDOFF.md` containing status, commits, changed paths, test totals, browser totals, contact-sheet path, known unrelated failures, and no unsolicited next phase.

Run:

```text
node --test tests/perfume-detail-bottles.test.mjs
git diff --check
git status --short
```

Expected: focused tests pass, no whitespace errors, implementation files are committed, and only pre-existing/untracked artifacts remain.
