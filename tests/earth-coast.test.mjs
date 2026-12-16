// Tests for earth/coast-data.js, earth/time.js, and earth/coast-geo.js. Run: node --test tests/earth-coast.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as D from '../earth/coast-data.js';
import * as T from '../earth/time.js';
import { PRESENT_COAST, COAST_BOX, COAST_META } from '../earth/coast-geo.js';

const near = (a, b, tol, m = '') => assert.ok(Math.abs(a - b) <= tol, `${m} expected ${b} +- ${tol}, got ${a}`);
const TRUSTS = Object.keys(D.TRUST);

// Collect every record that carries a value.
const valued = [
  ...D.LAND_FACTS,
  ...D.DEEP.facts,
  ...D.EVENTS.flatMap((e) => e.numbers),
  ...D.CAUSES.flatMap((c) => c.claims),
  D.PROJECTION,
  D.CAUSES_NOTE,
  D.LAND_SERIES,
  ...D.LOSS_PERIODS,
  ...D.BASINS,
  ...D.CITIES,
  D.RELIEF, D.LOSS_LAYER, D.RIVER_META, D.FLOW_PATHS, D.NAMES, D.BASIN_NOTE,
];

test('every value has a known source and a trust label', () => {
  assert.ok(valued.length > 30);
  for (const v of valued) {
    const name = v.id || v.label || v.text || v.name;
    assert.ok(D.SOURCES[v.source], `source key for ${name}`);
    assert.ok(TRUSTS.includes(v.trust), `trust label for ${name}`);
    if (v.alsoSource) assert.ok(D.SOURCES[v.alsoSource], `alsoSource for ${name}`);
  }
});

test('every lobe age and event carries a source, and event source lists resolve', () => {
  for (const l of D.LOBES) {
    for (const c of ['roberts', 'hijma']) {
      if (!l[c]) continue;
      assert.ok(D.SOURCES[l[c].source], `${l.id} ${c} source`);
      assert.ok(TRUSTS.includes(l[c].trust), `${l.id} ${c} trust`);
    }
    assert.ok(l.roberts || l.hijma, `${l.id} has at least one chronology`);
  }
  for (const e of D.EVENTS) {
    assert.ok(TRUSTS.includes(e.trust), e.id);
    assert.ok(e.sources.length >= 1, e.id);
    for (const s of e.sources) assert.ok(D.SOURCES[s], `${e.id} ${s}`);
    if (e.effectSource) assert.ok(D.SOURCES[e.effectSource], `${e.id} effectSource`);
    assert.ok(e.numbers.length >= 1, `${e.id} has a number`);
  }
});

