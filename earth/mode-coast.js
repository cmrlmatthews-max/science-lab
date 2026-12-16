// earth/mode-coast.js  Earth Systems, mode "Louisiana Coast".
// Default export: { id, label, panelTitles, mount(ctx), unmount() } (same shape as the other modules).
// ctx = { stageEl, panelA, panelB, panelC, summaryEl, store, stage, isNarrow() }

import { el, slider, segmented, toggle, button, banner, section } from '../shared/ui.js';
import { createCoastMap } from './map3d.js';
import { landChart, lobeChart, CHART_CSS } from './chart.js';
import { srcChip, sourceLine, CHIP_CSS } from './src-chip.js';
import {
  EVENTS, LOBES, CAUSES, CAUSES_NOTE, DEEP, CHRONOLOGIES, LAND_FACTS, PROJECTION, TRUST, NOT_VERIFIED,
  RELIEF, LOSS_LAYER, LOSS_PERIODS, BASINS, BASIN_NOTE, RIVER_META, CITIES_NOTE, NAMES, FLOW_PATHS,
} from './coast-data.js';
import { COAST_META } from './coast-geo.js';
import {
  lossAt, LOSS_AT_LAST, landAt, rateAt, km2ToMi2, lobeState, rangeText, agoText, FIRST_YEAR,
  lossPeriodAt, basinLandAt, LOSS_LAYER_END,
} from './time.js';
import { STORY, renderCaption, parseHash, buildHash } from './story.js';
import { SWIPE_START, clampFrac, pxToFrac, keyStep } from './swipe.js';
import { scaleBar } from './atlas.js';

const STYLE_ID = 'earth-coast-style';
const CSS = `
${CHIP_CSS}
${CHART_CSS}
.earth-badges { position: absolute; bottom: 6px; left: 6px; right: 6px; z-index: 3; display: flex; flex-wrap: wrap; gap: 4px; pointer-events: none; }
.earth-badges > * { pointer-events: auto; }
.earth-note-pill { display: inline-flex; align-items: center; gap: 4px; padding: 1px 3px 1px 7px; border: 1px solid var(--line-strong); border-radius: 999px; background: var(--paper-2); font: 500 10.5px/1.2 var(--font-body); color: var(--ink-2); opacity: 0.96; }
.earth-card { position: absolute; left: 8px; right: 8px; bottom: 8px; z-index: 4; max-height: 64%; max-width: 620px; margin: 0 auto; overflow-y: auto; -webkit-overflow-scrolling: touch; background: var(--paper-2); border: 1px solid var(--line-strong); border-radius: var(--radius); box-shadow: 0 6px 22px rgba(0, 0, 0, 0.24); padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 8px; }
.earth-card[hidden] { display: none; }
.earth-card-head { display: flex; align-items: flex-start; gap: 8px; }
.earth-card-title { flex: 1 1 auto; margin: 0; font: 600 15px/1.25 var(--font-body); }
.earth-card-close { flex: none; width: 36px; height: 36px; margin: -6px -8px 0 0; border: 0; background: transparent; color: var(--ink-2); font-size: 22px; line-height: 1; }
.earth-card-when { margin: 0; font: 500 12px/1.35 var(--font-mono); color: var(--ink-2); }
.earth-card p { margin: 0; font-size: 13px; line-height: 1.45; }
.earth-card-status { align-self: flex-start; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--warn-edge); background: var(--warn-soft); color: var(--warn); font: 600 12px var(--font-body); }
.earth-nums { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.earth-num { display: flex; flex-direction: column; gap: 3px; padding-top: 8px; border-top: 1px solid var(--line); }
.earth-num-label { font-size: 12px; color: var(--ink-2); line-height: 1.3; }
.earth-num-val { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; font: 500 14px/1.3 var(--font-mono); }
.earth-num-unit { font: 400 12px var(--font-body); color: var(--ink-2); }
.earth-num-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.earth-tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.earth-tile { display: flex; flex-direction: column; gap: 3px; padding: 8px 10px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--paper-3); min-width: 0; }
.earth-tile-label { font-size: 11.5px; color: var(--ink-2); line-height: 1.25; }
.earth-tile-val { font: 600 17px/1.2 var(--font-mono); font-variant-numeric: tabular-nums; }
.earth-tile-val small { font: 500 11.5px var(--font-body); color: var(--ink-2); margin-left: 3px; }
.earth-tile-sub { font-size: 11.5px; color: var(--ink-2); line-height: 1.3; }
.earth-tile .earth-chip { align-self: flex-start; margin-top: 2px; }
.earth-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.earth-item { display: flex; align-items: center; gap: 8px; }
.earth-item-btn { flex: 1 1 auto; min-width: 0; min-height: 44px; display: flex; align-items: center; gap: 10px; padding: 6px 10px; text-align: left; border: 1px solid var(--line); border-radius: var(--radius); background: var(--paper-2); color: var(--ink); font-size: 13.5px; line-height: 1.3; }
.earth-item-btn:hover { border-color: var(--line-strong); }
.earth-item-btn[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); }
.earth-item-btn[data-future="true"] { color: var(--ink-2); }
.earth-item-year { font: 500 12px var(--font-mono); color: var(--ink-2); flex: none; min-width: 3.2em; }
.earth-item-sw { width: 10px; height: 10px; border-radius: 2px; flex: none; align-self: center; }
.earth-item-status { margin-left: auto; font: 600 11px var(--font-body); color: var(--warn); }
.earth-cause { display: flex; flex-direction: column; gap: 6px; padding: 8px 0; border-top: 1px solid var(--line); }
.earth-cause h4 { margin: 0; font: 600 13.5px var(--font-body); }
.earth-claim { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; font-size: 13px; line-height: 1.4; }
.earth-claim p { margin: 0; }
.earth-claims { display: flex; flex-direction: column; gap: 8px; }
.earth-small { font-size: 12px; line-height: 1.4; color: var(--ink-2); margin: 0; }
.earth-legend { display: flex; flex-direction: column; gap: 6px; }
.earth-legend-row { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; line-height: 1.35; }
.earth-legend-row .earth-chip { flex: none; }
.earth-now { margin: 0; font-size: 13px; line-height: 1.4; }
.earth-now b { font-weight: 600; }
.earth-play { min-width: 92px; }
.earth-ticks { display: flex; justify-content: space-between; font: 500 11px var(--font-mono); color: var(--ink-2); margin-top: -2px; }
.earth-ctl-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.earth-chart-wrap { display: flex; flex-direction: column; gap: 6px; }
.earth-unverified { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 3px; font-size: 12px; line-height: 1.35; color: var(--ink-2); }
details.earth-more > summary { cursor: pointer; min-height: 32px; display: flex; align-items: center; font-weight: 600; font-size: 13px; }
`;

