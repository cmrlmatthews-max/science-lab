// earth/story.js  the guided story for Louisiana Coast: 8 steps. Pure (no DOM, no Three.js). Runs in Node.
// Every number in a caption comes from coast-data.js through a token such as { t: 'fact:peak_rate' }.
// The plain text of a caption has no digits at all (tests check this), so no number can slip in by hand.
//
// Token forms (resolved by resolveToken):
//   fact:<id>                 LAND_FACTS entry, for example fact:peak_rate
//   factperiod:<id>           the period text of a LAND_FACTS entry
//   deep:<id>                 DEEP.facts entry (value and unit)
//   lobes:count               number of delta lobes
//   lobe:<id>.<chron>.<start|end>   a lobe age in years ago, for example lobe:atchafalaya.roberts.start
//   event:<id>.year           the year an event marker turns on
//   event:<id>.n<i>           the i-th number row of an event (value and unit)
//   proj:<lossMi2|endYear|name|horizon>   the CPRA projection
//   period:<k>.label          a USGS loss period label, for example "1973 to 1975"

import { LAND_FACTS, DEEP, LOBES, EVENTS, PROJECTION, LOSS_PERIODS } from './coast-data.js';

const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
const tidy = (s) => String(s).replace(/km2/g, 'km²').replace(/-(?=\d)/g, '−').trim();
const noParen = (s) => String(s).replace(/\s*\([^)]*\)\s*$/, '').trim();
const val = (v) => (typeof v === 'number' ? (Number.isInteger(v) ? fmtInt(v) : v.toLocaleString('en-US', { maximumFractionDigits: 3 })) : String(v));

/**
 * Resolve one token to text and its source.
 * @param {string} ref
 * @returns {{text:string, source:string, trust:string, alsoSource?:string}}
 */
export function resolveToken(ref) {
  const [kind, rest] = ref.split(/:(.*)/s);
  if (kind === 'fact') {
    const f = LAND_FACTS.find((x) => x.id === rest);
    if (!f) throw new Error(`unknown fact ${rest}`);
    let text;
    if (f.plusMinus != null) text = `${tidy(val(f.value))} ± ${f.plusMinus} ${tidy(f.unit.replace(/^mi2$/, 'square miles'))}`;
    else text = `${tidy(val(f.value))} ${tidy(f.unit)}`;
    return { text: text.trim(), source: f.source, trust: f.trust };
  }
  if (kind === 'factperiod') {
    const f = LAND_FACTS.find((x) => x.id === rest);
    if (!f || !f.period) throw new Error(`unknown fact period ${rest}`);
    return { text: f.period, source: f.source, trust: f.trust };
  }
  if (kind === 'deep') {
    const f = DEEP.facts.find((x) => x.id === rest);
    if (!f) throw new Error(`unknown deep fact ${rest}`);
    return { text: `${val(f.value)} ${f.unit}`.trim(), source: f.source, trust: f.trust };
  }
  if (kind === 'lobes') {
    if (rest !== 'count') throw new Error(`unknown lobes token ${rest}`);
    return { text: String(LOBES.length), source: 'roberts_1997', trust: 'reference' };
  }
  if (kind === 'lobe') {
    const [id, chron, edge] = rest.split('.');
    const l = LOBES.find((x) => x.id === id);
    const c = l && l[chron];
    if (!c || c[edge] == null) throw new Error(`unknown lobe age ${rest}`);
    return { text: fmtInt(c[edge]), source: c.source, trust: c.trust };
  }
  if (kind === 'event') {
    const [id, field] = rest.split('.');
    const e = EVENTS.find((x) => x.id === id);
    if (!e) throw new Error(`unknown event ${id}`);
    if (field === 'year') return { text: String(e.year), source: e.sources[0], trust: e.trust };
    const m = /^n(\d+)$/.exec(field);
    const n = m && e.numbers[Number(m[1])];
    if (!n) throw new Error(`unknown event number ${rest}`);
    return { text: tidy(noParen(`${val(n.value)} ${n.unit || ''}`)), source: n.source, trust: n.trust, alsoSource: n.alsoSource };
  }
  if (kind === 'proj') {
    if (rest === 'lossMi2') return { text: `${fmtInt(PROJECTION.lossMi2)} square miles`, source: PROJECTION.source, trust: PROJECTION.trust };
    if (rest === 'endYear') return { text: String(PROJECTION.endYear), source: PROJECTION.source, trust: PROJECTION.endYearTrust };
    if (rest === 'name') return { text: PROJECTION.name.toLowerCase(), source: PROJECTION.source, trust: PROJECTION.trust };
    if (rest === 'horizon') return { text: PROJECTION.horizonText, source: PROJECTION.source, trust: PROJECTION.trust };
    throw new Error(`unknown projection token ${rest}`);
  }
  if (kind === 'period') {
    const [k, field] = rest.split('.');
    const p = LOSS_PERIODS.find((x) => x.k === Number(k));
    if (!p || field !== 'label') throw new Error(`unknown period token ${rest}`);
    return { text: p.label, source: p.source, trust: p.trust };
  }
  throw new Error(`unknown token ${ref}`);
}

