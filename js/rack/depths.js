/*
 * How deep each rack unit is, in mm from the back of the rack ears.
 * [mm, 1] = the maker's published figure, [mm, 0] = a typical figure for that
 * chassis where no published depth was found (the builder says "about").
 */
(function () {
  const SP = (window.SP = window.SP || {});
  const P = 1; // published
  const A = 0; // about
  const D = {
    // Rupert Neve Designs
    'pb-sw8': [152, P], 'pb-sw8usb': [190, A], 'pb-prod8': [159, P], 'pb-jd6': [159, P], 'pb-pa1u': [200, P], 'pb-pa2u': [200, P], 'pb-utrack': [200, A], 'pb-bbr': [160, P], 'pb-bbp': [160, P], 'pb-mioxl': [150, A], 'pb-mioxm': [130, A], 'pb-x8': [305, P], 'pb-x8p': [305, P], 'pb-x16': [305, P],
    'srv-titan': [392, P], 'srv-extremec': [284, P], 'srv-axisscope': [284, P], 'srv-axisproton': [210, A], 'fa-transform': [360, P], 'sonnet-mini-1u': [213, P], 'sonnet-mini-2u': [132, P],
    'shelford-channel': [260, P], p5025: [235, A], 'diode-comp': [210, P], 'newton-channel': [206, P],
    p5211: [235, A], p5045: [235, A], 'portico2-mbp': [235, A], mbt: [235, A], 'orbit-5057': [229, P],
    'satellite-5059': [203, P], mbc: [235, P], optofet: [210, P], 'rmp-d8': [260, A], p5033: [241, A], r10: [191, P],
    // AMS Neve
    '1073spx': [310, P], '1073dpx': [356, P], '1073opx': [360, P], 'neve-8801': [300, A], 'neve-33609': [255, P], 'neve-2254': [255, A],
    // Avalon
    vt737: [305, P], vt747: [305, A], ad2044: [305, A],
    // dbx
    'dbx-266xs': [146, A], 'dbx-286s': [146, A], 'dbx-160a': [165, P], 'dbx-166xs': [146, A], 'dbx-1066': [165, A], 'dbx-160sl': [286, P], pa2: [146, P],
    // compressors, EQs
    'ua-1176': [311, P], wa2a: [184, A], kt2a: [130, P], wa76: [159, P], cl1b: [170, P], lca2b: [170, A], smc2b: [170, A], pe1c: [170, A], cl2a: [170, A],
    buscomp: [277, P], fusion: [277, A], busplus: [277, A], api2500: [229, A], fatso: [216, A], el8x: [216, A],
    d1968: [200, A], d1973: [315, P], d1978: [202, P], d1970: [270, P], d1976: [202, P], ds201: [200, A],
    tg1: [200, A], rs124: [200, A], zener: [220, A], numu: [178, P], elop: [178, P], ha609: [255, A], tubesessor: [153, P],
    herchild: [230, A], successor: [200, A], td4: [237, P], iron: [300, P], spl2230: [237, P], c2: [216, A], el8xxx: [216, A], 'mike-e': [216, A], gml8900: [216, P], 'ubk-fatso': [216, A], 'lil-freq': [216, A],
    mdx2600: [149, P], mdx4600: [200, A], b369: [159, P], 'warm-buscomp': [190, A], xpressor: [214, P], alpha: [260, A],
    omnipressor: [226, P], comp2a: [220, A], comp54: [220, A], lin76: [152, P], wa1b: [184, P], creme: [250, P],
    ngbus: [250, A], ngtube: [250, A], scl2: [152, P], provla3: [234, P], 'vt-737': [305, P], ta1vp: [128, P],
    // reverb and system processors
    m7: [305, A], h9000: [317, P], pcm96: [318, P], m350: [106, P],
    lm44: [290, P], lm26: [290, A], lmx48: [404, P], lmx88: [404, P],
    // amplifiers
    'amp-d80': [531, P], 'amp-d40': [465, P], 'amp-d20': [460, P], 'amp-la12x': [455, P], 'amp-la8': [420, P], 'amp-la4x': [406, P],
    'amp-la716': [510, P], 'amp-la716i': [510, A], 'amp-la116i': [400, A], 'amp-la2xi': [400, A], 'la-p1': [300, A], 'la-ls10': [200, A], 'la-lc16d': [300, A], 'amp-plm20000q': [424, A], 'amp-x8': [450, P], 'amp-x4': [450, A],
    // radio and in-ears
    'rx-ad4q': [333, P], 'rx-ad4d': [333, P], 'rx-ulxd4q': [274, P], 'rx-ulxd4d': [274, P], 'rx-emdx4': [373, P],
    'iem-p10t': [343, P], 'iem-adtq': [343, A], 'iem-srg4': [150, A], spectera: [373, P], pa821b: [170, A], ua845: [200, A], axt600: [360, A],
    // more radio and in-ears
    'rx-slxd4dp': [152, A], 'rx-slxd4': [146, A], 'rx-slxd4qp': [152, P], 'rx-qlxd4': [152, A], 'rx-blx4r': [128, A],
    'rx-em6000': [373, A], 'rx-em9046': [449, P], 'rx-emdx2': [189, P], 'rx-ewdem': [189, P], 'rx-em2050': [210, A], 'rx-mrk980': [350, A], 'rx-mrk16': [352, P], 'rx-mrk960': [370, P],
    'iem-p9t': [166, P], 'iem-p3t': [143, A], 'iem-adtd': [343, A], 'iem-sr2050': [210, A], 'tx-mtk982': [349, P], 'tx-mtk952': [300, A],
    ua844: [172, P], axt630: [300, A], pa421b: [365, P], ad600: [400, A], sbrc: [300, A], 'chg-l6000': [370, A], ac3200: [240, A], ac41: [168, P], 'asa-ewd': [170, A], mat244: [398, P], spl2216: [351, P], csi16t: [398, P],
    'rx-ulxd4': [152, A], 'rx-emg4': [161, A], asa3000: [200, A], asa1: [200, A],
    // Focusrite
    'rn-mp8r': [394, P], 'rn-a16r': [352, P], 'rn-d16r': [308, A], 'rn-d64r': [308, P], 'rn-hd32r': [308, A],
    red8line: [343, P], red4pre: [340, P], red8pre: [340, P], red1: [260, A], red2: [260, A], red3: [260, A], red7: [260, A], red8: [260, A], red16line: [340, P], clarett8: [291, P], 'clarett-octo': [286, P], scar18i20: [260, P],
    'scar-octopre': [260, A], 'scar-octopre-dyn': [260, A], isa430: [250, P], 'isa-two': [325, P], isa428: [325, P], isa828: [325, P], isac8x: [293, P],
    // Midas
    'xl4-2': [220, A], xl42: [250, P],
    // DirectOut
    andiamo: [254, P], 'andiamo-dante': [254, P], ace: [210, P], 'brk-an16i': [65, P], 'prodigy-mc': [254, P], 'prodigy-mp': [254, P], 'prodigy-mx': [254, P],
    // Digital Audio Denmark
    ax32: [350, P], ax64: [345, P], 'ax-center': [320, P], core256: [231, P], penta720: [350, P], penta721s: [320, P],
    // rack UPS units
    smt750: [409, P], smt1500: [457, P], smt3000: [683, P], 'smt1500-1u': [665, P], srt3000: [611, P], srt5k: [711, P],
    'eaton-5p1550': [554, P], 'eaton-5px3000': [647, P], 'eaton-9px1500': [450, P], 'eaton-9px3000': [605, P], 'eaton-9px6000': [684, P],
    // desk I/O racks and stage boxes
    'io-sdrack': [371, P], 'io-d2': [248, P], 'io-mq': [253, P], 'io-dq': [253, P], 'io-drack': [179, P], 'io-sdmini': [408, P], 'io-sdnano': [443, P],
    'io-dm0': [355, P], 'io-dm32': [313, P], 'io-dm48': [313, P], 'io-dm64': [313, P], 'io-cdm32': [309, P], 'io-cdm48': [309, P], 'io-cdm64': [309, P],
    'io-dx168': [220, A], 'io-dx32': [290, P], 'io-gx4816': [255, P], 'io-ar2412': [220, A], 'io-ar84': [220, A],
    'io-rio3224': [368, P], 'io-rio1608': [362, P], 'io-tio1608': [364, P], 'io-ri8': [362, P], 'io-ro8': [359, P],
    'io-dl16': [210, A], 'io-dl32': [210, A], 'io-dl151': [330, A], 'io-dl251': [330, A], 'io-s16': [210, A], 'io-s32': [210, A], 'io-mini32': [220, A],
    'io-stage16': [310, P], 'io-stage32': [310, P], 'io-stage48': [310, A], 'io-stage64': [310, P],
    // splits, multipins and mains
    'split-2u': [200, A], 'split-6u': [300, A], 'split-12u': [420, A], 'lk-5': [150, A], 'ww-w4': [170, A],
    'distro-strip': [90, A], 'distro-13a': [200, A], 'distro-true1': [150, A], 'distro-16a': [300, A], 'distro-32a': [330, A], 'distro-63a': [350, A],
    // rack parts
    'blank-1u': [11, P], 'blank-2u': [11, P], 'blank-3u': [11, P], 'vent-1u': [11, P], 'vent-2u': [11, P], 'perf-1u': [11, A], 'perf-2u': [11, A], 'brush-1u': [9, P], 'drawer-2u': [387, P], 'drawer-3u': [387, P],
    'shelf-1u': [271, P], 'shelf-2u': [368, P], 'shelf-slide-1u': [560, P], 'light-1u': [28, P], 'fan-1u': [220, A], 'patch-rj45-8': [45, A], 'patch-nl4-8': [45, A],
    'power-1u': [110, A], 'rack-support': [400, A], 'power-cond': [230, A], 'patch-xlr-12': [45, A], 'patch-xlr-24': [45, A], 'net-switch': [250, A],
    // rack mixers and AV switches (29 Dec)
    'mx-x32rack': [287, P], 'mx-wingrack': [326, P], 'mx-m32c': [300, P], 'mx-xr18': [150, P], 'mx-xr16': [149, P], 'mx-sqrack': [214, P], 'mx-qusb': [125, A], 'mx-tfrack': [409, P], 'mx-ui24r': [165, P], 'mx-ui16': [110, P], 'mx-gb2r12': [210, A], 'mx-gb2r16': [210, A],
    'sw-4250-10g2f': [200, P], 'sw-4250-10g2xf': [200, P], 'sw-4250-10g2xfpp': [257, P], 'sw-4250-12m2xf': [100, P], 'sw-4250-16xf': [200, P], 'sw-4250-26g4f': [257, P], 'sw-4250-26g4xf': [400, P], 'sw-4250-26g4fpp': [400, P], 'sw-4250-40g8f': [400, P], 'sw-4250-40g8xf': [400, P], 'sw-4250-40g8xfpp': [350, P],
    'sw-4350-24g4xf': [400, P], 'sw-4350-48g4xf': [400, P], 'sw-4350-24x4v': [400, P], 'sw-4350-24f4v': [400, P], 'sw-4350-40x4c': [400, P], 'sw-4350-16m4v': [430, A], 'sw-4350-8x8f': [400, P], 'sw-4350-12x12f': [400, P],
    'charger-shelf': [300, A],
  };
  SP.rackDepths = D;
  SP.rackDepth = (ref) => {
    const id = String(ref).split(/[:~]/)[0];
    const d = D[id];
    if (d) return { mm: d[0], about: !d[1] };
    const u = SP.rackUnits && SP.rackUnits.byId(ref);
    return { mm: u && u.depth ? u.depth : 250, about: true };
  };
})();
