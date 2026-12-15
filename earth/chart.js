// earth/chart.js  two SVG charts for the Louisiana Coast mode.
//   landChart   cumulative land lost since 1932 (USGS series) plus the CPRA projection, dashed.
//   lobeChart   delta lobe ages in both chronologies.
// Both charts have a cursor that follows the slider and can be dragged to set the time.

import { LAND_SERIES, LAND_FACTS, PROJECTION, EVENTS, LOBES, DEEP, MI2_PER_KM2 } from './coast-data.js';
import { lossAt, LOSS_AT_LAST, km2ToMi2, niceTicks } from './time.js';

const NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v);
  for (const k of kids) if (k != null) n.append(k);
  return n;
}
const fmtInt = (n) => Math.round(n).toLocaleString('en-US');

export const CHART_CSS = `
.earth-chart { display: block; width: 100%; height: auto; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.earth-chart text { font: 500 10px var(--font-body); fill: var(--ink-2); }
.earth-chart .ax { stroke: var(--line-strong); stroke-width: 1; }
.earth-chart .gridl { stroke: var(--line); stroke-width: 1; }
.earth-chart .main { stroke: var(--accent); stroke-width: 2.2; fill: none; }
.earth-chart .proj { stroke: var(--hot); stroke-width: 2; stroke-dasharray: 5 4; fill: none; }
.earth-chart .obs { fill: var(--paper-2); stroke: var(--ink); stroke-width: 1.3; }
.earth-chart .obs.low { stroke: var(--warn); }
.earth-chart .cur { stroke: var(--ink); stroke-width: 1.2; }
.earth-chart .curdot { fill: var(--ink); }
.earth-chart .ev { fill: var(--ink-2); }
.earth-chart .tag { fill: var(--ink); font-weight: 600; }
.earth-chart .tagp { fill: var(--hot); font-weight: 600; }
.earth-chart .bar-r { stroke: none; }
.earth-chart .bar-h { fill: none; stroke-width: 2; }
.earth-chart .hit { fill: transparent; cursor: ew-resize; }
`;

function scrubber(svg, hit, toValue, onScrub) {
  let down = false;
  const at = (e) => {
    const r = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const x = ((e.clientX - r.left) / r.width) * vb.width;
    onScrub(toValue(x));
  };
  hit.addEventListener('pointerdown', (e) => { down = true; hit.setPointerCapture(e.pointerId); at(e); e.preventDefault(); });
  hit.addEventListener('pointermove', (e) => { if (down) { at(e); e.preventDefault(); } });
  const up = (e) => { down = false; try { hit.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
  hit.addEventListener('pointerup', up);
  hit.addEventListener('pointercancel', up);
}

/**
 * Land lost since 1932 (square miles) against year, 1932 to the end of the projection.
 * @param {object} o
 * @param {(year:number)=>void} o.onScrub
 * @returns {{el:SVGElement, setYear:(y:number)=>void}}
 */
export function landChart({ onScrub }) {
  const W = 340; const H = 224;
  const m = { l: 44, r: 14, t: 14, b: 40 };
  const x0 = 1932; const x1 = PROJECTION.endYear;
  const yMax = 5500;
  const X = (yr) => m.l + ((yr - x0) / (x1 - x0)) * (W - m.l - m.r);
  const Y = (mi2) => H - m.b - (mi2 / yMax) * (H - m.t - m.b);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'earth-chart', role: 'img', 'aria-label': 'Chart of land lost since 1932, in square miles, with a dashed projection to Year 50 of the 2023 Coastal Master Plan.' });

  // grid and axes
  for (const t of niceTicks(0, yMax, 5)) {
    svg.append(s('line', { class: 'gridl', x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t) }));
    svg.append(s('text', { x: m.l - 5, y: Y(t) + 3.5, 'text-anchor': 'end' }, fmtInt(t)));
  }
  for (const yr of [1940, 1960, 1980, 2000, 2020, 2040, 2060]) {
    svg.append(s('line', { class: 'ax', x1: X(yr), x2: X(yr), y1: H - m.b, y2: H - m.b + 4 }));
    svg.append(s('text', { x: X(yr), y: H - m.b + 15, 'text-anchor': 'middle' }, String(yr)));
  }
  svg.append(s('line', { class: 'ax', x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b }));
  svg.append(s('text', { x: 4, y: 10 }, 'Square miles lost since 1932'));

  // event ticks along the bottom
  for (const e of EVENTS) {
    const yr = Math.max(x0, e.year);
    svg.append(s('path', { class: 'ev', d: `M${X(yr) - 3},${H - m.b - 1} L${X(yr) + 3},${H - m.b - 1} L${X(yr)},${H - m.b - 7} Z` }, s('title', {}, `${e.year}: ${e.title}`)));
  }

  // projection (dashed): straight line from the last USGS point to the CPRA no-action figure
  const lastMi2 = km2ToMi2(LOSS_AT_LAST);
  const endMi2 = lastMi2 + PROJECTION.lossMi2;
  svg.append(s('line', { class: 'proj', x1: X(2016.1), y1: Y(lastMi2), x2: X(x1), y2: Y(endMi2) }));
  svg.append(s('circle', { cx: X(x1), cy: Y(endMi2), r: 4, class: 'obs', stroke: 'var(--hot)' }));
  svg.append(s('text', { class: 'tagp', x: m.l + 6, y: m.t + 12 }, 'Dashed: up to 3,000 more (no action,'));
  svg.append(s('text', { class: 'tagp', x: m.l + 6, y: m.t + 24 }, 'higher scenario, CPRA 2023)'));

  // modeled line
  const pts = LAND_SERIES.points.map((p) => `${X(p.year).toFixed(1)},${Y(km2ToMi2(LAND_SERIES.points[0].modeled - p.modeled)).toFixed(1)}`);
  svg.append(s('polyline', { class: 'main', points: pts.join(' ') }));
  // observed dots (relative to the observed 1932 value)
  const o0 = LAND_SERIES.points[0].observed;
  for (const p of LAND_SERIES.points.slice(1)) {
    const mi2 = (o0 - p.observed) * MI2_PER_KM2;
    svg.append(s('circle', { class: `obs${p.hurricaneLow ? ' low' : ''}`, cx: X(p.year), cy: Y(mi2), r: 3 }, s('title', {}, `${p.year}: observed loss ${fmtInt(mi2)} square miles${p.hurricaneLow ? ' (hurricane low outlier)' : ''}`)));
  }
  const usgsMi2 = Math.abs(LAND_FACTS.find((f) => f.id === 'net_mi2').value);
  svg.append(s('text', { class: 'tag', x: X(1932) + 6, y: Y(km2ToMi2(LOSS_AT_LAST)) - 22 }, `${fmtInt(usgsMi2)} by 2016 (USGS, modeled)`));

  // cursor
  const cur = s('line', { class: 'cur', y1: m.t, y2: H - m.b });
  const dot = s('circle', { class: 'curdot', r: 4 });
  svg.append(cur, dot);
  const hit = s('rect', { class: 'hit', x: m.l, y: 0, width: W - m.l - m.r + 6, height: H });
  svg.append(hit);
  scrubber(svg, hit, (x) => x0 + ((x - m.l) / (W - m.l - m.r)) * (x1 - x0), (yr) => onScrub(Math.max(x0, Math.min(x1, yr))));

  function setYear(yr) {
    const l = lossAt(yr);
    const mi2 = l ? l.lossMi2 : 0;
    cur.setAttribute('x1', X(yr)); cur.setAttribute('x2', X(yr));
    dot.setAttribute('cx', X(yr)); dot.setAttribute('cy', Y(mi2));
  }
  return { el: svg, setYear };
}

