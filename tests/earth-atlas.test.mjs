// Tests for the survey atlas upgrade of the Louisiana Coast mode: new data, hotspot fade, swipe math, story, relief, colors.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import * as D from '../earth/coast-data.js';
import * as T from '../earth/time.js';
import * as A from '../earth/atlas.js';
import * as W from '../earth/swipe.js';
import * as S from '../earth/story.js';
import * as TH from '../earth/atlas-theme.js';
import { DEM_GRID } from '../earth/coast-dem.js';
import { RIVER_LINES } from '../earth/coast-rivers.js';
import { COAST_BOX } from '../earth/coast-geo.js';

const near = (a, b, tol, m = '') => assert.ok(Math.abs(a - b) <= tol, `${m} expected ${b} +- ${tol}, got ${a}`);
const TRUSTS = Object.keys(D.TRUST);
const read = (p) => readFileSync(new URL(p, import.meta.url));
const text = (p) => read(p).toString('utf8');

// ---------- data ----------
test('new records (relief, loss, periods, basins, cities, rivers) carry a source and a trust label', () => {
  const recs = [D.RELIEF, D.LOSS_LAYER, D.RIVER_META, D.FLOW_PATHS, D.NAMES, D.BASIN_NOTE, ...D.LOSS_PERIODS, ...D.BASINS, ...D.CITIES];
  assert.ok(recs.length >= 30);
  for (const r of recs) {
    const n = r.id || r.label || r.name || r.text || 'record';
    assert.ok(D.SOURCES[r.source], `source for ${n}`);
    assert.ok(TRUSTS.includes(r.trust), `trust for ${n}`);
  }
  assert.ok(TRUSTS.includes(D.LOSS_LAYER.fadeTrust) && D.LOSS_LAYER.fadeTrust === 'schematic');
  assert.equal(D.BASIN_NOTE.labelTrust, 'schematic');
  assert.equal(D.RELIEF.trust, 'approximate');
});

test('relief record matches the grid file and its size stays under 1 MB', () => {
  assert.equal(D.RELIEF.cellDeg, DEM_GRID.cellDeg);
  assert.equal(DEM_GRID.west, COAST_BOX.west); assert.equal(DEM_GRID.north, COAST_BOX.north);
  near(DEM_GRID.west + DEM_GRID.nx * DEM_GRID.cellDeg, COAST_BOX.east, 1e-9);
  near(DEM_GRID.north - DEM_GRID.ny * DEM_GRID.cellDeg, COAST_BOX.south, 1e-9);
  const bytes = statSync(new URL('../earth/coast-dem.js', import.meta.url)).size
    + statSync(new URL('../earth/loss-q.png', import.meta.url)).size + statSync(new URL('../earth/loss-s.png', import.meta.url)).size;
  assert.ok(statSync(new URL('../earth/coast-dem.js', import.meta.url)).size < 1_000_000);
  assert.ok(bytes < 1_700_000, `data files total ${bytes}`);
});

test('loss periods: ordered, contiguous in time, and the sums match the layer totals', () => {
  assert.equal(D.LOSS_PERIODS.length, 19);
  D.LOSS_PERIODS.forEach((p, i) => {
    assert.equal(p.k, i + 1);
    assert.ok(p.end > p.start, p.label);
    if (i) assert.ok(p.start >= D.LOSS_PERIODS[i - 1].end - 1e-9, `${p.label} starts after the last ends`);
    assert.ok(p.lossKm2 > 0 && p.gainKm2 >= 0);
    assert.match(p.label, /^\d{4} to \d{4}$/);
  });
  near(D.LOSS_PERIODS.reduce((s, p) => s + p.lossKm2, 0), D.LOSS_LAYER.totalLossKm2, 1.5, 'loss sum');
  near(D.LOSS_PERIODS.reduce((s, p) => s + p.gainKm2, 0), D.LOSS_LAYER.totalGainKm2, 1.5, 'gain sum');
  assert.equal(D.LOSS_PERIODS[0].start, 1932);
});

