#!/usr/bin/env node
/*
 * Builds js/models/people-data.js: the adult body shapes used by the performer
 * models. The base mesh, morph targets, skeleton and weights come from
 * MakeHuman / MPFB, whose assets are released as CC0 (see
 * vendor/LICENSE-makehuman.txt). No MakeHuman code is used.
 *
 *   git clone --depth 1 https://github.com/makehumancommunity/mpfb2
 *   node tools/build-people.js mpfb2/src/mpfb/data
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SRC = process.argv[2];
if (!SRC) {
  console.error('usage: node tools/build-people.js <mpfb2>/src/mpfb/data');
  process.exit(1);
}
const OUT = path.join(__dirname, '..', 'js', 'models', 'people-data.js');
const TARGET_VERTS = 9850; // body vertices kept after thinning (the whole head is kept)
const INCH = 3.93701; // the mesh is in decimetres
const STEP = 0.003; // inches per stored unit (16-bit)

/* ------------------------------------------------------------- source */

const lines = fs.readFileSync(path.join(SRC, '3dobjs/base.obj'), 'utf8').split('\n');
const BASE = [];
const FACES = {};
let group = null;
for (const l of lines) {
  if (l.startsWith('v ')) BASE.push(l.slice(2).trim().split(/\s+/).map(Number));
  else if (l.startsWith('g ')) group = l.slice(2).trim();
  else if (l.startsWith('f ')) (FACES[group] = FACES[group] || []).push(l.slice(2).trim().split(/\s+/).map((s) => +s.split('/')[0] - 1));
}
const vertsOf = (name) => [...new Set((FACES[name] || []).flat())].sort((a, b) => a - b);

const targetCache = new Map();
function target(name) {
  if (targetCache.has(name)) return targetCache.get(name);
  const file = path.join(SRC, 'targets', name + '.target.gz');
  const out = [];
  if (fs.existsSync(file)) {
    for (const l of zlib.gunzipSync(fs.readFileSync(file)).toString().split('\n')) {
      if (!l || l[0] === '#') continue;
      out.push(l.trim().split(/\s+/).map(Number));
    }
  }
  targetCache.set(name, out);
  return out;
}
function addTarget(P, name, w) {
  if (w < 1e-4) return;
  for (const [i, x, y, z] of target(name)) {
    P[i][0] += x * w;
    P[i][1] += y * w;
    P[i][2] += z * w;
  }
}

/* -------------------------------------------------------- body shapes */

// gender 0 woman to 1 man; age 0.5 young (about 25) to 1 old (about 90);
// muscle, weight, height and proportions 0.5 = average; tall is the final
// standing height in inches. Adults only: age never goes below 0.5, where
// MakeHuman's child shapes start to blend in.
const BODIES = {
  'm-avg': { gender: 1, age: 0.52, muscle: 0.58, weight: 0.5, height: 0.56, prop: 0.65, tall: 70, race: { caucasian: 1 }, teeth: true },
  'm-ath': { gender: 1, age: 0.5, muscle: 0.82, weight: 0.52, height: 0.62, prop: 0.7, tall: 72.5, race: { african: 1 } },
  'm-slim': { gender: 1, age: 0.52, muscle: 0.45, weight: 0.3, height: 0.45, prop: 0.6, tall: 68, race: { asian: 1 } },
  'm-big': { gender: 1, age: 0.64, muscle: 0.55, weight: 0.86, height: 0.55, prop: 0.45, tall: 71, race: { caucasian: 0.7, african: 0.3 } },
  'm-old': { gender: 1, age: 0.82, muscle: 0.45, weight: 0.56, height: 0.46, prop: 0.5, tall: 68.5, race: { caucasian: 1 } },
  'f-avg': { gender: 0, age: 0.5, muscle: 0.52, weight: 0.48, height: 0.52, prop: 0.7, cup: 0.45, firm: 0.7, tall: 65, race: { caucasian: 1 } },
  'f-ath': { gender: 0, age: 0.5, muscle: 0.66, weight: 0.5, height: 0.56, prop: 0.75, cup: 0.45, firm: 0.75, tall: 67, race: { african: 1 } },
  'f-slim': { gender: 0, age: 0.52, muscle: 0.46, weight: 0.36, height: 0.44, prop: 0.65, cup: 0.35, firm: 0.7, tall: 63.5, race: { asian: 1 } },
  'f-plus': { gender: 0, age: 0.6, muscle: 0.46, weight: 0.88, height: 0.5, prop: 0.5, cup: 0.6, firm: 0.55, tall: 65, race: { caucasian: 0.5, african: 0.5 } },
  'f-old': { gender: 0, age: 0.82, muscle: 0.42, weight: 0.55, height: 0.44, prop: 0.5, cup: 0.5, firm: 0.5, tall: 63, race: { caucasian: 1 } },
  'n-avg': { gender: 0.5, age: 0.5, muscle: 0.52, weight: 0.45, height: 0.52, prop: 0.65, cup: 0.25, firm: 0.7, tall: 66.5, race: { caucasian: 0.5, asian: 0.5 } },
};

