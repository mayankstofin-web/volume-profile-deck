const tooltip = document.getElementById('tooltip');

function showTip(e, html) {
  tooltip.innerHTML = html;
  tooltip.classList.add('show');
  const pad = 14;
  let x = e.clientX + pad;
  let y = e.clientY + pad;
  if (x + 220 > window.innerWidth) x = e.clientX - tooltip.offsetWidth - pad;
  if (y + 90 > window.innerHeight) y = e.clientY - tooltip.offsetHeight - pad;
  tooltip.style.left = x + 'px';
  tooltip.style.top = y + 'px';
}
function hideTip() { tooltip.classList.remove('show'); }

const SVG_NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

// ============================================================================
// 1. HERO INTERACTIVE VOLUME PROFILE SCULPTURE
// ============================================================================
(function renderHeroVP() {
  const svg = document.getElementById('heroVP');
  const readout = document.getElementById('heroReadout');
  const vals = [
    0.08,0.11,0.16,0.22,0.17,0.12,0.19,0.31,0.44,0.56,
    0.68,0.79,0.89,0.95,1.00,0.92,0.82,0.70,0.58,0.45,
    0.33,0.21,0.14,0.19,0.29,0.23,0.14,0.08
  ];
  const basePrice = 100.0;
  const W = 440, H = 430, top = 24, bot = 404;
  const step = (bot - top) / vals.length;
  const vaMin = 8, vaMax = 19, pocIdx = 14;

  // Value Area soft band
  el('rect', {
    x: 16, y: top + vaMin * step, width: W - 32, height: (vaMax - vaMin + 1) * step,
    fill: 'rgba(20, 107, 86, 0.09)'
  }, svg);
  el('line', { x1: 16, x2: W - 16, y1: top + vaMin * step, y2: top + vaMin * step, stroke: '#146b56', 'stroke-dasharray': '6 5', 'stroke-width': 1.4 }, svg);
  el('line', { x1: 16, x2: W - 16, y1: top + (vaMax + 1) * step, y2: top + (vaMax + 1) * step, stroke: '#146b56', 'stroke-dasharray': '6 5', 'stroke-width': 1.4 }, svg);

  // POC line
  const pocY = top + (pocIdx + 0.5) * step;
  el('line', { x1: 16, x2: W - 16, y1: pocY, y2: pocY, stroke: '#c95628', 'stroke-width': 2 }, svg);

  const total = vals.reduce((a, b) => a + b, 0);

  vals.forEach((v, i) => {
    const price = (basePrice + (vals.length - 1 - i) * 0.75).toFixed(2);
    const inVA = i >= vaMin && i <= vaMax;
    const isPOC = i === pocIdx;
    const bw = v * 320;
    const y = top + i * step + 1.5;
    const fill = isPOC ? '#c95628' : (inVA ? '#0f352b' : '#bfb8aa');
    const role = isPOC ? 'POC · Fair Value' : (i === 24 || i === 3 ? 'HVN · Acceptance' : (v < 0.16 ? 'LVN · Rejection' : (inVA ? 'Inside Value Area' : 'Tail / Discovery')));

    const bar = el('rect', {
      x: (W - 22) - bw, y, width: bw, height: Math.max(4, step - 3.5),
      fill, style: 'cursor:pointer; transition: fill 0.12s, opacity 0.12s'
    }, svg);

    bar.addEventListener('mouseenter', (e) => {
      bar.setAttribute('fill', '#c95628');
      const pct = ((v / total) * 100).toFixed(1);
      readout.innerHTML = `<span>Price <strong>${price}</strong> · ${role}</span><span>Share <strong>${pct}%</strong></span>`;
      showTip(e, `<strong>${price}</strong> — ${role}<br>Volume share: ${pct}%`);
    });
    bar.addEventListener('mousemove', (e) => showTip(e, `<strong>${price}</strong> — ${role}<br>Volume share: ${((v / total) * 100).toFixed(1)}%`));
    bar.addEventListener('mouseleave', () => {
      bar.setAttribute('fill', fill);
      hideTip();
    });
  });

  // Crisp labels
  const mkLbl = (tx, y, bg, fg, stroke) => {
    el('rect', { x: 18, y: y - 10, width: 112, height: 19, fill: bg, stroke, 'stroke-width': 1 }, svg);
    const t = el('text', { x: 26, y: y + 3, fill: fg, 'font-family': 'JetBrains Mono, monospace', 'font-size': 9.5, 'font-weight': 600 }, svg);
    t.textContent = tx;
  };
  mkLbl('VAH · VALUE HIGH', top + vaMin * step - 14, '#f7f4ee', '#0f352b', '#146b56');
  mkLbl('POC · FAIR VALUE', pocY - 14, '#c95628', '#ffffff', '#c95628');
  mkLbl('VAL · VALUE LOW', top + (vaMax + 1) * step + 15, '#f7f4ee', '#0f352b', '#146b56');
})();