// A minimal PNG reader (8-bit RGB, no interlace) so the test can check the rasters.
function readPng(buf) {
  assert.equal(buf.readUInt32BE(0), 0x89504e47);
  const w = buf.readUInt32BE(16); const h = buf.readUInt32BE(20);
  assert.equal(buf[24], 8); assert.equal(buf[25], 2); assert.equal(buf[28], 0);
  const parts = [];
  for (let o = 8; o < buf.length;) {
    const len = buf.readUInt32BE(o); const type = buf.toString('latin1', o + 4, o + 8);
    if (type === 'IDAT') parts.push(buf.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const bpp = 3; const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0;
      const b = y ? out[(y - 1) * stride + x] : 0;
      const c = y && x >= bpp ? out[(y - 1) * stride + x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * stride + x] = v & 255;
    }
  }
  return { w, h, data: out };
}

test('loss rasters: size matches the record, and the share and period channels reproduce the stated totals', () => {
  const q = readPng(read('../earth/loss-q.png'));
  const s = readPng(read('../earth/loss-s.png'));
  assert.equal(q.w, D.LOSS_LAYER.nx); assert.equal(q.h, D.LOSS_LAYER.ny);
  assert.equal(s.w, q.w); assert.equal(s.h, q.h);
  // Cell area in km2 at each row (a 0.0025 degree cell).
  let total = 0; let gain = 0;
  const byPeriod = new Array(20).fill(0);
  for (let y = 0; y < q.h; y++) {
    const lat = DEM_GRID.north - (y + 0.5) * D.LOSS_LAYER.cellDeg;
    const area = (111.32 * Math.cos((lat * Math.PI) / 180) * D.LOSS_LAYER.cellDeg) * (110.574 * D.LOSS_LAYER.cellDeg);
    for (let x = 0; x < q.w; x++) {
      const i = (y * q.w + x) * 3;
      const share = s.data[i] / 255;
      if (share > 0) {
        total += share * area;
        for (let c = 0; c < 3; c++) byPeriod[q.data[i + c]] += (share * area) / 3;
        assert.ok(q.data[i] >= 1 && q.data[i] <= 19, 'period number');
      }
      const gp = s.data[i + 1];
      gain += ((gp & 7) / 7) * area;
    }
  }
  near(total / D.LOSS_LAYER.totalLossKm2, 1, 0.03, 'loss total');
  near(gain / D.LOSS_LAYER.totalGainKm2, 1, 0.12, 'gain total');
  // Period sizes follow the table (the 3-point scheme is coarse, so allow a loose match).
  for (const p of D.LOSS_PERIODS) near(byPeriod[p.k], p.lossKm2, Math.max(60, p.lossKm2 * 0.35), `period ${p.k}`);
});

// ---------- hotspot fade ----------
test('periodFade: 0 before, 1 after, a straight ramp inside', () => {
  const p = D.LOSS_PERIODS[2];
  assert.equal(T.periodFade(p, p.start - 1), 0);
  assert.equal(T.periodFade(p, p.start), 0);
  assert.equal(T.periodFade(p, p.end), 1);
  assert.equal(T.periodFade(p, p.end + 5), 1);
  near(T.periodFade(p, (p.start + p.end) / 2), 0.5, 1e-12);
  assert.equal(T.periodFade(p, NaN), 0);
  assert.equal(T.fadeByIndex(0, 2000), 0);
  assert.equal(T.fadeByIndex(19, 2020), 1);
});

test('cellLost: a cell loses its share between its three periods, and never more than its share', () => {
  assert.equal(T.cellLost(1, 1, 1, 1, 1931), 0);
  assert.equal(T.cellLost(1, 1, 1, 1, 1960), 1);
  near(T.cellLost(0.6, 1, 1, 19, 1960), 0.6 * 2 / 3, 1e-9);
  let prev = -1;
  for (let y = 1930; y <= 2020; y += 0.5) {
    const v = T.cellLost(0.8, 2, 7, 15, y);
    assert.ok(v >= prev - 1e-12 && v <= 0.8 + 1e-12, `monotonic at ${y}`);
    prev = v;
  }
  near(T.cellStanding(0.8, 2, 7, 15, 1932) + T.cellLost(0.8, 2, 7, 15, 1932), 0.8, 1e-12);
});

