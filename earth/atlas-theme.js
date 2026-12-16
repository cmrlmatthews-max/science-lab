// earth/atlas-theme.js  colors for the survey atlas look. Pure (no DOM). Runs in Node.
// "light" is paper in daylight. "dark" is the atlas by lamplight: dark brown paper, warm ink.
// UI_PAIRS lists text and background pairs used by the overlays and panels. tests/earth-coast.test.mjs checks their contrast.

export const PALETTE = {
  light: {
    land: '#efe6cf',
    landMid: '#e4d5ad',
    landHigh: '#d4bf8c',
    // sea-floor tints by depth band: < 5 m, 5 to 10, 10 to 20, 20 to 50, 50 to 100, 100 to 200, 200 to 500, 500 to 1000, deeper
    water: ['#d3e4dc', '#c6dcd6', '#b8d2cf', '#a8c7c8', '#97bcc0', '#86adb6', '#729ca9', '#5f8b9b', '#4d7a8c'],
    ink: '#4b3a28',
    inkSoft: '#6f5a40',
    waterInk: '#235f82',
    landInk: '#5a4630',
    coast: '#5a4430',
    contourWater: '#5f93a8',
    contourLand: '#a98a58',
    graticule: '#8a6f4d',
    river: '#2f78a0',
    frame: '#5b4630',
    skirt: '#8b7355',
    loss: '#b5482a',
    gainWater: '#b8d2cf',
    particle: '#7a4a1f',
    paperBg: '#e9dfc4',
  },
  dark: {
    land: '#3a3025',
    landMid: '#43372a',
    landHigh: '#4f4130',
    water: ['#2f4a4c', '#2b4549', '#274045', '#233b41', '#1f363c', '#1b3137', '#172c32', '#13272d', '#0f2228'],
    ink: '#e9d9b8',
    inkSoft: '#bba885',
    waterInk: '#9cc7dc',
    landInk: '#e0cfa8',
    coast: '#d9c49a',
    contourWater: '#7aa8bb',
    contourLand: '#a89062',
    graticule: '#a88f66',
    river: '#6bb2d6',
    frame: '#cdb88c',
    skirt: '#1d1710',
    loss: '#ff8a5c',
    gainWater: '#233b41',
    particle: '#f0c070',
    paperBg: '#1d1812',
  },
};

/** Depth bands in meters (the lower edge of each band after the first). */
export const DEPTH_BANDS = [5, 10, 20, 50, 100, 200, 500, 1000];

/** Index into PALETTE.*.water for a depth in meters (positive down). */
export function depthBand(depthM) {
  let i = 0;
  while (i < DEPTH_BANDS.length && depthM >= DEPTH_BANDS[i]) i++;
  return i;
}

/** [r, g, b] (0 to 255) from '#rrggbb'. */
export function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance of '#rrggbb'. */
export function luminance(hex) {
  const f = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = hexRgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** WCAG contrast ratio between two '#rrggbb' colors. */
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pairs [name, text, background, minimum ratio] for each theme. Map labels sit on land or on the shallowest water tint. */
export function uiPairs(theme) {
  const p = PALETTE[theme];
  const ui = UI[theme];
  return [
    ['map land name on land', p.landInk, p.land, 4.5],
    ['map water name on shallow water', p.waterInk, p.water[0], 4.5],
    ['map water name on mid water', p.waterInk, p.water[3], 3.5],
    ['map ink on land', p.ink, p.land, 4.5],
    ['panel text', ui.ink, ui.paper2, 4.5],
    ['panel secondary text', ui.ink2, ui.paper2, 4.5],
    ['panel text on raised', ui.ink, ui.paper3, 4.5],
    ['panel secondary on raised', ui.ink2, ui.paper3, 4.5],
    ['accent text', ui.accent, ui.paper2, 4.5],
    ['accent on selected', ui.accent, ui.accentSoftOn, 4.5],
    ['cartouche title', ui.ink, ui.cartouche, 4.5],
    ['cartouche sub', ui.ink2, ui.cartouche, 4.5],
    ['loss accent on paper', ui.hot, ui.paper2, 3],
  ];
}

/** Panel colors. atlas.css uses these same values. */
export const UI = {
  light: { paper: '#ece3cc', paper2: '#f6efdc', paper3: '#efe6cf', ink: '#33281c', ink2: '#5e4c36', line: '#cdbd98', lineStrong: '#b5a278', accent: '#1d5a80', accentSoftOn: '#e0e3d2', cartouche: '#f3ebd6', hot: '#a33f22' },
  dark: { paper: '#1b1610', paper2: '#241d15', paper3: '#2c241a', ink: '#eadfc6', ink2: '#bfae8d', line: '#4a3e2c', lineStrong: '#65563d', accent: '#8cc4e0', accentSoftOn: '#2a2f2c', cartouche: '#2a2218', hot: '#ff9068' },
};
