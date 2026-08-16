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

const EXPECTED = {
  Fall: ['臭氧 · 佛手柑 · 银冷杉', '雨调 · 鸢尾 · 紫罗兰叶', '白麝香 · 雪松 · 矿物调'],
  Drift: ['醛香 · 佛手柑 · 薄荷', '棉花花 · 木兰花 · 黄瓜', '麝香 · 檀木 · 白琥珀'],
  Shatter: ['肉桂 · 红茶 · 大黄', '桂花 · 广藿香 · 落叶', '香根草 · 橡苔 · 泥土调'],
};

const REQUIRED = {
  Fall: ['臭氧', '佛手柑', '银冷杉', '雨调', '鸢尾', '紫罗兰叶', '白麝香', '雪松', '矿物调'],
  Drift: ['醛香', '佛手柑', '薄荷', '棉花花', '木兰花', '黄瓜', '麝香', '檀木', '白琥珀'],
  Shatter: ['肉桂', '红茶', '大黄', '桂花', '广藿香', '落叶', '香根草', '橡苔', '泥土调'],
};

const FORBIDDEN = {
  Fall: ['苦橙叶'],
  Drift: ['浮木', '白雪松'],
  Shatter: ['臭氧', '雪松', '焚香'],
};

function loadBuildData() {
  const work = mkdtempSync(join(tmpdir(), 'rain-after-data-'));
  const copiedBuild = join(work, basename(buildPath));
  copyFileSync(buildPath, copiedBuild);
  mkdirSync(join(work, 'perfume'), { recursive: true });
  const reader = [
    'import importlib.util, json',
    "spec=importlib.util.spec_from_file_location('rain_build', 'build-final.py')",
    'module=importlib.util.module_from_spec(spec)',
    'spec.loader.exec_module(module)',
    "payload={'after':module.after,'narratives':module.NARRATIVES['after']['items'],'notes':{key:module.PRODUCT_NOTES[key] for key in ['Fall','Drift','Shatter','致新生']},'renew':module.collection_data('Renew')}",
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
    assert.ok(marker, 'build-final.py should expose after data');
    return JSON.parse(marker.slice('__RAIN_JSON__'.length));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

test('the executable source exposes the canonical After the Rain pyramids', () => {
  const data = loadBuildData();
  const actual = Object.fromEntries(data.after.map(([, en, , top, heart, base]) => [en, [top, heart, base]]));
  assert.deepEqual(actual, EXPECTED);
  assert.deepEqual(data.renew, ['绿叶·佛手柑·薄荷', '铃兰·白茶·蕨类', '白麝香·雪松·琥珀']);
});

test('each after narrative uses every canonical ingredient and no retired ingredient', () => {
  const data = loadBuildData();
  const narratives = Object.fromEntries(data.narratives.map(([en, , copy]) => [en, copy]));
  for (const [product, ingredients] of Object.entries(REQUIRED)) {
    for (const ingredient of ingredients) {
      assert.match(narratives[product], new RegExp(ingredient), `${product} narrative should name ${ingredient}`);
    }
    for (const ingredient of FORBIDDEN[product]) {
      assert.doesNotMatch(narratives[product], new RegExp(ingredient), `${product} narrative should omit retired ${ingredient}`);
    }
  }
});

test('after ingredient notes are a strict subset of each canonical pyramid', () => {
  const data = loadBuildData();
  for (const [product, tiers] of Object.entries(EXPECTED)) {
    const allowed = new Set(tiers.flatMap((tier) => tier.split(' · ')));
    const names = data.notes[product].map(([name]) => name);
    assert.equal(names.length, 4, `${product} should expose four ingredient notes`);
    for (const name of names) assert.ok(allowed.has(name), `${product} note ${name} is outside its pyramid`);
  }
});

test('generated after detail pages match canonical notes and corrected narratives', () => {
  const slugByProduct = { Fall: 'fall', Drift: 'drift', Shatter: 'shatter' };
  for (const [product, slug] of Object.entries(slugByProduct)) {
    const html = readFileSync(join(root, 'perfume', `${slug}.html`), 'utf8');
    for (const tier of EXPECTED[product]) assert.match(html, new RegExp(tier.replaceAll('·', '\\·')));
    for (const ingredient of REQUIRED[product]) assert.match(html, new RegExp(ingredient));
    for (const ingredient of FORBIDDEN[product]) assert.doesNotMatch(html, new RegExp(ingredient));
  }
});
