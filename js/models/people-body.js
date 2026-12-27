/*
 * The human figure behind the performer models. Adult body shapes come from
 * people-data.js (MakeHuman's base mesh, CC0); this file dresses a body, gives it
 * hair and a face, and bends it into a pose. All lengths are inches. The figure
 * stands on y = 0 facing +z with its left hand toward +x. Original artwork on top
 * of the public-domain mesh: no real people and no brand logos.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  // the body data (people-data.js) loads the first time a performer is drawn
  let D = null;
  const T = window.THREE;
  const { add, rng } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* -------------------------------------------------------------- data */

  const bytes = (s) => {
    const b = atob(s), a = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  };
  const u16 = (s) => new Uint16Array(bytes(s).buffer);
  const i16 = (s) => new Int16Array(bytes(s).buffer);
  const SIDES = ['l', 'r'];
  const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  // the joints, in the order the data lists them (tools/build-people.js)
  const BONES = ['Root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'];
  SIDES.forEach((s) => {
    BONES.push('clavicle_' + s, 'upperarm_' + s, 'lowerarm_' + s, 'hand_' + s);
    FINGERS.forEach((f) => ['01', '02', '03'].forEach((n) => BONES.push(`${f}_${n}_${s}`)));
    BONES.push('thigh_' + s, 'calf_' + s, 'foot_' + s, 'ball_' + s);
  });
  const B_ = {};
  BONES.forEach((b, i) => (B_[b] = i));

  let topo = null;
  function topology() {
    if (!topo) {
      const skinI = bytes(D.skinI), w8 = bytes(D.skinW);
      topo = { tris: u16(D.tris), lashes: u16(D.lashes), teeth: u16(D.teeth), skirt: u16(D.skirt), skinI, skinW: Float32Array.from(w8, (x) => x / 255), lips: bytes(D.lips), ears: bytes(D.ears) };
    }
    return topo;
  }

  function normalsOf(pos, tris, out) {
    const n = out || new Float32Array(pos.length);
    n.fill(0);
    for (let i = 0; i < tris.length; i += 3) {
      const a = tris[i] * 3, b = tris[i + 1] * 3, c = tris[i + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
      const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) {
        n[k] += x;
        n[k + 1] += y;
        n[k + 2] += z;
      }
    }
    for (let i = 0; i < n.length; i += 3) {
      const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
      n[i] /= l;
      n[i + 1] /= l;
      n[i + 2] /= l;
    }
    return n;
  }

  // the source shapes for a body name; "n-" bodies sit half way between
  function sources(key) {
    if (D.bodies[key]) return [[D.bodies[key], 1]];
    const build = key.slice(2);
    const m = D.bodies['m-' + build], f = D.bodies[build === 'big' ? 'f-plus' : 'f-' + build];
    return m && f ? [[m, 0.5], [f, 0.5]] : [[D.bodies['m-avg'], 1]];
  }

  const faceCache = new Map();
  function faceData(o) {
    let v = faceCache.get(o);
    if (!v) faceCache.set(o, (v = { i: u16(o.i), d: i16(o.d) }));
    return v;
  }

  // faces from different backgrounds, as mixes of MakeHuman's three broad shapes
  const FACES = {
    eu: { caucasian: 1 },
    ea: { asian: 1 },
    sea: { asian: 0.75, caucasian: 0.25 },
    med: { caucasian: 0.7, african: 0.15, asian: 0.15 },
    sa: { caucasian: 0.55, african: 0.2, asian: 0.25 },
    af: { african: 1 },
  };

  // one body shape at a size (k = 1 is its natural height), with a face
  // expression and, if asked, a different face on it
  const bodyCache = new Map();
  function body(key, k, mouthOpen, face, plain) {
    const mix = FACES[face];
    const id = key + '|' + k.toFixed(3) + '|' + (mouthOpen ? 1 : 0) + '|' + (mix ? face : '') + (plain ? '|plain' : '');
    let B = bodyCache.get(id);
    if (B) return B;
    if (!D) {
      D = window.SP.peopleData;
      if (D.bones.join() !== BONES.join()) console.error('people-data.js has a different skeleton from people-body.js');
    }
    // the plain figure sits between the two, a little to the straighter side
    const list = plain ? [[D.bodies['m-avg'], 0.65], [D.bodies['f-avg'], 0.35]] : sources(key);
    const t = topology();
    const s = D.step * k;
    const pos = new Float32Array(D.n * 3), j = new Float32Array(D.bones.length * 6);
    const eyeShift = [[0, 0, 0], [0, 0, 0]], mouthShift = [0, 0, 0];
    for (const [src, share] of list) {
      const p0 = i16(src.pos), j0 = i16(src.joints);
      for (let i = 0; i < pos.length; i++) pos[i] += p0[i] * s * share;
      for (let i = 0; i < j.length; i++) j[i] += j0[i] * share;
      const morph = (o) => {
        const idx = u16(o.i), d = i16(o.d);
        for (let n = 0; n < idx.length; n++) for (let c = 0; c < 3; c++) pos[idx[n] * 3 + c] += d[n * 3 + c] * s * share;
      };
      morph(src.smile);
      if (mouthOpen) morph(src.open);
      // swap the body's own face mix for the one asked for
      if (mix)
        for (const [gender, wg] of [['female', 1 - src.gender], ['male', src.gender]]) {
          const F = D.faces[gender], size = share * wg * (src.height / F.height) * k;
          for (const race of ['african', 'asian', 'caucasian']) {
            const w = ((mix[race] || 0) - (src.race[race] || 0)) * size;
            if (Math.abs(w) < 1e-4) continue;
            const idx = faceData(F[race]);
            for (let n = 0; n < idx.i.length; n++) for (let c = 0; c < 3; c++) pos[idx.i[n] * 3 + c] += idx.d[n * 3 + c] * D.step * w;
            for (let c = 0; c < 3; c++) {
              eyeShift[0][c] += F[race].eyes[0][c] * w;
              eyeShift[1][c] += F[race].eyes[1][c] * w;
              mouthShift[c] += F[race].mouth[c] * w;
            }
          }
        }
    }
    const mixed = (get) => list.reduce((sum, [src, share]) => sum + get(src) * share, 0);
    const head = [], tail = [];
    D.bones.forEach((b, i) => {
      head.push(V(j[i * 6] * s, j[i * 6 + 1] * s, j[i * 6 + 2] * s));
      tail.push(V(j[i * 6 + 3] * s, j[i * 6 + 4] * s, j[i * 6 + 5] * s));
    });
    B = {
      key: key + (mix ? '|' + face : '') + (plain ? '|plain' : ''),
      k,
      open: !!mouthOpen,
      female: mixed((b) => b.gender) < 0.3,
      pos,
      nrm: null,
      head,
      tail,
      eyes: [0, 1].map((e) => ({ c: V(mixed((b) => b.eyes[e][0]) * k + eyeShift[e][0], mixed((b) => b.eyes[e][1]) * k + eyeShift[e][1], mixed((b) => b.eyes[e][2]) * k + eyeShift[e][2]), r: mixed((b) => b.eyes[e][3]) * k })),
      mouth: V(mixed((b) => b.mouth[0]) * k + mouthShift[0], mixed((b) => b.mouth[1]) * k + mouthShift[1], mixed((b) => b.mouth[2]) * k + mouthShift[2]),
      height: mixed((b) => b.height) * k,
    };
    roundChest(B, head[B_.neck_01].y);
    if (plain) flatten(B, head[B_.neck_01].y, head[B_.pelvis].y);
    B.nrm = normalsOf(pos, t.tris);
    measure(B);
    bodyCache.set(id, B);
    if (bodyCache.size > 40) bodyCache.delete(bodyCache.keys().next().value);
    return B;
  }

  // which points each point of the body is joined to
  function neighbours() {
    const t = topology(), n = D.nBody;
    if (!t.near) {
      t.near = Array.from({ length: n }, () => new Set());
      for (let i = 0; i < t.tris.length; i += 3)
        for (let e = 0; e < 3; e++) {
          const a = t.tris[i + e], b = t.tris[i + ((e + 1) % 3)];
          if (a < n && b < n) {
            t.near[a].add(b);
            t.near[b].add(a);
          }
        }
    }
    return t.near;
  }

  // smooth a round patch of the body, most in the middle
  function easePatch(B, mid, R, times, wide = Infinity) {
    const p = B.pos, near = neighbours(), patch = [];
    for (let i = 0; i < D.nBody; i++) {
      // (the arms are left alone)
      if (Math.abs(p[i * 3]) > wide) continue;
      const d = Math.hypot(p[i * 3] - mid.x, p[i * 3 + 1] - mid.y, p[i * 3 + 2] - mid.z);
      if (d < R && near[i].size) patch.push([i, Math.min(1, 1.7 * (1 - (d / R) ** 2))]);
    }
    const next = new Float32Array(patch.length * 3);
    for (let it = 0; it < times; it++) {
      patch.forEach(([i], m) => {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (const j of near[i]) sum += p[j * 3 + c];
          next[m * 3 + c] = sum / near[i].size;
        }
      });
      patch.forEach(([i, w], m) => {
        for (let c = 0; c < 3; c++) p[i * 3 + c] += 0.6 * w * (next[m * 3 + c] - p[i * 3 + c]);
      });
    }
  }

  // the furthest forward point of the body in a box
  function foremost(B, x0, x1, y0, y1) {
    const p = B.pos;
    let tip = -1;
    for (let i = 0; i < D.nBody; i++) {
      const x = p[i * 3], y = p[i * 3 + 1];
      if (x > x0 && x < x1 && y > y0 && y < y1 && (tip < 0 || p[i * 3 + 2] > p[tip * 3 + 2])) tip = i;
    }
    return tip < 0 ? null : V(p[tip * 3], p[tip * 3 + 1], p[tip * 3 + 2]);
  }

  // the plain figure has no shape of either sex: a flat chest and hips
  function flatten(B, neckY, hipY) {
    const k = B.k, p = B.pos;
    // between the collar bones and the ribs nothing stands out past a straight line
    const high = neckY - 3.6 * k, low = neckY - 12.5 * k;
    const front = (x, y) => {
      const at = foremost(B, x - 0.5 * k, x + 0.5 * k, y - 0.7 * k, y + 0.7 * k);
      return at ? at.z : null;
    };
    const profile = new Map();
    for (let c = -11; c <= 11; c++) profile.set(c, [front(c * 0.55 * k, low), front(c * 0.55 * k, high)]);
    for (let i = 0; i < D.nBody; i++) {
      const x = p[i * 3], y = p[i * 3 + 1];
      if (y <= low || y >= high || Math.abs(x) > 6 * k) continue;
      const ends = profile.get(Math.round(x / (0.55 * k)));
      if (!ends || ends[0] == null || ends[1] == null) continue;
      const t = (y - low) / (high - low), limit = ends[0] + (ends[1] - ends[0]) * t + Math.sin(t * PI) * 0.2 * k;
      if (p[i * 3 + 2] > limit) p[i * 3 + 2] = limit;
    }
    for (const side of [-1, 1]) {
      const tip = foremost(B, side < 0 ? -6.5 * k : 1.2 * k, side < 0 ? -1.2 * k : 6.5 * k, low, neckY - 4.5 * k);
      if (tip) easePatch(B, tip, 3 * k, 14, 6 * k);
    }
    const groin = foremost(B, -1 * k, 1 * k, hipY - 5 * k, hipY + 0.5 * k);
    if (groin) easePatch(B, groin, 3.6 * k, 50);
  }

  // the body is only ever seen dressed, so round off the tips of the chest as
  // underwear would: nothing should point through a top
  function roundChest(B, neckY) {
    const p = B.pos, k = B.k, n = D.nBody;
    const near = neighbours();
    for (const side of [-1, 1]) {
      let tip = -1;
      for (let i = 0; i < n; i++) {
        const x = p[i * 3] * side, y = p[i * 3 + 1];
        if (x > 1.2 * k && x < 6.5 * k && y > neckY - 13 * k && y < neckY - 4.5 * k && (tip < 0 || p[i * 3 + 2] > p[tip * 3 + 2])) tip = i;
      }
      if (tip < 0) continue;
      const R = 2.3 * k, patch = [];
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(p[i * 3] - p[tip * 3], p[i * 3 + 1] - p[tip * 3 + 1], p[i * 3 + 2] - p[tip * 3 + 2]);
        if (d < R && near[i].size) patch.push([i, Math.min(1, 1.7 * (1 - (d / R) ** 2))]);
      }
      const next = new Float32Array(patch.length * 3);
      for (let it = 0; it < 30; it++) {
        patch.forEach(([i], m) => {
          for (let c = 0; c < 3; c++) {
            let sum = 0;
            for (const j of near[i]) sum += p[j * 3 + c];
            next[m * 3 + c] = sum / near[i].size;
          }
        });
        patch.forEach(([i, w], m) => {
          for (let c = 0; c < 3; c++) p[i * 3 + c] += 0.6 * w * (next[m * 3 + c] - p[i * 3 + c]);
        });
      }
    }
  }

  // where things are on this body: head centre, face, neck, waist and so on
  function measure(B) {
    const t = topology();
    const p = B.pos;
    const eye = B.eyes[0].c.clone().add(B.eyes[1].c).multiplyScalar(0.5);
    eye.x = 0;
    const headJ = B_.head, neckJ = B_.neck_01;
    let top = 0, zf = -1e9, zb = 1e9, hw = 0, chin = 1e9, lipZ = -1e9, lipY = 0, lipN = 0;
    for (let i = 0; i < D.nBody; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
      if (y > top) top = y;
      let head = 0;
      for (let c = 0; c < 4; c++) if (t.skinI[i * 4 + c] === headJ) head += t.skinW[i * 4 + c];
      if (head < 0.6) continue;
      if (y > eye.y) {
        zf = Math.max(zf, z);
        zb = Math.min(zb, z);
        if (!t.ears[i]) hw = Math.max(hw, Math.abs(x));
      }
      if (Math.abs(x) < 0.4 && y < B.mouth.y && z > B.mouth.z) chin = Math.min(chin, y);
      if (t.lips[i]) {
        lipZ = Math.max(lipZ, z);
        lipY += y;
        lipN++;
      }
    }
    B.top = top;
    B.eye = eye;
    B.headC = V(0, eye.y + 0.55 * B.k, (zf + zb) / 2);
    B.headW = hw;
    B.headFront = zf;
    B.headBack = zb;
    B.chin = chin < 1e8 ? chin : B.mouth.y - 1.6 * B.k;
    B.lip = V(0, lipN ? lipY / lipN : B.mouth.y, lipZ);
    B.neck = B.head[neckJ];
    B.hipY = B.head[B_.pelvis].y;
  }

  // the front (+z) or back surface of the body near (x, y), from a set of vertices
  function surfaceZ(B, x, y, sign, r = 0.7) {
    const p = B.pos;
    let best = null;
    for (let grow = 1; grow <= 4 && best == null; grow++) {
      const rr = (r * grow * B.k) ** 2;
      for (let i = 0; i < D.nBody; i++) {
        const dx = p[i * 3] - x, dy = p[i * 3 + 1] - y;
        if (dx * dx + dy * dy > rr) continue;
        const z = p[i * 3 + 2];
        if (best == null || z * sign > best * sign) best = z;
      }
    }
    return best == null ? 0 : best;
  }

  /* ---------------------------------------------------- per vertex facts */

  const ARM = {}, LEG = {};
  SIDES.forEach((s) => {
    ARM[s] = new Set([B_['upperarm_' + s], B_['lowerarm_' + s], B_['hand_' + s]]);
    FINGERS.forEach((f) => ['01', '02', '03'].forEach((n) => ARM[s].add(B_[`${f}_${n}_${s}`])));
    LEG[s] = new Set([B_['thigh_' + s], B_['calf_' + s], B_['foot_' + s], B_['ball_' + s]]);
  });
  const HANDS = new Set();
  SIDES.forEach((s) => {
    HANDS.add(B_['hand_' + s]);
    FINGERS.forEach((f) => ['01', '02', '03'].forEach((n) => HANDS.add(B_[`${f}_${n}_${s}`])));
  });
  const FEET = new Set([B_.foot_l, B_.foot_r, B_.ball_l, B_.ball_r]);

  // arm and leg position along the limb: 0 at the shoulder or hip, 1 at the
  // elbow or knee, 2 at the wrist or ankle
  function along(p, a, b, c) {
    const u = b.clone().sub(a), t = p.clone().sub(a).dot(u) / u.lengthSq();
    if (t < 1) return t;
    const w = c.clone().sub(b);
    return 1 + clamp(p.clone().sub(b).dot(w) / w.lengthSq(), 0, 1.6);
  }

  function facts(B) {
    if (B.facts) return B.facts;
    const t = topology();
    const n = D.n, p = B.pos;
    const f = { arm: new Float32Array(n), leg: new Float32Array(n), headW: new Float32Array(n), neckW: new Float32Array(n), hand: new Float32Array(n), foot: new Float32Array(n), armT: new Float32Array(n), legT: new Float32Array(n), side: new Int8Array(n) };
    const v = V(0, 0, 0);
    for (let i = 0; i < n; i++) {
      let al = 0, ar = 0, ll = 0, lr = 0;
      for (let c = 0; c < 4; c++) {
        const b = t.skinI[i * 4 + c], w = t.skinW[i * 4 + c];
        if (!w) continue;
        if (ARM.l.has(b)) al += w;
        if (ARM.r.has(b)) ar += w;
        if (LEG.l.has(b)) ll += w;
        if (LEG.r.has(b)) lr += w;
        if (HANDS.has(b)) f.hand[i] += w;
        if (FEET.has(b)) f.foot[i] += w;
        if (b === B_.head) f.headW[i] += w;
        if (b === B_.neck_01) f.neckW[i] += w;
      }
      v.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      f.arm[i] = al + ar;
      f.leg[i] = ll + lr;
      f.side[i] = v.x >= 0 ? 0 : 1;
      const s = f.side[i] ? 'r' : 'l';
      f.armT[i] = al + ar > 0.02 ? along(v, B.head[B_['upperarm_' + s]], B.head[B_['lowerarm_' + s]], B.head[B_['hand_' + s]]) : -1;
      f.legT[i] = ll + lr > 0.02 ? along(v, B.head[B_['thigh_' + s]], B.head[B_['calf_' + s]], B.head[B_['foot_' + s]]) : -1;
    }
    B.facts = f;
    return f;
  }

  /* ------------------------------------------------------------ cutting */

  // a growable copy of the body, so edges can be cut exactly where clothes end
  function pool(B) {
    const t = topology();
    const P = {
      pos: Array.from(B.pos),
      nrm: Array.from(B.nrm),
      wi: Array.from(t.skinI),
      ww: Array.from(t.skinW),
      lip: Array.from(t.lips),
      ear: Array.from(t.ears),
      fields: [],
    };
    P.count = () => P.pos.length / 3;
    P.lerp = (a, b, k) => {
      const i = P.count();
      for (const arr of [P.pos, P.nrm]) for (let c = 0; c < 3; c++) arr.push(arr[a * 3 + c] * (1 - k) + arr[b * 3 + c] * k);
      const w = new Map();
      for (const [v, s] of [[a, 1 - k], [b, k]])
        for (let c = 0; c < 4; c++) if (P.ww[v * 4 + c]) w.set(P.wi[v * 4 + c], (w.get(P.wi[v * 4 + c]) || 0) + P.ww[v * 4 + c] * s);
      const top = [...w.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4);
      const sum = top.reduce((s, [, x]) => s + x, 0) || 1;
      for (let c = 0; c < 4; c++) {
        P.wi.push(top[c] ? top[c][0] : 0);
        P.ww.push(top[c] ? top[c][1] / sum : 0);
      }
      P.lip.push(P.lip[a] && P.lip[b] ? 1 : 0);
      P.ear.push(P.ear[a] && P.ear[b] ? 1 : 0);
      for (const f of P.fields) f.push(f[a] * (1 - k) + f[b] * k);
      return i;
    };
    // a per-vertex value that stays right for vertices made by later cuts
    P.field = (fn) => {
      const f = [];
      const n = P.count();
      for (let i = 0; i < n; i++) f.push(fn(i));
      P.fields.push(f);
      return f;
    };
    // cut a triangle list where f crosses zero: [inside (f >= 0), outside]
    P.cut = (tris, f) => {
      const inside = [], outside = [], mids = new Map();
      const mid = (a, b) => {
        const key = a < b ? a * 131072 + b : b * 131072 + a;
        let m = mids.get(key);
        if (m == null) {
          m = P.lerp(a, b, f[a] / (f[a] - f[b]));
          mids.set(key, m);
        }
        return m;
      };
      for (let i = 0; i < tris.length; i += 3) {
        let a = tris[i], b = tris[i + 1], c = tris[i + 2];
        const sa = f[a] >= 0, sb = f[b] >= 0, sc = f[c] >= 0;
        if (sa && sb && sc) inside.push(a, b, c);
        else if (!sa && !sb && !sc) outside.push(a, b, c);
        else {
          if (sa === sb) [a, b, c] = [c, a, b];
          else if (sa === sc) [a, b, c] = [b, c, a];
          const ab = mid(a, b), ac = mid(a, c);
          const [one, two] = f[a] >= 0 ? [inside, outside] : [outside, inside];
          one.push(a, ab, ac);
          two.push(ab, b, c, ab, c, ac);
        }
      }
      return [inside, outside];
    };
    return P;
  }

  // a standalone mesh from some triangles of the pool
  function part(P, tris) {
    const map = new Map(), from = [], index = [];
    for (const v of tris) {
      let i = map.get(v);
      if (i == null) {
        i = from.length;
        from.push(v);
        map.set(v, i);
      }
      index.push(i);
    }
    const n = from.length;
    const m = { pos: new Float32Array(n * 3), wi: new Uint8Array(n * 4), ww: new Float32Array(n * 4), from, index };
    from.forEach((v, i) => {
      for (let c = 0; c < 3; c++) m.pos[i * 3 + c] = P.pos[v * 3 + c];
      for (let c = 0; c < 4; c++) {
        m.wi[i * 4 + c] = P.wi[v * 4 + c];
        m.ww[i * 4 + c] = P.ww[v * 4 + c];
      }
    });
    return m;
  }

  // neighbours, and which vertices sit on an open edge
  function links(index, n) {
    const nb = Array.from({ length: n }, () => new Set()), edges = new Map();
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const a = index[i + k], b = index[i + ((k + 1) % 3)];
        nb[a].add(b);
        nb[b].add(a);
        const key = a < b ? a * 131072 + b : b * 131072 + a;
        edges.set(key, (edges.get(key) || 0) + 1);
      }
    const rim = Array.from({ length: n }, () => null);
    for (const [key, c] of edges) {
      if (c !== 1) continue;
      const a = Math.floor(key / 131072), b = key % 131072;
      (rim[a] = rim[a] || []).push(b);
      (rim[b] = rim[b] || []).push(a);
    }
    return { nb: nb.map((s) => [...s]), rim };
  }

  // smooth without shrinking (Taubin); open edges smooth along themselves
  function relax(m, iterations) {
    const n = m.pos.length / 3;
    const { nb, rim } = m.links || (m.links = links(m.index, n));
    const next = new Float32Array(m.pos.length);
    const step = (k) => {
      for (let i = 0; i < n; i++) {
        const list = rim[i] || nb[i];
        let x = 0, y = 0, z = 0;
        for (const j of list) {
          x += m.pos[j * 3];
          y += m.pos[j * 3 + 1];
          z += m.pos[j * 3 + 2];
        }
        const c = list.length || 1;
        next[i * 3] = m.pos[i * 3] + k * (x / c - m.pos[i * 3]);
        next[i * 3 + 1] = m.pos[i * 3 + 1] + k * (y / c - m.pos[i * 3 + 1]);
        next[i * 3 + 2] = m.pos[i * 3 + 2] + k * (z / c - m.pos[i * 3 + 2]);
      }
      m.pos.set(next);
    };
    for (let it = 0; it < iterations; it++) {
      step(0.62);
      step(-0.64);
    }
  }

  // push a mesh out along its own normals by off(i) inches
  function inflate(m, off) {
    const nrm = normalsOf(m.pos, m.index);
    for (let i = 0; i < m.pos.length / 3; i++) {
      const d = off(i, m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]);
      if (!d) continue;
      for (let c = 0; c < 3; c++) m.pos[i * 3 + c] += nrm[i * 3 + c] * d;
    }
  }

  // loose trouser legs and sleeves: keep at least this far from the bone
  function widen(m, B, sel, a, b, radius) {
    const u = b.clone().sub(a), l2 = u.lengthSq(), p = V(0, 0, 0), q = V(0, 0, 0);
    for (let i = 0; i < m.pos.length / 3; i++) {
      if (!sel(i)) continue;
      p.set(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]);
      const t = clamp(p.clone().sub(a).dot(u) / l2, 0, 1);
      q.copy(u).multiplyScalar(t).add(a);
      const d = p.distanceTo(q), want = radius(t);
      if (d >= want || d < 1e-4) continue;
      p.sub(q).multiplyScalar(want / d).add(q);
      m.pos[i * 3] = p.x;
      m.pos[i * 3 + 1] = p.y;
      m.pos[i * 3 + 2] = p.z;
    }
  }

  /* ----------------------------------------------------------- materials */

  const texCache = new Map();
  function fabric(kind) {
    let t = texCache.get(kind);
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#e8e8e8';
    g.fillRect(0, 0, 256, 256);
    const r = rng(kind.length * 977 + 3);
    if (kind === 'denim') {
      for (let i = -256; i < 512; i += 3) {
        g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.16)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 180, 256);
        g.stroke();
      }
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.14)';
        g.fillRect(r() * 256, r() * 256, 1.5, 3 + r() * 5);
      }
    } else if (kind === 'tartan') {
      g.fillStyle = '#b9b9b9';
      g.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 256; k += 64) {
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.fillRect(k, 0, 22, 256);
        g.fillRect(0, k, 256, 22);
        g.fillStyle = 'rgba(255,255,255,0.5)';
        g.fillRect(k + 38, 0, 4, 256);
        g.fillRect(0, k + 38, 256, 4);
        g.fillStyle = 'rgba(0,0,0,0.5)';
        g.fillRect(k + 50, 0, 3, 256);
        g.fillRect(0, k + 50, 256, 3);
      }
    } else {
      // knit or weave: fine speckle, a touch coarser for wool
      const big = kind === 'wool' ? 2.4 : 1.4;
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.11)';
        g.fillRect(r() * 256, r() * 256, big, big);
      }
    }
    t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.userData = { shared: true };
    texCache.set(kind, t);
    return t;
  }

  const matCache = new Map();
  function mat(key, make) {
    let m = matCache.get(key);
    if (!m) {
      m = make();
      m.userData.shared = true;
      S.shared.add(m);
      matCache.set(key, m);
    }
    return m;
  }
  const CLOTH = {
    knit: { roughness: 0.9, tex: 'knit' },
    denim: { roughness: 0.85, tex: 'denim' },
    cotton: { roughness: 0.82, tex: 'knit' },
    wool: { roughness: 0.95, tex: 'wool' },
    leather: { roughness: 0.52, tex: 'knit' },
    satin: { roughness: 0.6, tex: null },
    tartan: { roughness: 0.92, tex: 'tartan' },
  };
  const cloth = (color, kind = 'knit') =>
    mat(`cloth|${color}|${kind}`, () => {
      const c = CLOTH[kind] || CLOTH.knit;
      return new T.MeshStandardMaterial({ color: new T.Color(color), roughness: c.roughness, metalness: 0, map: c.tex ? fabric(c.tex) : null, side: T.DoubleSide });
    });
  const solid = (color, roughness = 0.6, metalness = 0) => mat(`solid|${color}|${roughness}|${metalness}`, () => new T.MeshStandardMaterial({ color: new T.Color(color), roughness, metalness }));
  const skinMat = () => mat('pSkin', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 }));

  // fabric UVs by projecting along the main axis of each vertex normal
  function boxUV(pos, nrm, size) {
    const n = pos.length / 3, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      const ax = Math.abs(nrm[i * 3]), ay = Math.abs(nrm[i * 3 + 1]), az = Math.abs(nrm[i * 3 + 2]);
      let u = x, v = y;
      if (ax >= ay && ax >= az) u = z;
      else if (ay >= az) v = z;
      uv[i * 2] = u / size;
      uv[i * 2 + 1] = v / size;
    }
    return uv;
  }

  /* -------------------------------------------------------------- hair */

  // height of the hairline around the head: theta 0 is the face, 180 the nape
  const HAIRLINE_M = [[0, 2.42], [14, 2.48], [30, 2.64], [44, 2.2], [58, 1.6], [70, 0.75], [80, 0.05], [87, 0.8], [96, 1.0], [108, 0.6], [125, -0.65], [150, -1.45], [180, -1.75]];
  const HAIRLINE_F = [[0, 2.5], [18, 2.44], [34, 2.18], [48, 1.8], [60, 1.25], [72, 0.5], [80, 0.1], [87, 0.8], [96, 1.0], [108, 0.55], [125, -0.65], [150, -1.45], [180, -1.75]];
  function hairY(B, theta) {
    const a = (Math.abs(theta) * 180) / PI;
    const line = B.female ? HAIRLINE_F : HAIRLINE_M;
    for (let i = 1; i < line.length; i++) {
      const [a1, y1] = line[i], [a0, y0] = line[i - 1];
      if (a <= a1) return B.eye.y + (y0 + ((y1 - y0) * (a - a0)) / (a1 - a0)) * B.k;
    }
    return B.eye.y - 1.75 * B.k;
  }
  const thetaOf = (B, x, z) => Math.atan2(x, z - B.headC.z);

  // short styles also get a thin shell grown from the scalp under the strands,
  // so no skin shows through; top and side are its thicknesses
  const SHELLS = {
    buzz: { top: 0.06, side: 0.04, noise: 0.01 },
    crop: { top: 0.32, side: 0.08, noise: 0.04 },
    short: { top: 0.45, side: 0.18, noise: 0.07 },
    slick: { top: 0.3, side: 0.14, noise: 0.02, part: true },
    curly: { top: 0.55, side: 0.4, noise: 0.2 },
    afro: { top: 1.6, side: 1.3, noise: 0.16, lift: 0.5 },
    bob: { top: 0.26, side: 0.2, noise: 0.03 },
    long: { top: 0.26, side: 0.2, noise: 0.03 },
    wavy: { top: 0.3, side: 0.22, noise: 0.05 },
    ponytail: { top: 0.16, side: 0.1, noise: 0.02 },
    bun: { top: 0.16, side: 0.1, noise: 0.02 },
    locs: { top: 0.35, side: 0.3, noise: 0.16 },
  };
  const HAIR_STYLES = [['short', 'Short'], ['crop', 'Short back and sides'], ['buzz', 'Buzz cut'], ['slick', 'Side parting'], ['curly', 'Curly'], ['afro', 'Afro'], ['locs', 'Locs'], ['bob', 'Bob'], ['wavy', 'Shoulder length'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['bun', 'Bun'], ['bald', 'None']];

  // the strands of each style: how many, how wide, how far off the head (inches),
  // and for short cuts their length on top and at the sides
  const STRANDS = {
    buzz: { n: 2200, top: 0.17, side: 0.11, w: 0.028, lift: 0.06, seg: 1 },
    crop: { n: 3200, top: 0.9, side: 0.26, w: 0.065, lift: 0.16, seg: 2 },
    short: { n: 3000, top: 1.6, side: 0.62, w: 0.085, lift: 0.3, seg: 3 },
    slick: { n: 2200, top: 2.6, side: 1.3, w: 0.065, lift: 0.12, seg: 4 },
    bob: { n: 1400, w: 0.12, lift: 0.34 },
    wavy: { n: 1300, w: 0.13, lift: 0.45 },
    long: { n: 1300, w: 0.13, lift: 0.4 },
    ponytail: { n: 1500, w: 0.07, lift: 0.08, seg: 5 },
    bun: { n: 1500, w: 0.07, lift: 0.08, seg: 5 },
  };
  // curls and coils, grown from the outside of the shell
  const COILS = {
    curly: { n: 1100, len: 0.95, r: 0.16, turns: 1.5, w: 0.085, seg: 8 },
    afro: { n: 1900, len: 0.55, r: 0.12, turns: 1.2, w: 0.085, seg: 6 },
  };

  function strandTex(fringe) {
    const key = 'hair' + (fringe ? 'F' : '');
    let t = texCache.get(key);
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    if (!fringe) {
      g.fillStyle = '#c8c8c8';
      g.fillRect(0, 0, 512, 512);
    }
    const r = rng(41);
    for (let i = 0; i < (fringe ? 2600 : 1700); i++) {
      const x = r() * 512, shade = Math.round(110 + r() * 145);
      g.strokeStyle = `rgb(${shade},${shade},${shade})`;
      g.lineWidth = 0.8 + r() * 2.4;
      // curtains thin out toward the tips (canvas bottom = the ends)
      const y0 = fringe ? 0 : r() * 512, len = fringe ? 360 + r() * 152 : 50 + r() * 120;
      g.beginPath();
      g.moveTo(x, y0);
      g.bezierCurveTo(x + (r() - 0.5) * 14, y0 + len * 0.33, x + (r() - 0.5) * 14, y0 + len * 0.66, x + (r() - 0.5) * 10, y0 + len);
      g.stroke();
    }
    t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.wrapT = fringe ? T.ClampToEdgeWrapping : T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.userData = { shared: true };
    texCache.set(key, t);
    return t;
  }
  const hairMat = (color, fringe) =>
    mat(`hair|${color}|${fringe ? 1 : 0}`, () => {
      const m = new T.MeshStandardMaterial({ color: new T.Color(color).multiplyScalar(1.35), map: strandTex(fringe), roughness: 0.62, metalness: 0.05, side: T.DoubleSide });
      if (fringe) m.alphaTest = 0.4;
      return m;
    });

  function headUV(B, pos) {
    const n = pos.length / 3, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      uv[i * 2] = (thetaOf(B, pos[i * 3], pos[i * 3 + 2]) / (2 * PI)) * 4;
      uv[i * 2 + 1] = (pos[i * 3 + 1] - B.eye.y) / (7 * B.k);
    }
    return uv;
  }

  // a strip of triangles over a grid of points rows[r][c]
  function grid(rows, uvAt) {
    const R = rows.length, C = rows[0].length;
    const pos = new Float32Array(R * C * 3), uv = new Float32Array(R * C * 2), index = [];
    for (let r = 0; r < R; r++)
      for (let c = 0; c < C; c++) {
        const i = r * C + c, p = rows[r][c];
        pos.set([p.x, p.y, p.z], i * 3);
        uv.set(uvAt(r / (R - 1), c / (C - 1)), i * 2);
        if (r < R - 1 && c < C - 1) index.push(i, i + C, i + 1, i + 1, i + C, i + C + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }

  // a tapering tube along points, merged into one list of triangles
  function tube(list, points, r0, r1, radial = 6, segs = 10) {
    const curve = new T.CatmullRomCurve3(points);
    const frames = curve.computeFrenetFrames(segs, false);
    const base = list.pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), r = typeof r0 === 'function' ? r0(u) : r0 + (r1 - r0) * u;
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * 2 * PI;
        const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
        list.pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
        list.uv.push(j / radial, u * 3);
      }
    }
    for (let i = 0; i < segs; i++)
      for (let j = 0; j < radial; j++) {
        const a = base + i * (radial + 1) + j, b = a + radial + 1;
        list.index.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  function listGeo(list) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(list.pos), 3));
    geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(list.uv), 2));
    geo.setIndex(list.index);
    geo.computeVertexNormals();
    return geo;
  }

  // the ears and what joins them to the head (x and z are from the head's middle)
  const nearEar = (B, x, y, z) => Math.abs(x) > B.headW * 0.92 && y > B.eye.y - 2.4 * B.k && y < B.eye.y + 1.1 * B.k && z > -1.9 * B.k && z < 0.8 * B.k;
  // how far out the ears stand
  function earReach(B) {
    if (B.earX) return B.earX;
    const ears = topology().ears;
    let x = B.headW;
    for (let i = 0; i < D.nBody; i++) if (ears[i]) x = Math.max(x, Math.abs(B.pos[i * 3]));
    return (B.earX = x);
  }

  // how far the head reaches in each direction from its middle, to keep hair outside it
  function skull(B) {
    if (B.skull) return B.skull;
    const NA = 48, NE = 24, g = new Float32Array(NA * NE), f = facts(B), ears = topology().ears, p = B.pos, C = B.headC;
    for (let i = 0; i < D.nBody; i++) {
      if (ears[i] || (f.headW[i] < 0.3 && f.neckW[i] < 0.5)) continue;
      const x = p[i * 3] - C.x, y = p[i * 3 + 1] - C.y, z = p[i * 3 + 2] - C.z;
      if (nearEar(B, x, p[i * 3 + 1], z)) continue;
      const r = Math.hypot(x, y, z) || 1;
      const a = Math.floor(((Math.atan2(x, z) + PI) / (2 * PI)) * NA) % NA;
      const e = Math.min(NE - 1, Math.floor(((Math.asin(clamp(y / r, -1, 1)) + PI / 2) / PI) * NE));
      if (r > g[e * NA + a]) g[e * NA + a] = r;
    }
    // directions no vertex fell in take their neighbours' reach
    for (let pass = 0; pass < 8; pass++)
      for (let e = 0; e < NE; e++)
        for (let a = 0; a < NA; a++) {
          if (g[e * NA + a]) continue;
          let sum = 0, n = 0;
          for (const [da, de] of [[1, 0], [-1, 0], [0, 1]]) {
            const v = g[clamp(e + de, 0, NE - 1) * NA + ((a + da + NA) % NA)];
            if (v) { sum += v; n++; }
          }
          if (n) g[e * NA + a] = sum / n;
        }
    const at = (a, e) => g[clamp(e, 0, NE - 1) * NA + (((a % NA) + NA) % NA)];
    B.skull = (d) => {
      const u = ((Math.atan2(d.x, d.z) + PI) / (2 * PI)) * NA - 0.5;
      const v = ((Math.asin(clamp(d.y, -1, 1)) + PI / 2) / PI) * NE - 0.5;
      const a0 = Math.floor(u), e0 = Math.floor(v), fa = u - a0, fe = v - e0;
      return at(a0, e0) * (1 - fa) * (1 - fe) + at(a0 + 1, e0) * fa * (1 - fe) + at(a0, e0 + 1) * (1 - fa) * fe + at(a0 + 1, e0 + 1) * fa * fe;
    };
    return B.skull;
  }

  // the back of the neck and body, and the tops of the shoulders, for long hair to lie on
  function bodyUnder(B) {
    if (B.under) return B.under;
    const f = facts(B), p = B.pos, cell = 0.6 * B.k;
    const back = new Map(), front = new Map(), top = new Map();
    const key = (a, b) => a * 1000 + b;
    for (let i = 0; i < D.nBody; i++) {
      if (f.headW[i] > 0.5 || f.arm[i] > 0.6) continue;
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
      if (y < B.neck.y - 18 * B.k) continue;
      const kb = key(Math.round(x / cell), Math.round(y / cell)), kt = key(Math.round(x / cell), Math.round(z / cell));
      if (!back.has(kb) || z < back.get(kb)) back.set(kb, z);
      if (!front.has(kb) || z > front.get(kb)) front.set(kb, z);
      if (y < B.chin && (!top.has(kt) || y > top.get(kt))) top.set(kt, y);
    }
    const near = (m, a, b, better) => {
      let v = null;
      for (let da = -1; da <= 1; da++)
        for (let db = -1; db <= 1; db++) {
          const q = m.get(key(a + da, b + db));
          if (q != null && (v == null || better(q, v))) v = q;
        }
      return v;
    };
    B.under = {
      back: (x, y) => near(back, Math.round(x / cell), Math.round(y / cell), (q, v) => q < v),
      front: (x, y) => near(front, Math.round(x / cell), Math.round(y / cell), (q, v) => q > v),
      top: (x, z) => near(top, Math.round(x / cell), Math.round(z / cell), (q, v) => q > v),
    };
    return B.under;
  }

  // many strands as flat tapered ribbons in one mesh. Their normals are the head's,
  // so the hair lights as one mass, and each strand has its own shade.
  const strandBuffer = () => ({ pos: [], nrm: [], col: [], index: [] });
  function ribbon(buf, B, pts, width, base, shade, twist = 0) {
    const n = pts.length, C = B.headC, start = buf.pos.length / 3;
    const t = V(0, 0, 0), out = V(0, 0, 0), side = V(0, 0, 0), c = new T.Color();
    for (let i = 0; i < n; i++) {
      const p = pts[i], u = i / (n - 1);
      t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      out.subVectors(p, C);
      if (p.y < B.eye.y) out.y *= smooth(B.chin, B.eye.y, p.y);
      out.normalize();
      side.crossVectors(t, out);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      // turned a little, so edges seen side on still have some body
      if (twist) side.multiplyScalar(Math.cos(twist)).addScaledVector(out, Math.sin(twist));
      side.multiplyScalar((width * (0.3 + 0.7 * smooth(0, 0.22, u)) * (1 - 0.8 * u * u)) / 2);
      buf.pos.push(p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z);
      const ny = out.y * 0.8 + 0.2, l = Math.hypot(out.x, ny, out.z) || 1;
      buf.nrm.push(out.x / l, ny / l, out.z / l, out.x / l, ny / l, out.z / l);
      // a soft band of shine round the top of the head, as hair has
      const band = Math.exp(-(((out.y - 0.6) / 0.18) ** 2));
      c.copy(base).multiplyScalar(shade * (0.8 + 0.28 * u) * (1 + 0.45 * band));
      buf.col.push(c.r + 0.005 * band, c.g + 0.004 * band, c.b + 0.004 * band, c.r + 0.005 * band, c.g + 0.004 * band, c.b + 0.004 * band);
    }
    for (let i = 0; i < n - 1; i++) {
      const a = start + i * 2;
      buf.index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  function strandGeo(buf) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(buf.pos), 3));
    geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(buf.nrm), 3));
    geo.setAttribute('color', new T.BufferAttribute(new Float32Array(buf.col), 3));
    geo.setIndex(buf.index);
    // fine hairs light up but throw no shadow of their own: the shell under them does
    geo.userData.noShadow = true;
    return geo;
  }
  const strandMat = () => mat('strands', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0, side: T.DoubleSide }));

  // points spread evenly over a mesh, each with its normal and its value of f
  function rootsOn(m, f, count, r) {
    const nrm = normalsOf(m.pos, m.index), tri = [], area = [];
    const at = (i) => V(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]);
    let total = 0;
    for (let i = 0; i < m.index.length; i += 3) {
      const a = at(m.index[i]), b = at(m.index[i + 1]), c = at(m.index[i + 2]);
      total += b.sub(a).cross(c.sub(a)).length() / 2;
      tri.push(i);
      area.push(total);
    }
    const out = [];
    for (let n = 0; n < count && total > 0; n++) {
      const want = ((n + r()) / count) * total;
      let lo = 0, hi = area.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (area[mid] < want) lo = mid + 1;
        else hi = mid;
      }
      const i = tri[lo], ia = m.index[i], ib = m.index[i + 1], ic = m.index[i + 2];
      let u = r(), v = r();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      const w = 1 - u - v;
      const p = at(ia).multiplyScalar(w).addScaledVector(at(ib), u).addScaledVector(at(ic), v);
      const nn = V(nrm[ia * 3] * w + nrm[ib * 3] * u + nrm[ic * 3] * v, nrm[ia * 3 + 1] * w + nrm[ib * 3 + 1] * u + nrm[ic * 3 + 1] * v, nrm[ia * 3 + 2] * w + nrm[ib * 3 + 2] * u + nrm[ic * 3 + 2] * v).normalize();
      out.push({ p, n: nn, f: f ? f[m.from[ia]] * w + f[m.from[ib]] * u + f[m.from[ic]] * v : 1 });
    }
    return out;
  }

  // where a ponytail or bun is tied
  const tieAt = (B, style) => V(0, B.eye.y + (style === 'bun' ? 1.9 : 0.9) * B.k, B.headBack - 0.15 * B.k);
  const PART = -0.55; // the parting of longer hair, in inches from the middle

  // the way a strand sets off from its root, along the skin
  function flowAt(B, style, q) {
    const k = B.k, p = q.p, d = V(0, 0, 0);
    if (style === 'slick') {
      if (p.x < 1.15 * k) d.set(-1, -0.1, -0.45);
      else d.set(0.8, -0.55, -0.2);
    } else if (style === 'ponytail' || style === 'bun') d.subVectors(tieAt(B, style), p);
    else if (style === 'bob' || style === 'long' || style === 'wavy') {
      // out from the parting on top, straight down at the back
      const behind = smooth(B.headC.z + 0.4 * k, B.headC.z - 1.4 * k, p.z);
      d.set((Math.sign(p.x - PART * k) || 1) * (1 - 0.92 * behind), -0.3 - 0.7 * behind, p.z > B.headC.z + 1.6 * k ? -0.55 : -0.15);
    }
    else if (p.z > B.headC.z + 1.3 * k && p.y > B.eye.y + 2 * k) d.set((p.x + 0.6 * k) / (6 * k), 0.75, 0.35);
    else d.subVectors(p, V(0.35 * k, B.top - 0.4 * k, B.headC.z - 1.3 * k));
    d.addScaledVector(q.n, -d.dot(q.n));
    return d.lengthSq() < 1e-6 ? V(0, -1, 0) : d.normalize();
  }

  // push a point out to at least m clear of the head
  function clearHead(B, p, m) {
    const d = p.clone().sub(B.headC), r = d.length() || 1;
    const R = skull(B)(d.divideScalar(r)) + m;
    if (r < R) p.copy(B.headC).addScaledVector(d, R);
  }

  // a short cut: a few segments from the root, combed along the flow and
  // following the curve of the head
  function cutStrand(B, style, q, len, lift) {
    const k = B.k, spec = STRANDS[style], C = B.headC, pts = [q.p.clone().addScaledVector(q.n, 0.015 * k)];
    const dir = flowAt(B, style, q), pos = pts[0].clone(), step = len / spec.seg;
    const d = V(0, 0, 0), r0 = pos.distanceTo(C);
    const tied = style === 'ponytail' || style === 'bun';
    for (let s = 1; s <= spec.seg; s++) {
      const u = s / spec.seg;
      pos.addScaledVector(dir, step);
      if (!tied) pos.y -= 0.16 * u * u * step;
      d.subVectors(pos, C).normalize();
      const R = clamp(skull(B)(d) + 0.02 * k, r0 - 1.1 * k, r0 + 0.25 * k);
      pos.copy(C).addScaledVector(d, R + lift * Math.sin((u * PI) / 2));
      dir.addScaledVector(d, -dir.dot(d)).normalize();
      pts.push(pos.clone());
    }
    return pts;
  }

  // longer hair: walk down from the root, over the head, then hang and lie on the
  // body. Locks that start forward of the shoulders hang down the front.
  function longStrand(B, style, q, r, over, inner) {
    const k = B.k, C = B.headC, under = bodyUnder(B), spec = STRANDS[style];
    const behind = smooth(C.z + 1.5 * k, C.z - 2.5 * k, q.p.z);
    const end = style === 'bob' ? B.chin + (-0.25 - r() * 0.45) * k : B.neck.y - (style === 'long' ? 5.5 + 3 * behind + r() * 1.4 : 1.8 + 1.4 * behind + r() * 1.2) * k;
    const lift = spec.lift * k * (inner ? 0.1 + r() * 0.3 : 0.3 + r() * 0.65), phase = r() * 2 * PI;
    const wave = (style === 'wavy' ? 0.24 : style === 'long' ? 0.07 : 0.03) * k;
    const pos = q.p.clone().addScaledVector(q.n, 0.02 * k), pts = [pos.clone()];
    const dir = flowAt(B, style, q);
    const step = 0.8 * k, side = Math.sign(q.p.x - PART * k) || 1, gap = (0.22 + over) * k, spread = (r() - 0.35) * 0.09 * k;
    let front = null;
    for (let s = 1; s < 34 && pos.y > end; s++) {
      // gravity takes over along the length
      dir.multiplyScalar(0.72);
      dir.y -= 0.28 + 0.4 * smooth(0, 6, s);
      if (front === null && pos.y < B.chin + 0.3 * k) front = style !== 'bob' && pos.z > C.z + 0.3 * k;
      if (front === false && style !== 'bob' && pos.z > C.z - 2 * k) dir.z -= 0.3;
      // a bob turns in under the jaw
      if (style === 'bob' && pos.y < B.eye.y - 1.9 * k) dir.x -= Math.sign(pos.x) * 0.3;
      dir.normalize();
      pos.addScaledVector(dir, step);
      // locks fan out as they hang, rather than gathering into ropes
      if (s > 4 && style !== 'bob') pos.x += side * spread;
      // clear of the head, fuller the further from the root
      clearHead(B, pos, lift * Math.sin(Math.min(1, s / 4) * PI * 0.5) + 0.04 * k);
      // over the ears, not through them
      if (nearEar(B, pos.x, pos.y, pos.z - C.z) && style !== 'bob') pos.x = Math.sign(pos.x) * Math.max(Math.abs(pos.x), earReach(B) + 0.08 * k + lift * 0.2);
      // and never across the face: swept aside from the forehead down
      if (pos.z > C.z + 1.1 * k && pos.y < B.eye.y + 2.7 * k && pos.y > B.chin - 1.5 * k && pos.x * side < B.headW * 0.98) {
        const out = B.headW * (0.98 + r() * 0.08);
        pos.x = side * (pos.y > B.eye.y + 1.6 * k ? Math.min(out, pos.x * side + 0.55 * k) : out);
      }
      if (pos.y < B.chin) {
        // down the front or the back, easing round the body rather than jumping to it
        if (front) {
          const zf = under.front(pos.x, pos.y - 0.6 * k);
          if (zf != null && pos.z < zf + gap) pos.z = Math.min(zf + gap + lift * 0.2, pos.z + 0.75 * k);
          const top = under.top(pos.x, pos.z);
          if (top != null && pos.y < top + gap && pos.y > B.neck.y - 2.5 * k && Math.abs(pos.x) > 0.8 * B.headW) pos.y = top + gap;
        } else if (pos.z < C.z) {
          const zb = under.back(pos.x, pos.y - 0.8 * k);
          if (zb != null && pos.z > zb - gap) pos.z = Math.max(zb - gap - lift * 0.3, pos.z - 0.9 * k);
        }
      }
      const th = Math.atan2(pos.x, pos.z - C.z), w = Math.sin(s * 0.85 + phase) * wave * Math.min(1, s / 5);
      pts.push(pos.clone().add(V(Math.cos(th) * w, 0, -Math.sin(th) * w)));
    }
    return pts;
  }

  // a coil or curl standing out from a point on the shell
  function coil(B, q, spec, len, r) {
    const k = B.k, axis = q.n.clone().add(V((r() - 0.5) * 0.7, -0.25 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.7)).normalize();
    const e1 = V(0, 1, 0).cross(axis);
    if (e1.lengthSq() < 1e-4) e1.set(1, 0, 0);
    e1.normalize();
    const e2 = axis.clone().cross(e1), phase = r() * 2 * PI, rad = spec.r * k * (0.7 + r() * 0.6), turn = (r() < 0.5 ? -1 : 1) * spec.turns * 2 * PI;
    const pts = [];
    for (let s = 0; s <= spec.seg; s++) {
      const u = s / spec.seg, a = phase + turn * u, grow = Math.min(1, u * 3);
      pts.push(q.p.clone().addScaledVector(axis, (u - 0.25) * len).addScaledVector(e1, Math.cos(a) * rad * grow).addScaledVector(e2, Math.sin(a) * rad * grow));
    }
    return pts;
  }

  // all the hair for a style, in rest position (it moves with the head)
  // the height of a hat's lower edge in each direction round the head
  const hatRim = (B, hat, th) => B.eye.y + (hat === 'beanie' ? 1.55 : 1.9) * B.k - (1 - Math.cos(th)) * (hat === 'beanie' ? 0.55 : 0.4) * B.k;

  function hairMeshes(B, P, headTris, style, color, fz, over, hat, detail = 1) {
    const out = [];
    const k = B.k;
    const sh = SHELLS[style];
    if (!sh) return out;
    const r = rng(style.length * 131 + Math.round(B.eye.y * 10));
    const f = P.field((i) => {
      const x = P.pos[i * 3], y = P.pos[i * 3 + 1], z = P.pos[i * 3 + 2];
      if (fz.headish[i] < 0.5 || (P.ear[i] && y < B.eye.y + 0.7 * k)) return -1;
      const th = thetaOf(B, x, z);
      // a hairline is never a ruled edge
      const ragged = (Math.sin(th * 23) * 0.07 + Math.sin(th * 57 + 2) * 0.05) * k;
      const v = y - hairY(B, th) - ragged - (sh.lift && z > B.headC.z ? sh.lift * k * 0.5 : 0);
      return hat ? Math.min(v, hatRim(B, hat, th) + 0.35 * k - y) : v;
    });
    const [scalp] = P.cut(headTris, f);
    const m = part(P, scalp);
    relax(m, 2);
    const skinPos = m.pos.slice();
    const noise = m.from.map(() => r() - 0.5);
    // the hairline fades into the skin instead of ending in a cut edge
    const fade = new Float32Array(m.from.length * 4).fill(1);
    for (let i = 0; i < m.from.length; i++) {
      const above = m.pos[i * 3 + 1] - hairY(B, thetaOf(B, m.pos[i * 3], m.pos[i * 3 + 2]));
      fade[i * 4 + 3] = smooth(-0.12 * k, 0.4 * k, above) * (style === 'buzz' ? 0.55 : 1);
    }
    inflate(m, (i, x, y, z) => {
      const up = smooth(B.eye.y + 1.4 * k, B.top - 0.6 * k, y);
      let t = sh.side + (sh.top - sh.side) * up;
      const front = smooth(B.headC.z, B.headFront, z);
      t *= 0.08 + 0.92 * smooth(0, (style === 'afro' ? 1.4 : 0.8 + front * 0.9) * k, f[m.from[i]]);
      if (sh.part && x > 0.9 * k && x < 1.4 * k && y > B.eye.y + 2 * k) t *= 0.35;
      if (sh.top > 1.5) t *= z > B.headC.z + 1.5 * k ? 0.7 : 1;
      const clump = Math.sin((x / k) * 4.1 + (z / k) * 1.3) * Math.sin((y / k) * 3.3 - (x / k) * 1.7);
      return (t + clump * sh.noise * 0.9 + noise[i] * sh.noise * 0.5 + 0.02) * k;
    });
    relax(m, 1);
    const shell = geoOf(m.pos, m.index, headUV(B, m.pos));
    shell.setAttribute('color', new T.BufferAttribute(fade, 4));
    const under = mat('hairunder|' + color, () => {
      const u = hairMat(color).clone();
      u.color.multiplyScalar(0.8);
      return Object.assign(u, { vertexColors: true, transparent: true, roughness: 0.95, metalness: 0 });
    });
    out.push({ geo: shell, mat: under });

    const buf = strandBuffer();
    const base = new T.Color(color).multiplyScalar(1.08);
    const thin = (s) => Math.max(200, Math.round(s * detail)), wide = 1 / Math.sqrt(detail);
    const hairline = (q) => smooth(-0.05 * k, 0.7 * k, q.f);
    const shade = () => 0.72 + r() * 0.62;
    const hidden = (p) => hat && p.y > hatRim(B, hat, thetaOf(B, p.x, p.z)) - 0.1 * k;
    const sm = { pos: skinPos, index: m.index, from: m.from };

    const coils = COILS[style];
    if (coils) {
      // curls stand out from the shell, so they grow from its outer face
      for (const q of rootsOn({ pos: m.pos, index: m.index, from: m.from }, f, thin(coils.n), r)) {
        if (hidden(q.p)) continue;
        const len = coils.len * k * (0.35 + 0.65 * hairline(q)) * (0.7 + r() * 0.6);
        ribbon(buf, B, coil(B, q, coils, len, r), coils.w * k * wide, base, shade());
      }
    }
    const spec = STRANDS[style];
    if (spec) {
      const long = style === 'bob' || style === 'long' || style === 'wavy';
      const roots = rootsOn(sm, f, thin(spec.n), r);
      if (long) {
        // extra fine hairs along the front edge, so the hairline is not a ruled line
        const front = rootsOn(sm, f, thin(spec.n * 4), r).filter((q) => q.f < 0.45 * k && q.p.z > B.headC.z + 1.2 * k);
        for (const q of front.slice(0, thin(260))) roots.push({ ...q, fine: true });
      }
      // under a hat, only what comes out below the rim shows of a long lock
      const lock = (q, inner, width, tone, twist) => {
        let pts = longStrand(B, style, q, r, over, inner);
        if (hat) {
          const i = pts.findIndex((p) => !hidden(p));
          if (i < 0 || pts.length - i < 3) return;
          pts = pts.slice(i);
        }
        ribbon(buf, B, pts, width, base, tone, twist);
      };
      for (const q of roots) {
        if (!long && hidden(q.p)) continue;
        if (style === 'slick' && Math.abs(q.p.x - 1.15 * k) < 0.07 * k) continue;
        if (long && Math.abs(q.p.x - PART * k) < 0.035 * k && q.p.y > B.eye.y + 2.5 * k) continue;
        const edge = hairline(q);
        if (long) {
          // a layer of broad locks underneath, finer strands over them
          const inner = !q.fine && edge > 0.85 && r() < 0.4;
          if (q.fine) lock(q, false, spec.w * k * wide * 0.4, 0.85 + r() * 0.3, (r() - 0.5) * 1.2);
          else lock(q, inner, spec.w * k * wide * (inner ? 2.3 : 1) * (0.55 + 0.45 * edge), inner ? 0.78 + r() * 0.2 : 0.86 + r() * 0.34, inner ? 0 : (r() - 0.5) * 2);
          continue;
        }
        const up = smooth(B.eye.y + 1.4 * k, B.top - 0.8 * k, q.p.y);
        const front = q.p.z > B.headC.z + 1.2 * k ? up : 0;
        const top = style === 'ponytail' || style === 'bun' ? 2.4 : spec.top, side = style === 'ponytail' || style === 'bun' ? 2.4 : spec.side;
        const len = (side + (top - side) * up) * k * (0.35 + 0.65 * edge) * (0.85 + r() * 0.3);
        const lift = spec.lift * k * (0.75 + r() * 0.5) * (1 + front * (style === 'short' ? 0.6 : 0)) * edge;
        ribbon(buf, B, cutStrand(B, style, q, len, lift), spec.w * k * wide * (0.5 + 0.5 * edge), base, shade());
      }
    }

    const back = B.headBack - 0.15 * k;
    if (style === 'ponytail') {
      const y0 = B.eye.y + 0.9 * k;
      const zb = surfaceZ(B, 0, B.neck.y - 3 * k, -1, 1) - (0.9 + over) * k;
      // out from the tie, over and down in one easy curve, thinning to the ends
      const path = new T.CatmullRomCurve3([V(0, y0, back), V(0, y0 - 0.35 * k, back - 0.85 * k), V(0, y0 - 1.6 * k, back - 1.4 * k), V(0, B.eye.y - 2.6 * k, back - 1.45 * k), V(0, B.chin - 0.8 * k, back - 1.1 * k), V(0, B.neck.y - 2.4 * k, Math.min(zb, back - 0.6 * k)), V(0, B.neck.y - 6 * k, zb - 0.2 * k)]);
      for (let i = 0; i < thin(420); i++) {
        const a = r() * 2 * PI, d = Math.sqrt(r()), stop = 0.72 + r() * 0.28, phase = r() * 6;
        const pts = [];
        for (let s = 0; s <= 14; s++) {
          const u = (s / 14) * stop, p = path.getPointAt(u);
          const full = (u < 0.25 ? 0.25 + (u / 0.25) * 0.85 : 1.1 * Math.pow(1 - (u - 0.25) / 0.75, 0.55) + 0.08) * k * d;
          pts.push(p.add(V(Math.cos(a) * full + Math.sin(u * 9 + phase) * 0.07 * k, 0, Math.sin(a) * full * 0.7)));
        }
        ribbon(buf, B, pts, 0.09 * k * wide, base, shade(), (r() - 0.5) * 2);
      }
      out.push({ geo: new T.TorusGeometry(0.55 * k, 0.16 * k, 8, 20), mat: solid('#1b1b1d', 0.8), at: V(0, y0 + 0.02 * k, back - 0.4 * k) });
    }
    if (style === 'bun') {
      const c = V(0, B.eye.y + 1.9 * k, back - 0.55 * k);
      const core = new T.SphereGeometry(1.3 * k, 20, 14);
      core.scale(1.05, 0.95, 0.85);
      out.push({ geo: core, mat: hairMat(color), at: c });
      // strands wound round the knot
      for (let i = 0; i < thin(380); i++) {
        const ax = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), u = V(0, 1, 0).cross(ax).normalize(), v = ax.clone().cross(u), start = r() * 2 * PI, rad = (1.38 + r() * 0.14) * k;
        const pts = [];
        for (let s = 0; s <= 8; s++) {
          const a = start + (s / 8) * 2.4;
          const p = u.clone().multiplyScalar(Math.cos(a) * rad).addScaledVector(v, Math.sin(a) * rad);
          p.set(p.x * 1.05, p.y * 0.95, p.z * 0.85).add(c);
          pts.push(p);
        }
        ribbon(buf, B, pts, 0.09 * k * wide, base, shade());
      }
    }
    if (style === 'locs') {
      const list = { pos: [], uv: [], index: [] };
      const pts = [];
      for (let i = 0; i < m.pos.length / 3; i++) pts.push(V(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]));
      const picked = [];
      for (let tries = 0; tries < 900 && picked.length < 110; tries++) {
        const p = pts[Math.floor(r() * pts.length)];
        const th = thetaOf(B, p.x, p.z);
        if (Math.abs(th) < 0.9 && p.y < B.eye.y + 3.2 * k) continue;
        if (picked.some((q) => q.distanceTo(p) < 0.56 * k)) continue;
        picked.push(p);
      }
      for (const p of picked) {
        const th = thetaOf(B, p.x, p.z);
        const side = Math.abs(th) < 1.3 ? Math.sign(th || 1) * 1.45 : th;
        const rad = B.headW + (0.5 + r() * 0.5) * k;
        const end = V(Math.sin(side) * rad, B.chin - (0.8 + r() * 2.8) * k, B.headC.z + Math.cos(side) * rad - 0.3 * k);
        if (Math.cos(side) < -0.3) end.z = Math.min(end.z, surfaceZ(B, end.x, end.y, -1, 1) - 0.4 * k);
        const mid = V(Math.sin(side) * (rad + 0.15 * k), B.eye.y - 0.2 * k, B.headC.z + Math.cos(side) * (rad + 0.1 * k));
        const a = p.clone().add(V(Math.sin(th) * 0.3 * k, 0.15 * k, Math.cos(th) * 0.3 * k));
        tube(list, [p, a, mid.y < p.y ? mid : p.clone().lerp(end, 0.5), end], 0.2 * k, 0.15 * k, 6, 14);
      }
      out.push({ geo: listGeo(list), mat: hairMat(color) });
    }
    if (buf.index.length) out.push({ geo: strandGeo(buf), mat: strandMat() });
    return out;
  }

  // how far inside the beard a point is (positive inside): jaw with sideburns,
  // and the moustache that joins it at the corners of the mouth
  function beardParts(B, x, y, z, full) {
    const k = B.k, ax = Math.abs(x);
    const jawTop = B.lip.y - 0.3 * k + smooth(0.9 * k, 2.3 * k, ax) * 1.65 * k;
    let jaw = Math.min(jawTop - y, y - (B.chin - (full ? 0.9 : 0.35) * k), z - (B.headC.z - 0.1 * k));
    const burn = Math.min(ax - (B.headW - 0.75 * k), z - (B.headC.z - 0.25 * k), B.headC.z + 1.6 * k - z, B.eye.y + 0.2 * k - y, y - (jawTop - 1.2 * k));
    jaw = Math.max(jaw, burn);
    const mo = Math.min(1.45 * k - ax, B.lip.y + 1.0 * k - 0.32 * ax - y, y - (B.lip.y + 0.2 * k - smooth(0.7 * k, 1.15 * k, ax) * 1.6 * k), z - (B.lip.z - 1.6 * k));
    return [jaw, mo];
  }
  const beardAt = (B, x, y, z, full) => Math.max(...beardParts(B, x, y, z, full));

  // beard and moustache grown from the jaw
  // the beard: a soft shell with short hairs growing down and out of it
  function beardMeshes(B, P, headTris, color, full, fz, detail = 1) {
    const k = B.k;
    const f = P.field((i) => {
      const x = P.pos[i * 3], y = P.pos[i * 3 + 1], z = P.pos[i * 3 + 2];
      if ((P.lip[i] && Math.abs(x) < 0.95 * k) || P.ear[i] || fz.headish[i] < 0.45) return -1;
      // the shell stops short of the painted shadow, so the edge looks soft
      const [jaw, mo] = beardParts(B, x, y, z, full);
      return Math.max(jaw - 0.12 * k, mo) + Math.sin(x * 9 / k) * Math.sin(y * 11 / k) * 0.03 * k;
    });
    const [region] = P.cut(headTris, f);
    if (!region.length) return [];
    const m = part(P, region);
    const r = rng(11);
    const noise = m.from.map(() => r() - 0.5);
    relax(m, 3);
    const skin = { pos: m.pos.slice(), index: m.index, from: m.from };
    inflate(m, (i, x, y) => {
      const chin = 1 - smooth(B.chin, B.lip.y, y) * 0.55;
      return ((full ? 0.3 : 0.06) * smooth(0, 0.7 * k, f[m.from[i]]) * chin + noise[i] * (full ? 0.1 : 0.03) * smooth(0, 0.3 * k, f[m.from[i]]) + 0.012) * k;
    });
    const geo = geoOf(m.pos, m.index, headUV(B, m.pos));
    // thin out to nothing at the edges, the way a beard does
    const rgba = new Float32Array(m.from.length * 4).fill(1);
    m.from.forEach((v, i) => (rgba[i * 4 + 3] = 0.12 + 0.88 * smooth(0, (full ? 0.42 : 0.3) * k, f[v])));
    geo.setAttribute('color', new T.BufferAttribute(rgba, 4));
    const shell = { geo, mat: mat('beard|' + color + full, () => Object.assign(hairMat(color).clone(), { vertexColors: true, transparent: true, roughness: 0.95 })) };
    const buf = strandBuffer(), base = new T.Color(color);
    for (const q of rootsOn(skin, f, Math.round((full ? 2200 : 1500) * detail), r)) {
      const p = q.p, edge = smooth(0, 0.35 * k, q.f);
      // the moustache is combed to the sides, the rest of it downwards
      const tache = p.y > B.lip.y && Math.abs(p.x) < 1.3 * k;
      const d = tache ? V(Math.sign(p.x) || 1, -0.45, 0) : V(p.x * 0.12 / k, -1, 0.15);
      d.addScaledVector(q.n, -d.dot(q.n)).normalize();
      const len = (full ? (tache ? 0.34 : 0.75) : 0.2) * k * (0.5 + 0.5 * edge) * (0.7 + r() * 0.6);
      const out = (full ? (tache ? 0.14 : 0.36) : 0.09) * k * (0.4 + r() * 0.8) * edge;
      const a = p.clone().addScaledVector(q.n, 0.02 * k);
      const b = a.clone().addScaledVector(d, len * 0.5).addScaledVector(q.n, out);
      const c = a.clone().addScaledVector(d, len).addScaledVector(q.n, out * 1.2);
      c.x += (r() - 0.5) * 0.12 * k;
      ribbon(buf, B, [a, b, c], ((full ? 0.05 : 0.035) * k) / Math.sqrt(detail), base, 0.7 + r() * 0.7, (r() - 0.5) * 1.5);
    }
    return [shell, { geo: strandGeo(buf), mat: strandMat() }];
  }

  function geoOf(pos, index, uv, colors) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    if (uv) geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    if (colors) geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }

  /* -------------------------------------------------------------- face */

  // skin colour painted per vertex: lips, a little warmth, stubble, scalp
  function skinColours(B, m, P, look, fz) {
    const k = B.k;
    const base = new T.Color(look.skin);
    const deep = base.getHSL({}).l < 0.2;
    const lip = base.clone().multiply(new T.Color(deep ? 0xe6bcc0 : B.female ? 0xe4a9ae : 0xe8bcb8));
    if (!deep) lip.lerp(new T.Color(0x9e5060), B.female ? 0.28 : 0.14);
    const seam = lip.clone().multiplyScalar(0.55);
    // how lipped each point is, eased over its neighbours so the edge is soft
    const lipW = new Float32Array(m.from.length), near = new Float32Array(m.from.length);
    for (let t = 0; t < m.index.length; t += 3)
      for (let e = 0; e < 3; e++) {
        const a = m.index[t + e], b = m.index[t + ((e + 1) % 3)];
        near[a]++;
        near[b]++;
        if (P.lip[m.from[b]]) lipW[a]++;
        if (P.lip[m.from[a]]) lipW[b]++;
      }
    for (let i = 0; i < m.from.length; i++) lipW[i] = (near[i] ? lipW[i] / near[i] : 0) * 0.5 + (P.lip[m.from[i]] ? 0.5 : 0);
    const warm = base.clone().multiply(new T.Color(0xf29a88));
    const hair = new T.Color(look.hairCol);
    const stubbleCol = new T.Color(0x3a3430).lerp(base, 0.35);
    const n = m.from.length, col = new Float32Array(n * 3), r = rng(5);
    const c = new T.Color();
    const g = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
    for (let i = 0; i < n; i++) {
      const v = m.from[i];
      const x = P.pos[v * 3], y = P.pos[v * 3 + 1], z = P.pos[v * 3 + 2];
      c.copy(base);
      const front = z > B.headC.z;
      if (fz.headish[v] > 0.4) {
        if (front) {
          const cheek = g(Math.abs(x), y, 1.6 * k, B.eye.y - 1.45 * k, 0.85 * k, 0.65 * k);
          c.lerp(warm, cheek * (B.female ? 0.34 : 0.18));
          c.lerp(warm, g(x, y, 0, B.eye.y - 1.35 * k, 0.45 * k, 0.4 * k) * 0.22);
          const socket = g(Math.abs(x), y, B.eyes[0].c.x, B.eye.y, 0.75 * k, 0.5 * k);
          c.multiplyScalar(1 - socket * 0.09);
          c.lerp(warm, g(Math.abs(x), y, B.eyes[0].c.x, B.eye.y + 0.3 * k, 0.6 * k, 0.2 * k) * 0.3);
          if (look.stubble) {
            const jaw = smooth(0, 0.5 * k, B.lip.y - 0.2 * k + smooth(0.9 * k, 2.4 * k, Math.abs(x)) * 1.5 * k - y);
            const mo = g(x, y, 0, B.lip.y + 0.45 * k, 1 * k, 0.28 * k);
            c.lerp(stubbleCol, Math.max(jaw * 0.45, mo * 0.5));
          }
        }
        if (P.ear[v]) c.lerp(warm, 0.22);
        if (lipW[i] > 0) c.lerp(P.nrm[v * 3 + 2] < 0.3 && Math.abs(y - B.lip.y) < 0.22 * k ? seam : lip, lipW[i]);
        if (!P.lip[v] && front && look.beard) {
          // shadow under the beard, so its edge is soft
          const b = beardAt(B, x, y, z, look.beard === 'full');
          if (b > -0.45 * k) c.lerp(hair, smooth(-0.45 * k, 0.2 * k, b) * 0.72);
        }
        // the scalp under the hair takes its colour, so no bare patches show
        if (look.hair !== 'bald' && !(P.ear[v] && y < B.eye.y + 0.7 * k)) {
          const s = y - hairY(B, thetaOf(B, x, z));
          if (s > -0.35 * k) c.lerp(hair, smooth(-0.35 * k, 0.45 * k, s) * (look.hair === 'buzz' ? 0.75 : 0.55));
        }
      }
      // a little shade where faces have it: nostrils and under the jaw
      const down = P.nrm[v * 3 + 1];
      if (front && Math.abs(x) < 0.75 * k && down < -0.4 && y < B.eye.y - 1.5 * k && y > B.eye.y - 2.15 * k) c.multiplyScalar(0.74);
      else if (fz.headish[v] > 0.2 && down < -0.55 && y < B.lip.y - 0.7 * k) c.multiplyScalar(0.87);
      if (fz.hand[v] > 0.5) c.lerp(warm, 0.06);
      c.multiplyScalar(0.975 + r() * 0.05);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return col;
  }

  // hairs for the eyebrows, white on clear: u runs out from the nose, and the
  // top edge of the brow is at the bottom of the canvas
  function browTex() {
    let t = texCache.get('brow');
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d'), r = rng(9);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 24;
    g.beginPath();
    g.moveTo(22, 32);
    g.lineTo(214, 32);
    g.stroke();
    for (let i = 0; i < 420; i++) {
      const x = 4 + r() * 236, u = x / 256, y = 8 + r() * 36, a = 0.75 - u * 0.75 + (r() - 0.5) * 0.3, len = (13 + r() * 14) * (1 - u * 0.35);
      g.strokeStyle = `rgba(255,255,255,${0.45 + r() * 0.5})`;
      g.lineWidth = 1.2 + r() * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.6, x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
    t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.userData = { shared: true };
    texCache.set('brow', t);
    return t;
  }

  // an eyeball painted from its front: the pupil is at the top of the canvas
  function eyeTex(color) {
    const key = 'eye|' + color;
    let t = texCache.get(key);
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d'), r = rng(17);
    g.fillStyle = '#d9d3cf';
    g.fillRect(0, 0, 256, 256);
    // the white greys and warms away from the middle
    const sc = g.createLinearGradient(0, 48, 0, 150);
    sc.addColorStop(0, 'rgba(150,100,90,0)');
    sc.addColorStop(1, 'rgba(150,100,90,0.55)');
    g.fillStyle = sc;
    g.fillRect(0, 48, 256, 208);
    const iris = new T.Color(color), hsl = iris.getHSL({}, T.SRGBColorSpace);
    if (hsl.l < 0.2) iris.lerp(new T.Color('#6b4426'), 0.45);
    const shade = (f) => '#' + iris.clone().multiplyScalar(f).getHexString();
    const I = 42, P = 16;
    g.fillStyle = shade(1);
    g.fillRect(0, 0, 256, I);
    for (let i = 0; i < 240; i++) {
      const x = r() * 256, y = P + r() * (I - P) * 0.5;
      g.strokeStyle = shade(r() < 0.5 ? 1.9 : 0.5);
      g.globalAlpha = 0.25 + r() * 0.5;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 6, y + 6 + r() * 16);
      g.stroke();
    }
    g.globalAlpha = 1;
    // the dark ring round the iris, soft into the white
    const ring = g.createLinearGradient(0, I - 9, 0, I + 4);
    ring.addColorStop(0, 'rgba(20,12,8,0)');
    ring.addColorStop(0.55, 'rgba(20,12,8,0.75)');
    ring.addColorStop(1, 'rgba(20,12,8,0)');
    g.fillStyle = ring;
    g.fillRect(0, I - 9, 256, 13);
    g.fillStyle = '#070505';
    g.fillRect(0, 0, 256, P);
    t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.userData = { shared: true };
    texCache.set(key, t);
    return t;
  }

  // little hairs for the eyebrows, lying on the brow ridge and combed outwards
  function browHairs(B, color, detail = 1) {
    const k = B.k, r = rng(23), pos = [], nrm = [], col = [], index = [];
    const base = new T.Color(color), tint = new T.Color();
    const fem = B.female ? 1 : 0;
    B.eyes.forEach(({ c }) => {
      const s = Math.sign(c.x);
      const xAt = (u) => c.x + s * (-0.6 + u * 1.38) * k;
      const yAt = (u) => c.y + (0.58 + 0.2 * Math.sin(u * PI * 0.8) - 0.1 * u) * k * (fem ? 1.12 : 1);
      const wAt = (u) => (fem ? 0.1 : 0.15) * (1 - 0.55 * u) * (0.65 + 0.35 * Math.min(1, u * 4)) * k;
      // how far forward the skin is over the brow, sampled once
      const NU = 8, TS = [-1.6, 0, 1.8];
      const zs = TS.map((t) => Array.from({ length: NU + 1 }, (_, i) => surfaceZ(B, xAt(i / NU), yAt(i / NU) + t * wAt(i / NU), 1, 0.3)));
      const zAt = (x, y) => {
        const u = clamp((s * (x - c.x) / k + 0.6) / 1.38, 0, 1), i = Math.min(NU - 1, Math.floor(u * NU)), f = u * NU - i;
        const t = clamp((y - yAt(u)) / wAt(u), TS[0], TS[2]), j = t < 0 ? 0 : 1, g = (t - TS[j]) / (TS[j + 1] - TS[j]);
        const lo = zs[j][i] * (1 - f) + zs[j][i + 1] * f, hi = zs[j + 1][i] * (1 - f) + zs[j + 1][i + 1] * f;
        return lo + (hi - lo) * g;
      };
      const n = Math.round((fem ? 105 : 150) * Math.max(0.35, detail));
      for (let h = 0; h < n; h++) {
        const u = (h + r()) / n, across = r() * 1.5 - 0.6;
        // up at the nose, flat along the middle, down at the tail
        const a = 1.35 - 1.55 * Math.min(1, u * 2.2) - 0.25 * u + (r() - 0.5) * 0.35 - across * 0.18;
        const len = (0.2 + r() * 0.14) * (1 - 0.3 * u) * k, w = (0.016 + r() * 0.01) * k;
        const x0 = xAt(u), y0 = yAt(u) + across * wAt(u) - 0.05 * k;
        const dx = s * Math.cos(a) * len, dy = Math.sin(a) * len;
        const px = -dy / len, py = dx / len;
        const i0 = pos.length / 3;
        const x1 = x0 + dx * 0.55, y1 = y0 + dy * 0.6, x2 = x0 + dx, y2 = y0 + dy;
        const z0 = zAt(x0, y0) + 0.02 * k, z1 = zAt(x1, y1) + 0.055 * k, z2 = zAt(x2, y2) + 0.035 * k;
        pos.push(x0 + px * w, y0 + py * w, z0, x0 - px * w, y0 - py * w, z0, x1 + px * w * 0.7, y1 + py * w * 0.7, z1, x1 - px * w * 0.7, y1 - py * w * 0.7, z1, x2, y2, z2);
        tint.copy(base).multiplyScalar(0.75 + r() * 0.55);
        for (let v = 0; v < 5; v++) {
          nrm.push(s * 0.12, 0.18, 0.975);
          col.push(tint.r, tint.g, tint.b);
        }
        index.push(i0, i0 + 1, i0 + 2, i0 + 2, i0 + 1, i0 + 3, i0 + 2, i0 + 3, i0 + 4);
      }
    });
    return strandGeo({ pos, nrm, col, index });
  }

  // eyeballs, brows, lashes, teeth and the dark of an open mouth
  function faceParts(B, look) {
    const k = B.k, out = [];
    const color = look.eyes || '#4a2e1c';
    const ball = mat('eyeball|' + color, () => new T.MeshStandardMaterial({ map: eyeTex(color), vertexColors: true, roughness: 0.18, metalness: 0 }));
    const glint = mat('glint', () => new T.MeshBasicMaterial({ color: 0xf4f6ff }));
    B.eyes.forEach(({ c, r }) => {
      const fine = !(look.detail < 1);
      const geo = new T.SphereGeometry(r * 0.97, fine ? 32 : 14, fine ? 24 : 10);
      geo.rotateX(PI / 2);
      // the upper lid shades the top of the eye
      const at = geo.attributes.position, shade = new Float32Array(at.count * 3);
      for (let i = 0; i < at.count; i++) shade.fill((1 - 0.5 * smooth(-0.05 * r, 0.6 * r, at.getY(i))) * (1 - 0.18 * smooth(0.45 * r, r, Math.abs(at.getX(i)))), i * 3, i * 3 + 3);
      geo.setAttribute('color', new T.BufferAttribute(shade, 3));
      out.push({ geo, mat: ball, at: c });
      out.push({ geo: new T.SphereGeometry(r * 0.065, fine ? 8 : 4, fine ? 6 : 3), mat: glint, at: c.clone().add(V(r * 0.2, r * 0.17, r * 0.95)) });
    });
    // brows: single hairs over a faint shadow of them
    const browCol = new T.Color(look.hairCol).lerp(new T.Color(look.skin), 0.1).multiplyScalar(0.6);
    const under = mat('brow|' + browCol.getHexString(), () => new T.MeshStandardMaterial({ color: browCol, map: browTex(), transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.85, side: T.DoubleSide }));
    B.eyes.forEach(({ c }) => {
      const s = Math.sign(c.x), pts = [], wid = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const x = c.x + s * (-0.6 + u * 1.38) * k;
        const y = c.y + (0.58 + 0.2 * Math.sin(u * PI * 0.8) - 0.1 * u) * k * (B.female ? 1.12 : 1);
        pts.push(V(x, y, surfaceZ(B, x, y, 1, 0.3) + 0.02 * k));
        wid.push((B.female ? 0.11 : 0.15) * (1 - 0.6 * u) * (0.6 + 0.4 * Math.min(1, u * 4)) * k);
      }
      const rows = [pts.map((p, i) => p.clone().add(V(0, wid[i], -0.02 * k))), pts, pts.map((p, i) => p.clone().add(V(0, -wid[i] * 0.6, -0.02 * k)))];
      out.push({ geo: grid(rows, (v, u) => [u, v]), mat: under });
    });
    out.push({ geo: browHairs(B, '#' + browCol.getHexString(), look.detail || 1), mat: strandMat() });
    if (B.open) {
      const mouthIn = new T.SphereGeometry(1, 16, 10);
      mouthIn.scale(0.72 * k, 0.36 * k, 0.35 * k);
      out.push({ geo: mouthIn, mat: solid('#2a0c0c', 0.9), at: V(0, B.lip.y - 0.05 * k, B.lip.z - 0.75 * k) });
    }
    return out;
  }

  /* ------------------------------------------------------------- shoes */

  // a shoe built round one foot, in rest position (it moves with the foot)
  function shoe(B, side, style, color) {
    const t = topology(), f = facts(B), p = B.pos, k = B.k;
    const foot = B_['foot_' + side], ball = B_['ball_' + side];
    const verts = [];
    for (let i = 0; i < D.nBody; i++) {
      let w = 0;
      for (let c = 0; c < 4; c++) if (t.skinI[i * 4 + c] === foot || t.skinI[i * 4 + c] === ball) w += t.skinW[i * 4 + c];
      if (w > 0.5 && f.legT[i] > 1.9) verts.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]);
    }
    if (!verts.length) return [];
    let z0 = 1e9, z1 = -1e9;
    verts.forEach((v) => {
      z0 = Math.min(z0, v[2]);
      z1 = Math.max(z1, v[2]);
    });
    z0 -= 0.28 * k;
    z1 += 0.42 * k;
    const ankle = B.head[foot];
    const N = 16, M = 20;
    const secs = [];
    let cx = ankle.x;
    for (let i = 0; i <= N; i++) {
      const u = i / N, z = z0 + (z1 - z0) * u;
      const near = verts.filter((v) => Math.abs(v[2] - z) < 0.7 * k && v[1] < ankle.y + 0.4 * k);
      let lo = 1e9, hi = -1e9, top = 0;
      near.forEach((v) => {
        lo = Math.min(lo, v[0]);
        hi = Math.max(hi, v[0]);
        top = Math.max(top, v[1]);
      });
      if (near.length) cx = (lo + hi) / 2;
      else {
        lo = cx - 1.5 * k;
        hi = cx + 1.5 * k;
      }
      const round = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - 0.5) / 0.505, 3.4)), 0.42);
      const hw = Math.max(0.2 * k, ((hi - lo) / 2 + 0.24 * k) * round);
      // height of the upper: high round the ankle, low over the toes
      let h = u < 0.42 ? ankle.y + 0.55 * k : ankle.y + 0.55 * k - smooth(0.42, 0.86, u) * (ankle.y - 1.25 * k);
      h = Math.max(h, Math.min(top + 0.25 * k, ankle.y + 0.6 * k));
      if (style === 'boots' && u < 0.55) h = ankle.y + 2.2 * k - smooth(0.34, 0.55, u) * 2 * k;
      if (style === 'smart') h *= 0.9;
      h *= u > 0.94 ? 0.86 : u < 0.05 ? 0.9 : 1;
      secs.push({ z, cx, hw, h });
    }
    const loft = (y0, y1At, wAdd, pinch) => {
      const rows = secs.map((s) => {
        const row = [];
        for (let j = 0; j <= M; j++) {
          const a = (j / M) * PI;
          const c = Math.cos(a), sn = Math.sin(a);
          const top = y1At(s);
          const x = s.cx + (s.hw + wAdd) * Math.sign(c) * Math.pow(Math.abs(c), 0.62) * (1 - pinch * sn * sn);
          const y = y0 + (top - y0) * Math.pow(Math.max(0, sn), 0.72);
          row.push(V(x, y, s.z));
        }
        return row;
      });
      const geo = grid(rows, (v, u) => [u, v * 3]);
      return geo;
    };
    const cap = (s, y0, top, wAdd) => {
      const shape = [];
      for (let j = 0; j <= M; j++) {
        const a = (j / M) * PI, c = Math.cos(a);
        shape.push(V(s.cx + (s.hw + wAdd) * Math.sign(c) * Math.pow(Math.abs(c), 0.62), y0 + (top - y0) * Math.pow(Math.max(0, Math.sin(a)), 0.72), s.z));
      }
      const mid = V(s.cx, y0, s.z);
      return grid([shape, shape.map(() => mid)], (v, u) => [u, v]);
    };
    const soleH = (style === 'trainers' ? 0.95 : style === 'boots' ? 0.8 : 0.45) * k;
    const upperCol = style === 'smart' ? solid(color, 0.22, 0.1) : solid(color, style === 'boots' ? 0.55 : 0.78);
    const soleCol = style === 'trainers' ? solid('#e6e4de', 0.75) : solid('#15130f', 0.85);
    const out = [];
    const sole = loft(0.02 * k, () => soleH, 0.12 * k, 0);
    out.push({ geo: sole, mat: soleCol, both: true });
    const upper = loft(soleH * 0.8, (s) => s.h, 0, 0.12);
    out.push({ geo: upper, mat: upperCol, both: true });
    for (const s of [secs[0], secs[N]]) {
      out.push({ geo: cap(s, 0.02 * k, soleH, 0.12 * k), mat: soleCol, both: true });
      out.push({ geo: cap(s, soleH * 0.8, s.h, 0), mat: upperCol, both: true });
    }
    // a sole plate underneath
    const under = grid([secs.map((s) => V(s.cx - s.hw - 0.12 * k, 0.02 * k, s.z)), secs.map((s) => V(s.cx + s.hw + 0.12 * k, 0.02 * k, s.z))], (v, u) => [u, v]);
    out.push({ geo: under, mat: soleCol, both: true });
    if (style !== 'smart') {
      // laces across the instep
      const lace = solid(style === 'trainers' ? '#d9d9d9' : '#2b2b2b', 0.8);
      for (let i = 0; i < 4; i++) {
        const s = secs[Math.round(N * (0.5 + i * 0.075))];
        const geo = new T.CylinderGeometry(0.09 * k, 0.09 * k, s.hw * 1.05, 6);
        geo.rotateZ(PI / 2);
        out.push({ geo, mat: lace, at: V(s.cx, s.h * 0.985, s.z) });
      }
    }
    return out;
  }

  /* ----------------------------------------------------------- clothes */

  // how each top is cut: sleeve end (1 = elbow, 2 = wrist), neckline and hem
  const TOPS = {
    tee: { sleeve: 0.55, hem: -1.2, off: 0.2, kind: 'knit' },
    long: { sleeve: 1.93, hem: -1.3, off: 0.22, kind: 'knit' },
    tank: { sleeve: -1, hem: -0.6, off: 0.14, kind: 'knit', scoop: true, drape: 0.5 },
    shirt: { sleeve: 1.95, hem: -1.8, off: 0.27, kind: 'cotton', collar: true, buttons: true },
    hoodie: { sleeve: 1.93, hem: -2.6, off: 0.55, kind: 'wool', hood: true, loose: true },
    jacket: { sleeve: 1.92, hem: -2.8, off: 0.5, kind: 'leather', open: [1.9, 0.45], under: 'tee', loose: true },
    denim: { sleeve: 1.92, hem: -1.8, off: 0.45, kind: 'denim', open: [1.8, 0.5], under: 'tee', collar: true },
    suit: { sleeve: 1.93, hem: -4.2, off: 0.45, kind: 'wool', open: [1.7, 0.05], under: 'shirt', lapels: true, loose: true },
    waistcoat: { sleeve: -1, hem: -0.9, off: 0.42, kind: 'wool', open: [1.9, 0.05], under: 'shirt', arms: false },
    blouse: { sleeve: 1.0, hem: -0.8, off: 0.26, kind: 'cotton', vee: true },
    dresstop: { sleeve: 0.35, hem: 0.6, off: 0.16, kind: 'satin', scoop: true, drape: 0.55 },
  };
  const BOTTOMS = {
    jeans: { to: 2.06, off: 0.2, kind: 'denim', loose: 2.0 },
    trousers: { to: 2.06, off: 0.24, kind: 'wool', loose: 2.2 },
    cargo: { to: 2.06, off: 0.34, kind: 'cotton', loose: 2.55, pockets: true },
    leggings: { to: 1.97, off: 0.08, kind: 'knit' },
    shorts: { to: 0.9, off: 0.3, kind: 'cotton', loose: 3.0 },
    skirt: { to: 0.45, off: 0.1, kind: 'wool', skirt: 'knee' },
    longskirt: { to: 0.45, off: 0.1, kind: 'satin', skirt: 'long' },
    kilt: { to: 0.45, off: 0.1, kind: 'tartan', skirt: 'kilt' },
  };

  function topField(B, P, spec, fz, opening) {
    const k = B.k, neck = B.neck, hem = B.hipY + spec.hem * k;
    return P.field((i) => {
      const x = P.pos[i * 3], y = P.pos[i * 3 + 1], z = P.pos[i * 3 + 2];
      if (fz.headW[i] > 0.45) return -1;
      const arm = fz.arm[i], armT = fz.armT[i];
      let v = 1e3;
      if (spec.sleeve < 0) v = Math.min(v, (0.3 - arm) * 4);
      else if (arm > 0.02) v = Math.min(v, (spec.sleeve - armT) * 6);
      if (arm < 0.5) v = Math.min(v, y - hem);
      if (spec.noLap && arm < 0.5) v = Math.min(v, (0.2 - fz.leg[i]) * 8);
      // neckline: a circle round the neck, lower at the front
      const th = Math.atan2(x, z - neck.z), front = Math.max(0, Math.cos(th));
      let line = neck.y + (0.45 - 1.05 * front) * k;
      if (spec.scoop) line = neck.y + (0.5 - 2.6 * front * front) * k;
      if (spec.vee) line = neck.y + (0.5 - 3.1 * Math.pow(front, 6) * Math.max(0, 1 - Math.abs(x) / (2.2 * k))) * k;
      // a shirt stops just short of the collar band that finishes it
      if (spec.collar) line = neck.y - (0.1 + 0.55 * front) * k;
      if (arm < 0.3) v = Math.min(v, line - y);
      // bare shoulders either side of the straps
      if (spec.sleeve < 0 && spec.scoop && y > neck.y - 4.2 * k) v = Math.min(v, (B.female ? 4.2 : 4.6) * k - Math.abs(x));
      if (opening && z > neck.z - 0.5 * k && arm < 0.5) {
        // the front of an open jacket: wide at the collar, closing toward the hem
        const s = clamp((neck.y - y) / (neck.y - hem), 0, 1);
        const half = (opening[0] * Math.pow(1 - s, 1.3) + opening[1] * s) * k;
        v = Math.min(v, Math.abs(x) - half);
      }
      return v;
    });
  }

  function bottomField(B, P, spec, fz) {
    const k = B.k, waist = B.hipY + (spec.waist || 2.3) * k;
    return P.field((i) => {
      const y = P.pos[i * 3 + 1];
      let v = Math.min(waist - y, (0.6 - fz.arm[i]) * 3);
      if (fz.leg[i] > 0.02) v = Math.min(v, (spec.to - fz.legT[i]) * 8);
      return v;
    });
  }

  // fabric hangs from whatever sticks out furthest and spans the hollows,
  // instead of wrapping every curve of the body
  function drape(m, B, P, blend, slope) {
    const k = B.k, fz = P.fz;
    const cell = 0.6 * k, lo = B.hipY - 5 * k, hi = B.neck.y - 1.8 * k;
    const ids = [];
    let xm = 0;
    for (let i = 0; i < m.from.length; i++) {
      const v = m.from[i], y = m.pos[i * 3 + 1];
      if (fz.arm[v] > 0.25 || y < lo || y > hi) continue;
      ids.push(i);
      xm = Math.max(xm, Math.abs(m.pos[i * 3]));
    }
    if (ids.length < 20) return;
    const nx = Math.ceil((2 * xm) / cell) + 2, ny = Math.ceil((hi - lo) / cell) + 2;
    const nrm = normalsOf(m.pos, m.index);
    let move = new Float32Array(m.from.length);
    for (const sign of [1, -1]) {
      const Z = new Float32Array(nx * ny).fill(-1e9);
      for (const i of ids) {
        if (nrm[i * 3 + 2] * sign < 0) continue;
        const at = Math.round((m.pos[i * 3 + 1] - lo) / cell) * nx + Math.round((m.pos[i * 3] + xm) / cell);
        Z[at] = Math.max(Z[at], m.pos[i * 3 + 2] * sign);
      }
      // across each row: the line a sheet would take over the high points
      const span = () => {
        for (let iy = 0; iy < ny; iy++) {
          const row = Z.subarray(iy * nx, iy * nx + nx), hull = [];
          for (let ix = 0; ix < nx; ix++) {
            if (row[ix] < -1e8) continue;
            while (hull.length >= 2) {
              const a = hull[hull.length - 2], b = hull[hull.length - 1];
              if ((b - a) * (row[ix] - row[a]) - (row[b] - row[a]) * (ix - a) >= 0) hull.pop();
              else break;
            }
            hull.push(ix);
          }
          for (let h = 0; h + 1 < hull.length; h++) {
            const a = hull[h], b = hull[h + 1];
            for (let ix = a; ix <= b; ix++) row[ix] = row[a] + ((row[b] - row[a]) * (ix - a)) / (b - a);
          }
        }
      };
      span();
      // down each column: carried on from above, falling back a little
      for (let ix = 0; ix < nx; ix++) {
        let carry = -1e9;
        for (let iy = ny - 1; iy >= 0; iy--) {
          const at = iy * nx + ix;
          carry -= slope * cell;
          if (Z[at] > carry) carry = Z[at];
          else if (Z[at] > -1e8) Z[at] = carry;
        }
      }
      span();
      // round off the high points, as a stretched sheet would
      const round = (spread) => {
        const from = Z.slice();
        for (let iy = 0; iy < ny; iy++)
          for (let ix = 0; ix < nx; ix++) {
            const at = iy * nx + ix;
            if (!(from[at] > -1e8)) continue;
            let top = from[at], sum = 0, n = 0;
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) {
                const x = ix + dx, y = iy + dy;
                if (x < 0 || y < 0 || x >= nx || y >= ny || !(from[y * nx + x] > -1e8)) continue;
                top = Math.max(top, from[y * nx + x] - spread * cell * Math.hypot(dx, dy));
                sum += from[y * nx + x];
                n++;
              }
            Z[at] = spread != null ? top : Math.max(from[at] - 0.1 * cell, sum / n);
          }
      };
      round(0.22);
      round(0.22);
      round(null);
      for (const i of ids) {
        // how squarely this part of the cloth looks forward (or back), seen from above
        const facing = (nrm[i * 3 + 2] * sign) / Math.max(0.25, Math.hypot(nrm[i * 3], nrm[i * 3 + 2]));
        if (facing < 0.05) continue;
        const fx = (m.pos[i * 3] + xm) / cell, fy = (m.pos[i * 3 + 1] - lo) / cell;
        const x0 = Math.floor(fx), y0 = Math.floor(fy);
        let sum = 0, w = 0;
        for (let dy = 0; dy < 2; dy++)
          for (let dx = 0; dx < 2; dx++) {
            const z = Z[(y0 + dy) * nx + x0 + dx];
            if (!(z > -1e8)) continue;
            const g = (dx ? fx - x0 : 1 - fx + x0) * (dy ? fy - y0 : 1 - fy + y0) + 1e-4;
            sum += z * g;
            w += g;
          }
        if (!w) continue;
        const have = m.pos[i * 3 + 2] * sign, want = sum / w;
        if (want > have) move[i] = sign * (want - have) * blend * smooth(0.05, 0.55, facing);
      }
    }
    // let the lift run out gently sideways, so there is no step down the flank
    const { nb } = m.links || (m.links = links(m.index, m.from.length));
    for (let it = 0; it < 6; it++) {
      const next = move.slice();
      for (const i of ids) {
        let sum = 0;
        for (const j of nb[i]) sum += move[j];
        const avg = (0.94 * sum) / (nb[i].length || 1);
        if (Math.abs(avg) > Math.abs(next[i])) next[i] = avg;
      }
      move = next;
    }
    for (const i of ids) m.pos[i * 3 + 2] += move[i];
  }

  // the skirt of a long jacket or hoodie: one ring of cloth round both hips
  function peplum(B, spec, off, gap, material) {
    const k = B.k, p = B.pos, f = facts(B), t = topology();
    const y0 = B.hipY + 0.35 * k, y1 = B.hipY + spec.hem * k, rows = 4, n = 48;
    const cz = B.head[B_.pelvis].z;
    const pos = [], wi = [], ww = [], index = [];
    for (let r = 0; r <= rows; r++) {
      const y = y0 + ((y1 - y0) * r) / rows;
      const near = [];
      for (let i = 0; i < D.nBody; i++) if (f.arm[i] < 0.2 && Math.abs(p[i * 3 + 1] - y) < 0.7 * k) near.push(i);
      // furthest reach of the cross-section in every direction
      const support = [];
      for (let a = 0; a < n; a++) {
        const th = (a / n) * 2 * PI, sx = Math.sin(th), sz = Math.cos(th);
        let best = 0;
        for (const i of near) best = Math.max(best, p[i * 3] * sx + (p[i * 3 + 2] - cz) * sz);
        support.push(best);
      }
      for (let a = 0; a <= n; a++) {
        const th = (a / n) * 2 * PI;
        // the radius of the convex outline in this direction
        let rad = 1e9;
        for (let b = -5; b <= 5; b++) {
          const phi = ((a + b) / n) * 2 * PI;
          rad = Math.min(rad, support[(((a + b) % n) + n) % n] / Math.cos(phi - th));
        }
        rad += (off + (r ? 0.12 + 0.07 * r : 0.02)) * k;
        const x = Math.sin(th) * rad, z = cz + Math.cos(th) * rad;
        pos.push(x, y, z);
        const thigh = smooth(0, 1, r / rows) * 0.7, left = smooth(-2.5 * k, 2.5 * k, x);
        wi.push(B_.pelvis, B_.thigh_l, B_.thigh_r, B_.spine_01);
        if (r === 0) ww.push(0.6, 0.02 * left, 0.02 * (1 - left), 0.38 - 0.02);
        else ww.push(1 - thigh, thigh * left, thigh * (1 - left), 0);
      }
    }
    for (let r = 0; r < rows; r++)
      for (let a = 0; a < n; a++) {
        const i = r * (n + 1) + a;
        const x = (pos[i * 3] + pos[(i + 1) * 3]) / 2;
        if (gap && Math.abs(x) < gap * k && pos[i * 3 + 2] > cz) continue;
        index.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2);
      }
    const m = { pos: new Float32Array(pos), index, wi: Uint8Array.from(wi), ww: Float32Array.from(ww) };
    return [meshOf(m, material, 5 * k), meshOf(edgeRoll(m, (q) => q.y < y0 - 0.3 * k, 0.12 * k), material, 5 * k)];
  }

  // loose clothes: relax the surface, push it out, add folds, keep limbs round
  function tailor(B, P, tris, o) {
    const k = B.k;
    const m = part(P, tris);
    const fz = P.fz;
    relax(m, o.relax || 7);
    if (o.top && B.female) soften(m, B);
    if (o.drape) {
      drape(m, B, P, o.drape, 0.2);
      relax(m, 3);
    }
    const r = rng(17 + tris.length);
    const jitter = m.from.map(() => r() - 0.5);
    inflate(m, (i, x, y) => {
      const v = m.from[i];
      let d = o.off * k;
      const legT = fz.legT[v], armT = fz.armT[v];
      // folds where cloth gathers: waist, elbows, knees and ankles
      let fold = 0;
      if (o.folds) {
        const at = (c, w, t) => Math.max(0, 1 - Math.abs(t - c) / w);
        if (fz.arm[v] > 0.5) fold += at(1.0, 0.3, armT) * Math.sin(armT * 42 + x * 2.1) + at(1.85, 0.18, armT) * Math.sin(armT * 60 + x);
        else if (fz.leg[v] > 0.5) fold += at(1.0, 0.28, legT) * Math.sin(legT * 40 + x * 2.4) + at(1.8, 0.22, legT) * Math.sin(legT * 52 + x * 1.3) * 1.3;
        fold += at(B.hipY + 3.2 * k, 3.2 * k, y) * Math.sin((y / k) * 4.3 + (x / k) * 1.4) * 0.8 * (fz.leg[v] < 0.3 ? 1 : 0.3);
      }
      if (o.top) d *= 1 - 0.45 * smooth(B.neck.y - 3.6 * k, B.neck.y - 1.2 * k, y);
      d += (fold * 0.085 + jitter[i] * 0.012) * k;
      return d;
    });
    for (const s of SIDES) {
      const side = s === 'l' ? 0 : 1;
      if (o.legs) {
        const knee = B.head[B_['calf_' + s]], ankle = B.head[B_['foot_' + s]];
        widen(m, B, (i) => fz.side[m.from[i]] === side && fz.legT[m.from[i]] > 1.05, knee, ankle, (t) => o.legs * k * (1 - 0.1 * t));
      }
      if (o.sleeves) {
        const elbow = B.head[B_['lowerarm_' + s]], wrist = B.head[B_['hand_' + s]];
        widen(m, B, (i) => fz.side[m.from[i]] === side && fz.arm[m.from[i]] > 0.5 && fz.armT[m.from[i]] > 1.05, elbow, wrist, (t) => o.sleeves * k * (1 - 0.3 * t * t));
      }
    }
    relax(m, 1);
    return m;
  }

  // cloth over a bra is rounded: take the points off the front of the chest
  // (the skin under it is not drawn, so nothing can poke through)
  function soften(m, B) {
    const k = B.k, top = B.neck.y - 4 * k, low = B.neck.y - 14 * k;
    const { nb } = m.links || (m.links = links(m.index, m.from.length));
    const nrm = normalsOf(m.pos, m.index);
    const ids = [];
    for (let i = 0; i < m.from.length; i++) {
      const y = m.pos[i * 3 + 1];
      if (y < low || y > top || nrm[i * 3 + 2] < 0.15 || Math.abs(m.pos[i * 3]) > 7 * k) continue;
      ids.push(i);
    }
    for (let it = 0; it < 10; it++) {
      const next = ids.map((i) => {
        let x = 0, y = 0, z = 0;
        for (const j of nb[i]) {
          x += m.pos[j * 3];
          y += m.pos[j * 3 + 1];
          z += m.pos[j * 3 + 2];
        }
        const c = nb[i].length || 1;
        return [x / c, y / c, z / c];
      });
      ids.forEach((i, n) => {
        for (let c = 0; c < 3; c++) m.pos[i * 3 + c] += 0.5 * (next[n][c] - m.pos[i * 3 + c]);
      });
    }
  }

  const meshOf = (m, material, uvSize) => {
    const nrm = normalsOf(m.pos, m.index);
    return { m, mat: material, uv: boxUV(m.pos, nrm, uvSize), skinned: true };
  };

  // collar bands, waistbands and cuffs: a narrow roll along an open edge
  function edgeRoll(m, keep, radius) {
    const n = m.pos.length / 3;
    const { rim } = links(m.index, n);
    const list = { pos: [], index: [], wi: [], ww: [] };
    const radial = 6;
    const nrm = normalsOf(m.pos, m.index);
    const done = new Set();
    for (let a = 0; a < n; a++) {
      for (const b of rim[a] || []) {
        const key = a < b ? a * 131072 + b : b * 131072 + a;
        if (done.has(key)) continue;
        done.add(key);
        const pa = V(m.pos[a * 3], m.pos[a * 3 + 1], m.pos[a * 3 + 2]), pb = V(m.pos[b * 3], m.pos[b * 3 + 1], m.pos[b * 3 + 2]);
        if (!keep(pa) || !keep(pb)) continue;
        const dir = pb.clone().sub(pa);
        if (dir.length() < 0.02) continue;
        dir.normalize();
        const base = list.pos.length / 3;
        for (const [i, p] of [[a, pa], [b, pb]]) {
          const up = V(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]);
          const u = up.addScaledVector(dir, -up.dot(dir)).normalize(), w = dir.clone().cross(u);
          for (let j = 0; j <= radial; j++) {
            const t = (j / radial) * 2 * PI;
            const q = p.clone().addScaledVector(u, Math.cos(t) * radius).addScaledVector(w, Math.sin(t) * radius);
            list.pos.push(q.x, q.y, q.z);
            for (let c = 0; c < 4; c++) {
              list.wi.push(m.wi[i * 4 + c]);
              list.ww.push(m.ww[i * 4 + c]);
            }
          }
        }
        for (let j = 0; j < radial; j++) {
          const i0 = base + j, i1 = base + radial + 1 + j;
          list.index.push(i0, i1, i0 + 1, i0 + 1, i1, i1 + 1);
        }
      }
    }
    return { pos: new Float32Array(list.pos), index: list.index, wi: Uint8Array.from(list.wi), ww: Float32Array.from(list.ww) };
  }

  // the front of a garment near (x, y), or of the body where nothing covers it
  function clothZ(B, layers, x, y) {
    const k = B.k;
    let best = null;
    for (let grow = 1; grow <= 3 && best == null; grow++) {
      const rr = (0.55 * grow * k) ** 2;
      for (const m of layers)
        for (let i = 0; i < m.pos.length; i += 3) {
          const dx = m.pos[i] - x, dy = m.pos[i + 1] - y;
          if (dx * dx + dy * dy < rr && (best == null || m.pos[i + 2] > best)) best = m.pos[i + 2];
        }
    }
    return best != null ? best : surfaceZ(B, x, y, 1, 0.55);
  }

  // a ribbon lying on the chest (ties, plackets, lanyards), bound to the spine
  function chestRibbon(B, ys, widthAt, zAt, xAt = () => 0) {
    const k = B.k;
    const rows = [[], [], []];
    // lie over the hollows instead of dipping into them
    let zs = ys.map((y, i) => zAt(xAt(i / (ys.length - 1)), y));
    for (let it = 0; it < 3; it++) zs = zs.map((z, i) => Math.max(z, ((zs[i - 1] ?? z) + z + (zs[i + 1] ?? z)) / 3 + 0.02 * k));
    ys.forEach((y, i) => {
      const x = xAt(i / (ys.length - 1));
      const z = zs[i];
      const w = widthAt(i / (ys.length - 1)) * k;
      rows[0].push(V(x - w / 2, y, z - 0.04 * k));
      rows[1].push(V(x, y, z + 0.04 * k));
      rows[2].push(V(x + w / 2, y, z - 0.04 * k));
    });
    return grid(rows, (v, u) => [v, u * 4]);
  }
  const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

  // Everything a figure wears and is made of, in its rest position. Returns
  // {skinned: [...], rigid: [...]}; rigid parts name the bone they ride on.
  const dressCache = new Map();
  function dress(B, look) {
    const key = B.key + '|' + B.k.toFixed(3) + '|' + (B.open ? 1 : 0) + '|' + JSON.stringify(look);
    let out = dressCache.get(key);
    if (out) return out;
    const t = topology();
    const k = B.k;
    const P = pool(B);
    const base = facts(B);
    const fz = {};
    for (const name of ['arm', 'leg', 'headW', 'neckW', 'hand', 'foot', 'armT', 'legT', 'side']) fz[name] = P.field((i) => base[name][i] || 0);
    fz.headish = P.field((i) => (base.headW[i] || 0) + (base.neckW[i] || 0) * 0.7);
    P.fz = fz;
    const skinned = [], rigid = [];
    const onBone = (bone, parts) => parts.forEach((p) => p && rigid.push({ ...p, bone }));

    let rest = Array.from(t.tris);
    const headTris = [];
    for (let i = 0; i < rest.length; i += 3) if (base.headW[rest[i]] + base.neckW[rest[i]] > 0.3) headTris.push(rest[i], rest[i + 1], rest[i + 2]);

    // shoes hide the feet
    const shoeStyle = look.shoes || 'trainers';
    if (shoeStyle !== 'none') {
      const f = P.field((i) => (fz.leg[i] > 0.5 ? (fz.legT[i] - 1.95) * 8 : -1));
      [, rest] = P.cut(rest, f);
    }

    let topSpec = TOPS[look.top] || TOPS.tee;
    // sitting down, a top ends at the waist instead of wrapping under the lap
    if (look.seated) topSpec = { ...topSpec, hem: Math.max(topSpec.hem, topSpec.open ? 1.4 : 2.8), noLap: true };
    let botSpec = BOTTOMS[look.bottom] || BOTTOMS.jeans;
    // and the waistband rides up to meet it
    if (look.seated) botSpec = { ...botSpec, waist: 3.9 };
    // knees apart (cello, drums): a skirt or kilt falls round each leg
    if (look.astride && botSpec.skirt) botSpec = botSpec.skirt === 'long' ? { to: 1.93, off: 0.5, kind: 'satin', loose: 3.3, waist: botSpec.waist } : { to: 0.93, off: 0.42, kind: botSpec.kind, loose: 3.4, waist: botSpec.waist };
    const topCol = look.topCol || '#1e1e22';
    const botCol = look.botCol || '#24344e';

    // outer layer, then what shows under an open front
    const layers = [], outerCloth = [], underCloth = [];
    const longHem = topSpec.hem < -1.6;
    const outer = topField(B, P, longHem ? { ...topSpec, hem: -0.45 } : topSpec, fz, topSpec.open);
    let region;
    [region, rest] = P.cut(rest, outer);
    layers.push({ spec: topSpec, tris: region, col: topCol, outer: true });
    if (topSpec.under) {
      const u = TOPS[topSpec.under];
      const under = { ...u, hem: Math.max(-0.2, topSpec.hem), sleeve: topSpec.arms === false ? u.sleeve : -1, off: Math.min(u.off, topSpec.off - 0.12) };
      const f = topField(B, P, under, fz);
      [region, rest] = P.cut(rest, f);
      layers.push({ spec: under, tris: region, col: look.underCol || '#e9e6e0' });
    }
    let bottomTris = [];
    const bf = bottomField(B, P, botSpec, fz);
    [bottomTris, rest] = P.cut(rest, bf);
    let sockTris = [];
    const kilted = look.bottom === 'kilt';
    if ((botSpec.to < 1.5 && !botSpec.skirt && shoeStyle !== 'none') || kilted) {
      const f = P.field((i) => (fz.leg[i] > 0.5 ? Math.min((fz.legT[i] - (kilted ? 1.2 : 1.72)) * 8, 1) : -1));
      [sockTris, rest] = P.cut(rest, f);
    }

    for (const L of layers) {
      if (!L.tris.length) continue;
      const s = L.spec;
      const m = tailor(B, P, L.tris, { off: s.off, top: true, folds: true, sleeves: s.sleeve > 1.5 ? (s.loose ? 1.6 : 1.3) : 0, relax: B.female ? 14 : 8, drape: window.__drape != null ? window.__drape : s.drape != null ? s.drape : 0.8 });
      const kind = look.topKind && L.outer ? look.topKind : s.kind;
      (L.outer ? outerCloth : underCloth).push(m);
      skinned.push(meshOf(m, cloth(L.col, kind), 5 * k));
      if (L.outer && longHem) skinned.push(...peplum(B, s, s.off, s.open ? s.open[1] : 0, cloth(L.col, kind)));
      // ribbed collar and cuffs, or a turned edge
      const hemmed = (p) => !(longHem && L.outer) || p.y > B.hipY + 1.2 * k;
      if (L.outer && !look.plain) skinned.push(meshOf(edgeRoll(m, hemmed, (s.open ? 0.13 : s.hood ? 0.2 : 0.09) * k), cloth(L.col, kind), 5 * k));
    }
    if (bottomTris.length) {
      const skirt = botSpec.skirt;
      const s = skirt ? { off: 0.1, loose: 0 } : botSpec;
      const col = skirt ? (look.underCol === botCol ? botCol : '#17161a') : botCol;
      const m = tailor(B, P, bottomTris, { off: s.off, folds: !skirt, legs: s.loose, relax: 9 });
      skinned.push(meshOf(m, cloth(col, skirt ? 'knit' : botSpec.kind), (botSpec.kind === 'tartan' ? 9 : 5) * k));
      // waistband
      if (look.plain || (!skirt && !topSpec.open && (topSpec.hem < 0 || look.seated))) {
        /* hidden under the top */
      } else {
        skinned.push(meshOf(edgeRoll(m, (p) => p.y > B.hipY, 0.14 * k), solid(botSpec.kind === 'denim' ? '#1b2436' : '#111014', 0.7), 5 * k));
      }
      if (botSpec.pockets) for (const s2 of SIDES) onBone(B_['thigh_' + s2], [pocket(B, s2, cloth(botCol, botSpec.kind))]);
    }
    if (botSpec.skirt) skinned.push(skirtMesh(B, P, botSpec, botCol));
    if (sockTris.length) {
      const m = part(P, sockTris);
      inflate(m, () => 0.1 * k);
      skinned.push(meshOf(m, cloth(look.sockCol || (kilted ? '#d9d2c2' : '#ecebe6'), 'knit'), 3 * k));
    }

    // the plain figure keeps its hands, with a smooth neck and head
    if (look.plain) {
      const up = P.field((i) => ((base.headW[i] || 0) + (base.neckW[i] || 0) - 0.15) * 4);
      [, rest] = P.cut(rest, up);
      skinned.push({ m: part(P, rest), mat: skinMat(), skinned: true });
      if (shoeStyle !== 'none')
        for (const s of SIDES) onBone(B_['foot_' + s], shoe(B, s, shoeStyle, look.shoeCol));
      onBone(B_.head, [plainHead(B)]);
      onBone(B_.neck_01, [plainNeck(B)]);
      const matt = mat('plain|' + topCol, () => new T.MeshStandardMaterial({ color: new T.Color(topCol), roughness: 0.55, metalness: 0, side: T.DoubleSide }));
      for (const p of skinned) Object.assign(p, { mat: matt, colors: null, uv: null });
      for (const p of rigid) p.mat = matt;
      out = { skinned, rigid };
      dressCache.set(key, out);
      if (dressCache.size > 60) dressCache.delete(dressCache.keys().next().value);
      return out;
    }

    // skin that shows
    const skin = part(P, rest);
    const colours = skinColours(B, skin, P, look, fz);
    skinned.push({ m: skin, mat: skinMat(), colors: colours, skinned: true });
    // lashes: the upper ones show, the lower ones barely do
    const upper = [], lower = [];
    for (let i = 0; i < t.lashes.length; i += 3) {
      const y = (P.pos[t.lashes[i] * 3 + 1] + P.pos[t.lashes[i + 1] * 3 + 1] + P.pos[t.lashes[i + 2] * 3 + 1]) / 3;
      (y > B.eye.y ? upper : lower).push(t.lashes[i], t.lashes[i + 1], t.lashes[i + 2]);
    }
    const tint = (f) => '#' + new T.Color(look.skin).multiplyScalar(f).getHexString();
    const lash = (color, opacity) => mat(`lash|${color}|${opacity}`, () => new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.85, transparent: true, opacity, depthWrite: false }));
    if (upper.length) skinned.push({ m: part(P, upper), mat: lash(B.female ? '#2e1e17' : tint(0.42), B.female ? 0.72 : 0.55), skinned: true, both: true });
    if (lower.length) skinned.push({ m: part(P, lower), mat: lash(tint(B.female ? 0.5 : 0.68), 0.35), skinned: true, both: true });
    if (B.open) skinned.push({ m: part(P, Array.from(t.teeth)), mat: solid('#e8e1d2', 0.35), skinned: true, both: true });

    // head: hair, beard, eyes and brows ride on the head bone
    const head = B_.head;
    const hat = look.hat || '';
    let style = look.hair || 'short';
    if (hat && (style === 'afro' || style === 'curly' || style === 'bun')) style = 'short';
    onBone(head, hairMeshes(B, P, headTris, style, look.hairCol, fz, (TOPS[look.top] || TOPS.tee).off, hat, look.detail || 1).map((h) => ({ ...h, both: true })));
    if (look.beard) onBone(head, beardMeshes(B, P, headTris, look.hairCol, look.beard === 'full', fz, look.detail || 1));
    onBone(head, faceParts(B, look));
    if (look.glasses) onBone(head, glasses(B));
    if (hat) onBone(head, headwear(B, hat, look.hatCol || '#18181b', P, headTris, fz));
    if (look.headphones) onBone(head, headphones(B));

    // shirt front, tie, lanyard, hood
    const spine = B_.spine_03;
    const neckY = B.neck.y - 1.2 * k;
    const shirtLayers = topSpec.under === 'shirt' ? underCloth : outerCloth;
    const onShirt = (lift) => (x, y) => clothZ(B, shirtLayers, x, y) + lift * k;
    const onTop = (lift) => (x, y) => clothZ(B, outerCloth, x, y) + lift * k;
    if ((topSpec.buttons || topSpec.under === 'shirt') && !look.tie) {
      const col = topSpec.buttons ? topCol : look.underCol || '#e9e6e0';
      onBone(spine, [{ geo: chestRibbon(B, range(neckY, B.hipY + 4 * k, 14), () => 0.55, onShirt(0.04)), mat: cloth(col, 'cotton'), both: true }]);
      const studs = range(neckY - 0.5 * k, B.hipY + 4.6 * k, 4).map((y) => ({ geo: new T.SphereGeometry(0.15 * k, 8, 6), mat: solid('#d8d4ca', 0.4), at: V(0, y, onShirt(0.19)(0, y)) }));
      onBone(spine, studs);
    }
    if (look.tie) {
      const top = B.neck.y - 1.0 * k, low = B.hipY + 4.5 * k;
      if (look.tie === 'bow') {
        const z = onShirt(0.3)(0, top);
        const bow = [-1, 1].map((sx) => {
          const geo = new T.ConeGeometry(0.55 * k, 1.3 * k, 4);
          geo.rotateZ((sx * PI) / 2);
          geo.scale(1, 1, 0.45);
          return { geo, mat: solid(look.tieCol || '#101013', 0.5), at: V(sx * 0.62 * k, top, z) };
        });
        onBone(spine, bow);
      } else onBone(spine, [{ geo: chestRibbon(B, range(top, low, 16), (u) => (u > 0.93 ? (1 - u) * 16 + 0.2 : 0.55 + u * 0.75), onShirt(0.12)), mat: solid(look.tieCol || '#7a1420', 0.45), both: true }]);
    }
    if (topSpec.collar || topSpec.under === 'shirt') onBone(B_.neck_01, shirtCollar(B, cloth(topSpec.collar ? topCol : look.underCol || '#e9e6e0', 'cotton')));
    if (topSpec.lapels) onBone(spine, lapels(B, cloth(topCol, 'satin'), topSpec, onTop(0.1)));
    if (topSpec.hood) onBone(spine, [hood(B, cloth(topCol, topSpec.kind))]);
    if (look.lanyard) {
      const low = B.hipY + 8 * k;
      const strap = solid(look.lanyard, 0.6);
      onBone(spine, [-1, 1].map((sx) => ({ geo: chestRibbon(B, range(B.neck.y - 0.6 * k, low, 12), () => 0.5, onTop(0.1), (u) => sx * (2.0 * (1 - u) + 0.2) * k), mat: strap, both: true })));
      onBone(spine, [{ geo: new T.BoxGeometry(2.4 * k, 3.4 * k, 0.12 * k), mat: solid('#e9e7e2', 0.4), at: V(0, low - 1.6 * k, onTop(0.2)(0, low - 1.6 * k)) }]);
    }
    if (look.earrings) onBone(head, [-1, 1].map((sx) => ({ geo: new T.TorusGeometry(0.34 * k, 0.05 * k, 8, 20), mat: solid('#d9b35a', 0.3, 1), at: V(sx * (B.headW + 0.14 * k), B.eye.y - 1.55 * k, B.headC.z - 0.25 * k), turn: PI / 2 })));

    // shoes ride on the feet
    if (shoeStyle !== 'none')
      for (const s of SIDES) onBone(B_['foot_' + s], shoe(B, s, shoeStyle, look.shoeCol || (shoeStyle === 'trainers' ? '#1c1c20' : '#141110')));

    out = { skinned, rigid };
    dressCache.set(key, out);
    if (dressCache.size > 60) dressCache.delete(dressCache.keys().next().value);
    return out;
  }

  // a smooth egg for a head: narrower to the chin, tucked in at the nape
  function plainHead(B) {
    const k = B.k, NA = 40, NE = 28;
    const a = B.headW + 0.08 * k, top = B.top + 0.05 * k, bottom = B.chin - 0.1 * k;
    const b = (top - bottom) / 2, c = (B.headFront - B.headBack) / 2 - 0.35 * k;
    const pos = [], index = [];
    for (let j = 0; j <= NE; j++) {
      const e = (j / NE) * PI, y = -Math.cos(e), r = Math.sin(e), low = Math.max(0, -y);
      for (let i = 0; i < NA; i++) {
        const t = (i / NA) * 2 * PI;
        const x = Math.sin(t) * r * (1 - 0.18 * low * low);
        let z = Math.cos(t) * r;
        z *= z < 0 ? 1 - 0.3 * Math.pow(low, 1.8) : 1 - 0.16 * low * low;
        pos.push(x * a, y * b, z * c);
      }
    }
    for (let j = 0; j < NE; j++)
      for (let i = 0; i < NA; i++) {
        const p = j * NA + i, q = j * NA + ((i + 1) % NA), r2 = p + NA, s = q + NA;
        index.push(p, q, r2, q, s, r2);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return { geo, at: V(0, (top + bottom) / 2, (B.headFront + B.headBack) / 2 - 0.3 * k) };
  }

  // and a neck to carry it, from inside the collar to inside the head
  function plainNeck(B) {
    const k = B.k;
    const a = B.head[B_.neck_01].clone().add(V(0, -1.2 * k, 0.25 * k)), b = B.head[B_.head].clone().add(V(0, 1.2 * k, 0.1 * k));
    const geo = new T.CylinderGeometry(2.0 * k, 2.65 * k, a.distanceTo(b), 24, 1, true);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
    geo.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return { geo };
  }

  // a patch pocket on the side of each thigh
  function pocket(B, side, material) {
    const k = B.k, hp = B.head[B_['thigh_' + side]], kn = B.head[B_['calf_' + side]];
    const c = hp.clone().lerp(kn, 0.66);
    let x = 0;
    const p = B.pos;
    for (let i = 0; i < D.nBody; i++) if (Math.abs(p[i * 3 + 1] - c.y) < 0.5 * k && p[i * 3] * c.x > 0) x = Math.max(x, Math.abs(p[i * 3]));
    const geo = new T.BoxGeometry(0.5 * k, 4.4 * k, 3.6 * k);
    return { geo, mat: material, at: V(Math.sign(c.x) * (x + 0.42 * k), c.y, c.z) };
  }

  // skirts and kilts use the mesh's own skirt shape, cut to length and flared
  function skirtMesh(B, P, spec, col) {
    const t = topology(), k = B.k;
    const knee = B.head[B_.calf_l].y, ankle = B.head[B_.foot_l].y;
    const hem = spec.skirt === 'long' ? ankle + 3.4 * k : knee + (spec.skirt === 'kilt' ? 1.1 : -0.8) * k;
    const waist = B.hipY + (spec.waist || 2.6) * k;
    const tris = Array.from(t.skirt);
    const top = P.field((i) => Math.min(P.pos[i * 3 + 1] - hem, waist - P.pos[i * 3 + 1]));
    const [kept] = P.cut(tris, top);
    const m = part(P, kept);
    relax(m, 3);
    for (let i = 0; i < m.pos.length / 3; i++) {
      const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2] - B.head[B_.pelvis].z;
      const s = clamp((B.hipY - y) / (B.hipY - hem), 0, 1);
      const th = Math.atan2(x, z);
      const pleat = spec.skirt === 'kilt' ? (Math.abs(Math.sin(th * 14)) - 0.5) * 0.45 * s : Math.sin(th * 9) * 0.3 * s * (spec.skirt === 'long' ? 1.4 : 0.8);
      const flare = 1 + s * (spec.skirt === 'long' ? 0.16 : 0.14) + 0.08;
      const r = Math.hypot(x, z);
      const nr = r * flare + (0.3 + pleat) * k;
      m.pos[i * 3] = (x / (r || 1)) * nr;
      m.pos[i * 3 + 2] = (z / (r || 1)) * nr + B.head[B_.pelvis].z;
    }
    return meshOf(m, cloth(col, spec.kind), spec.skirt === 'kilt' ? 9 * k : 6 * k);
  }

  function glasses(B) {
    const k = B.k, frame = solid('#17140f', 0.35, 0.3), out = [];
    const lens = new T.MeshPhysicalMaterial({ color: 0xbfd4e6, roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false });
    const z = Math.max(B.eyes[0].c.z + B.eyes[0].r + 0.36 * k, surfaceZ(B, B.eyes[0].c.x, B.eye.y - 0.75 * k, 1, 0.35) + 0.16 * k);
    const W = 0.86 * k, H = 0.56 * k;
    const y = B.eye.y - 0.1 * k;
    B.eyes.forEach(({ c }) => {
      const list = { pos: [], uv: [], index: [] };
      const pts = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * 2 * PI, cs = Math.cos(a), sn = Math.sin(a);
        pts.push(V(c.x + Math.sign(cs) * Math.pow(Math.abs(cs), 0.55) * W, y + Math.sign(sn) * Math.pow(Math.abs(sn), 0.55) * H, z - 0.1 * k * cs * cs));
      }
      tube(list, pts, 0.075 * k, 0.075 * k, 6, 48);
      out.push({ geo: listGeo(list), mat: frame });
      const glass = new T.PlaneGeometry(W * 1.85, H * 1.8);
      out.push({ geo: glass, mat: lens, at: V(c.x, y, z - 0.05 * k) });
    });
    const gap = Math.abs(B.eyes[0].c.x - B.eyes[1].c.x) - 2 * W;
    const bridge = new T.CylinderGeometry(0.07 * k, 0.07 * k, Math.max(0.2 * k, gap + 0.1 * k), 6);
    bridge.rotateZ(PI / 2);
    out.push({ geo: bridge, mat: frame, at: V(0, y + 0.3 * k, z) });
    B.eyes.forEach(({ c }) => {
      const s = Math.sign(c.x);
      const list = { pos: [], uv: [], index: [] };
      const side = (x) => s * (B.headW + x * k);
      tube(list, [V(c.x + s * (W - 0.02 * k), y + 0.25 * k, z - 0.1 * k), V(side(0.3), y + 0.3 * k, z - 0.75 * k), V(side(0.26), y + 0.22 * k, B.headC.z + 0.9 * k), V(side(0.2), y + 0.05 * k, B.headC.z - 0.45 * k), V(side(-0.1), y - 0.85 * k, B.headC.z - 1.0 * k)], 0.075 * k, 0.065 * k, 5, 20);
      out.push({ geo: listGeo(list), mat: frame });
    });
    return out;
  }

  function headphones(B) {
    const k = B.k, black = solid('#121214', 0.45, 0.2), pad = solid('#1c1c1f', 0.9), out = [];
    const r = B.headW + 0.75 * k, yc = B.eye.y - 0.45 * k;
    const band = new T.TorusGeometry(1, 0.055, 10, 40, PI);
    band.scale(r, B.top - yc + 0.9 * k, 4 * k);
    out.push({ geo: band, mat: black, at: V(0, yc, B.headC.z - 0.3 * k) });
    for (const s of [-1, 1]) {
      const cup = new T.CylinderGeometry(1.45 * k, 1.45 * k, 0.9 * k, 28);
      cup.rotateZ(PI / 2);
      out.push({ geo: cup, mat: black, at: V(s * (r + 0.05 * k), yc, B.headC.z - 0.3 * k) });
      const ring = new T.TorusGeometry(1.15 * k, 0.36 * k, 10, 24);
      ring.rotateY(PI / 2);
      out.push({ geo: ring, mat: pad, at: V(s * (r - 0.45 * k), yc, B.headC.z - 0.3 * k) });
      const cap = new T.CylinderGeometry(0.8 * k, 0.8 * k, 0.2 * k, 24);
      cap.rotateZ(PI / 2);
      out.push({ geo: cap, mat: solid('#b9bcc2', 0.3, 0.8), at: V(s * (r + 0.55 * k), yc, B.headC.z - 0.3 * k) });
    }
    return out;
  }

  // beanie, cap or Highland bonnet, sitting on the scalp
  function headwear(B, hat, col, P, headTris, fz) {
    const k = B.k, out = [];
    const low = hatRim(B, hat, 0);
    const f = P.field((i) => {
      if (fz.headish[i] < 0.5 || P.ear[i]) return -1;
      return P.pos[i * 3 + 1] - hatRim(B, hat, thetaOf(B, P.pos[i * 3], P.pos[i * 3 + 2])) + (hat === 'cap' ? 0.3 * k : 0);
    });
    const [region] = P.cut(headTris, f);
    const m = part(P, region);
    relax(m, 4);
    const tall = hat === 'beanie' ? 0.75 : hat === 'cap' ? 0.55 : 0.1;
    const thick = hat === 'bonnet' ? 0.34 : 0.42;
    inflate(m, (i, x, y) => (thick + tall * smooth(B.eye.y + 2.6 * k, B.top, y)) * k);
    const kind = hat === 'beanie' ? 'wool' : 'cotton';
    const material = cloth(col, kind);
    out.push({ geo: geoOf(m.pos, m.index, boxUV(m.pos, normalsOf(m.pos, m.index), 3 * k)), mat: material });
    // a turned-up band lying on the hat itself
    const shellRadius = (th, y) => {
      let best = 0;
      for (let dy = 0.3; !best && dy < 2; dy += 0.3)
        for (let i = 0; i < m.pos.length; i += 3) {
          if (Math.abs(m.pos[i + 1] - y) > dy * k) continue;
          let d = Math.abs(thetaOf(B, m.pos[i], m.pos[i + 2]) - th);
          if (d > PI) d = 2 * PI - d;
          if (d < 0.14) best = Math.max(best, Math.hypot(m.pos[i], m.pos[i + 2] - B.headC.z));
        }
      return best || B.headW + 0.4 * k;
    };
    const rimBand = (tall, lift, mat) => {
      const n = 56;
      const rows = [0, 0.5, 1].map((u, j) => {
        let rad = [];
        for (let i = 0; i < n; i++) {
          const th = (i / n) * 2 * PI;
          rad.push(shellRadius(th, hatRim(B, hat, th) + u * tall * k));
        }
        for (let it = 0; it < 2; it++) rad = rad.map((r, i) => (rad[(i + n - 1) % n] + r * 2 + rad[(i + 1) % n]) / 4);
        return rad.concat(rad[0]).map((r, i) => {
          const th = (i / n) * 2 * PI, out2 = r + (lift + (j === 1 ? 0.05 : 0)) * k;
          return V(Math.sin(th) * out2, hatRim(B, hat, th) + (u * tall - 0.08) * k, B.headC.z + Math.cos(th) * out2);
        });
      });
      out.push({ geo: grid(rows, (v, u) => [u * 6, v]), mat, both: true });
    };
    if (hat === 'beanie') rimBand(1.05, -0.04, material);
    if (hat === 'cap') {
      const brim = new T.CylinderGeometry(B.headW + 0.55 * k, B.headW + 0.55 * k, 0.22 * k, 28, 1, false, -PI * 0.36, PI * 0.72);
      brim.scale(1, 1, 1.25);
      // the peak curves down at its sides
      const pk = brim.attributes.position;
      for (let i = 0; i < pk.count; i++) pk.setY(i, pk.getY(i) - 0.45 * k * (pk.getX(i) / (B.headW + 0.55 * k)) ** 2);
      brim.computeVertexNormals();
      brim.rotateX(0.12);
      out.push({ geo: brim, mat: material, at: V(0, low + 0.35 * k, B.headFront - B.headW - 0.25 * k) });
      out.push({ geo: new T.SphereGeometry(0.35 * k, 12, 8), mat: material, at: V(0, B.top + 0.85 * k, B.headC.z) });
    }
    if (hat === 'bonnet') {
      // a soft flat crown pulled over to one side, with a toorie on top
      const crown = new T.SphereGeometry(B.headW + 1.0 * k, 32, 16);
      crown.scale(1.06, 0.3, 1.1);
      crown.rotateZ(0.2);
      out.push({ geo: crown, mat: material, at: V(-0.35 * k, B.top - 0.65 * k, B.headC.z - 0.15 * k) });
      rimBand(0.85, 0.07, cloth('#17171a', 'wool'));
      out.push({ geo: new T.SphereGeometry(0.72 * k, 16, 10), mat: cloth('#a81c24', 'wool'), at: V(-0.35 * k, B.top + 0.5 * k, B.headC.z - 0.15 * k) });
    }
    return out;
  }

  // radius of the neck around its own axis at a height
  function neckRing(B, y, n) {
    const p = B.pos, f = facts(B), k = B.k;
    const pts = [];
    let z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < D.nBody; i++) {
      if (Math.abs(p[i * 3 + 1] - y) > 0.45 * k || f.arm[i] > 0.3 || Math.abs(p[i * 3]) > 3.3 * k) continue;
      pts.push(i);
      z0 = Math.min(z0, p[i * 3 + 2]);
      z1 = Math.max(z1, p[i * 3 + 2]);
    }
    const cz = (z0 + z1) / 2, raw = new Array(n).fill(0);
    for (const i of pts) {
      const a = Math.atan2(p[i * 3], p[i * 3 + 2] - cz);
      const at = ((Math.round((a / (2 * PI)) * n) % n) + n) % n;
      raw[at] = Math.max(raw[at], Math.hypot(p[i * 3], p[i * 3 + 2] - cz));
    }
    const wide = raw.map((_, i) => Math.max(raw[(i + n - 1) % n], raw[i], raw[(i + 1) % n]) || 2.2 * k);
    const r = wide.map((_, i) => (wide[(i + n - 2) % n] + wide[(i + n - 1) % n] + wide[i] + wide[(i + 1) % n] + wide[(i + 2) % n]) / 5);
    return {
      cz,
      at: (th) => {
        const x = ((((th / (2 * PI)) * n) % n) + n) % n, i = Math.floor(x), t = x - i;
        return r[i % n] * (1 - t) + r[(i + 1) % n] * t;
      },
    };
  }

  function shirtCollar(B, material) {
    const k = B.k, y = B.neck.y + 0.05 * k;
    const ring = neckRing(B, y + 0.35 * k, 40), foot = neckRing(B, y - 0.5 * k, 40);
    const n = 44, stand = [[], []], leaf = [[], [], []];
    for (let i = 0; i <= n; i++) {
      const th = 0.13 + ((2 * PI - 0.26) * i) / n;
      const front = Math.max(0, 1 - Math.min(th, 2 * PI - th) / 0.75);
      const r = ring.at(th);
      const at = (rad, h) => V(Math.sin(th) * rad, h, ring.cz + Math.cos(th) * rad);
      const base = Math.max(r, foot.at(th)) + 0.24 * k;
      stand[0].push(V(Math.sin(th) * base, y - 0.62 * k, foot.cz + Math.cos(th) * base));
      stand[1].push(at(r + 0.07 * k, y + 0.45 * k - front * 0.15 * k));
      const low = y - (0.35 + front * front * 1.15) * k;
      const tip = at(r + (0.4 + front * 0.25) * k, low);
      if (front > 0.05) tip.z = Math.max(tip.z, surfaceZ(B, tip.x, tip.y, 1, 0.5) + 0.4 * k);
      leaf[0].push(at(r + 0.1 * k, y + 0.47 * k - front * 0.15 * k));
      leaf[1].push(at(r + 0.3 * k, y + 0.15 * k - front * 0.55 * k));
      leaf[2].push(tip);
    }
    return [
      { geo: grid(stand, (v, u) => [u * 3, v]), mat: material, both: true },
      { geo: grid(leaf, (v, u) => [u * 3, v]), mat: material, both: true },
    ];
  }

  function lapels(B, material, spec, zAt) {
    const k = B.k, out = [];
    const hem = B.hipY + spec.hem * k;
    for (const s of [-1, 1]) {
      const inner = [], outer = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const y = B.neck.y - 0.4 * k - u * (B.neck.y - hem) * 0.56;
        const frac = clamp((B.neck.y - y) / (B.neck.y - hem), 0, 1);
        const half = (spec.open[0] * Math.pow(1 - frac, 1.3) + spec.open[1] * frac) * k;
        const x = s * (half + 0.05 * k);
        const w = (0.5 + Math.sin(Math.min(1, u * 1.15) * PI) * 1.4) * k;
        inner.push(V(x, y, zAt(x, y)));
        outer.push(V(x + s * w, y, zAt(x + s * w, y) + 0.04 * k));
      }
      out.push({ geo: grid([inner, outer], (v, u) => [u, v]), mat: material, both: true });
    }
    return out;
  }

  // a hood lying down on the back
  function hood(B, material) {
    const k = B.k, rows = [];
    for (let r = 0; r <= 8; r++) {
      const u = r / 8, row = [];
      for (let c = 0; c <= 16; c++) {
        const s = c / 16 - 0.5;
        const y = B.neck.y + 0.6 * k - u * 7 * k + Math.abs(s) * 2.2 * k * (1 - u);
        const x = s * (7.5 - 4.5 * u * u) * k;
        const bulge = Math.sin(u * PI) * (1 - 4 * s * s) * 1.6 * k;
        row.push(V(x, y, surfaceZ(B, x, y, -1, 0.9) - 0.6 * k - bulge));
      }
      rows.push(row);
    }
    return { geo: grid(rows, (v, u) => [u * 2, v * 2]), mat: material, both: true };
  }

  /* -------------------------------------------------------------- pose */

  const qa = (axis, angle) => new T.Quaternion().setFromAxisAngle(axis, angle);
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  // turn (yaw), bow forward (pitch) and tilt sideways (roll)
  const euler = (pitch = 0, yaw = 0, roll = 0) => qa(Y, yaw).multiply(qa(X, pitch)).multiply(qa(Z, roll));

  // the rotation taking direction d0 (with a0 to one side) onto d1 (with a1)
  function frameRot(d0, a0, d1, a1) {
    const basis = (d, a) => {
      const x = d.clone().normalize();
      let y = a.clone().addScaledVector(x, -a.dot(x));
      if (y.lengthSq() < 1e-8) y = (Math.abs(x.y) < 0.9 ? Y : X).clone().addScaledVector(x, -(Math.abs(x.y) < 0.9 ? x.y : x.x));
      y.normalize();
      const z = x.clone().cross(y);
      return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
    };
    return basis(d1, a1).multiply(basis(d0, a0).invert());
  }

  // two bones from S reaching for target W; the joint pokes out toward pole
  function reach(Sh, W, L1, L2, pole) {
    const u = W.clone().sub(Sh);
    const d = clamp(u.length(), Math.abs(L1 - L2) + 0.05, L1 + L2 - 0.02);
    u.normalize();
    const a = (L1 * L1 + d * d - L2 * L2) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const p = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
    const E = Sh.clone().addScaledVector(u, a).addScaledVector(p, h);
    return { E, W: Sh.clone().addScaledVector(u, d), p };
  }

  // finger bends per hand shape: index, middle, ring, little; then the thumb
  // [drawn in toward the hand, bend at each of its three joints]
  const GRIPS = {
    relaxed: { f: [[0.15, 0.28, 0.18], [0.2, 0.36, 0.22], [0.26, 0.42, 0.25], [0.3, 0.44, 0.28]], t: [0.18, 0.08, 0.1, 0.15] },
    fist: { f: [[1.25, 1.6, 1.0], [1.35, 1.65, 1.05], [1.35, 1.65, 1.05], [1.3, 1.6, 1.0]], t: [0.5, 0.3, 0.5, 0.6] },
    mic: { f: [[0.95, 1.25, 0.8], [1.05, 1.35, 0.85], [1.1, 1.35, 0.85], [1.1, 1.3, 0.8]], t: [0.32, 0.18, 0.3, 0.3] },
    stick: { f: [[0.65, 1.0, 0.7], [1.1, 1.4, 0.9], [1.2, 1.45, 0.95], [1.2, 1.45, 0.95]], t: [0.5, 0.22, 0.25, 0.2] },
    fret: { f: [[0.6, 1.05, 0.75], [0.7, 1.15, 0.75], [0.8, 1.15, 0.7], [0.75, 1.0, 0.65]], t: [0.1, 0.25, 0.2, 0.15] },
    pick: { f: [[0.55, 0.95, 0.6], [0.75, 1.05, 0.7], [0.85, 1.1, 0.75], [0.9, 1.1, 0.75]], t: [0.55, 0.2, 0.3, 0.2] },
    keys: { f: [[0.3, 0.42, 0.25], [0.3, 0.46, 0.28], [0.34, 0.5, 0.3], [0.38, 0.5, 0.3]], t: [0.12, 0.08, 0.15, 0.2] },
    flat: { f: [[0.06, 0.08, 0.06], [0.06, 0.08, 0.06], [0.08, 0.1, 0.06], [0.1, 0.1, 0.08]], t: [0.1, 0.05, 0.05, 0.05] },
    wrap: { f: [[0.7, 0.95, 0.55], [0.85, 1.05, 0.6], [0.95, 1.1, 0.65], [1.0, 1.1, 0.65]], t: [0.3, 0.2, 0.3, 0.25] },
    point: { f: [[0.1, 0.1, 0.05], [1.2, 1.5, 1.0], [1.25, 1.5, 1.0], [1.2, 1.5, 1.0]], t: [0.5, 0.3, 0.4, 0.4] },
  };

  // Bone rotations and positions for a pose. spec: hips (position), hipTurn,
  // lean, turn, tilt, nod, look, cock, armL/armR, legL/legR (see people.js).
  function solve(B, spec = {}) {
    const h = B.head, k = B.k;
    const q = h.map(() => new T.Quaternion());
    const H = h.map((v) => v.clone());
    const place = (parent, child, rot) => {
      q[child].copy(q[parent]);
      if (rot) q[child].multiply(rot);
      H[child].copy(h[child]).sub(h[parent]).applyQuaternion(q[parent]).add(H[parent]);
    };
    const hips = B_.pelvis;
    q[hips].copy(euler(spec.hipPitch || 0, spec.hipTurn || 0, spec.hipTilt || 0));
    H[hips].copy(spec.hips || h[hips]);
    const spine = [B_.spine_01, B_.spine_02, B_.spine_03];
    let parent = hips;
    for (const s of spine) {
      place(parent, s, euler((spec.lean || 0) / 3, (spec.turn || 0) / 3, (spec.tilt || 0) / 3));
      parent = s;
    }
    place(B_.spine_03, B_.neck_01, euler((spec.nod || 0) * 0.4 - (spec.lean || 0) * 0.45, (spec.look || 0) * 0.4, (spec.cock || 0) * 0.4));
    place(B_.neck_01, B_.head, euler((spec.nod || 0) * 0.6 - (spec.lean || 0) * 0.2, (spec.look || 0) * 0.6, (spec.cock || 0) * 0.6));

    SIDES.forEach((s) => {
      const sx = s === 'l' ? 1 : -1;
      const cl = B_['clavicle_' + s], ua = B_['upperarm_' + s], la = B_['lowerarm_' + s], hd = B_['hand_' + s];
      const a = (s === 'l' ? spec.armL : spec.armR) || {};
      // the middle knuckle and the palm's facing, in the rest position
      const dir0 = h[B_[`middle_01_${s}`]].clone().sub(h[hd]).normalize();
      const across = h[B_[`index_01_${s}`]].clone().sub(h[B_[`pinky_01_${s}`]]);
      const pn0 = dir0.clone().cross(across).normalize().multiplyScalar(sx);
      const palmL = h[B_[`middle_01_${s}`]].distanceTo(h[hd]);
      place(B_.spine_03, cl, qa(Z, -sx * (a.shrug != null ? a.shrug : 0.075)));
      place(cl, ua);
      const L1 = h[la].distanceTo(h[ua]), L2 = h[hd].distanceTo(h[la]);
      const down = V(sx * 0.14, -1, 0.04).normalize();
      let dirT = a.dir ? a.dir.clone().normalize() : null;
      let nrmT = a.nrm ? a.nrm.clone().normalize() : null;
      let W;
      if (a.palm) {
        // wrist sits behind the palm centre, a little off the palm side
        W = a.palm.clone().addScaledVector(dirT || down, -palmL * 0.62).addScaledVector(nrmT || V(-sx, 0, 0), -0.45 * k);
      } else if (a.wrist) W = a.wrist.clone();
      else W = H[ua].clone().addScaledVector(down, (L1 + L2) * 0.965).add(V(sx * 0.4 * k, 0, 0.5 * k));
      // raise the shoulder a little for high reaches
      const lift = clamp((W.y - H[ua].y) / (L1 + L2) + 0.35, 0, 1) * 0.35;
      if (lift) {
        q[cl].multiply(qa(Z, sx * lift));
        H[ua].copy(h[ua]).sub(h[cl]).applyQuaternion(q[cl]).add(H[cl]);
      }
      const pole = a.pole ? a.pole.clone() : V(sx * 0.55, -0.55, -0.62);
      const { E, W: wr, p } = reach(H[ua], W, L1, L2, pole.applyQuaternion(q[B_.spine_03]));
      const d0u = h[la].clone().sub(h[ua]), d0f = h[hd].clone().sub(h[la]);
      const n0 = d0u.clone().cross(Z).normalize();
      const upper = E.clone().sub(H[ua]), fore = wr.clone().sub(E);
      const n1 = upper.clone().cross(p.clone().negate()).normalize();
      q[ua].copy(frameRot(d0u, n0, upper, n1));
      H[la].copy(E);
      q[la].copy(frameRot(d0f, n0, fore, n1));
      // the hand
      if (!dirT) dirT = fore.clone().normalize();
      if (!nrmT) nrmT = V(-sx, 0, -0.15).normalize();
      const hq = frameRot(dir0, pn0, dirT, nrmT);
      // share the twist of the wrist along the forearm
      const axis = fore.clone().normalize();
      const flat = (v) => v.addScaledVector(axis, -v.dot(axis));
      const have = flat(pn0.clone().applyQuaternion(q[la])), want = flat(nrmT.clone());
      if (have.lengthSq() > 1e-3 && want.lengthSq() > 0.05) {
        have.normalize();
        want.normalize();
        const tw = Math.atan2(axis.dot(have.clone().cross(want)), have.dot(want));
        q[la].premultiply(qa(axis, tw * 0.6));
      }
      H[hd].copy(wr);
      q[hd].copy(hq);
      // fingers
      const grip = GRIPS[a.grip || 'relaxed'] || GRIPS.relaxed;
      FINGERS.forEach((name, fi) => {
        let par = hd;
        for (let j = 0; j < 3; j++) {
          const b = B_[`${name}_0${j + 1}_${s}`];
          const d = B.tail[b].clone().sub(h[b]).normalize();
          const curlAxis = d.clone().cross(pn0).normalize();
          let rot;
          if (fi === 0) {
            rot = qa(curlAxis, grip.t[j + 1]);
            if (j === 0) rot = qa(d.clone().cross(dir0).normalize(), grip.t[0]).multiply(rot);
          } else rot = qa(curlAxis, grip.f[fi - 1][j]);
          place(par, b, rot);
          par = b;
        }
      });
    });

    SIDES.forEach((s) => {
      const sx = s === 'l' ? 1 : -1;
      const th = B_['thigh_' + s], ca = B_['calf_' + s], ft = B_['foot_' + s], ba = B_['ball_' + s];
      const l = (s === 'l' ? spec.legL : spec.legR) || {};
      place(B_.pelvis, th);
      const L1 = h[ca].distanceTo(h[th]), L2 = h[ft].distanceTo(h[ca]);
      const A = l.foot ? l.foot.clone() : V(h[ft].x + sx * 0.6 * k, h[ft].y, h[ft].z);
      const pole = l.pole ? l.pole.clone() : V(sx * 0.12, 0, 1);
      const { E: K, W: an, p } = reach(H[th], A, L1, L2, pole);
      const d0t = h[ca].clone().sub(h[th]), d0c = h[ft].clone().sub(h[ca]);
      const n0 = d0t.clone().cross(Z.clone().negate()).normalize();
      const upper = K.clone().sub(H[th]), lower = an.clone().sub(K);
      const n1 = upper.clone().cross(p.clone().negate()).normalize();
      q[th].copy(frameRot(d0t, n0, upper, n1));
      H[ca].copy(K);
      q[ca].copy(frameRot(d0c, n0, lower, n1));
      H[ft].copy(an);
      q[ft].copy(euler(l.toe || 0, l.yaw != null ? l.yaw : sx * 0.12, 0));
      place(ft, ba);
    });
    return { q, H };
  }

  // dual quaternion skinning of rest positions by a solved pose
  function skinner(B, pose) {
    const n = B.head.length;
    const real = [], dual = [];
    const t = V(0, 0, 0);
    for (let i = 0; i < n; i++) {
      const q = pose.q[i];
      t.copy(B.head[i]).applyQuaternion(q).negate().add(pose.H[i]);
      real.push([q.x, q.y, q.z, q.w]);
      dual.push([
        0.5 * (t.x * q.w + t.y * q.z - t.z * q.y),
        0.5 * (-t.x * q.z + t.y * q.w + t.z * q.x),
        0.5 * (t.x * q.y - t.y * q.x + t.z * q.w),
        -0.5 * (t.x * q.x + t.y * q.y + t.z * q.z),
      ]);
    }
    return (m) => {
      const out = new Float32Array(m.pos.length);
      const count = m.pos.length / 3;
      for (let v = 0; v < count; v++) {
        let ax = 0, ay = 0, az = 0, aw = 0, bx = 0, by = 0, bz = 0, bw = 0;
        const first = real[m.wi[v * 4]];
        for (let c = 0; c < 4; c++) {
          let w = m.ww[v * 4 + c];
          if (!w) continue;
          const b = m.wi[v * 4 + c], r = real[b], d = dual[b];
          if (r[0] * first[0] + r[1] * first[1] + r[2] * first[2] + r[3] * first[3] < 0) w = -w;
          ax += w * r[0];
          ay += w * r[1];
          az += w * r[2];
          aw += w * r[3];
          bx += w * d[0];
          by += w * d[1];
          bz += w * d[2];
          bw += w * d[3];
        }
        const len = Math.hypot(ax, ay, az, aw) || 1;
        ax /= len;
        ay /= len;
        az /= len;
        aw /= len;
        bx /= len;
        by /= len;
        bz /= len;
        bw /= len;
        const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2];
        const cx = ay * z - az * y + aw * x, cy = az * x - ax * z + aw * y, cz = ax * y - ay * x + aw * z;
        out[v * 3] = x + 2 * (ay * cz - az * cy) + 2 * (aw * bx - bw * ax + ay * bz - az * by);
        out[v * 3 + 1] = y + 2 * (az * cx - ax * cz) + 2 * (aw * by - bw * ay + az * bx - ax * bz);
        out[v * 3 + 2] = z + 2 * (ax * cy - ay * cx) + 2 * (aw * bz - bw * az + ax * by - ay * bx);
      }
      return out;
    };
  }

  /* ------------------------------------------------------------- build */

  // Add a posed, dressed figure to group g. Returns where its joints are.
  function figure(g, B, look, spec) {
    const worn = dress(B, look);
    const pose = solve(B, spec);
    const skin = skinner(B, pose);
    for (const part of worn.skinned) {
      const pos = skin(part.m);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      if (part.uv) geo.setAttribute('uv', new T.BufferAttribute(part.uv, 2));
      if (part.colors) geo.setAttribute('color', new T.BufferAttribute(part.colors, 3));
      geo.setIndex(part.m.index);
      geo.computeVertexNormals();
      let material = part.mat;
      if (part.both && material.side !== T.DoubleSide) material = two(material);
      add(g, geo, material);
    }
    const bones = new Map();
    const boneGroup = (b) => {
      let grp = bones.get(b);
      if (!grp) {
        grp = new T.Group();
        grp.quaternion.copy(pose.q[b]);
        grp.position.copy(B.head[b]).applyQuaternion(pose.q[b]).negate().add(pose.H[b]);
        g.add(grp);
        bones.set(b, grp);
      }
      return grp;
    };
    for (const part of worn.rigid) {
      let material = part.mat;
      if (part.both && material.side !== T.DoubleSide) material = two(material);
      const m = add(boneGroup(part.bone), part.geo, material);
      if (part.at) m.position.copy(part.at);
      if (part.turn) m.rotation.y = part.turn;
    }
    // where a point of the body ends up, given its rest position and bone
    const at = (bone, rest) => rest.clone().sub(B.head[bone]).applyQuaternion(pose.q[bone]).add(pose.H[bone]);
    const hand = (s) => {
      const hd = B_['hand_' + s], mid = B_['middle_01_' + s];
      return at(hd, B.head[hd].clone().lerp(B.head[mid], 0.6));
    };
    return {
      k: B.k,
      at,
      joint: (name) => pose.H[B_[name]].clone(),
      head: at(B_.head, V(0, B.eye.y, B.headC.z)),
      mouth: at(B_.head, B.lip),
      chin: at(B_.head, V(0, B.chin, B.headFront - 1 * B.k)),
      chest: at(B_.spine_03, V(0, B.neck.y - 4 * B.k, surfaceZ(B, 0, B.neck.y - 4 * B.k, 1))),
      hip: pose.H[B_.pelvis].clone(),
      handL: hand('l'),
      handR: hand('r'),
      footL: pose.H[B_.foot_l].clone(),
      footR: pose.H[B_.foot_r].clone(),
      pose,
      body: B,
    };
  }

  const twoCache = new Map();
  function two(material) {
    let m = twoCache.get(material);
    if (!m) {
      m = material.clone();
      m.side = T.DoubleSide;
      m.userData.shared = true;
      S.shared.add(m);
      twoCache.set(material, m);
    }
    return m;
  }

  S.people = { body, figure, solve, surfaceZ, facts, HAIR_STYLES, TOPS, BOTTOMS, bones: B_, get nBody() { return window.SP.peopleData.nBody; } };
})();
