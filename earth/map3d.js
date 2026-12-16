// earth/map3d.js  the 3D coast map for the Louisiana Coast mode, drawn as a survey atlas sheet.
// Scene units: 1 unit = 1 kilometer. x = east, y = up, z = south (north is -z).
// What is data and what is drawn:
//   Relief and sea floor: NOAA Coastal Relief Model, averaged to 0.0125 degree cells (Approximate). Height is exaggerated and squeezed.
//   Coast: Natural Earth 1:10m (Reference). Rivers: Natural Earth 1:10m (Reference).
//   Land that became water: USGS persistent land change raster, 0.0025 degree cells (Approximate). Fade inside a period: drawn here (Schematic).
//   Delta lobes, flow paths, marker places, basin names, place names: Schematic.

import { THREE } from '../shared/scene.js';
import { LineSegments2 } from '../vendor/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from '../vendor/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from '../vendor/addons/lines/LineMaterial.js';
import { PRESENT_COAST, COAST_BOX } from './coast-geo.js';
import { DEM_GRID } from './coast-dem.js';
import { RIVER_LINES } from './coast-rivers.js';
import {
  LOBES, EVENTS, BASINS, CITIES, NAMES, RELIEF, FLOW_PATHS, LOSS_PERIODS, LOSS_LAYER,
} from './coast-data.js';
import { lonLatToKm, squareSide, lobeState, lobeProgress, yearsSinceEnd, FIRST_YEAR } from './time.js';
import {
  decodeDem, contourLines, lineLength, gridValues, fmtLat, fmtLon, reliefY, particleBudget,
} from './atlas.js';
import { PALETTE } from './atlas-theme.js';
import { paintSheet, labelCanvas } from './atlas-paint.js';
import { createSediment } from './particles.js';
import { cutoffDevicePx } from './swipe.js';

const SKIRT_BOTTOM = -3.7;
const MARKER_Y = 5;

const toXZ = (lon, lat) => { const [x, y] = lonLatToKm(lon, lat); return [x, -y]; };

const SERIF = '"IM Fell English", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
const SC = '"IM Fell English SC", "IM Fell English", "Iowan Old Style", Palatino, Georgia, serif';