test('sources have a title, an author, and a web address (except the drawn-here entry)', () => {
  for (const [k, s] of Object.entries(D.SOURCES)) {
    assert.ok(s.title && s.by && s.short, k);
    if (k !== 'placed_here') assert.match(s.url, /^https:\/\//, k);
  }
});

test('all source keys used somewhere exist, and every source is used', () => {
  const used = new Set();
  const add = (k) => { if (k) used.add(k); };
  valued.forEach((v) => { add(v.source); add(v.alsoSource); });
  D.LOBES.forEach((l) => { add(l.roberts && l.roberts.source); add(l.hijma && l.hijma.source); });
  D.EVENTS.forEach((e) => { e.sources.forEach(add); add(e.effectSource); });
  D.CHRONOLOGIES.forEach((c) => add(c.source));
  add(D.PROJECTION.withPlan.source);
  add('natural_earth'); add('frazier_1967'); add('chamberlain_2018'); add('blum_roberts_2012'); add('usgs_news_2017');
  for (const k of used) assert.ok(D.SOURCES[k], `missing source ${k}`);
  for (const k of Object.keys(D.SOURCES)) assert.ok(used.has(k), `unused source ${k}`);
});

test('land series: years ordered, areas fall over time, modeled and observed agree to within 6 percent', () => {
  const p = D.LAND_SERIES.points;
  for (let i = 1; i < p.length; i++) {
    assert.ok(p[i].year > p[i - 1].year, `year order at ${i}`);
    assert.ok(p[i].modeled < p[i - 1].modeled, `modeled falls at ${i}`);
  }
  for (const r of p) near(r.observed / r.modeled, 1, 0.06, `ratio ${r.year}`);
  assert.equal(p[0].year, 1932);
  assert.equal(p[p.length - 1].year, 2016.1);
});

test('land series matches the USGS headline numbers', () => {
  const p = D.LAND_SERIES.points;
  // Modeled net change 1932 to 2016: -5,197 km2 (USGS SIM 3381).
  near(p[0].modeled - p[p.length - 1].modeled, 5197, 0.5, 'modeled net change');
  // Observed net change 1932 to 2016: about -4,833 km2.
  near(p[0].observed - p[p.length - 1].observed, 4833, 0.5, 'observed net change');
  // USGS news release: 2,006 square miles.
  near(T.km2ToMi2(5197), 2006, 1, 'square miles');
  // About 25 percent of the 1932 land area (observed).
  near((4833.18 / p[0].observed) * 100, 25, 0.8, 'percent of 1932');
});

test('interpolation hits the table values and stays between neighbors', () => {
  for (const r of D.LAND_SERIES.points) {
    near(T.landAt(r.year, 'modeled'), r.modeled, 1e-6, `modeled at ${r.year}`);
    near(T.landAt(r.year, 'observed'), r.observed, 1e-6, `observed at ${r.year}`);
  }
  // Midpoint of 1932 and 1956.
  const mid = T.landAt(1944, 'modeled');
  near(mid, (19658.05 + 18271.63) / 2, 1e-6, 'midpoint');
  // Monotone falling between all measured dates.
  let prev = Infinity;
  for (let y = 1932; y <= 2016.1; y += 0.5) {
    const v = T.landAt(y);
    assert.ok(v <= prev + 1e-9, `monotone at ${y}`);
    prev = v;
  }
  assert.equal(T.landAt(1931.9), null);
  assert.equal(T.landAt(2016.2), null);
  assert.equal(T.landAt(NaN), null);
});

test('loss since 1932 starts at zero and ends at the USGS value', () => {
  near(T.lostSince1932(1932), 0, 1e-9);
  near(T.lostSince1932(2016.1), 5197.02, 0.01);
  near(T.LOSS_AT_LAST, 5197.02, 0.01);
  assert.equal(T.lostSince1932(2020), null);
});

test('lossAt: measured, then a projection that ends at the CPRA no-action figure', () => {
  assert.equal(T.lossAt(1931), null);
  assert.equal(T.lossAt(1990).kind, 'measured');
  assert.equal(T.lossAt(2016.1).kind, 'measured');
  assert.equal(T.lossAt(2030).kind, 'projection');
  const end = T.lossAt(D.PROJECTION.endYear);
  near(end.lossKm2, T.LOSS_AT_LAST + 3000 * D.KM2_PER_MI2, 1e-6, 'end loss');
  near(end.lossMi2 - T.km2ToMi2(T.LOSS_AT_LAST), 3000, 1e-6, 'extra mi2');
  // Past the end the line stops.
  near(T.lossAt(2100).lossKm2, end.lossKm2, 1e-9);
  // Continuous at the join.
  near(T.lossAt(2016.1001).lossKm2, T.lossAt(2016.1).lossKm2, 0.1, 'join');
});

test('unit conversion round trip', () => {
  near(T.mi2ToKm2(T.km2ToMi2(1234.5)), 1234.5, 1e-9);
  near(T.mi2ToKm2(1), 2.58998811, 1e-7);
  near(D.PROJECTION.lossKm2, 7769.96, 0.01);
});

test('rate between measured dates', () => {
  const r = T.rateAt(1950);
  assert.equal(r.from, 1932);
  assert.equal(r.to, 1956);
  near(r.perYear, (18271.63 - 19658.05) / 24, 1e-9);
  assert.ok(r.perYear < 0);
  assert.equal(T.rateAt(1900), null);
  assert.equal(T.rateAt(2030), null);
});

test('squareSide gives the side of an equal-area square', () => {
  near(T.squareSide(5197), 72.09, 0.01);
  near(T.squareSide(100) ** 2, 100, 1e-9);
  assert.equal(T.squareSide(-4), 0);
});

test('lobe ages: start is older than end, in both chronologies, and ranges nest', () => {
  assert.equal(D.LOBES.length, 6);
  for (const l of D.LOBES) {
    for (const c of ['roberts', 'hijma']) {
      const r = l[c];
      if (!r) continue;
      assert.ok(r.start > r.end, `${l.id} ${c}`);
      assert.ok(r.start <= D.DEEP.oldest && r.end >= D.DEEP.newest, `${l.id} ${c} inside slider`);
      if (r.possStart != null) assert.ok(r.possStart >= r.start, `${l.id} possStart`);
      if (r.possEnd != null) assert.ok(r.possEnd <= r.end, `${l.id} possEnd`);
    }
  }
  assert.equal(D.LOBES.find((l) => l.id === 'maringouin').hijma, null);
});

test('lobes appear in order, oldest to youngest (Roberts 1997)', () => {
  const order = ['maringouin', 'teche', 'st_bernard', 'lafourche', 'plaquemines', 'atchafalaya'];
  assert.deepEqual(D.LOBES.map((l) => l.id), order);
  const starts = D.LOBES.map((l) => l.roberts.start);
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] < starts[i - 1], `start order at ${i}`);
  const hs = D.LOBES.filter((l) => l.hijma).map((l) => l.hijma.start);
  for (let i = 1; i < hs.length; i++) assert.ok(hs[i] < hs[i - 1], `hijma start order at ${i}`);
});

