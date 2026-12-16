// earth/atlas-paint.js  canvas painting for the survey atlas look: the paper sheet and the hand-lettered labels.
// Uses the DOM canvas. The map (map3d.js) puts the sheet on the relief surface as a texture.

import { hexRgb, depthBand } from './atlas-theme.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Hill shade grid (0..1, 0.5 is flat) from the relief grid, light from the north west. */
export function hillshadeGrid(dem, nx, ny, cellDeg, latMid) {
  const out = new Float32Array(nx * ny);
  const mx = cellDeg * 111320 * Math.cos((latMid * Math.PI) / 180);
  const my = cellDeg * 110574;
  const az = (315 * Math.PI) / 180;
  const alt = (42 * Math.PI) / 180;
  const lx = Math.cos(alt) * Math.sin(az);
  const ly = Math.cos(alt) * Math.cos(az);
  const lz = Math.sin(alt);
  const at = (i, j) => dem[Math.min(ny - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const e = at(i, j);
      const k = e > -3 ? 30 : 6; // flat land needs more exaggeration than the sea floor
      const dzdx = ((at(i + 1, j) - at(i - 1, j)) / (2 * mx)) * k;
      const dzdy = ((at(i, j - 1) - at(i, j + 1)) / (2 * my)) * k; // north is up
      const inv = 1 / Math.hypot(dzdx, dzdy, 1);
      const s = (-dzdx * lx - dzdy * ly + lz) * inv;
      out[j * nx + i] = Math.min(1, Math.max(0, 0.5 + (s - Math.sin(alt)) * 1.4));
    }
  }
  return out;
}

/**
 * Paint the atlas sheet: paper land, sea-floor tints in depth bands, a hill shade, paper grain.
 * @param {object} o
 * @param {object} o.pal one entry of PALETTE
 * @param {Float32Array} o.dem relief grid in meters
 * @param {object} o.grid DEM_GRID
 * @param {Array} o.polys PRESENT_COAST
 * @param {number} o.w canvas width
 * @param {number} o.h canvas height
 * @param {boolean} o.dark
 * @returns {HTMLCanvasElement}
 */
