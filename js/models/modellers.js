/*
 * Amp modellers: the floor units and the 3U rack head guitarists plug into.
 * Sizes (W x D x H): Profiler Stage 470x260x85 mm, Profiler Player 145x166x68,
 * Profiler Rack 3U in a 4U case, Quad Cortex 290x191x48, Helix Floor 558x300x85,
 * HX Stomp 178x126x66, GT-1000 462x248x70, Tone Master Pro 371x262x96,
 * TONEX Pedal 176x142x55, AM4 254x160x75.
 * Original geometry and printing only; model names as plain text, no maker logos.
 *
 * Layouts are written as the player sees them: u runs left to right and v from
 * the far edge (screen) to the near edge (footswitches), both 0 to 1. A unit
 * faces its player, who stands upstage of it.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, add, box, cyl, sphere, torus, rbox, profileX, canvasTex, M, paintedPlate } = S.util;
  const PI = Math.PI;
  const FONT = 'Arial, Helvetica, sans-serif';

  /* ------------------------------------------------------ parts */

  // the painted top and its lit parts, drawn in inches from the far left corner
  function painter(c, k, glow) {
    const { w, d, ppi } = k;
    c.save();
    c.translate(c.canvas.width, c.canvas.height);
    c.rotate(PI);
    c.scale(ppi, ppi);
    const p = {
      glow,
      fill(col) { if (!glow) { c.fillStyle = col; c.fillRect(0, 0, w, d); } },
      // rect by its centre; lit ones also go on the glow layer
      rect(u, v, rw, rh, col, lit, r = 0) {
        if (glow && !lit) return;
        c.fillStyle = col;
        const x = u * w - rw / 2, y = v * d - rh / 2;
        if (r) { c.beginPath(); c.roundRect(x, y, rw, rh, r); c.fill(); } else c.fillRect(x, y, rw, rh);
      },
      line(u1, v1, u2, v2, col, lw, lit) {
        if (glow && !lit) return;
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(u1 * w, v1 * d);
        c.lineTo(u2 * w, v2 * d);
        c.stroke();
      },
      ring(u, v, r, col, lw, lit) {
        if (glow && !lit) return;
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.beginPath();
        c.arc(u * w, v * d, r, 0, PI * 2);
        c.stroke();
      },
      // text at (u, v), h inches tall
      text(u, v, str, h, col, o = {}) {
        if (glow && !o.lit) return;
        c.save();
        c.translate(u * w, v * d);
        c.scale(1 / ppi, 1 / ppi);
        c.font = `${o.weight || 700} ${Math.max(5, h * ppi)}px ${o.font || FONT}`;
        c.textAlign = o.align || 'center';
        c.textBaseline = 'middle';
        c.fillStyle = col;
        if (o.spacing && 'letterSpacing' in c) c.letterSpacing = o.spacing * ppi + 'px';
        c.fillText(str, 0, 0, o.max ? o.max * ppi : undefined);
        c.restore();
      },
      // brushed or grained finish
      grain(n, a) {
        if (glow) return;
        const r = S.util.rng(17);
        for (let i = 0; i < n; i++) {
          c.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * a})` : `rgba(0,0,0,${r() * a * 2})`;
          c.fillRect(r() * w, r() * d, 0.02 + r() * 0.3, 0.015);
        }
      },
    };
    return p;
  }

  // a knob standing on the top: black with a white pointer, or knurled silver
  function knob(k, u, v, r, style, ringCol) {
    const x = k.x(u), z = k.z(v), y = k.y(v), g = k.g, hh = r * (style === 'silver' ? 1.05 : 1.3);
    r *= k.s;
    if (ringCol != null) torus(g, r * 1.32, 0.045, std(ringCol, 0.3, 0, { emissive: ringCol, emissiveIntensity: 0.9, key: 'kring' + ringCol }), x, y + 0.04, z);
    const body = style === 'silver' ? std(0xd2d5da, 0.22, 0.95) : std(0x0c0c0e, 0.42, 0.15);
    cyl(g, r * 0.86, r, hh * k.s, body, x, y, z, style === 'silver' ? 48 : 24);
    cyl(g, r * 0.74, r * 0.74, 0.02, style === 'silver' ? std(0xa9adb4, 0.35, 0.9) : std(0x1c1c20, 0.3, 0.3), x, y + hh * k.s, z, 24);
    const tick = box(g, r * 0.14, 0.03, r * 0.62, std(style === 'silver' ? 0x1a1a1a : 0xf2f2f2, 0.6), x, y + hh * k.s + 0.035, z);
    // pointers sit at various settings, the same every time
    const a = ((u * 7.3 + v * 3.7) % 1) * 1.6 - 0.8;
    tick.rotation.y = a;
    tick.position.x += Math.sin(a) * r * 0.36;
    tick.position.z += Math.cos(a) * r * 0.36;
  }
  // a stomp switch: hex nut, barrel and domed cap, with an optional lit ring
  function stomp(k, u, v, ring) {
    const x = k.x(u), z = k.z(v), y = k.y(v), g = k.g, s = Math.min(1.1, k.s);
    if (ring != null) {
      torus(g, 0.5 * s, 0.09 * s, std(ring, 0.3, 0, { emissive: ring, emissiveIntensity: 0.85, key: 'sring' + ring }), x, y + 0.06, z);
    }
    const steel = std(0xdfe2e6, 0.18, 1);
    cyl(g, 0.34 * s, 0.34 * s, 0.14 * s, steel, x, y, z, 6);
    cyl(g, 0.2 * s, 0.22 * s, 0.34 * s, steel, x, y + 0.12 * s, z, 20);
    const cap = sphere(g, 0.26 * s, steel, x, y + 0.48 * s, z, 20);
    cap.scale.y = 0.5;
  }
  function led(k, u, v, col, r = 0.09) {
    const s = sphere(k.g, r * k.s, std(col, 0.3, 0, { emissive: col, emissiveIntensity: 1, key: 'mled' + col }), k.x(u), k.y(v) + 0.02, k.z(v), 10);
    s.scale.y = 0.55;
  }
  // a small push button, lit or not
  function button(k, u, v, bw, bd, col, lit) {
    const mat = std(col, 0.4, 0.05, lit ? { emissive: col, emissiveIntensity: 0.55, key: 'btnlit' + col } : { key: 'btn' + col });
    rbox(k.g, bw * k.s, 0.16, bd * k.s, 0.05, mat, k.x(u), k.y(v) + 0.06, k.z(v));
  }
  function roundButton(k, u, v, r, col, lit) {
    const mat = std(col, 0.35, 0.05, lit ? { emissive: col, emissiveIntensity: 0.6, key: 'rblit' + col } : { key: 'rb' + col });
    cyl(k.g, r * k.s, r * k.s, 0.14, mat, k.x(u), k.y(v), k.z(v), 20);
  }
  // the expression treadle: a rubber pad hinged near its heel
  function treadle(k, u0, u1, v0, v1) {
    const g = new T.Group();
    const tw = (u1 - u0) * k.w, td = (v1 - v0) * k.d;
    const vm = (v0 + v1) / 2;
    g.position.set(k.x((u0 + u1) / 2), k.y(vm) + 0.55, k.z(vm));
    g.rotation.x = -Math.atan2(k.y(v0) - k.y(v1), td) * 0.55;
    rbox(g, tw, 0.5, td, 0.18, std(0x1a1b1d, 0.55, 0.4), 0, 0, 0);
    rbox(g, tw * 0.9, 0.14, td * 0.95, 0.06, std(0x101011, 0.96, 0), 0, 0.3, 0);
    for (let i = 1; i < 14; i++) box(g, tw * 0.86, 0.05, td * 0.018, std(0x232326, 0.9, 0), 0, 0.39, -td * 0.47 + (i * td * 0.94) / 14);
    k.g.add(g);
    cyl(k.g, 0.22, 0.22, 0.5, std(0x0d0d0e, 0.6), k.x((u0 + u1) / 2), k.y(vm), k.z(vm), 16);
  }
  // sockets along the back, facing away from the player
  function jacks(k, list, frac = 0.5) {
    const y = k.y(0) * frac, z = k.d / 2;
    list.forEach(([u, kind]) => {
      const x = k.x(u);
      const r = kind === 'xlr' ? 0.42 : kind === 'iec' ? 0.45 : 0.24;
      if (kind === 'iec' || kind === 'usb') {
        box(k.g, kind === 'iec' ? 1 : 0.5, kind === 'iec' ? 0.7 : 0.4, 0.1, std(0x050505, 0.5), x, y, z + 0.03);
        return;
      }
      const ring = add(k.g, new T.CylinderGeometry(r * k.s, r * k.s, 0.12, 20), std(0xc4c8ce, 0.3, 0.9), x, y, z + 0.05);
      ring.rotation.x = PI / 2;
      const hole = add(k.g, new T.CylinderGeometry(r * 0.6 * k.s, r * 0.6 * k.s, 0.02, 16), std(0x050505, 0.6), x, y, z + 0.12);
      hole.rotation.x = PI / 2;
    });
  }

  // a unit's shell and painted top: top = [[v, height]] from far to near
  function shell(g, spec, key, w, d, h) {
    const sy = h / spec.h;
    const s = Math.min(w / spec.w, d / spec.d);
    const top = spec.top.map(([v, y]) => [v, y * sy]);
    const ppi = Math.min(90, 1100 / Math.max(w, d));
    const k = {
      g, w, d, s, ppi,
      x: (u) => w / 2 - u * w,
      z: (v) => d / 2 - v * d,
      y: (v) => {
        for (let i = 1; i < top.length; i++) if (v <= top[i][0]) {
          const [a, ya] = top[i - 1], [b, yb] = top[i];
          return ya + ((v - a) / (b - a || 1)) * (yb - ya);
        }
        return top[top.length - 1][1];
      },
    };
    const sides = std(spec.body, spec.rough ?? 0.45, spec.metal ?? 0.35, { key: 'mshell' + spec.body });
    const pts = [[d / 2, 0], ...top.map(([v, y]) => [k.z(v), y]), [-d / 2, 0]];
    profileX(g, [...pts, pts[0]], w, sides, 0.1);
    // the top, one strip per leg of the profile, painted as one sheet
    const pos = [], uv = [], idx = [];
    top.forEach(([v, y], i) => {
      pos.push(-w / 2 + 0.1, y + 0.012, k.z(v), w / 2 - 0.1, y + 0.012, k.z(v));
      uv.push(0.1 / w, v, 1 - 0.1 / w, v);
      if (i) {
        const a = (i - 1) * 2;
        idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const tkey = `modtop|${key}|${w.toFixed(2)}x${d.toFixed(2)}`;
    const tex = (glow) => canvasTex(tkey + (glow ? '|lit' : ''), Math.round(w * ppi), Math.round(d * ppi), (c) => {
      c.fillStyle = glow ? '#000000' : spec.face;
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      spec.draw(painter(c, k, glow), k);
    });
    const mat = M(tkey, () => new T.MeshStandardMaterial({ map: tex(false), emissive: 0xffffff, emissiveMap: tex(true), emissiveIntensity: 0.8, roughness: spec.rough ?? 0.45, metalness: spec.metal ?? 0.2 }));
    add(g, geo, mat);
    return k;
  }

  /* ------------------------------------------------------ the units */

  const UNITS = {};

  // Profiler Player: a squat wedge, two rows of silver knobs, three stomps
  UNITS.player = {
    w: 5.7, d: 6.5, h: 2.7, body: 0x17181a, face: '#18191b', metal: 0.25,
    top: [[0, 2.05], [0.06, 2.2], [0.63, 1.55], [0.66, 1.2], [1, 1.05]],
    draw(p) {
      p.grain(2600, 0.06);
      p.text(0.2, 0.065, 'PROFILER', 0.3, '#c9cbd0', { weight: 400, spacing: 0.04 });
      p.line(0.4, 0.065, 0.96, 0.065, '#c8202a', 0.035);
      [['FX 1', 0.14, 0.3], ['FX 2', 0.36, 0.3], ['KONE', 0.77, 0.34], ['MASTER VOL', 0.88, 0.27], ['GAIN', 0.12, 0.475], ['BASS', 0.31, 0.475], ['MIDDLE', 0.5, 0.475], ['TREBLE', 0.69, 0.475], ['RIG VOL', 0.89, 0.475]].forEach(([t, u, v]) => p.text(u, v, t, 0.15, '#d8d9dc'));
      [['BANK', 0.1], ['1', 0.26], ['2', 0.38], ['3', 0.5], ['4', 0.62], ['5', 0.75], ['TAP', 0.9]].forEach(([t, u]) => p.text(u, 0.605, t, 0.14, '#cfd0d4'));
      p.line(0.02, 0.648, 0.98, 0.648, '#c8202a', 0.05);
      [['1', 0.11, 0.7], ['2', 0.42, 0.87], ['3', 0.89, 0.7]].forEach(([t, u, v]) => p.text(u, v, t, 0.34, '#eceef0', { weight: 400 }));
      p.text(0.31, 0.76, 'INPUT', 0.15, '#c9cbd0');
      p.text(0.69, 0.76, 'TUNER', 0.15, '#c9cbd0');
    },
    parts(k) {
      knob(k, 0.14, 0.18, 0.34, 'silver', 0x1a56ff);
      knob(k, 0.36, 0.18, 0.34, 'silver');
      knob(k, 0.88, 0.14, 0.5, 'silver');
      knob(k, 0.12, 0.39, 0.34, 'silver', 0x22e06a);
      [0.31, 0.5, 0.69].forEach((u) => knob(k, u, 0.39, 0.34, 'silver'));
      knob(k, 0.89, 0.39, 0.34, 'silver', 0xc8202a);
      [[0.21, 0.29], [0.42, 0.29], [0.66, 0.26], [0.78, 0.26]].forEach(([u, v]) => roundButton(k, u, v, 0.2, 0xf4f5f7, true));
      [0.1, 0.26, 0.38, 0.5, 0.62].forEach((u) => button(k, u, 0.55, 0.52, 0.38, 0xdfe1e6, false));
      button(k, 0.75, 0.55, 0.52, 0.38, 0xfff3b0, true);
      button(k, 0.9, 0.55, 0.52, 0.38, 0xd8262e, true);
      stomp(k, 0.11, 0.82);
      stomp(k, 0.5, 0.86);
      stomp(k, 0.89, 0.82);
      [[0.04, 0.73], [0.2, 0.75], [0.82, 0.75], [0.96, 0.73]].forEach(([u, v]) => led(k, u, v, 0x2dffa0));
      led(k, 0.59, 0.82, 0xff8a1e);
      jacks(k, [[0.12, 'jack'], [0.3, 'jack'], [0.48, 'jack'], [0.64, 'jack'], [0.8, 'usb'], [0.92, 'usb']]);
    },
  };

  // Profiler Stage: the long floorboard with its pale green screen and three tiers
  UNITS.stage = {
    w: 18.5, d: 10.2, h: 3.35, body: 0x141517, face: '#16171a', metal: 0.3,
    top: [[0, 2.75], [0.04, 2.95], [0.53, 2.25], [0.56, 2.05], [0.71, 1.95], [0.73, 1.5], [1, 1.3]],
    draw(p) {
      p.grain(5200, 0.05);
      // rear socket legends
      ['INPUT', 'RETURN', 'SEND', 'MAIN OUT', 'MONITOR', 'PEDALS', 'MIDI', 'USB', 'POWER'].forEach((t, i) => p.text(0.06 + i * 0.11, 0.035, t, 0.16, '#9fa2a8'));
      // the screen
      p.rect(0.325, 0.24, 4.7, 2.5, '#0a0b0c', false, 0.1);
      p.rect(0.325, 0.24, 4.3, 2.15, '#bfe8b4', true, 0.04);
      p.text(0.325, 0.17, 'RIG', 0.26, '#20351f', { lit: true });
      p.text(0.325, 0.245, '1971 Brit Crunch', 0.48, '#15230f', { lit: true, max: 4 });
      ['Gate', 'Comp', 'Amp', 'Cab'].forEach((t, i) => p.text(0.235 + i * 0.06, 0.345, t, 0.2, '#20351f', { lit: true }));
      [['INPUT', 0.06, 0.34], ['OUTPUT', 0.06, 0.5], ['BROWSE', 0.155, 0.1], ['RIG', 0.14, 0.53], ['PERFORM', 0.5, 0.53]].forEach(([t, u, v]) => p.text(u, v, t, 0.18, '#c4c6cb'));
      p.text(0.74, 0.3, 'LOOPER', 0.26, '#f0f1f3');
      p.text(0.91, 0.3, 'TUNER', 0.26, '#f0f1f3');
      p.line(0.55, 0.36, 0.98, 0.36, '#5d6067', 0.04);
      ['A', 'B', 'C', 'D', 'X', 'MOD', 'AMP', 'CAB', 'EQ', 'DLY', 'REV', 'UP', 'DN', 'LOCK'].forEach((t, i) => p.text(0.57 + i * 0.029, 0.47, t, 0.13, '#b9bcc2'));
      p.text(0.88, 0.525, 'PROFILER', 0.34, '#aeb1b7', { weight: 400, spacing: 0.1 });
      // the raised strip with the effect switches
      p.rect(0.5, 0.635, 18.1, 1.45, '#35373c', false, 0.15);
      [0.066, 0.245, 0.41, 0.59, 0.76, 0.93].forEach((u, i) => p.text(u + 0.055, 0.64, ['I', 'II', 'III', 'IV', 'FX', 'B'][i], 0.3, '#d9dade'));
      ['1', '2', '3', '4', '5', 'TAP'].forEach((t, i) => p.text([0.066, 0.245, 0.41, 0.59, 0.76, 0.93][i] + 0.045, 0.79, t, t === 'TAP' ? 0.42 : 0.82, '#e9eaed', { weight: 400 }));
      p.line(0.02, 0.73, 0.98, 0.73, '#6a6d73', 0.05);
    },
    parts(k) {
      knob(k, 0.06, 0.26, 0.34, 'black');
      knob(k, 0.06, 0.43, 0.34, 'black');
      knob(k, 0.155, 0.42, 0.62, 'black', 0x22e0c0);
      knob(k, 0.5, 0.42, 0.62, 'black', 0x22e0c0);
      [0.235, 0.295, 0.355, 0.415].forEach((u) => knob(k, u, 0.46, 0.3, 'black'));
      knob(k, 0.74, 0.19, 0.38, 'black');
      knob(k, 0.91, 0.19, 0.38, 'black');
      [0.13, 0.17, 0.47, 0.51].forEach((u) => button(k, u, 0.16, 0.45, 0.3, 0xe9eaee, false));
      [0.13, 0.17, 0.47, 0.51].forEach((u) => button(k, u, 0.27, 0.45, 0.3, 0xe9eaee, false));
      for (let i = 0; i < 14; i++) button(k, 0.57 + i * 0.029, 0.42, 0.34, 0.34, i % 5 === 0 ? 0xfff3b0 : 0xe4e6ea, i % 5 === 0);
      button(k, 0.035, 0.12, 0.35, 0.35, 0xd8d9dd, false);
      [0.066, 0.245, 0.41, 0.59, 0.76, 0.93].forEach((u, i) => { stomp(k, u, 0.64); led(k, u + 0.03, 0.6, [0x2dffa0, 0xff3030, 0x2dffa0, 0x2dffa0, 0xff3030, 0xff3030][i]); });
      [0.066, 0.245, 0.41, 0.59, 0.76, 0.93].forEach((u, i) => { stomp(k, u, 0.9); if (i < 5) led(k, u, 0.775, i === 0 ? 0x2dffa0 : 0x2a2c30, 0.11); });
      jacks(k, [[0.05, 'jack'], [0.11, 'jack'], [0.17, 'jack'], [0.27, 'xlr'], [0.36, 'xlr'], [0.44, 'jack'], [0.5, 'jack'], [0.6, 'jack'], [0.68, 'jack'], [0.76, 'usb'], [0.9, 'iec']]);
    },
  };

  // Quad Cortex: a gunmetal slab, big screen, eleven footswitches
  UNITS.qc = {
    w: 11.4, d: 7.5, h: 1.9, body: 0x3e424a, face: '#41454d', metal: 0.55, rough: 0.4,
    top: [[0, 1.62], [0.025, 1.78], [0.975, 1.7], [1, 1.55]],
    draw(p) {
      p.grain(3200, 0.04);
      p.rect(0.5, 0.31, 6.2, 3.65, '#101216', false, 0.12);
      p.rect(0.5, 0.31, 5.9, 3.38, '#07090c', true);
      p.text(0.285, 0.1, '1A Set list', 0.24, '#ffffff', { lit: true, align: 'center' });
      p.text(0.6, 0.1, 'STOMP', 0.22, '#ffffff', { lit: true });
      const cells = [['#3fd4ea', 'EQ', 'A'], ['#e7565c', 'Brit 800', 'B'], ['#6db9ff', '1x12 Cab', 'C'], ['#56e3d0', 'Delay', 'D'], ['#e7565c', 'Flip Top', 'E'], ['#5d6cf0', 'Vibrato', 'F'], ['#dcb53a', 'Drive', 'G'], ['#c4f2f4', 'Filter', 'H']];
      cells.forEach(([col, name, l], i) => {
        const u = 0.5 + ((i % 4) - 1.5) * 0.128, v = i < 4 ? 0.225 : 0.42;
        p.rect(u, v, 1.38, 1.36, col, true, 0.06);
        p.text(u - 0.026, v - 0.04, '◼', 0.34, '#14161a', { lit: true });
        p.text(u + 0.036, v - 0.038, l, 0.34, '#14161a', { lit: true });
        p.text(u, v + 0.047, name, 0.24, '#14161a', { lit: true, max: 1.25 });
      });
      p.text(0.885, 0.085, 'QUAD CORTEX', 0.2, '#e3e5ea', { spacing: 0.02, max: 2.1 });
      p.text(0.1, 0.42, 'VOLUME', 0.19, '#d4d7dd', { weight: 400 });
      p.ring(0.1, 0.1, 0.1, '#d4d7dd', 0.03);
      'ABCD'.split('').forEach((l, i) => p.text([0.055, 0.27, 0.495, 0.715][i] + 0.052, 0.715, l, 0.4, '#e8eaee', { weight: 400 }));
      'EFGH'.split('').forEach((l, i) => p.text([0.055, 0.27, 0.495, 0.715][i] + 0.052, 0.945, l, 0.4, '#e8eaee', { weight: 400 }));
      p.line(0.845, 0.64, 0.845, 0.94, '#c8cbd2', 0.03);
      p.text(0.81, 0.79, 'MODE', 0.17, '#d4d7dd');
      p.text(0.885, 0.8, 'TEMPO', 0.17, '#d4d7dd');
    },
    parts(k) {
      knob(k, 0.1, 0.26, 0.72, 'black');
      torus(k.g, 0.72 * k.s, 0.07, std(0xb9bdc4, 0.25, 0.9), k.x(0.1), k.y(0.26) + 0.18, k.z(0.26));
      const cols = [0x35d6ff, 0xff5fb0, 0x35d6ff, 0x35d6ff, 0xff5fb0, 0x5a78ff, 0xc9e04a, 0x35d6ff];
      [0.055, 0.27, 0.495, 0.715].forEach((u, i) => {
        stomp(k, u, 0.72);
        stomp(k, u, 0.93);
        led(k, u, 0.635, cols[i], 0.11);
        led(k, u, 0.845, cols[i + 4], 0.11);
      });
      [0.3, 0.72, 0.93].forEach((v) => stomp(k, 0.945, v));
      led(k, 0.945, 0.635, 0x35d6ff, 0.08);
      jacks(k, [[0.08, 'jack'], [0.16, 'jack'], [0.26, 'xlr'], [0.36, 'jack'], [0.44, 'jack'], [0.54, 'xlr'], [0.64, 'jack'], [0.72, 'jack'], [0.82, 'usb'], [0.9, 'jack']], 0.55);
    },
  };

  // Helix Floor: black wedge, twelve switches with little screens, expression pedal
  UNITS.helix = {
    w: 22, d: 11.8, h: 3.35, body: 0x121315, face: '#141518', metal: 0.4,
    top: [[0, 2.6], [0.04, 2.9], [0.5, 2.3], [1, 1.45]],
    draw(p) {
      p.grain(6500, 0.06);
      p.rect(0.3, 0.2, 6.2, 3.7, '#07080a', false, 0.12);
      p.rect(0.3, 0.2, 5.8, 3.35, '#0b1018', true);
      p.text(0.3, 0.075, '01A  Big Stage', 0.34, '#ffffff', { lit: true });
      [0.15, 0.24].forEach((v, row) => {
        p.line(0.185, v, 0.415, v, '#7d8694', 0.05, true);
        ['#d8473f', '#e8a23a', '#3fb3e8', '#50d27a', '#a56be8'].forEach((col, i) => { if (row === 0 || i < 3) p.rect(0.205 + i * 0.048, v, 0.62, 0.55, col, true, 0.06); });
      });
      ['Gain', 'Bass', 'Mid', 'Treb', 'Pres', 'Vol'].forEach((t, i) => p.text(0.19 + i * 0.045, 0.33, t, 0.2, '#e8a23a', { lit: true }));
      p.text(0.08, 0.055, 'PRESET', 0.2, '#c5c7cc');
      p.text(0.64, 0.07, 'VOLUME', 0.22, '#c5c7cc');
      p.text(0.745, 0.07, 'PHONES', 0.22, '#c5c7cc');
      p.text(0.66, 0.37, 'HELIX', 0.52, '#c9cbd0', { weight: 400, spacing: 0.22 });
      const lab = [['BANK ▲', 'PREAMP 1', 'PREAMP 2', 'PITCH', 'LOOPER', 'MODE'], ['BANK ▼', 'DRIVE', 'DELAY', 'REVERB', 'MOD', 'TAP']];
      lab.forEach((row, r) => row.forEach((t, i) => {
        const u = [0.065, 0.19, 0.32, 0.45, 0.575, 0.7][i], v = r ? 0.79 : 0.53;
        p.rect(u, v, 2.05, 0.66, '#33427a', true, 0.05);
        p.text(u, v, t, 0.3, '#eef1ff', { lit: true, max: 1.9 });
      }));
      p.rect(0.885, 0.085, 3.6, 0.6, '#2a3566', true, 0.06);
      p.text(0.885, 0.085, 'EXP 1   EXP 2', 0.3, '#e8ecff', { lit: true });
    },
    parts(k) {
      knob(k, 0.075, 0.15, 0.42, 'black');
      [[0.05, 0.29], [0.1, 0.29], [0.05, 0.37], [0.1, 0.37], [0.47, 0.1], [0.52, 0.1], [0.47, 0.31], [0.52, 0.31]].forEach(([u, v]) => button(k, u, v, 0.7, 0.42, 0x25262a));
      knob(k, 0.495, 0.205, 0.45, 'black');
      knob(k, 0.63, 0.19, 0.78, 'black');
      knob(k, 0.745, 0.19, 0.5, 'black');
      [0.19, 0.235, 0.28, 0.325, 0.37, 0.415].forEach((u) => knob(k, u, 0.405, 0.3, 'black'));
      const rings = [[0x6a6e78, 0xff3b4e, 0xff4fa0, 0xe8ecf5, 0x3fb8ff, 0x6a6e78], [0x6a6e78, 0xf0e24a, 0x35e07a, 0xff8a2a, 0x6a6e78, 0xff3b4e]];
      [0.065, 0.19, 0.32, 0.45, 0.575, 0.7].forEach((u, i) => { stomp(k, u, 0.655, rings[0][i]); stomp(k, u, 0.915, rings[1][i]); });
      treadle(k, 0.79, 0.975, 0.16, 0.95);
      jacks(k, [[0.04, 'jack'], [0.09, 'jack'], [0.15, 'xlr'], [0.21, 'jack'], [0.26, 'jack'], [0.31, 'jack'], [0.38, 'xlr'], [0.45, 'xlr'], [0.51, 'jack'], [0.56, 'jack'], [0.63, 'usb'], [0.7, 'jack'], [0.8, 'jack'], [0.93, 'iec']], 0.45);
    },
  };

  // HX Stomp: the compact one, colour screen and three ringed switches
  UNITS.hx = {
    w: 7, d: 5, h: 2.6, body: 0x141518, face: '#17181b', metal: 0.5, rough: 0.35,
    top: [[0, 1.9], [0.05, 2.05], [0.62, 1.65], [0.66, 1.85], [0.96, 1.65], [1, 1.45]],
    draw(p) {
      p.grain(3000, 0.12);
      p.rect(0.255, 0.265, 2.9, 2.0, '#050506', false, 0.08);
      p.rect(0.255, 0.265, 2.65, 1.75, '#0b0d12', true);
      p.text(0.255, 0.13, '01A', 0.36, '#ffffff', { lit: true });
      p.text(0.255, 0.22, 'FX: Stereo Swirl', 0.3, '#ffffff', { lit: true, max: 2.4 });
      [['#f0a12a', 0.13], ['#35d07a', 0.255], ['#e8552f', 0.38]].forEach(([col, u]) => p.ring(u, 0.4, 0.2, col, 0.09, true));
      p.text(0.13, 0.33, 'Drive', 0.17, '#f0a12a', { lit: true });
      p.text(0.255, 0.33, 'Delay', 0.17, '#35d07a', { lit: true });
      p.text(0.38, 0.33, 'TAP', 0.17, '#e8552f', { lit: true });
      p.text(0.62, 0.075, 'VIEW / ACTION', 0.15, '#c7c9ce');
      p.text(0.62, 0.325, '◀ PAGE ▶', 0.16, '#c7c9ce');
      p.text(0.885, 0.085, 'VOLUME', 0.17, '#c7c9ce');
      p.text(0.79, 0.555, 'HX STOMP', 0.34, '#d6d8dc', { weight: 400, spacing: 0.04 });
      p.line(0.02, 0.64, 0.98, 0.64, '#3b3d42', 0.05);
    },
    parts(k) {
      [0.09, 0.25, 0.41].forEach((u) => knob(k, u, 0.55, 0.3, 'black'));
      knob(k, 0.62, 0.19, 0.34, 'black');
      knob(k, 0.62, 0.44, 0.34, 'black');
      knob(k, 0.885, 0.21, 0.34, 'black');
      [[0.53, 0.19], [0.71, 0.19], [0.53, 0.44], [0.71, 0.44]].forEach(([u, v]) => button(k, u, v, 0.6, 0.34, 0x26272b));
      stomp(k, 0.1, 0.83, 0xd8806a);
      stomp(k, 0.5, 0.83, 0x35e88a);
      stomp(k, 0.9, 0.83, 0xff3b56);
      jacks(k, [[0.14, 'jack'], [0.3, 'jack'], [0.46, 'jack'], [0.62, 'jack'], [0.78, 'usb'], [0.9, 'jack']], 0.45);
    },
  };

  // GT-1000: blue screen, two rows of five and a long expression pedal
  UNITS.gt1000 = {
    w: 18.2, d: 9.8, h: 2.75, body: 0x111214, face: '#131417', metal: 0.3,
    top: [[0, 2.45], [0.05, 2.7], [0.5, 2.1], [1, 1.4]],
    draw(p) {
      p.grain(5200, 0.05);
      p.text(0.14, 0.055, 'GT-1000', 0.52, '#f1f2f4', { weight: 700, spacing: 0.05 });
      p.text(0.35, 0.055, 'GUITAR EFFECTS PROCESSOR', 0.2, '#b9bcc3', { max: 3.6 });
      p.rect(0.245, 0.235, 6.6, 2.55, '#05060a', false, 0.1);
      p.rect(0.245, 0.235, 6.2, 2.25, '#2b55d6', true);
      p.text(0.19, 0.235, 'U01-4', 1.25, '#ffffff', { lit: true });
      p.text(0.36, 0.2, 'MODERN', 0.34, '#ffffff', { lit: true });
      p.text(0.36, 0.27, '1.0 CL', 0.34, '#ffffff', { lit: true });
      p.text(0.6, 0.065, 'A I R D', 0.3, '#c9ccd2', { weight: 400 });
      [['EFFECT', 0.5, 0.14], ['MENU', 0.565, 0.14], ['EXIT', 0.5, 0.27], ['WRITE', 0.565, 0.27], ['◀ PAGE ▶', 0.535, 0.38], ['OUTPUT', 0.65, 0.095]].forEach(([t, u, v]) => p.text(u, v, t, 0.18, '#c5c7cc'));
      const u5 = [0.07, 0.215, 0.36, 0.505, 0.65];
      ['BANK ▼', 'BANK ▲', 'CTL 1', 'CTL 2', 'TUNER'].forEach((t, i) => p.text(u5[i], 0.72, t, 0.22, '#d8dade'));
      ['1', '2', '3', '4', '5'].forEach((t, i) => p.text(u5[i], 0.965, t, 0.22, '#d8dade'));
      u5.forEach((u, i) => p.rect(u, 0.55, 1.5, 0.14, i === 2 ? '#3ee06a' : '#2b8cff', i < 4));
      p.rect(0.505, 0.8, 1.5, 0.14, '#2b8cff', true);
    },
    parts(k) {
      [0.085, 0.145, 0.205, 0.265, 0.325, 0.385].forEach((u) => knob(k, u, 0.44, 0.34, 'black'));
      [[0.5, 0.185], [0.565, 0.185], [0.5, 0.315], [0.565, 0.315], [0.515, 0.43], [0.555, 0.43]].forEach(([u, v]) => button(k, u, v, 0.66, 0.4, 0x2b2c30));
      knob(k, 0.65, 0.2, 0.42, 'black');
      [0.07, 0.215, 0.36, 0.505, 0.65].forEach((u) => { stomp(k, u, 0.63); stomp(k, u, 0.88); });
      treadle(k, 0.765, 0.975, 0.07, 0.95);
      jacks(k, [[0.05, 'jack'], [0.11, 'jack'], [0.17, 'jack'], [0.23, 'jack'], [0.3, 'jack'], [0.37, 'xlr'], [0.44, 'xlr'], [0.52, 'jack'], [0.6, 'jack'], [0.68, 'usb'], [0.76, 'jack'], [0.9, 'jack']], 0.45);
    },
  };

  // Tone Master Pro: graphite wedge, wide screen, ten switches with scribble strips
  UNITS.tmpro = {
    w: 14.6, d: 10.3, h: 3.8, body: 0x26282c, face: '#2b2d31', metal: 0.35, rough: 0.5,
    top: [[0, 3.1], [0.05, 3.3], [0.45, 2.7], [1, 1.45]],
    draw(p) {
      p.grain(9000, 0.1);
      p.rect(0.5, 0.228, 14.0, 4.35, '#0b0c0e', false, 0.3);
      p.rect(0.5, 0.225, 6.8, 3.6, '#10202e', true, 0.06);
      p.text(0.5, 0.085, 'Ice Cold Shot', 0.34, '#ffffff', { lit: true });
      p.line(0.29, 0.22, 0.71, 0.22, '#6f8aa5', 0.05, true);
      [['#1a1c20', 0.33], ['#2bb8c8', 0.39], ['#3fbf5c', 0.45], ['#c9ccd2', 0.53], ['#e8e2d0', 0.6], ['#2a2d33', 0.66]].forEach(([col, u]) => p.rect(u, 0.22, 0.6, 0.95, col, true, 0.06));
      ['Edit Preset', 'Manage', 'Preset Info', 'Add Block', 'Tap'].forEach((t, i) => p.text(0.33 + i * 0.085, 0.355, t, 0.17, '#cfd8e2', { lit: true, max: 1.15 }));
      p.text(0.87, 0.07, 'Tone Master Pro', 0.34, '#eceef1', { weight: 400, max: 3, font: 'Georgia, serif' });
      p.text(0.125, 0.345, 'PRESET', 0.2, '#c5c7cc');
      p.text(0.875, 0.365, 'MASTER', 0.2, '#c5c7cc');
      const strips = [['', 0.07, 0.505], ['', 0.07, 0.755], ['FUZZ', 0.265, 0.52], ['GREENBOX', 0.47, 0.52], ['TREMOLO', 0.675, 0.52], ['VIBE', 0.265, 0.77], ['SUPER REV', 0.47, 0.77], ['TREMOLO', 0.675, 0.77], ['FS MODE', 0.905, 0.505], ['TAP 120', 0.905, 0.755]];
      strips.forEach(([t, u, v]) => {
        p.rect(u, v, 1.75, 0.6, '#24262c', false, 0.06);
        p.rect(u, v, 1.6, 0.46, t ? '#3b3650' : '#3a3428', true, 0.03);
        if (t) p.text(u, v, t, 0.26, '#f2efff', { lit: true, max: 1.5 });
      });
    },
    parts(k) {
      [[0.12, 0.2], [0.875, 0.23]].forEach(([u, v]) => {
        knob(k, u, v, 0.66, 'silver');
        cyl(k.g, 0.44 * k.s, 0.44 * k.s, 0.05, std(0x0e0f11, 0.25, 0.2), k.x(u), k.y(v) + 0.66 * 1.05 * k.s, k.z(v), 32);
      });
      [[0.07, 0.62], [0.07, 0.875], [0.905, 0.62]].forEach(([u, v]) => stomp(k, u, v, 0x9aa0aa));
      [[0.265, 0.64], [0.47, 0.64], [0.675, 0.64], [0.265, 0.895], [0.47, 0.895], [0.675, 0.895]].forEach(([u, v]) => stomp(k, u, v, 0xffa01e));
      stomp(k, 0.905, 0.875, 0x2ac8ff);
      jacks(k, [[0.08, 'xlr'], [0.16, 'jack'], [0.22, 'jack'], [0.28, 'jack'], [0.34, 'jack'], [0.42, 'xlr'], [0.5, 'xlr'], [0.58, 'jack'], [0.64, 'jack'], [0.72, 'jack'], [0.8, 'usb'], [0.92, 'iec']], 0.45);
    },
  };

  // TONEX Pedal: orange dot display, a row of knobs, three switches
  UNITS.tonex = {
    w: 6.9, d: 5.6, h: 2.2, body: 0x17181b, face: '#191a1d', metal: 0.35,
    top: [[0, 1.45], [0.03, 1.6], [0.97, 1.55], [1, 1.4]],
    draw(p) {
      p.grain(2200, 0.05);
      p.line(0.02, 0.6, 0.3, 0.76, 'rgba(255,255,255,0.08)', 0.04);
      p.line(0.98, 0.6, 0.7, 0.76, 'rgba(255,255,255,0.08)', 0.04);
      p.rect(0.5, 0.225, 4.3, 1.2, '#050505', false, 0.08);
      p.text(0.5, 0.21, 'BRIT 800', 0.74, '#ff8a1e', { lit: true, font: 'Consolas, "Courier New", monospace', max: 3.9 });
      p.text(0.32, 0.305, 'AMP', 0.16, '#ff8a1e', { lit: true });
      p.text(0.5, 0.305, 'ALT', 0.16, '#3ee06a', { lit: true });
      p.text(0.68, 0.305, 'CAB', 0.16, '#ff8a1e', { lit: true });
      p.text(0.09, 0.06, 'MODEL', 0.16, '#e5e6e9');
      p.text(0.91, 0.06, 'PRESET', 0.16, '#e5e6e9');
      ['PARAM', 'GAIN', 'BASS', 'MID', 'TREBLE', 'VOL'].forEach((t, i) => p.text(0.09 + i * 0.164, 0.385, t, 0.16, '#e5e6e9', { max: 0.95 }));
      p.text(0.5, 0.705, 'TONEX', 0.66, '#dfe3ea', { weight: 700, spacing: 0.06 });
      p.text(0.13, 0.965, 'A', 0.26, '#e5e6e9');
      p.text(0.5, 0.965, 'B', 0.26, '#e5e6e9');
      p.text(0.87, 0.965, 'C', 0.26, '#e5e6e9');
    },
    parts(k) {
      knob(k, 0.09, 0.195, 0.3, 'black');
      knob(k, 0.91, 0.195, 0.3, 'black');
      for (let i = 0; i < 6; i++) knob(k, 0.09 + i * 0.164, 0.51, 0.3, 'black');
      [0.13, 0.5, 0.87].forEach((u, i) => { stomp(k, u, 0.845); led(k, u, 0.745, i ? 0x333333 : 0x2dff7a, 0.08); });
      // vent slots glow along the sides
      [-1, 1].forEach((side) => { for (let i = 0; i < 7; i++) box(k.g, 0.06, 0.55, 0.14, std(0xc8381c, 0.6, 0, { emissive: 0xc8381c, emissiveIntensity: 0.5, key: 'vent' }), side * (k.w / 2 + 0.01), k.y(0.5) * 0.55, -k.d * 0.2 + i * k.d * 0.075); });
      jacks(k, [[0.1, 'jack'], [0.25, 'jack'], [0.37, 'jack'], [0.51, 'jack'], [0.65, 'jack'], [0.77, 'usb'], [0.9, 'jack']]);
    },
  };

  // AM4: brushed black, colour screen, four switches on the front step
  UNITS.am4 = {
    w: 10, d: 6.3, h: 3, body: 0x121214, face: '#151518', metal: 0.45, rough: 0.4,
    top: [[0, 2.3], [0.05, 2.5], [0.58, 1.95], [0.61, 1.45], [0.96, 1.35], [1, 1.2]],
    draw(p) {
      p.grain(7000, 0.11);
      p.rect(0.43, 0.26, 4.2, 2.45, '#050506', false, 0.1);
      p.rect(0.43, 0.26, 3.95, 2.2, '#101a30', true);
      p.text(0.43, 0.12, 'A1: AM4 Gig Rig', 0.28, '#f3e23a', { lit: true, max: 3.6 });
      p.text(0.43, 0.19, 'S1: Clean Double', 0.28, '#ffffff', { lit: true, max: 3.6 });
      [['DRV', '#a0352e'], ['AMP', '#8a9a4a'], ['DLY', '#2b7ad0'], ['REV', '#6a55c8']].forEach(([t, col], i) => {
        p.rect(0.29 + i * 0.094, 0.32, 0.86, 1.0, col, true, 0.08);
        p.text(0.29 + i * 0.094, 0.335, t, 0.3, '#ffffff', { lit: true });
      });
      p.text(0.09, 0.45, 'LEVEL', 0.2, '#e6e7ea');
      [['A', 0.27], ['B', 0.36], ['C', 0.45], ['D', 0.54], ['SELECT', 0.72]].forEach(([t, u]) => p.text(u, 0.445, t, 0.2, '#e6e7ea'));
      [['HOME', 0.695, 0.07], ['SAVE', 0.79, 0.07], ['◀PAGE', 0.695, 0.2], ['PAGE▶', 0.79, 0.2], ['ENTER', 0.695, 0.33], ['EXIT', 0.79, 0.33]].forEach(([t, u, v]) => p.text(u, v, t, 0.17, '#e6e7ea', { max: 0.85 }));
      p.text(0.915, 0.16, 'AM4', 0.55, '#f2f3f5', { max: 1.5 });
      p.text(0.915, 0.255, 'AMP MODELER', 0.17, '#f2f3f5', { max: 1.5 });
      const us = [0.085, 0.36, 0.64, 0.915];
      us.forEach((u, i) => { p.text(u, 0.66, String(i + 1), 0.4, '#f2f3f5'); p.rect(u, 0.735, 1.4, 0.14, '#35e88a', true); });
    },
    parts(k) {
      knob(k, 0.09, 0.32, 0.4, 'black');
      [0.27, 0.36, 0.45, 0.54].forEach((u) => knob(k, u, 0.53, 0.3, 'black'));
      knob(k, 0.72, 0.53, 0.34, 'black');
      [[0.695, 0.125], [0.79, 0.125], [0.695, 0.255], [0.79, 0.255], [0.695, 0.385], [0.79, 0.385]].forEach(([u, v]) => button(k, u, v, 0.55, 0.34, 0x25262a));
      [0.085, 0.36, 0.64, 0.915].forEach((u) => stomp(k, u, 0.855));
      jacks(k, [[0.1, 'jack'], [0.22, 'jack'], [0.32, 'jack'], [0.44, 'jack'], [0.54, 'jack'], [0.66, 'jack'], [0.78, 'usb'], [0.9, 'jack']], 0.45);
    },
  };

  // any floor modeller: screen, two rows of ringed switches and a treadle
  UNITS.generic = {
    w: 21, d: 11, h: 4, body: 0x151517, face: '#18191c', metal: 0.3,
    top: [[0, 2.9], [0.05, 3.1], [0.5, 2.5], [1, 1.6]],
    draw(p) {
      p.grain(5000, 0.05);
      p.rect(0.36, 0.22, 6.4, 3.2, '#06070a', false, 0.12);
      p.rect(0.36, 0.22, 6, 2.9, '#12365c', true);
      p.text(0.36, 0.13, 'CRUNCH LEAD', 0.55, '#ffffff', { lit: true });
      ['#d8473f', '#e8a23a', '#3fb3e8', '#50d27a'].forEach((col, i) => p.rect(0.27 + i * 0.06, 0.27, 0.9, 0.8, col, true, 0.08));
      p.text(0.36, 0.05, 'AMP MODELLER', 0.3, '#c9ccd2', { spacing: 0.1 });
      ['A', 'B', 'C', 'D', 'BANK ▲'].forEach((t, i) => p.text(0.08 + i * 0.155, 0.53, t, 0.34, '#dadce0'));
      ['1', '2', '3', '4', 'BANK ▼'].forEach((t, i) => p.text(0.08 + i * 0.155, 0.78, t, 0.34, '#dadce0'));
    },
    parts(k) {
      knob(k, 0.09, 0.22, 0.55, 'black');
      knob(k, 0.63, 0.22, 0.55, 'black');
      [0.12, 0.18, 0.24, 0.3, 0.36, 0.42].forEach((u) => knob(k, u + 0.09, 0.43, 0.3, 'black'));
      [0.08, 0.235, 0.39, 0.545, 0.7].forEach((u, i) => {
        stomp(k, u, 0.63, [0xe0393f, 0xf0a12a, 0x35d07a, 0x35b8ff, 0x8a8f98][i]);
        stomp(k, u, 0.89, [0xa56be8, 0xe9e7e1, 0x35d07a, 0xf0a12a, 0x8a8f98][i]);
      });
      treadle(k, 0.78, 0.97, 0.08, 0.95);
      jacks(k, [[0.06, 'jack'], [0.14, 'jack'], [0.24, 'xlr'], [0.34, 'xlr'], [0.44, 'jack'], [0.54, 'jack'], [0.66, 'usb'], [0.9, 'iec']], 0.45);
    },
  };

  /* ------------------------------------------- the rack head in its case */

  // the front panel of the 3U rack head, seen from the front (x to the right)
  function rackFront(c, ppi, glow) {
    const W = 19, H = 5.22;
    c.scale(ppi, ppi);
    const fill = (x, y, w, h, col, lit, r = 0) => {
      if (glow && !lit) return;
      c.fillStyle = col;
      if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h);
    };
    const text = (x, y, s, h, col, lit, max) => {
      if (glow && !lit) return;
      c.save();
      c.translate(x, y);
      c.scale(1 / ppi, 1 / ppi);
      c.font = `700 ${h * ppi}px ${FONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = col;
      c.fillText(s, 0, 0, max ? max * ppi : undefined);
      c.restore();
    };
    fill(0, 0, W, H, glow ? '#000' : '#111214', true);
    // rack ears with their slots
    [0.3, W - 0.3].forEach((x) => [0.45, H - 0.45].forEach((y) => fill(x - 0.16, y - 0.11, 0.32, 0.22, '#020202', false, 0.1)));
    // the teal bands behind the effect slots
    fill(3.2, 0.42, 4.6, 0.78, '#14443f');
    fill(10.3, 0.42, 4.3, 0.78, '#14443f');
    ['A', 'B', 'C', 'D'].forEach((t, i) => text(3.75 + i * 1.12, 0.24, t, 0.2, '#e8f2f0'));
    text(9.1, 0.24, 'AMPLIFIER   EQ   CABINET', 0.19, '#e8f2f0', false, 2.9);
    ['X', 'MOD', 'DLY', 'REV'].forEach((t, i) => text(10.9 + i * 1.08, 0.24, t, 0.2, '#e8f2f0'));
    // the screen
    fill(5.2, 2.0, 6.2, 2.0, '#030405', false, 0.08);
    fill(5.4, 2.15, 5.8, 1.7, '#8fe6d8', true, 0.04);
    text(8.3, 2.55, '1962 Electra', 0.55, '#0c2a26', true, 5.4);
    text(8.3, 3.15, 'Crunch · Vintage', 0.32, '#0c2a26', true);
    ['Gain', 'Bass', 'Mid', 'Presence'].forEach((t, i) => text(6.15 + i * 1.45, 3.65, t, 0.22, '#0c2a26', true));
    text(1.6, 0.28, 'TUNER', 0.2, '#d8dadd');
    text(2.55, 1.0, 'BROWSER', 0.2, '#d8dadd');
    text(1.55, 3.65, 'USB', 0.2, '#d8dadd');
    text(1.55, 4.95, 'HEADPHONES', 0.19, '#d8dadd', false, 1.4);
    text(16.6, 2.65, 'PROFILER', 0.46, '#f0f2f4', false, 3);
    text(16.6, 3.05, 'PROFILING AMPLIFIER', 0.17, '#cdd0d4', false, 2.8);
    text(16.6, 0.3, 'DELAY / REVERB', 0.18, '#d8dadd', false, 2.6);
    text(15.2, 3.45, 'VOLUME', 0.2, '#d8dadd');
    text(17.8, 4.85, 'INPUT', 0.2, '#d8dadd');
    text(17.8, 3.35, 'TAP', 0.2, '#d8dadd');
  }

  function rackCase(g, w, d, h) {
    const sx = w / 21, sy = h / 8.6, sz = d / 13;
    const shellMat = std(0x1c1d20, 0.6, 0.1, { key: 'rackShell' });
    const alu = std(0xc3c7cd, 0.32, 0.9);
    const foot = 0.5 * sy, H = h - foot, t = 0.85 * sx;
    const front = -d / 2;
    // top, bottom, sides and back; the front lid is off
    box(g, w - 0.2, 0.75 * sy, d - 0.1, shellMat, 0, foot + H - 0.4 * sy, 0);
    box(g, w - 0.2, 0.75 * sy, d - 0.1, shellMat, 0, foot + 0.4 * sy, 0);
    [-1, 1].forEach((s) => box(g, t, H - 0.2, d - 0.1, shellMat, s * (w / 2 - t / 2 - 0.05), foot + H / 2, 0));
    box(g, w - t * 2, H - 1.4 * sy, 0.3, std(0x090909, 0.9, 0), 0, foot + H / 2, d / 2 - 1.4 * sz);
    // aluminium edges and ball corners
    const e = 0.34;
    [foot + e / 2, foot + H - e / 2].forEach((y) => {
      [front + e / 2, d / 2 - e / 2].forEach((z) => box(g, w, e, e, alu, 0, y, z));
      [-w / 2 + e / 2, w / 2 - e / 2].forEach((x) => box(g, e, e, d, alu, x, y, 0));
    });
    [-w / 2 + e / 2, w / 2 - e / 2].forEach((x) => [front + e / 2, d / 2 - e / 2].forEach((z) => {
      box(g, e, H, e, alu, x, foot + H / 2, z);
      [foot + 0.3, foot + H - 0.3].forEach((y) => sphere(g, 0.36, alu, x + Math.sign(x) * -0.06, y, z + Math.sign(z) * -0.06, 14));
    }));
    // recessed handles on the sides
    [-1, 1].forEach((s) => {
      box(g, 0.08, 2.3 * sy, 4.2 * sz, alu, s * (w / 2 + 0.01), foot + H * 0.55, 0);
      box(g, 0.1, 1.7 * sy, 3.5 * sz, std(0x0b0b0c, 0.8), s * (w / 2 + 0.04), foot + H * 0.55, 0);
      box(g, 0.22, 0.42 * sy, 2.4 * sz, MAT.black(), s * (w / 2 + 0.09), foot + H * 0.55, 0);
    });
    [[-0.4, -0.38], [0.4, -0.38], [-0.4, 0.38], [0.4, 0.38]].forEach(([fx, fz]) => cyl(g, 0.55, 0.45, foot, MAT.rubber(), fx * w, 0, fz * d, 20));
    // rivets along the lid's edges and the catches the front lid clips to
    for (let i = 1; i < 8; i++) [front + 0.75, d / 2 - 0.75].forEach((z) => sphere(g, 0.13, alu, -w / 2 + (i * w) / 8, h - 0.02, z, 8));
    [-0.3, 0.3].forEach((fx) => {
      box(g, 1.7 * sx, 0.1, 1.1 * sz, std(0x8d929a, 0.3, 0.9), fx * w, h + 0.02, front + 1.1 * sz);
      box(g, 0.9 * sx, 0.14, 0.45 * sz, std(0x2a2c30, 0.5, 0.6), fx * w, h + 0.03, front + 1.1 * sz);
    });
    // rack rails, the head (3U) and a vented 1U panel under it
    const uw = 19 * sx, uh = 5.22 * sy, oneU = 1.74 * sy;
    const zf = front + 0.75 * sz;
    const yb = foot + 0.78 * sy;
    box(g, uw, oneU - 0.06, 0.3, std(0x141517, 0.55, 0.4, { key: 'blank1u' }), 0, yb + oneU / 2, zf + 0.15);
    for (let i = 0; i < 22; i++) box(g, 0.34 * sx, oneU * 0.6, 0.02, std(0x020202, 0.9), (-6.3 + i * 0.6) * sx, yb + oneU / 2, zf - 0.005);
    [-1, 1].forEach((s) => [0.45, -0.45].forEach((v) => {
      const bolt = add(g, new T.CylinderGeometry(0.16, 0.16, 0.14, 12), alu, s * (uw / 2 - 0.3 * sx), yb + oneU / 2 + v * oneU * 0.6, zf - 0.06);
      bolt.rotation.x = PI / 2;
    }));
    const unitY = yb + oneU + uh / 2 + 0.05;
    box(g, uw - 0.02, uh, 0.3, std(0x111214, 0.5, 0.4, { key: 'headFace' }), 0, unitY, zf + 0.16);
    box(g, (17.3 * sx), uh - 0.3, d - 2.6 * sz, std(0x17181a, 0.6, 0.3, { key: 'headBody' }), 0, unitY, zf + (d - 2.6 * sz) / 2 + 0.3);
    const ppi = 64;
    const tex = (glow) => canvasTex('rackfront' + (glow ? '|lit' : ''), Math.round(19 * ppi), Math.round(5.22 * ppi), (c) => rackFront(c, ppi, glow));
    const faceMat = M('rackfront', () => new T.MeshStandardMaterial({ map: tex(false), emissive: 0xffffff, emissiveMap: tex(true), emissiveIntensity: 0.8, roughness: 0.45, metalness: 0.25 }));
    const face = add(g, new T.PlaneGeometry(uw, uh), faceMat, 0, unitY, zf - 0.001);
    face.rotation.y = PI;
    // controls stand proud of the face; x, y are inches from its top left as you look at it
    const at = (x, y) => [uw / 2 - x * sx, unitY + uh / 2 - y * sy];
    const dial = (x, y, r, col, rough, metal) => {
      const [px, py] = at(x, y);
      const m = add(g, new T.CylinderGeometry(r * sx * 0.86, r * sx, 0.55, 24), std(col, rough, metal), px, py, zf - 0.28);
      m.rotation.x = -PI / 2;
      box(g, 0.05, r * sx * 0.9, 0.03, std(col > 0x888888 ? 0x1a1a1a : 0xf2f2f2, 0.6), px, py + r * sx * 0.45, zf - 0.57);
    };
    const key = (x, y, kw, kh, col, lit) => {
      const [px, py] = at(x, y);
      box(g, kw * sx, kh * sy, 0.14, std(col, 0.4, 0.05, lit ? { emissive: col, emissiveIntensity: 0.55, key: 'rk' + col } : { key: 'rk' + col }), px, py, zf - 0.07);
    };
    // chicken-head selector, USB and headphones
    const [sxp, syp] = at(1.6, 1.25);
    const sel = add(g, new T.CylinderGeometry(0.62 * sx, 0.7 * sx, 0.5, 28), std(0x0c0c0e, 0.4), sxp, syp, zf - 0.25);
    sel.rotation.x = -PI / 2;
    const beak = box(g, 0.26 * sx, 1.15 * sy, 0.28, std(0x101013, 0.35), sxp - 0.2 * sx, syp + 0.2 * sy, zf - 0.6);
    beak.rotation.z = 0.6;
    key(1.55, 3.95, 0.62, 0.3, 0x0a0a0a);
    const [hx, hy] = at(1.55, 4.45);
    const hp = add(g, new T.CylinderGeometry(0.3 * sx, 0.3 * sx, 0.14, 20), alu, hx, hy, zf - 0.07);
    hp.rotation.x = PI / 2;
    for (let i = 0; i < 4; i++) { key(3.75 + i * 1.12, 0.66, 0.6, 0.34, 0xeaecef, false); key(3.75 + i * 1.12, 1.02, 0.16, 0.12, 0x35e8a0, true); }
    [8.15, 8.75, 9.35, 9.95].forEach((x) => key(x, 0.78, 0.45, 0.34, 0xeaecef, false));
    for (let i = 0; i < 4; i++) { key(10.9 + i * 1.08, 0.66, 0.6, 0.34, 0xeaecef, false); key(10.9 + i * 1.08, 1.02, 0.16, 0.12, i % 2 ? 0x35e8a0 : 0x2a2d30, i % 2); }
    for (let i = 0; i < 9; i++) key(3.6 + i * 1.22, 1.6, 0.42, 0.28, 0xdfe1e5, false);
    dial(2.75, 1.65, 0.34, 0xc9ccd2, 0.25, 0.9);
    dial(3.55, 2.95, 0.55, 0xc9ccd2, 0.25, 0.9);
    dial(14.3, 1.7, 0.34, 0xc9ccd2, 0.25, 0.9);
    [2.5, 3.1, 3.7].forEach((y) => [4.55, 11.9, 12.7, 13.5].forEach((x) => key(x, y, 0.45, 0.28, 0xdfe1e5, false)));
    [6.15, 7.6, 9.05, 10.5].forEach((x) => dial(x, 4.5, 0.46, 0xc9ccd2, 0.25, 0.9));
    [[15.9, 0.95], [17.3, 0.95], [15.9, 1.85], [17.3, 1.85]].forEach(([x, y]) => dial(x, y, 0.36, 0xc9ccd2, 0.25, 0.9));
    dial(15.2, 4.2, 0.55, 0xc9ccd2, 0.25, 0.9);
    [[16.55, 3.85], [16.55, 4.75], [16.1, 4.3], [17.0, 4.3], [16.55, 4.3]].forEach(([x, y]) => key(x, y, 0.36, 0.34, 0xeaecef, false));
    key(17.8, 3.8, 0.55, 0.42, 0xeaecef, false);
    const [jx, jy] = at(17.8, 4.4);
    const jack = add(g, new T.CylinderGeometry(0.32 * sx, 0.32 * sx, 0.16, 20), alu, jx, jy, zf - 0.08);
    jack.rotation.x = PI / 2;
    const hole = add(g, new T.CylinderGeometry(0.17 * sx, 0.17 * sx, 0.02, 16), std(0x050505, 0.6), jx, jy, zf - 0.17);
    hole.rotation.x = PI / 2;
    // a strip of tape on the lid, so it reads from above
    paintedPlate(g, 9 * sx, 2.1 * sz, 'racktape', 40, (c, cw, ch) => {
      c.translate(cw, ch);
      c.rotate(PI);
      c.fillStyle = '#e9e6da';
      c.fillRect(0, 0, cw, ch);
      c.fillStyle = 'rgba(0,0,0,0.05)';
      for (let x = 0; x < cw; x += 7) c.fillRect(x, 0, 2, ch);
      c.fillStyle = '#15151a';
      c.font = `700 ${ch * 0.62}px "Marker Felt", "Comic Sans MS", ${FONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('PROFILER', cw / 2, ch / 2 + 2, cw * 0.9);
    }, 0, foot + H + 0.03, 0.8 * sz, { rough: 0.85, metal: 0 });
  }

  S.define('modeller', {
    faceBack: true,
    build(g, o, w, h, d) {
      if (o.unit === 'rack') return rackCase(g, w, d, h);
      const spec = UNITS[o.unit] || UNITS.generic;
      const k = shell(g, spec, UNITS[o.unit] ? o.unit : 'generic', w, d, h);
      spec.parts(k);
    },
  });
})();