function dotTexture(fill, stroke, ring, text) {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(48, 48, 36, 0, Math.PI * 2);
  g.fillStyle = fill; g.fill();
  g.lineWidth = 8; g.strokeStyle = stroke; g.stroke();
  if (ring) {
    g.beginPath(); g.arc(48, 48, 44, 0, Math.PI * 2);
    g.lineWidth = 5; g.strokeStyle = ring; g.stroke();
  }
  if (text) {
    g.fillStyle = '#ffffff';
    g.font = `700 34px ${SERIF}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 48, 50);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function loadImageData(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      resolve(g.getImageData(0, 0, c.width, c.height));
    };
    img.onerror = () => reject(new Error(`could not load ${url}`));
    img.src = url;
  });
}

const LOSS_VERT = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LOSS_FRAG = `
  uniform sampler2D uQ; uniform sampler2D uS;
  uniform float uStart[20]; uniform float uEnd[20];
  uniform float uYear; uniform float uShow; uniform float uSwipe; uniform float uCut;
  uniform vec3 uLand; uniform vec3 uAccent; uniform vec3 uWaterGain;
  varying vec2 vUv;
  float fadeOf(int k, float y) {
    if (k == 0) return 0.0;
    float s = uStart[k]; float e = uEnd[k];
    return clamp((y - s) / (e - s), 0.0, 1.0);
  }
  float activeOf(int k, float y) {
    if (k == 0) return 0.0;
    float f = fadeOf(k, y);
    return (f > 0.0 && f < 1.0) ? 1.0 : 0.0;
  }
  void main() {
    if (uShow < 0.5) discard;
    if (uSwipe > 0.5 && gl_FragCoord.x > uCut) discard;
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    vec3 q = texture2D(uQ, uv).rgb;
    vec3 s = texture2D(uS, uv).rgb;
    float share = s.r;
    float gp = floor(s.g * 255.0 + 0.5);
    float gainIdx = floor(gp / 8.0);
    float gainShare = (gp - gainIdx * 8.0) / 7.0;
    int a = int(q.r * 255.0 + 0.5); int b = int(q.g * 255.0 + 0.5); int c = int(q.b * 255.0 + 0.5);
    float y = uYear;
    float lost = share * (fadeOf(a, y) + fadeOf(b, y) + fadeOf(c, y)) / 3.0;
    float standing = share - lost;
    float act = share * (activeOf(a, y) + activeOf(b, y) + activeOf(c, y)) / 3.0;
    float gNot = gainShare * (1.0 - fadeOf(int(gainIdx), y));
    float la = standing * 0.97;
    float ga = gNot * 0.9;
    if (la < 0.02 && ga < 0.02 && act < 0.02) discard;
    vec3 col = uLand;
    float alpha = la;
    if (ga > la) { col = uWaterGain; alpha = ga; }
    col = mix(col, uAccent, clamp(act * 2.6, 0.0, 0.85));
    alpha = max(alpha, clamp(act * 1.6, 0.0, 0.8));
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }`;

/**
 * Build the map inside a stage from shared/scene.js.
 * @param {ReturnType<import('../shared/scene.js').createStage>} stage
 * @param {{reduced?:boolean}} [opts]
 * @returns {object} map API
 */
export function createCoastMap(stage, opts = {}) {
  const { scene } = stage;
  const reduced = !!opts.reduced;
  const root = new THREE.Group();
  scene.add(root);
  const dark = () => !!stage.theme.dark;
  const pal = () => (dark() ? PALETTE.dark : PALETTE.light);
  const canvasEl = stage.renderer.domElement;
  const cssW = () => canvasEl.clientWidth || 600;
  const cssH = () => canvasEl.clientHeight || 400;

  // ---------- geometry of the sheet ----------
  const { west: W, east: E, south: S, north: N, nx, ny, cellDeg } = DEM_GRID;
  const dem = decodeDem();
  const [wx, nz] = toXZ(W, N);
  const [ex, sz] = toXZ(E, S);
  const cellX = ((ex - wx) / (E - W)) * cellDeg;
  const cellZ = ((sz - nz) / (N - S)) * cellDeg;
  const x0 = wx + 0.5 * cellX; // x of column 0
  const z0 = nz + 0.5 * cellZ; // z of row 0

  const reliefGroup = new THREE.Group(); // everything that lies on the relief; its height scale flattens the map
  root.add(reliefGroup);
  let reliefK = 1;

  // vertex grid
  const heights = new Float32Array(nx * ny);
  const pos = new Float32Array(nx * ny * 3);
  const uv = new Float32Array(nx * ny * 2);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const y = reliefY(dem[k]);
      heights[k] = y;
      pos[k * 3] = x0 + i * cellX; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z0 + j * cellZ;
      uv[k * 2] = (i + 0.5) / nx; uv[k * 2 + 1] = 1 - (j + 0.5) / ny;
    }
  }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
  let q = 0;
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i; const b = a + 1; const c = a + nx; const d = c + 1;
      idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d;
    }
  }
  const terrainGeo = new THREE.BufferGeometry();
  terrainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  terrainGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  terrainGeo.setIndex(new THREE.BufferAttribute(idx, 1));

  /** Height of the map surface at a scene position (km), including the relief switch. */
  function surfaceY(x, z) {
    let c = (x - x0) / cellX; let r = (z - z0) / cellZ;
    c = Math.min(nx - 1.001, Math.max(0, c)); r = Math.min(ny - 1.001, Math.max(0, r));
    const i = Math.floor(c); const j = Math.floor(r); const fx = c - i; const fy = r - j;
    const k = j * nx + i;
    const h = (heights[k] * (1 - fx) + heights[k + 1] * fx) * (1 - fy) + (heights[k + nx] * (1 - fx) + heights[k + nx + 1] * fx) * fy;
    return h * reliefK;
  }
  const surfaceRaw = (x, z) => (reliefK ? surfaceY(x, z) / reliefK : 0);

  // ---------- sheet texture ----------
  const phone = Math.min(window.innerWidth, window.innerHeight) < 700;
  const texW = phone ? 2048 : 3072;
  const texH = Math.round(texW * ((sz - nz) / (ex - wx)));
  const sheetTex = new THREE.CanvasTexture(document.createElement('canvas'));
  sheetTex.colorSpace = THREE.SRGBColorSpace;
  sheetTex.anisotropy = Math.min(8, stage.renderer.capabilities.getMaxAnisotropy());
  const terrainMat = new THREE.MeshBasicMaterial({ map: sheetTex, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.renderOrder = 0;
  reliefGroup.add(terrain);
  function repaintSheet() {
    const c = paintSheet({ pal: pal(), dem, grid: DEM_GRID, polys: PRESENT_COAST, w: texW, h: texH, dark: dark() });
    sheetTex.image = c;
    sheetTex.needsUpdate = true;
    stage.requestRender();
  }

  // skirt: the cut edge of the block
  const skirtMat = new THREE.MeshBasicMaterial({ color: pal().skirt, side: THREE.DoubleSide });
  (() => {
    const v = [];
    const edge = (pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay, az] = pts[i]; const [bx, by, bz] = pts[i + 1];
        v.push(ax, ay, az, ax, SKIRT_BOTTOM, az, bx, by, bz, bx, by, bz, ax, SKIRT_BOTTOM, az, bx, SKIRT_BOTTOM, bz);
      }
    };
    const p = (i, j) => { const k = j * nx + i; return [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]; };
    edge(Array.from({ length: nx }, (_, i) => p(i, 0)));
    edge(Array.from({ length: nx }, (_, i) => p(i, ny - 1)));
    edge(Array.from({ length: ny }, (_, j) => p(0, j)));
    edge(Array.from({ length: ny }, (_, j) => p(nx - 1, j)));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const m = new THREE.Mesh(g, skirtMat);
    reliefGroup.add(m);
  })();

  // ---------- persistent land loss overlay ----------
  const lossU = {
    uQ: { value: null }, uS: { value: null },
    uStart: { value: new Float32Array(20) }, uEnd: { value: new Float32Array(20) },
    uYear: { value: FIRST_YEAR }, uShow: { value: 0 }, uSwipe: { value: 0 }, uCut: { value: 1e9 },
    uLand: { value: new THREE.Color(pal().land) }, uAccent: { value: new THREE.Color(pal().loss) }, uWaterGain: { value: new THREE.Color(pal().gainWater) },
  };
  LOSS_PERIODS.forEach((p) => { lossU.uStart.value[p.k] = p.start; lossU.uEnd.value[p.k] = p.end; });
  const lossMat = new THREE.ShaderMaterial({
    uniforms: lossU, vertexShader: LOSS_VERT, fragmentShader: LOSS_FRAG,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const lossMesh = new THREE.Mesh(terrainGeo, lossMat);
  lossMesh.renderOrder = 1;
  reliefGroup.add(lossMesh);
  let lossLoaded = false;
  Promise.all([loadImageData(LOSS_LAYER.files.q), loadImageData(LOSS_LAYER.files.s)]).then(([qd, sd]) => {
    const mk = (imgd, filter) => {
      const out = new Uint8Array(imgd.width * imgd.height * 4);
      out.set(imgd.data);
      const t = new THREE.DataTexture(out, imgd.width, imgd.height, THREE.RGBAFormat, THREE.UnsignedByteType);
      t.magFilter = filter; t.minFilter = filter === THREE.NearestFilter ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = filter !== THREE.NearestFilter;
      t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
      t.needsUpdate = true;
      return t;
    };
    lossU.uQ.value = mk(qd, THREE.NearestFilter);
    lossU.uS.value = mk(sd, THREE.LinearFilter);
    lossLoaded = true;
    refresh();
  }).catch((e) => console.warn('loss layer not loaded', e));

  // ---------- vector layers on the relief ----------
  const lineMats = []; // LineMaterial instances (need the canvas size)
  const fatLines = (segments, color, width, opacity = 1) => {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(segments);
    const mat = new LineMaterial({ color, linewidth: width, transparent: opacity < 1, opacity, depthTest: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    mat.resolution.set(cssW(), cssH());
    lineMats.push(mat);
    const ln = new LineSegments2(geo, mat);
    ln.frustumCulled = false;
    return ln;
  };
  const polySegs = (lonlat, lift) => {
    const out = [];
    for (let i = 1; i < lonlat.length; i++) {
      const [ax, az] = toXZ(...lonlat[i - 1]); const [bx, bz] = toXZ(...lonlat[i]);
      out.push(ax, surfaceRaw(ax, az) + lift, az, bx, surfaceRaw(bx, bz) + lift, bz);
    }
    return out;
  };

  // coast (Natural Earth, Reference)
  const coastSegs = [];
  for (const poly of PRESENT_COAST) {
    const ring = poly.outer;
    for (let i = 1; i < ring.length; i++) {
      // skip the clip edge of the box
      const a = ring[i - 1]; const b = ring[i];
      const onEdge = (p) => p[0] <= COAST_BOX.west + 1e-6 || p[0] >= COAST_BOX.east - 1e-6 || p[1] >= COAST_BOX.north - 1e-6 || p[1] <= COAST_BOX.south + 1e-6;
      if (onEdge(a) && onEdge(b)) continue;
      coastSegs.push(...polySegs([a, b], 0.12));
    }
    for (const h of poly.holes) coastSegs.push(...polySegs([...h, h[0]], 0.12));
  }
  const coastLine = fatLines(coastSegs, pal().coast, 1.4, 0.9);
  coastLine.renderOrder = 3;
  reliefGroup.add(coastLine);

  // rivers (Natural Earth, Reference)
  const riverGroup = new THREE.Group();
  const riverSegsBy = { main: [], other: [] };
  const mainNames = new Set(['Mississippi River', 'Atchafalaya River']);
  const lineByName = {};
  for (const r of RIVER_LINES) {
    (mainNames.has(r.name) ? riverSegsBy.main : riverSegsBy.other).push(...polySegs(r.line, 0.16));
    (lineByName[r.name] = lineByName[r.name] || []).push(r.line);
  }
  const riverMain = fatLines(riverSegsBy.main, pal().river, 2.4, 0.95);
  const riverOther = fatLines(riverSegsBy.other, pal().river, 1.1, 0.7);
  riverMain.renderOrder = 4; riverOther.renderOrder = 4;
  riverGroup.add(riverOther, riverMain);
  reliefGroup.add(riverGroup);

  // contours (from the averaged grid)
  const contourGroup = new THREE.Group();
  const mkContour = (levels, color, opacity) => {
    const v = [];
    const labelsAt = [];
    for (const lvl of levels) {
      const lines = contourLines(dem, nx, ny, lvl);
      let longest = null; let longestLen = 0;
      const y = reliefY(lvl) + 0.1;
      for (const ln of lines) {
        const L = lineLength(ln);
        if (L > longestLen) { longestLen = L; longest = ln; }
        for (let i = 1; i < ln.length; i++) {
          v.push(x0 + ln[i - 1][0] * cellX, y, z0 + ln[i - 1][1] * cellZ, x0 + ln[i][0] * cellX, y, z0 + ln[i][1] * cellZ);
        }
      }
      if (longest && longestLen > 30) {
        const m = longest[Math.floor(longest.length * 0.5)];
        labelsAt.push({ level: lvl, x: x0 + m[0] * cellX, z: z0 + m[1] * cellZ, y });
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    const ls = new THREE.LineSegments(g, mat);
    ls.renderOrder = 2;
    return { ls, mat, labelsAt };
  };
  const depthAll = RELIEF.depthContoursM.map((d) => -d);
  const heightAll = RELIEF.heightContoursM.slice();
  const depthMinor = depthAll.filter((l) => !RELIEF.depthLabelsM.includes(-l));
  const depthIndex = depthAll.filter((l) => RELIEF.depthLabelsM.includes(-l));
  const heightMinor = heightAll.filter((l) => !RELIEF.heightLabelsM.includes(l));
  const heightIndex = heightAll.filter((l) => RELIEF.heightLabelsM.includes(l));
  const cWM = mkContour(depthMinor, pal().contourWater, 0.4);
  const cWI = mkContour(depthIndex, pal().contourWater, 0.85);
  const cLM = mkContour(heightMinor, pal().contourLand, 0.45);
  const cLI = mkContour(heightIndex, pal().contourLand, 0.85);
  contourGroup.add(cWM.ls, cWI.ls, cLM.ls, cLI.ls);
  reliefGroup.add(contourGroup);

  // graticule and neatline
  const gratGroup = new THREE.Group();
  const gratMat = new THREE.LineBasicMaterial({ color: pal().graticule, transparent: true, opacity: 0.4 });
  const frameMat = new THREE.LineBasicMaterial({ color: pal().frame, transparent: true, opacity: 0.95 });
  const lonStep = 0.5; const latStep = 0.5;
  const lons = gridValues(W, E, lonStep); const lats = gridValues(S, N, latStep);
  (() => {
    const gv = []; const fv = [];
    const drape = (pts, out, lift) => {
      for (let i = 1; i < pts.length; i++) {
        out.push(pts[i - 1][0], surfaceRaw(pts[i - 1][0], pts[i - 1][2]) + lift, pts[i - 1][2], pts[i][0], surfaceRaw(pts[i][0], pts[i][2]) + lift, pts[i][2]);
      }
    };
    for (const lon of lons) {
      if (lon <= W + 1e-6 || lon >= E - 1e-6) continue;
      const pts = []; for (let k = 0; k <= 80; k++) { const [x, z] = toXZ(lon, S + ((N - S) * k) / 80); pts.push([x, 0, z]); }
      drape(pts, gv, 0.14);
    }
    for (const lat of lats) {
      if (lat <= S + 1e-6 || lat >= N - 1e-6) continue;
      const pts = []; for (let k = 0; k <= 160; k++) { const [x, z] = toXZ(W + ((E - W) * k) / 160, lat); pts.push([x, 0, z]); }
      drape(pts, gv, 0.14);
    }
    // neatline along the box edge, plus ticks every 0.25 degree pointing outward
    const edge = (a, b, n) => { const pts = []; for (let k = 0; k <= n; k++) { const [x, z] = toXZ(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n); pts.push([x, 0, z]); } drape(pts, fv, 0.2); };
    edge([W, N], [E, N], 200); edge([W, S], [E, S], 200); edge([W, S], [W, N], 100); edge([E, S], [E, N], 100);
    const tick = (lon, lat, dx, dz, len) => { const [x, z] = toXZ(lon, lat); const y = surfaceRaw(x, z) + 0.2; fv.push(x, y, z, x + dx * len, y, z + dz * len); };
    for (const lon of gridValues(W, E, 0.25)) { tick(lon, N, 0, -1, 4); tick(lon, S, 0, 1, 4); }
    for (const lat of gridValues(S, N, 0.25)) { tick(W, lat, -1, 0, 4); tick(E, lat, 1, 0, 4); }
    const mk = (v, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const l = new THREE.LineSegments(g, mat); l.renderOrder = 2; return l; };
    gratGroup.add(mk(gv, gratMat), mk(fv, frameMat));
  })();
  reliefGroup.add(gratGroup);

  // ---------- labels ----------
  const labels = []; // { sprite, spec, group, minor }
  const labelGroups = { names: new THREE.Group(), basins: new THREE.Group(), lobes: new THREE.Group(), contour: new THREE.Group(), frame: new THREE.Group(), cities: new THREE.Group() };
  Object.values(labelGroups).forEach((g) => root.add(g));
  function paintLabel(l) {
    const p = pal();
    const { canvas, aspect } = labelCanvas(l.spec.text, {
      font: l.spec.font, px: l.spec.px, color: l.spec.color(p), halo: l.spec.halo(p), haloW: l.spec.haloW ?? 4, spacing: l.spec.spacing || 0, dpr: 2,
    });
    const old = l.sprite.material.map;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    l.sprite.material.map = tex;
    l.sprite.material.needsUpdate = true;
    l.sprite.userData.aspect = aspect;
    if (old) old.dispose();
  }
  function addLabel(spec, group, at, minor = false) {
    const mat = new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = 20;
    sprite.userData.px = spec.px * 1.45; // sprite height covers the line plus padding
    if (spec.anchor) sprite.center.set(...spec.anchor);
    sprite.position.set(...at);
    const l = { sprite, spec, group, minor };
    labels.push(l);
    paintLabel(l);
    group.add(sprite);
    return l;
  }
  const waterHalo = (p) => p.water[0];
  const landHalo = (p) => p.land;

  // frame labels: degrees on the four sides
  for (const lon of lons) {
    if (lon <= W + 0.01 || lon >= E - 0.01) continue;
    const spec = { text: fmtLon(lon), font: `400 {px}px ${SERIF}`, px: 10, color: (p) => p.ink, halo: (p) => p.paperBg, haloW: 3 };
    const [x, zn] = toXZ(lon, N); const [, zs] = toXZ(lon, S);
    addLabel(spec, labelGroups.frame, [x, -0.2, zn - 11]);
    addLabel(spec, labelGroups.frame, [x, -0.2, zs + 11]);
  }
  for (const lat of lats) {
    if (lat <= S + 0.01 || lat >= N - 0.01) continue;
    const spec = { text: fmtLat(lat), font: `400 {px}px ${SERIF}`, px: 10, color: (p) => p.ink, halo: (p) => p.paperBg, haloW: 3 };
    const [xw, z] = toXZ(W, lat); const [xe] = toXZ(E, lat);
    addLabel({ ...spec, anchor: [1, 0.5] }, labelGroups.frame, [xw - 6, -0.2, z]);
    addLabel({ ...spec, anchor: [0, 0.5] }, labelGroups.frame, [xe + 6, -0.2, z]);
  }

  // place names: water in italic blue, land in upright capitals
  for (const w of NAMES.water) {
    const [x, z] = toXZ(...w.pos);
    addLabel({ text: w.text, font: `italic 400 {px}px ${SERIF}`, px: 12.5 * w.size, color: (p) => p.waterInk, halo: waterHalo, spacing: 0.12 }, labelGroups.names, [x, MARKER_Y - 2, z], w.size < 1);
  }
  for (const r of NAMES.rivers) {
    const [x, z] = toXZ(...r.pos);
    addLabel({ text: r.text, font: `italic 400 {px}px ${SERIF}`, px: 12 * r.size, color: (p) => p.waterInk, halo: landHalo, spacing: 0.08 }, labelGroups.names, [x, MARKER_Y - 2, z], r.id !== 'mississippi');
  }
  for (const l of NAMES.land) {
    const [x, z] = toXZ(...l.pos);
    addLabel({ text: l.text, font: `400 {px}px ${SC}`, px: 14 * l.size, color: (p) => p.landInk, halo: landHalo, spacing: 0.32, haloW: 3 }, labelGroups.names, [x, MARKER_Y - 2, z]);
  }
  for (const c of CITIES) {
    const [x, z] = toXZ(...c.pos);
    addLabel({ text: `● ${c.name}`, font: `400 {px}px ${SERIF}`, px: 12, color: (p) => p.ink, halo: landHalo, anchor: [0, 0.5], haloW: 3 }, labelGroups.cities, [x - 1.2, MARKER_Y - 2, z], c.id !== 'new_orleans' && c.id !== 'baton_rouge' && c.id !== 'lafayette');
  }
  // basin names (tap to read the USGS numbers)
  const basinLabels = new Map();
  for (const b of BASINS) {
    const [x, z] = toXZ(...b.labelPos);
    const l = addLabel({ text: `${b.name} Basin`, font: `400 {px}px ${SC}`, px: 11.5, color: (p) => p.inkSoft, halo: landHalo, spacing: 0.16, haloW: 3 }, labelGroups.basins, [x, MARKER_Y - 1, z]);
    l.sprite.userData.basin = b.id;
    basinLabels.set(b.id, l);
  }
  // contour labels
  const contourLabelSpec = (text, depth) => ({ text, font: `italic 400 {px}px ${SERIF}`, px: 10, color: (p) => (depth ? p.waterInk : p.landInk), halo: (p) => (depth ? p.water[2] : p.land), haloW: 3 });
  for (const c of [cWI, cLI]) {
    const depth = c === cWI;
    for (const a of c.labelsAt) {
      addLabel(contourLabelSpec(`${Math.abs(a.level).toLocaleString('en-US')} m`, depth), labelGroups.contour, [a.x, a.y + 0.4, a.z], true);
    }
  }

  // ---------- delta lobes (Schematic) ----------
  const LOBE_Y = 0.55;
  const lobeObjs = new Map();
  const lobeGroup = new THREE.Group();
  root.add(lobeGroup);
  const shapeFrom = (ring) => new THREE.Shape(ring.map(([lon, lat]) => new THREE.Vector2(...lonLatToKm(lon, lat))));
  for (const l of LOBES) {
    const geo = new THREE.ShapeGeometry(shapeFrom(l.shape));
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: l.color, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = LOBE_Y;
    mesh.userData = { kind: 'lobe', id: l.id };
    mesh.renderOrder = 5;
    const pts = l.shape.map(([lon, lat]) => { const [x, z] = toXZ(lon, lat); return new THREE.Vector3(x, LOBE_Y + 0.1, z); });
    const lineMat = new THREE.LineDashedMaterial({ color: l.color, dashSize: 6, gapSize: 4, transparent: true, opacity: 0.95 });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    line.computeLineDistances();
    line.renderOrder = 5;
    const grp = new THREE.Group();
    grp.add(mesh, line);
    lobeGroup.add(grp);
    const [lx, lz] = toXZ(l.label[0], l.label[1]);
    const lab = addLabel({ text: l.name, font: `400 {px}px ${SC}`, px: 13.5, color: () => l.color, halo: (p) => (p === PALETTE.dark ? '#1d1812' : '#fbf6e6'), spacing: 0.1, haloW: 4 }, labelGroups.lobes, [lx, MARKER_Y - 1, lz]);
    lobeObjs.set(l.id, { grp, mesh, mat, lineMat, label: lab, lobe: l });
  }

  // ---------- sediment flow (Schematic) ----------
  const sedPaths = LOBES.map((l) => {
    const fp = FLOW_PATHS.byLobe[l.id];
    const lines = fp.river === 'atchafalaya' ? lineByName['Atchafalaya River'] : lineByName['Mississippi River'];
    // use the longest line of that river, oriented from the head (north) to the mouth (south)
    let best = lines.reduce((a, b) => (b.length > a.length ? b : a), lines[0]);
    if (best[0][1] < best[best.length - 1][1]) best = best.slice().reverse();
    const via = toXZ(...fp.via);
    const km = best.map(([lon, lat]) => toXZ(lon, lat));
    let cut = 0; let bestD = Infinity;
    km.forEach((p, i) => { const d = Math.hypot(p[0] - via[0], p[1] - via[1]); if (d < bestD) { bestD = d; cut = i; } });
    const path = km.slice(0, cut + 1);
    const to = toXZ(...fp.to);
    const last = path[path.length - 1];
    // hand-drawn reach: a gentle bend from the river to the lobe
    const mid = [(last[0] + to[0]) / 2 + (to[1] - last[1]) * 0.08, (last[1] + to[1]) / 2 - (to[0] - last[0]) * 0.08];
    path.push(mid, to);
    return { id: l.id, path, apex: last, poly: l.shape.map(([lon, lat]) => toXZ(lon, lat)) };
  });
  const budget = particleBudget({ width: Math.min(window.innerWidth, window.innerHeight) < 700 ? window.innerWidth : window.innerWidth, touch: navigator.maxTouchPoints > 0 });
  const sediment = createSediment({
    root, lobes: sedPaths, surfaceY, budget, reduced, stage,
  });

  // ---------- area scale model: land lost since 1932, drawn as a square to the same scale as the map ----------
  const squareGroup = new THREE.Group();
  const squareAnchor = (() => { const [x, z] = toXZ(-93.7, 29.2); return { x, z }; })();
  const lostMat = new THREE.MeshBasicMaterial({ color: pal().loss, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const lostMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lostMat);
  lostMesh.position.y = 0.5;
  lostMesh.renderOrder = 5;
  const sqPts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => new THREE.Vector3(a - 0.5, 0, b - 0.5));
  const lostEdge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(sqPts), new THREE.LineBasicMaterial({ color: pal().loss }));
  lostEdge.position.y = 0.7; lostEdge.renderOrder = 5;
  const projEdge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(sqPts), new THREE.LineDashedMaterial({ color: pal().loss, dashSize: 4, gapSize: 3 }));
  projEdge.position.y = 0.7; projEdge.renderOrder = 5;
  const sqLabel = addLabel({ text: 'Land lost since 1932, area to map scale', font: `400 {px}px ${SC}`, px: 12, color: (p) => p.loss, halo: waterHalo, spacing: 0.06, haloW: 3 }, labelGroups.names, [0, MARKER_Y, 0]);
  squareGroup.add(lostMesh, lostEdge, projEdge);
  root.add(squareGroup);

  // ---------- event markers (Schematic places) ----------
  const markerGroup = new THREE.Group();
  root.add(markerGroup);
  const markers = new Map();
  const fixed = []; // sprites that keep a constant size on screen
  for (const e of EVENTS) {
    const term = e.status === 'Terminated';
    const yy = String(e.year).slice(2);
    const base = term ? '#a8321d' : '#25597f';
    const texN = dotTexture(base, '#f6efdc', null, yy);
    const mat = new THREE.SpriteMaterial({ map: texN, depthTest: false, depthWrite: false, sizeAttenuation: false, transparent: true });
    const s = new THREE.Sprite(mat);
    s.userData.aspect = 1; s.userData.px = 18; fixed.push(s);
    const [x, z] = toXZ(e.pos[0], e.pos[1]);
    s.position.set(x, MARKER_Y + 2, z);
    s.renderOrder = 30;
    Object.assign(s.userData, { kind: 'event', id: e.id });
    markerGroup.add(s);
    markers.set(e.id, { sprite: s, mat, term, texN, texSel: dotTexture(base, '#f6efdc', '#e0a21b', yy) });
  }

  // ---------- state ----------
  const st = {
    mode: 'recent', yearsAgo: 7500, chron: 'roberts', year: 1932, selected: null,
    layers: { river: true, riverDeep: false, labels: true, contours: true, graticule: true, relief: true, loss: true },
    swipe: { on: false, frac: 0.5 },
    highlight: { lobes: [], events: [] },
  };

  function applyTheme() {
    const p = pal();
    skirtMat.color.set(p.skirt);
    gratMat.color.set(p.graticule); frameMat.color.set(p.frame);
    cWM.mat.color.set(p.contourWater); cWI.mat.color.set(p.contourWater);
    cLM.mat.color.set(p.contourLand); cLI.mat.color.set(p.contourLand);
    coastLine.material.color.set(p.coast);
    riverMain.material.color.set(p.river); riverOther.material.color.set(p.river);
    lostMat.color.set(p.loss); lostEdge.material.color.set(p.loss); projEdge.material.color.set(p.loss);
    lossU.uLand.value.set(p.land); lossU.uAccent.value.set(p.loss); lossU.uWaterGain.value.set(p.gainWater);
    labels.forEach(paintLabel);
    refresh();
    setTimeout(repaintSheet, 0);
  }
  stage.onTheme(applyTheme);
  repaintSheet();
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('italic 20px "IM Fell English"'), document.fonts.load('20px "IM Fell English"'), document.fonts.load('20px "IM Fell English SC"'),
    ]).then(() => { labels.forEach(paintLabel); layoutFixed(); }).catch(() => {});
  }

  function layoutFixed() {
    const hpx = cssH();
    const k = (2 * Math.tan((stage.camera.fov * Math.PI) / 360)) / hpx;
    for (const sp of fixed) { const h = sp.userData.px * k; sp.scale.set(h * sp.userData.aspect, h, 1); }
    for (const l of labels) { const h = l.sprite.userData.px * k; l.sprite.scale.set(h * (l.sprite.userData.aspect || 1), h, 1); }
    for (const m of lineMats) m.resolution.set(cssW(), hpx);
    updateSwipeCut();
    stage.requestRender();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layoutFixed) : null;
  if (ro) ro.observe(canvasEl);

  function updateSwipeCut() {
    lossU.uCut.value = cutoffDevicePx(st.swipe.frac, cssW(), stage.renderer.getPixelRatio());
  }

  // detail level: small labels only when zoomed in
  let frameDist = 700;
  const viewSubs = new Set();
  function distanceNow() { return stage.camera.position.distanceTo(stage.controls.target); }
  function updateDetail() {
    const near = distanceNow() < frameDist * 0.78;
    const on = st.layers.labels;
    for (const l of labels) {
      const g = l.group;
      let vis = on;
      if (g === labelGroups.frame) vis = true;
      else if (g === labelGroups.contour) vis = on && st.layers.contours && near;
      else if (g === labelGroups.lobes) vis = on && st.mode === 'deep' && lobeObjs.get(l.sprite.userData.lobeId || '') !== null && l.sprite.userData.shown !== false;
      else if (g === labelGroups.basins) vis = on && st.mode === 'recent';
      else if (l.minor) vis = on && near;
      if (g === labelGroups.names && l.spec.text.startsWith('Land lost')) vis = on && st.mode === 'recent';
      l.sprite.visible = vis;
    }
  }
  function emitView() {
    const d = distanceNow();
    const kmPerPx = (2 * d * Math.tan((stage.camera.fov * Math.PI) / 360)) / cssH();
    const az = stage.controls.getAzimuthalAngle();
    for (const fn of Array.from(viewSubs)) fn({ kmPerPx, azimuth: az, distance: d });
    updateDetail();
  }
  stage.controls.addEventListener('change', emitView);

  function setReliefK(k) {
    reliefK = k;
    reliefGroup.scale.y = k;
    if (sediment) stage.requestRender();
  }

  function refresh() {
    const deep = st.mode === 'deep';
    const p = pal();
    reliefGroup.visible = true;
    setReliefK(st.layers.relief ? 1 : 0.02);
    contourGroup.visible = st.layers.contours;
    gratGroup.visible = st.layers.graticule;
    labelGroups.frame.visible = st.layers.graticule;
    lobeGroup.visible = deep;
    squareGroup.visible = !deep;
    markerGroup.visible = !deep;
    const showRiver = deep ? st.layers.riverDeep : st.layers.river;
    riverGroup.visible = showRiver;
    // loss overlay
    const showLoss = !deep && st.layers.loss && lossLoaded;
    lossU.uShow.value = showLoss ? 1 : 0;
    lossU.uSwipe.value = st.swipe.on && !deep ? 1 : 0;
    lossU.uYear.value = st.swipe.on ? FIRST_YEAR : st.year;
    updateSwipeCut();
    // lobes
    const lobeStates = [];
    for (const o of lobeObjs.values()) {
      const s = lobeState(o.lobe, st.yearsAgo, st.chron);
      const sel = st.selected && st.selected.type === 'lobe' && st.selected.id === o.lobe.id;
      const hi = st.highlight.lobes.includes(o.lobe.id);
      o.grp.visible = s.state === 'active' || s.state === 'abandoned';
      o.mesh.visible = o.grp.visible;
      const alpha = s.state === 'active' ? (s.possible ? 0.22 : 0.36) : 0.1;
      o.mat.opacity = sel || hi ? Math.min(0.7, alpha + 0.22) : alpha;
      o.lineMat.opacity = s.state === 'abandoned' ? 0.5 : 0.95;
      o.label.sprite.userData.shown = o.grp.visible;
      o.label.sprite.userData.lobeId = o.lobe.id;
      const r = o.lobe[st.chron];
      lobeStates.push({ state: s.state, possible: s.possible, progress: lobeProgress(r, st.yearsAgo), sinceEnd: yearsSinceEnd(r, st.yearsAgo) });
    }
    sediment.set({ visible: deep, lobes: lobeStates, color: p.particle, pixelRatio: stage.renderer.getPixelRatio() });
    if (!deep) {
      const loss = st.loss || { lossKm2: 0, kind: 'measured' };
      const lostNow = loss.kind === 'measured' ? loss.lossKm2 : st.lastLossKm2;
      const total = loss.lossKm2;
      const sNow = squareSide(lostNow);
      const sTot = squareSide(total);
      lostMesh.scale.set(sNow, 1, sNow);
      lostEdge.scale.set(sNow, 1, sNow);
      projEdge.scale.set(sTot, 1, sTot);
      projEdge.visible = loss.kind === 'projection';
      projEdge.computeLineDistances();
      const place = (obj, side) => obj.position.set(squareAnchor.x + side / 2, obj.position.y, squareAnchor.z + side / 2);
      place(lostMesh, sNow); place(lostEdge, sNow); place(projEdge, sTot);
      const sqC = sqLabel;
      sqC.sprite.position.set(squareAnchor.x + sTot / 2, MARKER_Y, squareAnchor.z - 8);
      for (const e of EVENTS) {
        const m = markers.get(e.id);
        const on = e.year <= st.year;
        m.sprite.visible = on;
        const sel = (st.selected && st.selected.type === 'event' && st.selected.id === e.id) || st.highlight.events.includes(e.id);
        m.mat.map = sel ? m.texSel : m.texN;
        m.sprite.userData.px = sel ? 26 : 18;
        m.mat.needsUpdate = true;
      }
      for (const [id, l] of basinLabels) {
        const sel = st.selected && st.selected.type === 'basin' && st.selected.id === id;
        l.sprite.material.opacity = sel ? 1 : 0.9;
      }
    }
    layoutFixed();
    updateDetail();
  }

  // ---------- camera ----------
  const frameBox = new THREE.Box3(new THREE.Vector3(-290, -4, -150), new THREE.Vector3(290, 6, 190));
  function fit(dirArr) {
    const cam = stage.camera;
    const center = frameBox.getCenter(new THREE.Vector3());
    const dir = new THREE.Vector3(...dirArr).normalize();
    const corners = [];
    for (const x of [frameBox.min.x, frameBox.max.x]) for (const y of [frameBox.min.y, frameBox.max.y]) for (const z of [frameBox.min.z, frameBox.max.z]) corners.push(new THREE.Vector3(x, y, z));
    const v = new THREE.Vector3();
    const fits = (d) => {
      cam.position.copy(center).addScaledVector(dir, d);
      cam.lookAt(center);
      cam.updateMatrixWorld(true);
      cam.updateProjectionMatrix();
      return corners.every((c) => { v.copy(c).project(cam); return Math.abs(v.x) <= 0.97 && v.y <= 0.74 && v.y >= -0.84; });
    };
    let lo = 80; let hi = 4000;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
    fits(hi);
    frameDist = hi;
    cam.near = Math.max(1, hi / 200);
    cam.far = hi * 20;
    cam.updateProjectionMatrix();
    stage.controls.target.copy(center);
    stage.controls.minDistance = 40;
    stage.controls.maxDistance = hi * 2.2;
    stage.controls.maxPolarAngle = Math.PI * 0.47;
    stage.controls.update();
    stage.requestRender();
    emitView();
  }

  // Story camera moves. Selection never moves the camera; only the story and the buttons do.
  let tween = null;
  const stopTween = () => { if (tween) { tween.off(); tween = null; } };
  stage.controls.addEventListener('start', stopTween);
  function flyTo(view, ms = 1100) {
    stopTween();
    const cam = stage.camera; const ctl = stage.controls;
    const [tx, tz] = toXZ(view.lon, view.lat);
    const endTarget = new THREE.Vector3(tx, 0.3, tz);
    const endR = frameDist * view.zoom;
    const endPhi = Math.min(Math.PI * 0.47, (view.tilt * Math.PI) / 180);
    const endTheta = (view.az * Math.PI) / 180;
    const off0 = cam.position.clone().sub(ctl.target);
    const startR = off0.length();
    const startPhi = Math.acos(Math.min(1, Math.max(-1, off0.y / startR)));
    const startTheta = Math.atan2(off0.x, off0.z);
    const startTarget = ctl.target.clone();
    let dTheta = endTheta - startTheta;
    while (dTheta > Math.PI) dTheta -= 2 * Math.PI;
    while (dTheta < -Math.PI) dTheta += 2 * Math.PI;
    const apply = (t) => {
      const e = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
      const r = Math.exp(Math.log(startR) + (Math.log(endR) - Math.log(startR)) * e);
      const phi = startPhi + (endPhi - startPhi) * e;
      const th = startTheta + dTheta * e;
      ctl.target.lerpVectors(startTarget, endTarget, e);
      cam.position.set(ctl.target.x + r * Math.sin(phi) * Math.sin(th), ctl.target.y + r * Math.cos(phi), ctl.target.z + r * Math.sin(phi) * Math.cos(th));
      cam.lookAt(ctl.target);
      ctl.update();
    };
    if (reduced || ms <= 0) { apply(1); stage.requestRender(); emitView(); return; }
    const t0 = performance.now();
    const off = stage.onFrame(() => {
      const t = Math.min(1, (performance.now() - t0) / ms);
      apply(t);
      if (t >= 1) { stopTween(); emitView(); }
    });
    tween = { off };
  }

  const api = {
    root,
    ready: true,
    setMode(m) { st.mode = m; refresh(); },
    setDeep({ yearsAgo, chron }) { st.yearsAgo = yearsAgo; if (chron) st.chron = chron; refresh(); },
    /** loss: the result of lossAt(year); lastLossKm2: the loss on the last USGS date. */
    setRecent({ year, loss, lastLossKm2 }) { st.year = year; st.loss = loss; st.lastLossKm2 = lastLossKm2; refresh(); },
    setSelected(sel) { st.selected = sel; refresh(); },
    setLayers(l) { Object.assign(st.layers, l); refresh(); },
    setSwipe(s) { Object.assign(st.swipe, s); refresh(); },
    setHighlight(h) { st.highlight = { lobes: h.lobes || [], events: h.events || [] }; refresh(); },
    /** Screen position [x, y] of an event marker, or null. For tests and tools. */
    screenOf(id) {
      const m = markers.get(id);
      if (!m || !m.sprite.visible) return null;
      const rect = canvasEl.getBoundingClientRect();
      const v = m.sprite.position.clone().project(stage.camera);
      return [rect.left + ((v.x + 1) / 2) * rect.width, rect.top + ((1 - v.y) / 2) * rect.height];
    },
    /** Return { type, id } for the object under a screen point, or null. */
    pickAt(clientX, clientY) {
      const rect = canvasEl.getBoundingClientRect();
      if (st.mode === 'recent') {
        // Markers and basin names are small, so pick the nearest one within 28 px of the touch (a finger is wider than the dot).
        let best = null; let bestD = 28;
        const v = new THREE.Vector3();
        const test = (sprite, pick) => {
          if (!sprite.visible) return;
          v.copy(sprite.position).project(stage.camera);
          if (v.z > 1) return;
          const px = rect.left + ((v.x + 1) / 2) * rect.width;
          const py = rect.top + ((1 - v.y) / 2) * rect.height;
          const d = Math.hypot(px - clientX, py - clientY);
          if (d < bestD) { bestD = d; best = pick; }
        };
        markers.forEach((m, id) => test(m.sprite, { type: 'event', id }));
        basinLabels.forEach((l, id) => test(l.sprite, { type: 'basin', id }));
        return best;
      }
      const objs = [];
      lobeObjs.forEach((o) => { if (o.mesh.visible) objs.push(o.mesh); });
      const hit = stage.pick(clientX, clientY, objs);
      if (!hit) return null;
      const u = hit.object.userData;
      return u && u.id ? { type: u.kind, id: u.id } : null;
    },
    frame() { stopTween(); fit(stage.camera.aspect > 1.2 ? [0, 0.93, 0.36] : [0, 0.86, 0.5]); },
    topDown() { stopTween(); fit([0, 1, 0.02]); },
    flyTo,
    /** Current view: ground km per screen pixel, azimuth in radians, distance. */
    getView() {
      const d = distanceNow();
      return { kmPerPx: (2 * d * Math.tan((stage.camera.fov * Math.PI) / 360)) / cssH(), azimuth: stage.controls.getAzimuthalAngle(), distance: d };
    },
    onView(fn) { viewSubs.add(fn); return () => viewSubs.delete(fn); },
    /** For tests: counts of things drawn. */
    stats() { return { labels: labels.length, sediment: sediment.counts, texture: [texW, texH], lossLoaded }; },
    dispose() { stopTween(); if (ro) ro.disconnect(); stage.controls.removeEventListener('change', emitView); stage.controls.removeEventListener('start', stopTween); sediment.dispose(); scene.remove(root); },
  };
  refresh();
  return api;
}
