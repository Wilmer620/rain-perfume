# Seasons Photoreal Ingredient Assets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce and validate 28 independent transparent photoreal ingredient/VFX assets plus a clean central collection-bottle cutout, then deliver a contact sheet for approval before any transition code is changed.

**Architecture:** Store every solid ingredient or VFX plate as an independent RGBA PNG under one asset directory. A JSON manifest is the single source of truth for filenames, season grouping, physical subject, and generation prompt; a Python validator enforces alpha and framing gates, while a second script renders dark-background asset and bottle-edge contact sheets. This plan intentionally ends at the asset-approval milestone; transition integration remains a separate plan after the images are approved.

**Tech Stack:** OpenAI image generation/editing, PNG/RGBA, Python 3 with Pillow and NumPy, Node.js `node:test`, existing static HTML/CSS/JavaScript gallery.

## Global Constraints

- Desktop only; do not add mobile or responsive work.
- Solid ingredients must be photoreal macro photography on a true transparent background; no SVG, illustration, generic petals, containers, text, watermark, floor, or cast-shadow plate.
- VFX assets for smoke, steam, frost, heat, and wet-soil splash must also be transparent photographic/VFX plates.
- Summer ingredients must not contain mint or citrus; the sliced fig is the Summer hero asset.
- Preserve `gallery/seasons/seasons-mother-original.png`; never overwrite it.
- Do not change `build-final.py`, perfume data, gallery transition code, or the four seasonal bottle PNGs during this milestone.
- Each generated image is reviewed on a dark background before acceptance; failed assets are regenerated from the same manifest entry rather than patched into a different visual style.
- Stop after the asset and cutout contact sheets are produced, write `HANDOFF.md`, and wait for user approval before transition integration.

---

## File Structure

- Create `gallery/seasons/assets/ingredients/manifest.json`: authoritative list of 28 generated assets and prompt metadata.
- Create `gallery/seasons/assets/ingredients/*.png`: independent transparent ingredient/VFX files.
- Create `gallery/seasons/seasons-mother-recut-v2.png`: clean central collection-bottle candidate.
- Create `tests/seasons-photoreal-assets.test.mjs`: manifest completeness, naming, Summer exclusions, and file-presence tests.
- Create `work/validate-seasons-photoreal-assets.py`: RGBA, dimensions, alpha bbox, transparent-RGB, and bright-edge metrics.
- Create `work/make-seasons-photoreal-contact-sheet.py`: 4-column dark-background ingredient sheet.
- Create `work/make-seasons-mother-edge-sheet.py`: four-background, 400%-edge bottle comparison sheet.
- Create `outputs/seasons-photoreal-assets-contact-sheet.png`: user-facing ingredient review sheet.
- Create `outputs/seasons-mother-cutout-edge-sheet.png`: user-facing collection-bottle cutout review sheet.

---

### Task 1: Lock the Manifest and Failing Gates

**Files:**
- Create: `gallery/seasons/assets/ingredients/manifest.json`
- Create: `tests/seasons-photoreal-assets.test.mjs`
- Create: `work/validate-seasons-photoreal-assets.py`

**Interfaces:**
- Produces: JSON object `{ version: 1, basePrompt: string, assets: Asset[] }`.
- Produces: `Asset = { id, season, filename, kind, subject, motionRole, hero, promptSuffix }`.
- Produces: validator CLI `python work/validate-seasons-photoreal-assets.py [--allow-missing]`.

- [ ] **Step 1: Write the manifest**

Use this shared prompt as `basePrompt`:

```text
Museum-grade photorealistic macro fragrance-ingredient photography, one physically accurate isolated specimen or one transparent photographic VFX plate, true transparent alpha background, complete subject fully inside frame with generous transparent safety margin, cool soft rim light from upper left and very subtle warm transmitted backlight from rear right, crisp natural microtexture, premium dark-luxury perfume campaign lighting, no floor, no container, no label, no lettering, no watermark, no border, no checkerboard, no illustration, no CGI plastic appearance, no duplicated anatomy, no decorative filler.
```

The 28 manifest IDs and exact subject requirements are:

```json
[
  ["spring-orange-blossom","spring","spring-orange-blossom.png","solid","a short orange blossom branch with three white blossoms, buds and two authentic citrus leaves","drift",false],
  ["spring-lily-of-the-valley","spring","spring-lily-of-the-valley.png","solid","one complete lily-of-the-valley raceme with white bells and one green leaf","fall",false],
  ["spring-bergamot-peel","spring","spring-bergamot-peel.png","solid","one long fresh bergamot peel ribbon naturally curling open, yellow-green rind and moist pith","unfurl",true],
  ["spring-white-tea-steam","spring","spring-white-tea-steam.png","vfx","one delicate rising white-tea steam plume with realistic translucent wisps and no cup","rise",false],
  ["spring-fern-frond","spring","spring-fern-frond.png","solid","one young fern frond partially unfurled, botanically accurate fiddlehead","unfurl",true],
  ["spring-wet-soil-rain","spring","spring-wet-soil-rain.png","vfx","a compact patch of wet dark soil granules struck by fine rain with a small realistic droplet crown","splash",false],
  ["summer-fig-whole","summer","summer-fig-whole.png","solid","one ripe purple-green fig shown at a three-quarter angle, intact skin with natural bloom","match-cut",false],
  ["summer-fig-half","summer","summer-fig-half.png","solid","one ripe fig cut exactly in half facing camera, highly detailed ruby seed cavity and fresh juice, natural irregular edge","hero",true],
  ["summer-juniper-berries","summer","summer-juniper-berries.png","solid","a small juniper sprig with four dusty blue-black berries and authentic sharp needles","roll",false],
  ["summer-jasmine","summer","summer-jasmine.png","solid","a short jasmine stem with two open white flowers and two buds, authentic leaves","bloom",false],
  ["summer-rose","summer","summer-rose.png","solid","one naturally open ivory-blush rose with irregular living petals, not a perfect florist rosette","bloom",false],
  ["summer-wisteria","summer","summer-wisteria.png","solid","one complete hanging violet wisteria raceme with natural gradient and small green stem","sway",true],
  ["summer-amber-resin","summer","summer-amber-resin.png","solid","three irregular translucent natural amber resin fragments with warm internal transmission","glow",false],
  ["autumn-osmanthus","autumn","autumn-osmanthus.png","solid","a short osmanthus branch with tiny golden flowers and two dark green leaves","fall",true],
  ["autumn-red-tea-leaves","autumn","autumn-red-tea-leaves.png","solid","five distinct curled oxidized red-tea dry leaves separated in a loose cluster","spiral",false],
  ["autumn-iris","autumn","autumn-iris.png","solid","one deep violet iris bloom with botanically accurate falls and standards","shadow",true],
  ["autumn-papyrus","autumn","autumn-papyrus.png","solid","one irregular thin papyrus sheet fragment with visible crossing plant fibres and deckled edges","wipe",false],
  ["autumn-agarwood","autumn","autumn-agarwood.png","solid","one slim agarwood chip showing dark aromatic resin veins and authentic oily wood grain","settle",false],
  ["autumn-vanilla-pod","autumn","autumn-vanilla-pod.png","solid","one naturally curved mature dark vanilla pod with wrinkled matte skin","drift",false],
  ["autumn-cedar-sprig","autumn","autumn-cedar-sprig.png","solid","one fine cedar sprig with scale-like foliage and a slender woody stem","shadow",false],
  ["winter-incense-smoke","winter","winter-incense-smoke.png","vfx","one elegant vertical incense-smoke plume, realistic layered translucent grey wisps, no incense stick","rise",true],
  ["winter-frankincense-resin","winter","winter-frankincense-resin.png","solid","six pale honey-coloured frankincense tears, irregular translucent resin grains","glow",false],
  ["winter-myrrh-resin","winter","winter-myrrh-resin.png","solid","five dark reddish-brown myrrh resin chunks, rough opaque fractured texture clearly distinct from frankincense","glow",false],
  ["winter-frost-crystal","winter","winter-frost-crystal.png","vfx","one branching plate of physically accurate hoarfrost crystals suitable for growing along glass","grow",true],
  ["winter-leather","winter","winter-leather.png","solid","one thin irregularly cut piece of dark natural full-grain leather with visible pores and soft curled edge","texture",false],
  ["winter-amber-resin","winter","winter-amber-resin.png","solid","one large irregular amber resin block with restrained warm internal glow and dark inclusions","glow",false],
  ["collection-bamboo-leaf","collection","collection-bamboo-leaf.png","solid","one elegant bamboo twig with three narrow authentic leaves","light",false],
  ["collection-white-tea-leaf","collection","collection-white-tea-leaf.png","solid","one white-tea bud and two tender leaves with clearly visible silver down","light",false]
]
```

For each entry set `promptSuffix` to its subject string plus: `Object axis is vertical unless its natural growth direction is horizontal; preserve exact real-world anatomy.`

- [ ] **Step 2: Write the failing Node tests**

Test that the manifest has exactly 28 unique IDs and filenames, groups to Spring 6 / Summer 7 / Autumn 7 / Winter 6 / Collection 2, contains both fig files, and contains no `/mint|citrus|薄荷|柑橘/i` in any Summer record. Test that every declared PNG exists.

