const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

// ============================================================================
// BUILD ALL VECTOR CHARTS FOR ANIMATION
// ============================================================================

// 1. Cover Hero Animated Volume Profile
(function buildCoverChart() {
  const svg = document.getElementById('vidCoverSvg');
  const vals = [0.08,0.12,0.17,0.23,0.16,0.12,0.20,0.34,0.48,0.60,0.72,0.84,0.93,1.00,0.92,0.80,0.66,0.52,0.38,0.25,0.15,0.21,0.30,0.22,0.12,0.07];
  const W = 680, H = 740, top = 30, bot = 710, step = (bot - top) / vals.length;
  const vaMin = 7, vaMax = 17, pocIdx = 13;

  svgEl('rect', { x: 18, y: top + vaMin * step, width: W - 36, height: (vaMax - vaMin + 1) * step, fill: 'rgba(20,107,86,0.1)' }, svg);
  svgEl('line', { x1: 18, x2: W - 18, y1: top + vaMin * step, y2: top + vaMin * step, stroke: '#146b56', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
  svgEl('line', { x1: 18, x2: W - 18, y1: top + (vaMax + 1) * step, y2: top + (vaMax + 1) * step, stroke: '#146b56', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
  const pocY = top + (pocIdx + 0.5) * step;
  svgEl('line', { class: 'anim-line', x1: 18, x2: W - 18, y1: pocY, y2: pocY, stroke: '#c95628', 'stroke-width': 3 }, svg);

  vals.forEach((v, i) => {
    const bw = v * 480;
    const fill = i === pocIdx ? '#c95628' : (i >= vaMin && i <= vaMax ? '#0f352b' : '#bfb8aa');
    svgEl('rect', {
      class: 'cover-bar', x: (W - 24) - bw, y: top + i * step + 2, width: bw, height: step - 5, fill
    }, svg);
  });

  const lbl = (t, y, bg, fg, bd) => {
    svgEl('rect', { x: 24, y: y - 15, width: 196, height: 28, fill: bg, stroke: bd, 'stroke-width': 1.5 }, svg);
    const tx = svgEl('text', { x: 36, y: y + 4, fill: fg, 'font-family': 'JetBrains Mono, monospace', 'font-size': 14, 'font-weight': 700 }, svg);
    tx.textContent = t;
  };
  lbl('VAH · VALUE HIGH', top + vaMin * step - 20, '#f7f4ee', '#0f352b', '#146b56');
  lbl('POC · FAIR VALUE', pocY - 20, '#c95628', '#ffffff', '#c95628');
  lbl('VAL · VALUE LOW', top + (vaMax + 1) * step + 22, '#f7f4ee', '#0f352b', '#146b56');
})();

// 2. Anatomy Animated Chart (Slide 03)
(function buildAnatomyChart() {
  const svg = document.getElementById('vidAnatomySvg');
  const W = 940, H = 640, pL = 32, pR = 72, pT = 32, pB = 34;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - (p - 100) / 20);

  for (let p = 100; p <= 120; p += 2.5) {
    svgEl('line', { x1: pL, x2: pL + cw, y1: py(p), y2: py(p), stroke: '#ece6db', 'stroke-width': 1.4 }, svg);
    const t = svgEl('text', { x: pL + cw + 10, y: py(p) + 5, fill: '#7a827d', 'font-family': 'JetBrains Mono, monospace', 'font-size': 14 }, svg);
    t.textContent = p.toFixed(1);
  }

  // VA band (hidden until fragment 3)
  svgEl('rect', { id: 'anatVA', x: pL, y: py(113.5), width: cw, height: py(106.5) - py(113.5), fill: 'rgba(20,107,86,0.12)', opacity: 0 }, svg);

  const bins = [
    [101.0,0.08],[101.8,0.14],[102.6,0.22],[103.4,0.15],[104.2,0.10],[105.0,0.26],[105.8,0.38],[106.6,0.52],
    [107.4,0.64],[108.2,0.72],[109.0,0.84],[109.8,0.95],[110.6,1.00],[111.4,0.86],[112.2,0.69],[113.0,0.58],
    [113.8,0.39],[114.6,0.21],[115.4,0.12],[116.2,0.34],[117.0,0.45],[117.8,0.28],[118.6,0.14]
  ];
  const bh = ch / 24.5;
  bins.forEach(([p, v]) => {
    const bw = v * 235;
    const isPOC = Math.abs(p - 110.6) < 0.3;
    const inVA = p >= 106.5 && p <= 113.5;
    svgEl('rect', {
      class: 'anat-bar', x: pL + cw - bw, y: py(p) - bh / 2 + 1, width: bw, height: bh - 3,
      fill: isPOC ? '#c95628' : (inVA ? '#1a5445' : '#bfb8aa')
    }, svg);
  });

  const cds = [
    [102.2,103.5,101.4,103.1],[103.1,104.2,102.6,102.9],[102.9,105.6,102.7,105.3],[105.3,107.2,105.0,106.9],
    [106.9,109.1,106.5,108.8],[108.8,111.2,108.3,110.8],[110.8,112.1,109.5,109.9],[109.9,111.4,108.6,111.0],
    [111.0,113.2,110.4,112.8],[112.8,113.6,110.1,110.4],[110.4,111.6,107.8,108.3],[108.3,109.8,106.9,109.4],
    [109.4,111.8,109.1,111.2],[111.2,112.9,110.0,110.6],[110.6,111.4,108.9,109.6],[109.6,111.9,109.2,111.5],
    [111.5,113.4,110.8,113.0],[113.0,115.8,112.6,115.5],[115.5,117.6,115.1,117.1],[117.1,118.4,116.2,116.6],
    [116.6,117.5,115.8,116.2],[116.2,116.9,113.9,114.2],[114.2,114.8,111.0,111.4],[111.4,112.2,109.8,110.3],
    [110.3,111.5,109.6,111.0]
  ];
  const step = (cw * 0.69) / cds.length;
  cds.forEach(([o,h,l,c], i) => {
    const cx = pL + 14 + i * step + step * 0.35;
    const col = c >= o ? '#146b56' : '#b83b2e';
    const g = svgEl('g', { class: 'anat-candle' }, svg);
    svgEl('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 2 }, g);
    svgEl('rect', { x: cx - step * 0.28, y: Math.min(py(o), py(c)), width: step * 0.56, height: Math.max(3, Math.abs(py(c) - py(o))), fill: col }, g);
  });

  // Animated landmark lines
  svgEl('line', { id: 'anatPOC', x1: pL, x2: pL + cw, y1: py(110.6), y2: py(110.6), stroke: '#c95628', 'stroke-width': 3, opacity: 0 }, svg);
  svgEl('line', { id: 'anatVAH', x1: pL, x2: pL + cw, y1: py(113.5), y2: py(113.5), stroke: '#146b56', 'stroke-width': 2.2, 'stroke-dasharray': '8 5', opacity: 0 }, svg);
  svgEl('line', { id: 'anatVAL', x1: pL, x2: pL + cw, y1: py(106.5), y2: py(106.5), stroke: '#146b56', 'stroke-width': 2.2, 'stroke-dasharray': '8 5', opacity: 0 }, svg);

  const mkPill = (id, txt, x, y, bg, fg) => {
    const g = svgEl('g', { id, opacity: 0 }, svg);
    const w = txt.length * 8.6 + 18;
    svgEl('rect', { x, y: y - 14, width: w, height: 26, fill: bg }, g);
    const t = svgEl('text', { x: x + 9, y: y + 4, fill: fg, 'font-family': 'JetBrains Mono, monospace', 'font-size': 13.5, 'font-weight': 700 }, g);
    t.textContent = txt;
  };
  mkPill('lblPOC', 'POC 110.6 · PEAK VOLUME', pL + 12, py(110.6) - 18, '#c95628', '#fff');
  mkPill('lblVAH', 'VAH 113.5', pL + 12, py(113.5) - 18, '#0f352b', '#fff');
  mkPill('lblVAL', 'VAL 106.5', pL + 12, py(106.5) + 22, '#0f352b', '#fff');
  mkPill('lblHVN', 'HVN · ACCEPTANCE', pL + cw - 415, py(117.0), '#146b56', '#fff');
  mkPill('lblLVN', 'LVN · AIR POCKET', pL + cw - 405, py(104.2), '#b83b2e', '#fff');

  svgEl('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2', 'stroke-width': 1.5 }, svg);
})();

// 3. HVN vs LVN Charts (Slide 04)
function buildNodeChart(id, isHVN) {
  const svg = document.getElementById(id);
  if (!svg) return;
  const W = 820, H = 310, pL = 20, pR = 20, pT = 22, pB = 22;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - p / 100);
  for (let i = 0; i <= 4; i++) svgEl('line', { x1: pL, x2: pL + cw, y1: pT + i * ch / 4, y2: pT + i * ch / 4, stroke: '#ece6db' }, svg);

  if (isHVN) {
    svgEl('rect', { x: pL, y: py(65), width: cw, height: py(35) - py(65), fill: 'rgba(20,107,86,0.1)' }, svg);
    [[12,0.1],[22,0.16],[32,0.34],[42,0.78],[52,1],[62,0.75],[72,0.28],[82,0.12],[90,0.06]].forEach(([p,v]) => {
      svgEl('rect', { class: 'node-bar', x: pL + cw - v * 175, y: py(p) - 10, width: v * 175, height: 18, fill: (p >= 40 && p <= 65) ? '#1a5445' : '#c6bfaf' }, svg);
    });
    const cds = [[26,42,24,40],[40,58,38,56],[56,63,45,48],[48,59,42,57],[57,64,46,49],[49,56,40,54],[54,62,47,50],[50,58,42,44],[44,55,41,53],[53,62,48,58],[58,64,47,50],[50,59,44,56],[56,61,45,47],[47,57,43,54],[54,60,47,51],[51,58,45,49],[49,56,43,52]];
    const step = (cw * 0.74) / cds.length;
    cds.forEach(([o,h,l,c], i) => {
      const cx = pL + 14 + i * step + step * 0.35;
      const col = c >= o ? '#146b56' : '#b83b2e';
      svgEl('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 2 }, svg);
      svgEl('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(3, Math.abs(py(c) - py(o))), fill: col }, svg);
    });
    svgEl('line', { x1: pL, x2: pL + cw, y1: py(52), y2: py(52), stroke: '#c95628', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, svg);
  } else {
    svgEl('rect', { x: pL, y: py(60), width: cw, height: py(40) - py(60), fill: 'rgba(184,59,46,0.1)' }, svg);
    [[12,0.22],[22,0.72],[32,0.95],[42,0.18],[50,0.08],[58,0.16],[68,0.68],[78,0.96],[88,0.28]].forEach(([p,v]) => {
      svgEl('rect', { class: 'node-bar', x: pL + cw - v * 175, y: py(p) - 10, width: v * 175, height: 18, fill: (p >= 40 && p <= 60) ? '#b83b2e' : '#315c75' }, svg);
    });
    const cds = [[22,30,19,28],[28,33,24,25],[25,31,21,29],[29,34,25,31],[31,49,30,48],[48,69,47,67],[67,77,64,75],[75,81,71,73],[73,80,69,78],[78,82,71,74],[74,76,62,64],[64,66,43,45],[45,48,32,34],[34,37,26,29],[29,44,27,42],[42,60,41,58],[58,76,56,74]];
    const step = (cw * 0.74) / cds.length;
    cds.forEach(([o,h,l,c], i) => {
      const cx = pL + 14 + i * step + step * 0.35;
      const col = c >= o ? '#146b56' : '#b83b2e';
      svgEl('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 2 }, svg);
      svgEl('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(3, Math.abs(py(c) - py(o))), fill: col }, svg);
    });
    svgEl('line', { x1: pL, x2: pL + cw, y1: py(50), y2: py(50), stroke: '#b83b2e', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, svg);
  }
  svgEl('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2', 'stroke-width': 1.5 }, svg);
}
buildNodeChart('vidHvnSvg', true);
buildNodeChart('vidLvnSvg', false);

// 4. Four Shape Silhouettes (Slide 06)
[
  ['vidShapeD', '#315c75', 8, [0.08,0.14,0.22,0.34,0.48,0.62,0.78,0.92,1.00,0.94,0.80,0.64,0.48,0.33,0.22,0.14,0.09,0.05]],
  ['vidShapeP', '#146b56', 12, [0.08,0.10,0.12,0.14,0.16,0.18,0.20,0.24,0.36,0.58,0.78,0.92,1.00,0.90,0.74,0.52,0.28,0.12]],
  ['vidShapeBL', '#b83b2e', 5, [0.12,0.28,0.54,0.78,0.94,1.00,0.88,0.70,0.50,0.30,0.20,0.16,0.14,0.13,0.12,0.10,0.08,0.06]],
  ['vidShapeBD', '#1a5445', 13, [0.10,0.28,0.64,0.86,0.76,0.48,0.24,0.14,0.12,0.16,0.28,0.56,0.84,1.00,0.80,0.52,0.26,0.10]]
].forEach(([id, col, poc, vals]) => {
  const svg = document.getElementById(id);
  const W = 250, H = 220, p = 14, bh = (H - p * 2) / vals.length;
  svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#f7f4ee', stroke: '#d6cfc2', 'stroke-width': 1.5 }, svg);
  vals.forEach((v, i) => {
    const y = H - p - (i + 1) * bh + 1.5;
    svgEl('rect', { class: 'shape-bar', x: p, y, width: v * (W - p * 2 - 12), height: Math.max(3, bh - 3), fill: i === poc ? '#c95628' : col }, svg);
  });
  const pocY = H - p - (poc + 0.5) * bh;
  svgEl('line', { x1: p, x2: W - p, y1: pocY, y2: pocY, stroke: '#c95628', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
});

// 5. Panoramic nPOC Chart (Slide 08)
(function buildNPOC() {
  const svg = document.getElementById('vidNpocSvg');
  if (!svg) return;
  const W = 1680, H = 420, pL = 34, pR = 72, pT = 38, pB = 26;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - (p - 92) / 36);
  for (let p = 95; p <= 125; p += 5) {
    svgEl('line', { x1: pL, x2: pL + cw, y1: py(p), y2: py(p), stroke: '#ece6db', 'stroke-width': 1.4 }, svg);
    const t = svgEl('text', { x: pL + cw + 12, y: py(p) + 5, fill: '#7a827d', 'font-family': 'JetBrains Mono, monospace', 'font-size': 14 }, svg);
    t.textContent = p;
  }
  const s1x = pL + cw * 0.33, s2x = pL + cw * 0.66;
  [s1x, s2x].forEach(x => svgEl('line', { x1: x, x2: x, y1: pT, y2: pT + ch, stroke: '#b8b0a0', 'stroke-width': 1.8, 'stroke-dasharray': '6 6' }, svg));

  const cds = [
    [98,103,97,102],[102,105,99,100],[100,104,98,103],[103,107,101,102],[102,106,99,104],[104,108,100,102],[102,105,99,103],
    [104,111,103,110],[110,117,109,116],[116,121,114,118],[118,123,115,117],[117,120,113,119],[119,124,116,122],[122,125,116,118],
    [118,119,112,114],[114,117,112,116],[116,118,109,111],[111,112,103,104],[104,106,101.5,105.5],[105.5,112,104,111],[111,115,110,114]
  ];
  const step = (cw - 54) / cds.length;
  [[96,0.22],[99,0.55],[102,1],[105,0.62],[108,0.24]].forEach(([p,v]) => svgEl('rect', { x: pL + 3, y: py(p) - 9, width: v * 105, height: 17, fill: 'rgba(49,92,117,0.58)' }, svg));
  [[109,0.22],[113,0.48],[117,0.95],[121,0.56],[124,0.22]].forEach(([p,v]) => svgEl('rect', { x: s1x + 3, y: py(p) - 9, width: v * 105, height: 17, fill: 'rgba(26,84,69,0.58)' }, svg));

  cds.forEach(([o,h,l,c], i) => {
    const cx = pL + 34 + i * step + step * 0.4;
    const col = c >= o ? '#146b56' : '#b83b2e';
    svgEl('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 2.2 }, svg);
    svgEl('rect', { x: cx - step * 0.25, y: Math.min(py(o), py(c)), width: step * 0.5, height: Math.max(3, Math.abs(py(c) - py(o))), fill: col }, svg);
  });

  svgEl('line', { x1: pL, x2: pL + cw, y1: py(102), y2: py(102), stroke: '#c95628', 'stroke-width': 3, 'stroke-dasharray': '9 6' }, svg);
  svgEl('line', { x1: s1x, x2: pL + cw, y1: py(117), y2: py(117), stroke: '#315c75', 'stroke-width': 2.4, 'stroke-dasharray': '9 6' }, svg);
  const dpPts = `${s1x + 36},${py(107)} ${s1x + 175},${py(107)} ${s1x + 175},${py(113)} ${s1x + 325},${py(113)} ${s1x + 325},${py(117)} ${s2x - 10},${py(117)}`;
  svgEl('polyline', { id: 'dpocLine', points: dpPts, fill: 'none', stroke: '#c98a1f', 'stroke-width': 4 }, svg);
  const tapX = pL + 34 + 18 * step + step * 0.4;
  svgEl('circle', { id: 'npocTap', cx: tapX, cy: py(102), r: 24, fill: 'none', stroke: '#146b56', 'stroke-width': 3.5 }, svg);
  svgEl('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2', 'stroke-width': 1.5 }, svg);
})();

// 6. Strategy 1 & 2 Charts (Slides 09 & 10)
function buildStratChart(id, isMR) {
  const svg = document.getElementById(id);
  const W = 1040, H = 480, pL = 28, pR = 28, pT = 26, pB = 26;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - p / 100);
  for (let i = 0; i <= 5; i++) svgEl('line', { x1: pL, x2: pL + cw, y1: pT + i * ch / 5, y2: pT + i * ch / 5, stroke: '#ece6db' }, svg);

  const bars = isMR
    ? [[14,0.1],[22,0.34],[30,0.58],[38,0.78],[47,1],[56,0.74],[64,0.5],[72,0.22],[80,0.1],[88,0.06]]
    : [[14,0.22],[22,0.75],[30,0.96],[38,0.68],[46,0.12],[54,0.18],[62,0.26],[70,0.42],[78,0.76],[86,0.92],[94,0.28]];
  const cds = isMR
    ? [[74,80,72,78],[78,86,77,84],[84,88,79,80],[80,82,71,72],[72,74,64,66],[66,68,58,60],[60,64,53,55],[55,57,46,48],[48,51,43,45],[45,46,35,36],[36,39,26,28],[28,31,23,25],[25,30,22,29]]
    : [[22,33,20,31],[31,38,26,28],[28,36,24,35],[35,41,30,34],[34,58,33,57],[57,67,55,64],[64,66,54,56],[56,57,47,49],[49,59,48,58],[58,69,56,67],[67,77,65,75],[75,85,73,83],[83,89,80,86]];

  svgEl('rect', { x: pL, y: py(isMR ? 70 : 54), width: cw, height: py(isMR ? 24 : 42) - py(isMR ? 70 : 54), fill: 'rgba(20,107,86,0.1)' }, svg);
  bars.forEach(([p,v]) => {
    const bw = v * 170;
    const x = isMR ? pL + 4 : pL + cw - bw - 4;
    const col = (p === 47 && isMR) ? '#c95628' : ((p >= 78 && !isMR) ? '#c98a1f' : '#1a5445');
    svgEl('rect', { x, y: py(p) - 12, width: bw, height: 22, fill: col, opacity: 0.86 }, svg);
  });

  const startX = isMR ? pL + 195 : pL + 24;
  const step = (cw - 225) / cds.length;
  cds.forEach(([o,h,l,c], i) => {
    const cx = startX + i * step + step * 0.4;
    const col = c >= o ? '#146b56' : '#b83b2e';
    svgEl('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 2.2 }, svg);
    svgEl('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(3, Math.abs(py(c) - py(o))), fill: col }, svg);
  });

  const sl = isMR ? 88 : 36, tp1 = isMR ? 47 : 84;
  svgEl('line', { x1: pL, x2: pL + cw, y1: py(sl), y2: py(sl), stroke: '#b83b2e', 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, svg);
  svgEl('line', { x1: pL, x2: pL + cw, y1: py(tp1), y2: py(tp1), stroke: isMR ? '#c95628' : '#c98a1f', 'stroke-width': 2.8, 'stroke-dasharray': '8 5' }, svg);
  if (isMR) svgEl('line', { x1: pL, x2: pL + cw, y1: py(24), y2: py(24), stroke: '#146b56', 'stroke-width': 2.4, 'stroke-dasharray': '8 5' }, svg);

  const ex = startX + (isMR ? 5 : 8) * step + step * 0.4;
  svgEl('circle', { cx: ex, cy: py(isMR ? 60 : 51), r: 9, fill: isMR ? '#b83b2e' : '#146b56', stroke: '#fff', 'stroke-width': 2.5 }, svg);
  svgEl('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2', 'stroke-width': 1.5 }, svg);
}
buildStratChart('vidStrat1Svg', true);
buildStratChart('vidStrat2Svg', false);

// ============================================================================
// INITIALIZE REVEAL.JS + GSAP ANIMATIONS
// ============================================================================
Reveal.initialize({
  width: 1920,
  height: 1080,
  margin: 0.03,
  hash: true,
  controls: true,
  progress: true,
  center: false,
  transition: 'fade',
  transitionSpeed: 'fast',
  plugins: [RevealNotes, RevealZoom]
});

function animateSlide(slide) {
  if (!window.gsap || !slide) return;
  const idx = slide.getAttribute('data-slide');

  gsap.fromTo(slide.querySelectorAll('.s-head, .cover-left > *'),
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
  );

  if (idx === '1') {
    gsap.fromTo('#vidCoverSvg .cover-bar',
      { scaleX: 0, transformOrigin: 'right center' },
      { scaleX: 1, duration: 0.65, stagger: 0.018, ease: 'power3.out' }
    );
  }
  if (idx === '3') {
    gsap.fromTo('#vidAnatomySvg .anat-candle',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.02, ease: 'power2.out' }
    );
    gsap.set('#vidAnatomySvg .anat-bar', { scaleX: 0, transformOrigin: 'right center' });
    gsap.set(['#anatPOC', '#anatVAH', '#anatVAL', '#anatVA', '#lblPOC', '#lblVAH', '#lblVAL', '#lblHVN', '#lblLVN'], { opacity: 0 });
  }
  if (idx === '4') {
    gsap.fromTo(slide.querySelectorAll('.node-bar'),
      { scaleX: 0, transformOrigin: 'right center' },
      { scaleX: 1, duration: 0.6, stagger: 0.025, ease: 'power2.out' }
    );
  }
  if (idx === '6') {
    gsap.fromTo(slide.querySelectorAll('.shape-bar'),
      { scaleX: 0, transformOrigin: 'left center' },
      { scaleX: 1, duration: 0.5, stagger: 0.008, ease: 'power2.out' }
    );
  }
  if (idx === '8') {
    const line = document.getElementById('dpocLine');
    if (line) {
      const len = line.getTotalLength();
      gsap.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' });
    }
    gsap.fromTo('#npocTap', { scale: 0.5, transformOrigin: 'center' }, { scale: 1, duration: 0.6, delay: 0.8, ease: 'elastic.out(1, 0.5)' });
  }
}

Reveal.on('ready', (e) => animateSlide(e.currentSlide));
Reveal.on('slidechanged', (e) => animateSlide(e.currentSlide));

Reveal.on('fragmentshown', (e) => {
  const step = e.fragment.getAttribute('data-anat');
  if (step === 'bars') {
    gsap.to('#vidAnatomySvg .anat-bar', { scaleX: 1, duration: 0.55, stagger: 0.018, ease: 'power3.out' });
  } else if (step === 'poc') {
    gsap.to(['#anatPOC', '#lblPOC'], { opacity: 1, duration: 0.45 });
  } else if (step === 'va') {
    gsap.to(['#anatVA', '#anatVAH', '#anatVAL', '#lblVAH', '#lblVAL'], { opacity: 1, duration: 0.45 });
  } else if (step === 'nodes') {
    gsap.to(['#lblHVN', '#lblLVN'], { opacity: 1, duration: 0.45 });
  }
});

Reveal.on('fragmenthidden', (e) => {
  const step = e.fragment.getAttribute('data-anat');
  if (step === 'bars') gsap.to('#vidAnatomySvg .anat-bar', { scaleX: 0, duration: 0.25 });
  if (step === 'poc') gsap.to(['#anatPOC', '#lblPOC'], { opacity: 0, duration: 0.2 });
  if (step === 'va') gsap.to(['#anatVA', '#anatVAH', '#anatVAL', '#lblVAH', '#lblVAL'], { opacity: 0, duration: 0.2 });
  if (step === 'nodes') gsap.to(['#lblHVN', '#lblLVN'], { opacity: 0, duration: 0.2 });
});

// Clean OBS Recording Mode (R key or ?record=1)
if (new URLSearchParams(location.search).get('record') === '1') {
  document.body.classList.add('rec-mode');
}
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'r') document.body.classList.toggle('rec-mode');
});
