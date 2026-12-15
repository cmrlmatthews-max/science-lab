// earth/map3d.js  the 3D coast map for the Louisiana Coast mode.
// Scene units: 1 unit = 1 kilometer. x = east, y = up, z = south (north is -z).
// The land outline is Reference data (Natural Earth, generalized). Lobes, rivers, and marker places are Schematic.
// The map is flat. There is no elevation data. Vertical size is for looks only.

import { THREE, makeLabelSprite } from '../shared/scene.js';
import { PRESENT_COAST, COAST_BOX } from './coast-geo.js';
import { LOBES, RIVERS, EVENTS } from './coast-data.js';
import { lonLatToKm, squareSide, lobeState } from './time.js';

const LAND_TOP = 1.6;
const WATER_SOUTH_KM = 90; // the water block extends this far south of the data box, to make room for the area scale model
const COLORS = {
  light: { water: 0xc9dfec, waterSide: 0x9fc0d6, land: 0xdedbc8, landSide: 0xb7b39b, river: 0x2f6fa3, outline: 0x5c5a4a, lost: 0xc4491f, grid: 0x8aa6b8 },
  dark: { water: 0x14242f, waterSide: 0x0d1820, land: 0x3d4036, landSide: 0x2a2c25, river: 0x58a6e0, outline: 0x8d9080, lost: 0xff7a5c, grid: 0x2c4352 },
};

const toXZ = (lon, lat) => {
  const [x, y] = lonLatToKm(lon, lat);
  return [x, -y];
};

