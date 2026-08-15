# RAIN「世界之色」纵向白光长廊 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `gallery/world/` 重建为序章、七个单瓶世界与典藏“着我之境”组成的桌面端纵向白光长廊，并为八款展品提供完整、可访问、内容准确的全屏档案。

**Architecture:** `index.html` 只保留语义结构和无脚本退路，`world.css` 负责桌面版编辑式空间与材质，`world.js` 维护唯一 `EXHIBITS` 数据、章节渲染、IntersectionObserver、hash 档案路由与焦点管理。静态 Node 测试把展馆数据逐字段与八个官网详情页比对；Playwright 和 Python 拼图脚本负责桌面交互与视觉门禁。

**Tech Stack:** HTML5、CSS Custom Properties、SVG、原生 JavaScript、Node.js `node:test`、Playwright CLI、Python Pillow；不引入 WebGL、Three.js、动画库或新 npm 依赖。

## Global Constraints

- 唯一实施规格：`docs/superpowers/specs/2026-08-15-world-colors-refinement-design.md`。
- 只做桌面端 1440×900 与 1920×1080；不新增、调整或验收移动端/响应式规则。
- 产品名称、编号、雨句、叙事、香调逐字读取八个 `perfume/*.html`；视觉映射读取 14 手册。
- “无色光谱典藏瓶”只作终章展台标签；正式名称必须是“着我之境 / The World Through Me”，编号“典藏 · NO.02”。
- 使用 Noto Serif SC / Cormorant Garamond / Inter；暖米白、纸纤维、雾气、湿润反光；金色目标 10%，上限 12%。
- 瓶子始终是主角，单瓶可视高度不少于 430px；禁止大棱镜、冷色霓虹、彩虹描边和 CSS 假瓶。
- 继续使用现有七组 shell/liquid RGBA 与典藏 PNG；不重新生成、不覆盖。
- 所有中文 UTF-8；支持 `prefers-reduced-motion`、键盘、Escape、焦点恢复和浏览器返回。
- 不修改 `build-final.py`、八个官网详情页、主站、总馆或其他展馆；不混入现有脏工作树。

---

## File Map

- Backup: `C:/Users/Ara/Documents/ChatGPT/rain网站/work/backups/world-index-pre-long-corridor-20260815.html`
- Replace: `gallery/world/index.html`
- Create: `gallery/world/world.css`
- Create: `gallery/world/world.js`
- Create: `tests/world-gallery.test.mjs`
- Create: `scripts/make-world-contact-sheets.py`
- Reuse unchanged: `gallery/world/world-colors-{01..07}-{shell,liquid}.png`
- Reuse unchanged: `gallery/world/world-collector-prism-center-v01.png`
- Output only: `output/playwright/world-*.png`

### Public interfaces locked by this plan

```js
function renderJourney(exhibits = EXHIBITS) {}
function setActiveChapter(slug) {}
function openArchive(slug, origin = document.activeElement) {}
function closeArchive({ restoreHistory = true } = {}) {}
function syncArchiveFromHash() {}
function setMotionMode(reduced) {}
```

Each exhibit record must expose:

```js
{
  slug, number, type, cn, en, rainLine, narrative,
  topNotes, heartNotes, baseNotes, bottleArt,
  shell, liquid, accent, rgb, visualKey
}
```

---

### Task 1: Protect the baseline and establish failing content contracts

**Files:**
- Backup: `C:/Users/Ara/Documents/ChatGPT/rain网站/work/backups/world-index-pre-long-corridor-20260815.html`
- Create: `tests/world-gallery.test.mjs`
- Read: `perfume/adorn.html`, `perfume/pause.html`, `perfume/our-melody.html`, `perfume/last-word.html`, `perfume/respiration.html`, `perfume/rising-sunset.html`, `perfume/past-dream.html`, `perfume/prejudice.html`

**Interfaces:**
- Consumes: current gallery and the eight authoritative product pages.
- Produces: `DETAIL_SOURCES`, `readOfficialDetail(slug)`, `extractExhibits(js)`, and failing contracts used by every later task.

- [ ] **Step 1: Make a recoverable baseline copy and verify it byte-for-byte**