// ============================================================================
// 2. INTERACTIVE ANATOMY CHART WITH LIVE ROW RESOLUTION SLIDER
// ============================================================================
const anatomyCandles = [
  [102.2,103.5,101.4,103.1],[103.1,104.2,102.6,102.9],[102.9,105.6,102.7,105.3],[105.3,107.2,105.0,106.9],
  [106.9,109.1,106.5,108.8],[108.8,111.2,108.3,110.8],[110.8,112.1,109.5,109.9],[109.9,111.4,108.6,111.0],
  [111.0,113.2,110.4,112.8],[112.8,113.6,110.1,110.4],[110.4,111.6,107.8,108.3],[108.3,109.8,106.9,109.4],
  [109.4,111.8,109.1,111.2],[111.2,112.9,110.0,110.6],[110.6,111.4,108.9,109.6],[109.6,111.9,109.2,111.5],
  [111.5,113.4,110.8,113.0],[113.0,115.8,112.6,115.5],[115.5,117.6,115.1,117.1],[117.1,118.4,116.2,116.6],
  [116.6,117.5,115.8,116.2],[116.2,116.9,113.9,114.2],[114.2,114.8,111.0,111.4],[111.4,112.2,109.8,110.3],
  [110.3,111.5,109.6,111.0]
];

let anatomyFilter = 'all';
let anatomyRows = 24;

function computeProfile(candles, numRows, pMin = 100, pMax = 120) {
  const bins = Array.from({ length: numRows }, (_, i) => ({
    low: pMin + (i / numRows) * (pMax - pMin),
    high: pMin + ((i + 1) / numRows) * (pMax - pMin),
    mid: pMin + ((i + 0.5) / numRows) * (pMax - pMin),
    vol: 0
  }));
  candles.forEach(([o, h, l, c]) => {
    const range = Math.max(0.2, h - l);
    const baseVol = range * 12 + 10;
    bins.forEach(b => {
      const overlap = Math.max(0, Math.min(h, b.high) - Math.max(l, b.low));
      if (overlap > 0) b.vol += baseVol * (overlap / range);
    });
  });
  let maxVol = 0, pocIdx = 0, totalVol = 0;
  bins.forEach((b, i) => {
    totalVol += b.vol;
    if (b.vol > maxVol) { maxVol = b.vol; pocIdx = i; }
  });
  // Expand Value Area to 70%
  let vaSet = new Set([pocIdx]);
  let vaVol = bins[pocIdx].vol;
  let lo = pocIdx - 1, hi = pocIdx + 1;
  while (vaVol < totalVol * 0.70 && (lo >= 0 || hi < numRows)) {
    const vLo = lo >= 0 ? bins[lo].vol : -1;
    const vHi = hi < numRows ? bins[hi].vol : -1;
    if (vHi >= vLo) { vaSet.add(hi); vaVol += vHi; hi++; }
    else { vaSet.add(lo); vaVol += vLo; lo--; }
  }
  const vaIndices = [...vaSet];
  const val = bins[Math.min(...vaIndices)].low;
  const vah = bins[Math.max(...vaIndices)].high;
  return { bins, maxVol, pocIdx, pocPrice: bins[pocIdx].mid, val, vah, vaSet, totalVol };
}

