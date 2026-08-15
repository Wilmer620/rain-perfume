import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'gallery', 'sojourn', 'index.html'), 'utf8');
const css = readFileSync(join(root, 'gallery', 'sojourn', 'sojourn.css'), 'utf8');
const js = readFileSync(join(root, 'gallery', 'sojourn', 'sojourn.js'), 'utf8');

const EXPECTED_NOTES = {
  Blur: ['白牡丹 · 梨 · 薄雾', '茉莉 · 桂花 · 蚕丝', '白麝香 · 降龙涎香醚 · 金色木'],
  Conflicts: ['小豆蔻 · 黑胡椒 · 佛手柑', '雪松 · 丁香 · 劳丹脂', '沉香 · 皮革 · 桦木焦油'],
  Flirt: ['粉红胡椒 · 佛手柑 · 藏红花', '五月玫瑰 · 牡丹 · 紫罗兰', '麝香 · 檀木 · 香草'],
  Babel: ['杜松 · 柠檬 · 金属调', '雪松 · 鸢尾 · 紫罗兰叶', '麝香 · 琥珀 · 水泥调'],
  Breach: ['焚香 · 榄香 · 佛手柑', '玫瑰 · 没药 · 广藿香', '乳香 · 檀木 · 安息香'],
  Adieu: ['佛手柑 · 红茶 · 柠檬', '鸢尾 · 纸莎草 · 紫罗兰', '雪松 · 香草 · 麝香'],
  Iris: ['胡萝卜籽 · 醛香 · 柑橘', '鸢尾 · 含羞草 · 紫罗兰', '麝香 · 檀木 · 琥珀种子'],
  'Sun&Moon': ['当归 · 苦橙叶 · 佛手柑', '没药 · 纸莎草 · 沉香', '安息香 · 檀木 · 琥珀'],
};

test('header uses the brand logo and approved journey thesis', () => {
  assert.ok(html.includes('../../images/rain-logo.svg'));
  assert.ok(html.includes('雨<br>等待苦旅之中<br>驻足的人'));
});

test('semantic route book replaces the gated split journey', () => {
  for (const id of ['routeBook', 'chapterRail', 'stationChapter', 'autoRoute', 'routeWetProgress', 'routeRevealHalo', 'routeDrop', 'stationTraces', 'stations', 'collectorStation', 'tourToggle', 'tourReplay', 'focusPanel']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /雨<br>等待苦旅之中<br>驻足的人/);
  assert.doesNotMatch(html, /真正的旅行，|发生在你停下来的时候/);
  assert.match(html, /献给仍在行走的人。/);
  assert.doesNotMatch(html, /进入雨路|跳至八座驿站|拖动雨滴探索|role="slider"|id="routeHit"/);
});

test('gallery contains every canonical name and scent tier', () => {
  for (const [name, tiers] of Object.entries(EXPECTED_NOTES)) {
    assert.match(js, new RegExp(name.replace('&', '\\&')));
    for (const tier of tiers) assert.ok(js.includes(tier), `${name} should include ${tier}`);
  }
  for (const value of ['我故臆想', 'The Fable I Tell Myself', '当归·没药·粉红胡椒', '鸢尾·紫罗兰·纸莎草', '檀木·香草·安息香']) assert.ok(js.includes(value));
});

test('automatic tour exposes fixed timing and no manual route mechanics', () => {
  for (const token of ['const PRODUCTS = Object.freeze', 'const COLLECTOR = Object.freeze', 'const TOUR_TIMING = Object.freeze', 'class AutoTourController', 'function renderStations(', 'function renderChapter(', 'function renderAfterimages(', 'function focusProduct(']) assert.ok(js.includes(token), `missing ${token}`);
  for (const value of ['settle: 800', 'dwell: 5400', 'travel: 1100']) assert.ok(js.includes(value));
  for (const forbidden of ['enterJourney', 'routeHit', 'setPointerCapture', 'projectPointerToRoute', 'snapToStation', 'pointerdown']) assert.doesNotMatch(js, new RegExp(forbidden));
});

test('all eight station motion vocabularies and collector folio are present', () => {
  for (const token of ['motion-silk', 'motion-peony', 'motion-leather-cord', 'motion-spice-seed', 'motion-saffron-thread', 'motion-glass-rain', 'motion-incense', 'motion-gold-breach', 'motion-tea-steam', 'motion-ticket', 'motion-ink-bloom', 'motion-iris-ring', 'motion-gold-pupil', 'motion-eclipse', 'collector-book-page', 'collector-spine', 'collector-papyrus', 'collector-lamp', 'route-wet-progress', 'route-reveal-halo', 'station-trace']) assert.ok(css.includes(token) || js.includes(token), `missing ${token}`);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /station:not\(\.is-active\).*animation-play-state:\s*paused/s);
});

test('collector is centered in the upper route field', () => {
  assert.match(css, /\.collector-station\{[^}]*left:50%[^}]*top:/s);
  assert.doesNotMatch(css, /\.collector-station\{[^}]*right:/s);
});

test('gallery does not depend on a remote stylesheet at runtime', () => {
  assert.doesNotMatch(css, /@import\s+url\(.https?:\/\//);
});

test('focus content contains the canonical narrative openings and vessel copy', () => {
  for (const phrase of [
    '「花非花，雾非雾。夜半来，天明去。」',
    '两个人面对面站着。她没有寄出那封信',
    '风骚——这两个字来自《诗经》的「国风」与屈原的「离骚」',
    '巴别塔从未倒塌——它只是被不断重建',
    '围城不是石头砌的——是沉默砌的',
    '也许这一次就是最后一次了',
    '瞳孔不是一面镜子——它是一盏灯',
    '时间不是河流——是慢火',
    '记忆从不负责记录——它负责重新安排',
    '磨砂白玻璃蒙雾', '深琥珀玻璃', '玫瑰金渐变', '冷灰蓝直棱柱',
    '暖褐玻璃', '淡茶色透明瓶', '深紫玻璃', '半金半黑渐变', '深棕黑玻璃如合上的旧书'
  ]) assert.ok(js.includes(phrase), `missing canonical phrase: ${phrase}`);
});