```powershell
New-Item -ItemType Directory -Force -Path 'C:\Users\Ara\Documents\ChatGPT\rain网站\work\backups'
Copy-Item -LiteralPath 'C:\Users\Ara\rain-website\gallery\world\index.html' -Destination 'C:\Users\Ara\Documents\ChatGPT\rain网站\work\backups\world-index-pre-long-corridor-20260815.html'
Get-FileHash 'C:\Users\Ara\rain-website\gallery\world\index.html','C:\Users\Ara\Documents\ChatGPT\rain网站\work\backups\world-index-pre-long-corridor-20260815.html'
```

Expected: both SHA-256 hashes are identical.

- [ ] **Step 2: Write the official-detail parser and source-integrity test**

```js
const DETAIL_SOURCES = Object.freeze({
  adorn: 'adorn.html', pause: 'pause.html', 'our-melody': 'our-melody.html',
  'last-word': 'last-word.html', respiration: 'respiration.html',
  'rising-sunset': 'rising-sunset.html', 'past-dream': 'past-dream.html',
  prejudice: 'prejudice.html',
});

function textFrom(html, pattern) {
  const match = html.match(pattern);
  assert.ok(match, `missing ${pattern}`);
  return match[1].replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
}

function readOfficialDetail(slug) {
  const html = readFileSync(join(root, 'perfume', DETAIL_SOURCES[slug]), 'utf8');
  const notes = [...html.matchAll(/<div class="nb-note">([\s\S]*?)<\/div>/g)]
    .map((match) => textFrom(match[0], /<div class="nb-note">([\s\S]*?)<\/div>/).split('\n').at(-1));
  return {
    cn: textFrom(html, /<h1 class="hero-cn">([\s\S]*?)<\/h1>/),
    en: textFrom(html, /<p class="hero-en">([\s\S]*?)<\/p>/),
    rainLine: textFrom(html, /<p class="hero-rain">([\s\S]*?)<\/p>/),
    narrative: textFrom(html, /<div class="narr-text"><p>([\s\S]*?)<\/p><\/div>/),
    notes,
  };
}

function extractExhibits(js) {
  const match = js.match(/const EXHIBITS = Object\.freeze\((\[[\s\S]*?\n\])\);/);
  assert.ok(match, 'world.js must expose a literal EXHIBITS array');
  return Function(`return (${match[1]})`)();
}

test('all eight official detail sources are parseable and named correctly', () => {
  const expected = {
    adorn:['着我之境','The World Through Me'], pause:['脉搏','Pause'],
    'our-melody':['共鸣','Our Melody'], 'last-word':['明日','Last Word'],
    respiration:['光合','Respiration'], 'rising-sunset':['潮汐','Rising Sunset'],
    'past-dream':['旧心事','Past Dream'], prejudice:['我独我','Prejudice'],
  };
  for (const [slug, names] of Object.entries(expected)) {
    const detail = readOfficialDetail(slug);
    assert.deepEqual([detail.cn, detail.en], names);
    assert.equal(detail.notes.length, 3);
    assert.ok(detail.rainLine.startsWith('雨，落在'));
    assert.ok(detail.narrative.length > 80);
  }
});
```

- [ ] **Step 3: Run the source-integrity test**

Run: `node --test tests/world-gallery.test.mjs`

Expected: PASS for all eight official pages.

- [ ] **Step 4: Commit the parser contract**

```powershell
git add tests/world-gallery.test.mjs
git commit -m "test: lock world colors official sources"
```

---

### Task 2: Build semantic HTML and the canonical exhibit data

**Files:**
- Replace: `gallery/world/index.html`
- Create: `gallery/world/world.js`
- Test: `tests/world-gallery.test.mjs`

**Interfaces:**
- Consumes: `readOfficialDetail(slug)` contracts from Task 1 and existing PNG names.
- Produces: `EXHIBITS`, nine semantic chapters, archive dialog skeleton, no-script links, and the DOM hooks used by Tasks 3–7.

- [ ] **Step 1: Add failing semantic and data contracts**