// the two ends of a slider either side of the middle
const three = (v, lo, mid, hi) => (v < 0.5 ? { [lo]: 1 - v * 2, [mid]: v * 2 } : { [mid]: 1 - (v - 0.5) * 2, [hi]: (v - 0.5) * 2 });

function shape(r) {
  if (r.age < 0.5) throw new Error('adults only');
  const P = BASE.map((v) => v.slice());
  const G = { female: 1 - r.gender, male: r.gender };
  const A = { young: 1 - (r.age - 0.5) * 2, old: (r.age - 0.5) * 2 };
  const M = three(r.muscle, 'minmuscle', 'averagemuscle', 'maxmuscle');
  const W = three(r.weight, 'minweight', 'averageweight', 'maxweight');
  const races = Object.entries(r.race);
  const total = races.reduce((s, [, w]) => s + w, 0);
  for (const [g, wg] of Object.entries(G))
    for (const [a, wa] of Object.entries(A)) {
      for (const [race, wr] of races) addTarget(P, `macrodetails/${race}-${g}-${a}`, (wr / total) * wg * wa);
      for (const [m, wm] of Object.entries(M))
        for (const [w, ww] of Object.entries(W)) {
          const k = wg * wa * wm * ww;
          if (k < 1e-4) continue;
          const base = `${g}-${a}-${m}-${w}`;
          addTarget(P, `macrodetails/universal-${base}`, k);
          const h = r.height;
          addTarget(P, `macrodetails/height/${base}-${h > 0.5 ? 'maxheight' : 'minheight'}`, k * Math.abs(h - 0.5) * 2);
          const pr = r.prop;
          addTarget(P, `macrodetails/proportions/${base}-${pr > 0.5 ? 'idealproportions' : 'uncommonproportions'}`, k * Math.abs(pr - 0.5) * 2);
          if (g === 'female' && r.cup != null) {
            for (const [c, wc] of Object.entries(three(r.cup, 'mincup', 'averagecup', 'maxcup')))
              for (const [f, wf] of Object.entries(three(r.firm, 'minfirmness', 'averagefirmness', 'maxfirmness')))
                addTarget(P, `breast/${base}-${c}-${f}`, k * wc * wf);
          }
        }
    }
  return P;
}

// a face expression for one body, as offsets from its neutral shape
function expression(r, name, amount) {
  const d = new Map();
  const races = Object.entries(r.race);
  const total = races.reduce((s, [, w]) => s + w, 0);
  for (const [race, wr] of races) {
    for (const [i, x, y, z] of target(`expression/units/${race}/${name}`)) {
      const o = d.get(i) || [0, 0, 0];
      const k = (amount * wr) / total;
      o[0] += x * k;
      o[1] += y * k;
      o[2] += z * k;
      d.set(i, o);
    }
  }
  return d;
}

/* ----------------------------------------------------------- skeleton */

const RIG = JSON.parse(fs.readFileSync(path.join(SRC, 'rigs/standard/rig.game_engine.json')));
const BONES = ['Root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'];
for (const s of ['l', 'r']) {
  BONES.push(`clavicle_${s}`, `upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`);
  for (const f of ['thumb', 'index', 'middle', 'ring', 'pinky']) for (const n of ['01', '02', '03']) BONES.push(`${f}_${n}_${s}`);
  BONES.push(`thigh_${s}`, `calf_${s}`, `foot_${s}`, `ball_${s}`);
}
BONES.forEach((b) => {
  if (!RIG[b]) throw new Error('missing bone ' + b);
});