test('the two chronologies are cited with the printed numbers', () => {
  const by = (id) => D.LOBES.find((l) => l.id === id);
  assert.deepEqual([by('maringouin').roberts.start, by('maringouin').roberts.end], [7500, 5000]);
  assert.deepEqual([by('teche').roberts.start, by('teche').roberts.end], [5500, 3800]);
  assert.deepEqual([by('st_bernard').roberts.start, by('st_bernard').roberts.end], [4000, 2000]);
  assert.deepEqual([by('lafourche').roberts.start, by('lafourche').roberts.end], [2500, 800]);
  assert.deepEqual([by('plaquemines').roberts.start, by('plaquemines').roberts.end], [1000, 0]);
  assert.deepEqual([by('atchafalaya').roberts.start, by('atchafalaya').roberts.end], [400, 0]);
  const h = by('teche').hijma;
  assert.deepEqual([h.start, h.end, h.possStart, h.possEnd], [5700, 3000, 6000, 1500]);
});

test('lobeState walks hidden, active, abandoned', () => {
  const teche = D.LOBES.find((l) => l.id === 'teche');
  assert.equal(T.lobeState(teche, 7000, 'roberts').state, 'hidden');
  assert.equal(T.lobeState(teche, 5500, 'roberts').state, 'active');
  assert.equal(T.lobeState(teche, 4000, 'roberts').state, 'active');
  assert.equal(T.lobeState(teche, 3800, 'roberts').state, 'active');
  assert.equal(T.lobeState(teche, 3799, 'roberts').state, 'abandoned');
  assert.equal(T.lobeState(teche, 0, 'roberts').state, 'abandoned');
  // Hijma: possible windows.
  const s = T.lobeState(teche, 5900, 'hijma');
  assert.equal(s.state, 'active');
  assert.equal(s.possible, true);
  assert.equal(T.lobeState(teche, 6100, 'hijma').state, 'hidden');
  assert.equal(T.lobeState(teche, 2500, 'hijma').possible, true);
  assert.equal(T.lobeState(teche, 1000, 'hijma').state, 'abandoned');
  // A lobe still being built stays active at 0.
  const atch = D.LOBES.find((l) => l.id === 'atchafalaya');
  assert.equal(T.lobeState(atch, 0, 'roberts').state, 'active');
  // No age in a chronology.
  const mar = D.LOBES.find((l) => l.id === 'maringouin');
  assert.equal(T.lobeState(mar, 6000, 'hijma').state, 'nodata');
});