```js
test('the gallery exposes the corridor, archives, and canonical records', () => {
  const html = readFileSync(galleryPath, 'utf8');
  const js = readFileSync(galleryJsPath, 'utf8');
  assert.match(html, /<link rel="stylesheet" href="world\.css">/);
  assert.match(html, /<script src="world\.js" defer><\/script>/);
  assert.equal((html.match(/data-chapter=/g) || []).length, 9);
  assert.match(html, /id="archiveDialog"/);
  const exhibits = extractExhibits(js);
  assert.equal(exhibits.length, 8);
  for (const exhibit of exhibits) {
    const official = readOfficialDetail(exhibit.slug);
    assert.equal(exhibit.cn, official.cn);
    assert.equal(exhibit.en, official.en);
    assert.equal(exhibit.rainLine, official.rainLine);
    assert.equal(exhibit.narrative, official.narrative);
    assert.deepEqual([exhibit.topNotes, exhibit.heartNotes, exhibit.baseNotes], official.notes);
    assert.ok(exhibit.bottleArt.length > 20);
  }
});
```

- [ ] **Step 2: Run the semantic contract and verify it fails**

Run: `node --test --test-name-pattern="corridor, archives" tests/world-gallery.test.mjs`

Expected: FAIL because `world.js`, nine semantic chapters, archives, and canonical `EXHIBITS` do not yet exist.

- [ ] **Step 3: Replace the single-screen laboratory DOM with semantic corridor markup**

```html
<link rel="stylesheet" href="world.css">
<script src="world.js" defer></script>
<main id="worldJourney" class="world-journey">
  <section id="prologue" class="chapter chapter--prologue" data-chapter="prologue"></section>
  <div id="productChapters"></div>
  <section id="collection" class="chapter chapter--collection" data-chapter="adorn"></section>
</main>
<nav id="journeyRail" class="journey-rail" aria-label="世界之色旅程"></nav>
<dialog id="archiveDialog" class="archive" aria-labelledby="archiveName"></dialog>
<noscript><nav aria-label="世界之色产品档案">
  <a href="../../perfume/pause.html">01 脉搏 / Pause</a>
  <a href="../../perfume/our-melody.html">02 共鸣 / Our Melody</a>
  <a href="../../perfume/last-word.html">03 明日 / Last Word</a>
  <a href="../../perfume/respiration.html">04 光合 / Respiration</a>
  <a href="../../perfume/rising-sunset.html">05 潮汐 / Rising Sunset</a>
  <a href="../../perfume/past-dream.html">06 旧心事 / Past Dream</a>
  <a href="../../perfume/prejudice.html">07 我独我 / Prejudice</a>
  <a href="../../perfume/adorn.html">典藏 · NO.02 着我之境 / The World Through Me</a>
</nav></noscript>
```

The header link remains `../index.html` and is labeled “返回漂浮总馆”.

- [ ] **Step 4: Define and freeze all eight exhibit records**

Use the exact source mapping:

```js
const SOURCE_ROWS = Object.freeze([
  ['pause','01','series','脉搏','Pause','#bd6571','189,101,113','pulse'],
  ['our-melody','02','series','共鸣','Our Melody','#d28a62','210,138,98','resonance'],
  ['last-word','03','series','明日','Last Word','#c9b65d','201,182,93','dawn'],
  ['respiration','04','series','光合','Respiration','#759b72','117,155,114','photosynthesis'],
  ['rising-sunset','05','series','潮汐','Rising Sunset','#6e9fa1','110,159,161','tide'],
  ['past-dream','06','series','旧心事','Past Dream','#71839f','113,131,159','memory'],
  ['prejudice','07','series','我独我','Prejudice','#80678d','128,103,141','self'],
  ['adorn','NO.02','collection','着我之境','The World Through Me','#b8943e','184,148,62','gallery'],
]);
```

Create one literal frozen record for each `SOURCE_ROWS` entry. Copy `rainLine`, `narrative`, and the three note tiers from the corresponding official HTML; copy `bottleArt` from design-spec section 5. The Task 1 parser compares every copied field, so any omission or paraphrase remains red. Ordinary asset paths are `world-colors-${number}-shell.png` and `world-colors-${number}-liquid.png`; the collection uses `world-collector-prism-center-v01.png` for both visual layers without duplicating the image.

- [ ] **Step 5: Render chapters and the journey rail from `EXHIBITS`**