test('persistentLossKm2At: starts at zero, rises, and ends at the layer total', () => {
  assert.equal(T.persistentLossKm2At(1931), 0);
  near(T.persistentLossKm2At(2020), D.LOSS_LAYER.totalLossKm2, 1.5);
  let prev = 0;
  for (let y = 1932; y <= 2016; y++) { const v = T.persistentLossKm2At(y); assert.ok(v >= prev); prev = v; }
  assert.equal(T.lossPeriodAt(1931), null);
  assert.equal(T.lossPeriodAt(1940).k, 1);
  assert.equal(T.lossPeriodAt(2015.3).k, 19);
  assert.equal(T.lossPeriodAt(2030), null);
});

// ---------- basins ----------
test('basins: nets match their series, the printed percents, and the nine do not add to the coastwide model', () => {
  assert.equal(D.BASINS.length, 9);
  for (const b of D.BASINS) {
    assert.equal(b.modeled.length, D.BASIN_DATES.length, b.id);
    assert.equal(b.observed.length, D.BASIN_DATES.length, b.id);
    const last = b.modeled.length - 1;
    near(b.modeled[last] - b.modeled[0], b.net.modeledKm2, 1.5, `${b.id} modeled net`);
    near(b.observed[last] - b.observed[0], b.net.observedKm2, 1.5, `${b.id} observed net`);
    near((100 * b.net.modeledKm2) / b.modeled[0], b.net.modeledPct, 1.1, `${b.id} modeled pct`);
    near((100 * b.net.observedKm2) / b.observed[0], b.net.observedPct, 1.1, `${b.id} observed pct`);
    assert.ok(b.labelPos[0] >= COAST_BOX.west && b.labelPos[0] <= COAST_BOX.east && b.labelPos[1] >= COAST_BOX.south && b.labelPos[1] <= COAST_BOX.north, `${b.id} label in box`);
  }
  const sum = D.BASINS.reduce((s, b) => s + b.modeled[0], 0);
  const coast1932 = D.LAND_SERIES.points[0].modeled;
  assert.ok(sum > 0 && (coast1932 == null || Math.abs(sum - coast1932) > 1), 'the nine basins are separate fits and do not add up to the coastwide series');
  assert.equal(T.basinLandAt(D.BASINS[0], 1930), null);
  near(T.basinLandAt(D.BASINS[0], 1932), D.BASINS[0].modeled[0], 1e-9);
  near(T.basinLandAt(D.BASINS[0], 2030), D.BASINS[0].modeled[20], 1e-9, 'held after 2016');
  near(T.basinLossShareAt(D.BASINS[0], 2016.1), -D.BASINS[0].net.modeledKm2 / D.BASINS[0].modeled[0], 1e-3);
});

// ---------- swipe ----------
test('swipe math: clamping, pixel round trip, side, and shader cutoff', () => {
  assert.equal(W.clampFrac(-1), W.SWIPE_MIN); assert.equal(W.clampFrac(2), W.SWIPE_MAX);
  assert.equal(W.clampFrac(NaN), W.SWIPE_START);
  assert.equal(W.pxToFrac(150, 50, 400), 0.25);
  assert.equal(W.pxToFrac(0, 50, 400), W.SWIPE_MIN);
  assert.equal(W.pxToFrac(10, 0, 0), W.SWIPE_START);
  near(W.fracToPx(W.pxToFrac(250, 50, 400), 400) + 50, 250, 1e-9);
  assert.equal(W.sideOf(100, 50, 400, 0.5), 'past');
  assert.equal(W.sideOf(300, 50, 400, 0.5), 'now');
  assert.equal(W.cutoffDevicePx(0.5, 400, 2), 400);
  assert.equal(W.cutoffDevicePx(0.5, 400, 0), 200);
  assert.equal(W.keyStep(0.5, 'ArrowRight'), 0.52);
  assert.equal(W.keyStep(0.5, 'ArrowLeft', true), 0.4);
  assert.equal(W.keyStep(0.5, 'Home'), W.SWIPE_MIN); assert.equal(W.keyStep(0.5, 'End'), W.SWIPE_MAX);
  assert.equal(W.keyStep(0.5, 'a'), 0.5);
  assert.deepEqual(W.sideShares(0.25), { past: 25, now: 75 });
});