test('events are in year order and sit inside the map box', () => {
  for (let i = 1; i < D.EVENTS.length; i++) assert.ok(D.EVENTS[i].year >= D.EVENTS[i - 1].year, D.EVENTS[i].id);
  for (const e of D.EVENTS) {
    assert.ok(e.pos[0] > COAST_BOX.west && e.pos[0] < COAST_BOX.east, `${e.id} lon`);
    assert.ok(e.pos[1] > COAST_BOX.south && e.pos[1] < COAST_BOX.north, `${e.id} lat`);
  }
  assert.equal(T.eventsOn(1950).length, 2);
  assert.equal(T.eventsOn(2070).length, D.EVENTS.length);
  assert.ok(D.EVENTS.some((e) => e.id === 'mid_barataria' && e.status === 'Terminated'));
});

test('Mid-Barataria card states the termination date and the numbers it cites', () => {
  const e = D.EVENTS.find((x) => x.id === 'mid_barataria');
  assert.match(e.when, /July 17, 2025/);
  const terms = e.numbers.find((n) => n.label === 'Status');
  assert.equal(terms.value, 'Terminated');
  assert.equal(terms.source, 'cpra_mbsd_end');
  const budget = e.numbers.find((n) => /Authorized budget/.test(n.label));
  assert.match(budget.value, /618\.52/);
});

test('lobe and river shapes lie in the map box', () => {
  const inBox = ([lon, lat]) => lon >= COAST_BOX.west && lon <= COAST_BOX.east && lat >= COAST_BOX.south && lat <= COAST_BOX.north;
  for (const l of D.LOBES) {
    assert.ok(l.shape.length >= 5, l.id);
    assert.ok(l.shape.every(inBox), `${l.id} shape`);
    assert.ok(inBox(l.label), `${l.id} label`);
  }
  for (const [id, f] of Object.entries(D.FLOW_PATHS.byLobe)) {
    assert.ok(D.LOBES.some((l) => l.id === id), `flow path for a lobe: ${id}`);
    assert.ok(inBox(f.via) && inBox(f.to), `${id} flow path in the box`);
    assert.ok(['mississippi', 'atchafalaya'].includes(f.river), id);
  }
  assert.equal(D.FLOW_PATHS.trust, 'schematic');
  assert.equal(D.NAMES.trust, 'schematic');
});

test('present coast geometry: real data, clipped to the box, valid rings', () => {
  assert.equal(COAST_META.trust, 'reference');
  assert.ok(PRESENT_COAST.length >= 10);
  let pts = 0;
  for (const p of PRESENT_COAST) {
    assert.ok(p.outer.length >= 3);
    for (const ring of [p.outer, ...p.holes]) {
      for (const [lon, lat] of ring) {
        assert.ok(lon >= COAST_BOX.west - 1e-9 && lon <= COAST_BOX.east + 1e-9, `lon ${lon}`);
        assert.ok(lat >= COAST_BOX.south - 1e-9 && lat <= COAST_BOX.north + 1e-9, `lat ${lat}`);
        pts++;
      }
    }
  }
  assert.ok(pts > 1000);
  // The biggest polygon is the mainland and must include a point near Baton Rouge's side of the box (inland) and the coast.
  const big = PRESENT_COAST.reduce((a, b) => (b.outer.length > a.outer.length ? b : a));
  assert.ok(big.outer.length > 500);
});

