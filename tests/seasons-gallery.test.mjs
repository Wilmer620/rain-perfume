import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const buildPath = join(root, 'build-final.py');
const summerPath = join(root, 'perfume', 'summer.html');
const galleryPath = join(root, 'gallery', 'seasons', 'index.html');
const galleryCssPath = join(root, 'gallery', 'seasons', 'seasons.css');
const galleryJsPath = join(root, 'gallery', 'seasons', 'seasons.js');

function loadBuildData() {
  const work = mkdtempSync(join(tmpdir(), 'rain-seasons-data-'));
  const copiedBuild = join(work, basename(buildPath));
  copyFileSync(buildPath, copiedBuild);
  mkdirSync(join(work, 'perfume'), { recursive: true });
  const reader = [
    'import importlib.util, json',
    "spec=importlib.util.spec_from_file_location('rain_build', 'build-final.py')",
    'module=importlib.util.module_from_spec(spec)',
    'spec.loader.exec_module(module)',
    "payload={'seasons_data':module.seasons_data,'narratives':module.NARRATIVES['seasons']['items'],'summer_chips':module.PRODUCT_NOTES['Summer'],'collection':module.collection_data('Migration')}",
    "print('__RAIN_JSON__'+json.dumps(payload, ensure_ascii=False))",
  ].join(';');
  const result = spawnSync('python', ['-c', reader], {
    cwd: work,
    encoding: 'utf8',
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  try {
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const marker = result.stdout.split(/\r?\n/).find((line) => line.startsWith('__RAIN_JSON__'));
    assert.ok(marker, 'build-final.py should expose the expected data payload');
    return JSON.parse(marker.slice('__RAIN_JSON__'.length));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const EXPECTED = {
  Spring: ['橙花 · 佛手柑 · 绿叶', '铃兰 · 白茶 · 蕨类', '白麝香 · 雪松 · 泥土调'],
  Summer: ['无花果 · 杜松', '茉莉 · 玫瑰 · 紫藤', '檀木 · 麝香 · 琥珀'],
  Autumn: ['桂花 · 红茶 · 佛手柑', '鸢尾 · 纸莎草 · 沉香', '安息香 · 香草 · 雪松'],
  Winter: ['焚香 · 榄香 · 醛香', '没药 · 檀木 · 乳香', '劳丹脂 · 皮革 · 琥珀'],
};

test('the executable build data exposes the canonical seasons notes', () => {
  const data = loadBuildData();
  const actual = Object.fromEntries(data.seasons_data.map(([, en, , top, heart, base]) => [en, [top, heart, base]]));
  assert.deepEqual(actual, EXPECTED);
  assert.deepEqual(data.collection, ['竹叶·薄荷·柑橘', '桂花·白茶·紫藤', '白麝香·檀木·米浆']);
});

test('each executable seasons narrative names only its canonical ingredients', () => {
  const data = loadBuildData();
  const narratives = Object.fromEntries(data.narratives.map(([en, , copy]) => [en, copy]));
  const required = {
    Spring: ['橙花', '佛手柑', '绿叶', '铃兰', '白茶', '蕨类', '白麝香', '雪松', '泥土'],
    Summer: ['无花果', '杜松', '茉莉', '玫瑰', '紫藤', '檀木', '麝香', '琥珀'],
    Autumn: ['桂花', '红茶', '佛手柑', '鸢尾', '纸莎草', '沉香', '安息香', '香草', '雪松'],
    Winter: ['焚香', '榄香', '醛香', '没药', '檀木', '乳香', '劳丹脂', '皮革', '琥珀'],
  };
  const forbidden = /白松香|紫丁香|苔藓|晚香玉|蓝百合|广藿香|降龙涎香醚/;
  for (const [season, ingredients] of Object.entries(required)) {
    for (const ingredient of ingredients) assert.match(narratives[season], new RegExp(ingredient), `${season} narrative should name ${ingredient}`);
    assert.doesNotMatch(narratives[season], forbidden, `${season} narrative should not name an off-profile ingredient`);
  }
});

test('Summer ingredient analysis includes both top notes', () => {
  const data = loadBuildData();
  const chipNames = data.summer_chips.map(([name]) => name);
  assert.ok(chipNames.includes('无花果'));
  assert.ok(chipNames.includes('杜松'));
});

test('the generated Summer detail matches the canonical pyramid and narrative', () => {
  const html = readFileSync(summerPath, 'utf8');
  for (const tier of EXPECTED.Summer) assert.match(html, new RegExp(tier.replaceAll('·', '\\·')));
  assert.match(html, /无花果与杜松前调/);
  assert.match(html, /茉莉、玫瑰与紫藤/);
  assert.doesNotMatch(html, /薄荷 · 柑橘 · 杜松|晚香玉|蓝百合/);
});


test('the gallery exposes a semantic no-animation experience', () => {
  const html = readFileSync(galleryPath, 'utf8');
  assert.match(html, /<link rel="stylesheet" href="seasons\.css">/);
  assert.match(html, /<script src="seasons\.js" defer><\/script>/);
  for (const id of ['intro', 'journey', 'stage', 'orbit', 'detail']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  for (const name of ['春之生', '夏之长', '秋之收', '冬之藏', '新时代迁流']) assert.match(html, new RegExp(name));
  for (const tier of Object.values(EXPECTED).flat()) assert.match(html, new RegExp(tier));
  assert.match(html, /href="\.\.\/index\.html"/);
  assert.doesNotMatch(html, /概念母瓶|非商品|WORLD PRISM/);
});

test('the split gallery assets define the required state interfaces', () => {
  const css = readFileSync(galleryCssPath, 'utf8');
  const js = readFileSync(galleryJsPath, 'utf8');
  assert.match(css, /:focus-visible/);
  assert.match(js, /const STATES = Object\.freeze/);
  for (const fn of ['setState', 'startJourney', 'showJourneyStep', 'finishJourney', 'focusProduct', 'resetOrbit']) {
    assert.match(js, new RegExp(`function ${fn}\\(`));
  }
});