function renderAnatomy() {
  const svg = document.getElementById('anatomySvg');
  svg.innerHTML = '';
  const W = 720, H = 420, pL = 26, pR = 62, pT = 28, pB = 26;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = (p) => pT + ch * (1 - (p - 100) / 20);
  const prof = computeProfile(anatomyCandles, anatomyRows, 100, 120);

  // Grid
  for (let p = 100; p <= 120; p += 2.5) {
    el('line', { x1: pL, x2: pL + cw, y1: py(p), y2: py(p), stroke: '#ece6db', 'stroke-width': 1 }, svg);
    const t = el('text', { x: pL + cw + 8, y: py(p) + 4, fill: '#7a827d', 'font-family': 'JetBrains Mono, monospace', 'font-size': 10 }, svg);
    t.textContent = p.toFixed(1);
  }

  // Value Area highlight
  const vaOp = anatomyFilter === 'all' || anatomyFilter === 'va' ? 0.12 : 0.03;
  el('rect', {
    x: pL, y: py(prof.vah), width: cw, height: Math.max(2, py(prof.val) - py(prof.vah)),
    fill: `rgba(20, 107, 86, ${vaOp})`
  }, svg);

  // Bars (right-aligned histogram)
  const bh = ch / anatomyRows;
  prof.bins.forEach((b, i) => {
    const bw = (b.vol / prof.maxVol) * 185;
    const isPOC = i === prof.pocIdx;
    const inVA = prof.vaSet.has(i);
    const isHVN = b.vol >= prof.maxVol * 0.72;
    const isLVN = b.vol > 0 && b.vol <= prof.maxVol * 0.28;

    let fill = isPOC ? '#c95628' : (inVA ? '#1a5445' : '#bfb8aa');
    let op = 0.9;
    if (anatomyFilter === 'poc') op = isPOC ? 1 : 0.18;
    if (anatomyFilter === 'va') op = inVA ? 0.95 : 0.18;
    if (anatomyFilter === 'hvn') { op = isHVN ? 1 : 0.16; if (isHVN) fill = '#146b56'; }
    if (anatomyFilter === 'lvn') { op = isLVN ? 1 : 0.16; if (isLVN) fill = '#b83b2e'; }

    const r = el('rect', {
      x: pL + cw - bw, y: py(b.high) + 1, width: Math.max(2, bw), height: Math.max(2, bh - 2),
      fill, opacity: op, style: 'cursor:pointer; transition: opacity 0.18s'
    }, svg);
    r.addEventListener('mousemove', (e) => {
      const pct = ((b.vol / prof.totalVol) * 100).toFixed(1);
      const kind = isPOC ? 'POC' : (isHVN ? 'HVN' : (isLVN ? 'LVN' : (inVA ? 'Value Area' : 'Outside VA')));
      showTip(e, `<strong>${b.low.toFixed(1)} – ${b.high.toFixed(1)}</strong><br>${kind} · Share: ${pct}%`);
    });
    r.addEventListener('mouseleave', hideTip);
  });

  // Candles
  const step = (cw * 0.68) / anatomyCandles.length;
  anatomyCandles.forEach(([o, h, l, c], i) => {
    const cx = pL + 10 + i * step + step * 0.4;
    const col = c >= o ? '#146b56' : '#b83b2e';
    el('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 1.5 }, svg);
    el('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(2.5, Math.abs(py(c) - py(o))), fill: col }, svg);
  });

  // Level lines
  if (anatomyFilter === 'all' || anatomyFilter === 'va') {
    el('line', { x1: pL, x2: pL + cw, y1: py(prof.vah), y2: py(prof.vah), stroke: '#146b56', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg);
    el('line', { x1: pL, x2: pL + cw, y1: py(prof.val), y2: py(prof.val), stroke: '#146b56', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, svg);
  }
  if (anatomyFilter === 'all' || anatomyFilter === 'poc') {
    el('line', { x1: pL, x2: pL + cw, y1: py(prof.pocPrice), y2: py(prof.pocPrice), stroke: '#c95628', 'stroke-width': 2.2 }, svg);
  }

  // Labels
  const badge = (txt, y, bg, fg) => {
    el('rect', { x: pL + 6, y: y - 10, width: txt.length * 6.5 + 14, height: 18, fill: bg }, svg);
    const t = el('text', { x: pL + 13, y: y + 3, fill: fg, 'font-family': 'JetBrains Mono, monospace', 'font-size': 9.5, 'font-weight': 600 }, svg);
    t.textContent = txt;
  };
  if (anatomyFilter === 'all' || anatomyFilter === 'va') {
    badge(`VAH ${prof.vah.toFixed(1)}`, py(prof.vah) - 14, '#0f352b', '#ffffff');
    badge(`VAL ${prof.val.toFixed(1)}`, py(prof.val) + 14, '#0f352b', '#ffffff');
  }
  if (anatomyFilter === 'all' || anatomyFilter === 'poc') {
    badge(`POC ${prof.pocPrice.toFixed(1)}`, py(prof.pocPrice) - 14, '#c95628', '#ffffff');
  }

  el('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2', 'stroke-width': 1.2 }, svg);
  document.getElementById('anatomySummary').textContent = `POC: ${prof.pocPrice.toFixed(1)}  ·  VAH: ${prof.vah.toFixed(1)}  ·  VAL: ${prof.val.toFixed(1)}`;
}

document.querySelectorAll('#anatomyFilters .pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    anatomyFilter = btn.dataset.filter;
    document.querySelectorAll('#anatomyFilters .pill-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.glossary-item').forEach(g => g.classList.toggle('active', g.dataset.focus === anatomyFilter));
    renderAnatomy();
  });
});
document.querySelectorAll('.glossary-item').forEach(item => {
  item.addEventListener('click', () => {
    const f = item.dataset.focus;
    anatomyFilter = f;
    document.querySelectorAll('#anatomyFilters .pill-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === f));
    document.querySelectorAll('.glossary-item').forEach(g => g.classList.toggle('active', g === item));
    renderAnatomy();
  });
});
document.getElementById('rowSlider').addEventListener('input', (e) => {
  anatomyRows = parseInt(e.target.value, 10);
  document.getElementById('rowVal').textContent = anatomyRows;
  renderAnatomy();
});
renderAnatomy();

// ============================================================================
// 3. HVN & LVN CHARTS
// ============================================================================
function renderNodeChart(svgId, isHVN) {
  const svg = document.getElementById(svgId);
  const W = 560, H = 220, pL = 16, pR = 16, pT = 18, pB = 18;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - p / 100);

  for (let i = 0; i <= 4; i++) el('line', { x1: pL, x2: pL + cw, y1: pT + i * ch / 4, y2: pT + i * ch / 4, stroke: '#ece6db' }, svg);

  if (isHVN) {
    el('rect', { x: pL, y: py(65), width: cw, height: py(35) - py(65), fill: 'rgba(20,107,86,0.1)' }, svg);
    [[12,0.1],[22,0.16],[32,0.34],[42,0.78],[52,1],[62,0.75],[72,0.28],[82,0.12],[90,0.06]].forEach(([p,v]) => {
      el('rect', { x: pL + cw - v * 120, y: py(p) - 7, width: v * 120, height: 13, fill: (p >= 40 && p <= 65) ? '#1a5445' : '#c6bfaf' }, svg);
    });
    const cds = [[26,42,24,40],[40,58,38,56],[56,63,45,48],[48,59,42,57],[57,64,46,49],[49,56,40,54],[54,62,47,50],[50,58,42,44],[44,55,41,53],[53,62,48,58],[58,64,47,50],[50,59,44,56],[56,61,45,47],[47,57,43,54],[54,60,47,51],[51,58,45,49],[49,56,43,52]];
    const step = (cw * 0.74) / cds.length;
    cds.forEach(([o,h,l,c], i) => {
      const cx = pL + 10 + i * step + step * 0.35;
      const col = c >= o ? '#146b56' : '#b83b2e';
      el('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 1.5 }, svg);
      el('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(2, Math.abs(py(c) - py(o))), fill: col }, svg);
    });
    el('line', { x1: pL, x2: pL + cw, y1: py(52), y2: py(52), stroke: '#c95628', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, svg);
  } else {
    el('rect', { x: pL, y: py(60), width: cw, height: py(40) - py(60), fill: 'rgba(184,59,46,0.1)' }, svg);
    [[12,0.22],[22,0.72],[32,0.95],[42,0.18],[50,0.08],[58,0.16],[68,0.68],[78,0.96],[88,0.28]].forEach(([p,v]) => {
      el('rect', { x: pL + cw - v * 120, y: py(p) - 7, width: v * 120, height: 13, fill: (p >= 40 && p <= 60) ? '#b83b2e' : '#315c75' }, svg);
    });
    const cds = [[22,30,19,28],[28,33,24,25],[25,31,21,29],[29,34,25,31],[31,49,30,48],[48,69,47,67],[67,77,64,75],[75,81,71,73],[73,80,69,78],[78,82,71,74],[74,76,62,64],[64,66,43,45],[45,48,32,34],[34,37,26,29],[29,44,27,42],[42,60,41,58],[58,76,56,74]];
    const step = (cw * 0.74) / cds.length;
    cds.forEach(([o,h,l,c], i) => {
      const cx = pL + 10 + i * step + step * 0.35;
      const col = c >= o ? '#146b56' : '#b83b2e';
      el('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 1.5 }, svg);
      el('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(2, Math.abs(py(c) - py(o))), fill: col }, svg);
    });
    el('line', { x1: pL, x2: pL + cw, y1: py(50), y2: py(50), stroke: '#b83b2e', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, svg);
  }
  el('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2' }, svg);
}
renderNodeChart('hvnSvg', true);
renderNodeChart('lvnSvg', false);

// ============================================================================
// 4. INTERACTIVE AUCTION MARKET CYCLE CHEVRONS
// ============================================================================
const cycleStages = [
  {
    tag: 'STAGE 01 · BALANCE',
    title: 'Initial Balance (Fair Value Construction)',
    desc: 'Buyers and sellers agree on a comfortable price band. A symmetrical D-shape profile builds, volume clusters around POC, and breakout attempts quickly revert back inside.',
    action: 'Fade VAH / VAL extremes toward POC',
    shape: 'D-Shape (Symmetrical)',
    trap: 'Chasing breakouts in the dead center of POC'
  },
  {
    tag: 'STAGE 02 · INITIATION',
    title: 'LVN Breakout & Imbalance',
    desc: 'New information or institutional flow pushes price out past the Value Area edge through thin liquidity. Volume expands decisively as trapped traders cover.',
    action: 'Enter on decisive close + controlled LVN retest',
    shape: 'Developing P- or b-Shape',
    trap: 'Shorting strong displacement blindly against delta'
  },
  {
    tag: 'STAGE 03 · DISCOVERY',
    title: 'Directional Price Discovery',
    desc: 'Price moves vertically across low-volume air pockets hunting for fresh counter-party liquidity. Developing POC begins stepping steadily in the direction of the trend.',
    action: 'Hold trend winners; trail behind newly formed LVNs',
    shape: 'Thin Elongated Trend Stem',
    trap: 'Taking profits too early or fading a runaway auction'
  },
  {
    tag: 'STAGE 04 · ACCEPTANCE',
    title: 'New Value Area & POC Establishment',
    desc: 'Directional energy slows as two-sided trading resumes at higher (or lower) prices. A brand-new HVN and POC form — confirming institutions accepted the move.',
    action: 'Scale out into HVN; watch for fresh B-shape breakout',
    shape: 'Completed P-, b-, or B-Shape',
    trap: 'Placing tight stops inside choppy new balance'
  },
  {
    tag: 'STAGE 05 · REJECTION',
    title: 'Failed Auction & Rotation Back to Prior Value',
    desc: 'An extension outside value loses volume and fails to attract follow-through. Two consecutive closes back inside prior Value Area trigger the 80% Rule snap-back.',
    action: 'Mean-revert short/long targeting prior POC → opposite edge',
    shape: 'Poor High / Long Rejection Tail',
    trap: 'Holding stale breakout bias after price reclaims VA'
  }
];

function selectCycleStage(idx) {
  const s = cycleStages[idx];
  document.getElementById('cycleTag').textContent = s.tag;
  document.getElementById('cycleTitle').textContent = s.title;
  document.getElementById('cycleDesc').textContent = s.desc;
  document.getElementById('cycleAction').textContent = s.action;
  document.getElementById('cycleShape').textContent = s.shape;
  document.getElementById('cycleTrap').textContent = s.trap;
  document.querySelectorAll('.chev-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
}
document.querySelectorAll('.chev-btn').forEach(btn => {
  btn.addEventListener('click', () => selectCycleStage(parseInt(btn.dataset.stage, 10)));
});
selectCycleStage(2);

// ============================================================================
// 5. FOUR PROFILE SHAPE SILHOUETTES (2x2)
// ============================================================================
const shapesData = [
  { id: 'shapeD', col: '#315c75', poc: 8, vals: [0.08,0.14,0.22,0.34,0.48,0.62,0.78,0.92,1.00,0.94,0.80,0.64,0.48,0.33,0.22,0.14,0.09,0.05] },
  { id: 'shapeP', col: '#146b56', poc: 12, vals: [0.08,0.10,0.12,0.14,0.16,0.18,0.20,0.24,0.36,0.58,0.78,0.92,1.00,0.90,0.74,0.52,0.28,0.12] },
  { id: 'shapeBLower', col: '#b83b2e', poc: 5, vals: [0.12,0.28,0.54,0.78,0.94,1.00,0.88,0.70,0.50,0.30,0.20,0.16,0.14,0.13,0.12,0.10,0.08,0.06] },
  { id: 'shapeBDouble', col: '#1a5445', poc: 13, vals: [0.10,0.28,0.64,0.86,0.76,0.48,0.24,0.14,0.12,0.16,0.28,0.56,0.84,1.00,0.80,0.52,0.26,0.10] }
];
shapesData.forEach(s => {
  const svg = document.getElementById(s.id);
  const W = 180, H = 152, p = 10;
  const bh = (H - p * 2) / s.vals.length;
  el('rect', { x: 0, y: 0, width: W, height: H, fill: '#f7f4ee', stroke: '#d6cfc2' }, svg);
  s.vals.forEach((v, i) => {
    const y = H - p - (i + 1) * bh + 1;
    const isPOC = i === s.poc;
    el('rect', {
      x: p, y, width: v * (W - p * 2 - 8), height: Math.max(2, bh - 2.2),
      fill: isPOC ? '#c95628' : s.col
    }, svg);
  });
  const pocY = H - p - (s.poc + 0.5) * bh;
  el('line', { x1: p, x2: W - p, y1: pocY, y2: pocY, stroke: '#c95628', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, svg);
});

// ============================================================================
// 6. TOOLKIT FILTER
// ============================================================================
document.querySelectorAll('#toolkitFilter .pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const h = btn.dataset.horizon;
    document.querySelectorAll('#toolkitFilter .pill-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('#toolkitBody tr').forEach(tr => {
      tr.style.display = (h === 'all' || tr.dataset.horizon === h) ? '' : 'none';
    });
  });
});

// ============================================================================
// 7. PANORAMIC NAKED POC CHART WITH SESSION STEP TOGGLE
// ============================================================================
let npocStep = 3;
function renderNPOC() {
  const svg = document.getElementById('npocSvg');
  svg.innerHTML = '';
  const W = 980, H = 290, pL = 24, pR = 54, pT = 30, pB = 22;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - (p - 92) / 36);

  for (let p = 95; p <= 125; p += 5) {
    el('line', { x1: pL, x2: pL + cw, y1: py(p), y2: py(p), stroke: '#ece6db' }, svg);
    const t = el('text', { x: pL + cw + 8, y: py(p) + 4, fill: '#7a827d', 'font-family': 'JetBrains Mono, monospace', 'font-size': 10 }, svg);
    t.textContent = p;
  }

  const s1x = pL + cw * 0.33, s2x = pL + cw * 0.66;
  [s1x, s2x].forEach(x => el('line', { x1: x, x2: x, y1: pT, y2: pT + ch, stroke: '#b8b0a0', 'stroke-dasharray': '5 5' }, svg));

  const sessLbl = (txt, x) => {
    const t = el('text', { x: x + 10, y: pT + 14, fill: '#7a827d', 'font-family': 'JetBrains Mono, monospace', 'font-size': 9.5, 'font-weight': 600 }, svg);
    t.textContent = txt;
  };
  sessLbl('SESSION 1 · PRIOR BALANCE', pL);
  sessLbl('SESSION 2 · TREND EXPANSION', s1x);
  sessLbl('SESSION 3 · MAGNET FILL', s2x);

  const cds = [
    [98,103,97,102],[102,105,99,100],[100,104,98,103],[103,107,101,102],[102,106,99,104],[104,108,100,102],[102,105,99,103],
    [104,111,103,110],[110,117,109,116],[116,121,114,118],[118,123,115,117],[117,120,113,119],[119,124,116,122],[122,125,116,118],
    [118,119,112,114],[114,117,112,116],[116,118,109,111],[111,112,103,104],[104,106,101.5,105.5],[105.5,112,104,111],[111,115,110,114]
  ];
  const maxShow = npocStep === 1 ? 7 : (npocStep === 2 ? 14 : 21);
  const step = (cw - 36) / cds.length;

  [[96,0.22],[99,0.55],[102,1],[105,0.62],[108,0.24]].forEach(([p,v]) => {
    el('rect', { x: pL + 2, y: py(p) - 6, width: v * 68, height: 11, fill: 'rgba(49,92,117,0.55)' }, svg);
  });
  if (npocStep >= 2) {
    [[109,0.22],[113,0.48],[117,0.95],[121,0.56],[124,0.22]].forEach(([p,v]) => {
      el('rect', { x: s1x + 2, y: py(p) - 6, width: v * 68, height: 11, fill: 'rgba(26,84,69,0.55)' }, svg);
    });
  }

  for (let i = 0; i < maxShow; i++) {
    const [o, h, l, c] = cds[i];
    const cx = pL + 22 + i * step + step * 0.4;
    const col = c >= o ? '#146b56' : '#b83b2e';
    el('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 1.6 }, svg);
    el('rect', { x: cx - step * 0.25, y: Math.min(py(o), py(c)), width: step * 0.5, height: Math.max(2.5, Math.abs(py(c) - py(o))), fill: col }, svg);
  }

  // Naked POC lines
  el('line', { x1: pL, x2: npocStep === 1 ? s1x : pL + cw, y1: py(102), y2: py(102), stroke: '#c95628', 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }, svg);
  if (npocStep >= 2) {
    el('line', { x1: s1x, x2: pL + cw, y1: py(117), y2: py(117), stroke: '#315c75', 'stroke-width': 1.8, 'stroke-dasharray': '7 5' }, svg);
    const dpPts = `${s1x + 20},${py(107)} ${s1x + 100},${py(107)} ${s1x + 100},${py(113)} ${s1x + 190},${py(113)} ${s1x + 190},${py(117)} ${s2x - 6},${py(117)}`;
    el('polyline', { points: dpPts, fill: 'none', stroke: '#c98a1f', 'stroke-width': 2.6 }, svg);
  }
  if (npocStep === 3) {
    const tapX = pL + 22 + 18 * step + step * 0.4;
    el('circle', { cx: tapX, cy: py(102), r: 16, fill: 'none', stroke: '#146b56', 'stroke-width': 2.4 }, svg);
  }
  el('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2' }, svg);
}
document.querySelectorAll('#npocSteps .pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    npocStep = parseInt(btn.dataset.step, 10);
    document.querySelectorAll('#npocSteps .pill-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderNPOC();
  });
});
renderNPOC();

