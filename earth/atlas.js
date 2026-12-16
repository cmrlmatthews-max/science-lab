// earth/atlas.js  pure helpers for the survey atlas look. No DOM, no Three.js. Runs in Node.
// Relief grid decoding and sampling, relief height for the 3D surface, contour lines (marching squares),
// graticule lines and labels, and scale bar lengths.

import { DEM_GRID, DEM_B64 } from './coast-dem.js';

// ----- relief grid -----

/** Decode the base64 grid to meters. Row 0 is the north edge. Returns a Float32Array of nx * ny values. */
export function decodeDem(b64 = DEM_B64, grid = DEM_GRID) {
  const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
  const n = grid.nx * grid.ny;
  if (bin.length !== n * 2) throw new Error(`relief grid has ${bin.length} bytes, expected ${n * 2}`);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
    if (v & 0x8000) v -= 0x10000;
    out[i] = v / 10;
  }
  return out;
}

/** Column and row (fractional, at cell centers) of a longitude and latitude. */
export function gridPos(lon, lat, grid = DEM_GRID) {
  return [(lon - grid.west) / grid.cellDeg - 0.5, (grid.north - lat) / grid.cellDeg - 0.5];
}

/** Longitude and latitude of a grid column and row (cell centers at whole numbers). */
export function gridLonLat(col, row, grid = DEM_GRID) {
  return [grid.west + (col + 0.5) * grid.cellDeg, grid.north - (row + 0.5) * grid.cellDeg];
}

/** Bilinear sample of the grid in meters. Clamps at the edge of the box. */
export function demAt(data, lon, lat, grid = DEM_GRID) {
  let [x, y] = gridPos(lon, lat, grid);
  x = Math.min(grid.nx - 1, Math.max(0, x));
  y = Math.min(grid.ny - 1, Math.max(0, y));
  const x0 = Math.min(grid.nx - 2, Math.floor(x));
  const y0 = Math.min(grid.ny - 2, Math.floor(y));
  const fx = x - x0;
  const fy = y - y0;
  const i = y0 * grid.nx + x0;
  const a = data[i] * (1 - fx) + data[i + 1] * fx;
  const b = data[i + grid.nx] * (1 - fx) + data[i + grid.nx + 1] * fx;
  return a * (1 - fy) + b * fy;
}

/**
 * Height of the 3D surface (scene units: km) for an elevation or depth in meters.
 * Exaggerated and not linear, on purpose. Land: 0.03 km per meter up to 40 m, then 0.01 km per meter.
 * Sea floor: an arcsinh squeeze so that the shelf and the deep Gulf both fit. The contour labels carry the real values.
 */
export function reliefY(m) {
  if (!Number.isFinite(m)) return 0;
  if (m >= 0) return m <= 40 ? 0.03 * m : 1.2 + 0.01 * (m - 40);
  return -0.5 * Math.asinh(-m / 10);
}

// ----- contour lines -----

/**
 * Contour lines of a regular grid at one level (marching squares).
 * Returns polylines of [col, row] grid positions. A closed line repeats its first point at the end.
 * @param {ArrayLike<number>} data nx * ny values
 * @param {number} nx
 * @param {number} ny
 * @param {number} level
 * @returns {Array<Array<[number, number]>>}
 */