function jointAt(P, spec) {
  const ids = spec.strategy === 'MEAN' ? spec.vertex_indices : vertsOf(spec.cube_name);
  const c = [0, 0, 0];
  ids.forEach((i) => P[i].forEach((v, k) => (c[k] += v / ids.length)));
  return c;
}
const center = (P, name) => jointAt(P, { strategy: 'CUBE', cube_name: name });

const WEIGHTS = JSON.parse(fs.readFileSync(path.join(SRC, 'rigs/standard/weights.game_engine.json'))).weights;
const vertWeights = [];
BONES.forEach((b, bi) => {
  for (const [v, w] of WEIGHTS[b] || []) (vertWeights[v] = vertWeights[v] || []).push([bi, w]);
});
function top4(v) {
  const list = (vertWeights[v] || [[BONES.indexOf('head'), 1]]).slice().sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = list.reduce((s, [, w]) => s + w, 0) || 1;
  const out = [];
  for (let i = 0; i < 4; i++) out.push(list[i] ? [list[i][0], list[i][1] / sum] : [0, 0]);
  return out;
}

/* ----------------------------------------------------------- thinning */

// Quadric half-edge collapse, run once on the reference body. Because it only
// removes vertices, every other body uses the same kept list and triangles.
function thin(P, tris, keepWeight, target) {
  const n = P.length;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = (a) => Math.sqrt(dot(a, a));
  const T = tris.map((t) => t.slice());
  const alive = new Uint8Array(T.length).fill(1);
  const vt = Array.from({ length: n }, () => new Set());
  T.forEach((t, i) => t.forEach((v) => vt[v].add(i)));
  const Q = Array.from({ length: n }, () => new Float64Array(10));
  const addPlane = (q, a, b, c, d, w) => {
    q[0] += w * a * a; q[1] += w * a * b; q[2] += w * a * c; q[3] += w * a * d;
    q[4] += w * b * b; q[5] += w * b * c; q[6] += w * b * d;
    q[7] += w * c * c; q[8] += w * c * d; q[9] += w * d * d;
  };
  const edgeCount = new Map();
  const ek = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a);
  T.forEach((t) => {
    for (let k = 0; k < 3; k++) edgeCount.set(ek(t[k], t[(k + 1) % 3]), (edgeCount.get(ek(t[k], t[(k + 1) % 3])) || 0) + 1);
  });
  T.forEach((t) => {
    const [a, b, c] = t.map((v) => P[v]);
    let nr = cross(sub(b, a), sub(c, a));
    const area = len(nr) / 2;
    if (area < 1e-12) return;
    nr = nr.map((x) => x / (2 * area));
    const d = -dot(nr, a);
    t.forEach((v) => addPlane(Q[v], nr[0], nr[1], nr[2], d, area));
    // hold open edges (eye sockets, lips) in place
    for (let k = 0; k < 3; k++) {
      const u = t[k], v = t[(k + 1) % 3];
      if (edgeCount.get(ek(u, v)) !== 1) continue;
      const e = sub(P[v], P[u]);
      let m = cross(e, nr);
      const l = len(m);
      if (l < 1e-12) continue;
      m = m.map((x) => x / l);
      const dd = -dot(m, P[u]);
      [u, v].forEach((w) => addPlane(Q[w], m[0], m[1], m[2], dd, len(e) * len(e) * 4));
    }
  });
  const evalQ = (q, p) => {
    const [x, y, z] = p;
    return q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  };
  const version = new Int32Array(n);
  const gone = new Uint8Array(n);
  const neighbours = (v) => {
    const s = new Set();
    vt[v].forEach((ti) => T[ti].forEach((w) => w !== v && s.add(w)));
    return s;
  };
  // a small binary heap of [cost, u, v, versionU, versionV]
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  const cost = (u, v) => {
    const q = new Float64Array(10);
    for (let i = 0; i < 10; i++) q[i] = Q[u][i] + Q[v][i];
    // the edge length term stops long thin triangles in flat areas
    const e = sub(P[u], P[v]);
    return (evalQ(q, P[v]) + 1e-6 * dot(e, e)) * keepWeight[u];
  };
  const offer = (u) => neighbours(u).forEach((v) => push([cost(u, v), u, v, version[u], version[v]]));
  let count = 0;
  for (let v = 0; v < n; v++) if (vt[v].size) count++;
  for (let v = 0; v < n; v++) if (vt[v].size) offer(v);
  while (count > target && heap.length) {
    const [, u, v, vu, vv] = pop();
    if (gone[u] || gone[v] || version[u] !== vu || version[v] !== vv) continue;
    // the two shared neighbours must be exactly the triangle corners on the edge
    const nu = neighbours(u), nv = neighbours(v);
    if (!nu.has(v)) continue;
    const shared = [...nu].filter((x) => nv.has(x));
    const wings = new Set();
    vt[u].forEach((ti) => {
      const t = T[ti];
      if (t.includes(v)) t.forEach((w) => w !== u && w !== v && wings.add(w));
    });
    if (shared.length !== wings.size) continue;
    // no flipped or collapsed triangles
    let ok = true;
    for (const ti of vt[u]) {
      const t = T[ti];
      if (t.includes(v)) continue;
      const before = cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]]));
      const t2 = t.map((w) => (w === u ? v : w));
      const after = cross(sub(P[t2[1]], P[t2[0]]), sub(P[t2[2]], P[t2[0]]));
      const la = len(before), lb = len(after);
      if (lb < 1e-10 || dot(before, after) / (la * lb || 1) < 0.35) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    for (const ti of [...vt[u]]) {
      const t = T[ti];
      if (t.includes(v)) {
        alive[ti] = 0;
        t.forEach((w) => vt[w].delete(ti));
      } else {
        T[ti] = t.map((w) => (w === u ? v : w));
        vt[u].delete(ti);
        vt[v].add(ti);
      }
    }
    for (let i = 0; i < 10; i++) Q[v][i] += Q[u][i];
    gone[u] = 1;
    count--;
    version[v]++;
    neighbours(v).forEach((w) => version[w]++);
    offer(v);
    neighbours(v).forEach((w) => offer(w));
  }
  return T.filter((t, i) => alive[i]);
}