// ============================================================================
// 8. INTERACTIVE PLAYBOOK SWITCHER
// ============================================================================
const playbooks = {
  mr: {
    theme: 'sand',
    eyebrow: 'Historical Tendency',
    big: '80%',
    desc: 'Traverse odds to opposite Value Area edge after 2 closes back inside.',
    specs: [['Bias', 'Range / D-Shape prior day'], ['Invalidation', 'Above failed breakout high'], ['TP1 / TP2', 'Prior POC → Opposite VAL'], ['Skip On', 'CPI, NFP, FOMC trend days']],
    steps: [
      ['01 · Context', "Price opens outside prior day's Value Area."],
      ['02 · Trigger', 'Two consecutive 30m/15m closes back inside.'],
      ['03 · Risk', 'Stop sits just beyond the failed LVN wick.'],
      ['04 · Exit', 'Scale 50% at POC; hold remainder to VAL.']
    ],
    fig: 'FIG. 04 · 80% RULE FAILED BREAKOUT (SHORT TO POC → VAL)',
    bars: [[14,0.1],[22,0.34],[30,0.58],[38,0.78],[47,1],[56,0.74],[64,0.5],[72,0.22],[80,0.1],[88,0.06]],
    candles: [[74,80,72,78],[78,86,77,84],[84,88,79,80],[80,82,71,72],[72,74,64,66],[66,68,58,60],[60,64,53,55],[55,57,46,48],[48,51,43,45],[45,46,35,36],[36,39,26,28],[28,31,23,25],[25,30,22,29]],
    sl: 88, entryIdx: 5, entryP: 60, tp1: 47, tp2: 24, va: [24, 70], barSide: 'left', entryLabel: 'ENTRY · 2ND CLOSE IN VA', tp1Label: 'TP1 · POC', tp2Label: 'TP2 · VAL'
  },
  lvn: {
    theme: 'pine',
    eyebrow: 'Target Reward Ratio',
    big: '1:2.5+',
    desc: 'Asymmetric setups fueled by thin liquidity acceleration.',
    specs: [['Entry Zone', 'Clean retest of broken LVN'], ['Stop Loss', 'Close back inside prior HVN'], ['Target', 'Next major HVN / nPOC'], ['Markets', 'ES · NQ · NIFTY · Gold · BTC']],
    steps: [
      ['01 · Locate', 'Spot a deep LVN shelf splitting two HVNs.'],
      ['02 · Displace', 'Require decisive candle close & delta surge.'],
      ['03 · Retest', 'Enter on controlled pullback + rejection.'],
      ['04 · Target', 'Scale into next HVN before rotation stalls.']
    ],
    fig: 'FIG. 05 · LVN BREAKOUT, RETEST & EXPANSION (LONG TO NEXT HVN)',
    bars: [[14,0.22],[22,0.75],[30,0.96],[38,0.68],[46,0.12],[54,0.18],[62,0.26],[70,0.42],[78,0.76],[86,0.92],[94,0.28]],
    candles: [[22,33,20,31],[31,38,26,28],[28,36,24,35],[35,41,30,34],[34,58,33,57],[57,67,55,64],[64,66,54,56],[56,57,47,49],[49,59,48,58],[58,69,56,67],[67,77,65,75],[75,85,73,83],[83,89,80,86]],
    sl: 36, entryIdx: 8, entryP: 51, tp1: 84, tp2: null, va: [42, 54], barSide: 'right', entryLabel: 'LVN RETEST ENTRY', tp1Label: 'TARGET · NEXT HVN', tp2Label: null
  }
};