/**
 * Delta lobe timeline. Rows are lobes, oldest at the top. Solid bar: Roberts 1997. Outlined bar below: Hijma and others 2017
 * (lighter extension: possible period).
 * @param {object} o
 * @param {(yearsAgo:number)=>void} o.onScrub
 */
export function lobeChart({ onScrub }) {
  const W = 340; const rowH = 30;
  const m = { l: 10, r: 12, t: 12, b: 28 };
  const H = m.t + rowH * LOBES.length + m.b;
  const old = DEEP.oldest;
  const X = (ya) => m.l + ((old - ya) / old) * (W - m.l - m.r);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'earth-chart', role: 'img', 'aria-label': 'Timeline of the six Mississippi delta lobes in two published chronologies. Time runs from 7,500 years ago on the left to today on the right.' });
  for (let ya = 7000; ya >= 0; ya -= 1000) {
    svg.append(s('line', { class: 'gridl', x1: X(ya), x2: X(ya), y1: m.t - 4, y2: H - m.b }));
    svg.append(s('text', { x: X(ya), y: H - m.b + 13, 'text-anchor': 'middle' }, ya === 0 ? 'Now' : `${ya / 1000}k`));
  }
  svg.append(s('text', { x: m.l, y: H - 3 }, 'Years ago (k = thousand)'));
  LOBES.forEach((l, i) => {
    const y = m.t + i * rowH;
    svg.append(s('text', { class: 'tag', x: m.l, y: y + 8 }, l.name));
    if (l.roberts) {
      svg.append(s('rect', { class: 'bar-r', x: X(l.roberts.start), y: y + 11, width: Math.max(2, X(l.roberts.end) - X(l.roberts.start)), height: 6, rx: 2, fill: l.color }, s('title', {}, `Roberts 1997: ${l.roberts.start} to ${l.roberts.end} years ago`)));
    }
    if (l.hijma) {
      const h = l.hijma;
      svg.append(s('rect', { x: X(h.possStart), y: y + 19, width: Math.max(2, X(h.possEnd) - X(h.possStart)), height: 5, fill: l.color, opacity: 0.28 }));
      svg.append(s('rect', { class: 'bar-h', x: X(h.start), y: y + 19, width: Math.max(2, X(h.end) - X(h.start)), height: 5, rx: 1.5, stroke: l.color }, s('title', {}, `Hijma and others 2017: ${h.start} to ${h.end} years ago (possible ${h.possStart} to ${h.possEnd})`)));
    }
  });
  const cur = s('line', { class: 'cur', y1: m.t - 4, y2: H - m.b });
  svg.append(cur);
  const hit = s('rect', { class: 'hit', x: 0, y: 0, width: W, height: H });
  svg.append(hit);
  scrubber(svg, hit, (x) => old - ((x - m.l) / (W - m.l - m.r)) * old, (ya) => onScrub(Math.max(0, Math.min(old, ya))));
  return { el: svg, setYearsAgo(ya) { cur.setAttribute('x1', X(ya)); cur.setAttribute('x2', X(ya)); } };
}