/* -------------------------------------------------------------- build */

const bodyVerts = vertsOf('body');
const ref = shape(BODIES['m-avg']);
const quadTris = [];
for (const f of FACES.body) {
  const d = (a, b) => Math.hypot(...[0, 1, 2].map((k) => ref[a][k] - ref[b][k]));
  const [a, b, c, e] = f;
  if (d(a, c) <= d(b, e)) quadTris.push([a, b, c], [a, c, e]);
  else quadTris.push([a, b, e], [b, c, e]);
}

// lips: the vertices the lip volume morphs move most
function maskFrom(names, cut) {
  const m = new Map();
  names.forEach((nm) => target(nm).forEach(([i, x, y, z]) => m.set(i, Math.max(m.get(i) || 0, Math.hypot(x, y, z)))));
  const top = Math.max(...m.values());
  return new Set([...m.entries()].filter(([, v]) => v > top * cut).map(([i]) => i));
}
const lips = maskFrom(['mouth/mouth-upperlip-volume-incr', 'mouth/mouth-lowerlip-volume-incr'], 0.3);
const ears = maskFrom(['ears/l-ear-scale-incr', 'ears/r-ear-scale-incr'], 0.15);

// how hard to hold on to each vertex while thinning
const keep = new Float64Array(BASE.length).fill(1);
{
  const eyes = [center(ref, 'joint-l-eye'), center(ref, 'joint-r-eye')];
  const mouth = center(ref, 'joint-mouth');
  const head = center(ref, 'joint-head');
  const near = (p, q, r) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < r;
  const joints = ['joint-l-shoulder', 'joint-r-shoulder', 'joint-l-elbow', 'joint-r-elbow', 'joint-l-knee', 'joint-r-knee', 'joint-l-upper-leg', 'joint-r-upper-leg', 'joint-l-ankle', 'joint-r-ankle'].map((j) => center(ref, j));
  for (const v of bodyVerts) {
    const p = ref[v];
    const main = top4(v)[0][0];
    const bone = BONES[main];
    if (bone === 'head' && p[2] > head[2] + 0.25 && p[1] > mouth[1] - 0.9) keep[v] = 10;
    if (bone === 'head' && (near(p, eyes[0], 0.42) || near(p, eyes[1], 0.42) || near(p, [mouth[0], mouth[1] + 0.35, p[2]], 0.45))) keep[v] = 40;
    if (lips.has(v)) keep[v] = 60;
    if (ears.has(v)) keep[v] = 6;
    // the head is never thinned: faces need every vertex, the body is what gets thinned
    if (bone === 'head') keep[v] = 1e9;
    if (/^(hand|thumb|index|middle|ring|pinky)/.test(bone)) keep[v] = 5;
    if (joints.some((j) => near(p, j, 0.55))) keep[v] = Math.max(keep[v], 2.5);
  }
}
const thinned = thin(ref, quadTris, keep, TARGET_VERTS);