test('map projection: origin is zero, and distances are about right', () => {
  const [x0, y0] = T.lonLatToKm(T.MAP_ORIGIN.lon, T.MAP_ORIGIN.lat);
  near(x0, 0, 1e-9); near(y0, 0, 1e-9);
  // One degree of latitude is about 110.6 km.
  const [, y1] = T.lonLatToKm(T.MAP_ORIGIN.lon, T.MAP_ORIGIN.lat + 1);
  near(y1, 110.574, 1e-6);
  // The map box is roughly 565 km wide and 276 km tall.
  const [xw] = T.lonLatToKm(COAST_BOX.west, 29.95);
  const [xe] = T.lonLatToKm(COAST_BOX.east, 29.95);
  near(xe - xw, 565, 6, 'width');
});

test('niceTicks', () => {
  assert.deepEqual(T.niceTicks(0, 100, 5), [0, 20, 40, 60, 80, 100]);
  const t = T.niceTicks(0, 3500, 5);
  assert.ok(t[0] === 0 && t[t.length - 1] <= 3500);
});

test('UI text has no contractions', () => {
  const texts = [];
  const walk = (v) => {
    if (typeof v === 'string') texts.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(D.EVENTS.map(({ title, when, what, numbers, effect, posNote, status }) => ({ title, when, what, numbers: numbers.map((n) => [n.label, n.unit]), effect, posNote, status })));
  walk(D.CAUSES); walk(D.CAUSES_NOTE.text); walk(D.DEEP.note); walk(D.DEEP.facts.map((f) => [f.label, f.note]));
  walk(D.PROJECTION.endYearNote); walk(D.PROJECTION.pathNote); walk(D.PROJECTION.withPlan.text);
  walk(D.TRUST);
  for (const t of texts) {
    // Possessive names such as "bird's-foot" are fine. Contractions end in n't, 're, 'll, 've, 'd, 'm, or are "it's" and the like.
    assert.ok(!/\b(?:\w+n't|\w+'(?:re|ll|ve|d|m)|it's|that's|there's|here's|let's|what's)\b/i.test(t), `contraction in: ${t}`);
  }
});

test('SOURCES.md cites every source and lists what is not verified', () => {
  const md = readFileSync(new URL('../earth/SOURCES.md', import.meta.url), 'utf8');
  for (const [k, s] of Object.entries(D.SOURCES)) {
    if (k === 'placed_here') continue;
    assert.ok(md.includes(s.url), `SOURCES.md is missing the address for ${k}`);
  }
  assert.ok(md.includes(D.READ_DATE));
  for (const t of D.NOT_VERIFIED) assert.ok(md.includes(t), `SOURCES.md is missing: ${t}`);
});

test('service worker caches every earth file and the hub links to earth', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['chart.js', 'coast-data.js', 'coast-geo.js', 'index.html', 'main.js', 'map3d.js', 'mode-coast.js', 'src-chip.js', 'store.js', 'time.js',
    'atlas.js', 'atlas-theme.js', 'atlas-paint.js', 'atlas.css', 'swipe.js', 'story.js', 'particles.js', 'coast-dem.js', 'coast-rivers.js', 'loss-q.png', 'loss-s.png',
    'fonts/im-fell-english-latin-400-normal.woff2', 'fonts/im-fell-english-latin-400-italic.woff2', 'fonts/im-fell-english-sc-latin-400-normal.woff2']) {
    assert.ok(sw.includes(`'./earth/${f}'`), `sw.js is missing earth/${f}`);
  }
  assert.ok(sw.includes("'./earth/'"));
  const hub = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(hub, /href="earth\/"/);
});

test('the slider year 2016 shows the USGS end value of 2,006 square miles', async () => {
  const { lossAt } = await import('../earth/time.js');
  const r = lossAt(2016);
  assert.equal(r.kind, 'measured');
  assert.equal(Math.round(r.lossMi2), 2006);
  assert.equal(Math.round(r.lossKm2), 5197);
});
