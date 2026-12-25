/*
 * Lighting and rigging: PAR cans, moving heads, battens, profiles, fresnels,
 * follow spot, blinders, strobe, haze and fog machines, mirror ball, lighting
 * desk, truss and stands, plus the small hung lamps of the venue lighting rig.
 * Original geometry shaped like the common types, with no maker names or logos.
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const T = window.THREE;
  if (!T || !SP.models) return;
  const S = SP.models;
  const { rng, std, MAT, M, canvasTex, add, box, boxB, cyl, rod, sphere, rbox, profileX, plate, paintedPlate, paintedFace } = S.util;
  const PI = Math.PI;
  const rad = (d) => (d * PI) / 180;

  /* ------------------------------------------------------------ finishes */

  // (a lifted black, so the shapes still read from straight above in the plan)
  const black = () => std(0x2b2c32, 0.38, 0.5, { key: 'lxBlack' });
  const trim = () => std(0x151518, 0.72, 0.1, { key: 'lxTrim' });
  const dark = () => std(0x494b52, 0.34, 0.65, { key: 'lxDark' });
  const alu = () => std(0xcfd2d6, 0.3, 0.92, { key: 'lxAlu' });
  const reflector = () => std(0xe2e4e8, 0.14, 1, { side: T.DoubleSide, key: 'lxRefl' });
  const glow = (color, key, i = 0.55, rough = 0.06) => std(color, rough, 0.15, { emissive: color, emissiveIntensity: i, key: 'lxGlow' + key + i });

  /* ------------------------------------------------------------ shapes */

  // a cylinder or cone along x, y or z, centred; rt is the radius at the + end
  function drum(g, rt, rb, len, mat, x, y, z, axis = 'y', seg = 32) {
    const geo = new T.CylinderGeometry(rt, rb, len, seg);
    if (axis === 'x') geo.rotateZ(-PI / 2);
    else if (axis === 'z') geo.rotateX(PI / 2);
    return add(g, geo, mat, x, y, z);
  }
  // a body of revolution around the z axis: points are [radius, z]
  function barrel(g, pts, mat, x = 0, y = 0, z = 0, seg = 40) {
    const geo = new T.LatheGeometry(pts.map(([r, v]) => new T.Vector2(r, v)), seg);
    geo.rotateX(PI / 2);
    return add(g, geo, mat, x, y, z);
  }
  // a flat ring facing +z
  const ring = (g, R, r, mat, x, y, z, seg = 40) => add(g, new T.TorusGeometry(R, r, 8, seg), mat, x, y, z);
  // a disc facing +z with a painted lamp face that glows
  function lampFace(g, r, key, draw, x, y, z, i = 0.55) {
    const t = canvasTex(key, 256, 256, draw);
    const mat = M('lxf|' + key + i, () => new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: i, roughness: 0.15, metalness: 0.1 }));
    return add(g, new T.CircleGeometry(r, 48), mat, x, y, z);
  }
  // a square colour frame with a round hole, facing +z
  function frame(g, half, hole, thick, mat, x, y, z) {
    const sh = new T.Shape();
    sh.moveTo(-half, -half);
    sh.lineTo(half, -half);
    sh.lineTo(half, half);
    sh.lineTo(-half, half);
    sh.lineTo(-half, -half);
    const p = new T.Path();
    p.absarc(0, 0, hole, 0, PI * 2, true);
    sh.holes.push(p);
    const geo = new T.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 32 });
    geo.translate(0, 0, -thick / 2);
    return add(g, geo, mat, x, y, z);
  }
  // a hand knob on a chrome washer, sticking out along x (s = +1 or -1)
  function knob(g, x, y, z, r, s) {
    drum(g, r * 0.55, r * 0.55, 0.16, MAT.chrome(), x + s * 0.08, y, z, 'x', 20);
    drum(g, r, r, 0.65, trim(), x + s * 0.48, y, z, 'x', 10);
    drum(g, r * 0.3, r * 0.3, 0.2, MAT.chrome(), x + s * 0.88, y, z, 'x', 12);
  }
  // a U bracket: two arms with rounded ends up to the pivot at height py,
  // joined at y0; hx = inner half width, t = thickness, a = arm depth
  function yoke(g, hx, y0, py, t, a, mat, knobR) {
    [-1, 1].forEach((s) => {
      const pts = [[-a / 2, y0], [a / 2, y0]];
      for (let i = 0; i <= 12; i++) {
        const q = (i / 12) * PI;
        pts.push([Math.cos(q) * (a / 2), py + Math.sin(q) * (a / 2)]);
      }
      profileX(g, pts, t, mat).position.x = s * (hx + t / 2);
      if (knobR) knob(g, s * (hx + t), py, 0, knobR, s);
    });
    boxB(g, (hx + t) * 2, t, a, mat, 0, y0, 0);
  }
  // stretch what was built to fill the item's size exactly, centred, on the floor
  function fitted(g, w, h, d, build) {
    const s = new T.Group();
    build(s);
    const bb = new T.Box3().setFromObject(s, true);
    const size = bb.getSize(new T.Vector3());
    const k = [w / size.x, h / size.y, d / size.z];
    s.scale.set(k[0], k[1], k[2]);
    s.position.set((-(bb.min.x + bb.max.x) / 2) * k[0], -bb.min.y * k[1], (-(bb.min.z + bb.max.z) / 2) * k[2]);
    g.add(s);
    return s;
  }

  /* ------------------------------------------------------------ faces */

  const parFace = (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c, c, 0, c, c, c);
    gr.addColorStop(0, '#fffbe8');
    gr.addColorStop(0.2, '#ffe2a2');
    gr.addColorStop(0.68, '#e8942c');
    gr.addColorStop(1, '#3c2208');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    g.lineWidth = 2;
    for (let r = 22; r < c; r += 13) {
      g.strokeStyle = 'rgba(120,60,10,0.28)';
      g.beginPath();
      g.arc(c, c, r, 0, PI * 2);
      g.stroke();
    }
  };
  const ledFace = (g, w) => {
    g.fillStyle = '#101114';
    g.fillRect(0, 0, w, w);
    const cols = ['#ff3b30', '#35d04a', '#3a7bff', '#f4f2ea'];
    const step = 27;
    let n = 0;
    for (let row = -5; row <= 5; row++) {
      for (let i = -6; i <= 6; i++) {
        const x = w / 2 + i * step + (row % 2 ? step / 2 : 0), y = w / 2 + row * step * 0.87;
        if (Math.hypot(x - w / 2, y - w / 2) > w * 0.45) continue;
        g.fillStyle = '#2a2c32';
        g.beginPath();
        g.arc(x, y, 11, 0, PI * 2);
        g.fill();
        g.fillStyle = cols[n++ % 4];
        g.beginPath();
        g.arc(x, y, 7, 0, PI * 2);
        g.fill();
      }
    }
  };
  const fresnelFace = (g, w) => {
    const c = w / 2;
    g.fillStyle = '#5d4a2e';
    g.fillRect(0, 0, w, w);
    for (let r = c; r > 6; r -= 14) {
      const gr = g.createRadialGradient(c, c, Math.max(0, r - 14), c, c, r);
      gr.addColorStop(0, '#fff6da');
      gr.addColorStop(0.65, '#dcbc7c');
      gr.addColorStop(1, '#5f4a2a');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(c, c, r, 0, PI * 2);
      g.fill();
    }
    g.fillStyle = '#fffdf2';
    g.beginPath();
    g.arc(c, c, 12, 0, PI * 2);
    g.fill();
  };
  const glassFace = (inner, outer) => (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c, c, 0, c, c, c);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.75, outer);
    gr.addColorStop(1, '#141a20');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath();
    g.ellipse(c * 0.68, c * 0.62, c * 0.22, c * 0.11, -0.7, 0, PI * 2);
    g.fill();
  };
  const menuFace = (g, w, h) => {
    g.fillStyle = '#143a7a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#bcd6ff';
    g.font = `600 ${Math.round(h * 0.18)}px sans-serif`;
    g.textAlign = 'center';
    g.fillText('ADDRESS', w / 2, h * 0.3);
    g.fillStyle = '#ffffff';
    g.font = `700 ${Math.round(h * 0.4)}px sans-serif`;
    g.fillText('001', w / 2, h * 0.76);
  };

  /* ------------------------------------------------------------ PAR cans */

  // the old aluminium can, facing +z around its pivot
  function parHead(g) {
    barrel(g, [[0.01, -5.4], [1.9, -5.2], [3.2, -4.6], [3.85, -3.6], [3.85, 3.9], [4.15, 4.0], [4.15, 4.7], [3.75, 4.75], [3.55, 4.3]], black());
    [-3.1, -2.4, -1.7].forEach((z) => ring(g, 3.87, 0.14, trim(), 0, 0, z));
    lampFace(g, 3.58, 'lxPar', parFace, 0, 0, 4.35);
    frame(g, 4.3, 3.45, 0.22, black(), 0, 0, 4.88);
    [-1, 1].forEach((s) => box(g, 1.2, 0.5, 0.7, trim(), 0, s * 4.35, 4.7));
    drum(g, 0.55, 0.55, 0.8, trim(), 0, 0, -5.6, 'z', 12);
  }
  // the short LED version
  function ledHead(g) {
    barrel(g, [[0.01, -3.2], [2.6, -3.1], [3.7, -2.4], [3.9, -1.8], [3.9, 1.8], [4.2, 1.9], [4.2, 2.8], [3.8, 2.85], [3.65, 2.4]], black());
    [-1.2, -0.3, 0.6].forEach((z) => ring(g, 3.93, 0.12, trim(), 0, 0, z));
    lampFace(g, 3.67, 'lxLed', ledFace, 0, 0, 2.45, 0.6);
    frame(g, 4.25, 3.55, 0.2, black(), 0, 0, 2.98);
    drum(g, 1.6, 1.6, 0.8, trim(), 0, 0, -3.5, 'z', 16);
  }

  S.define('lxpar', {
    build(g, o, w, h, d) {
      const led = !!o.led;
      fitted(g, w, h, d, (s) => {
        const py = led ? 7 : 8;
        const head = new T.Group();
        head.position.set(0, py, 0);
        head.rotation.x = -rad(led ? 32 : 24);
        s.add(head);
        (led ? ledHead : parHead)(head);
        yoke(s, led ? 4.45 : 4.1, 0, py, 0.35, 1.5, black(), 0.75);
        rod(s, [0, led ? 4.8 : 5.6, led ? -2.8 : -4.6], [0.6, 0.2, led ? -4.4 : -5.6], 0.18, trim(), 6);
      });
    },
  });

  /* ------------------------------------------------------------ moving heads */

  function spotHead(g) {
    barrel(g, [[0.01, -6.1], [2.8, -6], [3.9, -5.3], [4.4, -4], [4.75, -1.5], [4.75, 2.6], [4.25, 4], [4.25, 5.2], [3.75, 5.3], [3.6, 4.6]], black());
    [-3.4, -2.8, -2.2].forEach((z) => ring(g, 4.58, 0.1, trim(), 0, 0, z));
    ring(g, 4.78, 0.18, dark(), 0, 0, 1);
    [-1, 1].forEach((sx) => rbox(g, 0.3, 3.2, 3, 0.12, trim(), sx * 4.68, 0, -0.4));
    for (let i = -2; i <= 2; i++) box(g, 3.2, 0.22, 0.3, trim(), 0, i * 0.7, -6);
    const lens = add(g, new T.SphereGeometry(3.55, 36, 14, 0, PI * 2, 0, PI / 2), glow(0x2b86c4, 'spot', 0.45), 0, 0, 4.6);
    lens.rotation.x = PI / 2;
    lens.scale.y = 0.34;
    ring(g, 3.62, 0.22, trim(), 0, 0, 4.7);
  }
  function washHead(g) {
    barrel(g, [[0.01, -3.8], [3.4, -3.6], [4.8, -2.7], [5.4, -1.2], [5.4, 2.2], [5.65, 2.3], [5.65, 3.5], [5.05, 3.6], [4.95, 3]], black());
    [-1.8, -1.2].forEach((z) => ring(g, 5.36, 0.12, trim(), 0, 0, z));
    add(g, new T.CircleGeometry(4.98, 48), trim(), 0, 0, 3.05);
    const lens = (x, y, r, color, key) => {
      const m = add(g, new T.SphereGeometry(r, 20, 8, 0, PI * 2, 0, PI / 2), glow(color, key), x, y, 3.05);
      m.rotation.x = PI / 2;
      m.scale.y = 0.55;
      ring(g, r + 0.07, 0.07, dark(), x, y, 3.12, 24);
    };
    lens(0, 0, 0.95, 0xe0559f, 'wp');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      lens(Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0.95, 0x4f74e8, 'wb');
    }
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * PI * 2;
      lens(Math.cos(a) * 3.9, Math.sin(a) * 3.9, 0.92, 0x8a63d8, 'wv');
    }
  }

  S.define('lxmover', {
    build(g, o, w, h, d) {
      const wash = !!o.wash;
      fitted(g, w, h, d, (s) => {
        // base with feet, side grips and the menu panel
        rbox(s, 13, 5, 12, 0.8, black(), 0, 3, 0);
        [-5.4, 5.4].forEach((x) => [-4.8, 4.8].forEach((z) => cyl(s, 0.7, 0.85, 0.5, trim(), x, 0, z, 16)));
        [-1, 1].forEach((sx) => rbox(s, 0.4, 1.6, 5.4, 0.15, trim(), sx * 6.55, 3.4, 0));
        box(s, 8.4, 3.6, 0.2, trim(), 0, 3.05, 6.02);
        paintedFace(s, 3.3, 2.3, 'lxMenu', 64, menuFace, -1.1, 3.1, 6.14, { glow: 0.8, rough: 0.2 });
        [[1.5, 3.7], [2.9, 3.7], [1.5, 2.4], [2.9, 2.4]].forEach(([x, y]) => drum(s, 0.42, 0.42, 0.3, dark(), x, y, 6.2, 'z', 16));
        // pan bearing and the yoke
        cyl(s, 4.3, 4.7, 1, trim(), 0, 5.5, 0, 32);
        const hx = wash ? 6 : 5.35, py = wash ? 14.6 : 15.8;
        rbox(s, (hx + 1.7) * 2, 2.5, 6.4, 0.9, black(), 0, 7.7, 0);
        [-1, 1].forEach((sx) => {
          const pts = [[-3, 8], [3, 8]];
          for (let i = 0; i <= 12; i++) {
            const q = (i / 12) * PI;
            pts.push([Math.cos(q) * 2.3, py + Math.sin(q) * 2.3]);
          }
          profileX(s, pts, 1.7, black(), 0.2).position.x = sx * (hx + 0.85);
          drum(s, 1.55, 1.55, 0.35, dark(), sx * (hx + 1.85), py, 0, 'x', 28);
          drum(s, 0.35, 0.35, 0.2, MAT.chrome(), sx * (hx + 2.06), py, 0, 'x', 10);
        });
        const head = new T.Group();
        head.position.set(0, py, 0);
        head.rotation.x = -rad(wash ? 30 : 34);
        s.add(head);
        (wash ? washHead : spotHead)(head);
      });
    },
  });

  /* ------------------------------------------------------------ batten */

  S.define('lxbatten', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        const L = 40;
        const body = new T.Group();
        body.position.set(0, 2.9, 0);
        body.rotation.x = rad(28);
        s.add(body);
        const prof = [[-1.9, -1.7], [1.9, -1.7], [2.25, -0.4], [2.25, 1.2], [1.7, 1.7], [-1.7, 1.7], [-2.25, 1.2], [-2.25, -0.4]];
        profileX(body, prof, L - 1.6, black());
        [-1.2, 0, 1.2].forEach((z) => box(body, L - 2, 0.3, 0.25, dark(), 0, -1.82, z));
        [-1, 1].forEach((sx) => {
          profileX(body, prof.map(([z, y]) => [z * 1.08, y * 1.08]), 0.9, trim()).position.x = sx * (L / 2 - 0.45);
        });
        plate(body, L - 2.2, 2.9, trim(), 0, 1.72, 0);
        const n = 12, pitch = (L - 4) / n;
        for (let i = 0; i < n; i++) {
          const x = -(L - 4) / 2 + pitch * (i + 0.5);
          add(body, new T.CircleGeometry(1.22, 24), reflector(), x, 1.74, 0).rotation.x = -PI / 2;
          const lens = add(body, new T.SphereGeometry(0.86, 20, 8, 0, PI * 2, 0, PI / 2), glow(0xb9ccff, 'bat', 0.5), x, 1.74, 0);
          lens.scale.y = 0.55;
        }
        [-1, 1].forEach((sx) => {
          box(s, 1.3, 0.25, 4.6, dark(), sx * L * 0.36, 0.13, 0);
          box(s, 1.3, 2.6, 0.25, dark(), sx * L * 0.36, 1.4, -2.15);
          knob(s, sx * (L * 0.36 + 0.65), 2.5, -2.15, 0.45, sx);
        });
      });
    },
  });

  /* ------------------------------------------------------------ profile and fresnel */

  S.define('lxprofile', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        const py = 10.5;
        const head = new T.Group();
        head.position.set(0, py, 0);
        s.add(head);
        // lamp cap with its loop handle, finned lamp housing, reflector
        drum(head, 2.6, 2.6, 2.2, trim(), 0, 0, -13.6, 'z');
        add(head, new T.TorusGeometry(1.8, 0.35, 8, 24, PI), trim(), 0, 0.4, -14.6).rotation.x = -PI / 2;
        barrel(head, [[0.01, -12.6], [3.2, -12.4], [3.4, -11], [3.4, -7]], black());
        for (let z = -11.4; z < -7.2; z += 0.75) drum(head, 4.3, 4.3, 0.18, black(), 0, 0, z, 'z', 36);
        barrel(head, [[3.4, -7.2], [4.4, -6.2], [4.9, -4.5], [4.6, -2.5], [3.6, -2]], black());
        // gate with its four shutter handles
        rbox(head, 7.8, 7.8, 3.2, 0.7, black(), 0, 0, -0.4);
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([x, y]) => {
          box(head, x ? 1.8 : 0.9, y ? 1.8 : 0.9, 0.16, MAT.chrome(), x * 4.7, y * 4.7, -0.2);
          box(head, x ? 0.5 : 1.3, y ? 0.5 : 1.3, 0.35, trim(), x * 5.7, y * 5.7, -0.2);
        });
        // lens tube, colour frame and lens
        drum(head, 3.95, 3.95, 11, black(), 0, 0, 6.6, 'z', 36);
        [3, 4.2].forEach((z) => ring(head, 4, 0.16, trim(), 0, 0, z));
        knob(head, 3.9, 0, 6.5, 0.7, 1);
        drum(head, 4.4, 4.4, 1.3, black(), 0, 0, 12.6, 'z', 36);
        lampFace(head, 3.75, 'lxProfile', glassFace('#fff6e0', '#8fb1c8'), 0, 0, 13.27, 0.5);
        ring(head, 3.85, 0.25, trim(), 0, 0, 13.3);
        frame(head, 4.7, 3.7, 0.3, black(), 0, 0, 13.95);
        yoke(s, 5, 1, py, 0.45, 2, black(), 0.8);
        cyl(s, 4.2, 4.7, 1, trim(), 0, 0, 0, 32);
      });
    },
  });

  // one barn door: hinged on the front, opened outwards
  function leaf(g, wi, wo, len, x, y, z, turn, tilt) {
    const sh = new T.Shape([new T.Vector2(-wi / 2, 0), new T.Vector2(wi / 2, 0), new T.Vector2(wo / 2, len), new T.Vector2(-wo / 2, len)]);
    const hinge = new T.Group();
    hinge.position.set(x, y, z);
    hinge.rotation.z = turn;
    g.add(hinge);
    add(hinge, new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }), black(), 0, 0, 0).rotation.x = tilt;
    drum(hinge, 0.2, 0.2, wi * 0.75, MAT.chrome(), 0, 0, 0, 'x', 8);
  }

  S.define('lxfresnel', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        const py = 8.4;
        const head = new T.Group();
        head.position.set(0, py, 0);
        head.rotation.x = -rad(10);
        s.add(head);
        rbox(head, 7.6, 8.2, 8.6, 1.6, black(), 0, 0, -0.6);
        for (let z = -3.6; z <= 1.2; z += 0.8) box(head, 4.6, 0.18, 0.35, trim(), 0, 4.14, z);
        drum(head, 1.8, 1.8, 0.9, trim(), 0, -0.3, -5.3, 'z', 24);
        [-1, 1].forEach((sx) => box(head, 0.2, 3, 4.6, trim(), sx * 3.82, -0.6, -0.8));
        drum(head, 3.9, 3.9, 1.2, black(), 0, 0, 4.2, 'z', 36);
        lampFace(head, 3.35, 'lxFresnel', fresnelFace, 0, 0, 4.82, 0.5);
        frame(head, 4.15, 3.5, 0.26, black(), 0, 0, 4.95);
        const open = rad(42);
        leaf(head, 7, 9, 3.3, 0, 4.15, 5.1, 0, open);
        leaf(head, 7, 9, 3.3, 0, -4.15, 5.1, PI, open);
        leaf(head, 7, 7.6, 2.9, -4.15, 0, 5.1, PI / 2, open);
        leaf(head, 7, 7.6, 2.9, 4.15, 0, 5.1, -PI / 2, open);
        yoke(s, 4, 1, py, 0.4, 1.8, black(), 0.8);
        cyl(s, 3.4, 3.8, 1, trim(), 0, 0, 0, 28);
      });
    },
  });

  /* ------------------------------------------------------------ follow spot */

  S.define('lxfollow', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        // tripod and two-part column
        [90, 210, 330].forEach((deg) => {
          const x = Math.cos(rad(deg)) * 14, z = Math.sin(rad(deg)) * 14;
          rod(s, [x, 0.7, z], [0, 17, 0], 0.7, black(), 10);
          rod(s, [x * 0.55, 8, z * 0.55], [0, 6.5, 0], 0.36, black(), 8);
          cyl(s, 0.95, 1.1, 0.8, trim(), x, 0, z, 12);
        });
        cyl(s, 0.95, 0.95, 34, black(), 0, 5, 0, 20);
        cyl(s, 1.4, 1.4, 2.6, trim(), 0, 36.5, 0, 20);
        knob(s, 1.3, 37.8, 0, 1, 1);
        cyl(s, 0.68, 0.68, 20, MAT.chrome(), 0, 39, 0, 20);
        const py = 65;
        yoke(s, 5.2, 57.5, py, 0.6, 3.2, black(), 1.1);
        // the lamp body, tipped down a little toward the stage
        const head = new T.Group();
        head.position.set(0, py, 0);
        head.rotation.x = rad(6);
        s.add(head);
        rbox(head, 9.6, 9.6, 33, 2.6, black(), 0, 0, 0);
        [-2.6, -0.9, 0.9, 2.6].forEach((x) => box(head, 0.45, 0.35, 30, dark(), x, 4.86, -0.5));
        [-1, 1].forEach((sx) => [-1.9, 1.9].forEach((y) => box(head, 0.35, 0.45, 30, dark(), sx * 4.86, y, -0.5)));
        rbox(head, 11, 11, 1.5, 1.8, black(), 0, 0, 17);
        lampFace(head, 3.9, 'lxFollow', glassFace('#fffbea', '#c9d8e6'), 0, 0, 17.78, 0.55);
        ring(head, 4.15, 0.36, trim(), 0, 0, 17.8);
        [-4.4, 4.4].forEach((x) => [-4.4, 4.4].forEach((y) => sphere(head, 0.32, MAT.chrome(), x, y, 17.75, 10)));
        rbox(head, 10.4, 10.4, 1.2, 1.8, black(), 0, 0, -17);
        [-3, 3].forEach((x) => rod(head, [x, 2.6, -17.4], [x, 2.6, -21.4], 0.36, black(), 8));
        rod(head, [-3.3, 2.6, -21.4], [3.3, 2.6, -21.4], 0.5, trim(), 10);
        // colour magazine on top with its coloured levers, iris and focus knobs
        rbox(head, 6.6, 2.3, 8.4, 0.5, black(), 0, 6, 8);
        [0xd8352c, 0xf0b428, 0x2f6fd0, 0x35a04a].forEach((c, i) => {
          const z = 5 + i * 1.9;
          rod(head, [3.3, 6.1, z], [4.9, 6.9, z], 0.18, MAT.chrome(), 6);
          sphere(head, 0.5, std(c, 0.45, 0.1, { key: 'lxLever' + i }), 5.05, 7, z, 12);
        });
        knob(head, 4.8, -1.2, -6, 1.2, 1);
        knob(head, 4.8, -1.2, -10.5, 0.9, 1);
      });
    },
  });

  /* ------------------------------------------------------------ blinders and strobe */

  S.define('lxblinder', {
    build(g, o, w, h, d) {
      const cells = o.cells || 2;
      const cols = cells === 4 ? 2 : cells, rows = cells === 4 ? 2 : 1;
      const cw = 7.4, fw = cols * cw + 0.8, fh = rows * cw + 0.6, deep = 4.6;
      const tilt = rad(cells === 4 ? 36 : 40);
      const py = (fh / 2) * Math.cos(tilt) + (deep / 2) * Math.sin(tilt) + 0.9;
      fitted(g, w, h, d, (s) => {
        const head = new T.Group();
        head.position.set(0, py, 0);
        head.rotation.x = -tilt;
        s.add(head);
        rbox(head, fw, fh, deep, 0.8, black(), 0, 0, 0);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - (cols - 1) / 2) * cw, y = (r - (rows - 1) / 2) * cw, z = deep / 2;
            barrel(head, [[0.5, 0.05], [1.7, 0.3], [2.7, 0.85], [3.3, 1.55]], reflector(), x, y, z, 36);
            ring(head, 3.34, 0.22, trim(), x, y, z + 1.55);
            sphere(head, 0.95, glow(0xffdca0, 'blind', 0.75, 0.2), x, y, z + 0.55, 16);
            drum(head, 0.35, 0.35, 1, MAT.chrome(), x, y, z + 1.55, 'z', 10);
          }
        }
        for (let i = -3; i <= 3; i++) box(head, 0.5, fh * 0.75, 0.35, trim(), i * (fw / 8), 0, -deep / 2 - 0.15);
        yoke(s, fw / 2 + 0.15, 0, py, 0.45, 2.2, black(), 0.9);
      });
    },
  });

  const strobeFace = (g, cw, ch) => {
    g.fillStyle = '#c9ced3';
    g.fillRect(0, 0, cw, ch);
    for (let r = 0; r < 3; r++) {
      const y = ch * (0.19 + r * 0.31);
      g.fillStyle = '#e9ecef';
      g.fillRect(cw * 0.03, y - ch * 0.11, cw * 0.94, ch * 0.22);
      for (let i = 0; i < 8; i++) {
        g.fillStyle = '#fffdf0';
        g.fillRect(cw * (0.065 + i * 0.113), y - ch * 0.07, cw * 0.078, ch * 0.14);
        g.fillStyle = '#f3e7a0';
        g.fillRect(cw * (0.083 + i * 0.113), y - ch * 0.035, cw * 0.042, ch * 0.07);
      }
    }
  };
  S.define('lxstrobe', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        const py = 4.6;
        const head = new T.Group();
        head.position.set(0, py, 0);
        head.rotation.x = -rad(32);
        s.add(head);
        rbox(head, 15.6, 6.6, 3.4, 0.6, black(), 0, 0, 0);
        paintedFace(head, 14.4, 5.6, 'lxStrobe', 32, strobeFace, 0, 0, 1.73, { glow: 0.3, rough: 0.2 });
        [-3.05, 3.05].forEach((y) => box(head, 15, 0.45, 0.4, trim(), 0, y, 1.85));
        [-7.45, 7.45].forEach((x) => box(head, 0.45, 6.2, 0.4, trim(), x, 0, 1.85));
        for (let i = -6; i <= 6; i++) box(head, 0.35, 5, 0.5, dark(), i * 1.1, 0, -1.9);
        yoke(s, 8, 0, py, 0.45, 1.8, black(), 0.7);
      });
    },
  });

  /* ------------------------------------------------------------ haze, fog, mirror ball */

  const panelFace = (word) => (g, cw, ch) => {
    g.fillStyle = '#17181b';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#9fe0b0';
    g.fillRect(cw * 0.08, ch * 0.12, cw * 0.55, ch * 0.42);
    g.fillStyle = '#0d2a17';
    g.font = `700 ${Math.round(ch * 0.28)}px sans-serif`;
    g.textAlign = 'center';
    g.fillText(word, cw * 0.355, ch * 0.43);
    ['#d8352c', '#dfe2e6', '#dfe2e6'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(cw * (0.18 + i * 0.2), ch * 0.76, ch * 0.09, 0, PI * 2);
      g.fill();
    });
  };
  const word = (text) => (g, cw, ch) => {
    g.fillStyle = '#1c1c20';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#e8e9ec';
    g.font = `800 ${Math.round(ch * 0.72)}px sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, cw / 2, ch * 0.55);
  };
  // a bar handle standing on top of a machine
  function handle(s, hx, y, z) {
    [-1, 1].forEach((sx) => rod(s, [sx * hx, y, z], [sx * hx, y + 1.9, z], 0.35, MAT.chrome(), 8));
    rod(s, [-hx - 0.2, y + 1.9, z], [hx + 0.2, y + 1.9, z], 0.55, trim(), 12);
  }

  S.define('hazer', {
    build(g, o, w, h, d) {
      const fog = o.label === 'FOG';
      fitted(g, w, h, d, (s) => {
        const bw = fog ? 8.6 : 17, bh = fog ? 7.2 : 8.6, bd = fog ? 19 : 11;
        rbox(s, bw, bh, bd, 1.1, black(), 0, bh / 2 + 0.5, 0);
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => cyl(s, 0.55, 0.7, 0.5, trim(), sx * (bw / 2 - 1.1), 0, sz * (bd / 2 - 1.1), 12)));
        const top = bh + 0.5;
        handle(s, bw * 0.28, top, fog ? -2 : -1.5);
        if (fog) {
          // heater nozzle with its guard
          drum(s, 1.7, 1.7, 1.6, dark(), 0, 4.6, bd / 2 + 0.8, 'z', 24);
          drum(s, 0.9, 0.9, 1.4, MAT.chrome(), 0, 4.6, bd / 2 + 1.9, 'z', 20);
          drum(s, 0.55, 0.55, 0.2, trim(), 0, 4.6, bd / 2 + 2.62, 'z', 16);
          for (let z = -6; z <= 4; z += 1.4) [-1, 1].forEach((sx) => box(s, 0.2, 3.4, 0.55, trim(), sx * (bw / 2 + 0.02), 4.4, z));
          paintedPlate(s, 5, 3.2, 'lxFogPanel', 40, panelFace('FOG'), 0, top + 0.03, -6);
          plate(s, 6, 1.9, std(0x1c1c20, 0.4, 0.3, { map: canvasTex('lxFogWord', 256, 80, word('FOG')), key: 'lxFogWord' }), 0, top + 0.02, 4.6);
        } else {
          // output duct on the front and a fan grille on the end
          drum(s, 1.9, 2.2, 1.7, dark(), -4.4, 5, bd / 2 + 0.85, 'z', 28);
          drum(s, 1.45, 1.45, 0.2, trim(), -4.4, 5, bd / 2 + 1.72, 'z', 24);
          ring(s, 1.68, 0.2, trim(), -4.4, 5, bd / 2 + 1.75);
          [-1, 1].forEach((sx) => [0.8, 1.45, 2.1, 2.75].forEach((r) => {
            ring(s, r, 0.11, dark(), sx * (bw / 2 + 0.06), 4.6, 0, 32).rotation.y = PI / 2;
          }));
          paintedPlate(s, 5.6, 3.6, 'lxHazePanel', 40, panelFace('HAZE'), 4.4, top + 0.03, 1.6);
          knob(s, bw / 2, 7.2, -3.4, 0.8, 1);
          plate(s, 6, 1.9, std(0x1c1c20, 0.4, 0.3, { map: canvasTex('lxHazeWord', 256, 80, word('HAZE')), key: 'lxHazeWord' }), -3, top + 0.02, 2);
        }
        // mains lead
        rod(s, [bw * 0.25, 2, -bd / 2], [bw * 0.32, 0.25, -bd / 2 - 1.2], 0.22, trim(), 6);
      });
    },
  });

  S.define('lxmirrorball', {
    build(g, o, w, h, d) {
      const r = Math.max(2, Math.min(w, d) / 2 - 0.4);
      const tiles = canvasTex('lxTiles', 640, 384, (c, cw, ch) => {
        const rnd = rng(5);
        for (let j = 0; j < 24; j++) {
          for (let i = 0; i < 40; i++) {
            const v = Math.round(150 + rnd() * 105);
            c.fillStyle = `rgb(${v},${Math.min(255, v + 4)},${Math.min(255, v + 12)})`;
            c.fillRect((i * cw) / 40, (j * ch) / 24, cw / 40, ch / 24);
            c.strokeStyle = '#2c2e33';
            c.lineWidth = 1.5;
            c.strokeRect((i * cw) / 40, (j * ch) / 24, cw / 40, ch / 24);
          }
        }
      });
      const mat = M('lxMirror', () => new T.MeshStandardMaterial({ map: tiles, metalness: 1, roughness: 0.08, flatShading: true, envMapIntensity: 1.5 }));
      cyl(g, r * 0.42, r * 0.5, 1.6, black(), 0, 0, 0, 32);
      add(g, new T.SphereGeometry(r, 40, 24), mat, 0, 1.2 + r, 0);
      cyl(g, 1.3, 1.3, 1.1, black(), 0, 1.2 + 2 * r - 0.25, 0, 20);
      add(g, new T.TorusGeometry(0.85, 0.2, 8, 24), MAT.chrome(), 0, 1.2 + 2 * r + 1.6, 0);
    },
  });

  /* ------------------------------------------------------------ lighting desk */

  S.define('lxdesk', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        const prof = [[10, 0], [10, 1.7], [9.2, 2.2], [-10, 5.4], [-10, 0]];
        profileX(s, prof, 28.6, black());
        [-1, 1].forEach((sx) => {
          profileX(s, prof.map(([z, y]) => [z * 1.015, y * 1.06]), 0.7, trim()).position.x = sx * 14.65;
        });
        const ang = Math.atan2(3.2, 19.2), len = Math.hypot(19.2, 3.2) - 0.4;
        const face = new T.Group();
        face.position.set(0, 3.8, -0.4);
        face.rotation.x = ang;
        s.add(face);
        const W = 28, faders = 10, fx = (i) => -12.4 + i * 1.95;
        const cols = ['#f0a23a', '#37b46a', '#3f7fe0', '#d8503f'];
        paintedPlate(face, W, len, 'lxDeskFace', 24, (c, cw, ch, px) => {
          const X = (x) => (x + W / 2) * px, Z = (z) => (z + len / 2) * px;
          c.fillStyle = '#222328';
          c.fillRect(0, 0, cw, ch);
          for (let i = 0; i < faders; i++) {
            c.fillStyle = '#08090a';
            c.fillRect(X(fx(i)) - 2, Z(2.1), 4, Z(6.9) - Z(2.1));
            c.fillStyle = '#d9dbe0';
            c.fillRect(X(fx(i) - 0.7), Z(0.1), 1.4 * px, 0.45 * px);
          }
          c.fillStyle = '#08090a';
          c.fillRect(X(12.2) - 2, Z(2.1), 4, Z(8.2) - Z(2.1));
          // programmer keys on the right
          for (let r = 0; r < 5; r++) {
            for (let k = 0; k < 4; k++) {
              c.fillStyle = r === 4 && k === 3 ? '#d8503f' : '#3b3d44';
              c.fillRect(X(7.4 + k * 1.5), Z(-7.8 + r * 1.3), 1.2 * px, 0.95 * px);
              c.fillStyle = '#c9ccd2';
              c.fillRect(X(7.75 + k * 1.5), Z(-7.45 + r * 1.3), 0.5 * px, 0.14 * px);
            }
          }
          c.strokeStyle = '#4a4c54';
          c.lineWidth = 2;
          [[-13.6, -9, 21, 7], [-13.6, -0.6, 25, 10]].forEach(([x, z, ww, dd]) => c.strokeRect(X(x), Z(z), ww * px, dd * px));
        }, 0, 0.03, 0, { rough: 0.55 });
        // two touch screens with their palettes
        [[-9, 'a'], [-0.2, 'b']].forEach(([x, k]) => {
          box(face, 8.2, 0.35, 5.6, trim(), x, 0.18, -5.6);
          const t = canvasTex('lxScreen' + k, 384, 256, (c, cw, ch) => {
            c.fillStyle = '#0d1326';
            c.fillRect(0, 0, cw, ch);
            c.fillStyle = '#2b3550';
            c.fillRect(0, 0, cw, ch * 0.1);
            const rnd = rng(k === 'a' ? 3 : 9);
            for (let r = 0; r < 4; r++) {
              for (let i = 0; i < 7; i++) {
                c.fillStyle = k === 'a' || r < 2 ? cols[(r + (rnd() < 0.2 ? 1 : 0)) % 4] : '#2b3550';
                c.fillRect(8 + i * 53, 34 + r * 54, 46, 46);
                c.fillStyle = 'rgba(0,0,0,0.45)';
                c.fillRect(8 + i * 53, 34 + r * 54 + 32, 46, 14);
              }
            }
          });
          const sm = M('lxScr' + k, () => new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.7, roughness: 0.25 }));
          plate(face, 7.7, 5.1, sm, x, 0.37, -5.6);
        });
        const rnd = rng(17);
        for (let i = 0; i < faders; i++) {
          rbox(face, 0.95, 0.55, 1.1, 0.2, std(0xd9dbe0, 0.4, 0.2, { key: 'lxCap' }), fx(i), 0.45, 2.6 + rnd() * 3.6);
          const c = new T.Color(cols[i % 4]).getHex();
          rbox(face, 1.4, 0.3, 0.75, 0.1, glow(c, 'key' + (i % 4), 0.35, 0.4), fx(i), 0.18, 1.1);
          rbox(face, 1.4, 0.3, 0.75, 0.1, std(0x3b3d44, 0.6, 0.1, { key: 'lxKey' }), fx(i), 0.18, 7.9);
        }
        rbox(face, 1.1, 0.6, 1.2, 0.2, std(0xd8503f, 0.4, 0.1, { key: 'lxGm' }), 12.2, 0.48, 3);
        for (let i = 0; i < 5; i++) cyl(face, 0.6, 0.68, 0.75, MAT.alu(), -11.4 + i * 3.4, 0.03, -1.6, 24);
        cyl(face, 1.55, 1.65, 0.6, dark(), 9.6, 0.03, 0.9, 32);
        cyl(face, 0.5, 0.5, 0.2, MAT.alu(), 10.4, 0.63, 0.9, 16);
      });
    },
  });

  /* ------------------------------------------------------------ truss and stands */

  // aluminium truss along x: 2" chords, lacing on every face, conical couplers
  function truss(g, L, s, tri) {
    const R = Math.max(1.5, s / 2 - 1.05), cy = s / 2;
    // chords as [z, y]
    const chords = tri ? [[-R, cy - R], [R, cy - R], [0, cy + R]] : [[-R, cy - R], [R, cy - R], [R, cy + R], [-R, cy + R]];
    const a = alu();
    chords.forEach(([z, y]) => {
      drum(g, 1, 1, Math.max(1, L - 1.6), a, 0, y, z, 'x', 12);
      [-1, 1].forEach((sx) => drum(g, sx > 0 ? 0.62 : 1.14, sx > 0 ? 1.14 : 0.62, 0.8, dark(), sx * (L / 2 - 0.4), y, z, 'x', 12));
    });
    const span = Math.max(1, L - 3);
    const n = Math.max(1, Math.round(span / s));
    const bay = span / n;
    chords.forEach((p, f) => {
      const q = chords[(f + 1) % chords.length];
      const at = (x, c) => [x, c[1], c[0]];
      for (let i = 0; i < n; i++) {
        const x0 = -span / 2 + i * bay, up = (i + f) % 2 === 0;
        rod(g, at(x0, up ? p : q), at(x0 + bay, up ? q : p), 0.36, a, 6);
      }
      [-span / 2, span / 2].forEach((x) => rod(g, at(x, p), at(x, q), 0.36, a, 6));
    });
  }

  S.define('lxtruss', {
    build(g, o, w, h, d) {
      truss(g, w, Math.max(5, Math.min(d, h)), !!o.tri);
    },
  });

  S.define('lxcorner', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        const R = 4.95, cy = 6, a = alu(), lo = cy - R, hi = cy + R;
        [lo, hi].forEach((y) => [-R, R].forEach((v) => {
          drum(s, 1, 1, R * 2, a, 0, y, v, 'x', 12);
          drum(s, 1, 1, R * 2, a, v, y, 0, 'z', 12);
        }));
        [-R, R].forEach((x) => [-R, R].forEach((z) => {
          drum(s, 1, 1, R * 2, a, x, cy, z, 'y', 12);
          [lo, hi].forEach((y) => sphere(s, 1.18, a, x, y, z, 12));
        }));
        [-R, R].forEach((v) => {
          rod(s, [-R, lo, v], [R, hi, v], 0.36, a, 6);
          rod(s, [v, lo, -R], [v, hi, R], 0.36, a, 6);
          rod(s, [-R, v + cy, -R], [R, v + cy, R], 0.36, a, 6);
        });
        [-1, 1].forEach((sx) => [-R, R].forEach((z) => [lo, hi].forEach((y) => {
          drum(s, sx > 0 ? 0.62 : 1.1, sx > 0 ? 1.1 : 0.62, 0.9, dark(), sx * (R + 1.2), y, z, 'x', 12);
          drum(s, sx > 0 ? 0.62 : 1.1, sx > 0 ? 1.1 : 0.62, 0.9, dark(), z, y, sx * (R + 1.2), 'z', 12);
        })));
      });
    },
  });

  S.define('lxcircle', {
    build(g, o, w, h, d) {
      const R1 = Math.max(14, Math.min(w, d) / 2 - 1), R2 = R1 - 10, lo = 1, hi = Math.max(8, h - 1), a = alu();
      [R1, R2].forEach((R) => [lo, hi].forEach((y) => {
        add(g, new T.TorusGeometry(R, 1, 8, 96), a, 0, y, 0).rotation.x = PI / 2;
      }));
      const n = 32;
      const P = (R, y, i) => [Math.cos((i / n) * PI * 2) * R, y, Math.sin((i / n) * PI * 2) * R];
      for (let i = 0; i < n; i++) {
        const up = i % 2 === 0;
        [R1, R2].forEach((R) => rod(g, P(R, up ? lo : hi, i), P(R, up ? hi : lo, i + 1), 0.36, a, 6));
        [lo, hi].forEach((y) => rod(g, P(up ? R1 : R2, y, i), P(up ? R2 : R1, y, i + 1), 0.36, a, 6));
      }
      // the four joins
      for (let q = 0; q < 4; q++) {
        const i = (q * n) / 4 + n / 8;
        [lo, hi].forEach((y) => rod(g, P(R1, y, i), P(R2, y, i), 0.5, dark(), 8));
        [R1, R2].forEach((R) => {
          rod(g, P(R, lo, i), P(R, hi, i), 0.5, dark(), 8);
          [lo, hi].forEach((y) => rod(g, P(R, y, i - 0.22), P(R, y, i + 0.22), 1.2, dark(), 10));
        });
      }
    },
  });

  S.define('lxtotem', {
    build(g, o, w, h, d) {
      fitted(g, w, h, d, (s) => {
        rbox(s, 30, 1, 30, 0.35, dark(), 0, 0.5, 0);
        [-12.5, 12.5].forEach((x) => [-12.5, 12.5].forEach((z) => cyl(s, 0.9, 0.9, 0.3, trim(), x, 1, z, 6)));
        const up = new T.Group();
        truss(up, 94, 12, false);
        up.rotation.z = PI / 2;
        up.position.set(6, 48, 0);
        s.add(up);
        // the open top: a diagonal across it, so it reads as truss from above
        rod(s, [-5, 94.5, -5], [5, 94.5, 5], 0.36, alu(), 6);
      });
    },
  });

  S.define('lxtbar', {
    build(g, o, w, h, d) {
      const n = o.heads || 4;
      fitted(g, w, h, d, (s) => {
        [30, 150, 270].forEach((deg) => {
          const x = Math.cos(rad(deg)) * 15, z = Math.sin(rad(deg)) * 15;
          rod(s, [x, 0.7, z], [0, 24, 0], 0.7, black(), 10);
          rod(s, [x * 0.55, 11, z * 0.55], [0, 9, 0], 0.36, black(), 8);
          cyl(s, 0.95, 1.1, 0.8, trim(), x, 0, z, 12);
        });
        cyl(s, 1.1, 1.1, 52, black(), 0, 8, 0, 20);
        cyl(s, 1.55, 1.55, 2.4, trim(), 0, 58.5, 0, 20);
        knob(s, 1.5, 59.7, 0, 0.9, 1);
        cyl(s, 0.75, 0.75, 27, MAT.chrome(), 0, 60, 0, 20);
        drum(s, 0.9, 0.9, 58, black(), 0, 87, 0, 'x', 16);
        rbox(s, 3.2, 3.2, 3, 0.6, trim(), 0, 87, 0);
        [-1, 1].forEach((sx) => sphere(s, 1.1, trim(), sx * 29, 87, 0, 12));
        const pitch = Math.min(15, 52 / Math.max(1, n));
        for (let i = 0; i < n; i++) {
          const x = -((n - 1) * pitch) / 2 + i * pitch;
          cyl(s, 0.4, 0.4, 1.4, black(), x, 87.6, 0, 8);
          const lamp = new T.Group();
          lamp.position.set(x, 88.8, 0);
          s.add(lamp);
          yoke(lamp, 4.4, 0, 4.9, 0.3, 1.2, black(), 0.55);
          const head = new T.Group();
          head.position.set(0, 4.9, 0);
          head.rotation.x = rad(10);
          lamp.add(head);
          ledHead(head);
          rod(s, [x, 91.5, -3.4], [x * 0.3, 84, -1.4], 0.16, trim(), 6);
        }
      });
    },
  });

  /* ------------------------------------------------------------ the venue rig */

  // A lamp hung under the rig truss. The group's origin is the lamp's pivot, 8"
  // under the truss chords; turn the group to pan and the 'head' to tilt (+z
  // is the way it shines).
  const protos = new Map();
  function rigLamp(colour) {
    let p = protos.get(colour);
    if (!p) {
      p = new T.Group();
      const m = black();
      box(p, 2.2, 2.4, 2.4, trim(), 0, 7.2, 0);
      box(p, 11.6, 0.6, 2, m, 0, 6, 0);
      [-1, 1].forEach((sx) => box(p, 0.55, 6.8, 2, m, sx * 5.4, 2.9, 0));
      const head = new T.Group();
      head.name = 'head';
      p.add(head);
      barrel(head, [[0.01, -6], [2.8, -5.7], [4.4, -4.4], [4.7, -3], [4.7, 4.2], [5.1, 4.4], [5.1, 5.4], [4.5, 5.45]], m, 0, 0, 0, 20);
      const c = new T.Color(colour);
      add(head, new T.CircleGeometry(4.5, 24), std(c.getHex(), 0.2, 0.1, { emissive: c.getHex(), emissiveIntensity: 0.9, key: 'lxRig' + c.getHexString() }), 0, 0, 5.2);
      p.traverse((o) => {
        if (o.isMesh) o.userData.shared = true;
      });
      protos.set(colour, p);
    }
    return p.clone();
  }
  SP.lighting = { rigLamp };
})();