```js
function bottleMarkup(exhibit, decorative = false) {
  if (exhibit.type === 'collection') {
    return `<img class="bottle bottle--collector" src="${exhibit.shell}" alt="${decorative ? '' : exhibit.cn}">`;
  }
  return `<span class="bottle-stack"><img class="bottle-liquid" src="${exhibit.liquid}" alt=""><img class="bottle-shell" src="${exhibit.shell}" alt="${decorative ? '' : exhibit.cn}"></span>`;
}

function renderJourney(exhibits = EXHIBITS) {
  productChapters.innerHTML = exhibits.filter((x) => x.type === 'series')
    .map((x, i) => chapterMarkup(x, i)).join('');
  journeyRail.innerHTML = exhibits.map((x) =>
    `<a href="#chapter-${x.slug}" data-rail="${x.slug}">${x.type === 'collection' ? 'C' : x.number}</a>`
  ).join('');
}
```

- [ ] **Step 6: Run the static contracts**

Run: `node --test tests/world-gallery.test.mjs`

Expected: content and semantic tests PASS; style, interaction, reduced-motion, and visual assertions remain intentionally absent until later tasks.

- [ ] **Step 7: Commit the semantic/data slice**

```powershell
git add gallery/world/index.html gallery/world/world.js tests/world-gallery.test.mjs 'gallery/world/*.png'
git commit -m "feat: build world colors corridor structure"
```

---

### Task 3: Implement the warm editorial corridor and bottle-first layout

**Files:**
- Create: `gallery/world/world.css`
- Modify: `tests/world-gallery.test.mjs`

**Interfaces:**
- Consumes: chapter, bottle, rail, and archive class names from Task 2.
- Produces: desktop layout tokens, paper/fog/wet-material layers, 430–560px bottle scale, typography hierarchy, and alternating chapter compositions.

- [ ] **Step 1: Add failing CSS-contract tests**