export function contourLines(data, nx, ny, level) {
  const segs = []; // [keyA, ptA, keyB, ptB]
  const at = (i, j) => data[j * nx + i];
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const tl = at(i, j); const tr = at(i + 1, j); const bl = at(i, j + 1); const br = at(i + 1, j + 1);
      let c = 0;
      if (tl >= level) c |= 8;
      if (tr >= level) c |= 4;
      if (br >= level) c |= 2;
      if (bl >= level) c |= 1;
      if (c === 0 || c === 15) continue;
      const lerp = (a, b) => (level - a) / (b - a);
      const top = () => ['h' + i + ',' + j, [i + lerp(tl, tr), j]];
      const right = () => ['v' + (i + 1) + ',' + j, [i + 1, j + lerp(tr, br)]];
      const bottom = () => ['h' + i + ',' + (j + 1), [i + lerp(bl, br), j + 1]];
      const left = () => ['v' + i + ',' + j, [i, j + lerp(tl, bl)]];
      const add = (a, b) => segs.push([a[0], a[1], b[0], b[1]]);
      switch (c) {
        case 1: case 14: add(left(), bottom()); break;
        case 2: case 13: add(bottom(), right()); break;
        case 3: case 12: add(left(), right()); break;
        case 4: case 11: add(top(), right()); break;
        case 6: case 9: add(top(), bottom()); break;
        case 7: case 8: add(left(), top()); break;
        case 5: { // saddle: bl and tr high
          const mid = (tl + tr + bl + br) / 4;
          if (mid >= level) { add(left(), top()); add(bottom(), right()); } else { add(left(), bottom()); add(top(), right()); }
          break;
        }
        case 10: { // saddle: tl and br high
          const mid = (tl + tr + bl + br) / 4;
          if (mid >= level) { add(top(), right()); add(left(), bottom()); } else { add(left(), top()); add(bottom(), right()); }
          break;
        }
        default: break;
      }
    }
  }
  // Chain segments that share an edge key.
  const byKey = new Map();
  segs.forEach((s, n) => {
    for (const k of [s[0], s[2]]) { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(n); }
  });
  const used = new Uint8Array(segs.length);
  const lines = [];
  const other = (s, key) => (s[0] === key ? [s[2], s[3]] : [s[0], s[1]]);
  const walk = (startSeg, startKey) => {
    const line = [];
    let key = startKey;
    let n = startSeg;
    // first point is the start key of the first segment
    const s0 = segs[n];
    line.push(s0[0] === key ? s0[1] : s0[3]);
    for (;;) {
      used[n] = 1;
      const [nk, np] = other(segs[n], key);
      line.push(np);
      key = nk;
      const next = (byKey.get(key) || []).find((m) => !used[m]);
      if (next === undefined) break;
      n = next;
    }
    return line;
  };
  // Open lines first (start at keys that have only one segment), then closed loops.
  for (const [key, list] of byKey) {
    if (list.length === 1 && !used[list[0]]) lines.push(walk(list[0], key));
  }
  for (let n = 0; n < segs.length; n++) {
    if (!used[n]) lines.push(walk(n, segs[n][0]));
  }
  return lines;
}

/** Length of a polyline in grid cells. */
export function lineLength(line) {
  let L = 0;
  for (let i = 1; i < line.length; i++) L += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
  return L;
}

// ----- graticule -----

/** Multiples of `step` inside [min, max]. Floating error is rounded away. */
export function gridValues(min, max, step) {
  const out = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

/** Latitude as degrees and minutes: 30.5 -> "30°30′N". */
export function fmtLat(deg) {
  const a = Math.abs(deg);
  const d = Math.floor(a + 1e-9);
  const m = Math.round((a - d) * 60);
  return `${d}°${m ? `${String(m).padStart(2, '0')}′` : ''}${deg >= 0 ? 'N' : 'S'}`;
}

/** Longitude as degrees and minutes: -90.5 -> "90°30′W". */
export function fmtLon(deg) {
  const a = Math.abs(deg);
  const d = Math.floor(a + 1e-9);
  const m = Math.round((a - d) * 60);
  return `${d}°${m ? `${String(m).padStart(2, '0')}′` : ''}${deg >= 0 ? 'E' : 'W'}`;
}

// ----- scale bar -----

const NICE = [1, 2, 5];
/** Largest "nice" length (1, 2, 5 times a power of ten) that is not more than `max`. */
export function niceLength(max) {
  if (!(max > 0)) return 0;
  const mag = 10 ** Math.floor(Math.log10(max));
  let best = mag;
  for (const n of NICE) if (n * mag <= max + 1e-12) best = n * mag;
  return best;
}

/**
 * Scale bar for the current view. `kmPerPx` is the ground size of one screen pixel at the middle of the map.
 * Returns the bar in kilometers and in miles, with lengths in pixels.
 */
export function scaleBar(kmPerPx, maxPx = 120) {
  const km = niceLength(kmPerPx * maxPx);
  const kmPerMi = 1.609344;
  const mi = niceLength((kmPerPx * maxPx) / kmPerMi);
  return { km, kmPx: km / kmPerPx, mi, miPx: (mi * kmPerMi) / kmPerPx };
}

// ----- device budget -----

/** Point counts for the sediment particles by device. Phones get fewer points so the map stays smooth. */
export function particleBudget({ width, touch }) {
  if (width < 700) return { flow: 380, fan: 420 };
  if (touch || width < 1100) return { flow: 800, fan: 900 };
  return { flow: 1500, fan: 1800 };
}
