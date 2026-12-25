/*
 * Seating and stands: orchestra chair, stools, piano bench, music stand (with
 * an LED stand light), big band front stand and conductor's podium.
 * Sizes from common stage furniture: chair seat about 18" high, stand desk
 * about 20" x 13", podium about 30" square. Original geometry only.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, boxB, cyl, rod, sphere, rbox, plane, torus, profileX, rrectShape, canvasTex, rng, M, lathe } = S.util;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  const steel = () => std(0x222327, 0.36, 0.6, { key: 'seatSteel' });
  const chrome = () => std(0xe4e7ea, 0.16, 0.95, { key: 'seatChrome' });
  const vinyl = () => std(0x141416, 0.42, 0.05, { key: 'seatVinyl' });
  const ply = () => std(0x17171a, 0.7, 0, { key: 'seatPly' });

  // woven upholstery, near white so that it takes the material colour
  const weave = () =>
    canvasTex('seatWeave', 128, 128, (c, w, h) => {
      const r = rng(11);
      c.fillStyle = '#e9e9e9';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        for (let x = (y / 2) % 2 ? 0 : 2; x < w; x += 4) {
          const v = 190 + Math.round(r() * 65);
          c.fillStyle = `rgb(${v},${v},${v})`;
          c.fillRect(x, y, 2, 2);
        }
      }
    });
  const fabric = (color) => {
    const hex = color || 0x222226;
    return M('seatFabric|' + hex, () => {
      const map = weave().clone();
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.repeat.set(0.35, 0.35);
      map.needsUpdate = true;
      return new T.MeshStandardMaterial({ color: hex, map, bumpMap: map, bumpScale: 0.35, roughness: 0.92, metalness: 0 });
    });
  };

  // A soft cushion: w across, h up, t through, centred, facing +z. R rounds the
  // outline, e rounds the edges, bend curves the sides towards +z.
  function cushion(g, w, h, t, R, e, mat, x, y, z, bend = 0) {
    const hw = w / 2, hh = h / 2, ht = t / 2;
    e = Math.min(e, ht * 0.98, hw * 0.45, hh * 0.45);
    R = Math.max(e + 0.01, Math.min(R, hw, hh));
    const geo = new T.BoxGeometry(2, 2, 2, 28, 22, 6);
    const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    // pack the grid towards the edges, where the curves are
    const pack = (u) => Math.sign(u) * (1 - Math.pow(1 - Math.abs(u), 1.7));
    const cx = hw - R, cy = hh - R, core = R - e;
    for (let i = 0; i < pos.count; i++) {
      let px = pack(pos.getX(i)) * hw, py = pack(pos.getY(i)) * hh;
      const pz = pos.getZ(i) * ht;
      let dx = Math.abs(px) - cx, dy = Math.abs(py) - cy;
      // square corner to quarter circle
      if (dx > 0 && dy > 0) {
        const k = Math.max(dx, dy) / Math.hypot(dx, dy);
        dx *= k;
        dy *= k;
        px = Math.sign(px) * (cx + dx);
        py = Math.sign(py) * (cy + dy);
      }
      // nearest point of the inner core, then out by the edge radius
      let qx = px, qy = py;
      const ox = Math.abs(px) - cx, oy = Math.abs(py) - cy;
      if (ox > 0 && oy > 0) {
        const d = Math.hypot(ox, oy);
        if (d > core) {
          qx = Math.sign(px) * (cx + (ox / d) * core);
          qy = Math.sign(py) * (cy + (oy / d) * core);
        }
      } else if (ox > core) qx = Math.sign(px) * (cx + core);
      else if (oy > core) qy = Math.sign(py) * (cy + core);
      const qz = Math.max(-(ht - e), Math.min(ht - e, pz));
      let nx = px - qx, ny = py - qy, nz = pz - qz;
      let len = Math.hypot(nx, ny, nz);
      if (len < 1e-6) {
        nx = 0;
        ny = 0;
        nz = Math.sign(pz) || 1;
        len = 1;
      }
      nx /= len;
      ny /= len;
      nz /= len;
      const vx = qx + nx * e, vy = qy + ny * e;
      let vz = qz + nz * e;
      if (bend) {
        vz += bend * (vx / hw) ** 2;
        const slope = (2 * bend * vx) / (hw * hw);
        const ax = nx - slope * nz, l = Math.hypot(ax, ny, nz);
        nx = ax / l;
        ny /= l;
        nz /= l;
      }
      pos.setXYZ(i, vx, vy, vz);
      nor.setXYZ(i, nx, ny, nz);
      uv.setXY(i, vx / 4, vy / 4);
    }
    return add(g, geo, mat, x, y, z);
  }
  // The same cushion lying flat: w across, d front to back, t thick, top at y.
  function seatPad(g, w, d, t, R, e, mat, x, y, z) {
    const m = cushion(g, w, d, t, R, e, mat, x, y - t / 2, z);
    m.rotation.x = -PI / 2;
    return m;
  }
  // A bent tube through points, with rounded bends of radius br.
  function bentTube(g, pts, r, br, mat) {
    const path = new T.CurvePath();
    const v = pts.map((p) => V(...p));
    let from = v[0];
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(Math.min(br, v[i - 1].distanceTo(v[i]) / 2)));
      const b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(Math.min(br, v[i + 1].distanceTo(v[i]) / 2)));
      if (from.distanceTo(a) > 0.01) path.add(new T.LineCurve3(from, a));
      path.add(new T.QuadraticBezierCurve3(a, v[i], b));
      from = b;
    }
    path.add(new T.LineCurve3(from, v[v.length - 1]));
    return add(g, new T.TubeGeometry(path, 24 * (v.length - 1), r, 12, false), mat);
  }
  const foot = (g, x, z, r = 0.55) => cyl(g, r, r * 1.1, 0.8, MAT.rubber(), x, 0, z, 16);

  /* ------------------------------------------------------ orchestra chair */

  S.define('chair', {
    build(g, o, w, h, d) {
      const m = steel(), seat = fabric(o.color);
      const top = Math.min(18.6, h * 0.58);
      const sw = w * 0.9, sd = d * 0.82, z0 = d * 0.05;
      const zf = z0 + sd / 2 - 1.3, zr = z0 - sd / 2 + 1.3;
      const x = sw / 2 - 1.1, under = top - 2.9;
      seatPad(g, sw, sd, 2.3, 2.8, 1, seat, 0, top, z0);
      seatPad(g, sw - 0.9, sd - 0.9, 0.5, 2.4, 0.2, ply(), 0, top - 2.1, z0);
      [-1, 1].forEach((sx) => {
        // side frame: rail under the seat, two splayed legs and a stretcher
        rod(g, [sx * x, under, zf + 0.4], [sx * x, under, zr - 0.4], 0.42, m);
        const fr = [sx * (x + 0.7), 0.5, zf + 0.7], re = [sx * (x + 0.6), 0.5, zr - 1.9];
        rod(g, [sx * x, under, zf], fr, 0.44, m);
        rod(g, [sx * x, under, zr], re, 0.44, m);
        const k = 0.52;
        const at = (a, b) => a.map((v, i) => b[i] + (v - b[i]) * k);
        rod(g, at([sx * x, under, zf], fr), at([sx * x, under, zr], re), 0.3, m);
        foot(g, fr[0], fr[2]);
        foot(g, re[0], re[2]);
      });
      rod(g, [-x, under, zf], [x, under, zf], 0.38, m);
      rod(g, [-x, under, zr], [x, under, zr], 0.38, m);
      // flat back stem and the padded, slightly curved back rest
      const stem = bentTube(g, [[0, under, zr + 1.6], [0, under, zr - 0.6], [0, top + 1, zr - 1.5], [0, h - 5.5, zr - 2.1]], 0.42, 1.2, m);
      stem.scale.x = 2.2;
      const bh = Math.min(8.4, h - top - 4);
      const back = cushion(g, sw * 0.92, bh, 1.7, 2.6, 0.75, seat, 0, h - bh / 2 - 0.2, zr - 1.55, 0.8);
      back.rotation.x = -0.07;
    },
  });

  /* --------------------------------------------------------------- stools */

  S.define('stool', {
    build(g, o, w, h, d) {
      const r = Math.min(w, d) / 2;
      const bar = !!o.back;
      const m = bar ? chrome() : o.wood ? (S.pianoParts ? S.pianoParts.woodTex(0x6b4426, 'oak') : std(0x6b4426, 0.5)) : steel();
      const th = bar ? 3.4 : 2.8, R = r * (bar ? 0.9 : 0.94);
      // thick round cushion with a soft top edge
      lathe(g, [[0, h - th], [R * 0.94, h - th], [R, h - th + 0.4], [R, h - 0.9]], bar ? std(0xa9adb3, 0.34, 0.35, { key: 'stoolSide' }) : vinyl(), 0, 0, 0, 48);
      lathe(g, [[R, h - 0.9], [R * 0.97, h - 0.35], [R * 0.88, h - 0.08], [0, h]], vinyl(), 0, 0, 0, 48);
      cyl(g, R * 0.72, R * 0.72, 0.6, ply(), 0, h - th - 0.6, 0, 32);
      const yTop = h - th - 0.6;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + PI / 4, c = Math.cos(a), s = Math.sin(a);
        const top = [c * r * 0.5, yTop, s * r * 0.5];
        const knee = [c * r * (bar ? 0.66 : 0.8), bar ? h * 0.22 : h * 0.3, s * r * (bar ? 0.66 : 0.8)];
        const end = [c * r * 0.98, 0.45, s * r * 0.98];
        bentTube(g, [top, knee, end], bar ? 0.52 : 0.46, 2, m);
        foot(g, end[0], end[2]);
      }
      // foot rings
      const ringAt = (y) => {
        const top = r * 0.5, kneeY = bar ? h * 0.22 : h * 0.3, kneeR = r * (bar ? 0.66 : 0.8);
        return y >= kneeY ? top + ((yTop - y) / (yTop - kneeY)) * (kneeR - top) : kneeR + ((kneeY - y) / kneeY) * (r * 0.98 - kneeR);
      };
      if (bar) [h * 0.56, h * 0.27].forEach((y) => torus(g, ringAt(y) + 0.25, 0.42, m, 0, y, 0));
      else if (h > 16) torus(g, ringAt(h * 0.34), 0.3, m, 0, h * 0.34, 0);
      if (bar) {
        // two chrome uprights and a padded back rest
        [-1, 1].forEach((sx) => bentTube(g, [[sx * R * 0.6, h - th - 0.3, -R * 0.45], [sx * R * 0.6, h - th - 0.3, -R - 0.7], [sx * R * 0.6, h + 8, -R - 1.4]], 0.45, 2.2, m));
        const back = cushion(g, R * 1.65, 7.6, 1.8, 2.4, 0.8, vinyl(), 0, h + 9, -R - 1.3, 0.7);
        back.rotation.x = -0.05;
      }
    },
  });

  /* ---------------------------------------------------------- piano bench */

  S.define('bench', {
    build(g, o, w, h, d) {
      const body = S.pianoParts ? S.pianoParts.polish() : std(0x111113, 0.2, 0.3);
      const velvet = fabric(0x161618);
      seatPad(g, w - 0.4, d - 0.4, 2, 1.3, 0.85, velvet, 0, h, 0);
      boxB(g, w, 1.5, d, body, 0, h - 3.1, 0); // the seat's frame
      // the lifting gap with its crossed links, then the apron and tapered legs
      const lg = w / 2 - 1.6, zz = d / 2 - 1.4;
      [-1, 1].forEach((sz) => {
        rod(g, [-lg, h - 4.7, sz * zz], [-lg * 0.25, h - 3.1, sz * zz], 0.25, steel(), 8);
        rod(g, [lg, h - 4.7, sz * zz], [lg * 0.25, h - 3.1, sz * zz], 0.25, steel(), 8);
      });
      boxB(g, w - 1, 2, d - 1, body, 0, h - 6.7, 0);
      [-1, 1].forEach((sx) =>
        [-1, 1].forEach((sz) => {
          const leg = cyl(g, 1.2, 0.8, h - 6.6, body, sx * (w / 2 - 1.4), 0, sz * (d / 2 - 1.4), 4);
          leg.rotation.y = PI / 4;
        }),
      );
      [-1, 1].forEach((sx) => {
        const k = cyl(g, 1.15, 1.15, 0.9, std(0x0d0d0f, 0.45, 0.2, { key: 'benchKnob' }), sx * (w / 2 + 0.55), h - 2.8, 0, 32);
        k.rotation.z = PI / 2;
        const boss = cyl(g, 0.45, 0.45, 0.5, chrome(), sx * (w / 2 + 1.15), h - 2.6, 0, 16);
        boss.rotation.z = PI / 2;
      });
    },
  });

  /* ---------------------------------------------------------- music stand */

  // two pages of music, drawn once
  const page = (key, seed) =>
    canvasTex(key, 300, 400, (c, w, h) => {
      const r = rng(seed);
      c.fillStyle = '#f4efe2';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#3a352c';
      c.fillRect(w * 0.3, 16, w * 0.4, 9);
      c.fillRect(w * 0.66, 34, w * 0.2, 5);
      for (let s = 0; s < 9; s++) {
        const y = 56 + s * 37;
        for (let l = 0; l < 5; l++) c.fillRect(18, y + l * 4.5, w - 36, 1.2);
        for (let bar = 0; bar <= 4; bar++) c.fillRect(18 + (bar * (w - 37)) / 4, y, 1.4, 19);
        for (let x = 34; x < w - 30; x += 11 + r() * 9) {
          const ny = y + Math.round(r() * 8) * 2.25 + 1;
          c.beginPath();
          c.ellipse(x, ny, 3.6, 2.7, -0.4, 0, 7);
          c.fill();
          c.fillRect(x + 2.4, ny - 14, 1.4, 14);
          if (r() < 0.3) c.fillRect(x + 2.4, ny - 14, 11, 2.6);
        }
      }
    });

  let glowTex = null;
  function lampGlowTexture() {
    if (glowTex) return glowTex;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    glowTex = new T.CanvasTexture(c);
    return glowTex;
  }
  const glow = (g, w, h, opacity, x, y, z) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: lampGlowTexture(), color: 0xffb070, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false }));
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };

  const deskMat = () => std(0x1c1d20, 0.42, 0.45, { key: 'msDesk' });

  // the solid desk, tilted away from the reader (who sits at -z), with its tray
  function desk(g, w, hd, o) {
    const m = deskMat();
    const geo = new T.ExtrudeGeometry(rrectShape(w, hd, 1.2), { depth: 0.2, bevelEnabled: false, curveSegments: 10 });
    add(g, geo, m, 0, hd / 2, -0.1);
    boxB(g, w, 0.2, 2.3, m, 0, 0, -1.2); // tray
    boxB(g, w, 0.7, 0.18, m, 0, 0, -2.35); // its raised edge
    [-1, 1].forEach((sx) => {
      const p = plane(g, Math.min(8.6, w / 2 - 0.7), hd - 2.4, M('msPage' + sx, () => new T.MeshStandardMaterial({ map: page('msPage' + sx, sx < 0 ? 5 : 9), roughness: 0.9 })), sx * Math.min(4.35, w / 4 - 0.15), (hd - 2.4) / 2 + 0.3, -0.17);
      p.rotation.y = PI - sx * 0.015;
    });
    if (o.lamp) {
      // LED stand light: a clamp over the top edge, two goosenecks and a slim bar
      const black = std(0x141416, 0.4, 0.4, { key: 'msLamp' });
      rbox(g, w * 0.42, 1.3, 1.3, 0.3, black, 0, hd + 0.2, 0);
      [-1, 1].forEach((sx) => {
        const x = sx * w * 0.14;
        const neck = new T.CatmullRomCurve3([V(x, hd + 0.8, 0), V(x, hd + 2.9, -0.2), V(x, hd + 3.6, -1.8), V(x, hd + 3.3, -3.1)]);
        add(g, new T.TubeGeometry(neck, 24, 0.17, 8, false), black);
      });
      rbox(g, w * 0.9, 0.55, 1.1, 0.25, black, 0, hd + 3.2, -3.4);
      box(g, w * 0.84, 0.08, 0.6, M('msLed', () => new T.MeshStandardMaterial({ color: 0x3a2410, emissive: 0xffc58a, emissiveIntensity: 1.4, roughness: 0.4 })), 0, hd + 2.9, -3.35);
      const wash = glow(g, w * 0.95, hd * 1.15, 0.2, 0, hd * 0.6, -0.25);
      wash.rotation.y = PI;
    }
  }

  S.define('musicstand', {
    build(g, o, w, h, d) {
      const m = steel(), black = std(0x0f0f11, 0.5, 0.2, { key: 'msKnob' });
      const tilt = 0.38, lipY = Math.max(18, h - 11), hd = 13.2;
      const dw = Math.min(20, Math.max(12, w - 0.4));
      // tripod: legs from a collar on the column, braced from its lower end
      const R = Math.min(10.5, Math.max(7, Math.min(w, d) / 2 + 0.3));
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + PI / 2, c = Math.cos(a), s = Math.sin(a);
        const end = [c * R, 0.6, s * R], hub = [c * 0.8, 10, s * 0.8];
        rod(g, hub, end, 0.36, m, 10);
        const mid = hub.map((v, k) => v + (end[k] - v) * 0.55);
        rod(g, [c * 0.7, 3.4, s * 0.7], mid, 0.2, m, 8);
        foot(g, end[0], end[2], 0.5);
      }
      cyl(g, 0.95, 0.95, 1.4, black, 0, 9.4, 0, 16);
      cyl(g, 0.85, 0.85, 1, black, 0, 2.9, 0, 16);
      // two-part column with its clamp
      const jy = Math.min(lipY - 6, 24);
      cyl(g, 0.55, 0.55, jy - 2.9, m, 0, 2.9, 0, 16);
      cyl(g, 0.8, 0.8, 1.6, black, 0, jy, 0, 16);
      rod(g, [0, jy + 0.8, 0], [1.9, jy + 0.8, 0], 0.22, black, 8);
      cyl(g, 0.5, 0.5, 0.5, black, 2.1, jy + 0.55, 0, 16);
      const deskG = new T.Group();
      deskG.position.set(0, lipY, -2.6);
      deskG.rotation.x = tilt;
      g.add(deskG);
      desk(deskG, dw, hd, o);
      // column top up to the tilt joint behind the desk
      const jh = 6.2;
      const joint = [0, lipY + jh * Math.cos(tilt) - 0.9 * Math.sin(tilt), -2.6 + jh * Math.sin(tilt) + 0.9 * Math.cos(tilt)];
      rod(g, [0, jy + 1.4, 0], [0, joint[1] - 1.6, 0], 0.38, chrome(), 12);
      rod(g, [0, joint[1] - 1.6, 0], joint, 0.38, m, 12);
      const knuckle = cyl(g, 0.6, 0.6, 2, black, joint[0], joint[1] - 1, joint[2], 16);
      knuckle.rotation.z = PI / 2;
      if (o.lamp) {
        const pool = glow(g, w * 2.2, 30, 0.1, 0, 0.3, -8);
        pool.rotation.x = -PI / 2;
      }
    },
  });

  /* ------------------------------------------------- big band front stand */

  // A U-shaped front with a sloping top, as used by big bands.
  S.define('bigband', {
    build(g, o, w, h, d) {
      const abs = std(0x1a1a1c, 0.68, 0.12, { key: 'bbAbs' });
      const rivet = std(0x8b9096, 0.35, 0.85, { key: 'bbRivet' });
      const front = d / 2, rise = 4.6, topD = d - 0.6;
      const sideD = d * 0.6, fh = h - 1.2;
      boxB(g, w - 1, fh, 0.45, abs, 0, 0, front - 0.25);
      boxB(g, w - 1, 1.6, 0.5, abs, 0, fh, front - 0.3); // raised back edge
      [-1, 1].forEach((sx) => {
        const side = new T.Group();
        side.position.x = sx * (w / 2 - 0.75);
        g.add(side);
        const back = front - sideD;
        profileX(side, [[front - 0.1, 0], [front - 0.1, fh], [back, fh - rise * (sideD / topD)], [back, 0]], 0.45, abs);
        [0.12, 0.42, 0.72].forEach((f) => sphere(side, 0.2, rivet, sx * 0.25, fh * f + 3, front - 0.9, 8));
      });
      // the sloping top, falling towards the player, with a lip to hold the music
      const top = new T.Group();
      top.position.set(0, fh, front - 0.5);
      top.rotation.x = -Math.asin(rise / topD);
      g.add(top);
      const len = Math.hypot(topD, rise);
      boxB(top, w, 0.45, len, abs, 0, -0.45, -len / 2);
      boxB(top, w, 0.9, 0.35, abs, 0, 0, -len + 0.2);
      [-1, 1].forEach((sx) => {
        const p = plane(top, Math.min(8.3, w / 2 - 1), Math.min(10.6, len - 2), M('msPage' + sx, () => new T.MeshStandardMaterial({ map: page('msPage' + sx, sx < 0 ? 5 : 9), roughness: 0.9 })), sx * Math.min(4.25, w / 4 - 0.3), 0.03, -len / 2 - 0.3);
        p.rotation.set(-PI / 2, 0, PI);
      });
    },
  });

  /* --------------------------------------------------- conductor's podium */

  const carpet = () =>
    canvasTex('podiumCarpet', 256, 256, (c, w, h) => {
      const r = rng(29);
      c.fillStyle = '#232325';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const v = 22 + Math.round(r() * 34);
        c.fillStyle = `rgb(${v},${v},${v + 2})`;
        c.fillRect(r() * w, r() * h, 1.6, 1.6);
      }
    });

  S.define('podium', {
    build(g, o, w, h, d) {
      const deck = Math.min(h, 10);
      const wood = std(0x151517, 0.55, 0.1, { key: 'podSide' });
      const trim = std(0x9ca1a7, 0.3, 0.85, { key: 'podTrim' });
      boxB(g, w - 0.4, deck - 0.9, d - 0.4, wood, 0, 0.6, 0);
      const top = M('podTop', () => new T.MeshStandardMaterial({ map: carpet(), roughness: 0.97 }));
      boxB(g, w - 0.8, 0.3, d - 0.8, top, 0, deck - 0.3, 0);
      // aluminium edge round the top, small feet and hand holes
      [-1, 1].forEach((s) => {
        boxB(g, w, 0.45, 0.45, trim, 0, deck - 0.5, s * (d / 2 - 0.22));
        boxB(g, 0.45, 0.45, d - 0.9, trim, s * (w / 2 - 0.22), deck - 0.5, 0);
        const hole = cushion(g, 4.6, 1.5, 0.12, 0.7, 0.05, std(0x030304, 0.9, 0, { key: 'podHole' }), s * (w / 2 - 0.18), deck * 0.52, 0);
        hole.rotation.y = PI / 2;
      });
      [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(g, 0.9, 1, 0.6, MAT.rubber(), sx * (w / 2 - 1.8), 0, sz * (d / 2 - 1.8), 16)));
      if (o.rail !== false) {
        const m = steel();
        const X = w / 2 - 2.6, z = -d / 2 + 1.8, high = deck + 36;
        bentTube(g, [[-X, deck, z], [-X, high, z], [X, high, z], [X, deck, z]], 0.62, 3.2, m);
        rod(g, [-X, deck + 19, z], [X, deck + 19, z], 0.45, m);
        [-1, 1].forEach((sx) => boxB(g, 2.2, 0.35, 2.2, trim, sx * X, deck, z));
      }
    },
  });
})();
