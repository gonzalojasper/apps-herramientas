/* Renderer: Schrankansicht, einpoliger Übersichtsschaltplan, PDF-Seiten (alles SVG-Strings). */
(function (G) {
  'use strict';
  var SQ = G.SQ, TE = SQ.TE;
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var FONT = 'Arial,Helvetica,sans-serif';
  var WC = { L1: '#7A4A21', L2: '#1A1A1A', L3: '#8E939B', N: '#2A6FDB', PE: 'url(#sqpe)' };

  var G_ = { PAD: 16, ZT: 22, MH: 90, ZB: 16, ZL: 34, GAP: 8 };
  G_.ZONE = G_.ZT + G_.MH + G_.ZB + G_.ZL + G_.GAP;

  function defs() {
    return '<defs><pattern id="sqpe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#E9C500"/><rect x="3" width="3" height="6" fill="#1E9B49"/></pattern>' +
      '<linearGradient id="sqrail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDE1E6"/><stop offset=".5" stop-color="#BFC5CD"/><stop offset="1" stop-color="#D3D8DE"/></linearGradient></defs>';
  }
  function dims(proj, extra) {
    var W = proj.te * TE + 2 * G_.PAD + 20, H = 2 * G_.PAD + proj.rails * (G_.ZONE + (extra || 0)) - G_.GAP + 6;
    return { W: W, H: H, L0: G_.PAD + 10 };
  }
  var LAMP = { 'green': '#1FB154', 'red': '#E02424', 'yellow': '#F2B600', 'white': '#F3F4F6', 'blue': '#2A6FDB' };

  function moduleSVG(it, x, y, des, st) {
    var w = SQ.itemW(it), W = w * TE - 0.9, kind = SQ.FAM[it.t].kind, p = it.p, g = '';
    var cond = SQ.conductors(it), n = cond.length;
    var mid = y + G_.ZT, bot = mid + G_.MH;
    var sp = SQ.spec(it.t, p);
    // Kabel oben / unten
    var cx = function (i) { return x + (i + 0.5) * (w * TE) / n; };
    for (var i = 0; i < n; i++) {
      var c = cond[i];

      g += '<line x1="' + cx(i) + '" y1="' + (y + 2) + '" x2="' + cx(i) + '" y2="' + (mid + 6) + '" stroke="' + WC[c] + '" stroke-width="3.4" stroke-linecap="round"/>';
      if (SQ.isCircuit(it) || kind === 'clamp' || it.t === 'lamp' || it.t === 'rel' || it.t === 'sch' || it.t === 'mpm') g += '<line x1="' + cx(i) + '" y1="' + (bot - 6) + '" x2="' + cx(i) + '" y2="' + (bot + G_.ZB - 1) + '" stroke="' + WC[c] + '" stroke-width="3.4" stroke-linecap="round"/>';
    }
    var fillMap = { clamp: '#CCD1D5', breaker: '#F1F3F5', rcd: '#EEF2F7', rcbo: '#EEF2F7', switch: '#EDE6D6', spd: '#DDE5EA', mpm: '#2C323A', contactor: '#3A4048', relay: '#D9DDE2', psu: '#2E343C', plc: '#46506A', meter: '#F4F4F2', term: '#CDD2D8', lamp: '#F1F3F5', blank: '#D3D8DD' };
    var dark = /mpm|contactor|psu|plc/.test(kind);
    var ink = dark ? '#F4F6F8' : '#1B2028';
    g += '<rect class="mb" x="' + (x + 0.45) + '" y="' + mid + '" width="' + W + '" height="' + G_.MH + '" rx="2.4" fill="' + fillMap[kind] + '" stroke="#8A939E" stroke-width="0.7"/>';
    var bx = x + 0.45, bw = W;
    var txt = function (s, tx, ty, fs, fill, wt, anc) { return '<text x="' + tx + '" y="' + ty + '" font-size="' + fs + '" font-family="' + FONT + '" font-weight="' + (wt || 700) + '" fill="' + (fill || ink) + '" text-anchor="' + (anc || 'middle') + '">' + esc(s) + '</text>'; };
    var cxm = bx + bw / 2;
    // Schrauben
    var screws = (kind === 'term' || kind === 'blank' || kind === 'lamp') ? 0 : 1;
    if (screws) for (i = 0; i < n; i++) {
      g += '<circle cx="' + cx(i) + '" cy="' + (mid + 8) + '" r="3.1" fill="#C3C9D0" stroke="#7B848F" stroke-width="0.5"/><line x1="' + (cx(i) - 1.8) + '" y1="' + (mid + 8) + '" x2="' + (cx(i) + 1.8) + '" y2="' + (mid + 8) + '" stroke="#6D7681" stroke-width="0.7"/>';
      if (kind !== 'psu' && kind !== 'plc') g += '<circle cx="' + cx(i) + '" cy="' + (bot - 8) + '" r="3.1" fill="#C3C9D0" stroke="#7B848F" stroke-width="0.5"/><line x1="' + (cx(i) - 1.8) + '" y1="' + (bot - 8) + '" x2="' + (cx(i) + 1.8) + '" y2="' + (bot - 8) + '" stroke="#6D7681" stroke-width="0.7"/>';
    }
    var hx = bx + 3, hw = bw - 6;
    if (kind === 'breaker' || kind === 'rcd' || kind === 'rcbo' || kind === 'switch') {
      var topc = kind === 'switch' ? '#E8A100' : kind === 'breaker' ? '#D9DEE4' : '#CFE0F5';
      g += '<rect x="' + bx + '" y="' + (mid + 16) + '" width="' + bw + '" height="17" fill="' + topc + '"/>';
      var big = (kind === 'rcd') ? 'RCD' : sp.short;
      if (kind === 'rcd') { g += txt('RCD', cxm, mid + 25, w >= 2 ? 6.6 : 5, '#16345F'); g += txt(p.mA + ' mA', cxm, mid + 31, w >= 2 ? 3.6 : 3, '#16345F', 600); }
      else if (kind === 'rcbo') { g += txt(sp.short, cxm, mid + 24, 6, '#16345F'); g += txt('RCD ' + p.mA + ' mA', cxm, mid + 31, 3.4, '#16345F', 600); }
      else if (kind === 'switch') { g += txt(sp.short, cxm, mid + 28, 6.4, '#4A3200'); }
      else g += txt(sp.short, cxm, mid + 28, w === 1 ? 5.6 : 6.4, '#1B2028');
      g += '<rect x="' + hx + '" y="' + (mid + 40) + '" width="' + hw + '" height="22" rx="1.6" fill="' + (kind === 'switch' ? '#D68A00' : '#1B1F26') + '"/>';
      g += '<rect x="' + (hx + hw / 2 - 1.6) + '" y="' + (mid + 42) + '" width="3.2" height="9" rx=".8" fill="' + (kind === 'switch' ? '#FFD580' : '#F4F6F8') + '" opacity=".9"/>';
      if (kind === 'rcd' || kind === 'rcbo') g += '<circle cx="' + (bx + bw - 5.2) + '" cy="' + (mid + 70) + '" r="3" fill="#F2C200" stroke="#9B7B00" stroke-width=".5"/>' + txt('T', bx + bw - 5.2, mid + 71.2, 3, '#4A3A00', 800);
      if (kind === 'rcd' || kind === 'rcbo') g += txt('Type ' + p.rt, cxm, mid + 80, 3.2, '#4B5563', 600);
      else if (kind === 'breaker') g += txt(p.poles, cxm, mid + 78, 3.2, '#6B7480', 600);
      else g += txt(p.poles, cxm, mid + 74, 3.4, '#4B3A10', 700);
    } else if (kind === 'clamp') {
      g += '<rect x="' + (bx + 0.5) + '" y="' + (mid + 2) + '" width="' + (bw - 1) + '" height="86" rx="1" fill="' + WC[cond[0]] + '"/>';
      [13, 77].forEach(function (dy) {
        g += '<circle cx="' + cxm + '" cy="' + (mid + dy) + '" r="2.5" fill="#DCE2E8"/><path d="M' + (cxm - 1.5) + ' ' + (mid + dy) + 'h3" stroke="#454B50"/>';
      });
      g += '<rect x="' + (bx + 0.4) + '" y="' + (mid + 40) + '" width="' + (bw - 0.8) + '" height="8" fill="#fff"/>' + txt(sp.short, cxm, mid + 46, 4);
    } else if (kind === 'spd') {
      g += txt('SPD', cxm, mid + 26, 5.4, '#16324A');
      for (i = 0; i < Math.max(1, Math.round(w / 1)); i++) { var ww = bw / Math.max(1, w); g += '<rect x="' + (bx + i * ww + 3) + '" y="' + (mid + 36) + '" width="' + (ww - 6) + '" height="12" rx="1.2" fill="#22A055"/>'; }
      g += txt(p['var'].split(' · ')[0].replace('Type ', 'T'), cxm, mid + 62, 5, '#16324A');
      g += txt('275 V', cxm, mid + 72, 3.4, '#4B5563', 600);
    } else if (kind === 'mpm') {
      g += '<circle cx="' + cxm + '" cy="' + (mid + 40) + '" r="' + Math.min(15, bw / 2 - 3) + '" fill="#1A1E24" stroke="#79818C" stroke-width="1"/><line x1="' + cxm + '" y1="' + (mid + 40) + '" x2="' + cxm + '" y2="' + (mid + 27) + '" stroke="#F4F6F8" stroke-width="2.2" stroke-linecap="round"/>';
      g += txt(p.rng + ' A', cxm, mid + 70, 3.6, ink, 600); g += txt('Q', cxm, mid + 80, 3.2, '#AEB6C0', 600);
    } else if (kind === 'contactor') {
      g += txt(sp.short, cxm, mid + 28, 5, ink); g += txt('A1', bx + 6, mid + 40, 3.2, '#F2C200', 700, 'middle'); g += txt('A2', bx + 6, mid + 74, 3.2, '#F2C200', 700, 'middle');
      g += '<rect x="' + (bx + 11) + '" y="' + (mid + 44) + '" width="' + (bw - 15) + '" height="22" rx="1.5" fill="#1D2127"/>' + txt(p.coil, cxm + 3, mid + 58, 3.2, '#C6CCD3', 600);
    } else if (kind === 'relay') {
      g += '<circle cx="' + (bx + 5.5) + '" cy="' + (mid + 24) + '" r="1.8" fill="#27C46A"/>' + txt(sp.short, cxm, mid + 46, w === 1 ? 3.6 : 4.6, '#1B2028'); g += '<rect x="' + (bx + 3) + '" y="' + (mid + 54) + '" width="' + (bw - 6) + '" height="20" rx="1" fill="#C5CAD1"/>';
    } else if (kind === 'psu') {
      g += txt('DC', cxm, mid + 24, 4.8, ink); g += txt('24 V', cxm, mid + 32, 4.8, ink); g += '<circle cx="' + (bx + bw - 6) + '" cy="' + (mid + 14) + '" r="1.9" fill="#2DDC74"/>';
      g += txt(SQ.nz(p.A) + ' A', cxm, mid + 52, 4.2, '#C6CCD3', 600); for (i = 0; i < 3; i++) g += '<line x1="' + (bx + 4) + '" y1="' + (mid + 60 + i * 4) + '" x2="' + (bx + bw - 4) + '" y2="' + (mid + 60 + i * 4) + '" stroke="#555D68" stroke-width=".8"/>';
      for (i = 0; i < n; i++) g += '<circle cx="' + cx(i) + '" cy="' + (bot - 8) + '" r="2.6" fill="#C3C9D0"/>';
    } else if (kind === 'plc') {
      g += txt(sp.short, cxm, mid + 25, 4.6, '#FFFFFF'); g += '<rect x="' + (bx + 3) + '" y="' + (mid + 32) + '" width="' + (bw - 6) + '" height="10" rx="1" fill="#1D2540"/>';
      for (i = 0; i < Math.max(2, Math.floor(bw / 6)); i++) g += '<circle cx="' + (bx + 6 + i * 5.2) + '" cy="' + (mid + 52) + '" r="1.5" fill="' + (i % 3 ? '#8DA0D6' : '#2DDC74') + '"/>';
      g += txt(p['var'].replace(/^.* /, ''), cxm, mid + 74, 3.4, '#C9D3F0', 600);
    } else if (kind === 'meter') {
      g += '<rect x="' + (bx + 3) + '" y="' + (mid + 22) + '" width="' + (bw - 6) + '" height="18" rx="1.2" fill="#C8E1BE" stroke="#7B9970" stroke-width=".5"/>' + txt(sp.short === 'kWh' ? '0000.0' : sp.short, cxm, mid + 34, 5, '#1F3A1A', 700);
      g += txt(sp.short, cxm, mid + 56, 5, '#1B2028'); g += txt(/3-ph/.test(p['var']) ? '3~' : '1~', cxm, mid + 66, 3.6, '#4B5563', 600);
    } else if (kind === 'term') {
      var col = sp.short === 'N' ? '#2A6FDB' : sp.short === 'PE' ? 'url(#sqpe)' : sp.short === 'SD' ? '#F5F6F8' : '#9AA3AD';
      if (sp.short === 'SD') { g += '<circle cx="' + cxm + '" cy="' + (mid + 38) + '" r="' + Math.min(16, bw / 2 - 3) + '" fill="#FFFFFF" stroke="#9AA3AD"/><circle cx="' + (cxm - 5) + '" cy="' + (mid + 38) + '" r="2.4" fill="#1B2028"/><circle cx="' + (cxm + 5) + '" cy="' + (mid + 38) + '" r="2.4" fill="#1B2028"/>'; }
      else for (i = 0; i < 6; i++) { g += '<rect x="' + (bx + 3) + '" y="' + (mid + 8 + i * 12) + '" width="' + (bw - 6) + '" height="9.5" rx="1" fill="' + col + '" stroke="#5E6772" stroke-width=".4"/><circle cx="' + cxm + '" cy="' + (mid + 12.7 + i * 12) + '" r="2" fill="#C3C9D0" stroke="#6D7681" stroke-width=".4"/>'; }
    } else if (kind === 'lamp') {
      var lc = LAMP[p.color] || '#1FB154', isB = p['var'] === 'Push button';
      g += '<circle cx="' + cxm + '" cy="' + (mid + 36) + '" r="' + Math.min(6.6, bw / 2 - 2) + '" fill="' + lc + '" stroke="#555D68" stroke-width=".8"/>' + (isB ? '<circle cx="' + cxm + '" cy="' + (mid + 36) + '" r="3" fill="none" stroke="rgba(0,0,0,.25)"/>' : '');
      g += txt(isB ? 'S' : 'H', cxm, mid + 62, 5, '#1B2028');
    } else if (kind === 'blank') {
      for (i = 0; i < 8; i++) g += '<line x1="' + (bx + 2) + '" y1="' + (mid + 8 + i * 10) + '" x2="' + (bx + bw - 2) + '" y2="' + (mid + 2 + i * 10) + '" stroke="#B7BEC6" stroke-width=".7"/>';
    }
    if (kind === 'mpm' || kind === 'contactor') { /* Schrauben unten schon gezeichnet */ }
    // Beschriftung
    var ly = bot + G_.ZB, d = des || '';
    var height = G_.ZL + (st.large ? 65 : 0);
    g += '<rect x="' + (x + 0.9) + '" y="' + (ly + 1) + '" width="' + (w * TE - 1.8) + '" height="' + (height - 2) + '" rx="1" fill="#fff" stroke="#C0C7CF" stroke-width=".5"/>';
    if (d) g += txt(d, cxm, ly + (st.large ? 9 : 6), Math.min(w * TE / (d.length * .7), st.large ? 6 : 3.6), '#1B2028');
    if (it.lab && st.large) {
      var fs = 5.7, lines = splitLines(it.lab, 81, fs);
      while (lines.length * fs > W - 1 && fs > 3) { fs -= 0.3; lines = splitLines(it.lab, 81, fs); }
      lines.forEach(function (line, j) {
        g += t(line, cxm + (j - (lines.length - 1) / 2) * fs + fs / 3, ly + height - 4, fs, { rot: -90 });
      });
    } else if (it.lab) {
      if (w >= 3) g += txt(it.lab.slice(0, Math.floor(w * TE / 2)), cxm, ly + 14, 3.1, '#333', 500);
      else g += t(it.lab.slice(0, 14), cxm + 1.1, ly + height - 3, 3.3, { rot: -90 });
    }
    return g;
  }

  function cabinetSVG(proj, o) {
    o = o || {};
    var D = dims(proj, o.large ? 65 : 0), des = o.des || SQ.designators(proj), s = '';
    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + D.W + ' ' + D.H + '" width="' + (o.w || D.W * (o.zoom || 1.4)) + '" height="' + (o.h || D.H * (o.zoom || 1.4)) + '" font-family="' + FONT + '" class="cab">' + defs();
    s += '<rect x="1" y="1" width="' + (D.W - 2) + '" height="' + (D.H - 2) + '" rx="8" fill="#F6F7F4" stroke="#AEB6BF" stroke-width="1.6"/>';
    s += '<rect x="8" y="8" width="' + (D.W - 16) + '" height="' + (D.H - 16) + '" rx="5" fill="#E6E9EC" stroke="#CDD3D9" stroke-width="1"/>';
    [[10, 10], [D.W - 10, 10], [10, D.H - 10], [D.W - 10, D.H - 10]].forEach(function (a) { s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="2.6" fill="#BFC6CD" stroke="#98A1AB" stroke-width=".5"/>'; });
    for (var r = 0; r < proj.rails; r++) {
      var y = G_.PAD + r * G_.ZONE, mid = y + G_.ZT;
      s += '<rect x="' + (D.L0 - 4) + '" y="' + (mid + 27.5) + '" width="' + (proj.te * TE + 8) + '" height="35" fill="url(#sqrail)" stroke="#9AA3AD" stroke-width=".6"/>';
      for (var k = 0; k < proj.te; k++) s += '<rect x="' + (D.L0 + k * TE + 5) + '" y="' + (mid + 42) + '" width="7.5" height="5" rx="2.5" fill="#8C95A0"/>';
      s += '<text x="' + (D.L0 - 5.5) + '" y="' + (mid + 47) + '" font-size="4" font-family="' + FONT + '" fill="#6B7480" text-anchor="end" transform="rotate(0)">' + ((o.rail || 0) + r + 1) + '</text>';
      if (o.slots) for (k = 0; k < proj.te; k++) s += '<rect class="slot" data-r="' + r + '" data-x="' + k + '" x="' + (D.L0 + k * TE) + '" y="' + (y + 1) + '" width="' + TE + '" height="' + (G_.ZT + G_.MH + G_.ZB - 2) + '" fill="transparent"/>';
    }
    proj.items.forEach(function (it) {
      if (!SQ.itemW(it)) return;
      var x = D.L0 + it.x * TE, y = G_.PAD + it.r * G_.ZONE;
      s += '<g class="mod' + (o.sel === it.id ? ' sel' : '') + '" data-id="' + it.id + '">' + moduleSVG(it, x, y, des[it.id], o) +
        '<rect class="hit" x="' + x + '" y="' + y + '" width="' + (SQ.itemW(it) * TE) + '" height="' + (G_.ZONE - G_.GAP) + '" fill="transparent"/>' +
        (o.sel === it.id ? '<rect x="' + (x - 0.6) + '" y="' + (y + G_.ZT - 2) + '" width="' + (SQ.itemW(it) * TE + 1.2) + '" height="' + (G_.MH + 4) + '" rx="3" fill="none" stroke="#E8590C" stroke-width="2.2"/>' : '') + '</g>';
    });
    // Maße
    s += '<text x="' + (D.W / 2) + '" y="' + (D.H - 1.5) + '" font-size="3.4" font-family="' + FONT + '" fill="#6B7480" text-anchor="middle">' + (proj.te) + ' modules × ' + proj.rails + (proj.rails === 1 ? ' row · ' : ' rows · ') + Math.round(proj.te * TE) + ' mm rail width</text>';
    return s + '</svg>';
  }

  /* ---------- einpoliger Übersichtsschaltplan ---------- */
  function symbol(kind, x, y, poles) {
    var s = '<g stroke="#111" stroke-width="1.4" fill="none">';
    s += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 14) + '"/><line x1="' + x + '" y1="' + (y + 40) + '" x2="' + x + '" y2="' + (y + 56) + '"/>';
    s += '<line x1="' + x + '" y1="' + (y + 40) + '" x2="' + (x - 9) + '" y2="' + (y + 16) + '"/>';
    if (kind === 'switch') s += '<line x1="' + (x - 7) + '" y1="' + (y + 25) + '" x2="' + (x - 1) + '" y2="' + (y + 31) + '"/>';
    if (kind === 'breaker' || kind === 'rcd' || kind === 'rcbo' || kind === 'mpm') s += '<path d="M' + (x - 3) + ' ' + (y + 5) + ' L' + (x + 3) + ' ' + (y + 11) + ' M' + (x + 3) + ' ' + (y + 5) + ' L' + (x - 3) + ' ' + (y + 11) + '"/>';
    if (kind === 'rcd' || kind === 'rcbo') s += '<rect x="' + (x - 15) + '" y="' + (y - 3) + '" width="30" height="62" rx="3" stroke-dasharray="3 2" stroke-width=".9"/>';
    var nt = { '1P': 1, '1P+N': 1, '2P': 2, '3P': 3, '3P+N': 3, '4P': 4 }[poles] || 1;
    for (var i = 0; i < nt; i++) s += '<line x1="' + (x - 3) + '" y1="' + (y + 52 - i * 3.2) + '" x2="' + (x + 3) + '" y2="' + (y + 48 - i * 3.2) + '" stroke-width="1"/>';
    return s + '</g>';
  }
  function t(s, x, y, fs, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" font-family="' + FONT + '" font-weight="' + (o.w || 400) + '" fill="' + (o.c || '#111') + '" text-anchor="' + (o.a || 'start') + '"' + (o.rot ? ' transform="rotate(' + o.rot + ' ' + x + ' ' + y + ')"' : '') + '>' + esc(s) + '</text>'; }

  function sldSegments(proj, maxCols) {
    var G2 = SQ.groups(proj), segs = [];
    G2.groups.forEach(function (gr) {
      var cs = gr.circuits.slice();
      if (!cs.length) { segs.push({ g: gr, c: [], cont: false }); return; }
      for (var i = 0; i < cs.length; i += maxCols) segs.push({ g: gr, c: cs.slice(i, i + maxCols), cont: i > 0 });
    });
    return { chain: G2.chain, other: G2.other, segs: segs };
  }
  function sldPages(proj, maxCols) {
    maxCols = maxCols || 10;
    var S = sldSegments(proj, maxCols), pages = [], cur = [], cols = 0;
    S.segs.forEach(function (sg) {
      var n = Math.max(1, sg.c.length);
      if (cols + n > maxCols && cur.length) { pages.push(cur); cur = []; cols = 0; }
      cur.push(sg); cols += n;
    });
    if (cur.length || !pages.length) pages.push(cur);
    return { chain: S.chain, other: S.other, pages: pages };
  }
  function sldSVG(proj, segs, first, chain, other, o) {
    o = o || {};
    var des = SQ.designators(proj), colW = o.large ? 108 : 90, gapG = 30, x0 = 76, s = '', y = 44;
    var cols = segs.reduce(function (a, sg) { return a + Math.max(1, sg.c.length); }, 0), W = Math.max(520, x0 + 40 + cols * colW + segs.length * gapG + 20), H;
    // Einspeisung / Kette
    s += t('Incoming supply', x0, 14, 11, { a: 'middle', w: 700 }) + t(SQ.netLabel(SQ.network(proj)), x0, 26, 8.5, { a: 'middle', c: '#444' });
    var yy = 34;
    if (first) {
      s += '<line x1="' + x0 + '" y1="' + yy + '" x2="' + x0 + '" y2="' + (yy + 8) + '" stroke="#111" stroke-width="1.4"/>';
      yy += 8;
      chain.forEach(function (it) {
        var k = SQ.FAM[it.t].kind;
        if (k === 'spd') {
          s += '<line x1="' + x0 + '" y1="' + yy + '" x2="' + x0 + '" y2="' + (yy + 44) + '" stroke="#111" stroke-width="1.4"/><circle cx="' + x0 + '" cy="' + (yy + 14) + '" r="2" fill="#111"/><line x1="' + x0 + '" y1="' + (yy + 14) + '" x2="' + (x0 + 26) + '" y2="' + (yy + 14) + '" stroke="#111" stroke-width="1.4"/><rect x="' + (x0 + 26) + '" y="' + (yy + 8) + '" width="14" height="12" fill="none" stroke="#111" stroke-width="1.4"/><path d="M' + (x0 + 33) + ' ' + (yy + 20) + ' v8 M' + (x0 + 28) + ' ' + (yy + 28) + ' h10 M' + (x0 + 30) + ' ' + (yy + 31) + ' h6" stroke="#111" fill="none" stroke-width="1.2"/>';
          s += t((des[it.id] || '') + ' ' + SQ.spec(it.t, it.p).name, x0 + 46, yy + 16, 8.5);
          yy += 44;
        } else if (k === 'meter') {
          s += '<line x1="' + x0 + '" y1="' + yy + '" x2="' + x0 + '" y2="' + (yy + 44) + '" stroke="#111" stroke-width="1.4"/><circle cx="' + x0 + '" cy="' + (yy + 22) + '" r="11" fill="#fff" stroke="#111" stroke-width="1.4"/>' + t('kWh', x0, yy + 25, 8, { a: 'middle', w: 700 });
          s += t((des[it.id] || '') + ' ' + SQ.spec(it.t, it.p).name, x0 + 18, yy + 25, 8.5);
          yy += 44;
        } else {
          s += symbol(k, x0, yy, it.p.poles);
          s += t((des[it.id] || '') + ' ' + SQ.spec(it.t, it.p).name, x0 + 18, yy + 28, 9, { w: 700 });
          s += t(it.lab || '', x0 + 18, yy + 40, 8, { c: '#444' });
          yy += 56;
        }
      });
    } else {
      s = s.replace(/.*/s, '') + t('Continued', x0, 14, 11, { a: 'middle', w: 700 }) + t('from previous page', x0, 26, 8.5, { a: 'middle', c: '#444' });
      s += '<line x1="' + x0 + '" y1="30" x2="' + x0 + '" y2="' + (yy + 6) + '" stroke="#111" stroke-width="1.4"/>';
      yy += 6;
    }
    var yBus = yy + 14;
    var xs = x0 + 18, centers = [], cx0 = xs;
    segs.forEach(function (sg) {
      var n = Math.max(1, sg.c.length), gw = n * colW;
      sg.x = cx0; sg.w = gw; sg.cx = cx0 + gw / 2; centers.push(sg.cx);
      cx0 += gw + gapG;
    });
    var busEnd = centers.length ? centers[centers.length - 1] : x0;
    s += '<line x1="' + x0 + '" y1="' + yy + '" x2="' + x0 + '" y2="' + yBus + '" stroke="#111" stroke-width="1.4"/>';
    s += '<line x1="' + x0 + '" y1="' + yBus + '" x2="' + busEnd + '" y2="' + yBus + '" stroke="#111" stroke-width="3"/>';
    s += t(SQ.mono(proj) ? 'L1 N PE' : 'L1 L2 L3 N PE', x0 + 6, yBus - 5, 7.5, { c: '#555' });
    var yF = yBus, yLoc, maxY = yBus + 120;
    segs.forEach(function (sg) {
      var gr = sg.g, hasFI = !!gr.fi && !sg.cont;
      var yTop = yBus;
      s += '<line x1="' + sg.cx + '" y1="' + yBus + '" x2="' + sg.cx + '" y2="' + (yBus + 12) + '" stroke="#111" stroke-width="1.4"/>';
      var yEnd = yBus + 12;
      if (gr.fi) {
        s += symbol('rcd', sg.cx, yBus + 12, gr.fi.p.poles);
        var caption = (des[gr.fi.id] || '') + ' RCD ' + gr.fi.p.poles + ' ' + gr.fi.p.In + ' A / ' + gr.fi.p.mA + ' mA · Type ' + gr.fi.p.rt + (sg.cont ? ' (cont.)' : '');
        var labelWidth = Math.min(sg.w / 2 + gapG - 19, W - sg.cx - 24);
        var fiLines = splitLines(caption, labelWidth, 8.5).concat(splitLines(gr.fi.lab, labelWidth, 8.5));
        fiLines.forEach(function (line, i) { s += t(line, sg.cx + 18, yBus + 19 + i * 10, 8.5, { w: 700 }); });
        yEnd = yBus + 12 + 56;
      } else if (!gr.own) {
        s += t('no RCD', sg.cx + 8, yBus + 30, 8.5, { c: '#B91C1C', w: 700 });
        s += '<line x1="' + sg.cx + '" y1="' + yEnd + '" x2="' + sg.cx + '" y2="' + (yEnd + 30) + '" stroke="#111" stroke-width="1.4"/>';
        yEnd += 30;
      }
      yLoc = yEnd + 14;
      s += '<line x1="' + sg.cx + '" y1="' + yEnd + '" x2="' + sg.cx + '" y2="' + yLoc + '" stroke="#111" stroke-width="1.4"/>';
      var cxs = sg.c.map(function (c, i) { return sg.x + i * colW + colW / 2; });
      if (cxs.length > 1) s += '<line x1="' + cxs[0] + '" y1="' + yLoc + '" x2="' + cxs[cxs.length - 1] + '" y2="' + yLoc + '" stroke="#111" stroke-width="2.4"/>';
      sg.c.forEach(function (c, i) {
        var cx = cxs[i], kind = SQ.FAM[c.t].kind, yy2 = yLoc;
        s += '<line x1="' + cx + '" y1="' + yLoc + '" x2="' + cx + '" y2="' + (yLoc + 10) + '" stroke="#111" stroke-width="1.4"/>';
        if (c.t === 'psu') {
          s += '<rect x="' + (cx - 12) + '" y="' + (yLoc + 10) + '" width="24" height="26" fill="#fff" stroke="#111" stroke-width="1.4"/><line x1="' + (cx - 12) + '" y1="' + (yLoc + 36) + '" x2="' + (cx + 12) + '" y2="' + (yLoc + 10) + '" stroke="#111"/>' + t('AC', cx - 6, yLoc + 21, 7) + t('DC', cx + 6, yLoc + 32, 7);
          s += '<line x1="' + cx + '" y1="' + (yLoc + 36) + '" x2="' + cx + '" y2="' + (yLoc + 66) + '" stroke="#111" stroke-width="1.4"/>';
        } else {
          s += symbol(kind === 'rcbo' ? 'rcbo' : kind === 'mpm' ? 'mpm' : 'breaker', cx, yLoc + 10, c.p.poles || '3P');
        }
        var yt = yLoc + 82;
        s += t(des[c.id] || '', cx, yt, 9, { a: 'middle', w: 700 });
        s += t(c.t === 'mpm' ? c.p.rng + ' A' : c.t === 'psu' ? SQ.nz(c.p.A) + ' A' : (SQ.isRcbo(c) ? c.p.ch + c.p.In + ' / ' + c.p.mA + ' mA' : c.p.ch + c.p.In), cx, yt + 10, 8.5, { a: 'middle', w: 700 });
        s += t(c.t === 'ls' || SQ.isRcbo(c) ? c.p.poles : c.t === 'mpm' ? '3P' : '', cx, yt + 20, 7.5, { a: 'middle', c: '#555' });
        s += t(SQ.cable(c) + (c.cable || !c.p.In ? '' : '*'), cx, yt + 31, o.large ? 10 : 8, { a: 'middle', c: '#333' });
        var ph = SQ.conductors(c).filter(function (x) { return /^L\d$/.test(x); });
        s += t(ph.length === 3 ? 'L1 L2 L3' : ph[0] || '', cx, yt + 41, 7.5, { a: 'middle', c: ph.length === 1 ? (ph[0] === 'L3' ? '#5F6670' : WC[ph[0]]) : '#555', w: 700 });
        var lines = splitLines(c.lab || '', colW - 5, o.large ? 13 : 10);
        lines.forEach(function (line, j) {
          s += t(line, cx, yt + 58 + j * 15, o.large ? 13 : 10, { a: 'middle', w: 700 });
        });
        maxY = Math.max(maxY, yt + 60 + lines.length * 15);
      });
      if (!sg.c.length) maxY = Math.max(maxY, yLoc + 40);
    });
    var yO = maxY + 6;
    if (first && other.length) {
      s += t('Other devices', 10, yO + 10, 10, { w: 700 });
      other.forEach(function (it, i) { s += t((des[it.id] || '–') + '  ' + SQ.spec(it.t, it.p).name + (it.lab ? ' · ' + it.lab : ''), 14, yO + 24 + i * 12, 8.5); });
      yO += 24 + other.length * 12;
    }
    H = yO + 10;
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + (o.w || W * (o.zoom || 1)) + '" height="' + (o.h || H * (o.zoom || 1)) + '" font-family="' + FONT + '" class="sld"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + defs() + s + '</svg>', W: W, H: H };
  }
  function housingSVG(it) {
    var s = '<rect x="1" y="1" width="238" height="64" fill="#F0F3F5" stroke="#657383"/>';
    s += t('Meter enclosure · section layout (schematic)', 7, 12, 7, { w: 700 });
    [[7, 79, 'Meter section', String(it.p.var).replace('BKE-I for eHZ', 'Electronic meter mount')], [90, 51, 'Aux space', 'Communications'], [145, 88, 'Distribution section', 'DIN rails']].forEach(function (cell) {
      s += '<rect x="' + cell[0] + '" y="18" width="' + cell[1] + '" height="38" fill="#FFF" stroke="#85909C"/>';
      s += t(cell[2], cell[0] + 3, 34, 6.6, { w: 700 }) + t(cell[3], cell[0] + 3, 45, 5.7);
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 66" width="100%">' + s + '</svg>';
  }
  function sldAll(proj, zoom) {
    var P = sldPages(proj, 9999);
    return sldSVG(proj, P.pages[0], true, P.chain, P.other, { zoom: zoom || 1 });
  }

  /* ---------- PDF-Seiten (A4 quer, 297 x 210 mm) ---------- */
  var PW = 297, PH = 210;
  function frame(proj, n, N, title, portrait) {
    var m = proj.meta, s = '', pw = portrait ? PH : PW, ph = portrait ? PW : PH;
    s += '<rect width="' + pw + '" height="' + ph + '" fill="#fff"/><rect x="8" y="8" width="' + (pw - 16) + '" height="' + (ph - 16) + '" fill="none" stroke="#111" stroke-width=".6"/>';
    var bx = pw - 108, by = ph - 32, bw = 100, bh = 24;
    s += '<g stroke="#111" stroke-width=".35"><rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="#fff"/><line x1="' + bx + '" y1="' + (by + 8) + '" x2="' + (bx + bw) + '" y2="' + (by + 8) + '"/><line x1="' + bx + '" y1="' + (by + 16) + '" x2="' + (bx + bw) + '" y2="' + (by + 16) + '"/><line x1="' + (bx + 50) + '" y1="' + by + '" x2="' + (bx + 50) + '" y2="' + (by + 24) + '"/></g>';
    var cell = function (lb, v, x, y) { v = String(v); var fs = Math.min(3.1, 47 / (v.length * 0.58)); if (fs < 2.3) { fs = 2.3; v = v.slice(0, Math.floor(47 / (2.3 * 0.58)) - 1).replace(/\s+$/, '') + '\u2026'; } return '<text x="' + (x + 1.2) + '" y="' + (y + 2.6) + '" font-size="2" font-family="' + FONT + '" fill="#777">' + esc(lb) + '</text><text x="' + (x + 1.2) + '" y="' + (y + 6.4) + '" font-size="' + fs.toFixed(2) + '" font-family="' + FONT + '" font-weight="700" fill="#111">' + esc(v) + '</text>'; };
    s += cell('CUSTOMER', m.kunde || '–', bx, by) + cell('SITE', m.objekt || '–', bx + 50, by) + cell('PAGE', title, bx, by + 8) + cell('ADDRESS', m.adresse || '–', bx + 50, by + 8) + cell('DATE · PREPARED BY', (m.datum || '') + ' · ' + (m.bearbeiter || '–'), bx, by + 16) + cell('SHEET', n + ' / ' + N, bx + 50, by + 16);
    s += '<text x="12" y="' + (ph - 11) + '" font-size="2.6" font-family="' + FONT + '" fill="#555">Boardwise Studio · Planning document</text>';
    return s;
  }
  function wrap(s, port) { return port ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + PH + ' ' + PW + '" width="1240" height="1754">' + s + '</svg>' : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + PW + ' ' + PH + '" width="1754" height="1240">' + s + '</svg>'; }
  function inner(svgStr, x, y, w, h) { // fügt ein SVG (mit viewBox) maßstäblich ein
    var m = svgStr.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + m[1] + ' ' + m[2] + '" preserveAspectRatio="xMidYMid meet">' + svgStr.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>';
  }
  // Text in SVG-Einheiten messen, auch bei langen Bezeichnungen ohne Leerzeichen.
  var measure;
  function splitLines(value, width, size) {
    if (!measure && typeof document !== 'undefined') measure = document.createElement('canvas').getContext('2d');
    if (measure) measure.font = 'bold ' + size + 'px Arial';
    function fits(str) { return (measure ? measure.measureText(str).width : str.length * size * .66) <= width; }
    var lines = [], line = '';
    String(value || '').trim().split(/\s+/).forEach(function (word) {
      if (line && !fits(line + ' ' + word)) { lines.push(line); line = ''; }
      if (line) line += ' ';
      Array.from(word).forEach(function (c) {
        if (line && !fits(line + c)) { lines.push(line); line = ''; }
        line += c;
      });
    });
    if (line) lines.push(line);
    return lines;
  }

  function pdfPages(proj) {
    var sheets = [], m = proj.meta, large = m.largeLabels !== false;
    var des = SQ.designators(proj), u = SQ.usage(proj), bom = SQ.bom(proj);
    function sheet(title, body, portrait) { sheets.push({ title: title, body: body, portrait: portrait }); }
    function heading(title, sub) {
      return t(title, 14, 19, 5.4, { w: 700 }) + t(sub || '', 14, 26, 3.1, { c: '#49545F' });
    }
    // Kopfzeilen auf jedem Folgeblatt, variable Zeilenhöhe, gemeinsame Seitennummerierung.
    function table(title, sub, portrait, headers, widths, rows, footer) {
      var body, y, edge = portrait ? 260 : 173;
      function start() {
        body = heading(title, sub);
        var x = 14;
        body += '<rect x="14" y="31" width="' + widths.reduce(function (a,b) { return a+b; },0) + '" height="13" fill="#202A36"/>';
        headers.forEach(function (label, i) {
          splitLines(label, widths[i] - 4, 3.3).forEach(function (line, j) {
            body += t(line, x + 2, 36 + 4.5 * j, 3.3, { w: 700, c: '#fff' });
          });
          x += widths[i];
        });
        y = 45;
      }
      function next() { sheet(title, body, portrait); start(); }
      start();
      rows.forEach(function (row, idx) {
        var cells = row.map(function (val, i) { return splitLines(String(val), widths[i] - 4, 3.3); });
        var height = Math.max.apply(null, cells.map(function (lines) { return lines.length; })) * 4.6 + 4;
        if (y + height > edge) next();
        var x = 14;
        cells.forEach(function (lines, i) {
          if (idx % 2 === 0) body += '<rect x="' + x + '" y="' + y + '" width="' + widths[i] + '" height="' + height + '" fill="#F0F3F5"/>';
          lines.forEach(function (line, j) { body += t(line, x + 2, y + 5 + j * 4.6, 3.3, { w: i === 0 ? 700 : 400 }); });
          x += widths[i];
        });
        y += height;
      });
      if (!rows.length) body += t('No entries in this project.', 16, y + 6, 3.5);
      if (footer) {
        if (y + 12 > edge) next();
        body += t(footer, 16, y + 8, 4, { w: 700 });
      }
      sheet(title, body, portrait);
    }

    var body = '<rect x="8" y="8" width="281" height="52" fill="#10151C"/>' + t('BOARDWISE STUDIO', 16, 21, 4, { c: '#FFAA70', w: 700 });
    splitLines(m.objekt || 'Project', 260, 8).forEach(function (line, i) { body += t(line, 16, 34 + 10 * i, 8, { c: '#fff', w: 700 }); });
    body += t('Electrical Panel Documentation', 16, 55, 4, { c: '#fff' });
    var fields = [['Customer', m.kunde], ['Address', m.adresse], ['Prepared by', m.bearbeiter], ['Date', m.datum],
      ['System grounding type', SQ.netLabel(SQ.network(proj)) + ' (check your local code)'], ['Connection type', SQ.connection(proj)], ['Distribution section', proj.rails + ' rows × ' + proj.te + ' modules'],
      ['Space used', SQ.nz(u.used) + ' of ' + u.cap + ' modules']];
    var y = 68;
    fields.forEach(function (kv) {
      body += t(kv[0], 16, y, 3.2, { c: '#546170' });
      splitLines(kv[1] || '–', 107, 3.9).forEach(function (line) { y += 4.8; body += t(line, 16, y, 3.9, { w: 700 }); });
      y += 6;
    });
    var housing = proj.items.find(function (it) { return it.t === 'feld'; });
    body += inner(cabinetSVG(proj), 130, 65, 150, housing ? 74 : 106);
    if (housing) body += inner(housingSVG(housing), 130, 140, 150, 35);
    sheet('Cover sheet', body);
    for (var rail = 0; rail < (large ? proj.rails : 1); rail++) {
      var sub = proj;
      if (large) sub = { rails: 1, te: proj.te, items: proj.items.filter(function (it) { return it.r === rail; }).map(function (it) { return Object.assign({}, it, { r: 0 }); }) };
      var title = 'Overview diagram' + (large ? ' · Row ' + (rail + 1) + ' of ' + proj.rails : '');
      body = heading(title, 'Wire colors in this diagram: L1 brown · L2 black · L3 gray · N blue · PE green-yellow');
      body += inner(cabinetSVG(sub, { des: des, large: large, rail: rail }), 12, 30, 273, 143);
      sheet('Overview diagram', body);
    }
    var plan = sldPages(proj, large ? 5 : 9);
    plan.pages.forEach(function (seg, i) {
      var diagram = sldSVG(proj, seg, i === 0, plan.chain, [], { large: large });
      sheet('Circuit diagram', heading('Single-line diagram', 'Device position determines RCD assignment. * Suggested cable. Have a licensed electrician verify the sizing.') + inner(diagram.svg, 12, 30, 273, 144));
    });
    var circuits = SQ.sorted(proj).filter(SQ.isCircuit);
    table('Circuit schedule', '* Typical cable choice. Have a licensed electrician check the conductor cross-section and installation conditions. Check your local code.', true,
      ['Panel device', 'Circuit name', 'Cable type and conductor cross-section'], [61, 63, 58],
      circuits.map(function (it) { return [des[it.id] + '  ' + SQ.spec(it.t, it.p).name, it.lab || '–', SQ.cable(it) + (it.cable || !it.p.In ? '' : '*')]; }));
    if (plan.other.length) table('Other devices', 'Equipment and accessories omitted from the single-line diagram.', true,
      ['Device ID', 'Device', 'Description / function'], [28, 81, 73],
      plan.other.map(function (it) { return [des[it.id] || '–', SQ.spec(it.t, it.p).name, it.lab || '–']; }));
    table('Bill of materials (BOM)', 'Unit list prices are in US dollars ($). The total includes every item with a listed price.', false,
      ['Item', 'Qty.', 'Panel name', 'Specifications', 'Manufacturer / order no.', 'List price ($)', 'Amount ($)'], [12, 12, 54, 73, 48, 34, 35],
      bom.map(function (r) { return [r.pos, r.n, r.name, r.data, [r.hs, r.bn].filter(Boolean).join(' · ') || '–', SQ.money(r.cents), SQ.money(r.cents == null ? null : r.cents * r.n)]; }),
      'Total for priced items: ' + '$' + SQ.money(SQ.total(bom)));
    var ld = SQ.phaseLoad(proj);
    table('Design checks', 'These checks flag potential issues in the planning data. A licensed electrician must size the equipment and perform the initial inspection and testing.', false,
      ['Rating', 'Check item', 'Note'], [26, 70, 172],
      SQ.checks(proj).map(function (c) { return [{ warn: 'Check', info: 'Note', ok: 'Overview' }[c.lvl], c.t, c.d]; }),
      'Sum of outgoing circuit current ratings: L1 ' + ld.L1 + ' A' + (SQ.mono(proj) ? '' : ' · L2 ' + ld.L2 + ' A · L3 ' + ld.L3 + ' A'));
    return sheets.map(function (page, i) {
      return wrap(frame(proj, i + 1, sheets.length, page.title, page.portrait) + page.body, page.portrait);
    });
  }

  G.SQR = { housingSVG: housingSVG, cabinetSVG: cabinetSVG, dims: dims, G: G_, sldAll: sldAll, sldPages: sldPages, pdfPages: pdfPages, esc: esc, WC: WC };
})(window);
