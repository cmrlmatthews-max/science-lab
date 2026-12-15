// earth/mode-coast.js  Earth Systems, mode "Louisiana Coast".
// Default export: { id, label, panelTitles, mount(ctx), unmount() } (same shape as the other modules).
// ctx = { stageEl, panelA, panelB, panelC, summaryEl, store, stage, isNarrow() }

import { el, slider, segmented, toggle, button, banner, section } from '../shared/ui.js';
import { createCoastMap } from './map3d.js';
import { landChart, lobeChart, CHART_CSS } from './chart.js';
import { srcChip, sourceLine, CHIP_CSS } from './src-chip.js';
import {
  EVENTS, LOBES, CAUSES, CAUSES_NOTE, DEEP, CHRONOLOGIES, LAND_FACTS, PROJECTION, TRUST, NOT_VERIFIED,
} from './coast-data.js';
import { COAST_META } from './coast-geo.js';
import {
  lossAt, LOSS_AT_LAST, landAt, rateAt, km2ToMi2, lobeState, rangeText, agoText, FIRST_YEAR,
} from './time.js';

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
    const map = stage.supported ? createCoastMap(stage) : null;
    const thisYear = new Date().getFullYear();

    // ---------- stage overlays ----------
    const badges = el('div', { class: 'earth-badges' });
    const cardEl = el('div', { class: 'earth-card', hidden: true, role: 'region', 'aria-label': 'Details' });
    stageWrap.append(badges, cardEl);
    this._cleanup.push(() => { badges.remove(); cardEl.remove(); });

    function paintBadges() {
      badges.replaceChildren();
      const deep = state().scale === 'deep';
      const mk = (text, chip) => el('span', { class: 'earth-note-pill' }, text, chip);
      badges.append(mk('Coast', srcChip({ trust: 'reference', source: 'natural_earth', note: `${COAST_META.resolution}. It shows where the coast is now. It is not a land area measurement.` })));
      if (deep) {
        badges.append(mk('Shapes', srcChip({ trust: 'schematic', source: 'placed_here', note: DEEP.note })));
        badges.append(mk('Ages', srcChip({ trust: 'reference', source: ['roberts_1997', 'hijma_2017'], note: 'Two published chronologies. Pick one with the switch.' })));
      } else {
        badges.append(mk('Places', srcChip({ trust: 'schematic', source: 'placed_here', note: 'Each marker sits in a general place. The event dates and numbers on the cards are cited.' })));
        badges.append(mk('Square', srcChip({ trust: 'reference', source: 'usgs_sim3381', label: 'Area Reference', note: 'The square has the same area as the land lost, on the same scale as the map. Its shape and place mean nothing. USGS does not give a map of loss in the pages read for this module.' })));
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
    const noteBox = el('div', { class: 'earth-note-box' });
    const legend = el('div', { class: 'earth-legend' },
      ...['reference', 'approximate', 'schematic'].map((k) => el('div', { class: 'earth-legend-row' }, srcChip({ trust: k, source: k === 'schematic' ? 'placed_here' : k === 'approximate' ? 'asce_mbsd_2026' : 'usgs_sim3381', note: 'Example source for this label.' }), el('span', { text: TRUST[k].gloss }))));

    panelA.append(
      scaleSeg.el,
      el('div', { class: 'section' }, deepSlider.el, deepTicks, recentSlider.el, recentTicks),
      el('div', { class: 'earth-ctl-row' }, playBtn, resetBtn, topBtn),
      chronSeg.el,
      el('div', { class: 'earth-ctl-row' }, riverTg.el, labelTg.el),
      noteBox,
      section('How much to trust it', legend),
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
    statsHost.append(tYear.el, tLoss.el, tArea.el, tRate.el);

    const headline = el('div', { class: 'section' },
      el('h3', { class: 'section-title', text: 'USGS 1932 to 2016' }),
      el('div', { class: 'earth-claims' }, ...LAND_FACTS.filter((f) => ['net_mi2', 'share', 'peak_rate', 'recent_rate'].includes(f.id)).map((f) => {
        const mi2 = f.unit === 'km2 per year' ? ` (${minus(fmt1(km2ToMi2(Math.abs(f.value))))} mi² per year, converted)` : '';
        const txt = f.id === 'net_mi2' ? `${f.label}: −${fmtInt(Math.abs(f.value))} ± ${f.plusMinus} square miles (about −${fmtInt(Math.abs(LAND_FACTS.find((x) => x.id === 'net_modeled').value))} km²). ${f.period}.`
          : f.id === 'share' ? `${f.label}: about 25 percent lost.`
            : `${f.label}: ${minus(f.value)} ± ${f.plusMinus} km² per year${mi2}. ${f.period}.`;
        return el('div', { class: 'earth-claim' }, el('p', { text: txt }), chipsFor(f));
      })));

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
        bExtra.append(headline, projBox);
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
      noteBox.replaceChildren(deep
        ? banner({ kind: 'info', title: 'Deep time', text: 'Drag the map to turn it. The pale outline is today\'s coast. The colored shapes are schematic. They show roughly where each lobe sits, not its true edge. Each lobe grows, then is left to sink.' })
        : banner({ kind: 'info', title: 'Recent', text: 'Drag the map to turn it. Tap a marker. USGS land maps were not reachable here, so loss is drawn as a square with the same area as the land lost, on the map scale. The square\'s place and shape mean nothing.' }));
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
      lc.setYear(y);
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
        listHost.append(el('h3', { class: 'section-title', text: 'Events' }),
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

    // ---------- sync ----------
    let last = null;
    const sync = () => {
      const s = state();
      const scaleChanged = !last || last.scale !== s.scale;
      if (scaleChanged) { paintTime(); paintBadges(); paintB(); paintList(); playBtn.textContent = playing ? 'Pause' : 'Play'; }
      if (!last || last.chron !== s.chron || scaleChanged) { /* panel B text refreshes in paintNumbers */ }
      if (!last || last.selected !== s.selected) { paintCard(); paintList(); }
      if (!last || last.layers !== s.layers) { riverTg.set(s.scale === 'deep' ? s.layers.riverDeep : s.layers.river); labelTg.set(s.layers.labels); }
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
      }
      last = s;
    };
    const unsub = store.subscribe(sync);
    this._cleanup.push(unsub);
    if (map) map.frame();
    sync();
    this._map = map;
    window.__earth = { ...(window.__earth || {}), markerXY: (id) => (map ? map.screenOf(id) : null) };
    this._reduced = prefersReduced();
  },

  unmount() {
    for (const fn of this._cleanup || []) { try { fn(); } catch (e) { console.error(e); } }
    this._cleanup = [];
    if (this._map) { this._map.dispose(); this._map = null; }
  },
};