// stored vertex list: the kept body, then lashes and teeth
const extraGroups = {
  lashes: ['helper-l-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-1', 'helper-r-eyelashes-2'],
  teeth: ['helper-upper-teeth', 'helper-lower-teeth'],
  skirt: ['helper-skirt'],
};
const list = [...new Set(thinned.flat())].sort((a, b) => a - b);
const nBody = list.length;
const extra = {};
for (const [k, groups] of Object.entries(extraGroups)) {
  const tris = [];
  for (const g of groups)
    for (const f of FACES[g]) {
      for (let i = 2; i < f.length; i++) tris.push([f[0], f[i - 1], f[i]]);
    }
  const from = list.length;
  list.push(...[...new Set(tris.flat())].sort((a, b) => a - b));
  extra[k] = { from, tris };
}
const at = new Map(list.map((v, i) => [v, i]));
const remap = (tris) => tris.flatMap((t) => t.map((v) => at.get(v)));

const b64 = (arr) => Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength).toString('base64');
const inches = (P, origin, k) => (p) => [(p[0] - origin[0]) * k, (p[1] - origin[1]) * k, (p[2] - origin[2]) * k];
const q16 = (v) => {
  const n = Math.round(v / STEP);
  if (n > 32767 || n < -32768) throw new Error('out of range ' + v);
  return n;
};
const delta = (map, k) => {
  const idx = [], d = [];
  for (const [v, o] of map) {
    const i = at.get(v);
    if (i == null || Math.hypot(...o) < 0.002) continue;
    idx.push(i);
    d.push(...o.map((x) => q16(x * k)));
  }
  return { i: b64(new Uint16Array(idx)), d: b64(new Int16Array(d)) };
};

// Faces: MakeHuman's three broad ethnic shapes, kept for the head and neck only,
// so any face can go on any build. Stored as the young adult targets.
const RACES = ['african', 'asian', 'caucasian'];
const faceVerts = new Set([...list.slice(0, nBody), ...list.slice(extra.lashes.from, extra.skirt.from)]);
const headWeight = (v) => Math.min(1, top4(v).reduce((s, [b, w]) => s + (BONES[b] === 'head' ? w : BONES[b] === 'neck_01' ? w * 0.7 : 0), 0));

const bodies = {};
for (const [key, r] of Object.entries(BODIES)) {
  const P = shape(r);
  const minY = Math.min(...bodyVerts.map((v) => P[v][1]));
  const pelvis = jointAt(P, RIG.pelvis.head);
  const top = Math.max(...bodyVerts.map((v) => P[v][1]));
  // scaled evenly to the wanted height, keeping the body's own proportions
  const scale = r.tall / ((top - minY) * INCH);
  const conv = inches(P, [0, minY, pelvis[2]], INCH * scale);
  const pos = new Int16Array(list.length * 3);
  list.forEach((v, i) => conv(P[v]).forEach((x, k) => (pos[i * 3 + k] = q16(x))));
  const joints = [];
  BONES.forEach((b) => joints.push(...conv(jointAt(P, RIG[b].head)), ...conv(jointAt(P, RIG[b].tail))));
  const eye = (side) => {
    const ids = vertsOf(`helper-${side}-eye`);
    const c = conv(center(P, `helper-${side}-eye`));
    const lo = [0, 1, 2].map((k) => Math.min(...ids.map((i) => P[i][k]))), hi = [0, 1, 2].map((k) => Math.max(...ids.map((i) => P[i][k])));
    return { c, r: ((hi[0] - lo[0] + hi[1] - lo[1]) / 4) * INCH * scale };
  };
  const races = Object.values(r.race).reduce((s, w) => s + w, 0);
  bodies[key] = {
    gender: r.gender,
    age: r.age,
    height: r.tall,
    race: Object.fromEntries(Object.entries(r.race).map(([n, w]) => [n, +(w / races).toFixed(3)])),
    pos: b64(pos),
    joints: b64(new Int16Array(joints.map(q16))),
    eyes: ['l', 'r'].map((s) => {
      const e = eye(s);
      return [...e.c, e.r].map((x) => +x.toFixed(3));
    }),
    mouth: conv(center(P, 'joint-mouth')).map((x) => +x.toFixed(3)),
    open: delta(expression(r, 'mouth-open', 0.75), INCH * scale),
    smile: delta(expression(r, 'mouth-corner-puller', 0.35), INCH * scale),
  };
}