```js
test('the corridor uses the approved visual tokens and bottle scale', () => {
  const css = readFileSync(galleryCssPath, 'utf8');
  for (const value of ['#f8efe0', '#2a241a', '#444669', '#b8943e']) assert.match(css, new RegExp(value, 'i'));
  for (const family of ['Noto Serif SC', 'Cormorant Garamond', 'Inter']) assert.match(css, new RegExp(family));
  assert.match(css, /--bottle-h:\s*clamp\(430px,[^;]+560px\)/);
  assert.doesNotMatch(css, /neon|drop-shadow\([^)]*cyan|#00ffff/i);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `node --test --test-name-pattern="visual tokens" tests/world-gallery.test.mjs`

Expected: FAIL because `world.css` does not exist.

- [ ] **Step 3: Implement the desktop material and type system**

```css
:root {
  --paper:#f8efe0; --ink:#2a241a; --world:#444669;
  --gold:#b8943e; --gold-light:#d4b660;
  --bottle-h:clamp(430px,56vh,560px);
  --ease:cubic-bezier(.16,1,.3,1);
}
html,body{margin:0;background:var(--paper);color:var(--ink)}
body{font-family:"Noto Serif SC",serif}
.chapter{position:relative;min-height:100vh;isolation:isolate;overflow:hidden}
.chapter-title{font-family:"Noto Serif SC",serif}
.chapter-en{font-family:"Cormorant Garamond",Georgia,serif}
.chapter-index,.journey-rail{font-family:Inter,sans-serif;letter-spacing:.28em}
.bottle-stack,.bottle--collector{height:var(--bottle-h)}
```

Add three pointer-events-none material layers: SVG paper noise under 5% opacity, fog gradients under 18%, and a low horizontal wet reflection under 12%. Alternate chapter text/bottle alignment without changing bottle scale.

- [ ] **Step 4: Run tests and inspect computed desktop geometry**

Run: `node --test tests/world-gallery.test.mjs`

Expected: all current static tests PASS.

- [ ] **Step 5: Commit the visual foundation**

```powershell
git add gallery/world/world.css tests/world-gallery.test.mjs
git commit -m "feat: style world colors editorial corridor"
```

---

### Task 4: Connect natural scrolling to the cumulative white-light journey

**Files:**
- Modify: `gallery/world/world.js`
- Modify: `gallery/world/world.css`
- Modify: `tests/world-gallery.test.mjs`

**Interfaces:**
- Consumes: `[data-chapter]`, `[data-rail]`, exhibit `accent/rgb`, and `setMotionMode`.
- Produces: `observeChapters()`, `setActiveChapter(slug)`, cumulative color residue variables, and pause-on-hidden behavior.

- [ ] **Step 1: Add failing state-interface tests**

```js
for (const fn of ['renderJourney','observeChapters','setActiveChapter','pauseAmbient','resumeAmbient']) {
  assert.match(js, new RegExp(`function ${fn}\\(`));
}
assert.doesNotMatch(js, /scrollIntoView\(|scrollTo\(\{[\s\S]*?behavior\s*:/);
```

- [ ] **Step 2: Verify the state test fails**

Run: `node --test --test-name-pattern="state interfaces" tests/world-gallery.test.mjs`

Expected: FAIL with missing `observeChapters` or `setActiveChapter`.

- [ ] **Step 3: Implement chapter observation without scroll hijacking**

```js
function observeChapters() {
  const observer = new IntersectionObserver((entries) => {
    const active = entries.filter((e) => e.isIntersecting)
      .sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (active) setActiveChapter(active.target.dataset.chapter);
  }, { rootMargin:'-28% 0px -28% 0px', threshold:[0,.25,.5,.75] });
  document.querySelectorAll('[data-chapter]').forEach((node) => observer.observe(node));
}

function setActiveChapter(slug) {
  const index = EXHIBITS.findIndex((x) => x.slug === slug);
  document.documentElement.style.setProperty('--active-rgb', index < 0 ? '255,250,236' : EXHIBITS[index].rgb);
  document.documentElement.style.setProperty('--journey-step', String(index + 1));
  document.querySelectorAll('[data-rail]').forEach((x) => x.toggleAttribute('aria-current', x.dataset.rail === slug));
}
```

Use a fixed SVG light thread with one white core and up to seven low-opacity residue strokes. Residue strokes never exceed 16% opacity and never form a wide rainbow fan.

- [ ] **Step 4: Pause ambient work when the page is hidden**

```js
function pauseAmbient() { document.documentElement.classList.add('ambient-paused'); }
function resumeAmbient() { document.documentElement.classList.remove('ambient-paused'); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseAmbient(); else resumeAmbient();
});
```

- [ ] **Step 5: Run the full static suite and commit**

Run: `node --test tests/world-gallery.test.mjs`

```powershell
git add gallery/world/world.js gallery/world/world.css tests/world-gallery.test.mjs
git commit -m "feat: connect world colors light journey"
```

---

### Task 5: Add the seven scent vignettes and the collection frame

**Files:**
- Modify: `gallery/world/index.html`
- Modify: `gallery/world/world.css`
- Modify: `gallery/world/world.js`
- Modify: `tests/world-gallery.test.mjs`

**Interfaces:**
- Consumes: exhibit `visualKey`, chapter active state, and bottle markup.
- Produces: exactly one `.scent-vignette[data-visual]` per exhibit and a clickable `.collector-trigger`.

- [ ] **Step 1: Add failing visual-whitelist tests**

```js
const VISUAL_KEYS = ['pulse','resonance','dawn','photosynthesis','tide','memory','self','gallery'];
for (const key of VISUAL_KEYS) assert.match(js, new RegExp(`['"]${key}['"]`));
assert.match(html, /class="collector-trigger"/);
assert.doesNotMatch(html + css, /ambient-prism|OPTICAL CORE|420.?700 NM/i);
```

- [ ] **Step 2: Verify the whitelist test fails**

Run: `node --test --test-name-pattern="visual whitelist" tests/world-gallery.test.mjs`

Expected: FAIL until the old optical-lab vocabulary is removed and the collector is interactive.

- [ ] **Step 3: Render bounded, non-interactive scent layers**

```js
function vignetteMarkup(key) {
  return `<span class="scent-vignette scent-vignette--${key}" data-visual="${key}" aria-hidden="true"></span>`;
}
```

Use this whitelist to implement the exact design-spec section 5 mappings with CSS/SVG light, fog, ripples, paper shadows and texture masks:

```js
const VIGNETTE_PARTS = Object.freeze({
  pulse:['heartbeat-dust','saffron-thread','rose-shadow'],
  resonance:['meeting-beam-left','meeting-beam-right','incense-mist'],
  dawn:['sun-slit','pine-shadow','moss-glow'],
  photosynthesis:['dew-drop','fern-shadow','leaf-breath'],
  tide:['wave-ring','horizon-gold','driftwood-grain'],
  memory:['tyndall-dust','tea-steam','papyrus-shadow'],
  self:['purple-reflection','oud-smoke','leather-grain'],
  gallery:['frame-spotlight','gold-world','styrax-mist'],
});
```

Keep every vignette `pointer-events:none`; do not draw literal clip-art ingredients or add separate prism objects.

- [ ] **Step 4: Build the collection as a button inside a black picture frame**

```html
<button class="collector-trigger" type="button" data-open-archive="adorn"
  aria-label="打开典藏 着我之境 The World Through Me">
  <span class="collector-frame" aria-hidden="true"></span>
  <img src="world-collector-prism-center-v01.png" alt="">
  <span class="collector-caption">无色光谱典藏瓶</span>
</button>
```

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/world-gallery.test.mjs`

```powershell
git add gallery/world/index.html gallery/world/world.css gallery/world/world.js tests/world-gallery.test.mjs
git commit -m "feat: add world colors scent vignettes"
```

---

### Task 6: Implement complete hash-routed archives and focus recovery

**Files:**
- Modify: `gallery/world/index.html`
- Modify: `gallery/world/world.css`
- Modify: `gallery/world/world.js`
- Modify: `tests/world-gallery.test.mjs`

**Interfaces:**
- Consumes: `EXHIBITS`, `[data-open-archive]`, and the native `<dialog>` element.
- Produces: `archiveMarkup(exhibit)`, `openArchive`, `closeArchive`, `syncArchiveFromHash`, previous-focus and scroll restoration.

- [ ] **Step 1: Add failing archive tests**

```js
for (const id of ['archiveNumber','archiveName','archiveEnglish','archiveRain','archiveNarrative','archivePyramid','archiveArt']) {
  assert.match(html, new RegExp(`id="${id}"`));
}
for (const fn of ['openArchive','closeArchive','syncArchiveFromHash']) {
  assert.match(js, new RegExp(`function ${fn}\\(`));
}
assert.match(js, /popstate|hashchange/);
```

- [ ] **Step 2: Verify the archive test fails**

Run: `node --test --test-name-pattern="archive" tests/world-gallery.test.mjs`

Expected: FAIL because the complete archive fields and route functions are absent.

- [ ] **Step 3: Render every required field from the selected record**

```js
function fillArchive(x) {
  archiveNumber.textContent = x.type === 'collection' ? `典藏 · ${x.number}` : `NO.${x.number}`;
  archiveName.textContent = x.cn;
  archiveEnglish.textContent = x.en;
  archiveRain.textContent = x.rainLine;
  archiveNarrative.textContent = x.narrative;
  archivePyramid.innerHTML = [['前调',x.topNotes],['中调',x.heartNotes],['尾调',x.baseNotes]]
    .map(([label,notes],i) => `<section><span>0${i+1}</span><h3>${label}</h3><p>${notes}</p></section>`).join('');
  archiveArt.textContent = x.bottleArt;
}
```

- [ ] **Step 4: Implement hash history and focus restoration**

```js
function openArchive(slug, origin = document.activeElement) {
  const exhibit = EXHIBITS.find((x) => x.slug === slug);
  if (!exhibit) return;
  archiveOrigin = origin; archiveScrollY = scrollY; fillArchive(exhibit);
  history.pushState({ archive: slug }, '', `#exhibit-${slug}`);
  archiveDialog.showModal(); archiveDialog.querySelector('[data-close-archive]').focus();
}
function closeArchive({ restoreHistory = true } = {}) {
  if (restoreHistory && location.hash.startsWith('#exhibit-')) history.back();
  else { archiveDialog.close(); scrollTo(0, archiveScrollY); archiveOrigin?.focus(); }
}
function syncArchiveFromHash() {
  const slug = location.hash.startsWith('#exhibit-') ? location.hash.slice(9) : '';
  const exhibit = EXHIBITS.find((x) => x.slug === slug);
  if (!exhibit) { if (archiveDialog.open) closeArchive({ restoreHistory:false }); return; }
  fillArchive(exhibit);
  if (!archiveDialog.open) archiveDialog.showModal();
}
```

Handle Escape through the native dialog `cancel` event; handle `popstate` and initial `DOMContentLoaded` with `syncArchiveFromHash()`. An invalid hash must close the dialog and preserve the journey.

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/world-gallery.test.mjs`

```powershell
git add gallery/world/index.html gallery/world/world.css gallery/world/world.js tests/world-gallery.test.mjs
git commit -m "feat: add complete world colors archives"
```

---

### Task 7: Add reduced motion, failure fallbacks, and desktop metric gates

**Files:**
- Modify: `gallery/world/world.css`
- Modify: `gallery/world/world.js`
- Modify: `tests/world-gallery.test.mjs`

**Interfaces:**
- Consumes: all animated selectors and asset elements from Tasks 2–6.
- Produces: `setMotionMode`, static reduced-motion states, `.asset-failed` fallback, and deterministic metric assertions.

- [ ] **Step 1: Add failing reduced-motion and fallback tests**

```js
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
assert.match(js, /matchMedia\(['"]\(prefers-reduced-motion: reduce\)['"]\)/);
assert.match(js, /function setMotionMode\(/);
assert.match(js, /asset-failed/);
assert.doesNotMatch(js, /document\.createElement\(['"]canvas['"]\)/);
```

- [ ] **Step 2: Verify the gate fails**

Run: `node --test --test-name-pattern="reduced motion" tests/world-gallery.test.mjs`

Expected: FAIL until the explicit motion and fallback interfaces exist.

- [ ] **Step 3: Implement reduced motion and image failure handling**

```js
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
function setMotionMode(reduced) {
  document.documentElement.classList.toggle('reduce-motion', reduced);
}
motionQuery.addEventListener('change', (event) => setMotionMode(event.matches));
document.addEventListener('error', (event) => {
  if (event.target instanceof HTMLImageElement) event.target.closest('[data-exhibit]')?.classList.add('asset-failed');
}, true);
```

```css
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{scroll-behavior:auto!important;animation:none!important;transition-duration:.01ms!important}
  .rain-field,.scent-vignette::before,.scent-vignette::after{display:none!important}
  .chapter,.bottle-stack,.collector-trigger{opacity:1!important;transform:none!important}
}
```

- [ ] **Step 4: Add programmatic asset assertions**

The Node test invokes Python Pillow and requires ordinary layers to be exactly `(440,760,'RGBA',[0,0,0,0])` and the collector `(1120,1632,'RGBA',[0,0,0,0])` for size, mode, and four corner alpha values.

- [ ] **Step 5: Run all static gates and commit**

Run: `node --test tests/world-gallery.test.mjs`

```powershell
git add gallery/world/world.css gallery/world/world.js tests/world-gallery.test.mjs
git commit -m "test: harden world colors accessibility gates"
```

---

### Task 8: Browser QA, contact sheets, and final handoff

**Files:**
- Create: `scripts/make-world-contact-sheets.py`
- Create: `output/playwright/world-*.png`
- Modify: `HANDOFF.md`

**Interfaces:**
- Consumes: running `http://localhost:3000/gallery/world/`, the nine chapters, eight archives, and reduced-motion mode.
- Produces: journey, archive, and reduced-motion contact sheets plus final evidence.

- [ ] **Step 1: Run the full static suite**

Run: `node --test tests/world-gallery.test.mjs`

Expected: all tests PASS with no skipped assertions.

- [ ] **Step 2: Capture all desktop states with Playwright CLI**

Open a named session, resize to 1440×900, and capture:

```text
world-prologue.png
world-pause.png
world-our-melody.png
world-last-word.png
world-respiration.png
world-rising-sunset.png
world-past-dream.png
world-prejudice.png
world-collection.png
world-archive-{adorn,pause,our-melody,last-word,respiration,rising-sunset,past-dream,prejudice}.png
world-reduced-{prologue,pause,collection,archive-adorn}.png
```

Use the exact chapter anchors `#chapter-pause`, `#chapter-our-melody`, `#chapter-last-word`, `#chapter-respiration`, `#chapter-rising-sunset`, `#chapter-past-dream`, `#chapter-prejudice`, and `#collection`; use archive hashes `#exhibit-adorn`, `#exhibit-pause`, `#exhibit-our-melody`, `#exhibit-last-word`, `#exhibit-respiration`, `#exhibit-rising-sunset`, `#exhibit-past-dream`, and `#exhibit-prejudice`. Click fresh snapshot refs or navigate to these hashes. Also capture 1920×1080 prologue, one ordinary chapter, collection, and archive.

- [ ] **Step 3: Assert browser geometry, accessibility, and console state**

Use Playwright evaluation to require:

```js
({
  bottleHeights: [...document.querySelectorAll('.chapter-product .bottle-stack')].map((x) => x.getBoundingClientRect().height),
  collectorRole: document.querySelector('.collector-trigger')?.tagName,
  archiveOpen: document.querySelector('#archiveDialog')?.open,
  currentRail: document.querySelectorAll('[data-rail][aria-current="true"]').length,
})
```

Expected: every bottle height is 430–560px at 1440×900, collector tag is `BUTTON`, exactly one current rail marker exists, archive state follows the URL, and console has no errors other than an optional favicon request.

- [ ] **Step 4: Generate three contact sheets and verify them programmatically**

Implement the sheet builder with Pillow `ImageOps.fit` and an explicit size gate:

```python
def build_sheet(items, columns, cell, output):
    rows = math.ceil(len(items) / columns)
    sheet = Image.new('RGB', (columns * cell[0], rows * cell[1]), '#171613')
    draw = ImageDraw.Draw(sheet)
    for index, (label, path) in enumerate(items):
        image = Image.open(path).convert('RGB')
        if image.size != (1440, 900):
            raise ValueError(f'{path}: expected 1440x900, got {image.size}')
        thumb = ImageOps.fit(image, (cell[0], cell[1] - 34), method=Image.Resampling.LANCZOS)
        x = index % columns * cell[0]; y = index // columns * cell[1]
        sheet.paste(thumb, (x, y + 34)); draw.text((x + 16, y + 8), label, fill='#e2d4b1')
    sheet.save(output, optimize=True)
    check = Image.open(output); print(output, check.size, check.mode)
```

Call it three times to output:

- `output/playwright/world-journey-contact-sheet.png` — 3×3, 2160×1350 RGB.
- `output/playwright/world-archives-contact-sheet.png` — 4×2, 2160×900 RGB.
- `output/playwright/world-reduced-contact-sheet.png` — 2×2, 1440×900 RGB.

The script fails if an input is missing or not 1440×900; it prints output dimensions and modes after saving.

- [ ] **Step 5: Run the gold-coverage metric**

For each 1440×900 screenshot, convert RGB to Lab with Pillow `ImageCms` and compute CIEDE2000 in a local pure-Python `delta_e_2000(lab_a, lab_b) -> float` function. Count pixels whose distance is below 18 from `#b8943e` or `#d4b660` and whose HSV saturation exceeds 25%; exclude pixels within distance 12 of `#f8efe0`. Assert `gold_pixels / total_pixels <= 0.12` and print the ratio for every screenshot. Do not add a color-science dependency.

- [ ] **Step 6: Review the three contact sheets once**

Reject any sheet showing a bottle below 430px, clipped glass, cold neon, a dominant prism, large gold surfaces, synchronized vignette placement, unreadable type, or content overlap. Fix all observed differences in one batch and rerun Steps 1–5 once.

- [ ] **Step 7: Write the final handoff and commit only task files**

`HANDOFF.md` must remain under 100 lines and record: completed scope, exact artifact paths, tests, screenshot metrics, remaining visual approval, and next step. Do not stage unrelated existing files.

```powershell
git add gallery/world/index.html gallery/world/world.css gallery/world/world.js tests/world-gallery.test.mjs scripts/make-world-contact-sheets.py HANDOFF.md
git commit -m "feat: refine world colors gallery"
```

- [ ] **Step 8: Verify the final commit scope**

Run:

```powershell
git show --stat --oneline HEAD
git status --short
```

Expected: the final commit contains only the files listed in Step 7. Pre-existing unrelated dirty files remain untouched.
