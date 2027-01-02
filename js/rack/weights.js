// Weight of every rack unit (Mike, 29 Dec), in kg, and of the flightcase round
// them, for the rack builder, the rack exports and the Show Pack. PUB holds
// published figures from maker and dealer spec sheets; EST is our estimate
// where no figure was found, and is marked "about" wherever it shows. The case
// is always an estimate, fitted to the case maker's quoted weights.
//   SP.rackWeight(ref)      { kg, about } for one unit
//   SP.caseWeight(sp)       kg of the empty case (a rackCase.spec)
//   SP.rackLoad(list, sp)   { equipment, about, case, total } of [{ ref, sup }]
//   SP.weightText(kg, about)  "about 72 kg (159 lb)"
(function () {
  const SP = (window.SP = window.SP || {});

  const PUB = {
    'amp-d80': 19, 'amp-d40': 13.8, 'amp-d20': 10.8, 'amp-la12x': 14.5, 'amp-la8': 12.2, 'amp-la4x': 11.3, 'amp-la716': 15.8, 'amp-la716i': 14.5, 'amp-la116i': 5.6, 'amp-la2xi': 4.4, 'la-p1': 3.7, 'la-ls10': 1.5, 'la-lc16d': 2, 'amp-plm20000q': 17,
    'amp-x8': 24, 'amp-x4': 15, 'pb-sw8': 4.2, 'pb-prod8': 3.26, 'pb-jd6': 3.6, 'pb-pa1u': 2.7, 'pb-pa2u': 3.8, 'pb-x8': 3.95, 'rx-ad4q': 4.8, 'rx-ulxd4q': 3.45, 'rx-ulxd4d': 3.36, 'rx-emdx4': 4.56, 'iem-p10t': 4.7, 'iem-adtq': 4.7,
    'iem-srg4': 0.98, 'pa821b': 4.53, 'ua845': 3.32, 'axt600': 5.5, 'rx-slxd4dp': 0.93, 'rx-slxd4': 0.82, 'rx-slxd4qp': 1.75, 'rx-qlxd4': 0.78,
    'rx-blx4r': 1, 'rx-em6000': 5.2, 'rx-em9046': 17, 'rx-emdx2': 1, 'rx-ewdem': 1, 'iem-sr2050': 2.7, 'rx-em2050': 2.9, 'iem-p9t': 0.85,
    'iem-p3t': 0.78, 'iem-adtd': 4.6, 'tx-mtk982': 4, 'axt630': 4.6, 'ad600': 3.7, 'sbrc': 4.4, 'chg-l6000': 5.1, 'ac3200': 4, 'ac41': 1.47,
    'rx-ulxd4': 0.9, 'rx-emg4': 0.98, 'asa3000': 3, 'asa1': 1.09, 'asa-ewd': 1.1, 'csi16t': 3.2, 'io-sdrack': 26, 'io-d2': 13, 'io-drack': 10,
    'io-sdmini': 12, 'io-sdnano': 9, 'io-mq': 11, 'io-dq': 11, 'io-dm32': 15, 'io-dm48': 17.5, 'io-dm64': 21, 'io-cdm32': 10, 'io-cdm48': 12,
    'io-cdm64': 13.5, 'io-dm0': 12, 'io-dx168': 5.5, 'io-dx32': 10.5, 'io-gx4816': 8, 'io-ar2412': 5, 'io-ar84': 3, 'io-rio3224': 13.5,
    'io-rio1608': 9.6, 'io-tio1608': 5.7, 'io-ri8': 4.5, 'io-ro8': 4.4, 'io-dl32': 4.9, 'io-dl16': 4.7, 'io-s32': 4.9, 'io-s16': 4.9, 'io-mini32': 6,
    'io-dl151': 6.9, 'io-dl251': 10, 'io-stage16': 9.5, 'io-stage32': 22, 'io-stage48': 19.3, 'io-stage64': 31, 'smt1500': 28.6, 'smt3000': 44.3,
    'smt1500-1u': 24.1, 'srt3000': 31.3, 'srt5k': 54.4, 'eaton-5px3000': 38.1, 'eaton-9px1500': 19.5, 'eaton-9px3000': 28, 'eaton-9px6000': 45.1,
    'srv-extremec': 3.2,
    'lm44': 5, 'pa2': 2.4, 'ua844': 1.6, 'rx-ad4d': 4.6, 'cl1b': 4.1, 'vt737': 10, 'isa428': 5.5, 'lca2b': 6.5, 'pe1c': 4, 'smc2b': 6.2,
    // rack mixers and AV switches (29 Dec)
    'mx-x32rack': 6.5, 'mx-wingrack': 9.5, 'mx-m32c': 3.5, 'mx-xr18': 3.2, 'mx-xr16': 3, 'mx-sqrack': 5.8, 'mx-qusb': 4.5, 'mx-tfrack': 9.2, 'mx-ui24r': 5.1, 'mx-ui16': 3.6, 'mx-gb2r12': 12.5,
    'sw-4250-10g2f': 2.85, 'sw-4250-10g2xf': 2.9, 'sw-4250-10g2xfpp': 3.83, 'sw-4250-12m2xf': 1.74, 'sw-4250-16xf': 1.74, 'sw-4250-26g4f': 4.3, 'sw-4250-26g4xf': 5.45, 'sw-4250-26g4fpp': 6.75, 'sw-4250-40g8f': 5.85, 'sw-4250-40g8xf': 6.31, 'sw-4250-40g8xfpp': 10.28,
    'sw-4350-24g4xf': 6.41, 'sw-4350-48g4xf': 7.19, 'sw-4350-24x4v': 6.58, 'sw-4350-24f4v': 6.25, 'sw-4350-40x4c': 7.76, 'sw-4350-16m4v': 7.85, 'sw-4350-8x8f': 4.05, 'sw-4350-12x12f': 4.3,
  };
  const EST = {
    'mx-gb2r16': 14.5,
    'pb-sw8usb': 4.4, 'pb-utrack': 2.7, 'pb-bbr': 2.6, 'pb-bbp': 2.5, 'pb-mioxl': 1.8, 'pb-mioxm': 0.9, 'pb-x8p': 4, 'pb-x16': 3.9,
    'shelford-channel': 5.2, 'p5025': 4.2, 'diode-comp': 4.2, 'newton-channel': 4.5, 'p5211': 4.2, 'p5045': 3.6, 'portico2-mbp': 6, 'mbt': 5.5,
    'orbit-5057': 4.2, 'satellite-5059': 6.5, 'mbc': 4.2, 'optofet': 3.6, 'rmp-d8': 6, '1073spx': 4.5, '1073dpx': 8, '1073opx': 8.5, 'neve-8801': 5.5,
    'neve-33609': 8, 'neve-2254': 4.5, 'dbx-266xs': 1.9, 'dbx-286s': 1.9, 'ua-1176': 5.5, 'wa2a': 5.5, 'kt2a': 4.8, 'wa76': 4.8,
    'buscomp': 4.2, 'fusion': 7, 'busplus': 6, 'api2500': 4.5, 'fatso': 4, 'd1968': 4.2,
    'd1973': 6, 'd1978': 4, 'd1970': 6, 'el8x': 4.2, 'el8xxx': 4.2, 'mike-e': 4, 'tg1': 6.5, 'rs124': 9, 'numu': 11, 'elop': 9, 'ha609': 7.5,
    'tubesessor': 8, 'c2': 4, 'td4': 2.6, 'iron': 12, 'mdx2600': 2.4, 'warm-buscomp': 3, 'gml8900': 5.5, 'ubk-fatso': 3.6, 'lil-freq': 4, 'm7': 4,
    'h9000': 5.2, 'lmx48': 5, 'lmx88': 5.2, 'dbx-160a': 2.6, 'dbx-166xs': 1.9, 'dbx-1066': 2.6, 'vt747': 10, 'ds201': 2.5, 'pcm96': 4.6,
    'm350': 2, 'p5033': 3.6, 'spectera': 8, 'lm26': 4.6, 'dbx-160sl': 4.3, 'provla3': 3.6, 'scl2': 2.2, 'b369': 4.5,
    'mdx4600': 2.6, 'zener': 10, 'd1976': 4, 'xpressor': 2.6, 'alpha': 10, 'omnipressor': 4.6, 'comp2a': 5, 'comp54': 5.2, 'herchild': 12,
    'successor': 3.6, 'lin76': 4.2, 'wa1b': 5.6, 'cl2a': 6, 'creme': 6, 'ad2044': 11, 'ngbus': 7, 'ngtube': 9, 'spl2230': 2.6, 'ta1vp': 2.3,
    'power-cond': 4.5, 'blank-1u': 0.35, 'blank-2u': 0.6, 'blank-3u': 0.85, 'vent-1u': 0.3, 'vent-2u': 0.5, 'perf-1u': 0.3, 'perf-2u': 0.5,
    'brush-1u': 0.6, 'patch-xlr-12': 1.2, 'patch-xlr-24': 2.2, 'patch-rj45-8': 0.7, 'patch-nl4-8': 1, 'shelf-1u': 1.4, 'shelf-2u': 2,
    'shelf-slide-1u': 2.8, 'drawer-2u': 4.8, 'drawer-3u': 6, 'rack-support': 0.8, 'light-1u': 1.2, 'fan-1u': 2.2, 'net-switch': 3.4,
    'charger-shelf': 4.5, 'power-1u': 3.2, 'distro-strip': 1.8, 'rx-mrk980': 4, 'rx-mrk960': 4, 'rx-mrk16': 5.5, 'tx-mtk952': 4, 
    'pa421b': 3.6, 'mat244': 3.6, 'spl2216': 3.6, 'split-2u': 5, 'split-6u': 14, 'split-12u': 30, 'lk-5': 6, 'ww-w4': 7, 'distro-13a': 5, 'distro-true1': 3,
    'distro-16a': 9, 'distro-32a': 15, 'distro-63a': 28, 'rn-mp8r': 3.6, 'rn-a16r': 3.3, 'rn-d16r': 3, 'rn-d64r': 3, 'rn-hd32r': 3, 'red4pre': 4,
    'red8pre': 4, 'red8line': 3.8, 'red16line': 3.8, 'clarett8': 2.8, 'clarett-octo': 2.6, 'scar18i20': 2.6, 'isa-two': 4.6, 
    'isa828': 6, 'isac8x': 4.5, 'xl4-2': 6.5, 'xl42': 4.5, 'scar-octopre': 2.7, 'scar-octopre-dyn': 2.8, 'isa430': 6.8, 'red1': 6, 'red2': 5.2,
    'red3': 5.4, 'red7': 6.2, 'red8': 5.4, 'andiamo': 2.6, 'andiamo-dante': 2.6, 'ace': 2.2, 'brk-an16i': 2, 'prodigy-mc': 5, 'prodigy-mp': 4.6,
    'prodigy-mx': 4.6, 'ax32': 5.5, 'ax64': 6, 'ax-center': 2.6, 'core256': 2, 'penta720': 6.5, 'penta721s': 3.6, 'smt750': 20, 'eaton-5p1550': 16,
    'srv-titan': 5.5, 'srv-axisscope': 4, 'srv-axisproton': 2.5, 'fa-transform': 12, 'sonnet-mini-1u': 4, 'sonnet-mini-2u': 5,
  };

  // a desk rack's option cards, a plugged in 500 series module, and the pair of
  // rear supports a heavy unit can have
  const CARD = 0.5, MODULE = 0.7, BLANK = 0.1, SUPPORT = 0.8, R10_CHASSIS = 8;
  // the published weight is of the rack with no cards in it
  const BARE = { 'io-sdrack': true };

  // a patch bay's own panels
  const PANEL = { xlr: 1.5, multi: 2, power: 3.2, blank: 0.35 };

  // distro parts (distro.js) by id; anything else is a small socket
  const PART = {
    'in-cee16': 0.3, 'in-cee32': 0.45, 'in-cee63': 0.9, 'in-cee32-3': 0.6, 'in-cee63-3': 1, 'in-cee125-3': 2.5, 'in-lock': 4,
    'in-cam3': 2.5, 'in-cam1': 2, 'out-cam3': 2.5, 'out-cam1': 2, 'out-lock': 4, 'in-cs': 0.4, 'out-cs': 0.4,
    'out-cee16': 0.25, 'out-cee32': 0.4, 'out-cee32-3': 0.5, 'out-cee63-3': 0.9, 'out-13a': 0.2, 'out-schuko': 0.2, 'out-515': 0.2,
    'out-soca': 0.6, 'out-true1': 0.1, 'out-powercon': 0.1, 'out-iec': 0.05, mcb: 0.12, mcb32: 0.15, cb20: 0.15, 'main-us': 1,
    rcd: 0.35, isolator: 0.9, screen: 0.3, meter: 0.15, neons: 0.1, usb: 0.05,
  };
  // I/O panel plates (panel.js): each connector on them
  const PLUG = { nl8: 0.15, multi: 0.8, multi19: 0.8, uk13: 0.2, 'cee16-in': 0.25, 'cee16-out': 0.25, nema: 0.2 };

  const distro = (d) => [...d.front, ...d.rear].reduce((a, e) => a + (PART[e.k] || 0.2) * e.n, 1.5 + 1.3 * d.u);
  const panel = (d) => d.modules.reduce((a, e) => a + 0.15 + (PLUG[e.k] || 0.06) * e.n, 0.35 * d.u);
  // your own picture units: what they were typed in as, else from their size
  function own(d) {
    if (d.weight) return { kg: d.weight, about: false };
    const kg = d.kind === 'distro' ? distro(d) : d.kind === 'panel' ? panel(d) : d.u * (1.2 + d.depth / 200) * (d.half ? 0.6 : 1);
    return { kg, about: true };
  }

  const listed = (id) => (id in PUB ? { kg: PUB[id], about: false } : id in EST ? { kg: EST[id], about: true } : null);

  // a desk rack with other cards than it comes with
  function withCards(ref, base) {
    const unit = SP.rackUnits.byId(base), was = listed(base);
    if (!unit || !unit.config || !was) return was;
    const fitted = (r) => unit.config.parse(r).cards.filter((c) => c !== '-' && c !== '+').length;
    if (BARE[base]) return { kg: was.kg + CARD * fitted(ref), about: true };
    const more = fitted(ref) - fitted(base);
    return more ? { kg: Math.max(1, was.kg + CARD * more), about: true } : was;
  }

  SP.rackWeight = (ref) => {
    const id = String(ref);
    if (id.startsWith('patch:')) return { kg: PANEL[id.slice(6).replace(/\d+$/, '')] || 0.35, about: true };
    const mine = id.startsWith('cu-') && SP.customUnits && SP.customUnits.get(id);
    if (mine) return own(mine);
    if (id.startsWith('r10')) {
      const slots = (SP.rackUnits.byId(id) || {}).slots || [];
      return { kg: slots.reduce((a, m) => a + (m === 'empty' ? 0 : m === 'blank' ? BLANK : MODULE), R10_CHASSIS), about: true };
    }
    const found = id.includes('~') || BARE[id] ? withCards(id, id.split('~')[0]) : listed(id);
    if (found) return found;
    const u = SP.rackUnits.byId(id);
    return { kg: 2.5 * ((u && u.u) || 1), about: true };
  };

  // A shock-mounted case on castors comes out at 47 kg for 12U and 63 kg for 24U
  // (598 x 798 mm), which is what the case maker quotes; a sleeve rack is lighter.
  SP.caseWeight = (sp) => {
    const area = (2 * (sp.W * sp.D + sp.W * sp.H + sp.D * sp.H)) / 1e6; // square metres
    // a double wide case hangs two racks, so it has a second set of mounts
    return sp.style === 'shock' ? 12.5 + 10.7 * area + (sp.bays === 2 ? 6 : 0) : 0.5 + 10 * area;
  };

  SP.SUPPORT_KG = SUPPORT;
  SP.rackLoad = (list, sp) => {
    let equipment = 0, about = false;
    list.forEach((it) => {
      const w = SP.rackWeight(it.ref);
      equipment += w.kg + (it.sup ? SUPPORT : 0);
      about = about || w.about || !!it.sup;
    });
    const box = SP.caseWeight(sp);
    return { equipment, about, case: box, total: equipment + box };
  };

  const LB = 2.2046226;
  // whole numbers once it is heavy enough for a tenth not to matter
  const num = (v) => String(v < 20 ? Math.round(v * 10) / 10 : Math.round(v));
  SP.kg = (v) => `${num(v)} kg`;
  SP.lb = (v) => `${num(v * LB)} lb`;
  SP.weightText = (v, about) => `${about ? 'about ' : ''}${SP.kg(v)} (${SP.lb(v)})`;
  SP.weightTables = { PUB, EST };
})();