function renderPlaybook(key) {
  const pb = playbooks[key];
  const ticket = document.getElementById('pbTicket');
  ticket.className = `ticket ${pb.theme}`;
  ticket.innerHTML = `
    <div>
      <small style="font-family:var(--mono);font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:${pb.theme === 'pine' ? '#c98a1f' : '#c95628'};font-weight:700">${pb.eyebrow}</small>
      <div class="ticket-big">${pb.big}</div>
      <p style="font-size:13.5px;color:${pb.theme === 'pine' ? '#d3e4dc' : '#4a5452'}">${pb.desc}</p>
    </div>
    <div class="ticket-specs">
      ${pb.specs.map(([k,v]) => `<div><small>${k}</small><strong>${v}</strong></div>`).join('')}
    </div>`;

  document.getElementById('pbSteps').innerHTML = pb.steps.map(([t, d]) =>
    `<div class="step-box ${pb.theme === 'pine' ? 'bull' : ''}"><small>${t}</small><p>${d}</p></div>`
  ).join('');
  document.getElementById('pbFig').textContent = pb.fig;

  const svg = document.getElementById('pbSvg');
  svg.innerHTML = '';
  const W = 720, H = 310, pL = 22, pR = 22, pT = 20, pB = 20;
  const cw = W - pL - pR, ch = H - pT - pB;
  const py = p => pT + ch * (1 - p / 100);

  for (let i = 0; i <= 5; i++) el('line', { x1: pL, x2: pL + cw, y1: pT + i * ch / 5, y2: pT + i * ch / 5, stroke: '#ece6db' }, svg);
  el('rect', { x: pL, y: py(pb.va[1]), width: cw, height: py(pb.va[0]) - py(pb.va[1]), fill: 'rgba(20,107,86,0.09)' }, svg);

  pb.bars.forEach(([p, v]) => {
    const bw = v * 115;
    const x = pb.barSide === 'left' ? pL + 2 : pL + cw - bw - 2;
    const col = (p === 47 && key === 'mr') ? '#c95628' : ((p >= 78 && key === 'lvn') ? '#c98a1f' : '#1a5445');
    el('rect', { x, y: py(p) - 8, width: bw, height: 15, fill: col, opacity: 0.85 }, svg);
  });

  const startX = pb.barSide === 'left' ? pL + 135 : pL + 18;
  const step = (cw - 160) / pb.candles.length;
  pb.candles.forEach(([o,h,l,c], i) => {
    const cx = startX + i * step + step * 0.4;
    const col = c >= o ? '#146b56' : '#b83b2e';
    el('line', { x1: cx, x2: cx, y1: py(h), y2: py(l), stroke: col, 'stroke-width': 1.6 }, svg);
    el('rect', { x: cx - step * 0.27, y: Math.min(py(o), py(c)), width: step * 0.54, height: Math.max(2.5, Math.abs(py(c) - py(o))), fill: col }, svg);
  });

  el('line', { x1: pL, x2: pL + cw, y1: py(pb.sl), y2: py(pb.sl), stroke: '#b83b2e', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, svg);
  el('line', { x1: pL, x2: pL + cw, y1: py(pb.tp1), y2: py(pb.tp1), stroke: key === 'mr' ? '#c95628' : '#c98a1f', 'stroke-width': 2.2, 'stroke-dasharray': '7 4' }, svg);
  if (pb.tp2 !== null) el('line', { x1: pL, x2: pL + cw, y1: py(pb.tp2), y2: py(pb.tp2), stroke: '#146b56', 'stroke-width': 2, 'stroke-dasharray': '7 4' }, svg);

  const ex = startX + pb.entryIdx * step + step * 0.4;
  el('circle', { cx: ex, cy: py(pb.entryP), r: 6, fill: key === 'mr' ? '#b83b2e' : '#146b56', stroke: '#fff', 'stroke-width': 2 }, svg);

  const tag = (txt, x, y, bg, fg, align = 'end') => {
    const w = txt.length * 6.2 + 14;
    const rx = align === 'end' ? x - w : x;
    el('rect', { x: rx, y: y - 9, width: w, height: 17, fill: bg }, svg);
    const t = el('text', { x: rx + 7, y: y + 3, fill: fg, 'font-family': 'JetBrains Mono, monospace', 'font-size': 9.2, 'font-weight': 600 }, svg);
    t.textContent = txt;
  };
  tag('SL · INVALIDATION', pL + cw - 10, py(pb.sl) - 12, '#b83b2e', '#fff', 'end');
  tag(pb.entryLabel, ex + 10, py(pb.entryP) - 12, '#0f352b', '#fff', 'start');
  tag(pb.tp1Label, key === 'mr' ? pL + cw - 10 : pL + 10, py(pb.tp1) - 12, key === 'mr' ? '#c95628' : '#c98a1f', '#fff', key === 'mr' ? 'end' : 'start');
  if (pb.tp2Label) tag(pb.tp2Label, pL + cw - 10, py(pb.tp2) - 12, '#146b56', '#fff', 'end');
  el('rect', { x: pL, y: pT, width: cw, height: ch, fill: 'none', stroke: '#d6cfc2' }, svg);
}

document.querySelectorAll('#playbookTabs .pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#playbookTabs .pill-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderPlaybook(btn.dataset.pb);
  });
});
renderPlaybook('mr');