// ---------- story ----------
const dataText = text('../earth/coast-data.js');
const norm = (s) => s.replace(/,/g, '');
const dataNums = new Set((dataText.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(norm));
for (const l of D.LOBES) for (const c of ['roberts', 'hijma']) if (l[c]) for (const v of Object.values(l[c])) if (typeof v === 'number') dataNums.add(String(v));

test('story: 6 to 8 steps with a camera, a time, and a caption', () => {
  assert.ok(S.STORY.length >= 6 && S.STORY.length <= 8);
  const ids = new Set();
  for (const st of S.STORY) {
    assert.ok(!ids.has(st.id)); ids.add(st.id);
    assert.ok(['deep', 'recent'].includes(st.scale));
    if (st.scale === 'deep') assert.ok(st.yearsAgo >= 0 && st.yearsAgo <= D.DEEP.oldest && ['roberts', 'hijma'].includes(st.chron));
    else assert.ok(st.year >= T.FIRST_YEAR && st.year <= D.PROJECTION.endYear);
    const c = st.cam;
    assert.ok(c.lon >= COAST_BOX.west && c.lon <= COAST_BOX.east && c.lat >= COAST_BOX.south && c.lat <= COAST_BOX.north, `${st.id} camera center in the box`);
    assert.ok(c.zoom > 0.1 && c.zoom <= 1.2 && c.tilt >= 0 && c.tilt <= 80);
    for (const id of st.highlight.lobes) assert.ok(D.LOBES.some((l) => l.id === id), id);
    for (const id of st.highlight.events) assert.ok(D.EVENTS.some((e) => e.id === id), id);
    assert.ok(st.caption.length >= 3);
  }
});

test('story captions: every number is resolved from coast-data.js, with a source and a trust label', () => {
  const shorts = Object.values(D.SOURCES).map((s) => s.short).sort((a, b) => b.length - a.length);
  for (const st of S.STORY) {
    // The plain text has no digits of its own (apart from the year in a source name such as "Roberts 1997").
    for (const p of st.caption) {
      if (typeof p !== 'string') continue;
      let t = p;
      for (const sh of shorts) t = t.split(sh).join('');
      t = t.replace(/Roberts 1997|Hijma and others 2017/g, '');
      assert.ok(!/\d/.test(t), `${st.id} has a hand typed number: ${p}`);
    }
    const cap = S.renderCaption(st);
    const tokens = cap.parts.filter((x) => x.token);
    assert.ok(tokens.length >= 1, `${st.id} has a number`);
    for (const x of tokens) {
      assert.ok(D.SOURCES[x.source], `${st.id} ${x.token} source`);
      assert.ok(TRUSTS.includes(x.trust), `${st.id} ${x.token} trust`);
      const nums = (x.text.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(norm);
      assert.ok(nums.length >= 1 || /[a-z]/i.test(x.text), `${st.id} ${x.token} has text`);
      for (const n of nums) assert.ok(dataNums.has(n), `${st.id}: ${n} from ${x.token} is not in coast-data.js`);
    }
    assert.ok(cap.sources.length >= 1);
    assert.ok(cap.text.length < 420, `${st.id} caption is short`);
    assert.ok(!/\b(?:\w+n't|\w+'(?:re|ll|ve|d|m)|it's|that's)\b/i.test(cap.text), `${st.id} has no contraction`);
    assert.ok(!/\b(?:\w+n't|\w+'(?:re|ll|ve|d|m)|it's|that's)\b/i.test(st.title));
  }
});

test('story: unknown tokens fail loudly, hashes round trip', () => {
  assert.throws(() => S.resolveToken('fact:nope'));
  assert.throws(() => S.resolveToken('weird:thing'));
  assert.deepEqual(S.parseHash('#coast/story/3'), { mode: 'coast', story: 3, swipe: false });
  assert.deepEqual(S.parseHash('#coast/swipe'), { mode: 'coast', story: 0, swipe: true });
  assert.deepEqual(S.parseHash('#coast'), { mode: 'coast', story: 0, swipe: false });
  assert.equal(S.parseHash('#coast/story/99').story, 1);
  assert.equal(S.parseHash('#coast/story/x').story, 1);
  for (const h of ['#coast', '#coast/swipe', '#coast/story/5']) {
    const p = S.parseHash(h);
    assert.equal(S.buildHash(p), h);
  }
});

// ---------- relief and helpers ----------
test('relief grid decodes to the right size with sane values', () => {
  const dem = A.decodeDem();
  assert.equal(dem.length, DEM_GRID.nx * DEM_GRID.ny);
  let min = Infinity; let max = -Infinity;
  for (const v of dem) { if (v < min) min = v; if (v > max) max = v; }
  assert.ok(min < -1000 && min > -2000, `min ${min}`);
  assert.ok(max > 100 && max < 250, `max ${max}`);
  near(A.demAt(dem, -91.133, 30.44), 13, 8, 'Baton Rouge height');
  assert.ok(A.demAt(dem, -90.078, 29.976) < 12 && A.demAt(dem, -90.078, 29.976) > -5, 'New Orleans is low');
  assert.ok(A.demAt(dem, -90.1, 30.17) < 0, 'Lake Pontchartrain is below sea level');
  assert.ok(A.demAt(dem, -90.0, 28.8) < -5, 'open Gulf is water');
});

test('reliefY is increasing and zero at sea level; contours cross the level', () => {
  assert.equal(A.reliefY(0), 0);
  let prev = -Infinity;
  for (let m = -1500; m <= 200; m += 5) { const y = A.reliefY(m); assert.ok(y > prev, `at ${m}`); prev = y; }
  const dem = A.decodeDem();
  for (const lvl of [-10, -50, 20]) {
    const lines = A.contourLines(dem, DEM_GRID.nx, DEM_GRID.ny, lvl);
    assert.ok(lines.length > 0, `contour ${lvl}`);
    const [c, r] = lines[0][Math.floor(lines[0].length / 2)];
    const v = A.demAt(dem, DEM_GRID.west + (c + 0.5) * DEM_GRID.cellDeg, DEM_GRID.north - (r + 0.5) * DEM_GRID.cellDeg);
    near(v, lvl, 3, `value on the ${lvl} contour`);
  }
  assert.deepEqual(A.contourLines(new Float32Array([0, 0, 0, 0]), 2, 2, 5), []);
});

test('degree labels, scale bar, and device budgets', () => {
  assert.equal(A.fmtLat(30.5), '30°30′N'); assert.equal(A.fmtLat(29), '29°N'); assert.equal(A.fmtLat(-1.5), '1°30′S');
  assert.equal(A.fmtLon(-90), '90°W'); assert.equal(A.fmtLon(-93.5), '93°30′W');
  assert.deepEqual(A.gridValues(-94.2, -88.3, 0.5).slice(0, 2), [-94, -93.5]);
  assert.equal(A.niceLength(73), 50); assert.equal(A.niceLength(240), 200); assert.equal(A.niceLength(0), 0);
  const b = A.scaleBar(1.3, 120);
  assert.equal(b.km, 100); near(b.kmPx, 100 / 1.3, 1e-9);
  assert.ok(b.mi === 50 && b.miPx < 120 + 1e-9);
  const phone = A.particleBudget({ width: 390, touch: true });
  const tablet = A.particleBudget({ width: 820, touch: true });
  const desk = A.particleBudget({ width: 1440, touch: false });
  assert.ok(phone.flow < tablet.flow && tablet.flow < desk.flow && phone.fan < desk.fan);
});

test('river lines are real data: inside the box, and the Mississippi runs north to south', () => {
  const names = new Set(RIVER_LINES.map((r) => r.name));
  for (const n of ['Mississippi River', 'Atchafalaya River']) assert.ok(names.has(n), n);
  for (const r of RIVER_LINES) {
    assert.ok(r.line.length >= 2, r.name);
    for (const [lon, lat] of r.line) assert.ok(lon >= COAST_BOX.west - 1e-6 && lon <= COAST_BOX.east + 1e-6 && lat >= COAST_BOX.south - 1e-6 && lat <= COAST_BOX.north + 1e-6, `${r.name} in box`);
  }
  const m = RIVER_LINES.filter((r) => r.name === 'Mississippi River').sort((a, b) => b.line.length - a.line.length)[0].line;
  assert.ok(Math.abs(m[0][1] - m[m.length - 1][1]) > 1.5);
});

// ---------- colors and CSS ----------
test('atlas colors meet contrast minimums in light and dark', () => {
  for (const theme of ['light', 'dark']) {
    for (const [name, fg, bg, min] of TH.uiPairs(theme)) {
      const c = TH.contrast(fg, bg);
      assert.ok(c >= min, `${theme}: ${name} is ${c.toFixed(2)}, needs ${min}`);
    }
  }
  assert.equal(TH.PALETTE.light.water.length, TH.DEPTH_BANDS.length + 1);
  assert.equal(TH.PALETTE.dark.water.length, TH.DEPTH_BANDS.length + 1);
  assert.equal(TH.depthBand(0), 0); assert.equal(TH.depthBand(7), 1); assert.equal(TH.depthBand(5000), 8);
});

test('atlas.css uses the same panel colors as atlas-theme.js and declares the fonts', () => {
  const css = text('../earth/atlas.css').toLowerCase();
  const dark = css.slice(css.indexOf('prefers-color-scheme: dark'));
  const light = css.slice(0, css.indexOf('prefers-color-scheme: dark'));
  for (const k of ['paper', 'paper2', 'paper3', 'ink', 'ink2', 'line', 'lineStrong', 'accent', 'hot', 'cartouche']) {
    assert.ok(light.includes(TH.UI.light[k]), `light ${k} ${TH.UI.light[k]}`);
    assert.ok(dark.includes(TH.UI.dark[k]), `dark ${k} ${TH.UI.dark[k]}`);
  }
  assert.ok(light.includes(TH.UI.light.accentSoftOn) && dark.includes(TH.UI.dark.accentSoftOn));
  for (const f of ['im-fell-english-latin-400-normal.woff2', 'im-fell-english-latin-400-italic.woff2', 'im-fell-english-sc-latin-400-normal.woff2']) {
    assert.ok(css.includes(f));
    assert.ok(statSync(new URL(`../earth/fonts/${f}`, import.meta.url)).size > 1000);
  }
  assert.ok(css.includes('prefers-reduced-motion'));
});

test('new UI text has no contractions', () => {
  const src = ['../earth/mode-coast.js', '../earth/story.js', '../earth/atlas-theme.js'].map(text).join('\n');
  const strings = (src.match(/'[^'\n]{12,}'|`[^`\n]{12,}`/g) || []).filter((s) => !/^['`]?(?:\.\/|\.\.\/|[#.])/.test(s) && /\s/.test(s));
  for (const s of strings) {
    if (/\b(?:function|return|const|=>|import)\b/.test(s)) continue;
    assert.ok(!/\b(?:\w+n't|it's|that's|there's|here's|let's|what's)\b/i.test(s), `contraction in: ${s}`);
  }
  for (const k of ['RELIEF', 'LOSS_LAYER', 'BASIN_NOTE', 'NAMES', 'FLOW_PATHS', 'RIVER_META']) {
    const walk = (v) => { if (typeof v === 'string') assert.ok(!/\b(?:\w+n't|it's|that's|there's|here's|let's|what's)\b/i.test(v), `${k}: ${v}`); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(D[k]);
  }
  assert.ok(!/\b(?:\w+n't|it's)\b/i.test(D.CITIES_NOTE));
});
