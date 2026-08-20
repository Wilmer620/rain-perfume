import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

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

function readBottleMap() {
  const match = html.match(/<script id="perfumeBottleMap" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'homepage should expose perfumeBottleMap JSON');
  return JSON.parse(match[1]);
}

test('maps all 39 homepage perfume cards to one exact bottle asset', () => {
  const cardKeys = [...html.matchAll(/<div class="frag-card(?: collection-card-v2)?" data-en="([^"]+)"/g)]
    .map((match) => match[1]);
  const bottleMap = readBottleMap();

  assert.equal(cardKeys.length, 39);
  assert.equal(new Set(cardKeys).size, 39);
  assert.deepEqual(Object.keys(bottleMap).sort(), cardKeys.sort());
  assert.deepEqual(
    Object.fromEntries(Object.entries(bottleMap).map(([key, value]) => [key, value.src])),
    expected,
  );

  for (const [key, value] of Object.entries(bottleMap)) {
    assert.match(value.alt, /香水瓶$/, `${key} needs a Chinese bottle alt`);
    assert.match(value.tone, /^\d{1,3},\d{1,3},\d{1,3}$/, `${key} needs an RGB tone`);
    assert.ok(Number.isFinite(value.scale), `${key} needs a finite scale`);
    assert.ok(Number.isFinite(value.y), `${key} needs a finite y offset`);
  }
});

test('all mapped bottle assets exist and decode', async () => {
  const bottleMap = readBottleMap();
  await Promise.all(Object.entries(bottleMap).map(async ([key, value]) => {
    const asset = path.join(root, value.src);
    assert.ok(fs.existsSync(asset), `${key} asset should exist: ${value.src}`);
    const metadata = await sharp(asset).metadata();
    assert.ok(metadata.width > 0 && metadata.height > 0, `${key} asset should decode`);
  }));
});

test('defines the approved bottle stage, replayable motion, fallback, and reduced-motion path', () => {
  assert.match(html, /\.frag-bottle-stage\{/);
  assert.match(html, /@keyframes bottle-awaken/);
  assert.match(html, /@keyframes bottle-halo-awaken/);
  assert.match(html, /@keyframes bottle-ripple-awaken/);
  assert.match(html, /@keyframes bottle-drop-awaken/);
  assert.match(html, /840ms/);
  assert.match(html, /bottle-awake/);
  assert.match(html, /is-unavailable/);
  assert.match(html, /prefers-reduced-motion:reduce/);
  assert.match(html, /data-bottle-navigating/);
  assert.match(html, /event\.target\.closest\('\.fs2'\)/);
});

test('the constellation layout measures rendered card height', () => {
  assert.doesNotMatch(html, /var CW=240, CH=137/);
  assert.match(html, /offsetHeight/);
  assert.match(html, /Math\.max\(330/);
});