const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
const fmt1 = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const minus = (s) => String(s).replace('-', '−');
const prefersReduced = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

function chipsFor(n) {
  const keys = [n.source, n.alsoSource].filter(Boolean);
  return srcChip({ trust: n.trust, source: keys, note: n.note });
}

function tile({ label, value, unit, sub, chip }) {
  const v = el('div', { class: 'earth-tile-val' }, el('span', { class: 'v' }), unit ? el('small', {}) : null);
  const subEl = el('div', { class: 'earth-tile-sub' });
  const root = el('div', { class: 'earth-tile' }, el('div', { class: 'earth-tile-label', text: label }), v, subEl);
  let chipEl = null;
  function update(p) {
    v.querySelector('.v').textContent = p.value;
    const sm = v.querySelector('small');
    if (sm) sm.textContent = p.unit || '';
    subEl.textContent = p.sub || '';
    subEl.hidden = !p.sub;
    if (chipEl) { chipEl.remove(); chipEl = null; }
    if (p.chip) { chipEl = p.chip; root.append(chipEl); }
  }
  update({ value, unit, sub, chip });
  return { el: root, update };
}

export default {
  id: 'coast',
  label: 'Louisiana Coast',
  panelTitles: { a: 'Time', b: 'Chart', c: 'Events and causes' },

  mount(ctx) {
    const { stageEl, panelA, panelB, panelC, summaryEl, stage, store } = ctx;
    this._cleanup = [];
    if (!document.getElementById(STYLE_ID)) {
      const st = document.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    const stageWrap = stageEl.parentElement;
    const state = () => store.get().coast;
    const patch = (p) => store.set({ coast: { ...state(), ...p } });
    const map = stage.supported ? createCoastMap(stage, { reduced: prefersReduced() }) : null;
    const thisYear = new Date().getFullYear();

    // ---------- stage overlays ----------
    const badges = el('div', { class: 'earth-badges' });
    const cardEl = el('div', { class: 'earth-card', hidden: true, role: 'region', 'aria-label': 'Details' });
    const cartSub = el('div', { class: 'atlas-cartouche-sub', text: 'The Mississippi River delta plain' });
    const cartNote = el('div', { class: 'atlas-cartouche-note' });
    const cartouche = el('div', { class: 'atlas-cartouche' }, el('div', { class: 'atlas-cartouche-title', text: 'The Louisiana Coast' }), cartSub, cartNote);
    const NS = 'http://www.w3.org/2000/svg';
    const north = el('div', { class: 'atlas-north', role: 'img', 'aria-label': 'North arrow' });
    north.innerHTML = `<svg viewBox="0 0 44 54" aria-hidden="true"><g class="rose"><path d="M22 4 L29 27 L22 22 L15 27 Z" fill="currentColor"/><path d="M22 50 L29 27 L22 32 L15 27 Z" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="22" cy="27" r="3" fill="none" stroke="currentColor" stroke-width="1.2"/></g><text x="22" y="3" text-anchor="middle" font-size="10" font-family="IM Fell English, Georgia, serif" fill="currentColor" class="nlabel">N</text></svg>`;
    const rose = north.querySelector('.rose');
    const scaleKm = el('div', { class: 'atlas-scale-bar' });
    const scaleKmRow = el('div', { class: 'atlas-scale-row' });
    const scaleMi = el('div', { class: 'atlas-scale-bar' });
    const scaleMiRow = el('div', { class: 'atlas-scale-row' });
    const vscale = el('div', { class: 'atlas-vscale', text: 'Height is exaggerated. Read the contour labels.' });
    const scaleBox = el('div', { class: 'atlas-scale', title: 'Scale at the center of the view. The map is a perspective view, so the scale changes with distance.' }, scaleKm, scaleKmRow, scaleMi, scaleMiRow, vscale);
    // swipe overlay
    const swLine = el('div', { class: 'atlas-swipe-line' });
    const swHandle = el('div', { class: 'atlas-swipe-handle', role: 'slider', tabindex: '0', 'aria-label': 'Before and after divider. Left side 1932, right side the present coast.', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '50', text: '\u2194' });
    const pastSrc = LOSS_PERIODS[0];
    const swPast = el('div', { class: 'atlas-swipe-label past' }, el('b', { text: `${Math.round(pastSrc.start)}` }), ' Loss areas drawn as land ', srcChip({ trust: LOSS_LAYER.trust, source: LOSS_LAYER.source, note: LOSS_LAYER.note }));
    const swNow = el('div', { class: 'atlas-swipe-label now' }, el('b', { text: 'Present coast' }), ' Natural Earth ', srcChip({ trust: 'reference', source: 'natural_earth', note: `${COAST_META.resolution}. It shows where the coast is now.` }));
    const swipeEl = el('div', { class: 'atlas-swipe', hidden: true }, swLine, swPast, swNow, swHandle);
    // story overlay
    const stTitle = el('h3', { class: 'atlas-story-title' });
    const stCount = el('span', { class: 'atlas-story-count' });
    const stBar = el('i', {});
    const stText = el('p', { class: 'atlas-story-text' });
    const stSrc = el('div', { class: 'atlas-story-src' });
    const stBack = button({ label: 'Back', kind: 'ghost', onClick: () => goStory(state().story - 1) });
    const stNext = button({ label: 'Next', onClick: () => (state().story >= STORY.length ? exitStory() : goStory(state().story + 1)) });
    const stExit = button({ label: 'Exit', kind: 'ghost', onClick: () => exitStory() });
    const storyEl = el('div', { class: 'atlas-story', hidden: true, role: 'region', 'aria-label': 'Story' },
      el('div', { class: 'atlas-story-head' }, stTitle, stCount),
      el('div', { class: 'atlas-story-progress', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(STORY.length) }, stBar),
      stText, stSrc,
      el('div', { class: 'atlas-story-nav' }, stBack, stNext, el('span', { class: 'spacer' }), stExit));
    stageWrap.append(cartouche, north, scaleBox, swipeEl, badges, cardEl, storyEl);
    this._cleanup.push(() => { for (const n of [cartouche, north, scaleBox, swipeEl, badges, cardEl, storyEl]) n.remove(); document.body.classList.remove('earth-story'); });

    function paintScale(v) {
      const maxPx = Math.min(130, Math.max(70, stageWrap.clientWidth * 0.22));
      const b = scaleBar(v.kmPerPx, maxPx);
      const row = (bar, rowEl, px, n, unit) => {
        bar.style.width = `${Math.round(px)}px`;
        rowEl.style.width = `${Math.round(px)}px`;
        rowEl.replaceChildren(el('span', { text: '0' }), el('span', {}, `${n}`, el('span', { class: 'atlas-scale-unit', text: unit })));
      };
      row(scaleKm, scaleKmRow, b.kmPx, b.km, 'km');
      row(scaleMi, scaleMiRow, b.miPx, b.mi, 'mi');
      rose.style.transform = `rotate(${(v.azimuth * 180 / Math.PI).toFixed(1)}deg)`;
    }
    const offView = map ? map.onView(paintScale) : null;
    this._cleanup.push(() => { if (offView) offView(); });

    function paintBadges() {
      badges.replaceChildren();
      const deep = state().scale === 'deep';
      const mk = (text, chip) => el('span', { class: 'earth-note-pill' }, text, chip);
      badges.append(mk('Coast', srcChip({ trust: 'reference', source: 'natural_earth', note: `${COAST_META.resolution}. It shows where the coast is now. It is not a land area measurement.` })));
      badges.append(mk('Relief', srcChip({ trust: RELIEF.trust, source: RELIEF.source, note: RELIEF.note })));
      if (deep) {
        badges.append(mk('Shapes', srcChip({ trust: 'schematic', source: 'placed_here', note: DEEP.note })));
        badges.append(mk('Sediment', srcChip({ trust: FLOW_PATHS.trust, source: FLOW_PATHS.source, note: FLOW_PATHS.note })));
        badges.append(mk('Ages', srcChip({ trust: 'reference', source: ['roberts_1997', 'hijma_2017'], note: 'Two published chronologies. Pick one with the switch.' })));
      } else {
        badges.append(mk('Land loss', srcChip({ trust: LOSS_LAYER.trust, source: LOSS_LAYER.source, note: LOSS_LAYER.note })));
        badges.append(mk('Fade', srcChip({ trust: LOSS_LAYER.fadeTrust, source: 'placed_here', note: LOSS_LAYER.fadeNote })));
        badges.append(mk('Places', srcChip({ trust: 'schematic', source: 'placed_here', note: 'Each marker sits in a general place. The event dates and numbers on the cards are cited.' })));
        badges.append(mk('Square', srcChip({ trust: 'reference', source: 'usgs_sim3381', label: 'Area Reference', note: 'The square has the same area as the land lost since 1932 in the USGS series, on the same scale as the map. Its shape and place mean nothing.' })));
      }
    }

    // ---------- time controls (panel A) ----------
    const scaleSeg = segmented({
      label: 'Time scale',
      options: [{ value: 'deep', label: 'Deep time' }, { value: 'recent', label: 'Recent' }],
      value: state().scale,
      onChange: (v) => { stopPlay(); patch({ scale: v, selected: null }); },
    });
    const deepSlider = slider({
      label: 'Time', min: 0, max: DEEP.oldest, step: 25, value: DEEP.oldest - state().yearsAgo,
      format: (v) => agoText(DEEP.oldest - v),
      onInput: (v) => patch({ yearsAgo: DEEP.oldest - v }),
    });
    const recentSlider = slider({
      label: 'Year', min: FIRST_YEAR, max: PROJECTION.endYear, step: 1, value: Math.round(state().year),
      format: (v) => String(Math.round(v)),
      onInput: (v) => patch({ year: v }),
    });
    const deepTicks = el('div', { class: 'earth-ticks' }, el('span', { text: '7,500 years ago' }), el('span', { text: 'Today' }));
    const recentTicks = el('div', { class: 'earth-ticks' }, el('span', { text: '1932' }), el('span', { text: `${thisYear}` }), el('span', { text: `${PROJECTION.endYear} (Year 50)` }));
    // Place the current-year tick at its true place on the 1932 to end-year track, not at the middle.
    { const mid = recentTicks.children[1]; const pct = (thisYear - 1932) / (PROJECTION.endYear - 1932) * 100;
      recentTicks.style.position = 'relative'; mid.style.position = 'absolute'; mid.style.left = pct.toFixed(1) + '%'; mid.style.transform = 'translateX(-50%)'; }
    const chronSeg = segmented({
      label: 'Lobe ages from',
      options: CHRONOLOGIES.map((c) => ({ value: c.id, label: c.label })),
      value: state().chron,
      onChange: (v) => patch({ chron: v }),
    });
    const playBtn = button({ label: 'Play', onClick: () => (playing ? stopPlay() : startPlay()) });
    playBtn.classList.add('earth-play');
    const resetBtn = button({ label: 'Reset view', kind: 'ghost', onClick: () => { if (map) map.frame(); } });
    const topBtn = button({ label: 'Top view', kind: 'ghost', onClick: () => { if (map) map.topDown(); } });
    const riverTg = toggle({ label: 'Present-day rivers', value: state().layers.river, onChange: (v) => patch({ layers: { ...state().layers, [state().scale === 'deep' ? 'riverDeep' : 'river']: v } }) });
    const labelTg = toggle({ label: 'Labels', value: state().layers.labels, onChange: (v) => patch({ layers: { ...state().layers, labels: v } }) });
    const layerTg = (key, label) => toggle({ label, value: state().layers[key], onChange: (v) => patch({ layers: { ...state().layers, [key]: v } }) });
    const contourTg = layerTg('contours', 'Contours');
    const gratTg = layerTg('graticule', 'Grid and degrees');
    const reliefTg = layerTg('relief', 'Relief height');
    const lossTg = layerTg('loss', 'Land loss');
    const swipeBtn = button({ label: 'Compare 1932 and now', kind: 'ghost', onClick: () => setSwipe(!state().swipe.on) });
    swipeBtn.setAttribute('aria-pressed', 'false');
    const storyBtn = button({ label: 'Start the story', onClick: () => goStory(1) });
    const noteBox = el('div', { class: 'earth-note-box' });
    const legend = el('div', { class: 'earth-legend' },
      ...['reference', 'approximate', 'schematic'].map((k) => el('div', { class: 'earth-legend-row' }, srcChip({ trust: k, source: k === 'schematic' ? 'placed_here' : k === 'approximate' ? 'asce_mbsd_2026' : 'usgs_sim3381', note: 'Example source for this label.' }), el('span', { text: TRUST[k].gloss }))));

    const keyRow = (label, chip, text) => el('div', { class: 'earth-legend-row' }, chip, el('span', {}, el('b', { text: `${label}. ` }), text));
    const layerKey = el('div', { class: 'earth-legend' },
      keyRow('Relief and sea floor', srcChip({ trust: RELIEF.trust, source: RELIEF.source, note: RELIEF.note }), `NOAA Coastal Relief Model, averaged to cells of ${RELIEF.cellText}. ${RELIEF.exaggerationNote}`),
      keyRow('Coast', srcChip({ trust: 'reference', source: 'natural_earth' }), 'Natural Earth 1:10m. It shows where the coast is now.'),
      keyRow('Rivers', srcChip({ trust: RIVER_META.trust, source: RIVER_META.source, note: RIVER_META.note }), RIVER_META.note),
      keyRow('Land loss', srcChip({ trust: LOSS_LAYER.trust, source: LOSS_LAYER.source, note: LOSS_LAYER.note }), `${LOSS_LAYER.note}`),
      keyRow('Fade between dates', srcChip({ trust: LOSS_LAYER.fadeTrust, source: 'placed_here', note: LOSS_LAYER.fadeNote }), LOSS_LAYER.fadeNote),
      keyRow('Names', srcChip({ trust: NAMES.trust, source: NAMES.source, note: NAMES.note }), NAMES.note),
      keyRow('Places', srcChip({ trust: 'reference', source: 'census_gazetteer', note: CITIES_NOTE }), CITIES_NOTE),
      keyRow('Delta lobes and sediment', srcChip({ trust: 'schematic', source: 'placed_here', note: FLOW_PATHS.note }), FLOW_PATHS.note),
    );

    panelA.append(
      scaleSeg.el,
      el('div', { class: 'section' }, deepSlider.el, deepTicks, recentSlider.el, recentTicks),
      el('div', { class: 'earth-ctl-row' }, storyBtn, swipeBtn),
      el('div', { class: 'earth-ctl-row' }, playBtn, resetBtn, topBtn),
      chronSeg.el,
      el('div', { class: 'earth-ctl-row' }, riverTg.el, labelTg.el, contourTg.el, gratTg.el, reliefTg.el, lossTg.el),
      noteBox,
      section('How much to trust it', legend),
      section('Map layers and sources', layerKey),
    );

    // ---------- play ----------
    let playing = false;
    let rafId = 0;
    let lastT = 0;
    function stopPlay() {
      playing = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      playBtn.textContent = 'Play';
    }
    function startPlay() {
      playing = true;
      playBtn.textContent = 'Pause';
      const s0 = state();
      if (s0.scale === 'deep' && s0.yearsAgo <= 0) patch({ yearsAgo: DEEP.oldest });
      if (s0.scale === 'recent' && s0.year >= PROJECTION.endYear) patch({ year: FIRST_YEAR });
      lastT = performance.now();
      const step = (now) => {
        if (!playing) return;
        const dt = Math.min(0.1, (now - lastT) / 1000);
        lastT = now;
        const s = state();
        if (s.scale === 'deep') {
          const ya = Math.max(0, s.yearsAgo - 420 * dt);
          patch({ yearsAgo: ya });
          if (ya <= 0) { stopPlay(); return; }
        } else {
          const y = Math.min(PROJECTION.endYear, s.year + 6 * dt);
          patch({ year: y });
          if (y >= PROJECTION.endYear) { stopPlay(); return; }
        }
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    }
    this._cleanup.push(stopPlay);

    // ---------- panel B (chart and numbers) ----------
    const chartHost = el('div', { class: 'earth-chart-wrap' });
    const statsHost = el('div', { class: 'earth-tiles' });
    const lobesNow = el('p', { class: 'earth-now' });
    const lc = landChart({ onScrub: (y) => { stopPlay(); patch({ year: y }); } });
    const lobeC = lobeChart({ onScrub: (ya) => { stopPlay(); patch({ yearsAgo: ya }); } });
    const tLoss = tile({ label: 'Land lost since 1932', value: '', unit: 'sq mi' });
    const tYear = tile({ label: 'Year', value: '', unit: '' });
    const tArea = tile({ label: 'Land area', value: '', unit: 'km²' });
    const tRate = tile({ label: 'Rate in this stretch', value: '', unit: 'km² per year' });
    const tPeriod = tile({ label: 'Land turning to water now', value: '', unit: '' });
    statsHost.append(tYear.el, tLoss.el, tArea.el, tRate.el, tPeriod.el);

    const headline = el('div', { class: 'section' },
      el('h3', { class: 'section-title', text: 'USGS 1932 to 2016' }),
      el('div', { class: 'earth-claims' }, ...LAND_FACTS.filter((f) => ['net_mi2', 'share', 'peak_rate', 'recent_rate'].includes(f.id)).map((f) => {
        const mi2 = f.unit === 'km2 per year' ? ` (${minus(fmt1(km2ToMi2(Math.abs(f.value))))} mi² per year, converted)` : '';
        const txt = f.id === 'net_mi2' ? `${f.label}: −${fmtInt(Math.abs(f.value))} ± ${f.plusMinus} square miles (about −${fmtInt(Math.abs(LAND_FACTS.find((x) => x.id === 'net_modeled').value))} km²). ${f.period}.`
          : f.id === 'share' ? `${f.label}: about 25 percent lost.`
            : `${f.label}: ${minus(f.value)} ± ${f.plusMinus} km² per year${mi2}. ${f.period}.`;
        return el('div', { class: 'earth-claim' }, el('p', { text: txt }), chipsFor(f));
      })));

    const hotspots = el('div', { class: 'section' },
      el('h3', { class: 'section-title', text: 'Where the land went' }),
      el('div', { class: 'earth-claims' },
        el('div', { class: 'earth-claim' }, el('p', { text: LOSS_LAYER.note }), srcChip({ trust: LOSS_LAYER.trust, source: LOSS_LAYER.source, note: `Raster of persistent change, 15 m cells, resampled here to cells of about 250 m. Loss in the map box: ${fmtInt(LOSS_LAYER.totalLossKm2)} km². Gain: ${fmtInt(LOSS_LAYER.totalGainKm2)} km².` })),
        el('div', { class: 'earth-claim' }, el('p', { text: LOSS_LAYER.fadeNote }), srcChip({ trust: LOSS_LAYER.fadeTrust, source: 'placed_here', label: 'Fade: Schematic', note: LOSS_LAYER.fadeNote })),
        el('div', { class: 'earth-claim' }, el('p', { text: LOSS_LAYER.lastPeriodNote }), srcChip({ trust: LOSS_LAYER.trust, source: LOSS_LAYER.source })),
        el('div', { class: 'atlas-ramp' }, el('div', { class: 'atlas-ramp-bar', role: 'img', 'aria-label': 'Color ramp from land standing to land lost' }), el('div', { class: 'atlas-ramp-row' }, el('span', { text: 'Land standing' }), el('span', { text: 'Turning to water now' }))),
        el('p', { class: 'earth-small', text: 'Areas past 2016 hold their last drawn state. The dashed line in the chart is the only projection.' }),
      ));

    const projBox = el('div', { class: 'section' },
      el('h3', { class: 'section-title', text: 'Projection' }),
      el('div', { class: 'earth-claims' },
        el('div', { class: 'earth-claim' }, el('p', { text: `${PROJECTION.plan}, ${PROJECTION.name.toLowerCase()}: up to another 3,000 square miles of land lost over the ${PROJECTION.horizonText}.` }), srcChip({ trust: PROJECTION.trust, source: PROJECTION.source })),
        el('div', { class: 'earth-claim' }, el('p', { text: `The dashed line ends at ${PROJECTION.endYear}. ${PROJECTION.endYearNote}` }), srcChip({ trust: PROJECTION.endYearTrust, source: PROJECTION.source, label: 'Approximate year' })),
        el('div', { class: 'earth-claim' }, el('p', { text: PROJECTION.pathNote }), srcChip({ trust: PROJECTION.pathTrust, source: 'placed_here', label: 'Schematic line' })),
        el('div', { class: 'earth-claim' }, el('p', { text: PROJECTION.withPlan.text }), srcChip({ trust: PROJECTION.withPlan.trust, source: PROJECTION.withPlan.source })),
      ));

    const chartSource = el('div', { class: 'earth-claims' });
    panelB.append(chartHost, statsHost, lobesNow, chartSource);
    const bExtra = el('div', { class: 'earth-b-extra', style: 'display:flex;flex-direction:column;gap:16px' });
    panelB.append(bExtra);

    function paintB() {
      const s = state();
      const deep = s.scale === 'deep';
      chartHost.replaceChildren(deep ? lobeC.el : lc.el);
      statsHost.hidden = deep;
      lobesNow.hidden = !deep;
      chartSource.replaceChildren();
      bExtra.replaceChildren();
      if (deep) {
        chartSource.append(
          el('p', { class: 'earth-small', text: 'Solid bar: Roberts 1997. Outlined bar: Hijma and others 2017, with the possible period in a lighter shade. Maringouin has no age in Hijma and others.' }),
          sourceLine(['roberts_1997', 'hijma_2017', 'tornqvist_1996']),
        );
        bExtra.append(el('div', { class: 'section' }, el('h3', { class: 'section-title', text: 'About the dates' }),
          el('div', { class: 'earth-claims' }, ...DEEP.facts.map((f) => el('div', { class: 'earth-claim' }, el('p', { text: `${f.label}: ${typeof f.value === 'number' ? fmtInt(f.value) : f.value} ${f.unit}. ${f.note || ''}` }), chipsFor(f))))));
      } else {
        chartSource.append(
          el('p', { class: 'earth-small', text: 'Line: USGS modeled land area, shown as land lost since 1932. Dots: observed values. Red-outlined dots are the 2005 and 2008 hurricane lows. Dashed: the CPRA projection, drawn as a straight line. Triangles mark the events.' }),
          sourceLine(['usgs_sim3381', 'usgs_news_2017', 'cpra_landscape']),
        );
        bExtra.append(hotspots, headline, projBox);
      }
    }

    function paintTime() {
      const s = state();
      const deep = s.scale === 'deep';
      deepSlider.el.hidden = !deep;
      deepTicks.hidden = !deep;
      chronSeg.el.hidden = !deep;
      recentSlider.el.hidden = deep;
      recentTicks.hidden = deep;
      if (deep) deepSlider.set(DEEP.oldest - s.yearsAgo); else recentSlider.set(Math.round(s.year));
      scaleSeg.set(s.scale);
      chronSeg.set(s.chron);
      riverTg.set(deep ? s.layers.riverDeep : s.layers.river);
      labelTg.set(s.layers.labels);
      contourTg.set(s.layers.contours); gratTg.set(s.layers.graticule); reliefTg.set(s.layers.relief); lossTg.set(s.layers.loss);
      noteBox.replaceChildren(deep
        ? banner({ kind: 'info', title: 'Deep time', text: 'Drag the map to turn it. The colored shapes are schematic. They show roughly where each lobe sits, not its true edge. Brown points are sediment, drawn for this app. They flow down the river to the lobe being built and settle there. Old lobes fade and sink.' })
        : banner({ kind: 'info', title: 'Recent', text: 'Drag the map to turn it. Tap a marker or a basin name. Areas of land fade to water as the slider moves. That layer shows persistent loss only, from a USGS raster, and the fade between image dates is drawn here (Schematic). The square beside the map has the same area as the land lost.' }));
      swipeBtn.hidden = deep;
      swipeBtn.textContent = s.swipe.on ? 'Stop comparing' : 'Compare 1932 and now';
      swipeBtn.setAttribute('aria-pressed', String(s.swipe.on));
      storyBtn.textContent = s.story ? 'Restart the story' : 'Start the story';
      lossTg.el.hidden = deep;
      riverTg.el.hidden = false;
    }

    function paintNumbers() {
      const s = state();
      if (s.scale === 'deep') {
        const act = []; const gone = [];
        for (const l of LOBES) {
          const st = lobeState(l, s.yearsAgo, s.chron);
          if (st.state === 'active') act.push(l.name + (st.possible ? ' (possible)' : ''));
          else if (st.state === 'abandoned') gone.push(l.name);
          else if (st.state === 'nodata' && s.yearsAgo < 8000) { /* no age in this chronology */ }
        }
        const chronName = CHRONOLOGIES.find((c) => c.id === s.chron).label;
        lobesNow.replaceChildren(
          el('b', { text: `${agoText(s.yearsAgo)} (${chronName}). ` }),
          act.length ? `Being built: ${act.join(', ')}. ` : 'No lobe is being built in this chronology at this time. ',
          gone.length ? `Left to sink: ${gone.join(', ')}.` : '',
          s.chron === 'hijma' ? ' Maringouin has no age in this source.' : '',
        );
        lobeC.setYearsAgo(s.yearsAgo);
        cartNote.textContent = agoText(s.yearsAgo);
        summaryEl.textContent = `${agoText(s.yearsAgo)} · ${act.length} lobe${act.length === 1 ? '' : 's'} being built · Ages: Reference · Shapes: Schematic`;
        return;
      }
      const y = s.year;
      const loss = lossAt(y);
      const measured = loss.kind === 'measured';
      const yr = Math.round(y);
      tYear.update({
        value: String(yr),
        unit: '',
        sub: measured ? 'Inside the USGS series (1932 to 2016).' : `${yr <= thisYear ? 'No USGS measurement after 2016.' : 'Future.'} Projection only.`,
        chip: measured ? srcChip({ trust: 'reference', source: 'usgs_sim3381' }) : srcChip({ trust: 'schematic', source: ['cpra_landscape', 'placed_here'], label: 'Projection', note: PROJECTION.pathNote }),
      });
      tLoss.update({
        value: `${measured ? '' : 'up to '}${fmtInt(loss.lossMi2)}`,
        unit: 'sq mi',
        sub: `${fmtInt(loss.lossKm2)} km², converted`,
        chip: measured ? srcChip({ trust: 'reference', source: 'usgs_sim3381', note: 'Modeled series, interpolated between USGS dates. Converted from km² with 1 mi² = 2.58999 km².' }) : srcChip({ trust: 'approximate', source: ['usgs_sim3381', 'cpra_landscape'], label: 'Approximate', note: 'The last USGS value plus a straight-line share of the CPRA figure. Not a CPRA path.' }),
      });
      const land = landAt(y);
      tArea.update(land == null
        ? { value: '—', unit: '', sub: 'No USGS area after 2016.', chip: null }
        : { value: fmtInt(land), unit: 'km²', sub: `${fmtInt(km2ToMi2(land))} mi², converted`, chip: srcChip({ trust: 'reference', source: 'usgs_sim3381' }) });
      const r = rateAt(y);
      tRate.update(r
        ? { value: minus(fmtInt(r.perYear)), unit: 'km² per year', sub: `Average, ${r.from.toFixed(1)} to ${r.to.toFixed(1)}. Calculated from the table.`, chip: srcChip({ trust: 'approximate', source: 'usgs_sim3381', label: 'Calculated', note: 'Calculated here from two USGS table values. USGS publishes its own smoothed rates (see the headline list).' }) }
        : { value: '—', unit: '', sub: 'No USGS rate after 2016.', chip: null });
      const per = lossPeriodAt(y);
      tPeriod.update(per
        ? { value: per.label, unit: '', sub: `${fmtInt(per.lossKm2)} km² of persistent loss in this period (map box).`, chip: srcChip({ trust: per.trust, source: per.source, note: LOSS_LAYER.note }) }
        : { value: '—', unit: '', sub: y < LOSS_PERIODS[0].start ? 'Before the first USGS image.' : `After ${Math.round(LOSS_LAYER_END)}: no image. The map holds its last state.`, chip: null });
      lc.setYear(y);
      cartNote.textContent = `${yr}`;
      summaryEl.textContent = measured
        ? `${yr} · ${fmtInt(loss.lossMi2)} sq mi lost since 1932 · USGS: Reference`
        : `${yr} · projection only · up to ${fmtInt(loss.lossMi2)} sq mi lost since 1932 · Approximate`;
    }

    // ---------- panel C (events or lobes, and causes) ----------
    const listHost = el('div', { class: 'section' });
    const whyHost = el('div', { class: 'section' });
    panelC.append(listHost, whyHost);

    const causeEls = [
      el('h3', { class: 'section-title', text: 'Why the land is lost' }),
      el('div', { class: 'earth-claim' }, el('p', { text: CAUSES_NOTE.text }), srcChip({ trust: CAUSES_NOTE.trust, source: CAUSES_NOTE.source })),
      ...CAUSES.map((c) => el('div', { class: 'earth-cause' }, el('h4', { text: c.title }),
        el('div', { class: 'earth-claims' }, ...c.claims.map((cl) => el('div', { class: 'earth-claim' }, el('p', { text: cl.text }), srcChip({ trust: cl.trust, source: cl.source })))))),
      el('details', { class: 'earth-more' }, el('summary', { text: 'What this module could not verify' }),
        el('ul', { class: 'earth-unverified' }, NOT_VERIFIED.map((t) => el('li', { text: t })))),
    ];
    whyHost.append(...causeEls);

    function paintList() {
      const s = state();
      listHost.replaceChildren();
      if (s.scale === 'deep') {
        listHost.append(el('h3', { class: 'section-title', text: 'Delta lobes, oldest first' }),
          el('ul', { class: 'earth-list' }, LOBES.map((l) => el('li', { class: 'earth-item' },
            el('button', {
              type: 'button', class: 'earth-item-btn', 'aria-pressed': String(!!(s.selected && s.selected.type === 'lobe' && s.selected.id === l.id)),
              on: { click: () => select({ type: 'lobe', id: l.id }) },
            }, el('span', { class: 'earth-item-sw', style: { background: l.color } }), el('span', { text: l.name }))))));
      } else {
        listHost.append(el('h3', { class: 'section-title', text: 'Basins (USGS)' }),
          el('p', { class: 'earth-small', text: BASIN_NOTE.text }),
          el('div', { class: 'atlas-basin-grid' }, BASINS.map((b) => el('button', {
            type: 'button', class: 'earth-basin-btn', 'data-id': b.id, 'aria-pressed': String(!!(s.selected && s.selected.type === 'basin' && s.selected.id === b.id)),
            on: { click: () => select({ type: 'basin', id: b.id }) },
          }, b.name, el('small', { text: `${b.net.modeledPct > 0 ? '+' : ''}${minus(b.net.modeledPct)} percent` })))),
          srcChip({ trust: BASIN_NOTE.trust, source: BASIN_NOTE.source, label: 'Percent: Reference', note: 'Net change of modeled land area, 1932 to 2016, as printed in the USGS report text.' }),
          el('h3', { class: 'section-title', text: 'Events' }),
          el('ul', { class: 'earth-list' }, EVENTS.map((e) => el('li', { class: 'earth-item' },
            el('button', {
              type: 'button', class: 'earth-item-btn', 'aria-pressed': String(!!(s.selected && s.selected.type === 'event' && s.selected.id === e.id)),
              'data-future': String(e.year > s.year), 'data-id': e.id,
              on: { click: () => select({ type: 'event', id: e.id }) },
            }, el('span', { class: 'earth-item-year', text: String(e.year) }), el('span', { text: e.title }), e.status ? el('span', { class: 'earth-item-status', text: e.status }) : null),
            srcChip({ trust: e.trust, source: e.sources })))));
      }
    }

    // ---------- the card ----------
    function numberRow(n) {
      return el('li', { class: 'earth-num' },
        el('div', { class: 'earth-num-label', text: n.label }),
        el('div', { class: 'earth-num-val' }, el('span', { text: typeof n.value === 'number' ? fmtInt(n.value) : String(n.value) }), n.unit ? el('span', { class: 'earth-num-unit', text: n.unit }) : null),
        el('div', { class: 'earth-num-chips' }, chipsFor(n)));
    }
    function paintCard() {
      const sel = state().selected;
      cardEl.replaceChildren();
      if (!sel) { cardEl.hidden = true; return; }
      const closeBtn = el('button', { type: 'button', class: 'earth-card-close', 'aria-label': 'Close details', text: '×', on: { click: () => patch({ selected: null }) } });
      if (sel.type === 'event') {
        const e = EVENTS.find((x) => x.id === sel.id);
        cardEl.append(
          el('div', { class: 'earth-card-head' }, el('h3', { class: 'earth-card-title', text: e.title }), closeBtn),
          el('p', { class: 'earth-card-when', text: e.when }),
          e.status ? el('span', { class: 'earth-card-status', text: `Status: ${e.status}` }) : null,
          el('p', { text: e.what }),
          el('ul', { class: 'earth-nums' }, e.numbers.map(numberRow)),
          e.effect ? el('div', { class: 'earth-claim' }, el('p', { text: e.effect }), srcChip({ trust: 'reference', source: e.effectSource })) : null,
          el('div', { class: 'earth-num-chips' }, srcChip({ trust: 'schematic', source: 'placed_here', label: 'Marker place: Schematic', note: e.posNote || 'The marker sits in the general area. The date and the numbers above are cited.' })),
          sourceLine(e.sources),
        );
      } else if (sel.type === 'basin') {
        const b = BASINS.find((x) => x.id === sel.id);
        const y = state().year;
        const now = basinLandAt(b, y);
        const rows = [
          numberRow({ label: 'Net change, modeled, 1932 to 2016', value: minus(fmtInt(b.net.modeledKm2)), unit: `km², plus or minus ${fmtInt(b.net.plusMinusKm2)}`, source: b.source, trust: b.trust }),
          numberRow({ label: 'Net change, observed, 1932 to 2016', value: minus(fmtInt(b.net.observedKm2)), unit: 'km²', source: b.source, trust: b.trust }),
          numberRow({ label: 'Share of 1932 land, modeled', value: minus(fmtInt(b.net.modeledPct)), unit: 'percent', source: b.source, trust: b.trust }),
          numberRow({ label: 'Share of 1932 land, observed', value: minus(fmtInt(b.net.observedPct)), unit: 'percent', source: b.source, trust: b.trust }),
        ];
        if (now != null) rows.push(numberRow({ label: `Modeled land area in ${Math.round(Math.min(y, 2016))}, between USGS dates`, value: fmtInt(now), unit: 'km²', source: b.source, trust: 'approximate', note: 'A straight line between two USGS table values. USGS gives values only on its image dates.' }));
        cardEl.append(
          el('div', { class: 'earth-card-head' }, el('h3', { class: 'earth-card-title', text: `${b.name} Basin` }), closeBtn),
          el('p', { class: 'earth-card-when', text: 'USGS hydrologic basin, Scientific Investigations Map 3381' }),
          el('p', { text: BASIN_NOTE.text }),
          el('ul', { class: 'earth-nums' }, rows),
          y > 2016 ? el('p', { class: 'earth-small', text: 'After 2016 the basin numbers hold their 2016 values. There is no basin projection.' }) : null,
          el('div', { class: 'earth-num-chips' }, srcChip({ trust: BASIN_NOTE.labelTrust, source: 'placed_here', label: 'Name place: Schematic', note: BASIN_NOTE.labelNote })),
          sourceLine([b.source]),
        );
      } else {
        const l = LOBES.find((x) => x.id === sel.id);
        const rows = [];
        rows.push(numberRow({ label: 'Roberts 1997 (Figure 1)', value: rangeText(l.roberts), unit: '', source: 'roberts_1997', trust: 'reference' }));
        if (l.hijma) {
          rows.push(numberRow({ label: 'Hijma and others 2017 (Figure 1)', value: rangeText(l.hijma), unit: `possible: ${fmtInt(l.hijma.possStart)} to ${fmtInt(l.hijma.possEnd)} years ago`, source: 'hijma_2017', trust: 'approximate', note: 'The first pair is read as the stated period of activity. The pair in parentheses is read as the possible period.' }));
        } else {
          rows.push(el('li', { class: 'earth-num' }, el('div', { class: 'earth-num-label', text: 'Hijma and others 2017' }), el('div', { class: 'earth-small', text: 'No age for this lobe in this source.' })));
        }
        cardEl.append(
          el('div', { class: 'earth-card-head' }, el('h3', { class: 'earth-card-title', text: `${l.name} lobe` }), closeBtn),
          el('p', { class: 'earth-card-when', text: l.alsoCalled ? `Also: ${l.alsoCalled}` : 'Mississippi River delta lobe' }),
          el('p', { text: 'Where two sources disagree, both ranges are shown. They differ because the old dates came from early radiocarbon work that later studies revised.' }),
          el('ul', { class: 'earth-nums' }, rows),
          el('div', { class: 'earth-num-chips' }, srcChip({ trust: 'schematic', source: 'placed_here', label: 'Shape: Schematic', note: DEEP.note })),
          sourceLine(['roberts_1997', 'hijma_2017', 'tornqvist_1996']),
        );
      }
      cardEl.hidden = false;
      cardEl.scrollTop = 0;
    }

    function select(sel) {
      stopPlay();
      const s = state();
      const p = { selected: sel };
      if (sel && sel.type === 'event') {
        const e = EVENTS.find((x) => x.id === sel.id);
        if (e.year > s.year) p.year = e.year;
      }
      patch(p);
    }

    // ---------- tap on the 3D view ----------
    const offTap = stage.supported ? stage.onTap(({ clientX, clientY }) => {
      if (!map) return;
      const hit = map.pickAt(clientX, clientY);
      if (hit) select(hit);
    }) : null;
    this._cleanup.push(() => { if (offTap) offTap(); });

    // ---------- swipe (1932 on the left, the present coast on the right) ----------
    function setSwipe(on) {
      stopPlay();
      const s0 = state();
      patch({ swipe: { ...s0.swipe, on }, scale: on ? 'recent' : s0.scale, selected: null, story: on ? 0 : s0.story });
    }
    function setFrac(f) { patch({ swipe: { ...state().swipe, frac: clampFrac(f) } }); }
    swHandle.addEventListener('pointerdown', (e) => {
      swHandle.setPointerCapture(e.pointerId);
      const move = (ev) => { const r = stageWrap.getBoundingClientRect(); setFrac(pxToFrac(ev.clientX, r.left, r.width)); };
      const up = () => { swHandle.removeEventListener('pointermove', move); swHandle.removeEventListener('pointerup', up); swHandle.removeEventListener('pointercancel', up); };
      swHandle.addEventListener('pointermove', move); swHandle.addEventListener('pointerup', up); swHandle.addEventListener('pointercancel', up);
      e.preventDefault();
    });
    swHandle.addEventListener('keydown', (e) => {
      const f = keyStep(state().swipe.frac, e.key, e.shiftKey);
      if (f !== state().swipe.frac) { e.preventDefault(); setFrac(f); }
    });
    function paintSwipe() {
      const s = state();
      const on = s.swipe.on && s.scale === 'recent';
      swipeEl.hidden = !on;
      if (!on) return;
      const w = stageWrap.clientWidth || 1;
      const x = Math.round(s.swipe.frac * w);
      swLine.style.left = `${x}px`;
      swHandle.style.left = `${x}px`;
      swHandle.setAttribute('aria-valuenow', String(Math.round(s.swipe.frac * 100)));
      swHandle.setAttribute('aria-valuetext', 'Divider position');
      swPast.hidden = x < 150; swNow.hidden = w - x < 150;
    }
    const roSwipe = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => paintSwipe()) : null;
    if (roSwipe) roSwipe.observe(stageWrap);
    this._cleanup.push(() => { if (roSwipe) roSwipe.disconnect(); });

    // ---------- story ----------
    // The story is the one place where the camera moves on its own. Selecting a marker or a lobe never moves it.
    function goStory(n) {
      stopPlay();
      if (n < 1) n = 1;
      if (n > STORY.length) n = STORY.length;
      const step = STORY[n - 1];
      const p = { story: n, selected: null, scale: step.scale, swipe: { ...state().swipe, on: false } };
      if (step.scale === 'deep') { p.yearsAgo = step.yearsAgo; p.chron = step.chron; } else p.year = step.year;
      patch(p);
      if (map) map.flyTo(step.cam, 1100);
    }
    function exitStory() {
      patch({ story: 0 });
      if (map) map.frame();
    }
    function paintStory() {
      const n = state().story;
      storyEl.hidden = !n;
      document.body.classList.toggle('earth-story', !!n);
      if (!n) return;
      const step = STORY[n - 1];
      const cap = renderCaption(step);
      stTitle.textContent = step.title;
      stCount.textContent = `${n} of ${STORY.length}`;
      stBar.style.width = `${(n / STORY.length) * 100}%`;
      storyEl.querySelector('.atlas-story-progress').setAttribute('aria-valuenow', String(n));
      stText.replaceChildren(...cap.parts.map((x) => (x.token ? el('span', { class: 'n', text: x.text }) : document.createTextNode(x.text))));
      stSrc.replaceChildren(...cap.sources.map((x) => srcChip({ trust: x.trust, source: x.source })));
      stBack.disabled = n <= 1;
      stNext.textContent = n >= STORY.length ? 'Finish' : 'Next';
    }
    const onKey = (e) => {
      if (!state().story) return;
      if (e.key === 'Escape') { e.preventDefault(); exitStory(); }
      else if (e.key === 'ArrowRight' && document.activeElement && document.activeElement.closest && !document.activeElement.closest('[role="slider"], input')) goStory(state().story + 1);
      else if (e.key === 'ArrowLeft' && document.activeElement && document.activeElement.closest && !document.activeElement.closest('[role="slider"], input')) goStory(state().story - 1);
    };
    document.addEventListener('keydown', onKey);
    this._cleanup.push(() => document.removeEventListener('keydown', onKey));

    // ---------- hash: #coast, #coast/swipe, #coast/story/3 ----------
    function applyHash() {
      const h = parseHash(location.hash);
      if (h.mode !== 'coast') return;
      const s0 = state();
      if (h.story && h.story !== s0.story) { if (map) goStory(h.story); else patch({ story: h.story }); }
      else if (!h.story && s0.story) { patch({ story: 0 }); }
      if (h.swipe && !s0.swipe.on && !h.story) setSwipe(true);
      else if (!h.swipe && !h.story && s0.swipe.on && !s0.story) patch({ swipe: { ...s0.swipe, on: false } });
    }
    let hashReady = false;
    function writeHash() {
      if (!hashReady) return;
      const s = state();
      const want = buildHash({ mode: 'coast', story: s.story, swipe: s.swipe.on && s.scale === 'recent' });
      if (location.hash !== want) { try { history.replaceState(null, '', want); } catch (e) { /* ignore */ } }
    }
    window.addEventListener('hashchange', applyHash);
    this._cleanup.push(() => window.removeEventListener('hashchange', applyHash));

    // ---------- sync ----------
    let last = null;
    const sync = () => {
      const s = state();
      const scaleChanged = !last || last.scale !== s.scale;
      if (scaleChanged) { paintTime(); paintBadges(); paintB(); paintList(); playBtn.textContent = playing ? 'Pause' : 'Play'; }
      if (!last || last.chron !== s.chron || scaleChanged) { /* panel B text refreshes in paintNumbers */ }
      if (!last || last.selected !== s.selected) { paintCard(); paintList(); }
      else if (s.selected && s.selected.type === 'basin' && last.year !== s.year) paintCard();
      if (!last || last.swipe !== s.swipe || scaleChanged) paintSwipe();
      if (!last || last.story !== s.story || scaleChanged) { paintStory(); if (!scaleChanged) paintTime(); }
      if (!last || last.swipe.on !== s.swipe.on) paintTime();
      if (!last || last.layers !== s.layers) { riverTg.set(s.scale === 'deep' ? s.layers.riverDeep : s.layers.river); labelTg.set(s.layers.labels); contourTg.set(s.layers.contours); gratTg.set(s.layers.graticule); reliefTg.set(s.layers.relief); lossTg.set(s.layers.loss); }
      if (!scaleChanged) {
        if (s.scale === 'deep' && last.yearsAgo !== s.yearsAgo) deepSlider.set(DEEP.oldest - s.yearsAgo);
        if (s.scale === 'recent' && last.year !== s.year) { recentSlider.set(Math.round(s.year)); paintList(); }
        if (s.chron !== last.chron) chronSeg.set(s.chron);
      }
      paintNumbers();
      if (map) {
        map.setMode(s.scale);
        map.setLayers(s.layers);
        if (s.scale === 'deep') map.setDeep({ yearsAgo: s.yearsAgo, chron: s.chron });
        else map.setRecent({ year: s.year, loss: lossAt(s.year), lastLossKm2: LOSS_AT_LAST });
        map.setSelected(s.selected);
        map.setSwipe({ on: s.swipe.on, frac: s.swipe.frac });
        map.setHighlight(s.story ? STORY[s.story - 1].highlight : {});
      }
      writeHash();
      last = s;
    };
    const unsub = store.subscribe(sync);
    this._cleanup.push(unsub);
    if (map) map.frame();
    sync();
    applyHash();
    hashReady = true;
    writeHash();
    this._map = map;
    window.__earth = { ...(window.__earth || {}), markerXY: (id) => (map ? map.screenOf(id) : null), coastMap: map };
    this._reduced = prefersReduced();
  },

  unmount() {
    for (const fn of this._cleanup || []) { try { fn(); } catch (e) { console.error(e); } }
    this._cleanup = [];
    if (this._map) { this._map.dispose(); this._map = null; }
  },
};