function ribbon(points, width, y) {
  const pts = points.map(([lon, lat]) => toXZ(lon, lat));
  const pos = [];
  const idx = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    const nx = -dz * (width / 2);
    const nz = dx * (width / 2);
    pos.push(pts[i][0] + nx, y, pts[i][1] + nz, pts[i][0] - nx, y, pts[i][1] - nz);
    if (i < pts.length - 1) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function shapeFrom(ring) {
  return new THREE.Shape(ring.map(([lon, lat]) => new THREE.Vector2(...lonLatToKm(lon, lat))));
}

/** Label that keeps the same size on screen at any zoom. `px` is its height in CSS pixels (set by layoutFixed). */
function fixedLabel(text, px, opts, registry) {
  const sp = makeLabelSprite(text, { height: 5, ...opts });
  sp.material.sizeAttenuation = false;
  sp.userData.aspect = sp.scale.x / sp.scale.y;
  sp.userData.px = px;
  registry.push(sp);
  return sp;
}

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
    g.font = '700 34px -apple-system, "SF Pro Text", system-ui, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 48, 50);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Build the map inside a stage from shared/scene.js.
 * @param {ReturnType<import('../shared/scene.js').createStage>} stage
 * @returns {object} map API
 */
export function createCoastMap(stage) {
  const { scene } = stage;
  const fixed = []; // sprites that keep a constant size on screen
  const root = new THREE.Group();
  scene.add(root);
  const dark = () => !!stage.theme.dark;
  const pal = () => (dark() ? COLORS.dark : COLORS.light);

  const [wx] = toXZ(COAST_BOX.west, 30);
  const [ex] = toXZ(COAST_BOX.east, 30);
  const northZ = toXZ(30, COAST_BOX.north)[1];
  const southZ = toXZ(30, COAST_BOX.south)[1];
  const baseW = ex - wx;
  const baseD = southZ + WATER_SOUTH_KM - northZ;

  // ----- base tile: water block -----
  const waterMat = new THREE.MeshLambertMaterial({ color: pal().water });
  const sideMat = new THREE.MeshLambertMaterial({ color: pal().waterSide });
  const base = new THREE.Mesh(new THREE.BoxGeometry(baseW, 8, baseD), [sideMat, sideMat, waterMat, sideMat, sideMat, sideMat]);
  base.position.set((wx + ex) / 2, -4, northZ + baseD / 2);
  root.add(base);

  // ----- land from the Natural Earth outline -----
  const landMat = new THREE.MeshLambertMaterial({ color: pal().land, transparent: true, opacity: 1 });
  const landSideMat = new THREE.MeshLambertMaterial({ color: pal().landSide, transparent: true, opacity: 1 });
  const landGroup = new THREE.Group();
  for (const poly of PRESENT_COAST) {
    const shape = shapeFrom(poly.outer);
    for (const h of poly.holes) shape.holes.push(shapeFrom(h));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: LAND_TOP, bevelEnabled: false, curveSegments: 1 });
    geo.rotateX(-Math.PI / 2);
    landGroup.add(new THREE.Mesh(geo, [landMat, landSideMat]));
  }
  root.add(landGroup);

  const outlineMat = new THREE.LineBasicMaterial({ color: pal().outline, transparent: true, opacity: 0.85 });
  const outline = new THREE.Group();
  for (const poly of PRESENT_COAST) {
    const pts = poly.outer.map(([lon, lat]) => { const [x, z] = toXZ(lon, lat); return new THREE.Vector3(x, LAND_TOP + 0.05, z); });
    outline.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), outlineMat));
  }
  root.add(outline);

  // ----- delta lobes (Schematic) -----
  const lobeObjs = new Map();
  const lobeGroup = new THREE.Group();
  root.add(lobeGroup);
  for (const l of LOBES) {
    const shape = shapeFrom(l.shape);
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: l.color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = LAND_TOP + 0.4;
    mesh.userData = { kind: 'lobe', id: l.id };
    mesh.renderOrder = 2;
    const pts = l.shape.map(([lon, lat]) => { const [x, z] = toXZ(lon, lat); return new THREE.Vector3(x, LAND_TOP + 0.6, z); });
    const lineMat = new THREE.LineDashedMaterial({ color: l.color, dashSize: 6, gapSize: 4, transparent: true, opacity: 0.95 });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    line.computeLineDistances();
    line.renderOrder = 3;
    const label = fixedLabel(l.name, 13, { fontPx: 30, color: '#ffffff', bg: l.color, border: l.color }, fixed);
    const [lx, lz] = toXZ(l.label[0], l.label[1]);
    label.position.set(lx, LAND_TOP + 6, lz);
    const grp = new THREE.Group();
    grp.add(mesh, line, label);
    lobeGroup.add(grp);
    lobeObjs.set(l.id, { grp, mesh, mat, lineMat, label, lobe: l });
  }

  // ----- rivers (Schematic) -----
  const riverMat = new THREE.MeshBasicMaterial({ color: pal().river, side: THREE.DoubleSide });
  const riverGroup = new THREE.Group();
  riverGroup.add(new THREE.Mesh(ribbon(RIVERS.mississippi, 3.4, LAND_TOP + 0.9), riverMat));
  riverGroup.add(new THREE.Mesh(ribbon(RIVERS.atchafalaya, 3.0, LAND_TOP + 0.9), riverMat));
  riverGroup.add(new THREE.Mesh(ribbon(RIVERS.waxLakeOutlet, 1.8, LAND_TOP + 0.9), riverMat));
  riverGroup.children.forEach((m) => { m.renderOrder = 4; });
  const rl1 = fixedLabel('Mississippi River', 11, { fontPx: 28 }, fixed);
  rl1.position.set(...(() => { const [x, z] = toXZ(-91.12, 30.38); return [x, LAND_TOP + 7, z]; })());
  const rl2 = fixedLabel('Atchafalaya River', 11, { fontPx: 28 }, fixed);
  rl2.position.set(...(() => { const [x, z] = toXZ(-91.78, 30.55); return [x, LAND_TOP + 7, z]; })());
  const riverLabels = new THREE.Group();
  riverLabels.add(rl1, rl2);
  riverGroup.add(riverLabels);
  root.add(riverGroup);

  // ----- area scale model: land lost since 1932, drawn as a square to the same scale as the map -----
  const squareGroup = new THREE.Group();
  const squareAnchor = (() => { const [x, z] = toXZ(-93.7, 29.4); return { x, z }; })();
  const lostMat = new THREE.MeshBasicMaterial({ color: pal().lost, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const lostMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lostMat);
  lostMesh.position.y = 0.5;
  const lostEdge = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => new THREE.Vector3(a - 0.5, 0, b - 0.5))),
    new THREE.LineBasicMaterial({ color: pal().lost }),
  );
  lostEdge.position.y = 0.7;
  const projEdge = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => new THREE.Vector3(a - 0.5, 0, b - 0.5))),
    new THREE.LineDashedMaterial({ color: pal().lost, dashSize: 4, gapSize: 3 }),
  );
  projEdge.position.y = 0.7;
  const sqLabel = fixedLabel('Land lost since 1932', 12, { fontPx: 28, color: '#ffffff', bg: '#a6391a', border: '#a6391a' }, fixed);
  squareGroup.add(lostMesh, lostEdge, projEdge, sqLabel);
  root.add(squareGroup);

  // ----- event markers (Schematic places) -----
  const markerGroup = new THREE.Group();
  root.add(markerGroup);
  const markers = new Map();
  for (const e of EVENTS) {
    const term = e.status === 'Terminated';
    const yy = String(e.year).slice(2);
    const base = term ? '#b3261e' : '#1f5fa8';
    const texN = dotTexture(base, '#ffffff', null, yy);
    const mat = new THREE.SpriteMaterial({ map: texN, depthTest: false, depthWrite: false, sizeAttenuation: false, transparent: true });
    const s = new THREE.Sprite(mat);
    s.userData.aspect = 1; s.userData.px = 18; fixed.push(s);
    const [x, z] = toXZ(e.pos[0], e.pos[1]);
    s.position.set(x, LAND_TOP + 5, z);
    s.renderOrder = 30;
    Object.assign(s.userData, { kind: 'event', id: e.id });
    markerGroup.add(s);
    markers.set(e.id, { sprite: s, mat, term, texN, texSel: dotTexture(base, '#ffffff', '#ffd23f', yy) });
  }

  // ----- grid lines for scale: every 100 km -----
  const gridGroup = new THREE.Group();
  const gridMat = new THREE.LineBasicMaterial({ color: pal().grid, transparent: true, opacity: 0.55 });
  const bar = (len) => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(len, 0, 0)]);
    return new THREE.Line(g, gridMat);
  };
  const scaleBar = bar(100);
  scaleBar.position.set(ex - 130, LAND_TOP + 0.3, southZ - 18);
  const scaleLabel = fixedLabel('100 km', 11, { fontPx: 26 }, fixed);
  scaleLabel.position.set(ex - 80, LAND_TOP + 5, southZ - 28);
  gridGroup.add(scaleBar, scaleLabel);
  root.add(gridGroup);

  // ----- state -----
  const st = { mode: 'recent', yearsAgo: 7500, chron: 'roberts', year: 1932, selected: null, layers: { river: true, riverDeep: false, labels: true } };

  function applyTheme() {
    const p = pal();
    waterMat.color.setHex(p.water);
    sideMat.color.setHex(p.waterSide);
    landMat.color.setHex(p.land);
    landSideMat.color.setHex(p.landSide);
    outlineMat.color.setHex(p.outline);
    riverMat.color.setHex(p.river);
    lostMat.color.setHex(p.lost);
    lostEdge.material.color.setHex(p.lost);
    projEdge.material.color.setHex(p.lost);
    gridMat.color.setHex(p.grid);
    stage.requestRender();
  }
  stage.onTheme(applyTheme);

  function layoutFixed() {
    const hpx = stage.renderer.domElement.clientHeight || 400;
    const k = (2 * Math.tan((stage.camera.fov * Math.PI) / 360)) / hpx;
    for (const sp of fixed) { const h = sp.userData.px * k; sp.scale.set(h * sp.userData.aspect, h, 1); }
    stage.requestRender();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(layoutFixed) : null;
  if (ro) ro.observe(stage.renderer.domElement);

  function refresh() {
    const deep = st.mode === 'deep';
    // Land is the present coast. In deep time it is only a reference, so it is dimmed.
    landMat.opacity = deep ? 0.45 : 1;
    landSideMat.opacity = deep ? 0.45 : 1;
    outlineMat.opacity = deep ? 0.95 : 0.85;
    lobeGroup.visible = deep;
    squareGroup.visible = !deep;
    markerGroup.visible = !deep;
    const showRiver = deep ? st.layers.riverDeep : st.layers.river;
    riverGroup.visible = showRiver;
    riverLabels.visible = st.layers.labels && showRiver;
    gridGroup.visible = true;
    for (const o of lobeObjs.values()) {
      const s = lobeState(o.lobe, st.yearsAgo, st.chron);
      const sel = st.selected && st.selected.type === 'lobe' && st.selected.id === o.lobe.id;
      o.grp.visible = s.state === 'active' || s.state === 'abandoned';
      o.mesh.visible = o.grp.visible;
      const alpha = s.state === 'active' ? (s.possible ? 0.38 : 0.66) : 0.2;
      o.mat.opacity = sel ? Math.min(0.9, alpha + 0.2) : alpha;
      o.lineMat.opacity = s.state === 'abandoned' ? 0.55 : 0.95;
      o.label.visible = st.layers.labels && o.grp.visible;
    }
    if (!deep) {
      // Area scale model.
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
      const cx = squareAnchor.x + sTot / 2;
      const cz = squareAnchor.z + sTot / 2;
      // Anchor the top-left corner so the solid square sits inside the dashed one.
      const place = (obj, side) => obj.position.set(squareAnchor.x + side / 2, obj.position.y, squareAnchor.z + side / 2);
      place(lostMesh, sNow); place(lostEdge, sNow); place(projEdge, sTot);
      sqLabel.position.set(cx, LAND_TOP + 6, squareAnchor.z - 8);
      sqLabel.visible = st.layers.labels;
      for (const e of EVENTS) {
        const m = markers.get(e.id);
        const on = e.year <= st.year;
        m.sprite.visible = on;
        const sel = st.selected && st.selected.type === 'event' && st.selected.id === e.id;
        m.mat.map = sel ? m.texSel : m.texN;
        m.sprite.userData.px = sel ? 26 : 18;
        m.mat.needsUpdate = true;
      }
    }
    layoutFixed();
  }

  // Tight fit: find the nearest camera distance at which every corner of the box is inside the view.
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
    cam.near = Math.max(1, hi / 200);
    cam.far = hi * 20;
    cam.updateProjectionMatrix();
    stage.controls.target.copy(center);
    stage.controls.minDistance = 100;
    stage.controls.maxDistance = hi * 2.2;
    stage.controls.maxPolarAngle = Math.PI * 0.47;
    stage.controls.update();
    stage.requestRender();
  }
  const frameBox = new THREE.Box3(new THREE.Vector3(-270, -4, -128), new THREE.Vector3(270, 6, 215));
  const api = {
    root,
    setMode(m) { st.mode = m; refresh(); },
    setDeep({ yearsAgo, chron }) { st.yearsAgo = yearsAgo; if (chron) st.chron = chron; refresh(); },
    /** loss: the result of lossAt(year); lastLossKm2: the loss on the last USGS date. */
    setRecent({ year, loss, lastLossKm2 }) { st.year = year; st.loss = loss; st.lastLossKm2 = lastLossKm2; refresh(); },
    setSelected(sel) { st.selected = sel; refresh(); },
    setLayers(l) { Object.assign(st.layers, l); refresh(); },
    /** Return { type, id } for the object under a screen point, or null. */
    /** Screen position [x, y] of an event marker, or null. For tests and tools. */
    screenOf(id) {
      const m = markers.get(id);
      if (!m || !m.sprite.visible) return null;
      const rect = stage.renderer.domElement.getBoundingClientRect();
      const v = m.sprite.position.clone().project(stage.camera);
      return [rect.left + ((v.x + 1) / 2) * rect.width, rect.top + ((1 - v.y) / 2) * rect.height];
    },
    pickAt(clientX, clientY) {
      if (st.mode === 'recent') {
        // Markers are small, so pick the nearest one within 28 px of the touch (a finger is wider than the dot).
        const rect = stage.renderer.domElement.getBoundingClientRect();
        let best = null;
        let bestD = 28;
        const v = new THREE.Vector3();
        markers.forEach((m, id) => {
          if (!m.sprite.visible) return;
          v.copy(m.sprite.position).project(stage.camera);
          if (v.z > 1) return;
          const px = rect.left + ((v.x + 1) / 2) * rect.width;
          const py = rect.top + ((1 - v.y) / 2) * rect.height;
          const d = Math.hypot(px - clientX, py - clientY);
          if (d < bestD) { bestD = d; best = id; }
        });
        return best ? { type: 'event', id: best } : null;
      }
      const objs = [];
      lobeObjs.forEach((o) => { if (o.mesh.visible) objs.push(o.mesh); });
      const hit = stage.pick(clientX, clientY, objs);
      if (!hit) return null;
      const u = hit.object.userData;
      return u && u.id ? { type: u.kind, id: u.id } : null;
    },
    frame() { fit(stage.camera.aspect > 1.2 ? [0, 0.93, 0.36] : [0, 0.86, 0.5]); },
    topDown() { fit([0, 1, 0.02]); },
    dispose() { if (ro) ro.disconnect(); scene.remove(root); },
  };
  refresh();
  return api;
}
