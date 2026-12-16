/* Randare: vederea tabloului, schema monofilară, paginile PDF (totul SVG). */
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
  function dims(proj) {
    var W = proj.te * TE + 2 * G_.PAD + 20, H = 2 * G_.PAD + proj.rails * G_.ZONE - G_.GAP + 6;
    return { W: W, H: H, L0: G_.PAD + 10 };
  }
  var LAMP = { 'green': '#1FB154', 'red': '#E02424', 'yellow': '#F2B600', 'white': '#F3F4F6', 'blue': '#2A6FDB' };

  function moduleSVG(it, x, y, des, st) {
    var w = SQ.itemW(it), W = w * TE - 0.9, kind = SQ.FAM[it.t].kind, p = it.p, g = '';
    var cond = SQ.conductors(it), n = cond.length;
    var mid = y + G_.ZT, bot = mid + G_.MH;
    var sp = SQ.spec(it.t, p);
    // cabluri sus / jos
    var cx = function (i) { return x + (i + 0.5) * (w * TE) / n; };
    for (var i = 0; i < n; i++) {
      var c = cond[i];
      if (c === 'PE') continue;
      g += '<line x1="' + cx(i) + '" y1="' + (y + 2) + '" x2="' + cx(i) + '" y2="' + (mid + 6) + '" stroke="' + WC[c] + '" stroke-width="3.4" stroke-linecap="round"/>';
      if (SQ.isCircuit(it) || it.t === 'sfz' || kind === 'clamp' || it.t === 'mon' || it.t === 'lamp' || it.t === 'rel' || it.t === 'sch' || it.t === 'mpm') g += '<line x1="' + cx(i) + '" y1="' + (bot - 6) + '" x2="' + cx(i) + '" y2="' + (bot + G_.ZB - 1) + '" stroke="' + WC[c] + '" stroke-width="3.4" stroke-linecap="round"/>';
    }
    var fillMap = { breaker: '#F1F3F5', rcd: '#EEF2F7', rcbo: '#EEF2F7', switch: '#EDE6D6', spd: '#DDE5EA', mpm: '#2C323A', contactor: '#3A4048', relay: '#D9DDE2', psu: '#2E343C', plc: '#46506A', meter: '#F4F4F2', term: '#CDD2D8', lamp: '#F1F3F5', blank: '#D3D8DD', fswitch: '#E9EAEC', fholder: '#F1F3F5', clamp: '#CDD2D8' };
    var dark = /mpm|contactor|psu|plc/.test(kind);
    var ink = dark ? '#F4F6F8' : '#1B2028';
    g += '<rect class="mb" x="' + (x + 0.45) + '" y="' + mid + '" width="' + W + '" height="' + G_.MH + '" rx="2.4" fill="' + fillMap[kind] + '" stroke="#8A939E" stroke-width="0.7"/>';
    var bx = x + 0.45, bw = W;
    var txt = function (s, tx, ty, fs, fill, wt, anc) { return '<text x="' + tx + '" y="' + ty + '" font-size="' + fs + '" font-family="' + FONT + '" font-weight="' + (wt || 700) + '" fill="' + (fill || ink) + '" text-anchor="' + (anc || 'middle') + '">' + esc(s) + '</text>'; };
    var cxm = bx + bw / 2;
    // șuruburi
    var screws = (kind === 'term' || kind === 'blank' || kind === 'lamp' || kind === 'clamp') ? 0 : 1;
    if (screws) for (i = 0; i < n; i++) {
      g += '<circle cx="' + cx(i) + '" cy="' + (mid + 8) + '" r="3.1" fill="#C3C9D0" stroke="#7B848F" stroke-width="0.5"/><line x1="' + (cx(i) - 1.8) + '" y1="' + (mid + 8) + '" x2="' + (cx(i) + 1.8) + '" y2="' + (mid + 8) + '" stroke="#6D7681" stroke-width="0.7"/>';
      if (kind !== 'psu' && kind !== 'plc') g += '<circle cx="' + cx(i) + '" cy="' + (bot - 8) + '" r="3.1" fill="#C3C9D0" stroke="#7B848F" stroke-width="0.5"/><line x1="' + (cx(i) - 1.8) + '" y1="' + (bot - 8) + '" x2="' + (cx(i) + 1.8) + '" y2="' + (bot - 8) + '" stroke="#6D7681" stroke-width="0.7"/>';
    }
    var hx = bx + 3, hw = bw - 6;
    if (it.t === 'lsn') g += txt('1', cx(0), mid + 15, 3.2, '#6B7480') + txt('N', cx(1), mid + 15, 3.2, '#2A6FDB');
    if (kind === 'breaker' || kind === 'rcd' || kind === 'rcbo' || kind === 'switch') {
      var topc = kind === 'switch' ? '#E8A100' : kind === 'breaker' ? '#D9DEE4' : '#CFE0F5';
      g += '<rect x="' + bx + '" y="' + (mid + 16) + '" width="' + bw + '" height="17" fill="' + topc + '"/>';
      var big = (kind === 'rcd') ? 'RCD' : sp.short;
      if (kind === 'rcd') { g += txt('RCD', cxm, mid + 25, w >= 2 ? 6.6 : 5, '#16345F'); g += txt(p.mA + 'mA', cxm, mid + 31, w >= 2 ? 3.6 : 3, '#16345F', 600); }
      else if (kind === 'rcbo') { g += txt(sp.short, cxm, mid + 24, 6, '#16345F'); g += txt('RCD ' + p.mA + 'mA', cxm, mid + 31, 3.4, '#16345F', 600); }
      else if (kind === 'switch') { g += txt(sp.short, cxm, mid + 28, 6.4, '#4A3200'); }
      else g += txt(sp.short, cxm, mid + 28, w === 1 ? 5.6 : 6.4, '#1B2028');
      g += '<rect x="' + hx + '" y="' + (mid + 40) + '" width="' + hw + '" height="22" rx="1.6" fill="' + (kind === 'switch' ? '#D68A00' : '#1B1F26') + '"/>';
      g += '<rect x="' + (hx + hw / 2 - 1.6) + '" y="' + (mid + 42) + '" width="3.2" height="9" rx=".8" fill="' + (kind === 'switch' ? '#FFD580' : '#F4F6F8') + '" opacity=".9"/>';
      if (kind === 'rcd' || kind === 'rcbo') g += '<circle cx="' + (bx + bw - 5.2) + '" cy="' + (mid + 70) + '" r="3" fill="#F2C200" stroke="#9B7B00" stroke-width=".5"/>' + txt('T', bx + bw - 5.2, mid + 71.2, 3, '#4A3A00', 800);
      if (kind === 'rcd' || kind === 'rcbo') g += txt('Type ' + p.rt, cxm, mid + 80, 3.2, '#4B5563', 600);
      else if (kind === 'breaker') g += txt(p.poles, cxm, mid + 78, 3.2, '#6B7480', 600);
      else g += txt(p.poles, cxm, mid + 74, 3.4, '#4B3A10', 700);
    } else if (kind === 'fholder' && w < 1) {
      g += '<rect x="' + (bx + 0.3) + '" y="' + (mid + 1) + '" width="' + (bw - 0.6) + '" height="88" rx="1" fill="#9AA0A8"/><rect x="' + (bx + 1.2) + '" y="' + (mid + 20) + '" width="' + (bw - 2.4) + '" height="48" rx="1" fill="#1E9B49"/>';
      [10, 80].forEach(function (dy) { g += '<circle cx="' + cxm + '" cy="' + (mid + dy) + '" r="2.4" fill="#E4E8EC" stroke="#555D68" stroke-width=".4"/>'; });
      g += '<text transform="translate(' + (cxm + 1.4) + ',' + (mid + 54) + ') rotate(-90)" font-size="4" font-family="' + FONT + '" font-weight="700" fill="#fff">' + esc(p.In + 'A') + '</text>';
    } else if (kind === 'fswitch' || kind === 'fholder') {
      var fsw = kind === 'fswitch', np = Math.max(1, n), cw = (bw - 4) / np;
      g += txt(sp.short, cxm, mid + 26, w === 1 ? 5 : 6, '#1B2028');
      for (i = 0; i < np; i++) g += '<rect x="' + (bx + 2 + i * cw + 1) + '" y="' + (mid + 34) + '" width="' + (cw - 2) + '" height="32" rx="1.4" fill="' + (fsw ? '#3A4048' : '#2C323A') + '"/><rect x="' + (bx + 2 + i * cw + cw / 2 - 2) + '" y="' + (mid + 39) + '" width="4" height="22" rx="2" fill="#F4F6F8"/>';
      g += txt(fsw ? p.fz : (/^5×20/.test(p['var']) ? '5×20' : '10×38'), cxm, mid + 76, 3.4, '#4B5563', 600);
    } else if (kind === 'clamp') {
      var cc = WC[cond[0]];
      g += '<rect x="' + (bx + 1) + '" y="' + (mid + 2) + '" width="' + (bw - 2) + '" height="86" rx="3" fill="#E9EAE6" stroke="#8A939E" stroke-width=".5"/><rect x="' + (bx + 2.4) + '" y="' + (mid + 14) + '" width="' + (bw - 4.8) + '" height="62" rx="1.5" fill="' + cc + '"/>';
      var nar = bw < 12, sr = nar ? 2.3 : 2.7;
      [22, 35, 55, 68].forEach(function (dy) { (nar ? [0] : [-1, 1]).forEach(function (k) { g += '<circle cx="' + (cxm + k * 3) + '" cy="' + (mid + dy) + '" r="' + sr + '" fill="#D5E3EC" stroke="#5E6772" stroke-width=".4"/><path d="M' + (cxm + k * 3 - 1.4) + ' ' + (mid + dy) + 'h2.8M' + (cxm + k * 3) + ' ' + (mid + dy - 1.4) + 'v2.8" stroke="#5E6772" stroke-width=".6"/>'; }); });
      if (!nar) g += '<rect x="' + (bx + 4) + '" y="' + (mid + 41) + '" width="' + (bw - 8) + '" height="8" rx="1" fill="#fff"/>' + txt(sp.short, cxm, mid + 47, 4.6, '#1B2028', 800);
      else g += '<text transform="translate(' + (cxm + 1.3) + ',' + (mid + 58) + ') rotate(-90)" font-size="4.2" font-family="' + FONT + '" font-weight="800" fill="#fff">' + esc(sp.short) + '</text>';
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
      g += txt(sp.short, cxm, mid + 56, 5, '#1B2028'); g += txt(/Three-phase/.test(p['var']) ? '3~' : '1~', cxm, mid + 66, 3.6, '#4B5563', 600);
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
    if (kind === 'mpm' || kind === 'contactor') { /* șuruburile de jos sunt deja desenate */ }
    // etichetă
    var ly = bot + G_.ZB, d = des || '';
    g += '<rect x="' + (x + 0.9) + '" y="' + (ly + 1) + '" width="' + (w * TE - 1.8) + '" height="' + (G_.ZL - 2) + '" rx="1" fill="#FFFFFF" stroke="#C0C7CF" stroke-width=".5"/>';
    var big = G_.ZL > 40;
    if (d) g += txt(d, cxm, ly + (big ? 8 : 6.2), w < 1 ? (big ? 3.2 : 2.4) : (big ? 5 : 3.6), '#1B2028', 700);
    var lab = it.lab || '';
    if (lab) {
      if (w >= 3) { var fsh = big ? 4.6 : 3.1; g += txt(lab.slice(0, Math.floor(w * TE / (fsh * 0.66))), cxm, ly + (big ? 17 : 14), fsh, '#333', 500); }
      else {
        var av = G_.ZL - 11.5, mxl = big ? 34 : 22, vl = lab.length > mxl ? lab.slice(0, mxl - 1) + '…' : lab, fs = Math.min(big ? 5.2 : 3.3, av / (vl.length * 0.52));
        g += '<text transform="translate(' + (cxm + 1.1) + ',' + (ly + G_.ZL - 3.2) + ') rotate(-90)" font-size="' + fs.toFixed(2) + '" font-family="' + FONT + '" fill="#333" font-weight="500"' + (vl.length * 0.5 * fs > av - 0.5 ? ' textLength="' + av + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(vl) + '</text>';
      }
    }
    return g;
  }

  function cabinetSVG(proj, o) {
    o = o || {};
    var D = dims(proj), des = o.des || SQ.designators(proj), s = '';
    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + D.W + ' ' + D.H + '" width="' + (o.w || D.W * (o.zoom || 1.4)) + '" height="' + (o.h || D.H * (o.zoom || 1.4)) + '" font-family="' + FONT + '" class="cab">' + defs();
    s += '<rect x="1" y="1" width="' + (D.W - 2) + '" height="' + (D.H - 2) + '" rx="8" fill="#F6F7F4" stroke="#AEB6BF" stroke-width="1.6"/>';
    s += '<rect x="8" y="8" width="' + (D.W - 16) + '" height="' + (D.H - 16) + '" rx="5" fill="#E6E9EC" stroke="#CDD3D9" stroke-width="1"/>';
    [[10, 10], [D.W - 10, 10], [10, D.H - 10], [D.W - 10, D.H - 10]].forEach(function (a) { s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="2.6" fill="#BFC6CD" stroke="#98A1AB" stroke-width=".5"/>'; });
    for (var r = 0; r < proj.rails; r++) {
      var y = G_.PAD + r * G_.ZONE, mid = y + G_.ZT;
      s += '<rect x="' + (D.L0 - 4) + '" y="' + (mid + 27.5) + '" width="' + (proj.te * TE + 8) + '" height="35" fill="url(#sqrail)" stroke="#9AA3AD" stroke-width=".6"/>';
      for (var k = 0; k < proj.te; k++) s += '<rect x="' + (D.L0 + k * TE + 5) + '" y="' + (mid + 42) + '" width="7.5" height="5" rx="2.5" fill="#8C95A0"/>';
      s += '<text x="' + (D.L0 - 5.5) + '" y="' + (mid + 47) + '" font-size="4" font-family="' + FONT + '" fill="#6B7480" text-anchor="end" transform="rotate(0)">' + (r + 1) + '</text>';
      if (o.slots) for (k = 0; k < proj.te; k++) s += '<rect class="slot" data-r="' + r + '" data-x="' + k + '" x="' + (D.L0 + k * TE) + '" y="' + (y + 1) + '" width="' + TE + '" height="' + (G_.ZT + G_.MH + G_.ZB - 2) + '" fill="transparent"/>';
    }
    proj.items.forEach(function (it) {
      var x = D.L0 + it.x * TE, y = G_.PAD + it.r * G_.ZONE;
      s += '<g class="mod' + (o.sel === it.id ? ' sel' : '') + '" data-id="' + it.id + '">' + moduleSVG(it, x, y, des[it.id], o) +
        '<rect class="hit" x="' + x + '" y="' + y + '" width="' + (SQ.itemW(it) * TE) + '" height="' + (G_.ZONE - G_.GAP) + '" fill="transparent"/>' +
        (o.sel === it.id ? '<rect x="' + (x - 0.6) + '" y="' + (y + G_.ZT - 2) + '" width="' + (SQ.itemW(it) * TE + 1.2) + '" height="' + (G_.MH + 4) + '" rx="3" fill="none" stroke="#E8590C" stroke-width="2.2"/>' : '') + '</g>';
    });
    // cote
    s += '<text x="' + (D.W / 2) + '" y="' + (D.H - 1.5) + '" font-size="3.4" font-family="' + FONT + '" fill="#6B7480" text-anchor="middle">' + (proj.te) + ' modules × ' + proj.rails + (proj.rails === 1 ? ' row · ' : ' rows · ') + Math.round(proj.te * TE) + ' mm rail width</text>';
    return s + '</svg>';
  }

  /* ---------- schema monofilară ---------- */
  function symbol(kind, x, y, poles) {
    var s = '<g stroke="#111" stroke-width="1.4" fill="none">';
    s += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 14) + '"/><line x1="' + x + '" y1="' + (y + 40) + '" x2="' + x + '" y2="' + (y + 56) + '"/>';
    s += '<line x1="' + x + '" y1="' + (y + 40) + '" x2="' + (x - 9) + '" y2="' + (y + 16) + '"/>';
    if (kind === 'fswitch') s += '<line x1="' + (x - 7) + '" y1="' + (y + 25) + '" x2="' + (x - 1) + '" y2="' + (y + 31) + '"/><rect x="' + (x - 3.2) + '" y="' + (y + 1) + '" width="6.4" height="13" fill="none"/>';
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
    var kidsOf = function (g) { return G2.groups.filter(function (o) { return o.parent === g; }); };
    var leaves = function (g) { return g.circuits.length + kidsOf(g).reduce(function (a, k) { return a + leaves(k); }, 0) || 1; };
    var tree = function (g) { return { g: g, c: g.circuits.slice(), kids: kidsOf(g).map(tree), cont: false, from: null, n: leaves(g) }; };
    var put = function (g, from) {
      if (leaves(g) <= maxCols) { var t = tree(g); t.from = from; segs.push(t); return; }
      // nu încape pe o pagină: circuitele proprii în bucăți, grupele din aval separat, cu trimitere „din …”
      for (var i = 0; i === 0 || i < g.circuits.length; i += maxCols) { var c = g.circuits.slice(i, i + maxCols); segs.push({ g: g, c: c, kids: [], cont: i > 0, from: from, n: c.length || 1 }); }
      kidsOf(g).forEach(function (k) { put(k, g); });
    };
    G2.groups.filter(function (g) { return !g.parent; }).forEach(function (g) { put(g, null); });
    return { chain: G2.chain, other: G2.other, segs: segs };
  }
  function sldPages(proj, maxCols) {
    maxCols = maxCols || 10;
    var S = sldSegments(proj, maxCols), pages = [], cur = [], cols = 0;
    S.segs.forEach(function (sg) {
      var n = sg.n;
      if (cols + n > maxCols && cur.length) { pages.push(cur); cur = []; cols = 0; }
      cur.push(sg); cols += n;
    });
    if (cur.length || !pages.length) pages.push(cur);
    pages.forEach(function (p) { p.sort(function (a, b) { return (a.from ? 1 : 0) - (b.from ? 1 : 0); }); });
    return { chain: S.chain, other: S.other, pages: pages };
  }
  function sldSVG(proj, segs, first, chain, other, o) {
    o = o || {};
    var des = SQ.designators(proj), colW = 78, gapG = 30, x0 = 76, s = '', y = 44;
    var width = function (sg) { sg.w = Math.max(colW, sg.c.length * colW + sg.kids.reduce(function (a, k) { return a + width(k); }, 0) + gapG * Math.max(0, sg.kids.length - (sg.c.length ? 0 : 1))); return sg.w; };
    var W = Math.max(520, x0 + 40 + segs.reduce(function (a, sg) { return a + width(sg) + gapG; }, 0) + 20), H;
    // alimentare / lanț
    s += t('Supply', x0, 14, 11, { a: 'middle', w: 700 }) + t(proj.meta.netz, x0, 26, 8.5, { a: 'middle', c: '#444' });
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
          s += symbol(k === 'fswitch' ? 'fswitch' : 'switch', x0, yy, it.p.poles);
          s += t((des[it.id] || '') + ' ' + SQ.spec(it.t, it.p).name, x0 + 18, yy + 28, 9, { w: 700 });
          s += t(it.lab || '', x0 + 18, yy + 40, 8, { c: '#444' });
          yy += 56;
        }
      });
    } else {
      s = s.replace(/.*/s, '') + t('Continuation', x0, 14, 11, { a: 'middle', w: 700 }) + t('from previous page', x0, 26, 8.5, { a: 'middle', c: '#444' });
      s += '<line x1="' + x0 + '" y1="30" x2="' + x0 + '" y2="' + (yy + 6) + '" stroke="#111" stroke-width="1.4"/>';
      yy += 6;
    }
    var yBus = yy + 14;
    var centers = [], cx0 = x0 + 18;
    var place = function (sg, x) {
      sg.x = x; sg.cx = x + sg.w / 2;
      var kx = x + sg.c.length * colW + (sg.c.length ? gapG : 0);
      sg.kids.forEach(function (k) { place(k, kx); kx += k.w + gapG; });
    };
    segs.forEach(function (sg) { place(sg, cx0); if (!sg.from) centers.push(sg.cx); cx0 += sg.w + gapG; });
    var busEnd = centers.length ? centers[centers.length - 1] : x0;
    s += '<line x1="' + x0 + '" y1="' + yy + '" x2="' + x0 + '" y2="' + yBus + '" stroke="#111" stroke-width="1.4"/>';
    s += '<line x1="' + x0 + '" y1="' + yBus + '" x2="' + busEnd + '" y2="' + yBus + '" stroke="#111" stroke-width="3"/>';
    s += t(proj.meta.racord === 'monofazat' ? 'L1 N PE' : 'L1 L2 L3 N PE', x0 + 6, yBus - 5, 8.5, { c: '#555' });
    var maxY = yBus + 120;
    var draw = function (sg, yIn) {
      var gr = sg.g, yLoc;
      s += '<line x1="' + sg.cx + '" y1="' + yIn + '" x2="' + sg.cx + '" y2="' + (yIn + 12) + '" stroke="#111" stroke-width="1.4"/>';
      var yEnd = yIn + 12;
      if (gr.fi) {
        s += symbol('rcd', sg.cx, yIn + 12, gr.fi.p.poles);
        s += t((des[gr.fi.id] || '') + ' RCD ' + gr.fi.p.In + 'A/' + gr.fi.p.mA + 'mA/' + gr.fi.p.rt + (sg.cont ? ' (cont.)' : ''), sg.cx + 20, yIn + 36, 8.5, { w: 700 });
        if (gr.fi.lab) s += t(gr.fi.lab, sg.cx + 20, yIn + 47, 8, { c: '#444' });
        yEnd = yIn + 12 + 56;
      } else if (gr.head) {
        var mcb = SQ.isMcb(gr.head);
        s += symbol(mcb ? 'breaker' : 'fswitch', sg.cx, yIn + 12, SQ.polesOf(gr.head));
        s += t((des[gr.head.id] || '') + ' ' + (mcb ? gr.head.p.ch + gr.head.p.In + ' ' + SQ.polesOf(gr.head) : gr.head.p.fz + ' ' + gr.head.p.In + 'A') + (sg.cont ? ' (cont.)' : ''), sg.cx + 20, yIn + 36, 8.5, { w: 700 });
        var prot = !gr.upfi && gr.circuits.some(function (c) { return c.t !== 'rcbo'; }) ? 'no RCD' : '';
        s += t([prot, gr.head.lab].filter(Boolean).join(' · '), sg.cx + 20, yIn + 47, 8, { c: prot ? '#B91C1C' : '#444' });
        yEnd = yIn + 12 + 56;
      } else if (!gr.own) {
        s += t('no RCD', sg.cx + 8, yIn + 30, 8.5, { c: '#B91C1C', w: 700 });
        yEnd = yIn + 12 + 30;
      }
      yLoc = yEnd + 14;
      s += '<line x1="' + sg.cx + '" y1="' + yEnd + '" x2="' + sg.cx + '" y2="' + yLoc + '" stroke="#111" stroke-width="1.4"/>';
      var cxs = sg.c.map(function (c, i) { return sg.x + i * colW + colW / 2; });
      var pts = cxs.concat(sg.kids.map(function (k) { return k.cx; }), [sg.cx]), xa = Math.min.apply(null, pts), xb = Math.max.apply(null, pts);
      if (xb > xa) s += '<line x1="' + xa + '" y1="' + yLoc + '" x2="' + xb + '" y2="' + yLoc + '" stroke="#111" stroke-width="2.4"/>';
      sg.c.forEach(function (c, i) {
        var cx = cxs[i], kind = SQ.FAM[c.t].kind, yy2 = yLoc;
        s += '<line x1="' + cx + '" y1="' + yLoc + '" x2="' + cx + '" y2="' + (yLoc + 10) + '" stroke="#111" stroke-width="1.4"/>';
        if (c.t === 'psu') {
          s += '<rect x="' + (cx - 12) + '" y="' + (yLoc + 10) + '" width="24" height="26" fill="#fff" stroke="#111" stroke-width="1.4"/><line x1="' + (cx - 12) + '" y1="' + (yLoc + 36) + '" x2="' + (cx + 12) + '" y2="' + (yLoc + 10) + '" stroke="#111"/>' + t('AC', cx - 6, yLoc + 21, 7) + t('DC', cx + 6, yLoc + 32, 7);
          s += '<line x1="' + cx + '" y1="' + (yLoc + 36) + '" x2="' + cx + '" y2="' + (yLoc + 66) + '" stroke="#111" stroke-width="1.4"/>';
        } else {
          s += symbol(kind === 'rcbo' ? 'rcbo' : kind === 'mpm' ? 'mpm' : (kind === 'fswitch' || kind === 'fholder') ? 'fswitch' : 'breaker', cx, yLoc + 10, SQ.polesOf(c) || (c.t === 'pf' ? '1P' : '3P'));
        }
        var yt = yLoc + 82;
        s += t(des[c.id] || '', cx, yt, 9, { a: 'middle', w: 700 });
        s += t(c.t === 'mpm' ? c.p.rng + ' A' : c.t === 'psu' ? SQ.nz(c.p.A) + ' A' : c.t === 'pf' || c.t === 'sfz' ? 'fuse ' + c.p.In + ' A' : (c.t === 'rcbo' ? c.p.ch + c.p.In + ' / ' + c.p.mA + 'mA' : c.p.ch + c.p.In), cx, yt + 10, 8.5, { a: 'middle', w: 700 });
        s += t(c.t === 'mpm' ? '3P' : SQ.polesOf(c), cx, yt + 20, 8.5, { a: 'middle', c: '#555' });
        s += t(SQ.cable(c), cx, yt + 31, 8, { a: 'middle', c: '#333' });
        var ph = SQ.conductors(c).filter(function (x) { return /^L\d$/.test(x); });
        s += t(ph.length === 3 ? 'L1 L2 L3' : ph[0] || '', cx, yt + 41, 7.5, { a: 'middle', c: ph.length === 1 ? (ph[0] === 'L3' ? '#5F6670' : WC[ph[0]]) : '#555', w: 700 });
        if (c.lab) s += t(c.lab.slice(0, 32), cx + 3.5, yt + 52, 10, { rot: 90, w: 600 });
        maxY = Math.max(maxY, yt + 52 + Math.min(c.lab.length, 32) * 5.4 + 8);
      });
      sg.kids.forEach(function (k) { draw(k, yLoc); });
      if (!sg.c.length && !sg.kids.length) maxY = Math.max(maxY, yLoc + 40);
    };
    segs.forEach(function (sg) {
      if (sg.from) { // alimentat dintr-un aparat desenat pe altă pagină sau mai la stânga
        var src = sg.from.fi || sg.from.head;
        s += '<path d="M' + (sg.cx - 4) + ' ' + (yBus - 1) + ' h8 l-4 6 z" fill="#111"/>' + t('from ' + (des[src.id] || ''), sg.cx, yBus - 5, 8.5, { a: 'middle', w: 700 });
      }
      draw(sg, yBus);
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
  function sldAll(proj, zoom) {
    var P = sldPages(proj, 9999);
    return sldSVG(proj, P.pages[0], true, P.chain, P.other, { zoom: zoom || 1 });
  }

  /* ---------- pagini PDF (A4 landscape, 297 x 210 mm) ---------- */
  var PW = 297, PH = 210;
  function frame(proj, n, N, title, port) {
    var m = proj.meta, s = '', fw = port ? PH : PW, fh = port ? PW : PH;
    s += '<rect width="' + fw + '" height="' + fh + '" fill="#fff"/><rect x="8" y="8" width="' + (fw - 16) + '" height="' + (fh - 16) + '" fill="none" stroke="#111" stroke-width=".6"/>';
    var bx = fw - 108, by = fh - 32, bw = 100, bh = 24;
    s += '<g stroke="#111" stroke-width=".35"><rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="#fff"/><line x1="' + bx + '" y1="' + (by + 8) + '" x2="' + (bx + bw) + '" y2="' + (by + 8) + '"/><line x1="' + bx + '" y1="' + (by + 16) + '" x2="' + (bx + bw) + '" y2="' + (by + 16) + '"/><line x1="' + (bx + 50) + '" y1="' + by + '" x2="' + (bx + 50) + '" y2="' + (by + 24) + '"/></g>';
    var cell = function (lb, v, x, y) { return '<text x="' + (x + 1.2) + '" y="' + (y + 2.6) + '" font-size="2" font-family="' + FONT + '" fill="#777">' + esc(lb) + '</text><text x="' + (x + 1.2) + '" y="' + (y + 6.4) + '" font-size="3.1" font-family="' + FONT + '" font-weight="700" fill="#111">' + esc(String(v).slice(0, 30)) + '</text>'; };
    s += cell('CLIENT', m.kunde || '–', bx, by) + cell('PROJECT', m.objekt || '–', bx + 50, by) + cell('PAGE', title, bx, by + 8) + cell('ADDRESS', m.adresse || '–', bx + 50, by + 8) + cell('DATE · PREPARED BY', (m.datum || '') + ' · ' + (m.bearbeiter || '–'), bx, by + 16) + cell('SHEET', n + ' / ' + N, bx + 50, by + 16);
    s += '<text x="12" y="' + (fh - 11) + '" font-size="2.6" font-family="' + FONT + '" fill="#555">' + (port ? 'Tablou Studio BE · Design aid, does not replace a qualified electrician.' : 'Tablou Studio BE · Design aid, does not replace a qualified electrician. Installation work is carried out only by authorised personnel.') + '</text>';
    return s;
  }
  function wrap(s, port) { return port ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + PH + ' ' + PW + '" width="1240" height="1754">' + s + '</svg>' : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + PW + ' ' + PH + '" width="1754" height="1240">' + s + '</svg>'; }
  function inner(svgStr, x, y, w, h) { // inserează un SVG (cu viewBox) la scară
    var m = svgStr.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + m[1] + ' ' + m[2] + '" preserveAspectRatio="xMidYMid meet">' + svgStr.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>';
  }
  function pdfPages(proj) {
    var pages = [], u = SQ.usage(proj), bom = SQ.bom(proj), ch = SQ.checks(proj), m = proj.meta;
    var P = sldPages(proj, 5), desAll = SQ.designators(proj);
    var bomPer = 15, bomN = Math.max(1, Math.ceil(bom.length / bomPer));
    var circs = SQ.sorted(proj).filter(function (it) { return SQ.isCircuit(it); }), circPer = 30, circN = Math.max(1, Math.ceil(circs.length / circPer));
    var oth = P.other, othN = oth.length ? Math.ceil(oth.length / 30) : 0;
    var N = 1 + proj.rails + P.pages.length + circN + othN + bomN + 1, pn = 1;
    var RACORD = m.racord === 'monofazat' ? 'SINGLE-PHASE (L1, N, PE)' : 'THREE-PHASE (L1, L2, L3, N, PE)';
    var T = function (s, x, y, fs, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" font-family="' + FONT + '" font-weight="' + (o.w || 400) + '" fill="' + (o.c || '#111') + '" text-anchor="' + (o.a || 'start') + '">' + esc(s) + '</text>'; };
    // 1 copertă
    var s = frame(proj, 1, N, 'Cover');
    s += '<rect x="8" y="8" width="281" height="52" fill="#10151C"/>' + T('TABLOU STUDIO BE', 16, 24, 4.2, { c: '#E8590C', w: 700 }) + T(m.objekt || 'Project', 16, 40, 11, { c: '#fff', w: 700 }) + T('Electrical panel documentation', 16, 52, 4.4, { c: '#C9D1DA' });
    var kv = [['Client', m.kunde || '–'], ['Address', m.adresse || '–'], ['Earthing system', m.netz], ['Connection type', RACORD], ['Date', m.datum], ['Prepared by', m.bearbeiter || '–'], ['DIN rails', proj.rails + ' × ' + proj.te + ' modules'], ['Occupancy', SQ.nz(u.used) + ' / ' + u.cap + ' modules (' + u.pct + ' %)'], ['Devices', proj.items.length + ' pcs']];
    kv.forEach(function (a, i) { s += T(a[0].toUpperCase(), 16, 68 + i * 11, 2.6, { c: '#777' }) + T(a[1], 16, 73.5 + i * 11, 4.2, { w: 700 }); });
    s += inner(cabinetSVG(proj, { zoom: 1 }), 120, 66, 164, 108);
    s += '<rect x="16" y="172" width="94" height="22" fill="#FFF4EC" stroke="#E8590C" stroke-width=".4"/>' + T('Note', 19, 177.5, 3, { w: 700, c: '#B33F00' }) + T('Design and documentation aid. It does not replace', 19, 182, 2.6) + T('the qualified electrician, the calculation under the AREI/RGIE', 19, 186, 2.6) + T('nor the inspection or acceptance of the installation.', 19, 190, 2.6);
    pages.push(wrap(s));
    // vederea tabloului: o pagină pe rând, etichete mari
    var zl0 = G_.ZL;
    G_.ZL = 64; G_.ZONE = G_.ZT + G_.MH + G_.ZB + G_.ZL + G_.GAP;
    try {
      for (var rr = 0; rr < proj.rails; rr++) {
        var sub = { meta: proj.meta, rails: 1, te: proj.te, items: proj.items.filter(function (it) { return it.r === rr; }).map(function (it) { return Object.assign({}, it, { r: 0 }); }) };
        pn++;
        s = frame(proj, pn, N, 'Panel view') + T('PANEL VIEW' + (proj.rails > 1 ? ' · row ' + (rr + 1) + ' of ' + proj.rails : ''), 14, 18, 4, { w: 700 }) + T('DIN rail layout, conductor colours (Belgium, typical – verify): L1 brown · L2 black · L3 grey · N blue · PE green-yellow', 14, 24, 2.6, { c: '#555' });
        s += inner(cabinetSVG(sub, { zoom: 1, des: desAll }), 14, 28, 270, 146);
        pages.push(wrap(s));
      }
    } finally { G_.ZL = zl0; G_.ZONE = G_.ZT + G_.MH + G_.ZB + G_.ZL + G_.GAP; }
    // SLD
    P.pages.forEach(function (sg, i) {
      var r = sldSVG(proj, sg, i === 0, P.chain, [], {});
      pn++;
      s = frame(proj, pn, N, 'Single-line diagram') + T('SINGLE-LINE DIAGRAM' + (P.pages.length > 1 ? ' (' + (i + 1) + '/' + P.pages.length + ')' : ''), 14, 18, 4, { w: 700 });
      s += inner(r.svg, 12, 22, 273, 152);
      pages.push(wrap(s));
    });
    // lista circuitelor (portret)
    var cableTxt = function (it) { var c = SQ.cable(it); return /×/.test(c) ? c + ' mm²' : /\d$/.test(c) ? c + ' mm²' : c; };
    for (var cp = 0; cp < circN; cp++) {
      pn++;
      s = frame(proj, pn, N, 'Circuit list', true) + T('CIRCUIT LIST' + (circN > 1 ? ' (' + (cp + 1) + '/' + circN + ')' : ''), 14, 18, 4, { w: 700 }) + T('The device in the panel, the circuit name given by the designer, the cable type and cross-section.', 14, 24, 2.6, { c: '#555' });
      var cy = 32;
      s += '<rect x="14" y="' + (cy - 5) + '" width="182" height="7.5" fill="#10151C"/>' + T('Device in panel', 16, cy, 3, { c: '#fff', w: 700 }) + T('Circuit name', 84, cy, 3, { c: '#fff', w: 700 }) + T('Cable: type and cross-section', 152, cy, 3, { c: '#fff', w: 700 });
      circs.slice(cp * circPer, (cp + 1) * circPer).forEach(function (it, j) {
        var yy = cy + 9 + j * 7.6, dn = (desAll[it.id] || '') + '  ' + SQ.spec(it.t, it.p).name;
        if (j % 2) s += '<rect x="14" y="' + (yy - 5) + '" width="182" height="7.2" fill="#F2F4F6"/>';
        s += T(dn.slice(0, 44), 16, yy, 2.9, { w: 600 }) + T((it.lab || '–').slice(0, 40), 84, yy, 3.1) + T(cableTxt(it), 152, yy, 3);
      });
      if (!circs.length) s += T('No circuits in the project.', 16, cy + 10, 3.2, { c: '#666' });
      pages.push(wrap(s, true));
    }
    // alte aparate (portret)
    for (var op = 0; op < othN; op++) {
      pn++;
      s = frame(proj, pn, N, 'Other devices', true) + T('OTHER DEVICES' + (othN > 1 ? ' (' + (op + 1) + '/' + othN + ')' : ''), 14, 18, 4, { w: 700 }) + T('Devices in the panel that are not outgoing circuits (isolators, terminals, controls, protection).', 14, 24, 2.6, { c: '#555' });
      var oy = 32;
      s += '<rect x="14" y="' + (oy - 5) + '" width="182" height="7.5" fill="#10151C"/>' + T('Ref.', 16, oy, 3, { c: '#fff', w: 700 }) + T('Device', 36, oy, 3, { c: '#fff', w: 700 }) + T('Name / purpose', 120, oy, 3, { c: '#fff', w: 700 });
      oth.slice(op * 30, (op + 1) * 30).forEach(function (it, j) {
        var yy = oy + 9 + j * 7.6;
        if (j % 2) s += '<rect x="14" y="' + (yy - 5) + '" width="182" height="7.2" fill="#F2F4F6"/>';
        s += T(desAll[it.id] || '–', 16, yy, 3, { w: 700 }) + T(SQ.spec(it.t, it.p).name.slice(0, 58), 36, yy, 2.9) + T((it.lab || '–').slice(0, 36), 120, yy, 3.1);
      });
      pages.push(wrap(s, true));
    }
    // listă de materiale
    var anyPr = bom.some(function (r) { return r.pr != null; }), grand = bom.reduce(function (a, r) { return a + (r.pr == null ? 0 : r.pr * r.n); }, 0);
    for (var b = 0; b < bomN; b++) {
      pn++;
      s = frame(proj, pn, N, 'Bill of materials') + T('BILL OF MATERIALS' + (bomN > 1 ? ' (' + (b + 1) + '/' + bomN + ')' : ''), 14, 18, 4, { w: 700 });
      var hy = 28;
      s += '<rect x="14" y="' + (hy - 5) + '" width="269" height="7.5" fill="#10151C"/>' + T('Pos.', 16, hy, 3, { c: '#fff', w: 700 }) + T('Qty.', 27, hy, 3, { c: '#fff', w: 700 }) + T('Description', 40, hy, 3, { c: '#fff', w: 700 }) + T('Technical data', 118, hy, 3, { c: '#fff', w: 700 }) + T('Manufacturer / code', 192, hy, 3, { c: '#fff', w: 700 }) + T('List price', 253, hy, 3, { c: '#fff', w: 700, a: 'end' }) + T('Total (€)', 281, hy, 3, { c: '#fff', w: 700, a: 'end' });
      bom.slice(b * bomPer, (b + 1) * bomPer).forEach(function (r, j) {
        var yy = hy + 9 + j * 8.4, mk = ((r.hs ? r.hs + ' ' : '') + (r.bn || '')).slice(0, 30);
        if (j % 2) s += '<rect x="14" y="' + (yy - 5.4) + '" width="269" height="8" fill="#F2F4F6"/>';
        s += T(String(r.pos), 16, yy, 3) + T(r.n + '×', 27, yy, 3, { w: 700 }) + T(r.name.slice(0, 44), 40, yy, 3) + T(r.data.slice(0, 54), 118, yy, 2.4, { c: '#444' }) + T(mk || '–', 192, yy, Math.min(2.8, 58 / Math.max(1, mk.length) / 0.52), { c: '#444' });
        s += T(r.pr == null ? '–' : SQ.fmtPrice(r.pr), 253, yy, 3, { a: 'end' }) + T(r.pr == null ? '–' : SQ.fmtPrice(r.pr * r.n), 281, yy, 3, { a: 'end', w: 700 });
      });
      if (b === bomN - 1 && anyPr) s += '<rect x="196" y="157" width="87" height="8" fill="#10151C"/>' + T('TOTAL list price (€)', 198, 162.3, 3, { c: '#fff', w: 700 }) + T(SQ.fmtPrice(grand), 281, 162.3, 3.2, { c: '#fff', w: 700, a: 'end' });
      s += T('Module widths (1 module = 17.5 mm) are typical values; check dimensions and codes in the datasheet before buying.' + (anyPr ? ' List prices are those entered by the designer (€).' : ''), 14, 172, 2.4, { c: '#666' });
      pages.push(wrap(s));
    }
    // observații
    s = frame(proj, N, N, 'Observations') + T('CONSISTENCY CHECK', 14, 18, 4, { w: 700 }) + T('Automatic observations from the data entered. It is not a calculation and not an inspection.', 14, 24, 2.6, { c: '#555' });
    var yy = 34;
    ch.slice(0, 9).forEach(function (c) {
      var col = c.lvl === 'warn' ? '#C2410C' : c.lvl === 'ok' ? '#15803D' : '#1F4FD8';
      s += '<rect x="14" y="' + (yy - 4) + '" width="2" height="12" fill="' + col + '"/>' + T(c.t, 19, yy, 3.4, { w: 700 });
      var words = c.d.split(' '), line = '', ly = yy + 5;
      words.forEach(function (w) { if ((line + ' ' + w).length > 120) { s += T(line, 19, ly, 2.7, { c: '#333' }); line = w; ly += 4; } else line = (line ? line + ' ' : '') + w; });
      s += T(line, 19, ly, 2.7, { c: '#333' }); yy = ly + 9;
    });
    var ld = SQ.phaseLoad(proj);
    s += T('Sum of rated currents per phase (single-phase circuits): L1 ' + ld.L1 + ' A · L2 ' + ld.L2 + ' A · L3 ' + ld.L3 + ' A', 14, Math.min(150, yy + 4), 3);
    s += '<rect x="14" y="156" width="170" height="16" fill="#FFF4EC" stroke="#E8590C" stroke-width=".4"/>' + T('Note: this document does not replace a qualified electrician. Sizing under the AREI/RGIE, short-circuit calculation,', 17, 162, 2.6) + T('selectivity, inspection and commissioning (including the mandatory inspection by an accredited body) remain with the qualified electrician.', 17, 166.5, 2.6);
    pages.push(wrap(s));
    return pages;
  }

  G.SQR = { cabinetSVG: cabinetSVG, dims: dims, G: G_, sldAll: sldAll, sldPages: sldPages, pdfPages: pdfPages, esc: esc, WC: WC };
})(window);
