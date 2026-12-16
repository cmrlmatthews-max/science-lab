// earth/particles.js  sediment particles for Deep time. SCHEMATIC.
// Particles flow down a path to the lobe that is being built and settle there. Settled points build a fan from the river mouth outward
// as the lobe ages. Abandoned lobes fade and sink. With reduced motion there is no flow: static arrows mark the active paths instead.
// Points are drawn with one THREE.Points object per layer (one draw call each). The flow layer is moved on the CPU, a few hundred to a few thousand points.

import { THREE } from '../shared/scene.js';

const SINK_KM = 0.9;      // how far a settled point sinks when its lobe is abandoned (scene units, km; for looks)
const SINK_YEARS = 1500;  // years for the sink and fade to finish (drawn for looks; not a measured rate)

function inPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]; const [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * @param {object} o
 * @param {THREE.Group} o.root
 * @param {Array<{id:string, poly:number[][], path:number[][], apex:number[]}>} o.lobes poly and path are in scene km as [x, z]
 * @param {(x:number, z:number) => number} o.surfaceY height of the map surface in scene units
 * @param {{flow:number, fan:number}} o.budget
 * @param {boolean} o.reduced prefers-reduced-motion
 * @param {object} o.stage the stage from shared/scene.js
 */
export function createSediment({ root, lobes, surfaceY, budget, reduced, stage }) {
  const n = lobes.length;
  const group = new THREE.Group();
  group.visible = false;
  root.add(group);
  const color = new THREE.Color('#7a4a1f');
  const rand = seeded(7500);

  // ----- path tables -----
  const paths = lobes.map((l) => {
    const pts = l.path;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, cum, len: cum[cum.length - 1] };
  });
  function atDistance(pi, s, out) {
    const P = paths[pi];
    const d = Math.min(P.len, Math.max(0, s));
    let lo = 0; let hi = P.cum.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (P.cum[mid] <= d) lo = mid; else hi = mid; }
    const a = P.pts[lo]; const b = P.pts[hi];
    const seg = P.cum[hi] - P.cum[lo] || 1;
    const t = (d - P.cum[lo]) / seg;
    out.x = a[0] + (b[0] - a[0]) * t;
    out.z = a[1] + (b[1] - a[1]) * t;
    out.dx = (b[0] - a[0]) / seg;
    out.dz = (b[1] - a[1]) / seg;
  }

  // ----- settled fan (static points, shown by progress) -----
  const perLobe = Math.max(60, Math.floor(budget.fan / n));
  const fanN = perLobe * n;
  const fPos = new Float32Array(fanN * 3);
  const fLobe = new Float32Array(fanN);
  const fU = new Float32Array(fanN);
  lobes.forEach((l, li) => {
    const xs = l.poly.map((p) => p[0]); const zs = l.poly.map((p) => p[1]);
    const x0 = Math.min(...xs); const x1 = Math.max(...xs); const z0 = Math.min(...zs); const z1 = Math.max(...zs);
    const pts = [];
    let guard = 0;
    while (pts.length < perLobe && guard++ < perLobe * 80) {
      const x = x0 + rand() * (x1 - x0); const z = z0 + rand() * (z1 - z0);
      if (inPoly(x, z, l.poly)) pts.push([x, z]);
    }
    const dist = pts.map(([x, z]) => Math.hypot(x - l.apex[0], z - l.apex[1]));
    const maxD = Math.max(...dist, 1);
    pts.forEach(([x, z], k) => {
      const i = li * perLobe + k;
      fPos[i * 3] = x; fPos[i * 3 + 1] = surfaceY(x, z) + 0.5; fPos[i * 3 + 2] = z;
      fLobe[i] = li;
      fU[i] = Math.min(1, dist[k] / maxD * 0.8 + rand() * 0.2);
    });
  });
  const uProg = new Float32Array(n);
  const uSink = new Float32Array(n);
  const uAlpha = new Float32Array(n);
  const common = { transparent: true, depthWrite: false };
  const fanMat = new THREE.ShaderMaterial({
    ...common,
    uniforms: { uProg: { value: uProg }, uSink: { value: uSink }, uAlpha: { value: uAlpha }, uColor: { value: color }, uSize: { value: 3 }, uPx: { value: 1 } },
    vertexShader: `
      uniform float uProg[${n}]; uniform float uSink[${n}]; uniform float uAlpha[${n}]; uniform float uSize; uniform float uPx;
      attribute float aLobe; attribute float aU; varying float vA;
      void main() {
        int l = int(aLobe + 0.5);
        float on = step(aU, uProg[l]);
        vA = on * uAlpha[l] * (1.0 - 0.9 * uSink[l]);
        vec3 p = position; p.y -= uSink[l] * ${SINK_KM.toFixed(2)};
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * uPx * on;
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA;
      void main() {
        vec2 c = gl_PointCoord - 0.5; float r = length(c);
        if (r > 0.5 || vA < 0.02) discard;
        gl_FragColor = vec4(uColor, vA * smoothstep(0.5, 0.2, r));
        #include <colorspace_fragment>
      }`,
  });
  const fanGeo = new THREE.BufferGeometry();
  fanGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  fanGeo.setAttribute('aLobe', new THREE.BufferAttribute(fLobe, 1));
  fanGeo.setAttribute('aU', new THREE.BufferAttribute(fU, 1));
  const fan = new THREE.Points(fanGeo, fanMat);
  fan.frustumCulled = false;
  fan.renderOrder = 6;
  group.add(fan);

  // ----- flowing particles -----
  const N = reduced ? 0 : budget.flow;
  const flowPos = new Float32Array(N * 3);
  const flowA = new Float32Array(N);
  const pT = new Float32Array(N);       // progress 0..1 along the path
  const pSpd = new Float32Array(N);     // speed factor
  const pOff = new Float32Array(N);     // lateral offset factor -1..1
  const pLobe = new Int16Array(N).fill(-1);
  const pRate = new Float32Array(N);
  for (let i = 0; i < N; i++) { pT[i] = rand(); pSpd[i] = 0.75 + rand() * 0.5; pOff[i] = rand() * 2 - 1; }
  const flowGeo = new THREE.BufferGeometry();
  flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3).setUsage(THREE.DynamicDrawUsage));
  flowGeo.setAttribute('aA', new THREE.BufferAttribute(flowA, 1).setUsage(THREE.DynamicDrawUsage));
  const flowMat = new THREE.ShaderMaterial({
    ...common,
    uniforms: { uColor: { value: color }, uSize: { value: 3.6 }, uPx: { value: 1 } },
    vertexShader: `
      uniform float uSize; uniform float uPx; attribute float aA; varying float vA;
      void main() { vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize * uPx * step(0.01, aA); }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA;
      void main() {
        vec2 c = gl_PointCoord - 0.5; float r = length(c);
        if (r > 0.5 || vA < 0.02) discard;
        gl_FragColor = vec4(uColor, vA * smoothstep(0.5, 0.15, r));
        #include <colorspace_fragment>
      }`,
  });
  const flow = new THREE.Points(flowGeo, flowMat);
  flow.frustumCulled = false;
  flow.renderOrder = 7;
  flow.visible = N > 0;
  group.add(flow);

  // ----- static arrows (reduced motion) -----
  const arrows = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }));
  arrows.renderOrder = 7;
  arrows.frustumCulled = false;
  group.add(arrows);

  let active = []; // [{ li, w }]
  let off = null;
  const tmp = { x: 0, z: 0, dx: 0, dz: 0 };
  let acc = 0;
  const STEP = 1 / 30;

  function rebuildArrows() {
    const v = [];
    for (const { li } of active) {
      const L = paths[li].len;
      const every = 28;
      for (let s = every * 0.6; s < L - 6; s += every) {
        atDistance(li, s, tmp);
        const y = surfaceY(tmp.x, tmp.z) + 0.8;
        const hx = tmp.dx; const hz = tmp.dz; const len = 6;
        const ang = 0.5;
        const c = Math.cos(ang); const sn = Math.sin(ang);
        const bx = -hx * len; const bz = -hz * len;
        v.push(tmp.x, y, tmp.z, tmp.x + bx * c - bz * sn, y, tmp.z + bx * sn + bz * c);
        v.push(tmp.x, y, tmp.z, tmp.x + bx * c + bz * sn, y, tmp.z - bx * sn + bz * c);
        v.push(tmp.x, y, tmp.z, tmp.x - hx * 12, y, tmp.z - hz * 12);
      }
    }
    arrows.geometry.dispose();
    arrows.geometry = new THREE.BufferGeometry();
    arrows.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    arrows.visible = v.length > 0;
  }

  function stepFlow(dt) {
    for (let i = 0; i < N; i++) {
      const li = pLobe[i];
      if (li < 0) { flowA[i] = 0; continue; }
      const L = paths[li].len;
      pT[i] += (dt * 42 * pSpd[i]) / L; // about 42 km per second along the path, for looks
      if (pT[i] >= 1) pT[i] -= 1;
      const t = pT[i];
      atDistance(li, t * L, tmp);
      const lat = pOff[i] * (0.4 + 3.2 * t * t);
      const x = tmp.x - tmp.dz * lat;
      const z = tmp.z + tmp.dx * lat;
      flowPos[i * 3] = x;
      flowPos[i * 3 + 1] = surfaceY(x, z) + 0.9 - t * t * 0.35;
      flowPos[i * 3 + 2] = z;
      const edge = Math.min(1, t * 12) * (1 - smooth(0.9, 1, t));
      flowA[i] = pRate[i] * edge;
    }
    flowGeo.attributes.position.needsUpdate = true;
    flowGeo.attributes.aA.needsUpdate = true;
  }
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function onFrame(dt) {
    acc += dt;
    if (acc < STEP) return;
    stepFlow(acc);
    acc = 0;
  }

  function subscribe(on) {
    if (on && !off && !reduced) off = stage.onFrame(onFrame);
    else if (!on && off) { off(); off = null; }
  }

  const api = {
    group,
    /** Number of points drawn per layer, for tests and tuning. */
    counts: { flow: N, fan: fanN },
    /**
     * @param {object} s
     * @param {boolean} s.visible true in Deep time
     * @param {Array<{state:string, possible:boolean, progress:number, sinceEnd:number}>} s.lobes one entry per lobe, in order
     * @param {string} s.color CSS color for the points
     * @param {number} s.pixelRatio
     */
    set({ visible, lobes: ls, color: css, pixelRatio }) {
      group.visible = !!visible;
      color.set(css);
      fanMat.uniforms.uPx.value = pixelRatio;
      flowMat.uniforms.uPx.value = pixelRatio;
      const act = [];
      ls.forEach((s, i) => {
        const isActive = s.state === 'active';
        const isOld = s.state === 'abandoned';
        uProg[i] = s.state === 'hidden' || s.state === 'nodata' ? 0 : isOld ? 1 : s.progress;
        uSink[i] = isOld ? Math.min(1, Math.max(0, s.sinceEnd / SINK_YEARS)) : 0;
        uAlpha[i] = isActive ? (s.possible ? 0.5 : 0.95) : isOld ? 0.8 : 0;
        if (isActive) act.push({ li: i, w: s.possible ? 0.5 : 1 });
      });
      const same = act.length === active.length && act.every((a, k) => a.li === active[k].li);
      if (!same) {
        active = act;
        for (let i = 0; i < N; i++) {
          if (!act.length) { pLobe[i] = -1; continue; }
          const a = act[i % act.length];
          pLobe[i] = a.li; pRate[i] = a.w * 0.95;
        }
        rebuildArrows();
      }
      arrows.visible = !!visible && reduced && active.length > 0;
      flow.visible = !!visible && N > 0 && active.length > 0;
      if (arrows.material) arrows.material.color.copy(color);
      subscribe(!!visible && active.length > 0 && !reduced);
      stage.requestRender();
    },
    dispose() {
      subscribe(false);
      root.remove(group);
      fanGeo.dispose(); flowGeo.dispose(); fanMat.dispose(); flowMat.dispose(); arrows.geometry.dispose(); arrows.material.dispose();
    },
  };
  return api;
}
