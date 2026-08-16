# World Fragrance Notes Table Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename the left collector label to 着我之境 / The World Through Me and add source-accurate three-row fragrance-note tables to all seven ordinary product details.

**Architecture:** Keep the single-file gallery architecture. Extend each existing `PRODUCTS` record with a `notes` object, render the table inside the existing `detailPoem` container in `openDetail`, and leave `openCollectorDetail` unchanged.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Playwright CLI against `http://localhost:3000/gallery/world/`.

## Global Constraints

- Modify only `gallery/world/index.html` plus the required `HANDOFF.md` and verification artifacts.
- Display only note ingredients; omit the source pages' atmospheric sentences.
- Copy note ingredients exactly from the seven mapped `perfume/*.html` files.
- Reuse the current detail panel; add no dialog, entry point, animation, or responsive/mobile work.
- Do not alter the collector detail, seven product names/stories, light paths, prism, caustics, layout, or close behavior.
- Validate at 1440×900 and keep all detail content unclipped.

---

### Task 1: Collector label and seven product note tables

**Files:**
- Modify: `gallery/world/index.html:207-327`
- Test: live page through Playwright CLI; do not add a Playwright spec file

**Interfaces:**
- Consumes: existing `PRODUCTS`, `openDetail(index, origin)`, `openCollectorDetail(origin)`, and `#detailPoem`
- Produces: `PRODUCTS[i].notes.top`, `.heart`, `.base` and `.product-notes` rendered markup

- [ ] **Step 1: Run the combined failing browser assertion**

```powershell
npx --yes --package @playwright/cli playwright-cli -s=world-notes open http://localhost:3000/gallery/world/
npx --yes --package @playwright/cli playwright-cli -s=world-notes run-code 'async (page) => { await page.setViewportSize({width:1440,height:900}); await page.evaluate(() => finishWorldJourney()); const label=await page.locator(".collector-intro").evaluate(el=>({en:el.querySelector("span").textContent,cn:el.querySelector("strong").textContent})); if(label.en!=="The World Through Me"||label.cn!=="着我之境") throw new Error(`label mismatch: ${JSON.stringify(label)}`); await page.locator(".perfume[data-index=\"0\"]").click(); if(await page.locator(".product-note-row").count()!==3) throw new Error("three note rows missing"); }'
```

Expected before implementation: FAIL because the label still reads `WORLD COLLECTOR'S EDITION · OPTICAL CORE / 无色光谱典藏瓶` and the note rows do not exist.

- [ ] **Step 2: Replace only the two existing label strings**

```html
<aside class="collector-intro" aria-label="WORLD 典藏瓶介绍"><span>The World Through Me</span><strong>着我之境</strong><p>烟黑棱面收拢白光，七种世界由此折射而生。</p></aside>
```

Do not change the surrounding elements or `.collector-intro` CSS.

- [ ] **Step 3: Add the seven exact note data objects**

```js
const PRODUCTS=[
  {n:'01',cn:'脉搏',en:'Pause',color:'#c84e61',rgb:'200,78,97',poem:'雨落下之前，身体先记住了心跳。',notes:{top:'粉红胡椒 · 藏红花 · 柑橘',heart:'土耳其玫瑰 · 五月玫瑰 · 番红花',base:'麝香 · 琥珀 · 檀木'}},
  {n:'02',cn:'共鸣',en:'Our Melody',color:'#d98245',rgb:'217,130,69',poem:'两种声音相遇，空气开始拥有回声。',notes:{top:'五月玫瑰 · 藏红花 · 荔枝',heart:'土耳其玫瑰 · 沉香 · 广藿香',base:'琥珀 · 麝香 · 乳香'}},
  {n:'03',cn:'明日',en:'Last Word',color:'#cbb33f',rgb:'203,179,63',poem:'光停在瓶中，等待尚未发生的清晨。',notes:{top:'杜松 · 柏树 · 柠檬皮',heart:'雪松 · 苔藓 · 冷杉香脂',base:'檀木 · 香根草 · 琥珀种子'}},
  {n:'04',cn:'光合',en:'Respiration',color:'#649260',rgb:'100,146,96',poem:'叶片把雨译成一次缓慢而明亮的呼吸。',notes:{top:'绿叶 · 佛手柑 · 露水',heart:'铃兰 · 白茶 · 蕨类',base:'白麝香 · 雪松木'}},
  {n:'05',cn:'潮汐',en:'Rising Sunset',color:'#459698',rgb:'69,150,152',poem:'海面升起时，落日仍留在透明的水里。',notes:{top:'海盐 · 柑橘 · 粉红胡椒',heart:'紫罗兰叶 · 鸢尾 · 鼠尾草',base:'浮木 · 龙涎香 · 橡苔'}},
  {n:'06',cn:'旧心事',en:'Past Dream',color:'#4b6fa6',rgb:'75,111,166',poem:'被雨水洗淡的往事，仍有深蓝的余温。',notes:{top:'焚香 · 佛手柑 · 红茶',heart:'鸢尾 · 纸莎草 · 紫罗兰',base:'檀木 · 香草 · 麝香'}},
  {n:'07',cn:'我独我',en:'Prejudice',color:'#7c5795',rgb:'124,87,149',poem:'世界退到远处，留下一个完整的自己。',notes:{top:'藏红花 · 粉红胡椒 · 孜然',heart:'大马士革玫瑰 · 沉香 · 没药',base:'皮革 · 琥珀 · 劳丹脂'}}
];
```

