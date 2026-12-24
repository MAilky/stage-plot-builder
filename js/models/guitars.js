/*
 * Guitars, basses and their folk cousins, at real sizes in inches: solid
 * bodies, flat-tops, classical, resonator and acoustic bass, mandolin,
 * ukulele, banjo and guitarron, each with its finish, hardware, neck and
 * headstock. Outlines are our own geometry, traced with product photos used
 * only as measuring references. No maker logos: headstocks carry parody names.
 * An instrument is built lying on its back: x across (treble side +x), y along
 * the neck (bottom of the body at 0), z out of the top.
 * In 3D it stands in a tripod guitar stand; in the plan it lies face up.
 */
(function () {
  const S = window.SP && window.SP.models;
  if (!S) return;
  const T = window.THREE;
  const { std, MAT, tex, add, rod, sphere, torus, M, rng, canvasTex, badge } = S.util;
  const PI = Math.PI;
  const V2 = (x, y) => new T.Vector2(x, y);
  const V3 = (x, y, z) => new T.Vector3(x, y, z);

  /* ------------------------------------------------------------- outlines */
  // [x, y] points: x from the centre line, y up from the bottom of the body
  const SHAPES = {
    strat: [[0.03,0.03],[1.63,0.08],[2.72,0.33],[4.17,0.77],[5.29,1.33],[6.04,2.07],[6.47,2.98],[6.62,4.03],[6.5,5.14],[6.22,5.97],[5.8,6.85],[5.53,7.62],[5.2,8.37],[4.98,9.12],[4.95,9.75],[5.11,10.39],[5.5,11.1],[5.83,11.93],[6.07,12.79],[6.16,13.54],[6.13,14.31],[5.95,15.0],[5.62,15.47],[5.14,15.77],[4.65,15.83],[4.23,15.66],[3.96,15.33],[3.72,14.67],[3.35,13.98],[2.81,13.54],[2.39,13.4],[1.78,13.54],[1.36,13.87],[0.97,14.31],[0.79,14.86],[0.48,15.08],[-0.18,15.14],[-0.94,15.08],[-1.69,15.08],[-2.15,15.17],[-2.6,15.3],[-2.99,15.61],[-3.26,16.1],[-3.44,16.85],[-3.5,17.57],[-3.66,17.98],[-3.96,18.2],[-4.41,18.18],[-4.8,17.96],[-5.11,17.57],[-5.32,17.07],[-5.47,16.41],[-5.56,15.69],[-5.53,14.86],[-5.44,14.03],[-5.26,13.2],[-4.98,12.43],[-4.71,11.6],[-4.47,10.77],[-4.38,10.17],[-4.41,9.48],[-4.56,8.78],[-4.98,7.87],[-5.47,7.04],[-5.89,6.08],[-6.16,5.14],[-6.28,4.09],[-6.16,2.87],[-5.77,1.88],[-5.05,1.08],[-4.11,0.55],[-2.9,0.25],[-1.45,0.08]],
    tele: [[0.05,0.0],[2.02,0.1],[3.7,0.33],[5.03,0.86],[5.88,1.71],[6.38,3.0],[6.5,4.1],[6.38,5.21],[6.15,6.33],[5.83,7.12],[5.33,8.07],[4.9,8.86],[4.75,9.67],[4.8,10.45],[5.08,11.24],[5.45,12.05],[5.7,12.83],[5.85,13.79],[5.8,14.74],[5.55,15.29],[5.12,15.62],[4.55,15.76],[4.2,15.69],[3.88,15.45],[3.62,14.9],[3.38,14.1],[2.95,13.55],[2.45,13.24],[2.05,13.14],[1.73,13.38],[1.48,13.79],[1.25,14.38],[0.93,14.98],[0.3,15.21],[-0.45,15.31],[-1.2,15.38],[-2.12,15.76],[-2.95,16.0],[-3.77,16.05],[-4.45,15.93],[-4.95,15.62],[-5.28,15.05],[-5.4,14.26],[-5.38,13.31],[-5.12,12.36],[-4.7,11.4],[-4.45,10.45],[-4.45,9.81],[-4.58,9.02],[-4.88,8.24],[-5.38,7.29],[-5.88,6.48],[-6.2,5.52],[-6.33,4.26],[-6.15,3.0],[-5.62,1.88],[-4.78,1.0],[-3.62,0.45],[-1.95,0.14]],
    lespaul: [[0.31,0.0],[1.91,0.14],[3.48,0.55],[5.21,1.49],[6.08,2.6],[6.49,3.89],[6.49,5.48],[6.08,6.78],[5.54,8.05],[4.72,9.18],[3.99,9.98],[3.56,10.7],[3.48,11.42],[3.66,12.38],[3.99,13.17],[4.33,13.99],[4.33,14.62],[4.25,15.26],[3.99,15.53],[3.63,15.53],[3.35,15.26],[3.04,14.83],[2.65,14.59],[2.14,14.54],[1.73,14.71],[1.39,15.1],[1.16,15.5],[0.98,16.06],[0.82,16.71],[0.52,17.16],[-0.13,17.24],[-1.03,17.26],[-1.75,17.26],[-2.19,17.26],[-2.84,17.19],[-3.48,17.02],[-3.92,16.83],[-4.38,16.47],[-4.77,15.99],[-4.95,15.62],[-5.03,15.14],[-5.03,14.3],[-4.79,13.51],[-4.33,12.55],[-3.99,11.73],[-3.94,11.11],[-4.25,10.29],[-4.77,9.66],[-5.46,8.85],[-6.06,7.74],[-6.39,6.44],[-6.49,5.17],[-6.31,3.89],[-5.8,2.6],[-4.77,1.32],[-3.4,0.53],[-1.68,0.12]],
    pbass: [[0.34,0.0],[2.58,0.0],[3.76,0.24],[5.1,0.85],[6.11,1.87],[6.54,3.26],[6.54,4.68],[6.21,5.89],[5.54,7.1],[4.97,8.31],[4.77,9.52],[4.73,10.51],[4.93,11.33],[5.37,12.15],[5.67,12.93],[5.81,13.96],[5.67,14.95],[5.27,15.65],[4.8,15.92],[4.13,15.95],[3.69,15.71],[3.46,14.95],[3.12,13.96],[2.58,13.53],[2.25,13.44],[1.68,13.66],[1.48,14.35],[1.07,15.2],[0.4,15.56],[-0.44,15.8],[-1.41,15.86],[-1.88,15.8],[-2.55,16.16],[-2.89,16.98],[-3.02,17.98],[-3.22,18.97],[-3.69,19.43],[-4.36,19.49],[-4.9,19.18],[-5.37,18.58],[-5.57,17.76],[-5.64,16.56],[-5.57,15.35],[-5.44,14.14],[-5.07,12.93],[-4.7,11.93],[-4.53,11.33],[-4.46,10.51],[-4.7,9.52],[-5.23,8.31],[-5.81,7.1],[-6.24,5.68],[-6.38,4.47],[-6.14,2.87],[-5.47,1.66],[-4.56,0.97],[-3.02,0.36],[-1.21,0.06]],
    jbass: [[1.61,0.24],[3.49,0.0],[5.3,0.24],[6.41,0.97],[7.08,1.96],[7.32,2.96],[7.08,3.99],[6.51,4.98],[5.74,6.19],[5.07,7.61],[4.83,8.61],[5.2,9.82],[5.77,11.24],[6.04,12.63],[6.14,14.05],[5.87,15.47],[5.44,16.07],[4.77,16.5],[4.09,16.37],[3.76,15.65],[3.52,14.65],[2.95,13.96],[2.48,13.9],[1.95,14.14],[1.61,14.74],[1.24,15.62],[0.64,16.04],[-0.3,16.31],[-1.41,16.37],[-2.21,16.37],[-2.55,16.77],[-2.75,17.67],[-2.89,19.09],[-3.32,19.88],[-4.09,20.06],[-4.9,19.58],[-5.44,18.49],[-5.57,16.68],[-5.34,15.26],[-5.0,14.05],[-4.56,12.84],[-4.43,11.63],[-4.7,10.63],[-5.34,9.43],[-6.11,8.22],[-6.61,6.8],[-6.58,5.59],[-6.11,3.99],[-5.34,2.57],[-4.43,1.75],[-2.89,1.15],[-0.64,0.66]],
    abass: [[0.02,0.0],[2.33,0.14],[4.27,0.55],[5.73,1.44],[6.72,2.36],[7.34,3.73],[7.49,4.86],[7.34,6.23],[6.61,7.84],[5.73,9.21],[4.78,10.34],[4.34,11.27],[4.23,12.4],[4.41,13.32],[4.96,14.69],[5.37,15.82],[5.55,16.75],[5.44,17.33],[5.0,17.71],[4.41,17.71],[3.9,17.33],[3.5,16.85],[2.8,16.82],[2.07,17.09],[1.59,17.67],[1.12,18.8],[0.57,19.42],[-0.24,19.52],[-1.52,19.52],[-1.96,19.52],[-3.28,19.32],[-4.38,18.8],[-5.04,18.12],[-5.48,17.19],[-5.55,16.06],[-5.26,14.69],[-4.71,13.56],[-4.52,12.64],[-4.74,11.51],[-5.37,10.58],[-6.21,9.21],[-7.01,7.84],[-7.45,6.47],[-7.49,5.1],[-7.16,3.73],[-6.21,2.36],[-4.74,1.23],[-3.06,0.48],[-0.86,0.07]],
    j45: [[0,0],[3.0,0.1],[4.72,0.37],[6.0,1.0],[6.92,2.1],[7.3,2.95],[7.62,3.52],[8.0,5.16],[7.97,6.39],[7.67,7.82],[7.14,8.85],[6.45,10.09],[5.74,11.29],[5.37,12.52],[5.29,13.75],[5.49,15.1],[5.65,16.42],[5.61,17.65],[5.23,18.51],[4.56,19.17],[3.53,19.74],[2.36,20.09],[1.1,20.23],[0,20.25],[-1.1,20.23],[-2.36,20.09],[-3.53,19.74],[-4.56,19.17],[-5.23,18.51],[-5.61,17.65],[-5.65,16.42],[-5.49,15.1],[-5.29,13.75],[-5.37,12.52],[-5.74,11.29],[-6.45,10.09],[-7.14,8.85],[-7.67,7.82],[-7.97,6.39],[-8.0,5.16],[-7.62,3.52],[-7.3,2.95],[-6.92,2.1],[-6.0,1.0],[-4.72,0.37],[-3.0,0.1]],
    dread: [[0,0],[2.5,0.16],[4.76,0.57],[6.48,1.58],[7.47,2.97],[7.9,4.48],[8.0,6.15],[7.57,7.73],[6.98,9.46],[6.15,11.04],[5.42,12.55],[5.26,13.72],[5.36,14.98],[5.62,16.4],[5.65,17.6],[5.39,18.74],[4.76,19.56],[3.64,20.03],[2.25,20.19],[0,20.25],[-2.25,20.19],[-3.64,20.03],[-4.76,19.56],[-5.39,18.74],[-5.65,17.6],[-5.62,16.4],[-5.36,14.98],[-5.26,13.72],[-5.42,12.55],[-6.15,11.04],[-6.98,9.46],[-7.57,7.73],[-8.0,6.15],[-7.9,4.48],[-7.47,2.97],[-6.48,1.58],[-4.76,0.57],[-2.5,0.16]],
    classical: [[0,0],[1.99,0.16],[3.77,0.62],[5.34,1.51],[6.22,2.39],[6.77,3.43],[7.18,4.6],[7.19,5.77],[6.98,6.81],[6.77,7.58],[6.1,8.88],[5.45,9.79],[4.9,10.75],[4.73,11.61],[4.8,12.39],[5.31,13.79],[5.45,15.25],[5.35,16.49],[4.9,17.58],[4.09,18.39],[2.94,18.96],[1.53,19.17],[0,19.2],[-1.53,19.17],[-2.94,18.96],[-4.09,18.39],[-4.9,17.58],[-5.35,16.49],[-5.45,15.25],[-5.31,13.79],[-4.8,12.39],[-4.73,11.61],[-4.9,10.75],[-5.45,9.79],[-6.1,8.88],[-6.77,7.58],[-6.98,6.81],[-7.19,5.77],[-7.18,4.6],[-6.77,3.43],[-6.22,2.39],[-5.34,1.51],[-3.77,0.62],[-1.99,0.16]],
    reso: [[0,0],[1.65,0.14],[3.32,0.53],[4.86,1.18],[6.08,2.28],[6.8,3.57],[7.07,4.86],[7.1,6.38],[6.75,7.92],[6.08,9.19],[5.22,10.31],[4.5,11.15],[4.14,12.0],[4.17,12.84],[4.5,13.96],[4.89,15.22],[4.96,16.49],[4.76,17.33],[4.11,18.46],[3.32,19.13],[2.21,19.44],[0,19.52],[-2.21,19.44],[-3.32,19.13],[-4.11,18.46],[-4.76,17.33],[-4.96,16.49],[-4.89,15.22],[-4.5,13.96],[-4.17,12.84],[-4.14,12.0],[-4.5,11.15],[-5.22,10.31],[-6.08,9.19],[-6.75,7.92],[-7.1,6.38],[-7.07,4.86],[-6.8,3.57],[-6.08,2.28],[-4.86,1.18],[-3.32,0.53],[-1.65,0.14]],
    uke: [[0,0],[1.4,0.1],[2.3,0.4],[3.05,1.2],[3.28,2.5],[3.0,3.8],[2.35,4.8],[2.1,5.6],[2.2,6.4],[2.4,7.5],[2.25,8.5],[1.7,9.2],[0.8,9.5],[0,9.55],[-0.8,9.5],[-1.7,9.2],[-2.25,8.5],[-2.4,7.5],[-2.2,6.4],[-2.1,5.6],[-2.35,4.8],[-3.0,3.8],[-3.28,2.5],[-3.05,1.2],[-2.3,0.4],[-1.4,0.1]],
    mandolin: [[0,0],[2.4,0.3],[3.9,1.3],[4.85,3],[5.0,5],[4.35,7],[3.15,9],[2.05,10.5],[1.25,11.8],[0.95,12.5],[0,12.7],[-0.95,12.5],[-1.25,11.8],[-2.05,10.5],[-3.15,9],[-4.35,7],[-5.0,5],[-4.85,3],[-3.9,1.3],[-2.4,0.3]],
    guitarron: [[0,0],[4.6,0.3],[8.1,1.5],[10.2,4],[10.7,7],[9.5,10],[7.4,12.5],[6.8,14],[7.2,16],[7.9,18.5],[7.5,20.5],[5.9,22],[3.4,23],[0,23.4],[-3.4,23],[-5.9,22],[-7.5,20.5],[-7.9,18.5],[-7.2,16],[-6.8,14],[-7.4,12.5],[-9.5,10],[-10.7,7],[-10.2,4],[-8.1,1.5],[-4.6,0.3]],
  };
  // pickguards, control plates and the 12-string bridge, in the same frame
  const GUARDS = {
    strat: [[0.73,12.76],[0.91,13.2],[1.3,13.12],[2.24,12.96],[2.99,13.2],[3.66,13.73],[4.02,14.42],[4.23,15.03],[4.41,15.36],[4.59,15.3],[4.77,14.75],[4.68,13.9],[4.5,12.85],[4.32,11.82],[4.14,10.97],[4.02,10.08],[4.08,9.23],[4.41,8.2],[4.89,6.99],[5.35,5.94],[5.65,4.92],[5.86,4.23],[5.8,3.84],[5.26,3.78],[4.5,4.25],[3.66,5.0],[2.72,5.52],[1.57,5.69],[0.12,5.75],[-1.09,5.72],[-1.72,5.77],[-2.57,6.05],[-2.96,6.66],[-3.11,7.35],[-3.11,8.04],[-2.9,8.73],[-2.45,9.59],[-2.11,10.61],[-1.87,11.99],[-2.02,13.04],[-2.21,14.06],[-2.05,14.28],[-1.69,14.25],[-1.33,14.03],[-1.33,12.76],[-0.18,12.71]],
    tele: [[1.05,12.83],[1.12,13.24],[1.48,13.12],[1.88,12.95],[2.38,12.9],[2.88,13.07],[3.38,13.48],[3.73,13.95],[3.98,14.57],[4.22,15.21],[4.47,15.5],[4.88,15.38],[5.17,14.9],[5.25,14.26],[5.22,13.48],[5.05,12.67],[4.8,11.88],[4.55,11.4],[4.3,10.76],[4.25,9.98],[4.38,9.19],[4.62,8.55],[4.8,8.0],[4.42,7.95],[3.55,8.05],[2.3,8.07],[1.3,8.07],[-0.2,8.1],[-1.7,8.1],[-2.62,8.1],[-3.08,8.14],[-3.27,8.38],[-3.38,8.86],[-3.4,9.67],[-3.35,10.45],[-3.2,11.24],[-2.98,12.05],[-2.77,12.83],[-2.52,13.48],[-2.12,14.1],[-1.62,14.57],[-1.2,14.74],[-1.15,13.79],[-1.15,12.79],[-0.2,12.74],[0.93,12.74]],
    lespaul: [[0.95,14.47],[1.34,14.5],[1.8,14.25],[2.11,13.51],[2.37,12.62],[2.78,11.59],[3.3,10.46],[3.81,9.33],[4.12,8.7],[4.07,8.05],[3.66,7.86],[2.78,7.88],[1.75,8.05],[1.08,8.22],[0.95,9.25],[0.85,10.46],[0.82,11.9],[0.88,13.34],[0.75,14.06]],
    pbass: [[-2.45,15.11],[-1.88,15.2],[-1.44,14.86],[-0.44,14.5],[1.24,12.84],[2.35,12.93],[3.26,13.23],[3.69,13.75],[3.93,14.56],[4.16,15.17],[4.5,15.35],[4.93,15.17],[5.17,14.35],[5.1,13.14],[4.7,12.33],[4.26,11.33],[3.93,10.33],[3.96,9.52],[4.36,8.31],[5.17,7.1],[5.84,5.68],[6.01,4.29],[5.91,2.87],[5.27,1.87],[4.36,1.36],[3.36,0.91],[3.02,1.06],[3.15,1.45],[3.69,2.27],[4.03,3.26],[4.09,4.29],[3.83,5.2],[3.02,5.8],[1.48,5.98],[-0.77,5.92],[-2.11,6.04],[-2.79,6.5],[-3.12,7.31],[-3.12,8.31],[-2.79,9.52],[-2.45,10.33],[-2.28,11.33],[-2.15,12.33],[-2.21,13.53],[-2.52,14.56],[-2.68,15.02]],
    jbass: [[-2.55,15.77],[-1.98,15.71],[-1.48,15.41],[-0.3,14.8],[1.38,13.44],[2.48,13.35],[3.39,13.66],[3.83,14.26],[4.16,15.05],[4.4,15.65],[4.83,15.86],[5.3,15.47],[5.44,14.65],[5.3,13.44],[4.97,12.24],[4.5,11.03],[4.16,9.43],[4.13,8.22],[4.06,8.1],[2.95,8.04],[2.28,7.79],[1.95,6.8],[1.38,6.89],[0.03,7.37],[-1.54,7.64],[-2.89,7.92],[-3.22,8.61],[-3.36,9.21],[-3.09,9.82],[-2.65,10.63],[-2.21,11.63],[-1.98,12.63],[-2.15,14.05],[-2.48,15.05]],
    j45: [[1.29,16.3],[2.92,16.02],[3.88,14.79],[4.18,12.95],[4.3,11.52],[4.18,10.09],[3.76,9.66],[2.71,9.63],[1.41,9.86],[0.87,10.37],[0.66,11.29],[0.87,12.12],[1.5,12.72],[2.05,13.35],[2.38,14.15],[2.26,15.39],[1.95,16.02]],
    dread: [[0.86,17.29],[1.32,17.22],[2.12,16.09],[3.04,14.57],[3.83,13.31],[4.36,11.8],[4.56,10.54],[4.36,9.78],[3.44,9.46],[2.12,9.46],[1.19,9.91],[0.86,10.66],[0.86,11.8],[1.59,12.56],[1.98,13.56],[2.05,14.83],[1.59,16.09],[0.86,16.59]],
    abass: [[1.21,17.6],[2.09,16.75],[3.3,14.93],[4.14,13.32],[4.43,11.71],[4.03,10.68],[3.3,10.0],[2.31,9.86],[1.47,10.58],[1.36,11.95],[1.58,12.64],[2.2,13.32],[2.45,14.45],[2.2,15.62],[1.58,16.3],[1.21,16.75]],
    bridge_dread: [[-3.34,8.08],[-3.11,8.77],[-2.71,9.02],[2.31,8.96],[2.71,8.77],[2.98,7.92],[2.05,7.76],[0.99,7.51],[-0.2,7.0],[-1.12,7.51],[-2.45,7.76]],
    jplate: [[1.95,6.8],[2.28,7.79],[3.05,8.1],[4.06,8.16],[4.73,7.61],[5.4,6.19],[6.07,5.38],[6.51,4.17],[6.58,3.17],[6.07,2.96],[5.17,3.38],[4.3,4.38],[3.39,5.59],[2.48,6.4]],
  };
  // headstocks, measured from the middle of the nut
  const HEADS = {
    strat: [[0.86,0.13],[0.95,0.49],[1.14,0.95],[1.39,1.35],[1.68,1.67],[2.05,2.04],[2.14,2.4],[2.08,2.95],[1.94,3.67],[1.75,4.4],[1.66,5.04],[1.68,5.4],[1.9,5.67],[2.21,5.95],[2.43,6.31],[2.48,6.73],[2.37,7.13],[2.14,7.45],[1.75,7.64],[1.35,7.67],[0.99,7.6],[0.72,7.4],[0.55,7.13],[0.45,6.73],[0.26,6.04],[0.05,5.31],[-0.19,4.49],[-0.43,3.76],[-0.65,3.04],[-0.86,2.31],[-1.06,1.58],[-1.12,1.04],[-1.01,0.67],[-0.83,0.4],[-0.83,0.07]],
    tele: [[0.78,0.0],[0.86,0.59],[1.07,1.59],[1.29,2.15],[1.58,2.58],[1.69,3.14],[1.66,3.85],[1.49,4.47],[1.41,4.98],[1.49,5.41],[1.78,5.83],[1.83,6.25],[1.63,6.61],[1.29,6.73],[0.93,6.68],[0.64,6.44],[0.51,6.1],[0.08,4.69],[-0.34,3.42],[-0.76,2.15],[-1.05,1.02],[-1.14,0.46],[-0.76,0.0]],
    gibson: [[0.86,0],[0.98,0.6],[1.25,1.2],[1.38,1.9],[1.42,3.6],[1.46,5.0],[1.47,5.95],[0.8,6.15],[0.25,6.3],[0,6.2],[-0.25,6.3],[-0.8,6.15],[-1.47,5.95],[-1.46,5.0],[-1.42,3.6],[-1.38,1.9],[-1.25,1.2],[-0.98,0.6],[-0.86,0]],
    fbass: [[-0.81,0],[-1.09,0.6],[-1.68,0.87],[-1.85,1.27],[-1.68,2.26],[-1.09,4.25],[-0.62,6.03],[-0.38,7.22],[-0.18,8.21],[0.1,8.89],[0.62,9.21],[1.29,9.13],[1.8,8.61],[2.08,7.82],[1.96,7.02],[1.57,6.55],[1.29,6.03],[1.37,5.36],[1.69,4.45],[1.96,3.45],[2.04,2.66],[1.96,2.14],[1.49,1.67],[1.09,1.27],[0.89,0.67],[0.81,0]],
    classical: [[1.0,0],[1.25,1.4],[1.35,3.0],[1.4,4.5],[1.42,5.75],[1.0,5.95],[0.62,6.05],[0.3,6.35],[0,6.6],[-0.3,6.35],[-0.62,6.05],[-1.0,5.95],[-1.42,5.75],[-1.4,4.5],[-1.35,3.0],[-1.25,1.4],[-1.0,0]],
    dread: [[0.9,0],[1.07,1.8],[1.26,3.9],[1.45,5.9],[1.2,6.3],[0.4,6.43],[0,6.45],[-0.4,6.43],[-1.2,6.3],[-1.45,5.9],[-1.26,3.9],[-1.07,1.8],[-0.9,0]],
    mandolin: [[0.6,0],[1.05,0.7],[1.35,1.3],[1.5,3.2],[1.58,4.8],[1.35,6.6],[0.65,7.35],[0,7.6],[-0.65,7.35],[-1.35,6.6],[-1.58,4.8],[-1.5,3.2],[-1.35,1.3],[-1.05,0.7],[-0.6,0]],
    ukulele: [[0.72,0],[1.15,0.8],[1.18,2.2],[1.22,3.7],[1.08,4.5],[0.55,4.78],[0,4.82],[-0.55,4.78],[-1.08,4.5],[-1.22,3.7],[-1.18,2.2],[-1.15,0.8],[-0.72,0]],
    banjo: [[0.65,0],[0.92,0.9],[1.35,2.1],[1.12,3.45],[1.36,4.7],[1.66,5.6],[1.32,6.5],[0.62,6.22],[0,6.62],[-0.62,6.22],[-1.32,6.5],[-1.66,5.6],[-1.36,4.7],[-1.12,3.45],[-1.35,2.1],[-0.92,0.9],[-0.65,0]],
    guitarron: [[1.2,0],[1.68,1.0],[1.76,3.0],[1.75,4.6],[1.42,5.42],[0.7,5.72],[0,5.85],[-0.7,5.72],[-1.42,5.42],[-1.75,4.6],[-1.76,3.0],[-1.68,1.0],[-1.2,0]],
  };

  const lines = {};
  function smooth(key, pts, per = 5) {
    if (!lines[key]) {
      const c = new T.CatmullRomCurve3(pts.map(([x, y]) => V3(x, y, 0)), true, 'centripetal');
      lines[key] = c.getPoints(pts.length * per).slice(0, -1).map((p) => V2(p.x, p.y));
    }
    return lines[key];
  }
  const outline = (name) => smooth('b|' + name, SHAPES[name]);
  const guardLine = (name) => smooth('g|' + name, GUARDS[name], 4);
  const headLine = (name) => smooth('h|' + name, HEADS[name], 4);
  function bounds(pts) {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  // the point `d` inside the outline from point i
  function inward(pts, i, d) {
    const n = pts.length, a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const t = b.clone().sub(a).normalize();
    return V2(pts[i].x - t.y * d, pts[i].y + t.x * d);
  }
  const insetLine = (pts, d) => pts.map((p, i) => inward(pts, i, d));
  // distance from a point to the outline
  function edgeDist(x, y, pts) {
    let best = 1e9;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1;
      const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l));
      best = Math.min(best, Math.hypot(x - a.x - dx * u, y - a.y - dy * u));
    }
    return best;
  }

  /* ------------------------------------------------------------- finishes */
  // a solid colour, or colours from the edge (0) in to the middle (1) over `reach` inches
  const FINISH = {
    three: { stops: [[0, '#0c0503'], [0.34, '#160704'], [0.56, '#6e1f09'], [0.76, '#aa4e15'], [1, '#cc8424']], reach: 4.1, side: 0x140804, grain: 'alder' },
    white: { solid: '#efede3', side: 0xeceae0 },
    black: { solid: '#0b0b0d', side: 0x0b0b0d },
    butterscotch: { stops: [[0, '#b98328'], [0.35, '#c6912f'], [1, '#d09d3c']], reach: 3, side: 0xbb8529, grain: 'ash' },
    cherry: { stops: [[0, '#8a0e06'], [0.24, '#ad1e08'], [0.52, '#d2601a'], [0.8, '#e59a2c'], [1, '#ebb23e']], reach: 4.6, side: 0x55180a, grain: 'flame' },
    honey: { stops: [[0, '#9a5612'], [0.4, '#cd8d2e'], [1, '#eec262']], reach: 3.8, side: 0x4a2510, grain: 'flame' },
    vsb: { stops: [[0, '#090402'], [0.22, '#150a04'], [0.48, '#47220c'], [0.75, '#8d561f'], [1, '#bb873c']], reach: 2.6, spot: [0, 6.8, 7.4, 8.4], side: 0x2a1208, grain: 'spruce' },
    natural: { stops: [[0, '#cda062'], [0.4, '#d8ae70'], [1, '#dfb87c']], reach: 3, side: 0x52210e, grain: 'spruce' },
    cedar: { stops: [[0, '#7a3d0e'], [0.3, '#a05a18'], [1, '#b87127']], reach: 3.6, side: 0x3a180a, grain: 'spruce' },
    reso: { stops: [[0, '#0c0403'], [0.3, '#240c05'], [0.65, '#5a2010'], [1, '#8a3a1e']], reach: 4, side: 0x1c0904, grain: 'mahog', holes: [2.75, 14.9, 4.6] },
    mando: { stops: [[0, '#160803'], [0.35, '#461e08'], [1, '#cd8b2c']], reach: 3.2, side: 0x321508, grain: 'spruce', holes: [2.45, 6.7, 3.4] },
    koa: { solid: '#a35a27', side: 0x7c3f19, grain: 'mahog' },
  };
  const ALIAS = { tobacco: 'vsb', blonde: 'butterscotch', sunburst: 'three', cherryburst: 'cherry' };
  function colAt(stops, u) {
    let i = 1;
    while (i < stops.length - 1 && u > stops[i][0]) i++;
    const [a, ca] = stops[i - 1], [b, cb] = stops[i];
    const k = Math.max(0, Math.min(1, (u - a) / (b - a)));
    const p = (s, j) => parseInt(s.slice(j, j + 2), 16);
    return `rgb(${[1, 3, 5].map((j) => Math.round(p(ca, j) + (p(cb, j) - p(ca, j)) * k)).join(',')})`;
  }
  function grain(c, w, h, kind) {
    const r = rng(11);
    c.save();
    if (kind === 'flame') {
      // figured maple: irregular ripples across the grain, book-matched about the centre
      const mid = w / 2;
      for (let y = -30; y < h + 30; y += 4 + r() * 9) {
        const a = r() * 6.28, a2 = r() * 6.28, amp = 1.5 + r() * 4.5, tilt = r() * 30 - 6;
        const light = r() < 0.5, lw = 2.5 + r() * 6;
        const yAt = (d) => y + Math.sin(d / 26 + a) * amp + Math.sin(d / 9 + a2) * amp * 0.35 + (d / mid) * tilt;
        let strength = r();
        for (let x = 0; x < w; x += 12) {
          strength = Math.max(0, Math.min(1, strength + r() * 0.7 - 0.35));
          const d0 = Math.abs(x - mid), d1 = Math.abs(x + 12 - mid);
          const al = 0.03 + strength * 0.13;
          c.strokeStyle = light ? `rgba(255,216,130,${al})` : `rgba(66,14,0,${al})`;
          c.lineWidth = lw;
          c.beginPath();
          c.moveTo(x, yAt(d0));
          c.lineTo(x + 12.5, yAt(d1));
          c.stroke();
        }
      }
    } else if (kind === 'mahog') {
      for (let i = 0; i < (w * h) / 260; i++) {
        const x = r() * w, y = r() * h;
        c.strokeStyle = r() < 0.6 ? 'rgba(25,6,0,0.14)' : 'rgba(255,190,120,0.07)';
        c.lineWidth = 1 + r() * 1.6;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + r() * 2 - 1, y + 6 + r() * 22);
        c.stroke();
      }
    } else {
      // straight grain running with the strings: fine and even on spruce, broad and wavy on ash
      const ash = kind === 'ash', alder = kind === 'alder';
      for (let x = 0; x < w; x += ash ? 9 + r() * 20 : alder ? 8 + r() * 16 : 3 + r() * 5) {
        const a = r() * 6.28, amp = ash ? 4 + r() * 16 : alder ? 3 + r() * 6 : r() * 1.5;
        c.strokeStyle = ash ? `rgba(110,60,10,${0.07 + r() * 0.12})` : alder ? `rgba(40,12,0,${0.07 + r() * 0.1})` : `rgba(122,70,20,${0.1 + r() * 0.17})`;
        c.lineWidth = ash ? 1 + r() * 3 : alder ? 1 + r() * 4 : 0.8 + r() * 1.4;
        c.beginPath();
        for (let y = 0; y <= h; y += 12) {
          const xx = x + Math.sin(y / (ash ? 90 : 160) + a) * amp;
          if (y) c.lineTo(xx, y);
          else c.moveTo(xx, y);
        }
        c.stroke();
      }
    }
    c.restore();
  }
  // an f-shaped sound hole centred at (cx, cy) canvas pixels, `len` tall
  function fHole(c, cx, cy, len, m) {
    c.fillStyle = c.strokeStyle = '#070301';
    c.lineCap = 'round';
    c.lineWidth = len * 0.055;
    c.beginPath();
    c.moveTo(cx - m * len * 0.14, cy + len * 0.43);
    c.bezierCurveTo(cx - m * len * 0.01, cy + len * 0.56, cx + m * len * 0.05, cy + len * 0.2, cx, cy);
    c.bezierCurveTo(cx - m * len * 0.05, cy - len * 0.2, cx + m * len * 0.01, cy - len * 0.56, cx + m * len * 0.14, cy - len * 0.43);
    c.stroke();
    for (const [dx, dy, r] of [[-0.14, 0.4, 0.062], [0.14, -0.4, 0.075]]) {
      c.beginPath();
      c.arc(cx + m * dx * len, cy + dy * len, r * len, 0, PI * 2);
      c.fill();
    }
    c.lineWidth = len * 0.022;
    c.beginPath();
    c.moveTo(cx - len * 0.07, cy);
    c.lineTo(cx + len * 0.07, cy);
    c.stroke();
  }
  // how far in from the edge each point of a body lies, on a grid and softly blurred
  // (the raw distance has creases down the middle of the body that show up as lines)
  const fields = {};
  function field(shape, passes) {
    const id = shape + '|' + passes;
    if (fields[id]) return fields[id];
    const pts = outline(shape), b = bounds(pts), STEP = 0.2;
    const nx = Math.ceil((b.x1 - b.x0) / STEP) + 1, ny = Math.ceil((b.y1 - b.y0) / STEP) + 1;
    let d = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) {
      const y = b.y1 - j * STEP;
      // where this row crosses the outline
      const cuts = [];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        if ((p.y > y) !== (q.y > y)) cuts.push(p.x + ((y - p.y) / (q.y - p.y)) * (q.x - p.x));
      });
      for (let i = 0; i < nx; i++) {
        const x = b.x0 + i * STEP;
        if (cuts.filter((v) => v < x).length % 2) d[i + j * nx] = edgeDist(x, y, pts);
      }
    }
    for (let pass = 0; pass < passes; pass++) {
      // box blur, across then down
      const out = new Float32Array(d.length), across = pass % 2 === 0, R = 3;
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          let sum = 0;
          for (let k = -R; k <= R; k++) {
            const a = across ? Math.max(0, Math.min(nx - 1, i + k)) : i;
            const bb = across ? j : Math.max(0, Math.min(ny - 1, j + k));
            sum += d[a + bb * nx];
          }
          out[i + j * nx] = sum / (2 * R + 1);
        }
      }
      d = out;
    }
    const at = (x, y) => {
      const u = Math.max(0, Math.min(nx - 1.001, (x - b.x0) / STEP)), v = Math.max(0, Math.min(ny - 1.001, (b.y1 - y) / STEP));
      const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
      const g = (a, c) => d[a + c * nx];
      return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv;
    };
    return (fields[id] = { b, STEP, nx, ny, d, at });
  }
  // a sprayed burst: each point is coloured by how far it lies in from the edge (and,
  // on a vintage sunburst, how near the warm spot below the bridge), softly blended
  function burst(c, f, shape, PX) {
    const { b, STEP, nx, ny, d } = field(shape, 6);
    const rgb = (u) => colAt(f.stops, u).slice(4, -1).split(',').map(Number);
    const ramp = Array.from({ length: 257 }, (_, i) => rgb(i / 256));
    const small = document.createElement('canvas');
    small.width = nx;
    small.height = ny;
    const sc = small.getContext('2d');
    const img = sc.createImageData(nx, ny);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        let u = Math.min(1, d[i + j * nx] / f.reach);
        if (f.spot) {
          const r = Math.hypot((b.x0 + i * STEP - f.spot[0]) / f.spot[2], (b.y1 - j * STEP - f.spot[1]) / f.spot[3]);
          const v = Math.max(0, Math.min(1, (1.12 - r) / 0.95));
          u = Math.min(u, v * v * (3 - 2 * v));
        }
        img.data.set([...ramp[Math.round(u * 256)], 255], (i + j * nx) * 4);
      }
    }
    sc.putImageData(img, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.drawImage(small, -0.5 * STEP * PX, -0.5 * STEP * PX, nx * STEP * PX, ny * STEP * PX);
  }
  function finishTex(shape, fin) {
    const f = FINISH[fin], pts = outline(shape), b = bounds(pts), PX = 44;
    const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const t = canvasTex('gfin|' + shape + '|' + fin, Math.round(bw * PX), Math.round(bh * PX), (c, cw, ch) => {
      const X = (x) => (x - b.x0) * PX, Y = (y) => (b.y1 - y) * PX;
      if (f.stops) burst(c, f, shape, PX);
      else {
        c.fillStyle = f.solid;
        c.fillRect(0, 0, cw, ch);
      }
      if (f.grain) grain(c, cw, ch, f.grain);
      if (f.holes) [-1, 1].forEach((m) => fHole(c, X(m * f.holes[0]), Y(f.holes[1]), f.holes[2] * PX, -m));
    });
    t.repeat.set(1 / bw, 1 / bh);
    t.offset.set(-b.x0 / bw, -b.y0 / bh);
    return t;
  }
  const gloss = (key, params) => M('gtr|' + key, () => new T.MeshPhysicalMaterial({ roughness: 0.34, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.08, envMapIntensity: 0.45, ...params() }));
  const faceMat = (shape, fin) => gloss('face|' + shape + '|' + fin, () => ({ map: finishTex(shape, fin) }));
  const sideMat = (fin) => gloss('side|' + fin, () => ({ color: FINISH[fin].side }));

  /* ------------------------------------------------------------ materials */
  const chrome = () => MAT.chrome();
  // flat plates and covers: less mirror-like, so they stay bright when they face the viewer
  const plate = () => std(0xe4e6e9, 0.3, 0.55);
  const nickel = () => std(0xe6e1d2, 0.3, 0.55);
  const dullNickel = () => std(0xa29e92, 0.4, 0.7);
  const goldM = () => std(0xcaa448, 0.3, 0.85);
  const brass = () => std(0xc89c48, 0.34, 0.9);
  const cream = () => std(0xeee2c0, 0.42);
  const white = () => std(0xf2efe5, 0.36);
  const blk = () => std(0x0d0d0e, 0.4);
  const ivory = () => std(0xf3eddb, 0.4);
  const pearl = () => std(0xe9e6da, 0.22, 0.25);
  const rosew = () => M('gtr|rose', () => new T.MeshStandardMaterial({ map: tex('rosewood'), roughness: 0.6 }));
  const darkRose = () => std(0x241109, 0.45);
  const maple = () => gloss('maple', () => ({ map: tex('maple') }));
  const mahog = () => gloss('mahog', () => ({ color: 0x4e200e }));
  const blackGloss = () => gloss('blkgloss', () => ({ color: 0x040405, envMapIntensity: 0.22, roughness: 0.22 }));
  const tortM = () => M('gtr|tort', () => new T.MeshStandardMaterial({
    roughness: 0.45,
    envMapIntensity: 0.25,
    map: canvasTex('gtr-tort', 256, 256, (c, w, h) => {
      c.fillStyle = '#3d1508';
      c.fillRect(0, 0, w, h);
      const r = rng(3);
      for (let i = 0; i < 420; i++) {
        c.fillStyle = r() < 0.6 ? `rgba(12,4,2,${0.25 + r() * 0.4})` : `rgba(165,78,26,${0.14 + r() * 0.3})`;
        c.beginPath();
        c.ellipse(r() * w, r() * h, 3 + r() * 10, 1.5 + r() * 4, r() * PI, 0, PI * 2);
        c.fill();
      }
    }, [0.2, 0.2]),
  }));
  // scratchplates are kept fairly matte so black ones stay black in the top-down picture
  const blackPlate = () => std(0x0a0a0b, 0.46, 0, { envMapIntensity: 0.22, key: 'plate' });
  const guardMat = (kind) => (kind === 'tort' ? tortM() : kind === 'black' ? blackPlate() : kind === 'cream' ? cream() : white());

  /* -------------------------------------------------------------- shapes */
  // extrude a closed line from z0 to z0 + h, edges rounded by `bev` without growing the outline
  function solid(g, pts, z0, h, bev, mats, seg = 2) {
    const clean = pts.filter((p, i) => p.distanceTo(pts[(i + 1) % pts.length]) > 0.004);
    const b = Math.max(0, Math.min(bev, h / 2 - 0.002));
    const geo = new T.ExtrudeGeometry(new T.Shape(clean), b > 0.004
      ? { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg }
      : { depth: h, bevelEnabled: false });
    geo.translate(0, 0, z0 + (b > 0.004 ? b : 0));
    return add(g, geo, mats, 0, 0, 0);
  }
  function rr(w, h, r, n = 6) {
    r = Math.min(r, w / 2 - 0.003, h / 2 - 0.003);
    const out = [];
    [[w / 2 - r, h / 2 - r, 0], [r - w / 2, h / 2 - r, 1], [r - w / 2, r - h / 2, 2], [w / 2 - r, r - h / 2, 3]].forEach(([cx, cy, q]) => {
      for (let i = 0; i <= n; i++) {
        const a = (q + i / n) * (PI / 2);
        out.push(V2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
    });
    return out;
  }
  // a rounded block w × h, centred on (x, y), from z0 up by th, turned by rot
  function block(g, w, h, r, z0, th, mat, x, y, rot = 0, bev = 0.035) {
    const m = solid(g, rr(w, h, r), 0, th, bev, mat);
    m.position.set(x, y, z0);
    m.rotation.z = rot;
    return m;
  }
  const poly = (g, list, z0, th, mat, x = 0, y = 0, bev = 0.02) => {
    const m = solid(g, list.map((p) => V2(p[0], p[1])), 0, th, bev, mat);
    m.position.set(x, y, z0);
    return m;
  };
  // a round part standing up off the face
  function disc(g, r, th, mat, x, y, z0, seg = 16) {
    const m = add(g, new T.CylinderGeometry(r, r, th, seg), mat, x, y, z0 + th / 2);
    m.rotation.x = PI / 2;
    return m;
  }
  function ring(g, r0, r1, mat, x, y, z) {
    const m = add(g, new T.RingGeometry(r0, r1, 72), mat, x, y, z);
    m.castShadow = false;
    return m;
  }
  function edgeTube(g, pts, z, r, mat) {
    const curve = new T.CatmullRomCurve3(pts.map((p) => V3(p.x, p.y, z)), true, 'centripetal');
    add(g, new T.TubeGeometry(curve, Math.min(420, pts.length), r, 6, true), mat, 0, 0, 0);
  }
  const KNOB = {
    skirt: [[0, 0], [0.56, 0], [0.56, 0.09], [0.43, 0.14], [0.39, 0.56], [0.33, 0.62], [0, 0.63]],
    dome: [[0, 0], [0.5, 0], [0.5, 0.48], [0.45, 0.6], [0.3, 0.67], [0, 0.69]],
    hat: [[0, 0], [0.5, 0], [0.5, 0.11], [0.37, 0.17], [0.35, 0.55], [0.29, 0.6], [0, 0.6]],
  };
  function knob(g, kind, x, y, z, mat) {
    const m = add(g, new T.LatheGeometry(KNOB[kind].map(([r, h]) => V2(r, h)), 32), mat, x, y, z);
    m.rotation.x = PI / 2;
  }
  function screws(g, pts, z, n, mat = plate()) {
    const step = pts.length / n;
    for (let i = 0; i < n; i++) {
      const p = inward(pts, Math.floor(i * step), 0.17);
      disc(g, 0.085, 0.035, mat, p.x, p.y, z, 10);
    }
  }
  function guardPlate(g, name, z, mat, n = 11) {
    const pts = guardLine(name);
    solid(g, pts, z, 0.08, 0.02, mat, 1);
    if (n) screws(g, pts, z + 0.08, n);
  }

  /* ----------------------------------------------------------------- neck */
  function neck(g, o) {
    const len = o.y1 - o.y0;
    const wAt = (y) => o.w0 + ((o.w1 - o.w0) * (y - o.y0)) / len;
    const fy = (n) => o.y1 - o.scale * (1 - Math.pow(2, -n / 12));
    // fingerboard, then the rounded back under it
    solid(g, [V2(-o.w0 / 2, o.y0), V2(o.w0 / 2, o.y0), V2(o.w1 / 2, o.y1), V2(-o.w1 / 2, o.y1)], o.z, 0.24, 0.025, o.board, 1);
    const back = add(g, new T.CylinderGeometry(o.w1 / 2, o.w0 / 2, len, 24, 1, true, PI / 2, PI), o.back, 0, o.y0 + len / 2, o.z + 0.01);
    back.scale.z = 0.66;
    const fretMat = std(0xd9d9d6, 0.22, 1);
    for (let n = 1; n <= o.frets; n++) {
      const y = fy(n);
      if (y < o.y0 + 0.12) break;
      add(g, new T.BoxGeometry(wAt(y) - 0.04, 0.075, 0.05), fretMat, 0, y, o.z + 0.255);
    }
    if (o.inlay !== 'none') {
      const im = o.inlay === 'black' ? blk() : pearl();
      [3, 5, 7, 9, 12, 15, 17, 19, 21].forEach((n) => {
        if (n > o.frets) return;
        const a = fy(n - 1), b = fy(n), y = (a + b) / 2;
        if (y < o.y0 + 0.25) return;
        if (o.inlay === 'trap') {
          const hw = wAt(y) * 0.36, hh = (a - b) * 0.3;
          poly(g, [[-hw, -hh], [hw, -hh], [hw * 0.86, hh], [-hw * 0.86, hh]], o.z + 0.235, 0.015, im, 0, y, 0);
        } else (n === 12 ? [-0.34, 0.34] : [0]).forEach((x) => disc(g, o.dot || 0.125, 0.012, im, x, y, o.z + 0.24, 16));
      });
    }
    block(g, o.w1 + 0.03, 0.2, 0.05, o.z + 0.12, 0.22, o.nut || ivory(), 0, o.y1 + 0.06);
    if (o.binding) [-1, 1].forEach((s) => rod(g, [(s * o.w0) / 2, o.y0, o.z + 0.2], [(s * o.w1) / 2, o.y1, o.z + 0.2], 0.055, cream(), 8));
    return { wAt, fy };
  }
  // the heel of a set neck: a curved wedge from the back of the neck down the side of the body
  function heel(g, y, w, z, depth, mat) {
    const side = new T.Shape();
    side.moveTo(y - 0.3, z);
    side.lineTo(y + 1.7, z);
    side.quadraticCurveTo(y + 0.45, z - depth * 0.3, y + 0.35, z - depth);
    side.lineTo(y - 0.3, z - depth);
    side.closePath();
    const geo = new T.ExtrudeGeometry(side, { depth: w - 0.3, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.1, bevelOffset: -0.1, bevelSegments: 3 });
    geo.translate(0, 0, -(w - 0.3) / 2);
    geo.applyMatrix4(new T.Matrix4().makeBasis(V3(0, 1, 0), V3(0, 0, 1), V3(1, 0, 0)));
    add(g, geo, mat, 0, 0, 0);
  }

  /* ------------------------------------------------------------ headstock */
  function headstock(g, name, nutY, z, tilt, face, side, sx = 1, sy = 1) {
    const head = new T.Group();
    head.position.set(0, nutY + 0.1, z);
    head.rotation.x = -tilt;
    g.add(head);
    solid(head, headLine(name).map((p) => V2(p.x * sx, p.y * sy)), -0.56, 0.56, 0.06, [face, side], 2);
    return head;
  }
  function headBadge(head, text, style, w, h, x, y, rot = 0) {
    if (!badge) return;
    const m = badge(head, text, style, w * 3, h * 3, x, y, 0.012);
    m.scale.setScalar(1 / 3);
    m.rotation.z = rot;
  }
  // machine heads: a post on the face at (px, py), its button out at (bx, by)
  function tuners(head, style, list) {
    list.forEach(([px, py, bx, by]) => {
      const side = bx < px ? -1 : 1, big = style === 'clover';
      const metal = plate();
      disc(head, big ? 0.3 : 0.19, 0.07, metal, px, py, 0, 20);
      disc(head, big ? 0.16 : 0.09, 0.46, metal, px, py, 0.02, 14);
      block(head, big ? 0.95 : 0.62, big ? 0.72 : 0.5, 0.18, -0.9, 0.36, metal, px + side * 0.14, py);
      rod(head, [px, py, -0.7], [bx, by, -0.3], big ? 0.11 : 0.065, metal, 10);
      if (style === 'oval') {
        const m = disc(head, 0.3, 0.17, metal, bx, by, -0.38, 28);
        m.scale.set(1.5, 1, 0.92);
      } else if (style === 'keystone') {
        const k = [[-0.32, -0.17], [0.16, -0.33], [0.36, -0.27], [0.42, 0], [0.36, 0.27], [0.16, 0.33], [-0.32, 0.17]].map(([x, y]) => [x * side, y]);
        poly(head, k, -0.4, 0.2, cream(), bx, by, 0.06);
      } else if (style === 'clover') {
        const pts = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * PI * 2, rr3 = 0.56 + 0.1 * Math.cos(3 * a);
          pts.push([side * Math.cos(a) * rr3 * 1.02, Math.sin(a) * rr3]);
        }
        poly(head, pts, -0.4, 0.2, metal, bx, by, 0.05);
      } else if (style === 'round') {
        const m = disc(head, 0.4, 0.2, metal, bx, by, -0.4, 28);
        m.scale.set(0.85, 1, 1);
      } else {
        // small round pearl pegs
        disc(head, 0.3, 0.2, pearl(), bx, by, -0.4, 24);
      }
    });
  }
  // strings from the saddle to the nut, then on to their posts
  function stringRun(g, head, o) {
    const n = o.n, dx = o.dx || 0;
    const steel = std(0xdcdcd8, 0.25, 1);
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const x0 = dx - o.sb / 2 + o.sb * k, x1 = dx - o.sn / 2 + o.sn * k;
      const mat = o.mat ? o.mat(i) : steel;
      const r = o.r0 + (o.r1 - o.r0) * k;
      rod(g, [x0, o.yb, o.zb], [x1, o.yn, o.zn], r, mat, 6);
      const p = o.posts && o.posts[i];
      if (head && p) rod(head, [x1, -0.1, o.zn - head.position.z], [p[0], p[1], o.pz || 0.36], r, mat, 6);
    }
  }
  const six = (xs, ys, bx) => [...ys.map((y) => [-xs, y, -bx, y]), ...ys.slice().reverse().map((y) => [xs, y, bx, y])];

  /* --------------------------------------------------------------- bodies */
  // a flat solid slab or a hollow box: finish on top, wood or paint round the sides
  function body(g, sp, bev, seg = 4) {
    const pts = outline(sp.shape);
    solid(g, pts, 0, sp.t, bev, [faceMat(sp.shape, sp.finish), sideMat(sp.finish)], seg);
    return pts;
  }
  // a hollow flat-top box: darker back, bound edges and an inner purfling line
  function box3(g, sp, bind = cream(), line = darkRose()) {
    const pts = body(g, sp, 0.16, 3);
    solid(g, insetLine(pts, 0.2), -0.02, 0.03, 0, sideMat(sp.finish));
    edgeTube(g, insetLine(pts, 0.05), sp.t - 0.05, 0.085, bind);
    edgeTube(g, insetLine(pts, 0.05), 0.07, 0.085, bind);
    if (line) edgeTube(g, insetLine(pts, 0.27), sp.t - 0.012, 0.028, line);
    return pts;
  }
  function soundHole(g, y, r, z) {
    disc(g, r, 0.01, std(0x0a0603, 0.95), 0, y, z, 64);
    // the braces and label seen dimly inside
    disc(g, r * 0.42, 0.004, std(0x3a2008, 0.9), 0, y - r * 0.05, z + 0.01, 32);
    add(g, new T.BoxGeometry(r * 1.7, 0.2, 0.004), std(0x2a1707, 0.9), 0, y + r * 0.42, z + 0.011);
    ring(g, r, r + 0.05, cream(), 0, y, z + 0.016);
  }
  const pins = (g, xs, y, z, mat = ivory()) => xs.forEach((x) => {
    disc(g, 0.15, 0.09, mat, x, y, z, 14);
    disc(g, 0.05, 0.02, blk(), x, y, z + 0.09, 8);
  });
  const spread = (n, w) => Array.from({ length: n }, (_, i) => -w / 2 + (w * i) / (n - 1));

  /* --------------------------------------------------------------- models */
  const MODELS = {
    strat(g, sp) {
      body(g, sp, 0.3, 5);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.1;
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 22, board: sp.board === 'maple' ? maple() : rosew(), back: maple(), inlay: sp.board === 'maple' ? 'black' : 'pearl' });
      guardPlate(g, 'strat', top, guardMat(sp.guard), 11);
      const z = top + 0.08;
      const cover = sp.guard === 'white' && sp.finish === 'black' ? white() : cream();
      // three single coils, the bridge one slanted
      [[12.0, 0], [9.6, 0], [7.35, -0.2]].forEach(([y, a]) => {
        block(g, 3.3, 0.86, 0.43, z, 0.05, cover, 0, y, a);
        block(g, 2.78, 0.66, 0.33, z + 0.04, 0.3, cover, 0, y, a, 0.08);
        spread(6, 2.1).forEach((x) => disc(g, 0.085, 0.03, dullNickel(), x * Math.cos(a), y + x * Math.sin(a), z + 0.34, 12));
      });
      // tremolo: plate, six saddles and the arm
      block(g, 3.2, 2.25, 0.18, top, 0.14, plate(), 0, 5.0);
      spread(6, 2.1).forEach((x, i) => block(g, 0.36, 1.0, 0.1, top + 0.13, 0.3, plate(), x, 5.1 - (i % 3) * 0.03));
      spread(6, 2.1).forEach((x) => disc(g, 0.07, 0.02, blk(), x, 4.3, top + 0.14, 8));
      rod(g, [1.45, 4.55, top + 0.15], [1.75, 6.1, top + 0.82], 0.1, chrome(), 10);
      rod(g, [1.75, 6.1, top + 0.82], [1.3, 10.1, top + 0.9], 0.1, chrome(), 10);
      rod(g, [1.3, 10.1, top + 0.9], [1.24, 10.75, top + 0.91], 0.17, cover, 12);
      [[2.0, 6.9], [3.55, 6.05], [4.95, 4.95]].forEach(([x, y]) => {
        knob(g, 'skirt', x, y, z, cover);
      });
      // five-way switch
      block(g, 0.13, 1.0, 0.05, z - 0.01, 0.03, blk(), 3.45, 7.8, 0.62, 0);
      rod(g, [3.45, 7.8, z], [3.75, 7.75, z + 0.72], 0.06, chrome(), 8);
      sphere(g, 0.16, cover, 3.76, 7.75, z + 0.75, 12);
      // boat-shaped jack plate
      block(g, 3.0, 1.15, 0.57, top, 0.07, plate(), 3.55, 3.3, 0.72);
      disc(g, 0.36, 0.07, chrome(), 3.55, 3.3, top + 0.07, 20);
      disc(g, 0.22, 0.02, blk(), 3.55, 3.3, top + 0.14, 16);
      [[-4.15, 18.05], [0, 0.18]].forEach(([x, y]) => sphere(g, 0.24, chrome(), x, y, top / 2, 12));
      const head = headstock(g, 'strat', nutY, bz + 0.1, 0, maple(), maple());
      const posts = [[-0.65, 1.55], [-0.37, 2.55], [-0.1, 3.53], [0.17, 4.53], [0.45, 5.51], [0.7, 6.53]];
      tuners(head, 'oval', posts.map(([x, y]) => [x, y, x - 0.88, y + 0.44]));
      disc(head, 0.14, 0.1, chrome(), 0.59, 2.65, 0, 12);
      if (sp.badge) headBadge(head, 'Sender', 'ink', 3.1, 0.9, 1.17, 3.75, 1.33);
      stringRun(g, head, { n: 6, sb: 2.1, yb: 5.15, zb: top + 0.47, sn: sp.nutW * 0.82, yn: nutY, zn: bz + 0.35, r0: 0.024, r1: 0.011, posts });
      return { nutY, bz, face: top + 0.1 };
    },
    tele(g, sp) {
      body(g, sp, 0.2, 4);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.1;
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 21, board: sp.board === 'maple' ? maple() : rosew(), back: maple(), inlay: sp.board === 'maple' ? 'black' : 'pearl' });
      guardPlate(g, 'tele', top, guardMat(sp.guard), 8);
      // neck pickup
      block(g, 2.5, 0.72, 0.36, top + 0.08, 0.28, plate(), -0.1, 12.1, 0, 0.09);
      // the tray bridge with raised sides, the slanted black pickup and three brass saddles
      block(g, 3.35, 3.55, 0.12, top, 0.07, plate(), 0, 6.8);
      [-1.62, 1.62].forEach((x) => block(g, 0.13, 3.2, 0.06, top + 0.06, 0.34, plate(), x, 6.7));
      block(g, 2.9, 0.82, 0.4, top + 0.07, 0.24, blk(), -0.08, 7.52, -0.36, 0.06);
      spread(6, 2.1).forEach((x) => disc(g, 0.08, 0.03, dullNickel(), -0.08 + x * Math.cos(-0.36), 7.52 + x * Math.sin(-0.36), top + 0.31, 12));
      [-0.95, 0, 0.95].forEach((x) => rod(g, [x - 0.42, 5.7, top + 0.25], [x + 0.42, 5.7, top + 0.25], 0.18, brass(), 14));
      // control plate with the switch and two knurled knobs
      block(g, 1.23, 6.33, 0.6, top, 0.07, plate(), 3.6, 5.4);
      block(g, 0.13, 1.0, 0.05, top + 0.06, 0.02, blk(), 3.57, 7.45, 0, 0);
      rod(g, [3.57, 7.4, top + 0.07], [3.5, 7.2, top + 0.6], 0.06, chrome(), 8);
      block(g, 0.3, 0.55, 0.12, top + 0.55, 0.26, blk(), 3.5, 7.18, 0.3);
      [5.69, 3.07].forEach((y) => {
        knob(g, 'dome', 3.58, y, top + 0.07, chrome());
        torus(g, 0.45, 0.035, dullNickel(), 3.58, y, top + 0.45, 0, 48);
      });
      [[-3.05, 16.05], [0.25, 0.18]].forEach(([x, y]) => sphere(g, 0.24, chrome(), x, y, top / 2, 12));
      const head = headstock(g, 'tele', nutY, bz + 0.1, 0, maple(), maple());
      const posts = [[-0.66, 1.36], [-0.37, 2.27], [-0.12, 3.17], [0.17, 4.05], [0.39, 4.95], [0.64, 5.88]];
      tuners(head, 'oval', posts.map(([x, y]) => [x, y, x - 0.9, y + 0.42]));
      disc(head, 0.14, 0.1, chrome(), 0.45, 2.55, 0, 12);
      if (sp.badge) headBadge(head, 'Sender', 'ink', 2.5, 0.74, 1.02, 3.35, 1.33);
      stringRun(g, head, { n: 6, sb: 2.15, yb: 5.7, zb: top + 0.47, sn: sp.nutW * 0.82, yn: nutY, zn: bz + 0.35, r0: 0.024, r1: 0.011, posts });
      return { nutY, bz, face: top + 0.1 };
    },
    lespaul(g, sp) {
      const pts = body(g, sp, 0.07, 2);
      const t = sp.t, rise = 0.62;
      const lift = (d) => {
        const u = Math.min(d / 3.4, 1);
        return rise * u * u * (3 - 2 * u);
      };
      const soft = field(sp.shape, 4);
      const height = (x, y) => lift(Math.max(0, soft.at(x, y) - 0.12));
      const topZ = (x, y) => t + 0.02 + height(x, y);
      add(g, carved(sp.shape, t + 0.02, lift, height), faceMat(sp.shape, sp.finish), 0, 0, 0);
      edgeTube(g, insetLine(pts, 0.04), t - 0.02, 0.11, cream());
      const nutY = sp.saddle + sp.scale, bz = t + rise + 0.06;
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 22, board: rosew(), back: mahog(), inlay: 'trap', binding: true });
      block(g, sp.endW, 1.4, 0.3, t, rise + 0.08, mahog(), 0, 14.6);
      // two covered humbuckers in cream rings
      [[13.1, 0.42], [8.96, -0.42]].forEach(([y, sy]) => {
        const z = topZ(0, y) - 0.1;
        block(g, 3.15, 1.74, 0.22, z, 0.22, cream(), 0, y);
        block(g, 2.78, 1.46, 0.26, z + 0.18, 0.28, nickel(), 0, y, 0, 0.07);
        spread(6, 2.2).forEach((x) => disc(g, 0.1, 0.03, dullNickel(), x, y + sy, z + 0.46, 12));
      });
      // bridge with six saddles on two posts, then the stop bar
      const zb = topZ(0, sp.saddle) + 0.62;
      block(g, 3.55, 0.38, 0.17, zb - 0.38, 0.24, nickel(), 0, sp.saddle - 0.05);
      spread(6, 2.05).forEach((x) => block(g, 0.2, 0.3, 0.05, zb - 0.16, 0.14, nickel(), x, sp.saddle));
      [-1.9, 1.9].forEach((x) => disc(g, 0.22, zb - 0.3 - topZ(x, sp.saddle), nickel(), x, sp.saddle - 0.05, topZ(x, sp.saddle), 16));
      const zs = topZ(0, 5.77) + 0.3;
      block(g, 4.1, 0.46, 0.22, zs - 0.06, 0.24, nickel(), 0, 5.77);
      [-2.0, 2.0].forEach((x) => disc(g, 0.27, zs + 0.22 - topZ(x, 5.77), nickel(), x, 5.77, topZ(x, 5.77) - 0.02, 16));
      spread(6, 2.05).forEach((x) => rod(g, [x, 5.75, zs + 0.17], [x, sp.saddle, zb], 0.016, std(0xdcdcd8, 0.25, 1), 6));
      // four amber top-hat knobs
      const amber = gloss('amber', () => ({ color: 0xb0761c, roughness: 0.18 }));
      [[5.02, 6.35], [3.2, 5.35], [4.85, 3.95], [3.25, 2.95]].forEach(([x, y]) => {
        const z = topZ(x, y) - 0.03;
        knob(g, 'hat', x, y, z, amber);
        disc(g, 0.23, 0.02, nickel(), x, y, z + 0.6, 20);
      });
      // pickup switch, its washer sitting clear of the curve
      const sz = Math.max(topZ(-3.0, 14.8), topZ(-2.4, 14.8), topZ(-3.0, 14.2), topZ(-2.55, 14.35));
      disc(g, 0.62, 0.05, cream(), -3.0, 14.8, sz, 28);
      disc(g, 0.2, 0.14, nickel(), -3.0, 14.8, sz, 14);
      rod(g, [-3.0, 14.8, sz + 0.1], [-3.28, 15.15, sz + 0.62], 0.07, nickel(), 8);
      sphere(g, 0.17, cream(), -3.3, 15.18, sz + 0.66, 12);
      // raised cream pickguard on the treble side
      const pz = topZ(2.4, 11) + 0.2;
      solid(g, guardLine('lespaul'), pz, 0.09, 0.025, cream(), 1);
      disc(g, 0.13, 0.11, nickel(), 3.4, 9.4, pz, 12);
      sphere(g, 0.24, nickel(), 0, 0.18, t / 2, 12);
      const head = headstock(g, 'gibson', nutY, bz + 0.16, 0.2, blackGloss(), mahog(), 1, 1.06);
      gibsonFace(head, sp);
      const list = six(0.85, [2.5, 3.8, 5.1], 1.88);
      tuners(head, 'keystone', list);
      stringRun(g, head, { n: 6, sb: 2.05, yb: sp.saddle, zb, sn: sp.nutW * 0.82, yn: nutY, zn: bz + 0.35, r0: 0.024, r1: 0.011, posts: list });
      return { nutY, bz, face: t + rise + 0.1 };
    },
    bass(g, sp) {
      body(g, sp, 0.32, 5);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.12, j = sp.pickups === 'jj';
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 20, board: sp.board === 'maple' ? maple() : rosew(), back: maple(), inlay: sp.board === 'maple' ? 'black' : 'pearl', dot: 0.15 });
      guardPlate(g, j ? 'jbass' : 'pbass', top, guardMat(sp.guard), j ? 10 : 13);
      const z = top + 0.08;
      const pick = (x, y, w, h, poles) => {
        block(g, w, h, 0.14, z - 0.02, 0.4, std(0x1b1b1e, 0.28), x, y, 0, 0.09);
        poles.forEach((px) => disc(g, 0.11, 0.025, plate(), x + px, y, z + 0.38, 12));
      };
      const pairs = (xs) => xs.flatMap((x) => [x - 0.17, x + 0.17]);
      if (j) {
        pick(-0.02, 9.03, 3.55, 0.76, pairs([-1.1, -0.37, 0.37, 1.1]));
        pick(0.0, 5.56, 3.8, 0.76, pairs([-1.16, -0.39, 0.39, 1.16]));
        solid(g, guardLine('jplate'), top, 0.08, 0.02, plate(), 1);
        [[3.17, 7.35], [4.02, 6.17], [4.86, 5.0]].forEach(([x, y]) => {
          knob(g, 'dome', x, y, top + 0.08, chrome());
          disc(g, 0.3, 0.03, blk(), x, y, top + 0.76, 20);
        });
        disc(g, 0.3, 0.07, chrome(), 5.75, 3.6, top + 0.08, 18);
        disc(g, 0.17, 0.02, blk(), 5.75, 3.6, top + 0.15, 14);
      } else {
        pick(-1.0, 8.4, 2.3, 0.82, pairs([-0.55, 0.3]));
        pick(0.6, 7.45, 2.3, 0.82, pairs([-0.3, 0.55]));
        [[4.5, 5.3], [4.7, 3.25]].forEach(([x, y]) => {
          knob(g, 'dome', x, y, z, chrome());
          torus(g, 0.45, 0.035, dullNickel(), x, y, z + 0.4, 0, 48);
        });
        disc(g, 0.42, 0.1, chrome(), 3.9, 1.6, top, 20);
        disc(g, 0.22, 0.02, blk(), 3.9, 1.6, top + 0.1, 16);
      }
      // bent-plate bridge and four barrel saddles
      block(g, 3.3, 1.95, 0.22, top, 0.13, plate(), 0, 1.95);
      block(g, 3.3, 0.28, 0.1, top + 0.11, 0.42, plate(), 0, 1.12);
      spread(4, 2.25).forEach((x) => {
        rod(g, [x, 2.15, top + 0.38], [x, 2.85, top + 0.38], 0.2, chrome(), 14);
        rod(g, [x, 1.2, top + 0.38], [x, 2.2, top + 0.38], 0.055, chrome(), 8);
      });
      [[-3.9, 19.6], [0.23, 0.24]].forEach(([x, y]) => sphere(g, 0.3, chrome(), x, y, top / 2, 12));
      const head = headstock(g, 'fbass', nutY, bz + 0.1, 0, maple(), maple());
      const posts = [[-0.85, 1.51], [-0.5, 3.41], [-0.14, 5.36], [0.22, 7.3]];
      tuners(head, 'clover', [[-0.85, 1.51, -2.32, 2.3], [-0.5, 3.41, -1.96, 4.13], [-0.14, 5.36, -1.57, 5.99], [0.22, 7.3, -1.21, 7.94]]);
      disc(head, 0.17, 0.1, chrome(), 0.62, 4.7, 0, 12);
      if (sp.badge) headBadge(head, 'Sender', 'ink', 3.7, 1.06, 0.92, 3.3, 1.36);
      stringRun(g, head, { n: 4, sb: 2.25, yb: sp.saddle + 0.1, zb: top + 0.6, sn: sp.nutW * 0.74, yn: nutY, zn: bz + 0.37, r0: 0.052, r1: 0.024, posts });
      return { nutY, bz, face: top + 0.12 };
    },
    jumbo(g, sp) {
      // flat-top acoustics: round-shoulder sunburst, natural dreadnought and the 12-string
      const slope = sp.shape === 'j45';
      box3(g, sp);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.02, twelve = sp.strings === 12;
      const hy = slope ? 14.4 : 14.1, hr = slope ? 1.9 : 1.98;
      soundHole(g, hy, hr, top + 0.004);
      ring(g, hr + 0.16, hr + 0.23, cream(), 0, hy, top + 0.015);
      ring(g, hr + 0.33, hr + 0.62, slope ? cream() : darkRose(), 0, hy, top + 0.012);
      ring(g, hr + 0.36, hr + 0.59, slope ? darkRose() : std(0x6a4a26, 0.5), 0, hy, top + 0.018);
      if (!slope) ring(g, hr + 0.72, hr + 0.8, darkRose(), 0, hy, top + 0.016);
      solid(g, guardLine(slope ? 'j45' : 'dread'), top + 0.004, 0.05, 0.015, guardMat('tort'), 1);
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 20, board: rosew(), back: mahog(), inlay: 'pearl', binding: twelve });
      heel(g, sp.BL, 1.5, top - 0.2, 2.8, mahog());
      // bridge, saddle and pins
      let zb = top + 0.62;
      if (slope) {
        block(g, 6.0, 1.46, 0.62, top, 0.24, rosew(), 0, 8.78);
        block(g, 3.3, 1.46, 0.3, top + 0.2, 0.14, rosew(), 0, 8.78);
        block(g, 2.95, 0.13, 0.05, top + 0.32, 0.24, ivory(), 0, sp.saddle + 0.12);
        pins(g, spread(6, 2.2), 8.45, top + 0.33);
        [-1.75, 1.75].forEach((x) => disc(g, 0.13, 0.02, pearl(), x, 8.6, top + 0.24, 14));
      } else {
        solid(g, guardLine('bridge_dread'), top, 0.3, 0.07, rosew(), 2);
        block(g, 2.95, 0.13, 0.05, top + 0.26, 0.28, ivory(), 0, sp.saddle + 0.1);
        pins(g, spread(6, 2.2), twelve ? 8.22 : 8.1, top + 0.3);
        if (twelve) pins(g, spread(6, 2.2).map((x) => x + 0.17), 7.82, top + 0.3);
      }
      let head;
      if (slope) {
        head = headstock(g, 'gibson', nutY, bz + 0.16, 0.2, blackGloss(), mahog(), 1, 1.02);
        gibsonFace(head, sp);
      } else {
        head = headstock(g, 'dread', nutY, bz + 0.16, 0.2, gloss('rwhead', () => ({ color: 0x170a05, envMapIntensity: 0.22 })), mahog(), twelve ? 1.05 : 1, twelve ? 1.06 : 1);
        if (sp.badge) headBadge(head, 'Gibbon', 'pearl', 1.9, 0.62, 0, twelve ? 6.0 : 5.6);
      }
      const list = twelve ? six(0.82, [1.0, 1.85, 2.7, 3.55, 4.4, 5.25], 2.0) : six(0.82, slope ? [2.45, 3.75, 5.05] : [1.7, 3.15, 4.6], 1.9);
      tuners(head, slope ? 'keystone' : 'round', list);
      const yn = nutY, zn = bz + 0.34, sn = sp.nutW * 0.82;
      const yb = sp.saddle + 0.12;
      const bronze = std(0xd2b27a, 0.3, 0.9);
      stringRun(g, head, { n: 6, sb: 2.2, yb, zb, sn, yn, zn, r0: 0.026, r1: 0.012, mat: (i) => (i < 4 ? bronze : std(0xdcdcd8, 0.25, 1)), posts: twelve ? list.filter((_, i) => (i < 6 ? i % 2 === 0 : i % 2 === 1)) : list });
      // the second string of each course
      if (twelve) stringRun(g, head, { n: 6, dx: 0.11, sb: 2.2, yb: yb - 0.35, zb: zb - 0.05, sn, yn, zn, r0: 0.014, r1: 0.011, posts: list.filter((_, i) => (i < 6 ? i % 2 === 1 : i % 2 === 0)) });
      // strings run on from the saddle into the pins
      spread(6, 2.2).forEach((x) => rod(g, [x, yb, zb], [x, twelve ? 8.22 : slope ? 8.45 : 8.1, top + 0.4], 0.016, bronze, 5));
      return { nutY, bz, face: top + 0.1 };
    },
    classical(g, sp) {
      box3(g, sp, std(0x2b1308, 0.35), std(0xf0e2bb, 0.4));
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.02;
      soundHole(g, 13.3, 1.66, top + 0.004);
      // mosaic rosette
      const R = 2.55;
      const ros = M('gtr|rosette', () => new T.MeshStandardMaterial({
        roughness: 0.45,
        map: canvasTex('gtr-rosette', 512, 512, (c, w) => {
          const k = w / 2 / R, mid = w / 2;
          const circle = (r, col, lw) => {
            c.strokeStyle = col;
            c.lineWidth = lw * k;
            c.beginPath();
            c.arc(mid, mid, r * k, 0, PI * 2);
            c.stroke();
          };
          circle(2.14, '#d9bd84', 0.8);
          [[1.79, '#2a1208', 0.05], [1.87, '#2a1208', 0.03], [2.14, '#4a220e', 0.36], [2.41, '#2a1208', 0.03], [2.49, '#2a1208', 0.05]].forEach((a) => circle(...a));
          const cols = ['#a7381c', '#e6d5a8', '#1d5a46', '#d99a2b'];
          for (let ringNo = 0; ringNo < 3; ringNo++) {
            const r = (2.04 + ringNo * 0.1) * k;
            for (let i = 0; i < 120; i++) {
              const a = ((i + ringNo * 0.5) / 120) * PI * 2;
              c.fillStyle = cols[(i + ringNo * 2 + (i >> 2)) % 4];
              c.fillRect(mid + Math.cos(a) * r - 2.4, mid + Math.sin(a) * r - 2.4, 4.8, 4.8);
            }
          }
        }),
      }));
      ring(g, 1.76, R, ros, 0, 13.3, top + 0.014);
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 19, board: std(0x1a0f09, 0.45), back: mahog(), inlay: 'none' });
      heel(g, sp.BL, 1.7, top - 0.2, 2.4, mahog());
      // tie bridge: a long flat wing, the saddle and the block the strings knot round
      block(g, 7.2, 1.18, 0.14, top, 0.17, darkRose(), 0, 5.95);
      block(g, 3.1, 0.62, 0.08, top + 0.14, 0.2, darkRose(), 0, 5.68);
      block(g, 2.9, 0.1, 0.04, top + 0.15, 0.3, ivory(), 0, sp.saddle + 0.1);
      block(g, 3.1, 0.16, 0.03, top + 0.33, 0.02, std(0xe8d7ae, 0.5), 0, 5.48, 0, 0);
      const yb = sp.saddle + 0.1, zb = top + 0.5;
      const nylon = std(0xf1ecdc, 0.28, 0.05);
      const wound = std(0xd9d6cb, 0.3, 0.9);
      spread(6, 2.3).forEach((x, i) => rod(g, [x, yb, zb], [x, 5.5, top + 0.36], 0.022, i < 3 ? wound : nylon, 6));
      const head = headstock(g, 'classical', nutY, bz + 0.18, 0.2, gloss('clhead', () => ({ color: 0x2e1208, envMapIntensity: 0.25 })), mahog());
      // two slots with white rollers, pegs on the side plates
      [-1, 1].forEach((s) => {
        block(head, 0.55, 4.0, 0.27, -0.02, 0.03, std(0x060302, 0.9), s * 0.57, 2.75, 0, 0);
        block(head, 0.09, 3.9, 0.04, -0.5, 0.42, goldM(), s * 1.47, 2.82);
        [1.55, 2.82, 4.1].forEach((y) => {
          rod(head, [s * 0.32, y, 0.0], [s * 0.82, y, 0.0], 0.13, ivory(), 14);
          rod(head, [s * 1.45, y, -0.28], [s * 1.95, y, -0.28], 0.06, goldM(), 8);
          disc(head, 0.3, 0.2, pearl(), s * 2.12, y, -0.38, 24);
        });
      });
      const posts = [[-0.57, 1.55], [-0.57, 2.82], [-0.57, 4.1], [0.57, 4.1], [0.57, 2.82], [0.57, 1.55]];
      stringRun(g, head, { n: 6, sb: 2.3, yb, zb, sn: sp.nutW * 0.84, yn: nutY, zn: bz + 0.34, r0: 0.028, r1: 0.022, mat: (i) => (i < 3 ? wound : nylon), posts, pz: 0.14 });
      return { nutY, bz, face: top + 0.1 };
    },
    reso(g, sp) {
      box3(g, sp, cream(), null);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.3;
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 19, board: rosew(), back: mahog(), inlay: 'pearl', binding: true });
      heel(g, sp.BL, 1.6, top - 0.1, 2.2, mahog());
      // nickel coverplate with cut-outs over the cone
      disc(g, 5.0, 0.24, nickel(), 0, sp.saddle, top, 72);
      const cover = M('gtr|resoCover', () => new T.MeshStandardMaterial({
        roughness: 0.3,
        metalness: 0.85,
        map: canvasTex('gtr-resoCover', 512, 512, (c, w) => {
          const mid = w / 2;
          c.fillStyle = '#d9d6cc';
          c.fillRect(0, 0, w, w);
          c.fillStyle = '#15130f';
          [[178, 24, 15, 30], [118, 16, 12, 22]].forEach(([r, n, a, b]) => {
            for (let i = 0; i < n; i++) {
              c.save();
              c.translate(mid, mid);
              c.rotate((i / n) * PI * 2);
              c.beginPath();
              c.moveTo(r - b, 0);
              c.lineTo(r, -a);
              c.lineTo(r + b, 0);
              c.lineTo(r, a);
              c.closePath();
              c.fill();
              c.restore();
            }
          });
          c.strokeStyle = '#8f8b80';
          c.lineWidth = 5;
          [240, 214, 82].forEach((r) => {
            c.beginPath();
            c.arc(mid, mid, r, 0, PI * 2);
            c.stroke();
          });
        }),
      }));
      add(g, new T.CircleGeometry(4.96, 72), cover, 0, sp.saddle, top + 0.245);
      torus(g, 5.0, 0.14, nickel(), 0, sp.saddle, top + 0.2, 0, 96);
      screws(g, rr(9.4, 9.4, 4.69, 12).map((p) => V2(p.x, p.y + sp.saddle)), top + 0.26, 8, dullNickel());
      // hand rest over the bridge, and the trapeze tailpiece
      poly(g, [[-1.75, 0], [-1.25, -0.75], [1.25, -0.75], [1.75, 0], [1.25, 0.75], [-1.25, 0.75]], top + 0.56, 0.16, nickel(), 0, sp.saddle - 0.55, 0.06);
      [-1.45, 1.45].forEach((x) => disc(g, 0.13, 0.34, nickel(), x, sp.saddle - 0.55, top + 0.24, 12));
      [-1, 1].forEach((s) => rod(g, [s * 1.1, sp.saddle - 1.4, top + 0.55], [s * 0.3, 1.0, top + 0.3], 0.1, nickel(), 10));
      block(g, 1.3, 1.5, 0.4, top, 0.14, nickel(), 0, 0.85);
      const head = headstock(g, 'gibson', nutY, bz + 0.14, 0.2, gloss('resohead', () => ({ color: 0x1c0b05 })), mahog());
      const list = six(0.85, [2.4, 3.65, 4.9], 1.88);
      tuners(head, 'keystone', list);
      if (sp.badge) headBadge(head, 'Gibbon', 'pearl', 1.9, 0.62, 0, 5.5);
      stringRun(g, head, { n: 6, sb: 2.15, yb: sp.saddle - 1.4, zb: top + 0.66, sn: sp.nutW * 0.82, yn: nutY, zn: bz + 0.34, r0: 0.026, r1: 0.012, posts: list });
      return { nutY, bz, face: top + 0.4 };
    },
    abass(g, sp) {
      box3(g, sp);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.02;
      soundHole(g, 14.3, 1.95, top + 0.004);
      ring(g, 2.12, 2.2, darkRose(), 0, 14.3, top + 0.015);
      ring(g, 2.3, 2.56, darkRose(), 0, 14.3, top + 0.012);
      solid(g, guardLine('abass'), top + 0.004, 0.05, 0.015, blackPlate(), 1);
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 22, board: rosew(), back: maple(), inlay: 'pearl', dot: 0.15 });
      heel(g, sp.BL, 1.5, top - 0.2, 2.6, maple());
      block(g, 6.5, 1.5, 0.7, top, 0.26, rosew(), 0, 6.95);
      block(g, 2.9, 0.14, 0.05, top + 0.22, 0.34, ivory(), 0, sp.saddle + 0.05);
      pins(g, spread(4, 2.3), 6.7, top + 0.26);
      const head = headstock(g, 'dread', nutY, bz + 0.16, 0.2, blackGloss(), maple(), 1.05, 1.02);
      const list = [[-0.82, 2.0, -1.9, 2.0], [-0.82, 4.3, -1.9, 4.3], [0.82, 4.3, 1.9, 4.3], [0.82, 2.0, 1.9, 2.0]];
      tuners(head, 'clover', list);
      if (sp.badge) headBadge(head, 'Sender', 'pearl', 1.9, 0.62, 0, 5.6);
      const yb = sp.saddle + 0.05, zb = top + 0.62;
      stringRun(g, head, { n: 4, sb: 2.3, yb, zb, sn: sp.nutW * 0.74, yn: nutY, zn: bz + 0.36, r0: 0.05, r1: 0.024, posts: list });
      spread(4, 2.3).forEach((x) => rod(g, [x, yb, zb], [x, 6.7, top + 0.34], 0.03, std(0xd2b27a, 0.3, 0.9), 6));
      return { nutY, bz, face: top + 0.1 };
    },
    mandolin(g, sp) {
      box3(g, sp, cream(), null);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.28;
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 20, board: rosew(), back: mahog(), inlay: 'pearl', dot: 0.08 });
      heel(g, sp.BL, 1.1, top - 0.1, 1.2, mahog());
      // tailpiece cover, floating bridge on two thumbwheels and a raised finger rest
      poly(g, [[-0.9, 0.1], [0.9, 0.1], [0.75, 1.9], [0, 2.7], [-0.75, 1.9]], top, 0.34, nickel(), 0, 0, 0.1);
      block(g, 3.1, 0.3, 0.1, top + 0.24, 0.42, std(0x1a0f09, 0.45), 0, sp.saddle);
      [-1.1, 1.1].forEach((x) => disc(g, 0.19, 0.3, nickel(), x, sp.saddle, top, 12));
      solid(g, smooth('mandoguard', [[0.95, 6.1], [1.7, 6.2], [1.95, 7.6], [1.75, 9.0], [1.9, 10.2], [1.45, 10.7], [0.92, 10.45], [0.92, 8.2]]), top + 0.4, 0.08, 0.02, tortM(), 1);
      const head = headstock(g, 'mandolin', nutY, bz + 0.12, 0.22, blackGloss(), mahog());
      const ys = [2.0, 3.25, 4.5, 5.75];
      const list = [...ys.map((y) => [-0.72, y, -1.95, y]), ...ys.slice().reverse().map((y) => [0.72, y, 1.95, y])];
      tuners(head, 'pearl', list);
      if (sp.badge) headBadge(head, 'Gibbon', 'pearl', 1.3, 0.45, 0, 6.7);
      // eight strings in four pairs
      const zn = bz + 0.33, zb = top + 0.7;
      [-0.07, 0.07].forEach((dx, j) => {
        stringRun(g, head, { n: 4, dx, sb: 1.5, yb: sp.saddle, zb, sn: sp.nutW * 0.74, yn: nutY, zn, r0: 0.018, r1: 0.009, posts: list.filter((_, i) => i % 2 === j) });
        spread(4, 1.5).forEach((x) => rod(g, [x + dx, sp.saddle, zb], [x * 0.7 + dx, 2.3, top + 0.35], 0.01, std(0xdcdcd8, 0.25, 1), 5));
      });
      return { nutY, bz, face: top + 0.3 };
    },
    ukulele(g, sp) {
      box3(g, sp, cream(), null);
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.02;
      soundHole(g, 6.3, 0.98, top + 0.004);
      ring(g, 1.12, 1.28, cream(), 0, 6.3, top + 0.012);
      ring(g, 1.36, 1.41, cream(), 0, 6.3, top + 0.012);
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 15, board: std(0x1a0f09, 0.45), back: mahog(), inlay: 'pearl', dot: 0.09 });
      heel(g, sp.BL, 1.1, top - 0.15, 1.4, mahog());
      block(g, 2.7, 0.62, 0.2, top, 0.2, darkRose(), 0, sp.saddle - 0.1);
      block(g, 1.7, 0.09, 0.03, top + 0.17, 0.18, ivory(), 0, sp.saddle);
      const head = headstock(g, 'ukulele', nutY, bz + 0.16, 0.2, gloss('ukehead', () => ({ color: 0x7c3f19 })), mahog());
      const list = [[-0.62, 1.6, -1.55, 1.6], [-0.62, 3.3, -1.55, 3.3], [0.62, 3.3, 1.55, 3.3], [0.62, 1.6, 1.55, 1.6]];
      tuners(head, 'pearl', list);
      if (sp.badge) headBadge(head, 'Gibbon', 'pearl', 1.3, 0.45, 0, 4.15);
      const nylon = std(0xf1ecdc, 0.28, 0.05);
      stringRun(g, head, { n: 4, sb: 1.5, yb: sp.saddle, zb: top + 0.38, sn: sp.nutW * 0.76, yn: nutY, zn: bz + 0.33, r0: 0.022, r1: 0.018, mat: () => nylon, posts: list });
      return { nutY, bz, face: top + 0.1 };
    },
    banjo(g, sp) {
      const cy = 6.3, nutY = sp.saddle + sp.scale, bz = 2.45;
      const rim = gloss('banjoRim', () => ({ color: 0x4a1d0c }));
      // wooden resonator, the metal pot, the skin head and its tension hoop
      disc(g, 6.25, 0.95, rim, 0, cy, 0, 72);
      torus(g, 6.15, 0.11, cream(), 0, cy, 0.95, 0, 96);
      const pot = add(g, new T.CylinderGeometry(5.6, 5.6, 1.4, 72, 1, true), chrome(), 0, cy, 1.65);
      pot.rotation.x = PI / 2;
      disc(g, 5.5, 0.05, std(0xeee9da, 0.75, 0, { map: tex('coated'), key: 'banjoSkin' }), 0, cy, 2.3, 72);
      torus(g, 5.62, 0.17, chrome(), 0, cy, 2.34, 0, 96);
      for (let i = 0; i < 24; i++) {
        const a = ((i + 0.5) / 24) * PI * 2, x = Math.cos(a) * 5.95, y = cy + Math.sin(a) * 5.95;
        rod(g, [x, y, 0.95], [x, y, 2.4], 0.085, plate(), 8);
        disc(g, 0.15, 0.16, plate(), x, y, 1.25, 8);
      }
      poly(g, [[-0.55, 0.3], [0.55, 0.3], [0.85, 2.5], [-0.85, 2.5]], 2.5, 0.14, plate(), 0, 0, 0.05);
      block(g, 2.7, 0.2, 0.06, 2.35, 0.62, maple(), 0, sp.saddle);
      block(g, 2.7, 0.1, 0.03, 2.96, 0.07, std(0x1a0f09, 0.45), 0, sp.saddle, 0, 0);
      const nk = neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 22, board: std(0x1a0f09, 0.45), back: maple(), inlay: 'pearl', dot: 0.11, binding: true });
      const head = headstock(g, 'banjo', nutY, bz + 0.1, 0.2, blackGloss(), maple());
      const list = [[-0.66, 2.0, -1.72, 2.0], [-0.66, 4.6, -1.72, 4.6], [0.66, 4.6, 1.72, 4.6], [0.66, 2.0, 1.72, 2.0]];
      tuners(head, 'pearl', list);
      poly(head, [[0, -0.55], [0.3, 0], [0, 0.55], [-0.3, 0]], 0, 0.015, pearl(), 0, 3.3, 0);
      if (sp.badge) headBadge(head, 'Gibbon', 'pearl', 1.6, 0.52, 0, 5.4);
      stringRun(g, head, { n: 4, sb: 1.65, yb: sp.saddle, zb: 3.06, sn: sp.nutW * 0.7, yn: nutY, zn: bz + 0.33, r0: 0.016, r1: 0.01, posts: list });
      // the short fifth string and its peg half way up the neck
      const y5 = nk.fy(5), x5 = -(nk.wAt(y5) / 2 + 0.14);
      rod(g, [x5 + 0.1, y5, bz + 0.2], [x5 - 0.55, y5, bz + 0.05], 0.09, chrome(), 8);
      disc(g, 0.24, 0.14, pearl(), x5 - 0.66, y5, bz - 0.02, 16);
      rod(g, [-1.12, sp.saddle, 3.06], [x5 + 0.1, y5, bz + 0.33], 0.01, std(0xdcdcd8, 0.25, 1), 5);
      return { nutY, bz, face: 2.5 };
    },
    guitarron(g, sp) {
      box3(g, sp, std(0x3a180a, 0.35), std(0xf0e2bb, 0.4));
      const top = sp.t, nutY = sp.saddle + sp.scale, bz = top + 0.02;
      soundHole(g, 16.2, 2.25, top + 0.004);
      ring(g, 2.5, 2.62, darkRose(), 0, 16.2, top + 0.012);
      ring(g, 2.72, 3.2, std(0x8a3a1c, 0.5), 0, 16.2, top + 0.012);
      ring(g, 3.3, 3.42, darkRose(), 0, 16.2, top + 0.014);
      neck(g, { y0: sp.neckEnd, y1: nutY, w0: sp.endW, w1: sp.nutW, z: bz, scale: sp.scale, frets: 0, board: std(0x1a0f09, 0.45), back: mahog(), inlay: 'none' });
      heel(g, sp.BL, 2.3, top - 0.2, 4.2, mahog());
      block(g, 8.2, 1.7, 0.6, top, 0.3, darkRose(), 0, sp.saddle - 0.35);
      block(g, 3.6, 0.14, 0.05, top + 0.26, 0.4, ivory(), 0, sp.saddle);
      const head = headstock(g, 'guitarron', nutY, bz + 0.18, 0.2, gloss('clhead', () => ({ color: 0x3a170a })), mahog());
      const list = six(0.95, [1.4, 2.9, 4.4], 2.25);
      tuners(head, 'pearl', list);
      const nylon = std(0xf1ecdc, 0.28, 0.05);
      stringRun(g, head, { n: 6, sb: 2.9, yb: sp.saddle, zb: top + 0.68, sn: sp.nutW * 0.84, yn: nutY, zn: bz + 0.4, r0: 0.075, r1: 0.04, mat: (i) => (i < 3 ? std(0xd9d6cb, 0.3, 0.9) : nylon), posts: list });
      return { nutY, bz, face: top + 0.1 };
    },
  };
  // the black gloss headstock of the set-neck guitars: cover, inlay and parody name
  function gibsonFace(head, sp) {
    poly(head, [[-0.34, 0.12], [0.34, 0.12], [0.3, 0.55], [0.52, 1.05], [0, 1.22], [-0.52, 1.05], [-0.3, 0.55]], 0, 0.05, std(0x141416, 0.22), 0, 0, 0.015);
    [0.3, 0.95].forEach((y) => disc(head, 0.055, 0.02, nickel(), 0, y, 0.05, 8));
    poly(head, [[0, -0.55], [0.26, 0], [0, 0.55], [-0.26, 0]], 0, 0.012, pearl(), 0, 3.5, 0);
    if (sp.badge) headBadge(head, 'Gibbon', 'pearl', 2.0, 0.66, 0, 5.72);
  }
  // the carved top: the outline filled with small triangles and lifted by how far in they are
  const carvedGeos = {};
  function carved(shape, z0, lift, height) {
    if (carvedGeos[shape]) return carvedGeos[shape];
    const contour = outline(shape).map((p) => p.clone());
    const verts = contour.slice();
    let tris = T.ShapeUtils.triangulateShape(contour, []);
    for (let pass = 0; pass < 12; pass++) {
      const mid = new Map();
      const key = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
      tris.forEach(([a, b, c]) => [[a, b], [b, c], [c, a]].forEach(([i, k]) => {
        if (!mid.has(key(i, k)) && verts[i].distanceTo(verts[k]) > 0.6) {
          mid.set(key(i, k), verts.length);
          verts.push(verts[i].clone().add(verts[k]).multiplyScalar(0.5));
        }
      }));
      if (!mid.size) break;
      const next = [];
      tris.forEach((tri) => {
        const m = [0, 1, 2].map((i) => mid.get(key(tri[i], tri[(i + 1) % 3])));
        const n = m.filter((x) => x !== undefined).length;
        if (!n) return next.push(tri);
        // turn the triangle so that the unsplit (or only split) edge comes where we expect it
        const s = n === 3 ? 0 : n === 1 ? m.findIndex((x) => x !== undefined) : (m.findIndex((x) => x === undefined) + 1) % 3;
        const [a, b, c] = [0, 1, 2].map((i) => tri[(i + s) % 3]);
        const [ab, bc, ca] = [0, 1, 2].map((i) => m[(i + s) % 3]);
        if (n === 3) next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
        else if (n === 1) next.push([a, ab, c], [ab, b, c]);
        else next.push([ab, b, bc], [a, ab, bc], [a, bc, c]);
      });
      tris = next;
    }
    const pos = new Float32Array(verts.length * 3), uv = new Float32Array(verts.length * 2), nor = new Float32Array(verts.length * 3);
    verts.forEach((v, i) => {
      // the rim sits down on the body; inside it, height and slope come from the smoothed field
      const h = i < contour.length || edgeDist(v.x, v.y, contour) < 0.02 ? 0 : height(v.x, v.y);
      pos.set([v.x, v.y, z0 + h], i * 3);
      uv.set([v.x, v.y], i * 2);
      const e = 0.2;
      const n = V3(height(v.x - e, v.y) - height(v.x + e, v.y), height(v.x, v.y - e) - height(v.x, v.y + e), 2 * e).normalize();
      nor.set([n.x, n.y, n.z], i * 3);
    });
    const index = [];
    tris.forEach(([a, b, c]) => {
      const A = verts[a], B = verts[b], C = verts[c];
      if ((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) >= 0) index.push(a, b, c);
      else index.push(a, c, b);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setIndex(index);
    geo.userData.shared = true;
    return (carvedGeos[shape] = geo);
  }

  // one entry per instrument: W body width, BL body length, L overall, t depth
  const fender = { scale: 25.5, nutW: 1.65, endW: 2.2, L: 39 };
  const flat = { model: 'jumbo', W: 16, BL: 20.25, t: 4.9, nutW: 1.73, endW: 2.2 };
  const SPEC = {
    strat: { ...fender, model: 'strat', shape: 'strat', W: 12.9, BL: 18.2, t: 1.75, finish: 'three', guard: 'black', board: 'maple', saddle: 5.1, neckEnd: 12.55 },
    tele: { ...fender, model: 'tele', shape: 'tele', W: 12.85, BL: 16.05, L: 38.25, t: 1.75, finish: 'butterscotch', guard: 'black', board: 'maple', saddle: 5.7, neckEnd: 12.7 },
    lespaul: { model: 'lespaul', shape: 'lespaul', W: 13, BL: 17.25, L: 39.25, t: 1.7, scale: 24.75, finish: 'cherry', saddle: 7.38, nutW: 1.69, endW: 2.25, neckEnd: 14.1 },
    pbass: { model: 'bass', shape: 'pbass', W: 12.95, BL: 19.5, L: 46.25, t: 1.75, scale: 34, finish: 'three', guard: 'black', board: 'rosewood', saddle: 2.5, nutW: 1.65, endW: 2.45, neckEnd: 12.9, strings: 4 },
    jbass: { model: 'bass', shape: 'jbass', W: 13.95, BL: 20.05, L: 46.25, t: 1.75, scale: 34, finish: 'black', guard: 'black', board: 'maple', saddle: 3.0, nutW: 1.5, endW: 2.45, neckEnd: 13.3, strings: 4, pickups: 'jj' },
    acoustic: { ...flat, shape: 'j45', L: 40.5, scale: 24.75, finish: 'vsb', saddle: 9.0, neckEnd: 16.8 },
    dread: { ...flat, shape: 'dread', L: 40.8, scale: 25.4, finish: 'natural', saddle: 8.7, neckEnd: 16.6 },
    twelve: { ...flat, shape: 'dread', L: 41, scale: 25.4, finish: 'natural', saddle: 8.7, neckEnd: 16.6, nutW: 1.9, endW: 2.35, strings: 12 },
    classical: { model: 'classical', shape: 'classical', W: 14.4, BL: 19.2, L: 39, t: 4.0, scale: 25.6, finish: 'cedar', saddle: 6.2, nutW: 2.05, endW: 2.45, neckEnd: 15.2 },
    reso: { model: 'reso', shape: 'reso', W: 14.2, BL: 19.5, L: 39.5, t: 3.4, scale: 24.9, finish: 'reso', saddle: 7.0, nutW: 1.78, endW: 2.25, neckEnd: 14.9 },
    abass: { model: 'abass', shape: 'abass', W: 15, BL: 19.5, L: 46, t: 4.6, scale: 32, finish: 'natural', saddle: 7.3, nutW: 1.65, endW: 2.3, neckEnd: 16.2, strings: 4 },
    mandolin: { model: 'mandolin', shape: 'mandolin', W: 10, BL: 12.7, L: 27, t: 1.9, scale: 13.9, finish: 'mando', saddle: 5.2, nutW: 1.18, endW: 1.55, neckEnd: 10.6, strings: 8 },
    ukulele: { model: 'ukulele', shape: 'uke', W: 6.6, BL: 9.55, L: 21, t: 2.3, scale: 13.6, finish: 'koa', saddle: 2.6, nutW: 1.4, endW: 1.75, neckEnd: 8.7, strings: 4 },
    banjo: { model: 'banjo', shape: 'banjo', W: 12.5, BL: 12.55, L: 38, t: 2.6, scale: 26.25, finish: 'mando', saddle: 5.0, nutW: 1.28, endW: 1.55, neckEnd: 11.5, strings: 5 },
    guitarron: { model: 'guitarron', shape: 'guitarron', W: 21.4, BL: 23.4, L: 40, t: 7.5, scale: 25.2, finish: 'natural', saddle: 9.0, nutW: 2.35, endW: 2.8, neckEnd: 22.6 },
  };
  SPEC.resonator = SPEC.reso;

  // Build a guitar lying on its back.
  function guitar(spec) {
    const sp = { badge: true, ...spec };
    sp.finish = ALIAS[sp.finish] || sp.finish;
    if (!FINISH[sp.finish]) sp.finish = 'natural';
    const g = new T.Group();
    const fit = (MODELS[sp.model] || MODELS.strat)(g, sp);
    g.userData.fit = { ...fit, BL: sp.BL, t: sp.t, pts: sp.shape === 'banjo' ? null : outline(sp.shape) };
    return g;
  }

  // A tripod guitar stand: padded arms under the body, a slim upright behind it
  // and a padded yoke holding the neck. `fit` describes the instrument in it.
  function stand(g, height, bodyW, fit) {
    const f = fit || { y0: 4.8, z0: 1.6, lean: 0.24, s: 1, face: 2.2, bz: 2.1, yk: (height - 4.8) / Math.cos(0.24), pts: null };
    const c = Math.cos(f.lean), s = Math.sin(f.lean);
    // instrument coordinates to the room
    const P = (x, y, z) => [x * f.s, f.y0 + f.s * (y * c + z * s), f.z0 + f.s * (z * c - y * s)];
    const tube = MAT.satin(), pad = MAT.rubber();
    const q = 1 / f.s;
    const cx = bodyW * 0.27 * q;
    const near = f.pts ? f.pts.filter((p) => Math.abs(Math.abs(p.x) - cx) < 0.6).map((p) => p.y) : [];
    const ay = (near.length ? Math.min(...near) : 0.6) - 0.45 * q;
    const back = -1.15 * q, front = f.face + 0.72 * q;
    [-1, 1].forEach((sx) => {
      const x = sx * cx;
      rod(g, P(x, ay, back), P(x, ay, front), 0.42, pad, 12);
      rod(g, P(x, ay, front), P(x, ay + 1.9 * q, front + 0.12 * q), 0.36, pad, 12);
      sphere(g, 0.44, pad, ...P(x, ay, front), 12);
      sphere(g, 0.37, pad, ...P(x, ay + 1.9 * q, front + 0.12 * q), 12);
    });
    rod(g, P(-cx, ay, back), P(cx, ay, back), 0.34, tube, 12);
    const hub = P(0, -1.0 * q, back - 0.15 * q);
    rod(g, hub, P(0, ay, back), 0.42, tube, 12);
    rod(g, P(0, ay, back), P(0, f.yk, back), 0.36, tube, 12);
    // yoke round the neck
    const zn = Math.max(back, f.bz - 1.15);
    const hw = 1.55;
    rod(g, P(0, f.yk, back), P(0, f.yk, zn), 0.32, tube, 10);
    rod(g, P(-hw, f.yk, zn), P(hw, f.yk, zn), 0.32, pad, 10);
    [-1, 1].forEach((sx) => {
      rod(g, P(sx * hw, f.yk, zn), P(sx * hw, f.yk, f.bz + 0.45), 0.32, pad, 10);
      sphere(g, 0.33, pad, ...P(sx * hw, f.yk, f.bz + 0.45), 10);
    });
    const wx = Math.max(4.6, bodyW * 0.36);
    const fz = Math.max(4.8, P(0, 0, front)[2]);
    [[-wx, 0.5, fz], [wx, 0.5, fz], [0, 0.5, -6.3]].forEach((foot) => {
      rod(g, hub, foot, 0.36, tube, 10);
      sphere(g, 0.6, pad, ...foot, 10);
    });
    sphere(g, 0.75, tube, ...hub, 12);
  }

  function build(g, o, w, h, d, pose) {
    const sp = { ...(SPEC[o.type] || SPEC.strat) };
    if (o.finish) sp.finish = o.finish;
    if (o.guard) sp.guard = o.guard;
    if (o.board) sp.board = o.board;
    if (o.badge === false) sp.badge = false;
    const gtr = guitar(sp);
    // fit the instrument's length to the item's depth
    const s = d / sp.L;
    gtr.scale.setScalar(s);
    if (pose === 'plan') {
      // lying face up, neck upstage
      gtr.rotation.x = -PI / 2;
      gtr.position.set(0, 0.05, d / 2);
      g.add(gtr);
      return;
    }
    // standing in a stand, leaning back 14°, face to the audience
    const lean = 0.24, y0 = 4.8, z0 = 2.2 - sp.t * s * 0.5;
    gtr.rotation.x = -lean;
    gtr.position.set(0, y0, z0);
    g.add(gtr);
    const fit = gtr.userData.fit;
    const yk = Math.max(sp.BL + 1.2, Math.min(fit.nutY - 3.5, 25 / (s * Math.cos(lean))));
    stand(g, 0, sp.W * s, { ...fit, y0, z0, lean, s, yk });
  }

  // Lap steel: a long black slab lying flat, bridge and controls under one bright
  // plate, frets marked on the board and three tuners a side.
  function lapsteel(t) {
    const g = new T.Group();
    const half = [[0, 0], [2.55, 0], [3.3, 0.75], [3.35, 6.4], [3.05, 10], [2.35, 14], [1.95, 18], [1.82, 24.6], [2.1, 25.9], [2.12, 31.2], [1.7, 32], [0, 32]];
    const wave = [[-1.7, 32], [-2.12, 31.2], [-2.1, 25.9], [-1.82, 24.6], [-2.25, 23.2], [-1.8, 21.8], [-2.1, 20], [-1.95, 18], [-2.35, 14], [-3.05, 10], [-3.35, 6.4], [-3.3, 0.75], [-2.55, 0]];
    solid(g, smooth('lapsteel', [...half, ...wave], 4), 0, t, 0.32, blackGloss(), 4);
    const nut = 25.5, scale = 22.5, fy = (n) => nut - scale * (1 - Math.pow(2, -n / 12));
    const y0 = 8.4, bw = 2.3, PX = 40;
    const board = M('gtr|lapboard', () => new T.MeshStandardMaterial({
      roughness: 0.4,
      map: canvasTex('gtr-lapboard', Math.round(bw * PX), Math.round((nut - y0) * PX), (c, cw, ch) => {
        const Y = (y) => (nut - y) * PX;
        c.fillStyle = '#0b0b0c';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#d9d5c7';
        for (let n = 1; n <= 24; n++) c.fillRect(0, Y(fy(n)) - 1.5, cw, 3);
        c.font = '600 22px Georgia,"Times New Roman",serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        [[3, 'III'], [5, 'V'], [7, 'VII'], [9, 'IX'], [12, 'XII'], [15, 'XV'], [17, 'XVII'], [19, 'XIX']].forEach(([n, label]) => {
          const y = Y((fy(n - 1) + fy(n)) / 2);
          c.fillStyle = 'rgba(11,11,12,0.85)';
          c.fillRect(cw / 2 - 22, y - 9, 44, 18);
          c.fillStyle = '#e8e3d2';
          c.fillText(label, cw / 2, y + 1);
        });
      }),
    }));
    add(g, new T.PlaneGeometry(bw, nut - y0), board, 0, (nut + y0) / 2, t + 0.012);
    block(g, bw + 0.1, 0.22, 0.05, t, 0.32, ivory(), 0, nut + 0.1);
    // one bright plate carries the bridge, the slanted pickup, two knobs and the jack
    solid(g, [V2(-1.9, 0.55), V2(2.55, 0.55), V2(2.75, 6.6), V2(1.5, 7.7), V2(-1.9, 6.6)], t, 0.09, 0.02, plate(), 1);
    block(g, 2.5, 0.85, 0.4, t + 0.08, 0.32, blk(), -0.25, 5.1, 0.2, 0.07);
    spread(6, 1.9).forEach((x) => disc(g, 0.085, 0.02, plate(), -0.25 + x * Math.cos(0.2), 5.1 + x * Math.sin(0.2), t + 0.4, 10));
    block(g, 2.5, 0.75, 0.1, t + 0.08, 0.22, plate(), -0.2, 2.7);
    spread(6, 1.9).forEach((x) => block(g, 0.22, 0.6, 0.04, t + 0.28, 0.22, plate(), x - 0.2, 2.8));
    [1.55, 4.0].forEach((y) => knob(g, 'skirt', 1.95, y, t + 0.09, cream()));
    disc(g, 0.3, 0.07, plate(), -1.45, 1.35, t + 0.09, 18);
    disc(g, 0.17, 0.02, blk(), -1.45, 1.35, t + 0.16, 14);
    // machine heads with cream buttons
    [27.0, 28.8, 30.6].forEach((y) => [-1, 1].forEach((s) => {
      disc(g, 0.19, 0.08, plate(), s * 1.35, y, t, 16);
      disc(g, 0.09, 0.45, plate(), s * 1.35, y, t, 12);
      rod(g, [s * 2.0, y, t / 2], [s * 2.75, y, t / 2], 0.09, plate(), 10);
      block(g, 0.75, 0.62, 0.28, t / 2 - 0.12, 0.24, cream(), s * 3.05, y, 0, 0.06);
    }));
    const steel = std(0xdcdcd8, 0.25, 1);
    const post = [[-1.35, 27.0], [-1.35, 28.8], [-1.35, 30.6], [1.35, 30.6], [1.35, 28.8], [1.35, 27.0]];
    spread(6, 1.9).forEach((x, i) => {
      const r = 0.028 - i * 0.003;
      rod(g, [x - 0.2, 2.85, t + 0.52], [x * 0.95, nut, t + 0.5], r, steel, 6);
      rod(g, [x * 0.95, nut, t + 0.5], [post[i][0], post[i][1], t + 0.36], r, steel, 6);
    });
    return g;
  }
  S.define('lapsteel', {
    build(g, o, w, h, d) {
      const t = 1.5, s = Math.min(1, d / 32, w / 7);
      const inst = lapsteel(t);
      inst.rotation.x = -PI / 2;
      // bridge upstage, head towards the front; on legs if it is given height
      const turn = new T.Group();
      turn.add(inst);
      turn.rotation.y = PI;
      turn.scale.setScalar(s);
      const y = h > 6 ? h - t * s : 0.02;
      turn.position.set(0, y, -16 * s);
      g.add(turn);
      if (h > 6) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => rod(g, [sx * w * 0.38, 0, sz * d * 0.36], [sx * 2.2 * s, y, sz * d * 0.3], 0.35, MAT.satin()));
    },
  });

  S.define('guitar', { build });
  S.guitarParts = { build, stand, SPEC, guitar };
})();