- [ ] **Step 3: Write the validator**

For every PNG, open with Pillow and assert: format PNG, mode RGBA, long edge at least 1536px, all four corner alpha values are 0, non-empty alpha bbox, bbox width and height each at least 18% of canvas, bbox occupancy between 12% and 78% of canvas area, and alpha=0 pixels with nonzero RGB below 0.1%. Print one JSON line per file with size, bbox, occupancy, partial-alpha count, bright-partial ratio, and pass/fail reasons. `--allow-missing` reports missing files without failing so the red gate can be recorded.

- [ ] **Step 4: Run the red gates**

Run:

```powershell
node --test tests/seasons-photoreal-assets.test.mjs
python work/validate-seasons-photoreal-assets.py --allow-missing
```

Expected: manifest structure tests pass; file-presence test fails with 28 missing PNGs; validator reports 28 missing assets.

- [ ] **Step 5: Commit the gates**

```powershell
git add gallery/seasons/assets/ingredients/manifest.json tests/seasons-photoreal-assets.test.mjs work/validate-seasons-photoreal-assets.py
git commit -m "test: gate seasons photoreal assets"
```

---

### Task 2: Generate Spring and Summer Assets

**Files:**
- Create: `gallery/seasons/assets/ingredients/spring-*.png`
- Create: `gallery/seasons/assets/ingredients/summer-*.png`

**Interfaces:**
- Consumes: `basePrompt + " " + promptSuffix` from the manifest.
- Produces: 13 independent RGBA PNGs matching manifest filenames.

- [ ] **Step 1: Generate the six Spring masters**

Use the image generation tool once per manifest entry. Do not create atlases or multi-object contact sheets. Forward each returned image to the user-visible generation result, save the lossless PNG under its exact manifest filename, and record the generation output hint in a local run log.

- [ ] **Step 2: Validate Spring**

Run `python work/validate-seasons-photoreal-assets.py --allow-missing`. Expected: all six Spring files pass; exactly 22 remaining manifest files are missing.

- [ ] **Step 3: Generate the seven Summer masters**

Generate each Summer entry independently. For `summer-fig-whole` and `summer-fig-half`, repeat the same lighting sentence and camera height verbatim so a match-cut remains possible; reject any output containing mint leaves, citrus peel, plates, knives, or table surfaces.

- [ ] **Step 4: Validate Summer**

Run `python work/validate-seasons-photoreal-assets.py --allow-missing`. Expected: all 13 Spring/Summer files pass; exactly 15 files remain missing; the Summer exclusion test passes.

- [ ] **Step 5: Commit Spring and Summer**

```powershell
git add gallery/seasons/assets/ingredients/spring-*.png gallery/seasons/assets/ingredients/summer-*.png
git commit -m "feat: add spring and summer photoreal ingredients"
```

---

### Task 3: Generate Autumn, Winter, and Collection Assets

**Files:**
- Create: `gallery/seasons/assets/ingredients/autumn-*.png`
- Create: `gallery/seasons/assets/ingredients/winter-*.png`
- Create: `gallery/seasons/assets/ingredients/collection-*.png`

**Interfaces:**
- Consumes: manifest prompt strings.
- Produces: 15 independent RGBA PNGs, bringing the total to 28.

- [ ] **Step 1: Generate seven Autumn masters**

Generate each Autumn entry independently. Reject osmanthus rendered as generic large petals, red-tea leaves that look fresh green, papyrus that looks like modern white paper, and agarwood without dark resin veins.

- [ ] **Step 2: Validate Autumn**

Run the validator with `--allow-missing`. Expected: 20 files pass and eight Winter/Collection files remain missing.

- [ ] **Step 3: Generate six Winter masters**

Generate each Winter entry independently. Frankincense must be pale and translucent; myrrh must be dark reddish-brown and fractured. Smoke and frost must have a true transparent channel without grey rectangular haze.

- [ ] **Step 4: Generate two Collection masters**

Generate bamboo and white tea independently. Reuse Autumn osmanthus and Summer wisteria in the later transition integration; do not generate duplicates.

- [ ] **Step 5: Run the full green asset gate**

Run:

```powershell
node --test tests/seasons-photoreal-assets.test.mjs
python work/validate-seasons-photoreal-assets.py
```

Expected: all tests pass, 28/28 PNGs present, no validation failures.

- [ ] **Step 6: Commit Autumn, Winter, and Collection**

```powershell
git add gallery/seasons/assets/ingredients/autumn-*.png gallery/seasons/assets/ingredients/winter-*.png gallery/seasons/assets/ingredients/collection-*.png
git commit -m "feat: complete seasons photoreal ingredient library"
```

---

### Task 4: Repair the Central Collection Bottle Cutout