export function paintSheet({ pal, dem, grid, polys, w, h, dark }) {
  const { west: W, east: E, south: S, north: N, nx, ny } = grid;
  // 1. land mask from the Natural Earth polygons
  const mc = document.createElement('canvas');
  mc.width = w; mc.height = h;
  const mg = mc.getContext('2d');
  mg.fillStyle = '#000'; mg.fillRect(0, 0, w, h);
  mg.fillStyle = '#fff';
  const px = (lon) => ((lon - W) / (E - W)) * w;
  const py = (lat) => ((N - lat) / (N - S)) * h;
  for (const poly of polys) {
    mg.beginPath();
    for (const ring of [poly.outer, ...poly.holes]) {
      ring.forEach(([lon, lat], i) => { if (i) mg.lineTo(px(lon), py(lat)); else mg.moveTo(px(lon), py(lat)); });
      mg.closePath();
    }
    mg.fill('evenodd');
  }
  const mask = mg.getImageData(0, 0, w, h).data;

  // 2. per pixel colors
  const shade = hillshadeGrid(dem, nx, ny, grid.cellDeg, (S + N) / 2);
  const land = [pal.land, pal.landMid, pal.landHigh].map(hexRgb);
  const water = pal.water.map(hexRgb);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const g = out.getContext('2d');
  const img = g.createImageData(w, h);
  const d = img.data;
  const rand = rng(1932);
  // low frequency paper fibre, 64 x 32 values stretched over the sheet
  const FW = 64; const FH = 32;
  const fib = new Float32Array((FW + 1) * (FH + 1));
  for (let i = 0; i < fib.length; i++) fib[i] = rand() - 0.5;
  const fibAt = (u, v) => {
    const x = u * FW; const y = v * FH; const x0 = Math.min(FW - 1, Math.floor(x)); const y0 = Math.min(FH - 1, Math.floor(y));
    const fx = x - x0; const fy = y - y0; const i = y0 * (FW + 1) + x0;
    return (fib[i] * (1 - fx) + fib[i + 1] * fx) * (1 - fy) + (fib[i + FW + 1] * (1 - fx) + fib[i + FW + 2] * fx) * fy;
  };
  const grainAmp = dark ? 5 : 6;
  const fibAmp = dark ? 7 : 9;
  for (let y = 0; y < h; y++) {
    const lat = N - ((y + 0.5) / h) * (N - S);
    const gy = Math.min(ny - 1.001, Math.max(0, (N - lat) / grid.cellDeg - 0.5));
    const y0 = Math.floor(gy); const fy = gy - y0;
    for (let x = 0; x < w; x++) {
      const lon = W + ((x + 0.5) / w) * (E - W);
      const gx = Math.min(nx - 1.001, Math.max(0, (lon - W) / grid.cellDeg - 0.5));
      const x0 = Math.floor(gx); const fx = gx - x0;
      const i = y0 * nx + x0;
      const e = (dem[i] * (1 - fx) + dem[i + 1] * fx) * (1 - fy) + (dem[i + nx] * (1 - fx) + dem[i + nx + 1] * fx) * fy;
      const sh = (shade[i] * (1 - fx) + shade[i + 1] * fx) * (1 - fy) + (shade[i + nx] * (1 - fx) + shade[i + nx + 1] * fx) * fy;
      const m = mask[(y * w + x) * 4] / 255; // 1 on land
      // land color by height
      const t1 = smooth(2, 30, e); const t2 = smooth(30, 120, e);
      const lc = [0, 1, 2].map((k) => land[0][k] + (land[1][k] - land[0][k]) * t1 + (land[2][k] - land[1][k]) * t2);
      const wc = water[depthBand(Math.max(0, -e))];
      let r = wc[0] + (lc[0] - wc[0]) * m;
      let gg = wc[1] + (lc[1] - wc[1]) * m;
      let b = wc[2] + (lc[2] - wc[2]) * m;
      // hill shade: stronger on land
      const k = (sh - 0.5) * (m > 0.5 ? 70 : 34);
      // paper grain and fibre
      const n = (rand() - 0.5) * grainAmp + fibAt(x / w, y / h) * fibAmp;
      // aged edge
      const dx = (x / w - 0.5) * 2; const dy = (y / h - 0.5) * 2;
      const edge = Math.max(0, Math.max(Math.abs(dx), Math.abs(dy)) - 0.86) / 0.14;
      const vig = (dark ? 14 : 20) * edge * edge;
      const o = (y * w + x) * 4;
      d[o] = Math.max(0, Math.min(255, r + k + n - vig));
      d[o + 1] = Math.max(0, Math.min(255, gg + k + n - vig));
      d[o + 2] = Math.max(0, Math.min(255, b + k * 0.9 + n - vig));
      d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return out;
}

/**
 * A hand-lettered label as a canvas, with a paper-colored halo so it reads over lines.
 * @returns {{canvas: HTMLCanvasElement, aspect: number}}
 */
export function labelCanvas(text, { font, px = 30, color = '#000', halo = '#fff', haloW = 5, spacing = 0, dpr = 2 } = {}) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const size = px * dpr;
  const f = font.replace('{px}', String(size));
  g.font = f;
  const chars = Array.from(text);
  const widths = chars.map((ch) => g.measureText(ch).width);
  const sp = spacing * size;
  const total = widths.reduce((a, b) => a + b, 0) + sp * Math.max(0, chars.length - 1);
  const pad = haloW * dpr + 2;
  c.width = Math.ceil(total + pad * 2);
  c.height = Math.ceil(size * 1.5 + pad * 2);
  const g2 = c.getContext('2d');
  g2.font = f;
  g2.textBaseline = 'middle';
  g2.lineJoin = 'round';
  g2.lineWidth = haloW * dpr;
  g2.strokeStyle = halo;
  g2.fillStyle = color;
  let x = pad;
  const y = c.height / 2;
  chars.forEach((ch, i) => {
    if (haloW > 0) g2.strokeText(ch, x, y);
    g2.fillText(ch, x, y);
    x += widths[i] + sp;
  });
  return { canvas: c, aspect: c.width / c.height };
}
