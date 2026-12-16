// earth/main.js  store, mode switching, and panel tabs for Earth Systems.
// Each mode default-exports { id, label, panelTitles, mount(ctx), unmount() }.
// ctx = { stageEl, panelA, panelB, panelC, summaryEl, store, stage, isNarrow() }
// Only one mode exists now ("Louisiana Coast"). To add a mode, import it and add it to MODES.

import { createStage } from '../shared/scene.js';
import { tabs } from '../shared/ui.js';
import { createStore } from './store.js';
import coast from './mode-coast.js';

export const store = createStore({
  mode: 'coast',
  coast: {
    scale: 'recent',          // 'recent' | 'deep'
    year: 2016,               // Recent slider
    yearsAgo: 7500,           // Deep time slider
    chron: 'roberts',         // 'roberts' | 'hijma'
    selected: null,           // { type: 'event' | 'lobe', id }
    layers: { river: true, riverDeep: false, labels: true, contours: true, graticule: !(typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches), relief: true, loss: true } /* grid off by default on phones: its degree labels crowd the small map */,
    swipe: { on: false, frac: 0.5 },  // before and after: 1932 on the left, the present coast on the right
    story: 0,                         // 0 is off, 1 to 8 is a story step
  },
});

const MODES = [coast];
const byId = Object.fromEntries(MODES.map((m) => [m.id, m]));
const narrowMq = window.matchMedia('(max-width: 899px)');

const stageEl = document.getElementById('stage');
const panelA = document.getElementById('panel-a');
const panelB = document.getElementById('panel-b');
const panelC = document.getElementById('panel-c');
const summaryEl = document.getElementById('summary');
const titleEls = { a: document.getElementById('title-a'), b: document.getElementById('title-b'), c: document.getElementById('title-c') };
const wraps = Array.from(document.querySelectorAll('.panel-wrap'));
document.body.classList.add('sl-layers'); // makes the [hidden] attribute always win over author display rules

let current = null;
let stage = null;

// ----- mode tabs (header) -----
const modeTabs = tabs({
  items: MODES.map((m) => ({ value: m.id, label: m.label })),
  value: store.get().mode,
  className: 'tabs-modes',
  label: 'Mode',
  onChange: (id) => { if (location.hash.split('/')[0] !== `#${id}`) location.hash = id; else switchMode(id); },
});
document.querySelector('.app-header').appendChild(modeTabs.el);

// ----- panel tabs (narrow bottom sheet) -----
const panelTabs = tabs({
  items: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }],
  value: 'a',
  className: 'tabs-sheet',
  label: 'Panels',
  onChange: showPanel,
});
document.getElementById('sheet').prepend(panelTabs.el);
panelTabs.el.classList.add('sheet-tabs');

function showPanel(which) {
  wraps.forEach((w) => w.classList.toggle('is-active', w.dataset.panel === which));
  panelTabs.set(which);
}

function showError(err) {
  console.error(err);
  const box = document.createElement('div');
  box.className = 'banner banner-warn';
  box.setAttribute('role', 'alert');
  box.innerHTML = '<span class="banner-icon" aria-hidden="true">!</span><div><div class="banner-title">This mode could not start</div><div class="banner-text"></div></div>';
  box.querySelector('.banner-text').textContent = String(err && err.message ? err.message : err);
  panelA.replaceChildren(box);
}

function switchMode(id) {
  const mode = byId[id] || MODES[0];
  if (current === mode && stage) return;
  if (current) {
    try { current.unmount(); } catch (e) { console.error(e); }
  }
  if (stage) { stage.dispose(); stage = null; }
  for (const p of [panelA, panelB, panelC]) { p.replaceChildren(); p.scrollTop = 0; }
  summaryEl.replaceChildren();
  stageEl.replaceChildren();
  current = mode;
  store.set({ mode: mode.id });
  modeTabs.set(mode.id);
  const t = mode.panelTitles;
  titleEls.a.textContent = t.a;
  titleEls.b.textContent = t.b;
  titleEls.c.textContent = t.c;
  panelTabs.setLabels([{ value: 'a', label: t.a }, { value: 'b', label: t.b }, { value: 'c', label: t.c }]);
  document.title = `${mode.label} · Earth Systems`;
  showPanel('a');
  const phone = Math.min(window.innerWidth, window.innerHeight) < 700;
  document.body.classList.toggle('earth-atlas', mode.id === 'coast');
  stage = createStage(stageEl, { fov: 30, maxPixelRatio: phone ? 1.5 : 2 });
  try {
    mode.mount({ stageEl, panelA, panelB, panelC, summaryEl, store, stage, isNarrow: () => narrowMq.matches });
  } catch (e) {
    showError(e);
  }
  stage.requestRender();
}

// Handles for tests (read only). Set before the first mode mounts.
window.__earth = { store };

function modeFromHash() {
  const id = location.hash.replace('#', '').split('/')[0];
  return byId[id] ? id : MODES[0].id;
}
window.addEventListener('hashchange', () => switchMode(modeFromHash()));
if (!byId[location.hash.replace('#', '').split('/')[0]]) history.replaceState(null, '', `#${modeFromHash()}`);
switchMode(modeFromHash());

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('../sw.js').catch((e) => console.warn('Service worker not registered', e));
  });
}
