/*
 * People: a plain jointed figure (artist's-mannequin style, no faces) in
 * stage clothes, posed standing, seated or playing an instrument, facing the
 * audience (+z). Scaled to the item height (a standing adult is ~68").
 * Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, M } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  const MATS = {
    skin: () => std(0xc4a084, 0.6, 0, { key: 'skin' }),
    shirt: (c) => std(c || 0x2a2a2e, 0.85, 0, { key: 'shirt' + (c || '') }),
    legs: (c) => std(c || 0x26344d, 0.9, 0, { key: 'jeans' + (c || '') }),
    shoe: () => std(0x111111, 0.6, 0, { key: 'shoe' }),
    hair: () => std(0x2a2018, 0.8, 0, { key: 'hair' }),
    belt: () => std(0x1a1410, 0.5, 0.1, { key: 'belt' }),
  };
  // body of revolution between two points: prof = [[radius, t 0..1], ...]
  function shell(g, a, b, prof, mat, sz = 1) {
    const len = a.distanceTo(b);
    const m = add(g, new T.LatheGeometry(prof.map(([r, t]) => new T.Vector2(Math.max(0.001, r), t * len)), 28), mat);
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    m.scale.z = sz;
    return m;
  }

  // capsule between two points
  function limb(g, a, b, r, mat) {
    const len = a.distanceTo(b);
    const m = add(g, new T.CapsuleGeometry(r, Math.max(0.01, len), 4, 12), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  }
  // two-bone reach: from shoulder S toward hand H with upper/lower lengths; elbow bends out/down
  function arm(g, Sh, Hd, L1, L2, side, r, mats) {
    const d = Math.min(Hd.distanceTo(Sh), L1 + L2 - 0.01);
    const dir = Hd.clone().sub(Sh).normalize();
    const hand = Sh.clone().addScaledVector(dir, d);
    const a = (L1 * L1 + d * d - L2 * L2) / (2 * d);
    const hgt = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    // bend toward down-and-out
    let bend = V(side * 0.6, -1, -0.2);
    bend.sub(dir.clone().multiplyScalar(bend.dot(dir))).normalize();
    const elbow = Sh.clone().addScaledVector(dir, a).addScaledVector(bend, hgt);
    limb(g, Sh, elbow, r, mats.shirt);
    limb(g, elbow, hand, r * 0.8, mats.skin);
    // sleeve cuff at the elbow, then a mitten-shaped hand along the forearm
    sphere(g, r * 1.02, mats.shirt, elbow.x, elbow.y, elbow.z, 14);
    const fd = hand.clone().sub(elbow).normalize();
    const hm = add(g, new T.CapsuleGeometry(r * 0.75, r * 1.5, 4, 10), mats.skin);
    hm.position.copy(hand).addScaledVector(fd, r * 0.9);
    hm.quaternion.setFromUnitVectors(V(0, 1, 0), fd);
    hm.scale.set(1.25, 1, 0.65);
    return hand;
  }
  function leg(g, Hp, Ft, L1, L2, r, mats, kneeFwd = 1) {
    const d = Math.min(Ft.distanceTo(Hp), L1 + L2 - 0.01);
    const dir = Ft.clone().sub(Hp).normalize();
    const foot = Hp.clone().addScaledVector(dir, d);
    const a = (L1 * L1 + d * d - L2 * L2) / (2 * d);
    const hgt = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    let bend = V(0, 0.2, kneeFwd);
    bend.sub(dir.clone().multiplyScalar(bend.dot(dir))).normalize();
    const knee = Hp.clone().addScaledVector(dir, a).addScaledVector(bend, hgt);
    limb(g, Hp, knee, r, mats.legs);
    limb(g, knee, foot, r * 0.85, mats.legs);
    const shoe = add(g, new T.CapsuleGeometry(r * 0.7, r * 2.2, 4, 8), mats.shoe, foot.x, foot.y, foot.z + r * 1.2);
    shoe.rotation.x = PI / 2;
    return knee;
  }

  /*
   * Build a figure in a group, height H (standing). opts:
   *   sit: seat height (0 = standing); arms: { l: Vector3, r: Vector3 } hand targets (player's left = +x);
   *   f: true for a slimmer build with longer hair; lean: forward lean (rad).
   * Returns joint positions for placing instruments.
   */
  function figure(g, H, o = {}) {
    const mats = { skin: MATS.skin(), shirt: MATS.shirt(o.shirt), legs: MATS.legs(o.legsC), shoe: MATS.shoe() };
    const k = H / 68;
    const f = !!o.f;
    const shW = (f ? 6.6 : 7.6) * k, hipW = (f ? 3.9 : 3.6) * k;
    const sit = o.sit || 0;
    const hipY = sit ? sit + 1.5 * k : 35 * k;
    const torsoL = 19.5 * k;
    const lean = o.lean || 0;
    const hip = V(0, hipY, sit ? -2 * k : 0);
    const chest = hip.clone().add(V(0, torsoL * Math.cos(lean), torsoL * Math.sin(lean)));
    const neck = chest.clone().add(V(0, 2.4 * k, 0.4 * k * Math.sin(lean)));
    const head = neck.clone().add(V(0, 4.6 * k, 0.6 * k));
    // torso: a shaped shirt, broad at the chest and narrower at the waist
    const tb = hip.clone().add(V(0, -1 * k, 0)), tt = neck.clone().add(V(0, -1.2 * k, 0));
    const cw = (f ? 5.4 : 6.6) * k;
    shell(g, tb, tt, [[0, 0], [(f ? 4.6 : 4.4) * k, 0.02], [(f ? 4.7 : 4.5) * k, 0.18], [(f ? 4.0 : 4.6) * k, 0.4], [cw, 0.72], [cw * 0.98, 0.84], [cw * 0.72, 0.95], [1.6 * k, 1]], mats.shirt, 0.6);
    // shoulders: rounded caps over the joints
    const shL = chest.clone().add(V(shW, -1 * k, 0)), shR = chest.clone().add(V(-shW, -1 * k, 0));
    [shL, shR].forEach((p) => {
      const c = sphere(g, 2.3 * k, mats.shirt, p.x, p.y, p.z, 16);
      c.scale.set(1.1, 0.9, 1);
    });
    limb(g, shL.clone().add(V(-1.5 * k, 0.4 * k, 0)), shR.clone().add(V(1.5 * k, 0.4 * k, 0)), 1.9 * k, mats.shirt).scale.z = 0.8;
    const pel = limb(g, hip.clone().add(V(hipW, 0, 0)), hip.clone().add(V(-hipW, 0, 0)), 3 * k, mats.legs);
    pel.scale.z = 0.9;
    // belt
    const bl = add(g, new T.TorusGeometry((f ? 4.5 : 4.4) * k, 0.45 * k, 6, 28), MATS.belt(), hip.x, hip.y + 1.6 * k, hip.z);
    bl.rotation.x = PI / 2;
    bl.scale.y = 0.62;
    limb(g, chest, neck, 1.35 * k, mats.skin);
    const hd = sphere(g, 4.1 * k, mats.skin, head.x, head.y, head.z, 28);
    hd.scale.set(0.82, 1.05, 0.95);
    // jaw, nose and ears give the head a direction without drawing a face
    const jaw = sphere(g, 2.6 * k, mats.skin, head.x, head.y - 2.2 * k, head.z + 1.2 * k, 16);
    jaw.scale.set(1.05, 0.9, 1);
    const nose = add(g, new T.ConeGeometry(0.55 * k, 1.5 * k, 8), mats.skin, head.x, head.y - 0.3 * k, head.z + 3.9 * k);
    nose.rotation.x = PI / 2 + 0.35;
    [-1, 1].forEach((sx) => {
      const e = sphere(g, 0.8 * k, mats.skin, head.x + sx * 3.4 * k, head.y - 0.2 * k, head.z - 0.2 * k, 10);
      e.scale.set(0.45, 1.1, 0.8);
    });
    // hair: a smooth cap over the crown and back of the head, longer for the slimmer build
    const hairM = MATS.hair();
    const hs = [0.82 * 4.1 * k + 0.3 * k, 1.05 * 4.1 * k + 0.3 * k, 0.95 * 4.1 * k + 0.3 * k];
    const capTop = add(g, new T.SphereGeometry(1, 30, 12, 0, PI * 2, 0, PI * 0.4), hairM, head.x, head.y, head.z);
    capTop.scale.set(hs[0], hs[1], hs[2]);
    const capBack = add(g, new T.SphereGeometry(1, 30, 12, PI, PI, PI * 0.38, PI * 0.3), hairM, head.x, head.y, head.z);
    capBack.scale.set(hs[0], hs[1], hs[2]);
    if (f) {
      const back = add(g, new T.CapsuleGeometry(3.2 * k, 5 * k, 4, 14), hairM, head.x, head.y - 3.2 * k, head.z - 1.9 * k);
      back.scale.set(1.15, 1, 0.55);
      back.rotation.x = 0.12;
    }
    // legs
    const L1 = 17.5 * k, L2 = 16.5 * k;
    [1, -1].forEach((s) => {
      const hp = hip.clone().add(V(s * hipW, -1 * k, 0));
      const ft = sit ? V(s * (hipW + 1.5 * k), 1.6 * k, hip.z + 15 * k) : V(s * (hipW + 0.8 * k), 1.6 * k, 0.5 * k);
      leg(g, hp, ft, L1, L2, 2.5 * k, mats, 1);
    });
    // arms
    const A1 = 11.5 * k, A2 = 11 * k;
    const def = (s) => chest.clone().add(V(s * (shW + 1.5 * k), -21 * k, 1.5 * k));
    const handL = arm(g, shL, (o.arms && o.arms.l) || def(1), A1, A2, 1, 1.7 * k, mats);
    const handR = arm(g, shR, (o.arms && o.arms.r) || def(-1), A1, A2, -1, 1.7 * k, mats);
    return { k, hip, chest, head, shL, shR, handL, handR };
  }

  // instrument helpers, all built upright (+y) with the face toward +z
  function heldGuitar(type) {
    const gp = S.guitarParts;
    if (!gp) return null;
    return { g: gp.guitar({ ...gp.SPEC[type] }), L: gp.SPEC[type].L, BL: gp.SPEC[type].BL };
  }
  function heldPluck(kind) {
    const op = S.orchParts;
    if (!op) return null;
    const r = op.plucked(kind);
    return { g: r.g, L: r.sp.L, BL: r.sp.B };
  }
  // sling an instrument across the body: body at the hip, neck up to the player's left
  function sling(g, inst, P, H) {
    const k = P.k;
    const wrap = new T.Group();
    const s = H < 60 && inst.L > 40 ? 0.9 : 1;
    inst.g.scale.setScalar(s * k);
    inst.g.position.y = -inst.BL * 0.45 * k; // body centre at the pivot
    wrap.add(inst.g);
    wrap.rotation.z = -1.15;
    wrap.position.set(-1.5 * k, P.hip.y + 6 * k, P.hip.z + 5.5 * k);
    g.add(wrap);
    return wrap;
  }

  // poses: id -> (g, H, o, w, d) -> builds figure + props
  const POSES = {
    stand(g, H, o) {
      figure(g, H, o);
    },
    sit(g, H, o) {
      const seat = 18 * (H / 52);
      if (S.registry.chair && o.chair !== false) {
        const c = new T.Group();
        c.position.z = -3;
        g.add(c);
        S.registry.chair.build(c, {}, 18, 32 * (H / 52), 20);
      }
      figure(g, 68 * (H / 52), { ...o, sit: seat });
    },
    vocal(g, H, o) {
      const k = H / 68;
      const P0 = { l: V(2 * k, 56 * k, 7 * k), r: V(-9.5 * k, 33 * k, 2.5 * k) };
      const P = figure(g, H, { ...o, arms: P0 });
      // handheld mic at the mouth
      const m = new T.Group();
      m.position.copy(P.handL);
      g.add(m);
      const r = 0.75 * k;
      const body = rod(m, [0, 0, 0], [-1.5 * k, 3 * k, 2.5 * k], r, std(0x161616, 0.4, 0.3, { key: 'micBody' }));
      sphere(m, 1.0 * k, std(0xb5b5b5, 0.35, 1, { key: 'ballGrille' }), -1.8 * k, 3.6 * k, 3 * k, 14);
      return body;
    },
    guitar(g, H, o) {
      const k = H / 68;
      const inst = o.pluck ? heldPluck(o.pluck) : heldGuitar(o.type || 'strat');
      // fret hand out along the neck, picking hand over the body
      const P = figure(g, H, { ...o, arms: { l: V(14 * k, 46 * k, 7 * k), r: V(-2 * k, 39 * k, 8 * k) } });
      if (inst) sling(g, inst, P, H);
    },
    seatedGuitar(g, H, o) {
      const k = H / 52;
      POSES.sit(g, H, { ...o, chair: true });
      const inst = heldGuitar(o.type || 'acoustic');
      if (!inst) return;
      const P = { k: (68 * k) / 68, hip: V(0, 18 * k + 1.5 * k, -2 * k) };
      const w = sling(g, inst, P, 68 * k);
      w.position.z += 4 * k;
    },
    keys(g, H, o, w, d) {
      const k = H / 68;
      const kb = new T.Group();
      kb.position.z = d / 2 - 8;
      g.add(kb);
      const kbH = o.sitting ? 28 : 38;
      S.registry.keyboard.build(kb, { keys: 88, nord: o.nord }, Math.min(w - 2, 50), kbH, 14);
      const zKeys = kb.position.z + 4;
      if (o.sitting) {
        if (S.registry.bench) {
          const b = new T.Group();
          b.position.z = -d / 2 + 8;
          g.add(b);
          S.registry.bench.build(b, {}, 28, 19, 13);
        }
        figure(g, 68 * (H / 52), { ...o, sit: 19 * (H / 52), lean: 0.15, arms: { l: V(7 * k, kbH + 1.5, zKeys - 1), r: V(-7 * k, kbH + 1.5, zKeys - 1) } });
        return;
      }
      const P = figure(g, H, { ...o, lean: 0.12, arms: { l: V(8 * k, kbH + 1.5, zKeys - 1), r: V(-8 * k, kbH + 1.5, zKeys - 1) } });
      P.k;
    },
    drums(g, H, o, w, d) {
      const k = H / 52;
      if (o.kit && S.registry.drumkit) {
        S.registry.drumkit.build(g, { toms: 2, finish: 'black' }, w, 48, d);
        // throne sits at z = -19·s in the kit layout
        const s = Math.min(w / 76, d / 60);
        const fg = new T.Group();
        fg.position.z = -19 * s + 2;
        g.add(fg);
        figure(fg, 68 * s, { ...o, sit: 22 * s, lean: 0.08, arms: { l: V(8 * s, 29 * s, 14 * s), r: V(-8 * s, 29 * s, 14 * s) } });
        return;
      }
      if (S.drumParts) S.drumParts.throne(g, 0, -3, 21 * k);
      figure(g, 68 * k, { ...o, sit: 21 * k, lean: 0.08, arms: { l: V(7 * k, 28 * k, 10 * k), r: V(-7 * k, 28 * k, 10 * k) } });
    },
    horn(g, H, o) {
      // trumpet / trombone / sax held at the mouth, bell forward
      const k = H / 68;
      const kind = o.horn || 'trumpet';
      const P = figure(g, H, { ...o, arms: { l: V(2.5 * k, (kind === 'sax' ? 44 : 55) * k, 8 * k), r: V(-2.5 * k, (kind === 'sax' ? 38 : 55) * k, (kind === 'sax' ? 7 : 12) * k) } });
      const op = S.orchParts;
      if (!op) return;
      const ig = new T.Group();
      g.add(ig);
      const mat = M('brassLacq', () => new T.MeshStandardMaterial({ color: 0xd9a940, roughness: 0.22, metalness: 1 }));
      if (kind === 'sax') {
        op.BRASS.sax(ig, 26 * k, mat);
        ig.position.set(-1 * k, 28 * k, 7 * k);
        ig.rotation.y = -0.4;
      } else {
        const L = kind === 'trombone' ? 40 * k : 19 * k;
        op.BRASS[kind](ig, L, mat);
        ig.position.set(0, P.head.y - 1.5 * k + (kind === 'trombone' ? 2 * k : 0), P.head.z + 4 * k + L * 0.5);
        ig.rotation.x = 0.25;
      }
    },
    violin(g, H, o) {
      const k = H / 68;
      const P = figure(g, H, { ...o, arms: { l: V(9 * k, 54 * k, 14 * k), r: V(-9 * k, 50 * k, 7 * k) } });
      const op = S.orchParts;
      if (!op) return;
      const v = op.fiddle('violin');
      v.g.scale.setScalar(k);
      const wrap = new T.Group();
      wrap.add(v.g);
      v.g.rotation.x = -PI / 2; // lying, scroll forward
      v.g.position.z = -2 * k;
      wrap.rotation.y = 0.6;
      wrap.rotation.z = -0.25;
      wrap.position.set(4 * k, P.chest.y + 2 * k, 2 * k);
      g.add(wrap);
      rod(g, [-10 * k, 50 * k, 7 * k], [8 * k, 58 * k, 0], 0.15 * k, std(0x3a2414, 0.5)); // bow
    },
    cello(g, H, o, w, d) {
      const k = H / 52;
      POSES.sit(g, H, o);
      const op = S.orchParts;
      if (!op) return;
      const c = op.fiddle('cello');
      c.g.scale.setScalar((68 * k) / 68);
      c.g.position.set(0, 0, 9 * k);
      c.g.rotation.x = -0.35;
      g.add(c.g);
    },
    bassist(g, H, o, w, d) {
      const k = H / 72;
      const op = S.orchParts;
      if (op) {
        const b = op.fiddle('bass');
        b.g.scale.setScalar(k * 0.98);
        b.g.position.set(3 * k, 0, 7 * k);
        b.g.rotation.set(-0.12, -0.35, 0.08);
        g.add(b.g);
      }
      figure(g, 68 * k, { ...o, arms: { l: V(6 * k, 52 * k, 8 * k), r: V(-6 * k, 34 * k, 9 * k) } });
    },
    accordion(g, H, o) {
      const k = H / 68;
      const P = figure(g, H, { ...o, arms: { l: V(9 * k, 42 * k, 8 * k), r: V(-9 * k, 42 * k, 8 * k) } });
      if (S.registry.accordion) {
        const a = new T.Group();
        a.position.set(0, 36 * k, 6 * k);
        g.add(a);
        S.registry.accordion.build(a, {}, 18 * k, 16 * k, 8 * k);
      }
      return P;
    },
    piper(g, H, o) {
      const k = H / 68;
      figure(g, H, { ...o, arms: { l: V(3 * k, 42 * k, 9 * k), r: V(-3 * k, 38 * k, 9 * k) } });
      if (S.registry.bagpipes) {
        const a = new T.Group();
        a.position.set(5 * k, 38 * k, 2 * k);
        a.scale.setScalar(k);
        g.add(a);
        S.registry.bagpipes.build(a, {}, 20, 12, 36);
      }
    },
    perc(g, H, o, w, d) {
      const k = H / 68;
      if (S.registry.congas) {
        const c = new T.Group();
        c.position.z = d / 2 - 9;
        g.add(c);
        S.registry.congas.build(c, { n: 2 }, 26, 30, 14);
      }
      figure(g, H, { ...o, lean: 0.15, arms: { l: V(6 * k, 31 * k, d / 2 - 9), r: V(-6 * k, 31 * k, d / 2 - 9) } });
    },
    conductor(g, H, o, w, d) {
      const k = H / 76;
      if (S.registry.podium) S.registry.podium.build(g, { rail: true }, w * 0.8, 8, d * 0.8);
      const fg = new T.Group();
      fg.position.y = 8;
      g.add(fg);
      figure(fg, 68 * k, { ...o, arms: { l: V(9 * k, 50 * k, 9 * k), r: V(-10 * k, 56 * k, 12 * k) } });
      rod(fg, [-10 * k, 56 * k, 12 * k], [-13 * k, 62 * k, 22 * k], 0.12, std(0xf2f2f2, 0.4)); // baton
    },
    dulcimer(g, H, o, w, d) {
      const k = H / 52;
      if (S.registry.cimbalom) {
        const c = new T.Group();
        c.position.z = d / 2 - 8;
        g.add(c);
        S.registry.cimbalom.build(c, {}, w * 0.9, 30, 14);
      }
      POSES.sit(g, H, { ...o, chair: true });
    },
  };

  S.define('person', {
    build(g, o, w, h, d) {
      const p = POSES[o.pose || 'stand'] || POSES.stand;
      p(g, h, o, w, d);
    },
  });
  S.peopleParts = { figure };
})();
