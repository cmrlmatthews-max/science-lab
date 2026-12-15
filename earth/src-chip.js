// earth/src-chip.js  trust label chips with a source popover (citations and links).
// A chip shows the trust label (Reference, Approximate, Schematic). Tap it to read the full citation and open the link.

import { el } from '../shared/ui.js';
import { SOURCES, TRUST, READ_DATE } from './coast-data.js';

let pop = null;
let owner = null;
let bound = false;

function closePop() {
  if (pop) { pop.remove(); pop = null; }
  if (owner) { owner.setAttribute('aria-expanded', 'false'); owner = null; }
}

function citation(key) {
  const s = SOURCES[key];
  if (!s) return el('p', { class: 'earth-cite', text: String(key) });
  const head = el('div', { class: 'earth-cite-title' }, s.url
    ? el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.title })
    : s.title);
  const meta = [s.by, s.year, s.kind].filter(Boolean).join('. ');
  return el('div', { class: 'earth-cite' }, head, el('div', { class: 'earth-cite-meta', text: meta }));
}

function openPop(anchor, trust, keys, note) {
  if (owner === anchor) { closePop(); return; }
  closePop();
  const t = TRUST[trust];
  pop = el('div', { class: 'popover earth-pop', role: 'dialog', 'aria-label': 'Source and trust label' },
    el('span', { class: 'popover-cap', text: t ? t.label : 'Source' }),
    t ? el('p', { class: 'earth-pop-gloss', text: t.gloss }) : null,
    note ? el('p', { class: 'earth-pop-note', text: note }) : null,
    keys.map(citation),
    el('p', { class: 'earth-pop-read', text: `Read ${READ_DATE}.` }));
  document.body.appendChild(pop);
  owner = anchor;
  anchor.setAttribute('aria-expanded', 'true');
  const a = anchor.getBoundingClientRect();
  const p = pop.getBoundingClientRect();
  let left = a.left + a.width / 2 - p.width / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - p.width - 8));
  let top = a.bottom + 8;
  if (top + p.height > window.innerHeight - 8) top = Math.max(8, a.top - p.height - 8);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
  if (!bound) {
    bound = true;
    document.addEventListener('pointerdown', (e) => {
      if (pop && !pop.contains(e.target) && !(owner && owner.contains(e.target))) closePop();
    }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
    window.addEventListener('resize', closePop);
  }
}

/**
 * Trust chip with source popover.
 * @param {object} p
 * @param {'reference'|'approximate'|'schematic'} p.trust
 * @param {string|string[]} p.source one or more keys of SOURCES
 * @param {string} [p.label] text on the chip (default: the trust label)
 * @param {string} [p.note] extra line in the popover
 * @returns {HTMLElement}
 */
export function srcChip({ trust, source, label, note }) {
  const keys = (Array.isArray(source) ? source : [source]).filter(Boolean);
  const names = keys.map((k) => (SOURCES[k] ? SOURCES[k].short : k)).join(', ');
  const t = TRUST[trust] || TRUST.approximate;
  const b = el('button', {
    type: 'button',
    class: 'earth-chip',
    'data-trust': trust,
    'aria-expanded': 'false',
    'aria-label': `${label || t.label}. Source: ${names}. Tap for the citation.`,
  }, el('span', { class: 'earth-chip-dot', 'aria-hidden': 'true' }), el('span', { class: 'earth-chip-text', text: label || t.label }));
  b.addEventListener('click', (e) => { e.stopPropagation(); openPop(b, trust, keys, note); });
  return b;
}

/** A line of small print: "Source: Name, Name" with each name as a link. */
export function sourceLine(keys, prefix = 'Source: ') {
  const wrap = el('p', { class: 'earth-sourceline' }, prefix);
  keys.forEach((k, i) => {
    const s = SOURCES[k];
    if (!s) return;
    if (i) wrap.append('; ');
    wrap.append(s.url ? el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.short }) : s.short);
  });
  return wrap;
}

export const CHIP_CSS = `
.earth-chip { display: inline-flex; align-items: center; gap: 5px; min-height: 22px; padding: 1px 8px 1px 6px; border: 1px solid var(--line-strong); border-radius: 999px; background: var(--paper-2); color: var(--ink-2); font: 500 11px/1.2 var(--font-body); white-space: nowrap; position: relative; cursor: pointer; }
.earth-chip::after { content: ""; position: absolute; inset: -11px -4px; }
.earth-chip:hover { color: var(--ink); }
.earth-chip[aria-expanded="true"] { background: var(--accent-soft); border-color: var(--accent-edge); color: var(--accent); }
.earth-chip-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--ok); }
.earth-chip[data-trust="approximate"] .earth-chip-dot { background: var(--hot); }
.earth-chip[data-trust="schematic"] { border-style: dashed; }
.earth-chip[data-trust="schematic"] .earth-chip-dot { background: transparent; border: 1.5px dashed var(--ink-2); }
.earth-pop { max-width: min(320px, calc(100vw - 16px)); display: flex; flex-direction: column; gap: 6px; }
.earth-pop p { margin: 0; }
.earth-pop-gloss { color: var(--ink-2); font-size: 12px; }
.earth-pop-note { font-size: 12px; }
.earth-pop-read { color: var(--ink-2); font-size: 11px; }
.earth-cite-title { font-weight: 600; font-size: 12.5px; line-height: 1.3; }
.earth-cite-title a { color: var(--accent); overflow-wrap: anywhere; }
.earth-cite-meta { color: var(--ink-2); font-size: 11.5px; line-height: 1.3; margin-top: 1px; }
.earth-sourceline { margin: 0; font-size: 11.5px; line-height: 1.4; color: var(--ink-2); }
.earth-sourceline a { color: var(--accent); }
`;