**Files:**
- Preserve: `gallery/seasons/seasons-mother-original.png`
- Create: `gallery/seasons/seasons-mother-recut-v2.png`
- Modify: `work/validate-seasons-photoreal-assets.py`
- Create: `work/make-seasons-mother-edge-sheet.py`

**Interfaces:**
- Produces: a cutout candidate with unchanged bottle artwork and clean alpha.
- Produces: `outputs/seasons-mother-cutout-edge-sheet.png`.

- [ ] **Step 1: Add the failing cutout regression test**

Extend the validator with a `validate_bottle()` path and assert the current `seasons-mother.png` fails because alpha=0 pixels with nonzero RGB exceed 0.1% and bright partial-alpha pixels exceed 8%. Record the current evidence: 55.64% contaminated transparent pixels and 58.2% bright partial-alpha pixels.

- [ ] **Step 2: Create the lossless clean candidate**

Copy `seasons-mother-original.png` byte-for-byte to `seasons-mother-recut-v2.png`. Do not resize or resample it in this milestone; the retained original already has zero RGB in transparent pixels and only 5.6% bright partial-alpha edge pixels. If the four-background sheet exposes a visible silhouette defect in the original, use image editing with this exact instruction:

```text
Edit only the transparency mask and edge colour contamination of the supplied perfume bottle. Preserve every visible bottle pixel, geometry, glass refraction, label, typography, gold river detail, cap, highlight, and colour exactly. Remove all background and edge matte residue. Output the complete uncropped bottle on a true transparent alpha background. Do not redraw, beautify, relight, resize, or reinterpret the product.
```

- [ ] **Step 3: Build the four-background edge sheet**

Render original, current, and v2 in columns on pure black `#000000`, gallery deep green `#0d1210`, 50% grey `#808080`, and pure white `#ffffff`. Add 400% crops for cap, left glass edge, right glass edge, label boundary, and bottom arc. Save a 2400px-wide PNG.

- [ ] **Step 4: Verify the cutout**

Run `python work/validate-seasons-photoreal-assets.py`. Expected for v2: RGBA; four corner alpha values 0; alpha=0 nonblack RGB under 0.1%; bright partial-alpha ratio at most 8%; no changed source hash for `seasons-mother-original.png`.

- [ ] **Step 5: Commit the candidate and diagnostics**

```powershell
git add gallery/seasons/seasons-mother-recut-v2.png work/validate-seasons-photoreal-assets.py work/make-seasons-mother-edge-sheet.py outputs/seasons-mother-cutout-edge-sheet.png
git commit -m "fix: prepare clean collection bottle cutout"
```

---

### Task 5: Produce the Asset Review Contact Sheet and Milestone Handoff

**Files:**
- Create: `work/make-seasons-photoreal-contact-sheet.py`
- Create: `outputs/seasons-photoreal-assets-contact-sheet.png`
- Modify: `HANDOFF.md`

**Interfaces:**
- Consumes: 28 validated ingredient PNGs plus v2 bottle cutout.
- Produces: user review artifacts and a bounded handoff.

- [ ] **Step 1: Write the contact-sheet generator**

Create a 4-column sheet labelled Spring, Summer, Autumn, and Winter / Collection on gallery deep green. Each cell uses a checker-free dark background, shows the filename and validation metrics, and fits the alpha bbox without cropping. Put the sliced fig, wisteria, iris, and frost hero assets first in their season groups.

- [ ] **Step 2: Generate both review sheets**

Run:

```powershell
python work/make-seasons-photoreal-contact-sheet.py
python work/make-seasons-mother-edge-sheet.py
```

Expected: `outputs/seasons-photoreal-assets-contact-sheet.png` and `outputs/seasons-mother-cutout-edge-sheet.png` exist, open successfully, and contain every labelled asset/crop exactly once.

- [ ] **Step 3: Run final milestone verification**

Run:

```powershell
node --test tests/seasons-photoreal-assets.test.mjs
python work/validate-seasons-photoreal-assets.py
```

Expected: zero test failures, 28/28 assets pass, v2 bottle passes, original bottle hash unchanged.

- [ ] **Step 4: Write the bounded handoff**

Write at most 100 lines to the workspace `HANDOFF.md` with completed generation count, rejected/regenerated count, asset directory, both contact-sheet paths, validation summary, untouched gallery-code statement, and the next milestone: user image approval followed by a separate transition-integration plan.

- [ ] **Step 5: Commit review artifacts**

```powershell
git add work/make-seasons-photoreal-contact-sheet.py outputs/seasons-photoreal-assets-contact-sheet.png HANDOFF.md
git commit -m "docs: deliver seasons photoreal asset review"
```