/**
 * The eight steps. `cam` is where the camera goes: a map center, a zoom (1 is the whole map, smaller is closer),
 * a tilt from straight down in degrees, and an azimuth in degrees (0 looks north). `highlight` marks events and lobes on the map.
 * Caption parts are plain strings (no digits) or { t: token }.
 */
export const STORY = [
  {
    id: 'sea_level', title: 'Sea level settles', scale: 'deep', yearsAgo: 7000, chron: 'roberts',
    cam: { lon: -91.2, lat: 29.85, zoom: 0.82, tilt: 40, az: 0 },
    highlight: { lobes: ['maringouin'], events: [] },
    caption: ['Sea level came close to its present height ', { t: 'deep:delta_age' }, '. Since then the river has built ', { t: 'lobes:count' }, ' major delta lobes. The oldest in Roberts 1997 starts ', { t: 'lobe:maringouin.roberts.start' }, ' years ago.'],
  },
  {
    id: 'lobes_build', title: 'The lobes build', scale: 'deep', yearsAgo: 3000, chron: 'roberts',
    cam: { lon: -90.3, lat: 29.75, zoom: 0.55, tilt: 45, az: 0 },
    highlight: { lobes: ['st_bernard'], events: [] },
    caption: ['The river builds one lobe, then shifts to a shorter route to the Gulf. Major building events come every ', { t: 'deep:cycle' }, '. St. Bernard grows from ', { t: 'lobe:st_bernard.roberts.start' }, ' to ', { t: 'lobe:st_bernard.roberts.end' }, ' years ago (Roberts 1997). The older lobes sink.'],
  },
  {
    id: 'atchafalaya', title: 'The Atchafalaya and Wax Lake', scale: 'deep', yearsAgo: 0, chron: 'roberts',
    cam: { lon: -91.35, lat: 29.55, zoom: 0.36, tilt: 48, az: 0 },
    highlight: { lobes: ['atchafalaya'], events: [] },
    caption: ['The Atchafalaya is the youngest lobe: ', { t: 'lobe:atchafalaya.roberts.start' }, ' years ago in Roberts 1997 and ', { t: 'lobe:atchafalaya.hijma.start' }, ' in Hijma and others 2017. Its two deltas gain land now, about ', { t: 'event:atchafalaya_delta.n0' }, '.'],
  },
  {
    id: 'levees', title: 'The great flood and the levees', scale: 'recent', year: 1932,
    cam: { lon: -91.0, lat: 30.1, zoom: 0.5, tilt: 40, az: 0 },
    highlight: { lobes: [], events: ['flood1927'] },
    caption: ['The ', { t: 'event:flood1927.year' }, ' flood put ', { t: 'event:flood1927.n0' }, ' under water and broke the levees at ', { t: 'event:flood1927.n1' }, ' major places. The levee system that followed keeps the river in its channel and its sediment out of the marsh.'],
  },
  {
    id: 'peak_loss', title: 'Peak loss', scale: 'recent', year: 1975,
    cam: { lon: -90.75, lat: 29.5, zoom: 0.46, tilt: 38, az: 0 },
    highlight: { lobes: [], events: ['atchafalaya_delta'] },
    caption: ['USGS puts the fastest loss in the period ', { t: 'factperiod:peak_rate' }, ': ', { t: 'fact:peak_rate' }, '. On the map, land that turned to water in the period ', { t: 'period:3.label' }, ' fades from paper to sea.'],
  },
  {
    id: 'katrina_rita', title: 'Katrina and Rita', scale: 'recent', year: 2005,
    cam: { lon: -89.9, lat: 29.55, zoom: 0.5, tilt: 42, az: 0 },
    highlight: { lobes: [], events: ['katrina_rita'] },
    caption: ['In ', { t: 'event:katrina_rita.year' }, ' two storms turned an estimated ', { t: 'event:katrina_rita.n0' }, ' of land to water. The figure is preliminary, and some of the marsh may grow back.'],
  },
  {
    id: 'mid_barataria', title: 'Mid-Barataria', scale: 'recent', year: 2023,
    cam: { lon: -90.0, lat: 29.6, zoom: 0.4, tilt: 45, az: 0 },
    highlight: { lobes: [], events: ['mid_barataria'] },
    caption: ['Mid-Barataria broke ground in ', { t: 'event:mid_barataria.year' }, ' to send river sediment into the Barataria Basin. NOAA planned ', { t: 'event:mid_barataria.n3' }, '. Status: ', { t: 'event:mid_barataria.n0' }, '.'],
  },
  {
    id: 'future', title: 'The future', scale: 'recent', year: 2070,
    cam: { lon: -91.1, lat: 29.8, zoom: 0.95, tilt: 38, az: 0 },
    highlight: { lobes: [], events: [] },
    caption: ['CPRA, ', { t: 'proj:name' }, ': up to ', { t: 'proj:lossMi2' }, ' more could be lost over the ', { t: 'proj:horizon' }, '. The dashed line ends at ', { t: 'proj:endYear' }, '. The line is drawn here, not published by CPRA.'],
  },
];