// each ethnic shape's pull on the face, in inches at the reference body's size
const faces = {};
for (const [gender, key] of [['female', 'f-avg'], ['male', 'm-avg']]) {
  const r = BODIES[key], P = shape(r);
  const minY = Math.min(...bodyVerts.map((v) => P[v][1])), top = Math.max(...bodyVerts.map((v) => P[v][1]));
  const scale = INCH * (r.tall / ((top - minY) * INCH));
  faces[gender] = { height: r.tall };
  for (const race of RACES) {
    const all = new Map(target(`macrodetails/${race}-${gender}-young`).map(([i, x, y, z]) => [i, [x, y, z]]));
    // these shapes also change overall height, so measure from the neck's base
    const at0 = RIG.neck_01.head, base = at0.strategy === 'MEAN' ? at0.vertex_indices : vertsOf(at0.cube_name);
    const lift = [0, 1, 2].map((k) => base.reduce((s, i) => s + (all.get(i) || [0, 0, 0])[k], 0) / base.length);
    const d = new Map();
    for (const v of faceVerts) {
      const w = headWeight(v);
      if (w > 0.02) d.set(v, (all.get(v) || [0, 0, 0]).map((x, k) => (x - lift[k]) * w));
    }
    // the eyeballs and mouth move with the face
    const mean = (name) => {
      const ids = vertsOf(name);
      return [0, 1, 2].map((k) => +((ids.reduce((s, i) => s + ((all.get(i) || [0, 0, 0])[k]), 0) / ids.length - lift[k]) * scale).toFixed(4));
    };
    faces[gender][race] = { ...delta(d, scale), eyes: [mean('helper-l-eye'), mean('helper-r-eye')], mouth: mean('joint-mouth') };
  }
}

const skinI = new Uint8Array(list.length * 4), skinW = new Uint8Array(list.length * 4), lipBits = new Uint8Array(list.length), earBits = new Uint8Array(list.length);
list.forEach((v, i) => {
  const w = top4(v);
  let left = 255;
  w.forEach(([b, x], k) => {
    skinI[i * 4 + k] = b;
    const n = k === 3 ? left : Math.min(left, Math.round(x * 255));
    skinW[i * 4 + k] = x ? n : 0;
    left -= skinW[i * 4 + k];
  });
  if (left > 0) skinW[i * 4] += left;
  lipBits[i] = lips.has(v) ? 1 : 0;
  earBits[i] = ears.has(v) ? 1 : 0;
});

const data = {
  step: STEP,
  n: list.length,
  nBody,
  bones: BONES,
  parents: BONES.map((b) => BONES.indexOf(RIG[b].parent)),
  tris: b64(new Uint16Array(remap(thinned))),
  lashes: b64(new Uint16Array(remap(extra.lashes.tris))),
  teeth: b64(new Uint16Array(remap(extra.teeth.tris))),
  skirt: b64(new Uint16Array(remap(extra.skirt.tris))),
  skinI: b64(skinI),
  skinW: b64(skinW),
  lips: b64(lipBits),
  ears: b64(earBits),
  bodies,
  faces,
};
fs.writeFileSync(
  OUT,
  `/* Generated by tools/build-people.js from MakeHuman's base mesh and morph targets
 * (CC0, see vendor/LICENSE-makehuman.txt). Adult body shapes only. Do not edit. */
window.SP = window.SP || {};
window.SP.peopleData = ${JSON.stringify(data)};
`
);
console.log('vertices', list.length, 'body', nBody, 'tris', thinned.length, 'bytes', fs.statSync(OUT).size);
for (const [k, b] of Object.entries(bodies)) console.log(k, 'height', (b.height / 12).toFixed(2), 'ft', b.height);