// ============================================================================
// 9. LIVE RISK & POSITION SIZE CALCULATOR
// ============================================================================
function updateRiskCalc() {
  const acct = Math.max(0, parseFloat(document.getElementById('rcAccount').value) || 0);
  const riskPct = Math.max(0, parseFloat(document.getElementById('rcRiskPct').value) || 0);
  const entry = parseFloat(document.getElementById('rcEntry').value) || 0;
  const stop = parseFloat(document.getElementById('rcStop').value) || 0;
  const diff = Math.abs(entry - stop);
  const dollarRisk = acct * (riskPct / 100);
  if (diff <= 0) {
    document.getElementById('rcQty').textContent = '—';
    document.getElementById('rcDetail').textContent = 'Entry & stop must differ';
    return;
  }
  const qty = dollarRisk / diff;
  const dir = entry > stop ? 1 : -1;
  const tp25 = entry + dir * diff * 2.5;
  document.getElementById('rcQty').textContent = `${qty >= 10 ? qty.toFixed(1) : qty.toFixed(3)} units`;
  document.getElementById('rcDetail').textContent = `Risk: $${dollarRisk.toFixed(0)} · 2.5R TP: ${tp25.toFixed(2)}`;
}
['rcAccount', 'rcRiskPct', 'rcEntry', 'rcStop'].forEach(id => document.getElementById(id).addEventListener('input', updateRiskCalc));
updateRiskCalc();

