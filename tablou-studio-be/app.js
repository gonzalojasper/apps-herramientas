/* Tablou Studio - logica aplicației (UI, drag and drop, proiecte, export). Toate textele în română. */
(function () {
  'use strict';
  var SQ = window.SQ, R = window.SQR, FAM = SQ.FAM, TE = SQ.TE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var catCount = function (n) { return n > 60 ? 'First 60 of ' + n : nr(n, 'variant', 'variants') + ' in category'; };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = R.esc;
  var KEY = 'tsbe.v1', KKEY = 'tsbe.k.v1';
  /* numerale românești: 1 modul, 5 module, 20 de module */
  var nr = function (n, one, few) { return n + ' ' + (n === 1 ? one : few); };

  /* ---------- Stocare ---------- */
  var DB = { cur: null, projects: {}, seen: false };
  var K = { chk: {} };
  var memOnly = false;
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { memOnly = true; return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { memOnly = true; } }
  var saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { lsSet(KEY, DB); }, 120); }
  function saveK() { lsSet(KKEY, K); }
  var loaded = lsGet(KEY); if (loaded && loaded.projects) DB = loaded;
  var lk = lsGet(KKEY); if (lk) K = lk;
  if (!DB.cur || !DB.projects[DB.cur]) { var s0 = SQ.sample(); DB.projects[s0.id] = s0; DB.cur = s0.id; }
  var P = DB.projects[DB.cur];

  /* ---------- Stare ---------- */
  var hist = [], redo = [], sel = null, zoom = 0, cat = 'all', query = '', fam = '', filt = {}, lastRail = 0, view = 'schrank', fitW = 0;
  function snap() { return JSON.stringify(P); }
  function setP(obj) { P = obj; DB.projects[P.id] = P; DB.cur = P.id; }
  function commit(fn) { hist.push(snap()); if (hist.length > 80) hist.shift(); redo = []; fn(); P.updated = Date.now(); save(); renderAll(); }
  function undo() { if (!hist.length) return; redo.push(snap()); setP(JSON.parse(hist.pop())); sel = P.items.some(function (i) { return i.id === sel; }) ? sel : null; save(); renderAll(); }
  function redoFn() { if (!redo.length) return; hist.push(snap()); setP(JSON.parse(redo.pop())); save(); renderAll(); }
  var toastT;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600); }
  var byId = function (id) { return P.items.filter(function (i) { return i.id === id; })[0]; };

  /* ---------- Antet ---------- */
  function renderHead() {
    var u = SQ.usage(P);
    $('#projTitle').textContent = P.meta.objekt || 'Project';
    $('#projSub').textContent = (P.meta.kunde ? P.meta.kunde + ' · ' : '') + SQ.nz(u.used) + '/' + u.cap + ' modules used';
  }

  /* ---------- Biblioteca (panoul de jos) ---------- */
  var cardHtml = function (v, i) { return '<div class="card" role="button" tabindex="0" data-i="' + i + '"><b>' + esc(v.name) + '</b><small>' + esc(v.data.split(', ').slice(-2).join(', ')) + '</small><span class="te">' + SQ.nz(v.w) + ' mod. · ' + Math.round(v.w * TE) + ' mm</span></div>'; };
  var FLT = { poles: 'Poles', ch: 'Curve', In: 'Current (A)', mA: 'mA', rt: 'Type', 'var': 'Variant', coil: 'Coil', rng: 'Setting (A)', A: 'Output (A)', color: 'Colour', TE: 'Modules', kA: 'kA', rol: 'Role', fz: 'Fuse', sec: 'Cross-section' };
  function renderTray() {
    var cs = $('#cats'), all = SQ.allVariants(), total = all.length;
    cs.innerHTML = '<button data-c="menu" class="menu' + (cat === 'menu' && !query ? ' on' : '') + '">☰ Menu</button>' + SQ.CATS.map(function (c) { return '<button data-c="' + c.id + '" class="' + (c.id === cat ? 'on' : '') + '">' + c.label + '</button>'; }).join('');
    var cd = $('#cards'), isMenu = cat === 'menu' && !query;
    $('#tray').classList.toggle('big', isMenu);
    if (isMenu && !fam) {
      window.__res = [];
      $('#qcount').textContent = 'Choose a device family · ' + nr(total, 'variant', 'variants') + ' in ' + nr(Object.keys(FAM).length, 'family', 'families');
      cd.innerHTML = SQ.CATS.slice(1).map(function (c) {
        return '<div class="mhead">' + c.label + '</div>' + Object.keys(FAM).filter(function (k) { return FAM[k].cat === c.id; }).map(function (k) { return '<button class="famb" data-fam="' + k + '"><b>' + esc(FAM[k].label) + '</b><small>' + nr(all.filter(function (v) { return v.type === k; }).length, 'variant', 'variants') + '</small></button>'; }).join('');
      }).join('');
      return;
    }
    if (isMenu) {
      var list = all.filter(function (v) { return v.type === fam; });
      var res = list.filter(function (v) { return Object.keys(filt).every(function (k) { return String(v.p[k]) === filt[k]; }); });
      window.__res = res;
      $('#qcount').textContent = nr(res.length, 'variant', 'variants') + ' · ' + FAM[fam].label;
      var bar = '<div class="fbar"><button class="back" data-fam="">‹ All families</button>' + Object.keys(FAM[fam].opts).filter(function (k) { return FAM[fam].opts[k].length > 1; }).map(function (k) {
        return '<div class="frow"><span>' + (FLT[k] || k) + '</span>' + FAM[fam].opts[k].map(function (o) { return '<button data-fk="' + k + '" data-fv="' + esc(o) + '" class="' + (filt[k] === String(o) ? 'on' : '') + '">' + esc(SQ.nz(o)) + '</button>'; }).join('') + '</div>';
      }).join('') + '</div>';
      cd.innerHTML = bar + (res.map(cardHtml).join('') || '<div class="mut" style="grid-column:1/-1;padding:10px">That combination does not exist. Tap a filter again to remove it.</div>');
      return;
    }
    var found = SQ.search(query, cat === 'menu' ? 'all' : cat);
    $('#qcount').textContent = query ? nr(found.length, 'result', 'results') + ' · ' + nr(total, 'variant', 'variants') + ' in the library' : (cat === 'all' ? 'Popular devices · all ' + nr(total, 'variant', 'variants') + ' are in ☰ Menu' : catCount(all.filter(function (v) { return v.cat === cat; }).length) + ' · see everything in ☰ Menu');
    window.__res = found;
    cd.innerHTML = found.map(cardHtml).join('') || '<div class="mut" style="grid-column:1/-1;padding:10px">No results. Try “B16”, “RCCB 30mA”, “RCD” or “contactor”.</div>';
  }

  /* ---------- Desen tablou ---------- */
  function renderCanvas() {
    var cv = $('#canvas'), D = R.dims(P);
    if (!zoom) zoom = Math.max(1.15, Math.min(2.2, (cv.clientWidth - 28) / D.W));
    $('#cab').innerHTML = R.cabinetSVG(P, { zoom: zoom, sel: sel, slots: false });
    var u = SQ.usage(P);
    $('#hint').textContent = P.items.length ? '' : 'Empty. Tap a device or drag it onto a DIN rail.';
    $('#undo').disabled = !hist.length; $('#redo').disabled = !redo.length; $('#del').disabled = !(sel && byId(sel));
    if (P.items.length) $('#hint').textContent = sel ? 'Device selected: “Delete” removes it, “Undo” goes back one step.' : 'Tap a device to move or delete it. “Undo” goes back one step at any time.';
  }
  function fitZoom() { var cv = $('#canvas'), D = R.dims(P); zoom = Math.max(0.5, Math.min(3, (cv.clientWidth - 28) / D.W)); renderCanvas(); }

  /* ---------- Inspector ---------- */
  var LBL = { poles: 'Poles', ch: 'Curve', In: 'Rated current In (A)', mA: 'Tripping current (mA)', rt: 'RCD type', 'var': 'Variant', coil: 'Coil voltage', rng: 'Setting range (A)', A: 'Output current (A)', color: 'Colour', TE: 'Width (modules)', kA: 'Breaking capacity (kA)', rol: 'Role in the panel', fz: 'Fuse type', sec: 'Maximum cross-section' };
  function renderInsp() {
    var el = $('#insp'), it = sel && byId(sel);
    document.body.classList.toggle('sel', !!it);
    if (!it) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false; el.dataset.sel = it.id;
    var f = FAM[it.t], sp = SQ.spec(it.t, it.p), des = SQ.designators(P)[it.id] || '';
    var I = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
    var h = '<div class="row" style="margin-top:0"><div style="flex:1;min-width:0"><div class="dt">' + esc(des) + ' · ' + nr(sp.w, 'module', 'modules') + ' · row ' + (it.r + 1) + '</div><h3>' + esc(sp.name) + '</h3></div><button class="btn sm dark" id="iOk">Done</button></div>';
    h += '<div class="tools"><button class="ib" id="iL" aria-label="Move left">' + I('M15 5l-7 7 7 7') + '</button><button class="ib" id="iRr" aria-label="Move right">' + I('M9 5l7 7-7 7') + '</button><button class="ib" id="iU" aria-label="One row up">' + I('M5 15l7-7 7 7') + '</button><button class="ib" id="iD" aria-label="One row down">' + I('M5 9l7 7 7-7') + '</button><span class="sp"></span><button class="ib" id="iDup" aria-label="Duplicate">' + I('M8 8h11v11H8zM5 15V5h10') + '</button><button class="ib bad" id="iDel" aria-label="Delete">' + I('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13') + '</button></div>';
    h += '<div class="grp">Label</div><input class="fld" id="iLab" maxlength="40" placeholder="e.g. Hob, Kitchen sockets" value="' + esc(it.lab) + '">';
    Object.keys(f.opts).forEach(function (k) {
      var vals = f.opts[k];
      if (f.valid && k === 'In') vals = vals.filter(function (v) { return f.valid(Object.assign({}, it.p, { In: v })); });
      h += '<div class="grp">' + (LBL[k] || k) + '</div><div class="opts" data-k="' + k + '">' + vals.map(function (v) { return '<button data-v="' + esc(v) + '" class="' + (String(it.p[k] || f.def[k]) === String(v) ? 'on' : '') + '">' + esc(SQ.nz(v)) + '</button>'; }).join('') + '</div>';
    });
    if (SQ.isSinglePh(it) && P.meta.racord !== 'monofazat') h += '<div class="grp">Phase (conductor colour)</div><div class="opts" data-k="ph">' + ['L1', 'L2', 'L3'].map(function (v, i) { return '<button class="ph' + (i + 1) + (it.ph === v ? ' on' : '') + '" data-v="' + v + '">' + v + ' ' + ['brown', 'black', 'grey'][i] + '</button>'; }).join('') + '</div>';
    if (SQ.isCircuit(it) || it.t === 'fi') {
      var D2 = SQ.designators(P), opts = (it.t === 'fi' ? [['', 'Straight from the busbar (default)']] : [['', 'Automatic (by position)'], ['bus', 'Straight from the busbar']]).concat(SQ.feeders(P, it).map(function (o) { return [o.id, D2[o.id] + ' ' + (o.lab || SQ.spec(o.t, o.p).name)]; }));
      h += '<div class="grp">Fed from (single-line diagram)</div><select class="fld" id="iUp">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + ((it.up || '') === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    }
    h += '<div class="grp">Manufacturer / code (for the list and PDF)</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input class="fld" id="iHs" maxlength="24" placeholder="Manufacturer" value="' + esc(it.hs) + '"><input class="fld" id="iBn" maxlength="28" placeholder="Product code" value="' + esc(it.bn) + '"></div>';
    h += '<div class="grp">List price (€ / pc., excl. or incl. VAT, however you use it)</div><input class="fld" id="iPr" inputmode="decimal" maxlength="12" placeholder="e.g. 45.50" value="' + esc(it.pr == null ? '' : String(it.pr)) + '">';
    el.innerHTML = h;
  }
  function stepOf(it, dir) { var st = SQ.itemW(it) % 1 || it.x % 1 ? 0.5 : 1; return st === 1 && !SQ.fits(P, it.r, it.x + dir, SQ.itemW(it), it.id) ? 0.5 : st; }
  function moveItem(it, r, x) { if (SQ.fits(P, r, x, SQ.itemW(it), it.id)) { commit(function () { it.r = r; it.x = x; }); lastRail = r; return true; } toast('There is no room there.'); return false; }
  function inspEvents() {
    var el = $('#insp');
    el.addEventListener('click', function (e) {
      var it = sel && byId(sel); if (!it) return;
      var b = e.target.closest('button'); if (!b) return;
      var grp = b.parentElement && b.parentElement.dataset && b.parentElement.dataset.k;
      if (grp && b.dataset.v !== undefined) {
        var k = grp, v = b.dataset.v;
        var cur = FAM[it.t].opts[k] ? FAM[it.t].opts[k].filter(function (x) { return String(x) === v; })[0] : v;
        if (k === 'ph') { commit(function () { it.ph = v; }); return; }
        var np = Object.assign({}, it.p); np[k] = cur;
        if (it.t === 'sch' && !FAM.sch.valid(np)) np.In = (np['var'] === 'Power contactor 3P' ? 18 : 25);
        else if (FAM[it.t].valid && !FAM[it.t].valid(np)) np.In = FAM[it.t].opts.In.filter(function (x) { return FAM[it.t].valid(Object.assign({}, np, { In: x })); }).sort(function (a, b) { return Math.abs(a - it.p.In) - Math.abs(b - it.p.In) || a - b; })[0];
        var w = FAM[it.t].w(np);
        if (!SQ.fits(P, it.r, it.x, w, it.id)) { toast('No room for ' + nr(w, 'module', 'modules') + ' here.'); return; }
        commit(function () { it.p = np; }); return;
      }
      var id = b.id;
      if (id === 'iClose' || id === 'iOk') { sel = null; renderAll(); }
      else if (id === 'iDel') { commit(function () { P.items = P.items.filter(function (o) { return o.id !== it.id; }); sel = null; }); }
      else if (id === 'iDup') { var w2 = SQ.itemW(it), pos = SQ.fits(P, it.r, it.x + w2, w2) ? { r: it.r, x: it.x + w2 } : SQ.firstFree(P, w2, it.r); if (!pos) { toast('No free space left.'); return; } commit(function () { var n = SQ.addItem(P, it.t, it.p, pos.r, pos.x); n.ph = it.ph; n.lab = it.lab; n.hs = it.hs; n.bn = it.bn; n.pr = it.pr; n.up = it.up; sel = n.id; }); }
      else if (id === 'iL') moveItem(it, it.r, it.x - stepOf(it, -1));
      else if (id === 'iRr') moveItem(it, it.r, it.x + stepOf(it, 1));
      else if (id === 'iU') moveItem(it, it.r - 1, it.x);
      else if (id === 'iD') moveItem(it, it.r + 1, it.x);
    });
    el.addEventListener('change', function (e) { var it = sel && byId(sel); if (it && e.target.id === 'iUp') commit(function () { it.up = e.target.value; }); });
    el.addEventListener('input', function (e) {
      var it = sel && byId(sel); if (!it) return;
      if (e.target.id === 'iLab') it.lab = e.target.value; else if (e.target.id === 'iHs') it.hs = e.target.value; else if (e.target.id === 'iBn') it.bn = e.target.value; else if (e.target.id === 'iPr') it.pr = e.target.value; else return;
      clearTimeout(inspEvents.t); inspEvents.t = setTimeout(function () { hist.push(snap()); save(); renderCanvas(); renderHead(); if (view !== 'schrank') renderView(); }, 350);
    });
  }

  /* ---------- Inserare și tragere ---------- */
  function quickAdd(spec) {
    var w = spec.w, pos = null, ref = sel && byId(sel);
    if (ref && SQ.fits(P, ref.r, ref.x + SQ.itemW(ref), w)) pos = { r: ref.r, x: ref.x + SQ.itemW(ref) };
    if (!pos) {
      // la capătul ultimului rând folosit
      for (var rr = 0; rr < P.rails && !pos; rr++) {
        var r = (lastRail + rr) % P.rails, end = 0;
        P.items.forEach(function (o) { if (o.r === r) end = Math.max(end, o.x + SQ.itemW(o)); });
        if (SQ.fits(P, r, end, w)) pos = { r: r, x: end };
      }
    }
    if (!pos) pos = SQ.firstFree(P, w, lastRail);
    if (!pos) { toast('No space left. Increase the rows or the width in the project details.'); return; }
    var nid;
    commit(function () { var it = SQ.addItem(P, spec.type, spec.p, pos.r, pos.x); nid = it.id; lastRail = pos.r; });
    toast(spec.name + ' added (row ' + (pos.r + 1) + ')');
    var cv = $('#canvas'), D = R.dims(P), px = (D.L0 + pos.x * TE) * zoom;
    if (px < cv.scrollLeft || px > cv.scrollLeft + cv.clientWidth - 60) cv.scrollLeft = Math.max(0, px - cv.clientWidth / 2);
  }
  var drag = null;
  function svgPt(cx, cy) {
    var svg = $('#cab svg'), rc = svg.getBoundingClientRect(), D = R.dims(P);
    return { x: (cx - rc.left) / rc.width * D.W, y: (cy - rc.top) / rc.height * D.H, inside: cx >= rc.left && cx <= rc.right && cy >= rc.top && cy <= rc.bottom };
  }
  function target(pt, w, ign) {
    var D = R.dims(P), G = R.G;
    var r = Math.max(0, Math.min(P.rails - 1, Math.floor((pt.y - G.PAD) / G.ZONE)));
    var x = Math.round(((pt.x - D.L0) / TE - w / 2) * 2) / 2; x = Math.max(0, Math.min(P.te - w, x));
    return { r: r, x: x, ok: pt.inside && SQ.fits(P, r, x, w, ign) };
  }
  function indicator(t, w) {
    var svg = $('#cab svg'), D = R.dims(P), G = R.G, old = $('#ind', svg); if (old) old.remove();
    if (!t) return;
    var rc = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rc.id = 'ind'; rc.setAttribute('x', D.L0 + t.x * TE); rc.setAttribute('y', G.PAD + t.r * G.ZONE + G.ZT - 3); rc.setAttribute('width', w * TE); rc.setAttribute('height', G.MH + 6); rc.setAttribute('rx', 3);
    rc.setAttribute('fill', t.ok ? 'rgba(14,159,79,.25)' : 'rgba(192,38,45,.22)'); rc.setAttribute('stroke', t.ok ? '#0E9F4F' : '#C0262D'); rc.setAttribute('stroke-width', 2); rc.setAttribute('stroke-dasharray', '4 3');
    svg.appendChild(rc);
  }
  function beginDrag(d, e) {
    drag = d; d.on = true; $('#canvas').classList.add('drag');
    var g = $('#ghost'); g.hidden = false; g.textContent = d.label; moveGhost(e);
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) { }
  }
  function moveGhost(e) { var g = $('#ghost'); g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; }
  function dragMove(e) {
    if (!drag) return;
    if (!drag.on) {
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, dist = Math.sqrt(dx * dx + dy * dy);
      if (drag.touch) { if (dist > 10) { clearTimeout(drag.timer); cleanup(); } return; }
      if (dist > 5) beginDrag(drag, e); else return;
    }
    moveGhost(e);
    var pt = svgPt(e.clientX, e.clientY);
    drag.t = target(pt, drag.w, drag.ign); indicator(pt.inside ? drag.t : null, drag.w);
    var cv = $('#canvas'), rc = cv.getBoundingClientRect();
    if (e.clientX > rc.right - 40) cv.scrollLeft += 12; else if (e.clientX < rc.left + 40) cv.scrollLeft -= 12;
    if (e.clientY > rc.bottom - 30) cv.scrollTop += 10; else if (e.clientY < rc.top + 30) cv.scrollTop -= 10;
  }
  function cleanup() { $('#ghost').hidden = true; $('#canvas').classList.remove('drag'); var o = $('#ind'); if (o) o.remove(); drag = null; }
  function dragEnd(e) {
    if (!drag) return;
    var d = drag; clearTimeout(d.timer);
    if (d.on) {
      var pt = svgPt(e.clientX, e.clientY), t = target(pt, d.w, d.ign);
      cleanup();
      if (pt.inside && t.ok) {
        if (d.kind === 'new') { commit(function () { var it = SQ.addItem(P, d.spec.type, d.spec.p, t.r, t.x); lastRail = t.r; }); }
        else { var it = byId(d.id); commit(function () { it.r = t.r; it.x = t.x; }); lastRail = t.r; }
      } else if (pt.inside) toast('There is no room there.');
      return;
    }
    cleanup();
    if (d.kind === 'new') quickAdd(d.spec);
    else { sel = (sel === d.id) ? null : d.id; renderAll(); }
  }
  function pointerDown(e, d) {
    if (e.button && e.button !== 0) return;
    var touch = e.pointerType === 'touch' || e.pointerType === 'pen';
    drag = Object.assign({ x0: e.clientX, y0: e.clientY, touch: touch, on: false }, d);
    if (touch) drag.timer = setTimeout(function () { if (drag && !drag.on) beginDrag(drag, { clientX: drag.x0, clientY: drag.y0 }); }, 280);
  }
  function dragEvents() {
    window.addEventListener('pointermove', dragMove);
    window.addEventListener('pointerup', dragEnd);
    window.addEventListener('pointercancel', function () { if (drag && !drag.on) { clearTimeout(drag.timer); drag = null; } else if (drag) { cleanup(); } });
    document.addEventListener('touchmove', function (e) { if (drag && drag.on) e.preventDefault(); }, { passive: false });
    $('#cards').addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.card'); if (!c) return;
      var spec = window.__res[+c.dataset.i]; if (!spec) return;
      pointerDown(e, { kind: 'new', spec: spec, w: spec.w, label: spec.name });
    });
    $('#cards').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); quickAdd(window.__res[+e.target.dataset.i]); } });
    $('#cab').addEventListener('pointerdown', function (e) {
      var m = e.target.closest('.mod'); if (!m) { return; }
      var it = byId(m.dataset.id); if (!it) return;
      pointerDown(e, { kind: 'move', id: it.id, w: SQ.itemW(it), ign: it.id, label: SQ.spec(it.t, it.p).name });
    });
    $('#canvas').addEventListener('click', function (e) { if (!e.target.closest('.mod') && sel) { sel = null; renderAll(); } });
    $('#cab').addEventListener('contextmenu', function (e) { if (drag) e.preventDefault(); });
  }

  /* ---------- Ecrane ---------- */
  function renderPlan() { $('#sld').innerHTML = R.sldAll(P, 1).svg; }
  function renderListe() {
    var u = SQ.usage(P), bom = SQ.bom(P), ch = SQ.checks(P), pl = SQ.phaseLoad(P), mx = Math.max(1, pl.L1, pl.L2, pl.L3);
    var h = '<h2>Materials and checks</h2><p class="mut">' + esc(P.meta.objekt) + (P.meta.kunde ? ' · ' + esc(P.meta.kunde) : '') + '</p>';
    h += '<div class="box"><h3>Occupancy</h3><div class="meter"><i style="width:' + u.pct + '%"></i></div><p style="margin:6px 0 0"><b>' + SQ.nz(u.used) + '</b> of ' + nr(u.cap, 'module', 'modules') + ' used (' + u.pct + ' %), <b>' + SQ.nz(u.free) + '</b> free · ' + nr(P.items.length, 'device', 'devices') + '</p></div>';
    h += '<div class="box"><h3>Load per phase</h3><p class="mut" style="margin:0 0 6px;font-size:13px">Sum of the rated currents of the single-phase circuits (not a load calculation).</p>' + [['L1', '#7A4A21'], ['L2', '#1A1A1A'], ['L3', '#8E939B']].map(function (a) { return '<div class="ph"><span style="color:' + a[1] + '">' + a[0] + '</span><div class="meter" style="--c:' + a[1] + '"><i style="width:' + (pl[a[0]] / mx * 100) + '%"></i></div><span>' + pl[a[0]] + ' A</span></div>'; }).join('') + '</div>';
    h += '<div class="box"><h3>Observations</h3>' + ch.map(function (c) { return '<div class="chk ' + (c.lvl === 'warn' ? 'warn' : c.lvl === 'ok' ? 'ok' : '') + '"><div><b>' + esc(c.t) + '</b>' + esc(c.d) + '</div></div>'; }).join('') + '<p class="mut" style="font-size:12.5px">The observations are a consistency check of the data you entered. They do not replace the sizing or inspection done by a qualified electrician.</p></div>';
    h += '<div class="box"><h3>Bill of materials (' + nr(bom.reduce(function (a, r) { return a + r.n; }, 0), 'pc.', 'pcs.') + ')</h3>' + (bom.length ? '<table><thead><tr><th>Pos.</th><th>Qty.</th><th>Description</th><th>List price</th></tr></thead><tbody>' + bom.map(function (r) { return '<tr><td class="n">' + r.pos + '</td><td class="n">' + r.n + '×</td><td><b>' + esc(r.name) + '</b><small>' + esc(r.data) + (r.hs || r.bn ? '<br>' + esc((r.hs + ' ' + r.bn).trim()) : '') + '</small></td><td class="n">' + (r.pr == null ? '–' : esc(SQ.fmtPrice(r.pr)) + '<small>' + esc(SQ.fmtPrice(r.pr * r.n)) + ' total</small>') + '</td></tr>'; }).join('') + (bom.some(function (r) { return r.pr != null; }) ? '<tr><td colspan="3"><b>TOTAL list price (€)</b></td><td class="n"><b>' + esc(SQ.fmtPrice(bom.reduce(function (a, r) { return a + (r.pr == null ? 0 : r.pr * r.n); }, 0))) + '</b></td></tr>' : '') + '</tbody></table>' : '<p class="mut">No devices yet.</p>') + '</div>';
    h += '<div class="row2"><button class="btn pri" id="lPdf">Export PDF</button><button class="btn dark" id="lWa">Send via WhatsApp</button></div>';
    h += '<div class="note"><b>Note:</b> Tablou Studio BE is a design and documentation aid and does not replace a qualified electrician. Work on installations, sizing under the Belgian AREI/RGIE, inspection and acceptance remain with qualified professionals. Module widths and data are typical values: check the datasheet before buying.</div>';
    $('#liste').innerHTML = h;
    $('#lPdf').onclick = function () { exportPdf(false); }; $('#lWa').onclick = function () { exportPdf(true); };
  }

  /* ---------- Simulator ---------- */
  var SIMD = window.SQSIM.circuits(), simIdx = 0, simFault = '', S = null, simTimer = null, simRes = null;
  function simStart() { S = new window.SQSIM.Sim(SIMD[simIdx], simFault); simRes = null; }
  function renderSim() {
    if (!S) simStart();
    var d = SIMD[simIdx];
    var h = '<h2>Contactor test bench</h2><p class="mut">Operate the control in real time, inject faults and let the circuit check itself before you wire it on site.</p>';
    h += '<div class="seg" id="sSeg">' + SIMD.map(function (c, i) { return '<button data-i="' + i + '" class="' + (i === simIdx ? 'on' : '') + '">' + esc(c.name) + '</button>'; }).join('') + '</div>';
    h += '<p>' + esc(d.info) + '</p>';
    h += '<div class="ladder" id="sLad" style="overflow:auto;padding:6px"></div>';
    h += '<div class="lamps" id="sLamps"></div><div id="sWarn"></div>';
    h += '<div class="sim-ctl" id="sCtl">' + d.inputs.map(function (i) { return '<button class="btn" data-k="' + i.k + '" data-kind="' + i.kind + '">' + esc(i.lab) + '</button>'; }).join('') + '</div>';
    h += '<label class="dt" for="sFault">INJECT A FAULT</label><select class="fld" id="sFault">' + d.faults.map(function (f) { return '<option value="' + f[0] + '"' + (f[0] === simFault ? ' selected' : '') + '>' + esc(f[1]) + '</option>'; }).join('') + '</select>';
    h += '<div class="row2" style="margin-top:12px"><button class="btn pri" id="sTest">Check automatically</button><button class="btn" id="sReset">Reset</button></div><div id="sRes"></div>';
    h += '<div class="note"><b>Note:</b> the simulator shows the control logic (unfolded diagram). The power circuit, short-circuit protection and commissioning remain with a qualified electrician.</div>';
    $('#sim').innerHTML = h;
    simPaint();
    $('#sSeg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; simIdx = +b.dataset.i; simFault = ''; simStart(); renderSim(); };
    $('#sFault').onchange = function (e) { simFault = e.target.value; simStart(); simPaint(); $('#sRes').innerHTML = ''; };
    $('#sReset').onclick = function () { simStart(); simPaint(); $('#sRes').innerHTML = ''; };
    $('#sTest').onclick = function () { var t = new window.SQSIM.Sim(d, simFault), r = d.test(t); showRes(r); };
    $$('#sCtl .btn').forEach(function (b) {
      var k = b.dataset.k;
      if (b.dataset.kind === 'toggle') b.onclick = function () { S.set(k, !S.in[k]); b.classList.toggle('hold', S.in[k]); simPaint(); };
      else {
        var down = function (e) { e.preventDefault(); S.press(k); b.classList.add('hold'); simPaint(); }, up = function () { if (S.in[k]) { S.release(k); b.classList.remove('hold'); simPaint(); } };
        b.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
        b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') down(e); }); b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') up(); });
      }
    });
    clearInterval(simTimer);
    simTimer = setInterval(function () { if (view !== 'sim' || !S) { clearInterval(simTimer); return; } if (SIMD[simIdx].timers) { S.step(1); simPaint(); } }, 100);
  }
  function showRes(r) {
    var bad = r.filter(function (x) { return !x[0]; }).length;
    $('#sRes').innerHTML = '<div class="box"><h3>' + (bad ? bad + ' of ' + nr(r.length, 'step', 'steps') + ' checks failed' : 'All ' + nr(r.length, 'step', 'steps') + ' checks passed') + '</h3>' + r.map(function (x) { return '<div class="res ' + (x[0] ? 'ok' : 'no') + '"><b>' + (x[0] ? '✓' : '✕') + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
  }
  function simPaint() {
    var d = SIMD[simIdx];
    $('#sLad').innerHTML = window.SQSIM.draw(S);
    $('#sLamps').innerHTML = d.lamps.map(function (l) { return '<div class="lamp ' + (S.q(l.k) ? 'on' : '') + '"><i></i>' + esc(l.lab) + '</div>'; }).join('');
    var w = d.warn ? d.warn(S) : '';
    if (S.fl) w = 'The contactor chatters: it pulls in, opens its own holding contact and drops out again, endlessly. The holding contact must be NO (13/14).';
    $('#sWarn').innerHTML = w ? '<div class="alarm">' + esc(w) + '</div>' : '';
  }

  /* ---------- Ghid ---------- */
  var wTab = 'protokoll';
  function chk(id) { return !!K.chk[id]; }
  function renderWissen() {
    var C = window.SQC, h = '<h2>Site guide</h2><div class="seg" id="wSeg">' + [['protokoll', 'Troubleshooting sheet'], ['fehler', 'Blacklist'], ['plan', '3-month path'], ['ref', 'References']].map(function (a) { return '<button data-t="' + a[0] + '" class="' + (a[0] === wTab ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>';
    if (wTab === 'protokoll') {
      h += '<h3>Field troubleshooting sheet</h3><p>The 7-step method for on-site troubleshooting. Tick what you have done.</p>';
      C.protokoll.forEach(function (s, i) {
        h += '<div class="step"><h3><i>' + (i + 1) + '</i>' + esc(s.t) + '</h3><div class="bd"><p style="margin:0 0 6px">' + esc(s.d) + '</p>' + s.pts.map(function (p, j) { var id = 'pr' + i + '_' + j; return '<label class="todo' + (chk(id) ? ' done' : '') + '"><input type="checkbox" data-id="' + id + '"' + (chk(id) ? ' checked' : '') + '><span>' + esc(p) + '</span></label>'; }).join('') + '</div></div>';
      });
      h += '<div class="row2"><button class="btn" id="wReset" data-p="pr">Clear ticks</button></div>';
    } else if (wTab === 'fehler') {
      h += '<h3>The troubleshooting blacklist</h3><p>The 23 mistakes that ruin a diagnosis, each with its concrete fix.</p>';
      C.fehler.forEach(function (f, i) { h += '<details class="f"><summary><i>' + (i + 1) + '</i>' + esc(f[0]) + '</summary><div><p><b>Why it goes wrong:</b> ' + esc(f[1]) + '</p><p><b>The fix:</b> ' + esc(f[2]) + '</p></div></details>'; });
    } else if (wTab === 'plan') {
      var tot = 0, done = 0; C.plan.forEach(function (w, i) { w[1].forEach(function (t, j) { tot++; if (chk('pl' + i + '_' + j)) done++; }); });
      h += '<h3>The three-month path into the trade</h3><p>A 13-week path, with three small steps a week. <span class="prog">' + done + ' / ' + tot + ' done</span></p><div class="meter"><i style="width:' + (done / tot * 100) + '%;background:var(--or)"></i></div>';
      C.plan.forEach(function (w, i) {
        h += '<div class="step"><h3><i>' + (i + 1) + '</i>Week ' + (i + 1) + ': ' + esc(w[0]) + '</h3><div class="bd">' + w[1].map(function (t, j) { var id = 'pl' + i + '_' + j; return '<label class="todo' + (chk(id) ? ' done' : '') + '"><input type="checkbox" data-id="' + id + '"' + (chk(id) ? ' checked' : '') + '><span>' + esc(t) + '</span></label>'; }).join('') + '</div></div>';
      });
      h += '<div class="row2"><button class="btn" id="wReset" data-p="pl">Reset plan</button></div>';
    } else {
      var N = SQ.allVariants().length;
      h += '<div class="box"><h3>Conductor colours (Belgium, typical – verify against the current AREI/RGIE)</h3>' + C.farben.map(function (f) { return '<div class="sw"><i style="background:' + (f[0] === 'PE' ? 'repeating-linear-gradient(45deg,#E9C500 0 6px,#1E9B49 6px 12px)' : f[2]) + '"></i><b style="width:30px">' + f[0] + '</b><span>' + f[1] + ' · ' + f[3] + '</span></div>'; }).join('') + '</div>';
      h += '<div class="box"><h3>Indicative cross-sections (Cu, installation method B2)</h3><table><tbody>' + C.quer.map(function (q) { return '<tr><td class="n">' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join('') + '</tbody></table><p class="mut" style="font-size:12.5px">Cautious guidance. Current-carrying capacity, grouping, ambient temperature, length and voltage drop are determined by the qualified electrician under the AREI/RGIE and HD 60364-5-52.</p></div>';
      h += '<div class="box"><h3>Standards at a glance</h3><table><tbody>' + C.normen.map(function (n) { return '<tr><td class="n" style="width:42%">' + esc(n[0]) + '</td><td>' + esc(n[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      h += '<div class="box"><h3>Device store</h3><p>The library contains <b>' + nr(N, 'variant', 'variants') + '</b> in ' + nr(Object.keys(FAM).length, 'family', 'families') + ' (protection, control, measurement, automation, terminals), with poles, rated current, curve and width in modules. You fill in the manufacturer and code for each device; they appear in the bill of materials and in the PDF.</p></div>';
    }
    h += '<p class="foot">Technical guidance is indicative, for electricians. Standards, manufacturer data and your own company rules are what bind. It does not replace a qualified electrician.</p>';
    $('#wissen').innerHTML = h;
  }

  /* ---------- Proiecte și date ---------- */
  function openModal(html, bind) { var m = $('#modal'); $('#sheet').innerHTML = html; m.hidden = false; if (bind) bind($('#sheet')); }
  function closeModal() { $('#modal').hidden = true; }
  function projList() {
    var ids = Object.keys(DB.projects).sort(function (a, b) { return (DB.projects[b].updated || 0) - (DB.projects[a].updated || 0); });
    var h = '<h2>Projects</h2><div class="plist">' + ids.map(function (id) { var p = DB.projects[id], u = SQ.usage(p); return '<button class="pitem' + (id === DB.cur ? ' on' : '') + '" data-id="' + id + '"><span style="flex:1;min-width:0"><b>' + esc(p.meta.objekt || 'Project') + '</b><small>' + esc(p.meta.kunde || 'no client') + ' · ' + nr(p.items.length, 'device', 'devices') + ' · ' + u.pct + ' %</small></span></button>'; }).join('') + '</div>';
    h += '<div class="grp dt" style="margin-top:12px">NEW PROJECT</div><div class="two"><div><label>Rows</label><select class="fld" id="nR">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === 2 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Modules per row</label><select class="fld" id="nT">' + [12, 18, 24, 36].map(function (n) { return '<option' + (n === 24 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="row2" style="margin-top:12px"><button class="btn pri" id="pNew">Empty project</button><button class="btn" id="pSample">Example: house</button></div><div class="row2" style="margin-top:8px"><button class="btn dark" id="pClose">Done</button></div>';
    h += '<p class="mut" style="font-size:12.5px">Projects stay saved on this device' + (memOnly ? ' (browser storage is blocked: changes are lost when you close)' : '') + '.</p>';
    openModal(h, function (sh) {
      sh.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.id) { setP(DB.projects[b.dataset.id]); hist = []; redo = []; sel = null; zoom = 0; save(); closeModal(); renderAll(); return; }
        if (b.id === 'pClose') closeModal();
        if (b.id === 'pNew') { var n = SQ.newProject({ rails: +$('#nR').value, te: +$('#nT').value }); n.updated = Date.now(); setP(n); hist = []; redo = []; sel = null; zoom = 0; save(); closeModal(); renderAll(); metaModal(true); }
        if (b.id === 'pSample') { var s = SQ.sample(); s.updated = Date.now(); setP(s); hist = []; redo = []; sel = null; zoom = 0; save(); closeModal(); renderAll(); }
      };
    });
  }
  function metaModal(isNew) {
    var m = P.meta, h = '<h2>' + (isNew ? 'Project details' : 'Edit project details') + '</h2><p class="mut" style="margin:0">They appear in the title block of every PDF sheet.</p>';
    h += '<label>Site / project</label><input class="fld" id="mO" maxlength="48" value="' + esc(m.objekt) + '">';
    h += '<div class="two"><div><label>Client</label><input class="fld" id="mK" maxlength="40" value="' + esc(m.kunde) + '"></div><div><label>Prepared by</label><input class="fld" id="mB" maxlength="40" value="' + esc(m.bearbeiter) + '"></div></div>';
    h += '<label>Address</label><input class="fld" id="mA" maxlength="60" value="' + esc(m.adresse) + '">';
    h += '<div class="two"><div><label>Earthing system</label><select class="fld" id="mN">' + ['TN-C-S (400/230 V)', 'TN-S (400/230 V)', 'TT (400/230 V; common in Belgian homes)', 'TN-C (400/230 V)'].map(function (n) { return '<option' + (n === m.netz ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Date</label><input class="fld" type="date" id="mD" value="' + esc(m.datum) + '"></div></div>';
    h += '<label>Connection type (supply)</label><select class="fld" id="mC"><option value="trifazat"' + (m.racord !== 'monofazat' ? ' selected' : '') + '>THREE-PHASE (L1, L2, L3, N, PE)</option><option value="monofazat"' + (m.racord === 'monofazat' ? ' selected' : '') + '>SINGLE-PHASE (L1, N, PE)</option></select>';
    h += '<div class="two"><div><label>Rows</label><select class="fld" id="mR">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === P.rails ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Modules per row</label><select class="fld" id="mT">' + [12, 18, 24, 36].map(function (n) { return '<option' + (n === P.te ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="row2" style="margin-top:14px"><button class="btn pri" id="mOk">Save</button><button class="btn" id="mDup">Duplicate</button><button class="btn bad" id="mDel">Delete</button></div>';
    openModal(h, function (sh) {
      sh.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.id === 'mOk') {
          var nrw = +$('#mR').value, nt = +$('#mT').value;
          var bad = P.items.some(function (i) { return i.r >= nrw || i.x + SQ.itemW(i) > nt; });
          if (bad) { toast('Some devices fall outside the new size. Move them first.'); return; }
          commit(function () { P.meta = { objekt: $('#mO').value.trim() || 'Project', kunde: $('#mK').value.trim(), bearbeiter: $('#mB').value.trim(), adresse: $('#mA').value.trim(), netz: $('#mN').value, racord: $('#mC').value, datum: $('#mD').value }; if (P.meta.racord === 'monofazat') P.items.forEach(function (i) { i.ph = 'L1'; }); P.rails = nrw; P.te = nt; zoom = 0; });
          closeModal();
        } else if (b.id === 'mDup') { var c = JSON.parse(JSON.stringify(P)); c.id = 'p' + Date.now().toString(36); c.meta.objekt += ' (copy)'; c.updated = Date.now(); setP(c); hist = []; redo = []; sel = null; save(); closeModal(); renderAll(); toast('Project duplicated.'); }
        else if (b.id === 'mDel') {
          if (!confirm('Are you sure you want to delete this project?')) return;
          delete DB.projects[P.id]; var ids = Object.keys(DB.projects);
          if (ids.length) setP(DB.projects[ids[0]]); else { var s = SQ.newProject(); setP(s); }
          hist = []; redo = []; sel = null; zoom = 0; save(); closeModal(); renderAll();
        }
      };
    });
  }
  function welcome() {
    openModal('<h2>Welcome to Tablou Studio BE</h2><p>Build the panel from real device types: tap a device to add it, press and drag to place it exactly. From this you get the panel view, the single-line diagram, the bill of materials and the PDF. This Belgian edition follows the AREI/RGIE logic (typical values, verify against the current text).</p><div class="box"><h3>First steps</h3><ol style="margin:6px 0 0 18px;padding:0;line-height:1.5"><li><b>Add:</b> tap a device in the library (bottom). Search “RCCB”, “RCBO”, “RCD”, “aardlek” or “B16”.</li><li><b>Move:</b> press and drag, or tap the device and use the arrows.</li><li><b>Delete / Undo:</b> the buttons <b>Delete</b> and <b>Undo</b> are at the top, above the panel.</li><li><b>Check:</b> see the diagram, the bill of materials and the PDF in the menu.</li></ol></div><div class="note"><b>Important:</b> Tablou Studio BE is a design and documentation aid and does not replace a qualified electrician. Sizing, inspection and acceptance under the AREI/RGIE (including the mandatory inspection by an accredited body) always remain with the specialist.</div><p class="mut" style="font-size:13.5px">An example project (house) is already loaded. All projects stay on your device.</p><div class="row2"><button class="btn pri" id="wOk">Let’s start</button></div>', function (sh) { sh.onclick = function (e) { if (e.target.id === 'wOk') { DB.seen = true; save(); closeModal(); } }; });
  }

  /* ---------- Export ---------- */
  var busy = false;
  function slug(s) { return String(s || 'Project').replace(/[^A-Za-z0-9ăâîșțĂÂÎȘȚ]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'Project'; }
  function exportPdf(share) {
    if (busy) return; busy = true;
    if (!P.items.length) { toast('The project is still empty.'); busy = false; return; }
    toast('Creating the PDF …');
    var pages = R.pdfPages(P), name = 'File_' + slug(P.meta.objekt) + '.pdf';
    window.SQPDF.make(pages, P.meta.objekt, function (i, n) { toast('Creating the PDF … page ' + i + ' of ' + n); }).then(function (blob) {
      busy = false;
      var file = null; try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) { }
      if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: P.meta.objekt, text: 'Electrical panel: ' + P.meta.objekt }).catch(function () { }); toast('Opened for sending.'); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast(nr(pages.length, 'page', 'pages') + ' · ' + Math.round(blob.size / 1024) + ' KB');
      window.__lastPdf = { name: name, size: blob.size, pages: pages.length };
      if (share) setTimeout(function () { window.open('https://wa.me/?text=' + encodeURIComponent('Electrical panel ' + P.meta.objekt + ' (PDF attached)'), '_blank', 'noopener'); }, 600);
    }).catch(function (e) { busy = false; toast('PDF error: ' + e.message); });
  }

  /* ---------- Control ---------- */
  function setView(v) { view = v; $$('.view').forEach(function (x) { x.classList.toggle('on', x.id === 'v-' + v); }); $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); renderView(); try { history.replaceState(null, '', '#' + v); } catch (e) { } }
  function renderView() {
    if (view === 'plan') renderPlan(); else if (view === 'liste') renderListe(); else if (view === 'sim') renderSim(); else if (view === 'wissen') renderWissen(); else { renderCanvas(); }
  }
  var lastSel = null;
  function reveal() {
    var it = sel && byId(sel); if (!it || view !== 'schrank') return;
    var cv = $('#canvas'), D = R.dims(P), G = R.G, y = (G.PAD + it.r * G.ZONE) * zoom, h = (G.ZONE - G.GAP) * zoom, x = (D.L0 + it.x * TE) * zoom, w = SQ.itemW(it) * TE * zoom;
    if (y < cv.scrollTop) cv.scrollTop = Math.max(0, y - 8); else if (y + h > cv.scrollTop + cv.clientHeight) cv.scrollTop = y + h - cv.clientHeight + 8;
    if (x < cv.scrollLeft) cv.scrollLeft = Math.max(0, x - 20); else if (x + w > cv.scrollLeft + cv.clientWidth) cv.scrollLeft = x + w - cv.clientWidth + 20;
  }
  function renderAll() { renderHead(); renderInsp(); renderView(); if (view !== 'schrank') renderCanvas(); if (sel !== lastSel) { lastSel = sel; setTimeout(reveal, 30); } }

  function init() {
    renderTray(); inspEvents(); dragEvents();
    $('#cats').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; fam = ''; filt = {}; if (cat === 'menu') { query = ''; $('#q').value = ''; $('#tray').classList.remove('min'); } renderTray(); $('#cards').scrollTop = 0; };
    $('#cards').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.fam !== undefined) { fam = b.dataset.fam; filt = {}; renderTray(); $('#cards').scrollTop = 0; }
      else if (b.dataset.fk) { var k = b.dataset.fk; if (filt[k] === b.dataset.fv) delete filt[k]; else filt[k] = b.dataset.fv; var y = $('#cards').scrollTop; renderTray(); $('#cards').scrollTop = y; }
    });
    $('#quick').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; cat = 'all'; fam = ''; filt = {}; query = b.dataset.q; $('#q').value = query; renderTray(); };
    var qt; $('#q').oninput = function (e) { clearTimeout(qt); qt = setTimeout(function () { query = e.target.value; renderTray(); }, 120); };
    $('#tabs').onclick = function (e) { var b = e.target.closest('button'); if (b) setView(b.dataset.v); };
    $('#zIn').onclick = function () { zoom = Math.min(3, zoom * 1.2); renderCanvas(); };
    $('#zOut').onclick = function () { zoom = Math.max(0.5, zoom / 1.2); renderCanvas(); };
    $('#zFit').onclick = fitZoom;
    $('#undo').onclick = undo; $('#redo').onclick = redoFn;
    $('#del').onclick = function () { var it = sel && byId(sel); if (!it) return; commit(function () { P.items = P.items.filter(function (o) { return o.id !== it.id; }); sel = null; }); toast('Device deleted. Press “Undo” to bring it back.'); };
    $('#btnPdf').onclick = function () { exportPdf(false); };
    $('#btnProj').onclick = projList; $('#btnMeta').onclick = function () { metaModal(false); };
    $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
    $('#trayGrab').onclick = function () { $('#tray').classList.toggle('min'); };
    $('#wissen').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.parentElement.id === 'wSeg') { wTab = b.dataset.t; renderWissen(); } else if (b.id === 'wReset') { var p = b.dataset.p; Object.keys(K.chk).forEach(function (k) { if (k.indexOf(p) === 0) delete K.chk[k]; }); saveK(); renderWissen(); } });
    $('#wissen').addEventListener('change', function (e) { var i = e.target; if (i.dataset.id) { if (i.checked) K.chk[i.dataset.id] = 1; else delete K.chk[i.dataset.id]; saveK(); i.closest('.todo').classList.toggle('done', i.checked); if (wTab === 'plan') { var s = $('#wissen .prog'); renderWissen(); } } });
    document.addEventListener('keydown', function (e) {
      var tg = e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); e.shiftKey ? redoFn() : undo(); return; }
      var it = sel && byId(sel); if (!it || view !== 'schrank') return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); commit(function () { P.items = P.items.filter(function (o) { return o.id !== it.id; }); sel = null; }); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); moveItem(it, it.r, it.x - stepOf(it, -1)); } else if (e.key === 'ArrowRight') { e.preventDefault(); moveItem(it, it.r, it.x + stepOf(it, 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveItem(it, it.r - 1, it.x); } else if (e.key === 'ArrowDown') { e.preventDefault(); moveItem(it, it.r + 1, it.x); }
      else if (e.key === 'Escape') { sel = null; renderAll(); }
    });
    window.addEventListener('resize', function () { if (view === 'schrank') renderCanvas(); });
    var h = (location.hash || '').slice(1);
    renderAll();
    var openHash = function (x) {
      var g = { 'ghid-diagnostic': 'protokoll', 'ghid-greseli': 'fehler', 'ghid-plan': 'plan' }[x];
      if (g) { wTab = g; setView('wissen'); var s = $('#wSeg'), on = $('#wSeg .on'); if (s && on) s.scrollLeft = on.offsetLeft - s.offsetLeft - 12; try { history.replaceState(null, '', '#' + x); } catch (e) { } }
      else if (['plan', 'liste', 'sim', 'wissen'].indexOf(x) >= 0) setView(x);
    };
    openHash(h);
    window.addEventListener('hashchange', function () { openHash((location.hash || '').slice(1)); });
    if (!DB.seen) welcome();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(function () { });
    window.__sq = { get P() { return P; }, SQ: SQ };
  }
  init();
})();