/**
 * Render a step caption: plain text, plus the unique sources used, in the order first used.
 * @param {typeof STORY[number]} step
 */
export function renderCaption(step) {
  const parts = [];
  const sources = [];
  const seen = new Set();
  for (const p of step.caption) {
    if (typeof p === 'string') { parts.push({ text: p }); continue; }
    const r = resolveToken(p.t);
    parts.push({ text: r.text, token: p.t, source: r.source, trust: r.trust });
    for (const key of [r.source, r.alsoSource].filter(Boolean)) {
      const id = `${key}|${r.trust}`;
      if (!seen.has(id)) { seen.add(id); sources.push({ source: key, trust: r.trust }); }
    }
  }
  return { parts, text: parts.map((x) => x.text).join(''), sources };
}

/** Parse "#coast/story/4" style hashes. Returns { mode, story: 1..8 | 0, swipe: boolean }. */
export function parseHash(hash) {
  const bits = String(hash || '').replace(/^#/, '').split('/').filter(Boolean);
  const out = { mode: bits[0] || '', story: 0, swipe: false };
  if (bits[1] === 'story') {
    const n = Number(bits[2] || 1);
    out.story = Number.isInteger(n) && n >= 1 && n <= STORY.length ? n : 1;
  } else if (bits[1] === 'swipe') {
    out.swipe = true;
  }
  return out;
}

/** Build a hash from the pieces. */
export function buildHash({ mode = 'coast', story = 0, swipe = false } = {}) {
  if (story) return `#${mode}/story/${story}`;
  if (swipe) return `#${mode}/swipe`;
  return `#${mode}`;
}