// ============================================================================
// 10. LIVE 10-POINT PRE-TRADE RUBRIC
// ============================================================================
const rubricItems = [
  ['Higher-timeframe bias & market regime clear', 'Context'],
  ['Current session shape (D / P / b / B) identified', 'Context'],
  ['No high-impact news within 15 minutes', 'Context'],
  ['Price at VAH, VAL, LVN edge, or fresh nPOC', 'Location'],
  ['Not trapped inside mid-POC chop zone', 'Location'],
  ['Aligned with VWAP or daily structure level', 'Location'],
  ['Developing POC supports intended direction', 'Location'],
  ['Clear rejection / close trigger printed', 'Execution'],
  ['Stop anchored behind LVN or failed swing', 'Risk'],
  ['Minimum 1:2.5 R:R to next HVN / POC', 'Risk']
];
const rubricEl = document.getElementById('rubricRows');
rubricEl.innerHTML = rubricItems.map(([label, cat], i) => `
  <label class="rubric-item" data-idx="${i}">
    <span class="rubric-label"><input type="checkbox" class="chk-box" /><span>${label}</span></span>
    <span class="rubric-cat">${cat}</span>
    <span class="rubric-pts">+1</span>
  </label>
`).join('');

function updateScore() {
  const boxes = [...document.querySelectorAll('.chk-box')];
  let score = 0;
  boxes.forEach((b) => {
    const row = b.closest('.rubric-item');
    row.classList.toggle('checked', b.checked);
    if (b.checked) score++;
  });
  document.getElementById('scoreNum').textContent = `${score} / 10`;
  const fill = document.getElementById('scoreFill');
  fill.style.width = `${score * 10}%`;
  const box = document.getElementById('verdictBox');
  const vt = document.getElementById('verdictTitle');
  const vd = document.getElementById('verdictDesc');
  box.className = 'verdict-box';
  if (score <= 4) {
    box.classList.add('pass'); fill.style.background = '#c25144';
    vt.textContent = '0 – 4 PTS · PASS / SIT OUT';
    vd.textContent = 'Conditions lack institutional edge. Protect your capital and wait for a cleaner location.';
  } else if (score <= 7) {
    box.classList.add('half'); fill.style.background = '#c98a1f';
    vt.textContent = '5 – 7 PTS · HALF SIZE (C-GRADE)';
    vd.textContent = 'Acceptable setup but tighten risk strictly (0.25%–0.5%) and scale out promptly at POC.';
  } else {
    box.classList.add('full'); fill.style.background = '#25a382';
    vt.textContent = '8 – 10 PTS · FULL SIZE (A+ SETUP)';
    vd.textContent = 'High-confluence institutional location. Execute your plan calmly and honor your target.';
  }
}
document.querySelectorAll('.chk-box').forEach(b => b.addEventListener('change', updateScore));
document.getElementById('btnResetScore').addEventListener('click', () => {
  document.querySelectorAll('.chk-box').forEach(b => b.checked = false);
  updateScore();
});
document.getElementById('btnCopyScore').addEventListener('click', async (e) => {
  const checked = [...document.querySelectorAll('.chk-box')].filter(b => b.checked).length;
  const verdict = document.getElementById('verdictTitle').textContent;
  try {
    await navigator.clipboard.writeText(`Volume Profile Pre-Trade Score: ${checked}/10 — ${verdict}`);
    const old = e.target.textContent;
    e.target.textContent = 'Copied!';
    setTimeout(() => e.target.textContent = old, 1400);
  } catch {}
});
updateScore();

// ============================================================================
// 11. SCROLL PROGRESS, ACTIVE NAV & REVEAL ANIMATIONS
// ============================================================================
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  document.getElementById('scrollProgress').style.width = `${Math.min(100, Math.max(0, pct))}%`;
}, { passive: true });

const obs = new IntersectionObserver((entries) => {
  entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('in'); });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

const navLinks = [...document.querySelectorAll('.nav-links a')];
const navObs = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      const id = '#' + en.target.id;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });
document.querySelectorAll('section[id]').forEach(sec => navObs.observe(sec));
