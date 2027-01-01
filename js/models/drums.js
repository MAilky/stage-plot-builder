/*
 * Drum kits and drums, built part by part at real sizes and set up the way a
 * drummer plays them: throne at the back, snare between the knees, hi-hat on
 * the left foot, rack toms on the kick leaning in to the drummer, floor toms
 * carrying on round the right at snare height, and cymbals on boom stands that
 * reach in from outside the drums. Double bass kits have two kicks. Electronic
 * kits are a tube rack with mesh pads. Finishes in the styles the big makers
 * are known for. No badges or logos of real makers.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, box, boxB, cyl, rod, sphere, torus, lathe, canvasTex, M, photoTex, rng } = S.util;
  const PI = Math.PI;
  const DEG = PI / 180;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const UP = V(0, 1, 0);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // Mark a part for the simplified drawing (SP.models.planShapes reads these),
  // so it shows every drum and cymbal exactly where the 3D model has them.
  const mark = (obj, k, more) => {
    obj.userData.draw = { k, ...more };
    return obj;
  };

  /* ------------------------------------------------------- materials */

  // Natural maple for a drum shell: fine straight grain running down the shell.
  function mapleTex() {
    return canvasTex('drumMaple', 1024, 256, (g, w, h) => {
      g.fillStyle = '#d3a466';
      g.fillRect(0, 0, w, h);
      const r = rng(61);
      for (let i = 0; i < 70; i++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,224,170,0.14)' : 'rgba(150,98,44,0.12)';
        g.fillRect(r() * w, 0, 6 + r() * 26, h);
      }
      for (let i = 0; i < 620; i++) {
        const x = r() * w, lean = (r() - 0.5) * 7;
        g.strokeStyle = `rgba(122,76,30,${0.08 + r() * 0.2})`;
        g.lineWidth = 0.6 + r() * 0.9;
        g.beginPath();
        g.moveTo(x, 0);
        g.quadraticCurveTo(x + lean * 0.2, h * 0.5, x + lean, h);
        g.stroke();
      }
    });
  }

  function finishMat(f) {
    return M('wrap|' + f, () => {
      const P = (o) => new T.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.06, side: T.DoubleSide, ...o });
      if (f === 'oyster') return P({ map: tex('oyster'), roughness: 0.28 });
      if (f === 'sparkle') return P({ map: tex('sparkleRed'), roughness: 0.3, metalness: 0.45 });
      if (f === 'natural') return P({ map: mapleTex(), roughness: 0.3 });
      if (f === 'white') return P({ color: 0xf2efe6, roughness: 0.28 });
      if (f === 'blue') return P({ color: 0x1b3f8a, roughness: 0.26, metalness: 0.25 });
      if (f === 'silver') return P({ color: 0xc9c9cf, roughness: 0.26, metalness: 0.85 });
      if (f === 'gold') return P({ color: 0xd4a84a, roughness: 0.28, metalness: 0.8 });
      if (/^#[0-9a-f]{6}$/i.test(f)) return P({ color: new T.Color(f), roughness: 0.24, metalness: 0.15 });
      return P({ color: 0x101012, roughness: 0.16, metalness: 0.1 });
    });
  }
  const headMat = () => MAT.head();
  const clampMat = () => std(0x161616, 0.42, 0.35, { key: 'drumClamp' });
  const feltMat = () => std(0x34322f, 0.96, 0, { key: 'drumFelt' });

  // Coated batter head: fine grain, the grey patch where the sticks land and the collar by the hoop.
  function batterMat() {
    return M('batterHead', () => {
      const t = canvasTex('batter', 512, 512, (g, w, h) => {
        g.fillStyle = '#e6e1d3';
        g.fillRect(0, 0, w, h);
        const r = rng(17);
        for (let i = 0; i < 9000; i++) {
          g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(120,112,95,0.18)';
          g.fillRect(r() * w, r() * h, 1.6, 1.6);
        }
        const wear = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.25);
        wear.addColorStop(0, 'rgba(108,100,88,0.4)');
        wear.addColorStop(0.6, 'rgba(108,100,88,0.15)');
        wear.addColorStop(1, 'rgba(108,100,88,0)');
        g.fillStyle = wear;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 80; i++) {
          const a = r() * PI * 2, d = Math.sqrt(r()) * w * 0.2, b = r() * PI, len = 4 + r() * 9;
          const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d;
          g.strokeStyle = `rgba(80,72,62,${0.08 + r() * 0.14})`;
          g.lineWidth = 1 + r() * 2;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(b) * len, y + Math.sin(b) * len);
          g.stroke();
        }
        g.strokeStyle = 'rgba(90,84,70,0.24)';
        g.lineWidth = 10;
        g.beginPath();
        g.arc(w / 2, h / 2, w * 0.46, 0, PI * 2);
        g.stroke();
      });
      return new T.MeshStandardMaterial({ map: t, roughness: 0.72, metalness: 0 });
    });
  }
  // Front head of a kick with a thin printed ring, black unless a colour is given.
  function kickFrontMat(color = '#101011') {
    return M('kickFront|' + color, () => {
      const c = new T.Color(color);
      const light = c.r + c.g + c.b > 1.2;
      const t = canvasTex('kickFront' + color, 512, 512, (g, w, h) => {
        g.fillStyle = color;
        g.fillRect(0, 0, w, h);
        if (light) {
          // a coated head darkens a touch toward the hoop
          const edge = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.5);
          edge.addColorStop(0, 'rgba(90,80,62,0)');
          edge.addColorStop(1, 'rgba(90,80,62,0.22)');
          g.fillStyle = edge;
          g.fillRect(0, 0, w, h);
        }
        g.strokeStyle = light ? 'rgba(80,72,58,0.6)' : 'rgba(200,200,205,0.55)';
        g.lineWidth = light ? 4 : 3;
        g.beginPath();
        g.arc(w / 2, h / 2, w * 0.43, 0, PI * 2);
        g.stroke();
      });
      return new T.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.05, side: T.DoubleSide });
    });
  }
  // Cymbal bronze: lathed rings and hand hammering. The underside faces the dark
  // floor, so it gets a little more glow of its own (through the same rings, so
  // the lathing still shows) to stay bronze, not brown.
  function bronzeMat(under) {
    return M(under ? 'cymBronzeUnder' : 'cymBronze', () => {
      const rings = canvasTex('cymRings', 8, 1024, (g, w, h) => {
        g.fillStyle = '#c99d4b';
        g.fillRect(0, 0, w, h);
        const r = rng(23);
        for (let y = 0; y < h; y += 4) {
          const v = r();
          g.fillStyle = v > 0.55 ? `rgba(255,238,185,${(v - 0.55) * 1.3})` : `rgba(74,46,8,${(0.55 - v) * 1})`;
          g.fillRect(0, y, w, 2.4);
        }
        // the broader bands a lathe leaves
        [0.3, 0.47, 0.66, 0.84].forEach((v, i) => {
          g.fillStyle = `rgba(84,54,10,${i % 2 ? 0.3 : 0.2})`;
          g.fillRect(0, v * h, w, 22);
        });
      });
      const dents = canvasTex('cymHammer', 512, 512, (g, w, h) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, w, h);
        const r = rng(29);
        for (let i = 0; i < 1600; i++) {
          g.fillStyle = r() < 0.5 ? 'rgba(40,40,40,0.35)' : 'rgba(220,220,220,0.3)';
          g.beginPath();
          g.ellipse(r() * w, r() * h, 3 + r() * 5, 3 + r() * 5, 0, 0, PI * 2);
          g.fill();
        }
      });
      const m = new T.MeshStandardMaterial({ map: rings, bumpMap: dents, bumpScale: 0.4, roughness: under ? 0.36 : 0.27, metalness: under ? 0.6 : 0.82, emissive: 0xffffff, emissiveMap: rings, emissiveIntensity: under ? 0.42 : 0.1, side: T.DoubleSide });
      m.userData.plan = () => M('cymBronzePlan', () => new T.MeshStandardMaterial({ map: rings, roughness: 0.45, metalness: 0.3, emissive: 0x6b4716, emissiveIntensity: 0.85, side: T.DoubleSide }));
      return m;
    });
  }

  /* ----------------------------------------------------------- drums */

  // A drum with its axis on local y, top head at y = depth/2. Returns its group.
  function drum(dia, depth, finish, opts = {}) {
    const g = new T.Group();
    const r = dia / 2;
    const shellMat = finishMat(finish);
    add(g, new T.CylinderGeometry(r, r, depth, 64, 1, true), shellMat);
    const disc = (mat, y, rx) => {
      const m = add(g, new T.CircleGeometry(r * 0.985, 64), mat, 0, y, 0);
      m.rotation.x = rx;
      return m;
    };
    disc(opts.batter ? batterMat() : headMat(), depth / 2 + 0.05, -PI / 2);
    if (opts.patch) {
      const patch = add(g, new T.CircleGeometry(opts.patch, 32), std(0x2b2b2e, 0.55, 0.1, { key: 'beatPatch' }), 0, depth / 2 + 0.09, 0);
      patch.rotation.x = -PI / 2;
    }
    const front = disc(opts.resoMat || headMat(), -depth / 2 - 0.05, PI / 2);
    if (opts.flipReso) front.scale.x = -1; // a mirrored (left-handed) kit still shows the logo the right way round
    const chrome = MAT.chrome();
    if (opts.port) {
      const px = r * 0.4, pz = -r * 0.36, pr = r * 0.21;
      const hole = add(g, new T.CircleGeometry(pr, 40), std(0x262422, 1, 0, { key: 'port' }), px, -depth / 2 - 0.09, pz);
      hole.rotation.x = PI / 2;
      torus(g, pr, 0.22, chrome, px, -depth / 2 - 0.12, pz);
    }
    // hoops: chrome triple-flange on the toms and snare, wooden hoops on the kick
    const wood = !!opts.woodHoops;
    const hoop = wood ? shellMat : chrome;
    [1, -1].forEach((s) => {
      const y = s * (depth / 2);
      if (wood) {
        add(g, new T.CylinderGeometry(r + 0.55, r + 0.55, 1.5, 64, 1, true), hoop, 0, y - s * 0.55, 0);
        torus(g, r + 0.3, 0.28, hoop, 0, y + s * 0.15, 0);
        torus(g, r + 0.3, 0.28, hoop, 0, y - s * 1.25, 0);
      } else {
        torus(g, r + 0.12, 0.2, hoop, 0, y + s * 0.12, 0);
        const fl = add(g, new T.CylinderGeometry(r + 0.32, r + 0.32, 0.9, 64, 1, true), hoop, 0, y - s * 0.3, 0);
        fl.material.side = T.DoubleSide;
        torus(g, r + 0.32, 0.08, hoop, 0, y - s * 0.75, 0);
      }
    });
    // separate lugs with tension rods to both hoops
    const n = opts.lugs || (dia <= 13 ? 6 : dia <= 16 ? 8 : 10);
    mark(g, 'drum', { r, y0: -depth / 2, y1: depth / 2, lugs: n, kick: wood });
    const twin = !opts.snare && depth > 12;
    const lugL = Math.min(2.4, depth * (twin ? 0.16 : 0.32));
    const lugGeo = new T.CapsuleGeometry(0.44, lugL, 6, 16);
    const rodTop = depth / 2 + (wood ? 0.05 : 0.35);
    for (let i = 0; i < n; i++) {
      // a kick's claws leave the bottom of the hoop free for the pedal
      const a = wood ? PI * 1.5 + ((i + 0.5) / n) * PI * 2 : ((i + 0.5) / n) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const lr = r + 0.3;
      (twin ? [depth * 0.3, -depth * 0.3] : [0]).forEach((y) => {
        const l = add(g, lugGeo, chrome, ca * lr, y, sa * lr);
        l.rotation.y = -a;
        l.scale.set(0.68, 1, 1.1);
      });
      const tops = twin ? [[depth * 0.3 + lugL / 2, 1], [-depth * 0.3 - lugL / 2, -1]] : [[lugL / 2, 1], [-lugL / 2, -1]];
      tops.forEach(([ly, s]) => {
        const hy = s * rodTop;
        const rr = r + (wood ? 0.75 : 0.5);
        rod(g, [ca * rr, ly, sa * rr], [ca * rr, hy, sa * rr], 0.09, chrome, 8);
        if (wood) {
          // claw hooked over the hoop's edge, and a T-handle rod on the batter side
          const claw = (cw, ch, cd, rad, y) => {
            const c = add(g, new T.BoxGeometry(cw, ch, cd), chrome, ca * rad, y, sa * rad);
            c.rotation.y = -a;
          };
          claw(0.5, 1.5, 0.95, r + 0.88, s * (depth / 2 - 0.25));
          claw(0.9, 0.3, 1.15, r + 0.55, s * (depth / 2 + 0.55));
          if (s > 0) rod(g, [ca * rr - sa * 0.6, hy + 0.3, sa * rr + ca * 0.6], [ca * rr + sa * 0.6, hy + 0.3, sa * rr - ca * 0.6], 0.1, chrome, 8);
        } else {
          // rod head above the hoop ear
          cyl(g, 0.22, 0.22, 0.32, chrome, ca * rr, s > 0 ? hy : hy - 0.32, sa * rr, 6);
          const ear = add(g, new T.BoxGeometry(0.55, 0.12, 0.7), chrome, ca * (r + 0.45), s * (depth / 2 + 0.2), sa * (r + 0.45));
          ear.rotation.y = -a;
        }
      });
    }
    if (opts.badge) {
      // small plain oval badge between two lugs, on the audience side
      const a = (Math.round(n / 4) / n) * PI * 2;
      const at = new T.Group();
      at.position.set(Math.cos(a) * (r + 0.06), 0, Math.sin(a) * (r + 0.06));
      at.rotation.y = -a;
      g.add(at);
      const b = add(at, new T.CylinderGeometry(0.55, 0.55, 0.12, 24), chrome);
      b.rotation.z = -PI / 2;
      b.scale.set(0.8, 1, 1.35);
    }
    if (opts.snare) {
      // strainer with its throw-off lever, butt plate opposite
      const st = add(g, new T.CapsuleGeometry(0.4, 1.6, 6, 16), chrome, 0, -depth * 0.1, r + 0.65);
      st.scale.set(1.3, 1, 0.8);
      rod(g, [0, depth * 0.05, r + 0.95], [0.3, depth * 0.42, r + 1.25], 0.12, chrome, 10);
      cyl(g, 0.25, 0.25, 0.3, MAT.black(), 0.3, depth * 0.42, r + 1.25, 16);
      add(g, new T.BoxGeometry(0.9, 1.2, 0.4), chrome, 0, -depth * 0.2, -r - 0.5);
      // wires showing under the bottom head
      const wires = add(g, new T.PlaneGeometry(r * 0.9, r * 1.6), std(0xbdbdbd, 0.3, 0.9, { key: 'snarewire' }), 0, -depth / 2 - 0.12, 0);
      wires.rotation.x = PI / 2;
    }
    return g;
  }

  // lean a drum, pad or cymbal toward a point on the floor (the drummer), by `lean` radians
  function leanTo(obj, lean, x, z, tx = 0, tz = 0) {
    const d = V(tx - x, 0, tz - z);
    if (d.lengthSq() < 0.01) d.set(0, 0, -1);
    d.normalize().multiplyScalar(Math.sin(lean)).setY(Math.cos(lean));
    obj.quaternion.setFromUnitVectors(UP, d);
    return d;
  }

  /* -------------------------------------------------------- hardware */

  // double-braced tripod with rubber feet and a centre tube up to h
  function tripod(g, x, z, h, spread = 10, mat = MAT.chrome(), double = true, a0 = PI / 2) {
    const hub = Math.min(h * 0.6, spread * 0.95);
    const leg = (m) => {
      m.userData.leg = true;
      return m;
    };
    for (let i = 0; i < 3; i++) {
      const a = a0 + (i / 3) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const fx = x + ca * spread, fz = z + sa * spread;
      mark(leg(rod(g, [fx, 0.6, fz], [x, hub, z], 0.44, mat, 10)), 'leg');
      if (double) leg(rod(g, [fx + sa * 0.75, 0.6, fz - ca * 0.75], [x + sa * 0.36, hub - 0.9, z - ca * 0.36], 0.3, mat, 8));
      leg(rod(g, [x + ca * spread * 0.55, hub * 0.45 + 0.25, z + sa * spread * 0.55], [x, hub * 0.2, z], 0.22, mat, 6));
      mark(leg(cyl(g, 0.45, 0.66, 1, MAT.rubber(), fx, 0, fz, 10)), 'foot');
    }
    cyl(g, 0.56, 0.56, h, mat, x, 0, z, 16);
    leg(cyl(g, 0.84, 0.84, 1.3, clampMat(), x, hub - 0.65, z, 16));
    leg(cyl(g, 0.76, 0.76, 0.7, clampMat(), x, hub * 0.2 - 0.35, z, 16));
  }

  // Cymbal profile: edge at y = 0, bell on top.
  function cymbalShape(R, opts = {}) {
    const china = !!opts.china;
    const bellR = R * (opts.ride ? 0.25 : china ? 0.22 : 0.2);
    const bellH = R * (china ? 0.14 : opts.ride ? 0.1 : 0.12), bowH = R * (china ? 0.09 : 0.1);
    const y = (r) => {
      if (china) {
        if (r <= bellR * 0.7) return bowH + bellH;
        if (r <= bellR) return bowH + bellH * (1 - (r - bellR * 0.7) / (bellR * 0.3));
        const t = (r - bellR) / (R - bellR);
        return t < 0.74 ? bowH * (1 - t / 0.74) : R * 0.085 * ((t - 0.74) / 0.26);
      }
      if (r <= bellR) return bowH + bellH * (1 - Math.pow(r / bellR, 2.6));
      const t = (r - bellR) / (R - bellR);
      return bowH * (1 - 0.45 * t - 0.55 * t * t);
    };
    return { y, top: bowH + bellH };
  }
  function cymbal(R, opts = {}) {
    const g = new T.Group();
    const s = cymbalShape(R, opts);
    const rs = [];
    for (let i = 0; i <= 36; i++) rs.push(0.22 + (R - 0.22) * (i / 36));
    lathe(g, rs.map((r) => [r, s.y(r) + 0.05]).concat([[R, -0.05]]), bronzeMat(), 0, 0, 0, 72);
    lathe(g, rs.slice().reverse().map((r) => [r, s.y(r) - 0.05]), bronzeMat(true), 0, 0, 0, 72);
    return mark(g, 'cym', { r: R, bell: R * (opts.ride ? 0.25 : opts.china ? 0.22 : 0.2), china: !!opts.china });
  }
  // Cymbal on its tilter (felts and wing nut), edge at height cy, leaning toward the drummer.
  // Returns the point under it where the stand joins.
  function mountCymbal(g, cx, cy, cz, R, tilt, opts) {
    const s = cymbalShape(R, opts);
    const m = new T.Group();
    m.position.set(cx, cy + s.top, cz);
    leanTo(m, tilt, cx, cz, opts.face ? opts.face[0] : 0, opts.face ? opts.face[1] : 0);
    const c = cymbal(R, opts);
    c.position.y = -s.top;
    m.add(c);
    rod(m, [0, -1.9, 0], [0, 0.95, 0], 0.13, MAT.chrome(), 8);
    cyl(m, 0.65, 0.65, 0.45, feltMat(), 0, -0.58, 0, 16);
    cyl(m, 0.55, 0.55, 0.4, feltMat(), 0, 0.1, 0, 16);
    box(m, 1.25, 0.28, 0.35, MAT.chrome(), 0, 0.72, 0);
    g.add(m);
    return V(0, -1.9, 0).applyQuaternion(m.quaternion).add(m.position);
  }
  // Cymbal on a boom stand: stand foot at (fx, fz), cymbal centre at (cx, cz), edge height cy.
  function cymbalStand(g, fx, fz, cx, cy, cz, R, opts = {}) {
    const chrome = MAT.chrome();
    const tilt = opts.tilt ?? (opts.china ? 15 : opts.ride ? 12 : 18) * DEG;
    const end = mountCymbal(g, cx, cy, cz, R, tilt, opts);
    const straight = Math.hypot(cx - fx, cz - fz) < 2.5;
    const joint = V(fx, Math.max(14, end.y - (straight ? 0.6 : 5.5)), fz);
    const low = joint.y * 0.56;
    tripod(g, fx, fz, low, opts.spread || 10, chrome, true, opts.a0);
    rod(g, [fx, low, fz], joint.toArray(), 0.42, chrome, 12);
    cyl(g, 0.82, 0.82, 1.2, clampMat(), fx, low - 0.9, fz, 16);
    if (straight) {
      mark(rod(g, joint.toArray(), end.toArray(), 0.32, chrome, 10), 'arm');
      return;
    }
    // tilter joint, boom arm and its counterweight
    sphere(g, 0.8, clampMat(), joint.x, joint.y, joint.z, 12);
    mark(rod(g, joint.toArray(), end.toArray(), 0.37, chrome, 12), 'arm');
    const back = joint.clone().sub(end).normalize();
    const tail = joint.clone().addScaledVector(back, 4);
    mark(rod(g, joint.toArray(), tail.toArray(), 0.37, chrome, 12), 'arm');
    mark(rod(g, tail.toArray(), tail.clone().addScaledVector(back, 1.8).toArray(), 0.66, clampMat(), 12), 'tube');
    sphere(g, 0.5, clampMat(), end.x, end.y, end.z, 10);
  }

  // hinged footboard with its heel plate; the toe is at toeZ, the board runs back toward -z
  function footboard(g, x, toeZ, len = 9.5) {
    const plateMat = std(0x8d9096, 0.38, 0.85, { key: 'footPlate' });
    mark(boxB(g, 3.7, 0.45, 2.2, clampMat(), x, 0, toeZ - len - 0.9), 'box');
    const rise = 1.7;
    const b = mark(box(g, 3.2, 0.34, Math.hypot(len, rise), plateMat, x, 0.65 + rise / 2, toeZ - len / 2), 'box');
    b.rotation.x = -Math.atan2(rise, len);
    // grip strips
    for (let i = 1; i < 5; i++) {
      const s = box(g, 2.6, 0.12, 0.35, clampMat(), x, 0.65 + (rise * i) / 5 + 0.22, toeZ - len + (len * i) / 5);
      s.rotation.x = b.rotation.x;
    }
  }

  // Kick pedal clamped to the batter hoop at hoopZ, the beater resting just off the middle of the head.
  function kickPedal(g, x, hoopZ, headY = 12, opts = {}) {
    const chrome = MAT.chrome();
    footboard(g, x, hoopZ - 1.7);
    mark(boxB(g, 5.8, 0.45, 2.4, clampMat(), x, 0, hoopZ - 1.2), 'box');
    [-2.35, 2.35].forEach((dx) => rod(g, [x + dx, 0.3, hoopZ - 1.1], [x + dx, 7.1, hoopZ - 1.1], 0.34, chrome, 10));
    mark(rod(g, [x - 2.8, 6.8, hoopZ - 1.1], [x + 2.8, 6.8, hoopZ - 1.1], 0.2, chrome, 8), 'arm');
    rod(g, [x - 0.45, 6.8, hoopZ - 1.1], [x + 0.45, 6.8, hoopZ - 1.1], 0.8, clampMat(), 16);
    rod(g, [x, 2.5, hoopZ - 2], [x, 6.8, hoopZ - 1.9], 0.12, chrome, 6);
    rod(g, [x + 2.8, 1.2, hoopZ - 1.1], [x + 2.8, 5.6, hoopZ - 1.1], 0.27, std(0x9a9da2, 0.5, 0.8, { key: 'spring' }), 10);
    const by = Math.max(9, headY * 0.98);
    (opts.beaters || [0]).forEach((dx) => {
      mark(rod(g, [x + dx, 6.8, hoopZ - 1.1], [x + dx, by, hoopZ - 3.2], 0.16, chrome, 8), 'arm');
      mark(rod(g, [x + dx, by, hoopZ - 3.9], [x + dx, by, hoopZ - 2.4], 1.05, std(0xd9d6cf, 0.9, 0, { key: 'beater' }), 20), 'box');
    });
  }

  // Hi-hat: stand, two 14" cymbals, clutch and pedal pointing back to the drummer's left foot.
  function hihat(g, x, z, h, opts = {}) {
    const chrome = MAT.chrome();
    const R = 7, s = cymbalShape(R);
    tripod(g, x, z, h - 3.2, opts.spread || 8, chrome, true, opts.a0 ?? PI / 12);
    rod(g, [x, h - 3.4, z], [x, h + 6, z], 0.14, chrome, 8);
    cyl(g, 0.75, 0.75, 1, clampMat(), x, h - 3.1, z, 12);
    cyl(g, 1.2, 1.2, 0.3, feltMat(), x, h - s.top - 0.35, z, 16);
    const bot = cymbal(R);
    bot.rotation.x = PI;
    bot.position.set(x, h, z);
    g.add(bot);
    const top = cymbal(R);
    top.position.set(x, h + 0.55, z);
    g.add(top);
    cyl(g, 0.55, 0.55, 1.5, chrome, x, h + 0.55 + s.top + 0.1, z, 12);
    box(g, 1.1, 0.25, 0.25, chrome, x, h + 0.55 + s.top + 0.9, z);
    const [dx, dz] = opts.dir || [-0.5, -0.87];
    const p = new T.Group();
    p.position.set(x, 0, z);
    p.rotation.y = Math.atan2(-dx, -dz);
    footboard(p, 0, -2.4);
    mark(rod(p, [0, 2.5, -2.6], [0, 5.5, -0.4], 0.16, chrome, 8), 'arm');
    g.add(p);
  }

  function throne(g, x, z, h = 22) {
    const chrome = MAT.chrome();
    tripod(g, x, z, h - 5, 9.5, chrome, true);
    rod(g, [x, h - 5.5, z], [x, h - 2.7, z], 0.78, chrome, 16);
    for (let k = 0; k < 5; k++) torus(g, 0.8, 0.07, clampMat(), x, h - 5 + k * 0.4, z);
    cyl(g, 1.9, 1.9, 0.5, clampMat(), x, h - 3.1, z, 20);
    const seat = std(0x131313, 0.58, 0, { key: 'seat' });
    mark(cyl(g, 6.6, 6.3, 2.1, seat, x, h - 2.7, z, 48), 'seat', { r: 6.6, y1: 1.05 });
    sphere(g, 6.6, seat, x, h - 0.62, z, 40).scale.y = 0.095;
    torus(g, 6.62, 0.17, std(0x34343a, 0.45, 0, { key: 'piping' }), x, h - 0.62, z);
  }

  // Snare in its basket, head at height h.
  function snare(g, x, z, h, finish, opts = {}) {
    const chrome = MAT.chrome();
    const dia = opts.dia || 14, dep = opts.dep || 5.5;
    const bot = h - dep;
    const a0 = opts.a0 ?? PI;
    tripod(g, x, z, bot - 3.6, 7.5, chrome, true, a0);
    rod(g, [x, bot - 3.8, z], [x, bot - 1.8, z], 0.34, chrome, 10);
    cyl(g, 0.95, 0.95, 0.9, clampMat(), x, bot - 2.4, z, 14);
    for (let i = 0; i < 3; i++) {
      const a = a0 + PI / 3 + (i / 3) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const at = (rr, y) => [x + ca * rr, y, z + sa * rr];
      mark(rod(g, at(0.4, bot - 1.9), at(dia / 2 + 0.5, bot - 1.1), 0.24, chrome, 8), 'arm');
      rod(g, at(dia / 2 + 0.5, bot - 1.1), at(dia / 2 + 0.75, bot + 0.3), 0.24, chrome, 8);
      rod(g, at(dia / 2 + 0.75, bot - 0.3), at(dia / 2 + 0.75, bot + 0.8), 0.36, MAT.rubber(), 10);
    }
    const d = drum(dia, dep, finish, { lugs: 10, snare: true, batter: true });
    d.position.set(x, h - dep / 2, z);
    d.rotation.x = -0.06;
    g.add(d);
  }

  // Floor tom on its three legs, head at height `top`.
  function floorTom(g, x, z, dia, dep, top, finish, a0 = PI / 3) {
    const r = dia / 2;
    const t = drum(dia, dep, finish, { batter: true, badge: true });
    t.position.set(x, top - dep / 2, z);
    leanTo(t, 6 * DEG, x, z);
    g.add(t);
    t.updateMatrix();
    const chrome = MAT.chrome();
    for (let k = 0; k < 3; k++) {
      const a = a0 + (k / 3) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const at = (rr, y) => V(ca * rr, y, sa * rr).applyMatrix4(t.matrix);
      const clip = at(r + 0.85, -dep * 0.08);
      const br = box(g, 1.5, 2.2, 1.3, clampMat(), clip.x, clip.y, clip.z);
      br.rotation.y = -a;
      const head = at(r + 1.3, dep * 0.14), knee = at(r + 1.35, -dep / 2 - 0.6);
      const foot = V(knee.x + ca * 1.7, 0.6, knee.z + sa * 1.7);
      rod(g, head.toArray(), knee.toArray(), 0.3, chrome, 10);
      mark(rod(g, knee.toArray(), foot.toArray(), 0.3, chrome, 10), 'leg').userData.leg = true;
      mark(cyl(g, 0.45, 0.68, 1, MAT.rubber(), foot.x, 0, foot.z, 10), 'foot').userData.leg = true;
    }
  }

  /* ------------------------------------------------------------ kits */

  // Drum sizes in inches: [diameter, depth]. Cymbals are radii.
  const SIZES = {
    rock: { kick: [22, 18], snare: [14, 5.5], rack: [[10, 7], [12, 8], [13, 9]], floor: [[16, 16], [18, 16]], ride: 10.5, crash: [8, 9, 8.5], china: 9, splash: 5 },
    fusion: { kick: [20, 16], snare: [14, 5.5], rack: [[8, 7], [10, 7.5], [12, 8]], floor: [[14, 14], [16, 15]], ride: 10, crash: [8, 8, 7.5], china: 8, splash: 5 },
    jazz: { kick: [18, 14], snare: [14, 5], rack: [[10, 7], [12, 8], [13, 9]], floor: [[14, 14], [16, 16]], ride: 10, crash: [8, 8, 7], china: 8, splash: 5 },
  };
  /*
   * Where everything goes, with the drummer's throne at (0, 0) facing +z (the
   * audience), the drummer's left at +x. `post` is a tom holder on a kick shell and
   * the rack toms it carries. Cymbals: c = [x, edge height, z], f = stand foot [x, z].
   * One layout for a single kick, one for double bass.
   */
  const KICKZ = 20.7; // batter head
  const LAYOUT = {
    1: {
      kick: [{ x: -6, yaw: 0 }],
      throne: [0, -0.6],
      snare: [5.5, 13],
      hat: [20, 16],
      rack: { 1: [[-4.5, 27]], 2: [[1.7, 27], [-13, 27]], 3: [[8.5, 26.5], [-3.8, 28.8], [-17.8, 25.8]] },
      post: { 1: [{ x: -6, z: 36, t: [0] }], 2: [{ x: -5.25, z: 31.5, t: [0, 1] }], 3: [{ x: 2, z: 35, t: [0, 1] }, { x: -10.6, z: 33, t: [2] }] },
      floor: { 1: [[-21, 10]], 2: [[-21.5, 9.5], [-32, -5.5]] },
      // the drummer's right crash stands between the floor toms, where it can be hit
      // (Mike, 1 Jan); with more rack toms the ride is further right, so it goes round more
      crash: [{ c: [16, 44, 31], f: [23.5, 39] }, { 1: { c: [-33, 44, 11], f: [-43, 3] }, 2: { c: [-35, 44.5, 8], f: [-44, 1] }, 3: { c: [-37, 45, 4], f: [-45, -2] } }, { c: [30, 46, 15], f: [38, 22] }],
      ride: { 1: { c: [-21.5, 36.5, 22], f: [-33, 26] }, 2: { c: [-26, 37.5, 20], f: [-38, 23] }, 3: { c: [-31.5, 38, 17], f: [-42, 21] } },
      china: { c: [-43, 49, -12], f: [-52, -14] },
      splash: { c: [0, 41, 36] },
    },
    2: {
      kick: [{ x: -12.75, yaw: -5 }, { x: 11.75, yaw: 5 }],
      throne: [0, -1.2],
      snare: [-0.5, 14],
      hat: [26, 16],
      rack: { 1: [[-0.5, 29.5]], 2: [[6.5, 27], [-8.5, 27]], 3: [[11.3, 26], [-1.5, 29], [-16, 26.8]] },
      post: { 1: [{ x: -8, z: 36, t: [0] }], 2: [{ x: 13, z: 35, t: [0] }, { x: -15, z: 35.5, t: [1] }], 3: [{ x: 11, z: 35.5, t: [0, 1] }, { x: -15, z: 36, t: [2] }] },
      floor: { 1: [[-30, 8]], 2: [[-30, 8], [-36.5, -10]] },
      crash: [{ c: [21, 44, 32], f: [28, 40] }, { 1: { c: [-38, 44, 10], f: [-48, 0] }, 2: { c: [-39, 44.5, 8], f: [-48, -1] }, 3: { c: [-40, 45, 5], f: [-49, -3] } }, { c: [37, 46, 17], f: [45, 24] }],
      ride: { 1: { c: [-29, 35.5, 24], f: [-38, 32] }, 2: { c: [-30, 36, 23], f: [-40, 31] }, 3: { c: [-32, 36.5, 21], f: [-42, 30] } },
      china: { c: [-48, 49, -11], f: [-56, -13] },
      splash: { c: [-0.5, 41, 37] },
    },
  };

  function kit(g, o) {
    const f = o.finish || 'black';
    const jazz = !!(o.jazz || o.style === 'jazz');
    const SZ = SIZES[jazz ? 'jazz' : o.style === 'fusion' ? 'fusion' : 'rock'];
    // Old items only had o.toms; the kit set-up (Mike, 17 Dec) sets each thing on its own.
    const toms = o.toms ?? 2;
    const nRack = clamp(o.rack ?? (toms >= 3 ? 3 : toms), 0, 3);
    const nFloor = clamp(o.floors ?? (toms >= 3 ? 2 : toms === 0 ? 0 : 1), 0, 2);
    const nCrash = clamp(o.crashes ?? (toms >= 2 ? 2 : 1), 0, 3);
    const hasRide = o.ride !== false;
    const hasChina = o.china ?? toms >= 3;
    const hasSplash = !!o.splash;
    const nKick = o.kicks === 2 ? 2 : 1;
    const L = LAYOUT[nKick];
    const chrome = MAT.chrome();
    // every piece is its own group; `touch` lists the pieces it is allowed to meet
    const part = (name, touch = []) => {
      const p = new T.Group();
      p.name = name;
      p.userData = { part: name, touch };
      g.add(p);
      return p;
    };

    const [tx, tz] = L.throne || [0, 0];
    throne(part('throne'), tx, tz, 21);

    const [kd, kl] = SZ.kick;
    const kcy = kd / 2 + 1.2;
    // front head: the band's logo picture (made by the app), a colour, or plain black
    const front = o.logo ? std(0xffffff, 0.55, 0, { map: photoTex('skin:' + o.logo), key: 'skin' + o.logo, side: T.DoubleSide }) : kickFrontMat(o.reso || undefined);
    L.kick.forEach((k, i) => {
      const seat = (p) => {
        const h = new T.Group();
        h.position.set(k.x, 0, KICKZ);
        h.rotation.y = k.yaw * DEG;
        p.add(h);
        return h;
      };
      const kg = seat(part('kick' + i, ['pedal' + i, 'post0', 'post1']));
      const shell = drum(kd, kl, f, { woodHoops: true, batter: true, patch: 1.8, resoMat: front, port: !jazz && !o.logo, flipReso: !!o.lefty, lugs: kd >= 22 ? 10 : 8 });
      shell.rotation.x = -PI / 2; // front (reso) head towards the audience
      shell.position.set(0, kcy, kl / 2);
      kg.add(shell);
      // spurs, low on the sides, out and forward; between two kicks they point straighter ahead
      [-1, 1].forEach((sx) => {
        const inner = nKick === 2 && sx === (i === 0 ? 1 : -1);
        const a = [sx * (kd / 2 - 0.7), kcy - kd * 0.18, kl * 0.68];
        const b = [sx * (kd / 2 + (inner ? -1 : 3.2)), 0.6, kl * 0.68 + (inner ? 7 : 4.5)];
        box(kg, 1.6, 2.2, 1.8, chrome, a[0], a[1], a[2]);
        mark(rod(kg, a, b, 0.42, chrome, 10), 'arm');
        cyl(kg, 0.3, 0.62, 1.1, MAT.rubber(), b[0], 0, b[2], 10);
      });
      const pg = seat(part('pedal' + i, ['kick' + i]));
      const dbl = !!o.double && nKick === 1;
      kickPedal(pg, 0, -0.45, kcy, { beaters: dbl ? [-0.8, 1.6] : [0] });
      if (dbl) {
        // second footboard by the hi-hat, driving the shaft to the second beater
        const sx = 18;
        footboard(pg, sx, -2.15);
        boxB(pg, 4.6, 0.45, 2.4, clampMat(), sx, 0, -1.65);
        [-1.7, 1.7].forEach((dx) => rod(pg, [sx + dx, 0.3, -1.55], [sx + dx, 6.2, -1.55], 0.3, chrome, 8));
        rod(pg, [sx, 2.5, -2.45], [sx, 5.6, -2], 0.12, chrome, 6);
        rod(pg, [3.2, 5.6, -1.55], [sx - 1.7, 5.6, -1.55], 0.28, chrome, 10);
      }
    });

    snare(part('snare'), L.snare[0], L.snare[1], 26, f, { dia: SZ.snare[0], dep: SZ.snare[1] });
    hihat(part('hihat'), L.hat[0] + (o.double && nKick === 1 ? 2.5 : 0), L.hat[1], 33.5);

    // rack toms on holders on the kick, small to big from the hi-hat side across to the floor toms
    const idx = nRack === 1 ? [1] : nRack === 2 ? (jazz ? [0, 1] : [1, 2]) : nRack === 3 ? [0, 1, 2] : [];
    // high enough to clear the kick, and in any case above the snare
    const tomBottom = Math.max(kd + (nKick === 2 ? 4.5 : 4), 25.6);
    const racks = idx.map((s, i) => {
      const [dia, dep] = SZ.rack[s];
      const [x, z] = L.rack[nRack][i];
      const t = drum(dia, dep, f, { batter: true, badge: true });
      const axis = leanTo(t, 16 * DEG, x, z);
      t.position.set(x, tomBottom, z).addScaledVector(axis, dep / 2);
      part('rack' + i, ['post0', 'post1']).add(t);
      return { t, dia };
    });
    const postTops = [];
    (L.post[nRack] || []).forEach((h, n) => {
      const p = part('post' + n, ['kick0', 'kick1', 'rack0', 'rack1', 'rack2', 'splash', 'post' + (1 - n)]);
      // height of the kick shell under the holder
      const k = L.kick.reduce((best, c) => (Math.abs(h.x - c.x) < Math.abs(h.x - best.x) ? c : best));
      const dx = h.x - k.x - (h.z - KICKZ) * Math.sin(k.yaw * DEG);
      const base = kcy + Math.sqrt(Math.max(0, (kd / 2) ** 2 - dx * dx));
      // a bracket on each tom shell, on the side facing the holder
      const joints = h.t.map((i) => {
        const { t, dia } = racks[i];
        const dir = V(h.x - t.position.x, 0, h.z - t.position.z).applyQuaternion(t.quaternion.clone().invert()).setY(0).normalize();
        const br = new T.Group();
        br.position.copy(dir).multiplyScalar(dia / 2 + 0.55).applyQuaternion(t.quaternion).add(t.position);
        br.quaternion.copy(t.quaternion).multiply(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), dir));
        box(br, 1.9, 2.6, 0.9, clampMat(), 0, 0, 0);
        p.add(br);
        return br.position;
      });
      const top = Math.max(...joints.map((j) => j.y)) + 0.4;
      postTops.push(V(h.x, top, h.z));
      boxB(p, 3, 0.6, 3, clampMat(), h.x, base - 0.45, h.z);
      rod(p, [h.x, base, h.z], [h.x, top, h.z], 0.48, chrome, 12);
      cyl(p, 0.75, 0.75, 1.1, clampMat(), h.x, base + 0.8, h.z, 12);
      joints.forEach((j) => {
        mark(rod(p, [h.x, j.y, h.z], j.toArray(), 0.34, chrome, 10), 'arm');
        sphere(p, 0.66, clampMat(), h.x, j.y, h.z, 12);
      });
    });

    // floor toms on legs round to the drummer's right, getting bigger
    (L.floor[nFloor] || []).forEach(([x, z], i) => {
      floorTom(part('floor' + i), x, z, SZ.floor[i][0], SZ.floor[i][1], jazz || o.style === 'fusion' ? 24.5 : 25, f, i === 0 ? PI / 3 : 0);
    });

    L.crash.slice(0, nCrash).forEach((spot, i) => {
      const c = spot.c ? spot : spot[Math.max(1, nRack)];
      cymbalStand(part('crash' + i), c.f[0], c.f[1], c.c[0], c.c[1], c.c[2], SZ.crash[i]);
    });
    if (hasRide) {
      const r = L.ride[Math.max(1, nRack)];
      cymbalStand(part('ride'), r.f[0], r.f[1], r.c[0], r.c[1], r.c[2], SZ.ride, { ride: true });
    }
    if (hasChina) {
      const c = L.china;
      cymbalStand(part('china'), c.f[0], c.f[1], c.c[0], c.c[1], c.c[2], SZ.china, { china: true });
    }
    if (hasSplash) {
      const c = L.splash.c;
      const p = part('splash', ['post0', 'post1']);
      if (postTops.length) {
        // short arm up from the tom holder
        const end = mountCymbal(p, c[0], c[1], c[2], SZ.splash, 12 * DEG, {});
        const from = postTops[0];
        const elbow = V(from.x, end.y - 4, from.z);
        mark(rod(p, from.toArray(), elbow.toArray(), 0.3, chrome, 10), 'arm');
        mark(rod(p, elbow.toArray(), end.toArray(), 0.24, chrome, 10), 'arm');
        sphere(p, 0.6, clampMat(), elbow.x, elbow.y, elbow.z, 12);
      } else cymbalStand(p, c[0] + 3, c[2] + 9, c[0], c[1], c[2], SZ.splash, { spread: 8 });
    }
  }

  // Bounding box of a finished kit, with a little air round it.
  function span(group) {
    group.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(group, true);
    return { w: b.max.x - b.min.x + 2, d: b.max.z - b.min.z + 2, h: b.max.y, cx: (b.max.x + b.min.x) / 2, cz: (b.max.z + b.min.z) / 2 };
  }
  // Centre a kit on its footprint. Set-up kits are real size; other items shrink to fit.
  function fit(g, inner, o, w, d) {
    const k = span(inner);
    const s = o.fixed ? 1 : Math.min(1, w / k.w, d / k.d);
    const mx = o.lefty ? -1 : 1;
    inner.scale.set(mx * s, s, s);
    inner.position.set(-k.cx * mx * s, 0, -k.cz * s);
    g.add(inner);
    g.userData.throne = { x: inner.position.x, z: inner.position.z, s };
  }
  // Size of a kit as set up (for a fixed, real-size footprint): x/z span and centre.
  S.kitSize = (o) => {
    const g = new T.Group();
    kit(g, o);
    return span(g);
  };

  S.define('drumkit', {
    build(g, o, w, h, d) {
      const inner = new T.Group();
      kit(inner, o);
      fit(g, inner, o, w, d);
    },
  });

  /* -------------------------------------------------- electronic kit */

  function ekit(g) {
    const tube = std(0x1b1b1e, 0.34, 0.65, { key: 'ekTube' });
    const plastic = std(0x141415, 0.5, 0.15, { key: 'ekPlastic' });
    const rubber = MAT.rubber();
    const chrome = MAT.chrome();
    const mesh = M('ekMesh', () => {
      const t = canvasTex('ekMesh', 256, 256, (c, w, h) => {
        c.fillStyle = '#c9c8c4';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(70,70,72,0.45)';
        c.lineWidth = 1;
        for (let i = 0; i <= w; i += 4) {
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i, h);
          c.moveTo(0, i);
          c.lineTo(w, i);
          c.stroke();
        }
      });
      return new T.MeshStandardMaterial({ map: t, roughness: 0.82 });
    });
    const ring = std(0x2f3034, 0.55, 0.1, { key: 'ekRing' });
    const part = (name, touch = []) => {
      const p = new T.Group();
      p.name = name;
      p.userData = { part: name, touch };
      g.add(p);
      return p;
    };
    const clampAt = (p, v) => box(p, 2.2, 2.2, 2.2, plastic, v[0], v[1], v[2]);

    throne(part('throne'), 0, 0, 21);

    // the rack: two uprights on feet, a curved front bar and a lower brace
    const rack = part('rack', ['module', 'snare', 'tom0', 'tom1', 'tom2', 'crash0', 'crash1', 'ride', 'kickPad', 'hihat']);
    const X = 23, Z = 23;
    [-1, 1].forEach((sx) => {
      mark(rod(rack, [sx * X, 1.1, Z - 10], [sx * X, 1.1, Z + 8], 0.85, tube, 16), 'tube');
      [Z - 10, Z + 8].forEach((z) => mark(cyl(rack, 1.05, 1.15, 2.1, rubber, sx * X, 0, z, 14), 'foot'));
      mark(rod(rack, [sx * X, 1.1, Z], [sx * X, 37, Z], 0.78, tube, 16), 'tube');
      cyl(rack, 0.95, 0.95, 0.7, plastic, sx * X, 37, Z, 14);
    });
    const bar = [[-23, 30, Z], [-13, 30, Z + 3.6], [0, 30, Z + 4.6], [13, 30, Z + 3.6], [23, 30, Z]];
    bar.forEach((p, i) => i && mark(rod(rack, bar[i - 1], p, 0.78, tube, 16), 'tube'));
    bar.forEach((p) => clampAt(rack, p));
    mark(rod(rack, [-23, 12, Z], [23, 12, Z], 0.7, tube, 16), 'tube');

    // a round mesh pad facing up and toward the drummer, on an arm from `from`
    const pad = (p, x, y, z, R, tilt, from) => {
      const h = new T.Group();
      h.position.set(x, y, z);
      const axis = leanTo(h, tilt, x, z);
      cyl(h, R, R * 0.9, 2.6, plastic, 0, -2.6, 0, 48);
      const head = add(h, new T.CircleGeometry(R - 0.45, 48), mesh, 0, 0.14, 0);
      head.rotation.x = -PI / 2;
      torus(h, R - 0.22, 0.34, rubber, 0, 0.14, 0);
      torus(h, R + 0.02, 0.14, chrome, 0, -0.5, 0);
      p.add(mark(h, 'drum', { r: R, y0: -2.6, y1: 0 }));
      if (from) {
        const under = V(x, y, z).addScaledVector(axis, -2.8);
        mark(rod(p, from, under.toArray(), 0.48, tube, 12), 'arm');
        sphere(p, 0.8, plastic, under.x, under.y, under.z, 12);
        clampAt(p, from);
      }
    };
    // a rubber cymbal pad, on a boom from `from`
    const cym = (p, x, y, z, R, tilt, from) => {
      const h = new T.Group();
      h.position.set(x, y, z);
      const axis = leanTo(h, tilt, x, z);
      lathe(h, [[0.2, 0.8], [R * 0.16, 0.74], [R * 0.24, 0.42], [R * 0.98, 0.05], [R, -0.14], [R * 0.92, -0.3], [R * 0.24, -0.1], [0.2, -0.1]], std(0x29292e, 0.55, 0.15, { key: 'ekCym', side: T.DoubleSide }), 0, 0, 0, 56);
      torus(h, R * 0.66, 0.09, ring, 0, 0.2, 0);
      torus(h, R * 0.82, 0.09, ring, 0, 0.14, 0);
      cyl(h, 0.6, 0.6, 0.7, plastic, 0, 0.7, 0, 16);
      p.add(mark(h, 'cym', { r: R, bell: R * 0.24 }));
      if (from) {
        const under = V(x, y, z).addScaledVector(axis, -1);
        const elbow = V(from[0], under.y - 4, from[2]);
        mark(rod(p, from, elbow.toArray(), 0.45, tube, 12), 'tube');
        mark(rod(p, elbow.toArray(), under.toArray(), 0.36, chrome, 12), 'arm');
        sphere(p, 0.75, plastic, elbow.x, elbow.y, elbow.z, 12);
        clampAt(p, from);
      }
    };

    // snare on its own stand
    const sn = part('snare', ['rack']);
    tripod(sn, 4, 13.5, 18, 7.5, tube, true, PI);
    pad(sn, 4, 24, 13.5, 6, 0.1, [4, 17.5, 13.5]);
    pad(part('tom0', ['rack']), 5.5, 31.5, 22.5, 5, 0.34, [8, 30, Z + 4.2]);
    pad(part('tom1', ['rack']), -6.5, 31.5, 22.5, 5, 0.34, [-9, 30, Z + 4]);
    pad(part('tom2', ['rack']), -17, 26, 12, 5.5, 0.18, [-23, 24, Z]);
    cym(part('crash0', ['rack']), 12, 43.5, 27.5, 6.5, 0.3, [13, 30, Z + 3.6]);
    cym(part('crash1', ['rack']), -13, 43.5, 28, 6.5, 0.3, [-13, 30, Z + 3.6]);
    cym(part('ride', ['rack']), -24, 36, 13, 7.5, 0.22, [-23, 33, Z]);

    // hi-hat pads on a stand with a pedal
    const hat = part('hihat', ['rack']);
    tripod(hat, 17.5, 14, 28, 8, tube, true, PI / 12);
    rod(hat, [17.5, 27, 14], [17.5, 36.5, 14], 0.2, chrome, 8);
    cym(hat, 17.5, 32.4, 14, 5.8, 0);
    cym(hat, 17.5, 34, 14, 5.8, 0);
    const hp = new T.Group();
    hp.position.set(17.5, 0, 14);
    hp.rotation.y = Math.atan2(0.5, 0.87);
    footboard(hp, 0, -2.4);
    mark(rod(hp, [0, 2.5, -2.6], [0, 5.5, -0.4], 0.16, chrome, 8), 'arm');
    hat.add(hp);

    // kick pad on a tower with spurs, and its pedal
    const kick = part('kickPad', ['rack']);
    const face = new T.Group();
    face.position.set(-6, 11, 20);
    face.rotation.x = -PI / 2;
    cyl(face, 5.8, 5.2, 3.6, plastic, 0, -3.6, 0, 48);
    const kh = add(face, new T.CircleGeometry(5.3, 48), mesh, 0, 0.14, 0);
    kh.rotation.x = -PI / 2;
    torus(face, 5.55, 0.34, rubber, 0, 0.14, 0);
    kick.add(mark(face, 'drum', { r: 5.8, y0: -3.6, y1: 0 }));
    mark(boxB(kick, 4.5, 8, 2.6, plastic, -6, 0.6, 24.6), 'box');
    mark(boxB(kick, 13, 0.9, 3.2, tube, -6, 0, 24.8), 'box');
    [-1, 1].forEach((sx) => mark(rod(kick, [-6 + sx * 3, 5, 25], [-6 + sx * 9, 0.6, 29], 0.45, chrome, 10), 'arm'));
    kickPedal(kick, -6, 19.8, 11);

    // sound module on the drummer's left upright, its screen tipped up toward them
    const mod = part('module', ['rack']);
    const mg = new T.Group();
    mg.position.set(23, 39, 20.5);
    mg.rotation.set(-0.75, 0.35, 0, 'YXZ');
    mark(box(mg, 9.5, 2.2, 6.6, plastic, 0, 0, 0), 'box');
    const lcd = M('ekScreen', () => {
      const t = canvasTex('ekScreen', 256, 128, (c, w, h) => {
        c.fillStyle = '#0b2a38';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#7fe3ff';
        c.fillRect(14, 16, 130, 16);
        for (let i = 0; i < 9; i++) c.fillRect(14 + i * 26, 110 - ((i * 37) % 60), 18, (i * 37) % 60);
      });
      return new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.8, roughness: 0.3 });
    });
    const scr = add(mg, new T.PlaneGeometry(4.6, 2.6), lcd, -1.4, 1.12, -0.6);
    scr.rotation.x = -PI / 2;
    scr.rotation.z = PI;
    for (let i = 0; i < 4; i++) cyl(mg, 0.45, 0.45, 0.5, std(0x8a8d92, 0.35, 0.8, { key: 'ekKnob' }), 2.4 + (i % 2) * 1.5, 1.1, -1.6 + Math.floor(i / 2) * 1.8, 16);
    for (let i = 0; i < 5; i++) box(mg, 1, 0.25, 0.7, ring, -3.4 + i * 1.3, 1.15, 2.2);
    mod.add(mg);
    mark(rod(mod, [23, 36.5, Z], [23, 38, 20.8], 0.5, tube, 10), 'arm');
  }
  S.define('ekit', {
    build(g, o, w, h, d) {
      const inner = new T.Group();
      ekit(inner);
      fit(g, inner, {}, w, d);
    },
  });

  /* --------------------------------------------------- single pieces */

  // centre a single drum or cymbal on its footprint, so the plan picture doesn't cut its stand off
  function centred(g, make) {
    const p = new T.Group();
    make(p);
    p.updateMatrixWorld(true);
    const c = new T.Box3().setFromObject(p).getCenter(new T.Vector3());
    p.position.set(-c.x, 0, -c.z);
    g.add(p);
  }
  function singleDrum(g, o, w, h, d) {
    const dia = o.dia || Math.min(w, d) - 1;
    const dep = o.depth || Math.min(dia, 14);
    if (o.kind === 'snare') return snare(g, 0, 0, h, o.finish || 'black', { a0: PI / 2 });
    if (o.kind === 'floor') return floorTom(g, 0, 0, dia, Math.min(dia, h - 6), h, o.finish || 'black', PI / 2);
    const t = drum(dia, dep, o.finish || 'black', { batter: true, badge: true });
    if (o.rack) {
      // rack tom on a single tom stand: tripod, post, L-arm and mount, tilted toward the drummer (-z)
      const top = h - dep / 2 - dia * 0.2;
      tripod(g, 0, dia * 0.15, top - 2.5, clamp(dia * 0.6, 6.5, 8.5));
      const arm = [0, top - 1.5, dia * 0.15];
      mark(rod(g, arm, [0, top, 0], 0.32, MAT.chrome(), 10), 'arm');
      cyl(g, 0.8, 0.8, 1.2, MAT.black(), 0, top - 2.2, dia * 0.15, 12);
      t.rotation.x = -0.35;
      t.position.set(0, top + dep * 0.2 + 1, 0);
      boxB(t, 1.2, 1.8, 1.4, MAT.chrome(), 0, -dep / 2 + 1, dia / 2 + 0.3);
      g.add(t);
      return;
    }
    t.position.y = h - dep / 2;
    g.add(t);
    if (h - dep > 2) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + 0.6;
        mark(rod(g, [Math.cos(a) * (dia / 2 + 0.9), h - 3, Math.sin(a) * (dia / 2 + 0.9)], [Math.cos(a) * (dia / 2 + 2.5), 0.3, Math.sin(a) * (dia / 2 + 2.5)], 0.3, MAT.chrome(), 8), 'leg');
      }
    }
  }
  S.define('drum', { build: (g, o, w, h, d) => centred(g, (p) => singleDrum(p, o, w, h, d)) });
  S.define('kick', {
    build(g, o, w, h, d) {
      const dia = h - 1;
      const pedal = o.pedal !== false;
      // kick and pedal together take about 32"; a shorter footprint keeps the drum inside it
      const room = pedal && d >= 30;
      const len = !pedal ? d - 4 : room ? Math.min(18, d - 14) : Math.max(12, d - 6);
      const batter = !pedal ? -len / 2 : room ? (13.7 - len) / 2 : 3 - len / 2;
      const k = drum(dia, len, o.finish || 'black', { woodHoops: true, batter: true, patch: 1.8, resoMat: kickFrontMat(), port: true });
      k.rotation.x = -PI / 2; // front (reso) head towards the audience
      k.position.set(0, dia / 2 + 1, batter + len / 2);
      g.add(k);
      if (pedal) kickPedal(g, 0, batter - 0.45, dia / 2 + 1);
    },
  });
  S.define('cymbal', {
    build(g, o, w, h, d) {
      // the cymbal stays its own size however much room the stand's legs take
      const R = o.r || Math.min(w, d) / 2;
      centred(g, (p) => {
        if (o.hihat) return hihat(p, 0, 2, h - 2, { dir: [0, -1] });
        cymbalStand(p, 0, 0, 0, h - 2, 0, R, { tilt: 0.15, china: o.china, face: [0, -30], spread: clamp(R + 1, 7, 10) });
      });
    },
  });
  S.define('throne', { build: (g, o, w, h) => centred(g, (p) => throne(p, 0, 0, h)) });

  S.drumParts = { drum, tripod, cymbal, cymbalStand, finishMat, throne };
})();