- [ ] **Step 4: Add collector-compatible table styles**

Insert after the existing collector detail copy rules:

```css
.detail-poem .product-story,.detail-poem .product-notes,.detail-poem .product-note-row{display:block}
.detail-poem .product-notes{margin-top:24px;padding-top:14px;border-top:1px solid rgba(232,222,189,.12)}
.detail-poem .product-note-row{display:grid;grid-template-columns:74px 1fr;gap:10px;padding:8px 0;border-bottom:1px solid rgba(232,222,189,.08);font-size:9px;line-height:1.7;letter-spacing:.045em}
.detail-poem .product-note-row:last-child{border-bottom:0}
.detail-poem .product-note-row b{font:6px/1.7 Arial,sans-serif;letter-spacing:.2em;color:rgba(213,184,118,.72)}
```

These selectors do not match `.collector-story`, `.collector-notes`, or `.collector-art`.

- [ ] **Step 5: Render the table only in ordinary product details**

Replace only the `detailPoem.textContent` assignment inside `openDetail` with:

```js
detailPoem.innerHTML=`<span class="product-story">“${p.poem}”</span><span class="product-notes"><span class="product-note-row"><b>前调 · TOP</b><span>${p.notes.top}</span></span><span class="product-note-row"><b>中调 · HEART</b><span>${p.notes.heart}</span></span><span class="product-note-row"><b>尾调 · BASE</b><span>${p.notes.base}</span></span></span>`;
```

Leave every other statement in `openDetail` unchanged. Leave `openCollectorDetail` byte-for-byte unchanged.

- [ ] **Step 6: Run the full green browser regression**

Use one Playwright `run-code` call to:

1. Reload and finish the intro.
2. Assert the two new left-label strings.
3. Open all seven `.perfume` buttons and compare each three-row ingredient list against the literal table in the design spec.
4. Assert each existing name and story remains unchanged.
5. Close each product with Escape.
6. Open the collector and assert `NO.02`, `着我之境`, `The World Through Me`, its three notes, and bottle-art line remain present.
7. Assert page errors and console errors are zero.
8. Assert `.detail.exhibit-card` has `scrollHeight <= clientHeight` for every ordinary product and collector detail.

Expected: `labels: pass`, `products: 7/7 pass`, `collector: pass`, `errors: 0`, `clipped: 0`.

- [ ] **Step 7: Capture and inspect the visual acceptance sheet**

Capture `output/playwright/world-fragrance-notes-open.png` at 1440×900 with an ordinary product detail open and `output/playwright/world-fragrance-notes-collector.png` with the collector detail open. Combine them as `output/playwright/world-fragrance-notes-contact-sheet.png` and visually check that the three rows are readable and the existing collector layout is unchanged.

- [ ] **Step 8: Update handoff and commit only in-scope files**

Update `HANDOFF.md` to record both completed requests, exact artifact paths, and the fresh regression results. Stage only:

```powershell
git add gallery/world/index.html HANDOFF.md docs/superpowers/plans/2026-08-16-world-fragrance-notes-table.md output/playwright/world-fragrance-notes-open.png output/playwright/world-fragrance-notes-collector.png output/playwright/world-fragrance-notes-contact-sheet.png
git commit -m "feat: add world fragrance note tables"
```

Do not stage any modified `perfume/*.html` files.

---

### Task 2: Final completion gate

**Files:**
- Verify: `gallery/world/index.html`
- Verify: `HANDOFF.md`

**Interfaces:**
- Consumes: Task 1's updated gallery and artifacts
- Produces: fresh completion evidence only

- [ ] **Step 1: Re-run the full Step 6 Playwright regression after the commit**

Expected: `labels: pass`, `products: 7/7 pass`, `collector: pass`, `errors: 0`, `clipped: 0`.

- [ ] **Step 2: Verify repository scope**

```powershell
git status --short
git show --stat --oneline HEAD
```

Confirm the implementation commit contains only the six paths named in Task 1 Step 8 and excludes all `perfume/*.html` user changes.

- [ ] **Step 3: Close the browser session and report TASK_COMPLETE**

Report only changed behavior, fresh verification results, screenshot paths, commit hash, and the `HANDOFF.md` path.
