/* Schaltschrank Studio - App-Logik (UI, Ziehen und Ablegen, Projekte, Export). Alle Texte deutsch. */
(function () {
  'use strict';
  var SQ = window.SQ, R = window.SQR, FAM = SQ.FAM, TE = SQ.TE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var catCount = function (n) { return n > 60 ? 'First 60 of ' + n : n + ' device variants'; };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = R.esc;
  var KEY = 'squs.v1', KKEY = 'squs.k.v1';

  /* ---------- Speicher ---------- */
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

  /* ---------- Zustand ---------- */
  var hist = [], redo = [], sel = null, zoom = 0, cat = 'all', query = '', lastRail = 0, view = 'schrank', fitW = 0;
  function snap() { return JSON.stringify(P); }
  function setP(obj) { P = obj; DB.projects[P.id] = P; DB.cur = P.id; }
  function commit(fn) { hist.push(snap()); if (hist.length > 80) hist.shift(); redo = []; fn(); P.updated = Date.now(); save(); renderAll(); }
  function undo() { if (!hist.length) return; redo.push(snap()); setP(JSON.parse(hist.pop())); sel = P.items.some(function (i) { return i.id === sel; }) ? sel : null; save(); renderAll(); }
  function redoFn() { if (!redo.length) return; hist.push(snap()); setP(JSON.parse(redo.pop())); save(); renderAll(); }
  var toastT;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600); }
  var byId = function (id) { return P.items.filter(function (i) { return i.id === id; })[0]; };

  /* ---------- Kopf ---------- */
  function renderHead() {
    var u = SQ.usage(P);
    $('#projTitle').textContent = P.meta.objekt || 'Project';
    $('#projSub').textContent = (P.meta.kunde ? P.meta.kunde + ' · ' : '') + SQ.nz(u.used) + '/' + u.cap + ' modules used';
  }

  /* ---------- Bibliothek (Ablage unten) ---------- */
  function renderTray() {
    var cs = $('#cats');
    cs.innerHTML = SQ.CATS.map(function (c) { return '<button data-c="' + c.id + '" class="' + (c.id === cat ? 'on' : '') + '">' + c.label + '</button>'; }).join('');
    var res = SQ.search(query, cat), total = SQ.allVariants().length;
    $('#qcount').textContent = query ? res.length + ' results · ' + total + ' device variants in the device library' : (cat === 'all' ? 'Popular components · Search all ' + total + ' device variants' : catCount(SQ.allVariants().filter(function (v) { return v.cat === cat; }).length) + ' · Type to narrow results');
    var cd = $('#cards');
    window.__res = res;
    cd.innerHTML = res.map(function (v, i) { return '<div class="card" role="button" tabindex="0" data-i="' + i + '"><b>' + esc(v.name) + '</b><small>' + esc(v.data.split(', ').slice(-2).join(', ')) + '</small><span class="te">' + (v.w ? SQ.nz(v.w) + ' modules (plan size)' : 'No extra DIN rail space needed') + '</span></div>'; }).join('') || '<div class="mut" style="grid-column:1/-1;padding:10px">No results. Try “B16”, “RCD 30mA”, or “contactor”.</div>';
  }

  /* ---------- Schrank zeichnen ---------- */
  function renderCanvas() {
    var cv = $('#canvas'), D = R.dims(P);
    if (!zoom) zoom = Math.max(1.15, Math.min(2.2, (cv.clientWidth - 28) / D.W));
    $('#cab').innerHTML = R.cabinetSVG(P, { zoom: zoom, sel: sel, slots: false });
    var accessories = P.items.filter(function (it) { return !SQ.itemW(it); });
    $('#accessories').innerHTML = accessories.map(function (it) {
      return '<button class="btn sm" data-item="' + esc(it.id) + '">' + esc(SQ.spec(it.t, it.p).name) + '</button>';
    }).join('');
    $('#hint').textContent = P.items.length ? '' : 'No devices yet. Tap a device or drag it onto a DIN rail.';
    $('#undo').disabled = !hist.length; $('#redo').disabled = !redo.length;
  }
  function fitZoom() { var cv = $('#canvas'), D = R.dims(P); zoom = Math.max(0.5, Math.min(3, (cv.clientWidth - 28) / D.W)); renderCanvas(); }

  /* ---------- Inspektor ---------- */
  var LBL = { sec: 'Rated conductor cross-section (mm²)', leiter: 'Conductor marking', kA: 'Rated breaking capacity (interrupting rating) Icn (kA)', poles: 'Poles', ch: 'Trip curve', In: 'Rated current In (A)', mA: 'Trip current (mA)', rt: 'RCD type', 'var': 'Version', coil: 'Coil voltage', rng: 'Adjustment range (A)', A: 'Output current (A)', color: 'Color', TE: 'Width (TE)' };
  function renderInsp() {
    var el = $('#insp'), it = sel && byId(sel);
    document.body.classList.toggle('sel', !!it);
    if (!it) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false; el.dataset.sel = it.id;
    var f = FAM[it.t], sp = SQ.spec(it.t, it.p), des = SQ.designators(P)[it.id] || '';
    var I = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
    var h = '<div class="row" style="margin-top:0"><div style="flex:1;min-width:0"><div class="dt">' + esc(des) + ' · ' + (sp.w ? SQ.nz(sp.w) + ' modules · Row ' + (it.r + 1) : 'Enclosure / accessories') + '</div><h3>' + esc(sp.name) + '</h3></div><button class="btn sm dark" id="iOk">Done</button></div>';
    h += '<div class="tools"><button class="ib" id="iL" aria-label="Move left">' + I('M15 5l-7 7 7 7') + '</button><button class="ib" id="iRr" aria-label="Move right">' + I('M9 5l7 7-7 7') + '</button><button class="ib" id="iU" aria-label="Move row up">' + I('M5 15l7-7 7 7') + '</button><button class="ib" id="iD" aria-label="Move row down">' + I('M5 9l7 7 7-7') + '</button><span class="sp"></span><button class="ib" id="iDup" aria-label="Duplicate">' + I('M8 8h11v11H8zM5 15V5h10') + '</button><button class="ib bad" id="iDel" aria-label="Delete">' + I('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13') + '</button></div>';
    h += '<div class="grp">Label</div><input class="fld" id="iLab" maxlength="40" placeholder="e.g., range, kitchen outlets" value="' + esc(it.lab) + '">';
    Object.keys(f.opts).forEach(function (k) {
      var vals = f.opts[k];
      if (it.t === 'sch' && k === 'In') vals = vals.filter(function (v) { return f.valid(Object.assign({}, it.p, { In: v })); });
      h += '<div class="grp">' + (LBL[k] || k) + '</div><div class="opts" data-k="' + k + '">' + vals.map(function (v) { return '<button data-v="' + esc(v) + '" class="' + (String(it.p[k] == null ? f.def[k] : it.p[k]) === String(v) ? 'on' : '') + '">' + esc(SQ.nz(v)) + '</button>'; }).join('') + '</div>';
    });
    if (!SQ.mono(P) && SQ.isSinglePh(it)) h += '<div class="grp">Line conductor (wire color)</div><div class="opts" data-k="ph">' + ['L1', 'L2', 'L3'].map(function (v, i) { return '<button class="ph' + (i + 1) + (it.ph === v ? ' on' : '') + '" data-v="' + v + '">' + v + ' ' + ['brown', 'black', 'gray'][i] + '</button>'; }).join('') + '</div>';
    if (SQ.isCircuit(it)) {
      var proposal = SQ.cable(Object.assign({}, it, { cable: '' }));
      h += '<label class="grp" for="iCable">Cable type and cross-section</label><select class="fld" id="iCable"><option value="">Suggested: ' + esc(proposal) + ' (verify)</option>' +
        SQ.cables.map(function (c) { return '<option' + (it.cable && c === SQ.cable(it) ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>';
    }
    if (it.t === 'ls' || SQ.isRcbo(it)) {
      h += '<label class="grp" for="iUse">Circuit use</label><select class="fld" id="iUse"><option value="">Use circuit label</option>' +
        ['Outlets', 'Residential lighting', 'Other outgoing circuit'].map(function (use) { return '<option' + (it.use === use ? ' selected' : '') + '>' + use + '</option>'; }).join('') + '</select>';
      h += '<label class="grp" for="iIz">Calculated ampacity Iz (A)</label><input class="fld" id="iIz" inputmode="decimal" placeholder="For the planned cable" maxlength="8" value="' + (it.iz == null ? '' : SQ.nz(it.iz)) + '">';
    }
    h += '<label class="grp" for="iPrice">List price ($ per unit)</label><input class="fld" id="iPrice" inputmode="decimal" maxlength="14" placeholder="e.g., 45.50" value="' + (it.cents == null ? '' : SQ.money(it.cents)) + '">';
    h += '<div class="grp">Manufacturer / part number (for the parts list and PDF)</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input class="fld" id="iHs" maxlength="24" placeholder="Manufacturer" value="' + esc(it.hs) + '"><input class="fld" id="iBn" maxlength="28" placeholder="Part no." value="' + esc(it.bn) + '"></div>';
    if (it.t === 'feld') h += R.housingSVG(it);
    el.innerHTML = h;
    if (!sp.w) ['iL', 'iRr', 'iU', 'iD'].forEach(function (id) { $('#' + id).hidden = true; });
  }
  function stepOf(it, dir) {
    if (SQ.itemW(it) % 1 || it.x % 1 || !SQ.fits(P, it.r, it.x + dir, SQ.itemW(it), it.id)) return 0.5;
    return 1;
  }
  function moveItem(it, r, x) { if (!SQ.itemW(it)) return false; if (SQ.fits(P, r, x, SQ.itemW(it), it.id)) { commit(function () { it.r = r; it.x = x; }); lastRail = r; return true; } toast('There\'s no room there.'); return false; }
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
        var w = FAM[it.t].w(np);
        if (w && !SQ.fits(P, it.r, it.x, w, it.id)) { toast('Not enough room for ' + w + ' modules here.'); return; }
        commit(function () { var oldCable = SQ.cable(it); it.p = np; if (SQ.cable(it) !== oldCable) delete it.iz; }); return;
      }
      var id = b.id;
      if (id === 'iClose' || id === 'iOk') { sel = null; renderAll(); }
      else if (id === 'iDel') { commit(function () { P.items = P.items.filter(function (o) { return o.id !== it.id; }); sel = null; }); }
      else if (id === 'iDup') { var w2 = SQ.itemW(it), pos = SQ.fits(P, it.r, it.x + w2, w2) ? { r: it.r, x: it.x + w2 } : SQ.firstFree(P, w2, it.r); if (!pos) { toast('No space available.'); return; } commit(function () { var n = SQ.addItem(P, it.t, it.p, pos.r, pos.x); n.ph = it.ph; n.lab = it.lab; n.hs = it.hs; n.bn = it.bn; n.cents = it.cents; n.cable = it.cable; n.use = it.use; n.iz = it.iz; sel = n.id; }); }
      else if (id === 'iL') moveItem(it, it.r, it.x - stepOf(it, -1));
      else if (id === 'iRr') moveItem(it, it.r, it.x + stepOf(it, 1));
      else if (id === 'iU') moveItem(it, it.r - 1, it.x);
      else if (id === 'iD') moveItem(it, it.r + 1, it.x);
    });
    el.addEventListener('change', function (e) {
      var it = sel && byId(sel), field = e.target, value = field.value.trim();
      if (!it) return;
      if (field.id === 'iCable') commit(function () { it.cable = value; delete it.iz; });
      if (field.id === 'iUse') commit(function () { it.use = value; });
      if (field.id === 'iPrice') updatePrice(field, [it.id]);
      if (field.id === 'iIz') {
        var iz = Number(value.replace(',', '.'));
        if (value && (!/^\d+(?:[,.]\d+)?$/.test(value) || iz <= 0)) {
          field.value = it.iz == null ? '' : SQ.nz(it.iz);
          toast('Enter a positive value for Iz in amps.'); return;
        }
        commit(function () { it.iz = value ? iz : null; });
      }
    });
    el.addEventListener('input', function (e) {
      var it = sel && byId(sel); if (!it) return;
      if (e.target.id === 'iLab') it.lab = e.target.value; else if (e.target.id === 'iHs') it.hs = e.target.value; else if (e.target.id === 'iBn') it.bn = e.target.value; else return;
      clearTimeout(inspEvents.t); inspEvents.t = setTimeout(function () { hist.push(snap()); save(); renderCanvas(); renderHead(); if (view !== 'schrank') renderView(); }, 350);
    });
  }

  /* ---------- Einfügen und Ziehen ---------- */
  function quickAdd(spec) {
    if (spec.w === 0) {
      commit(function () { sel = SQ.addItem(P, spec.type, spec.p, 0, 0).id; });
      return;
    }
    var w = spec.w, pos = null, ref = sel && byId(sel);
    if (ref && SQ.fits(P, ref.r, ref.x + SQ.itemW(ref), w)) pos = { r: ref.r, x: ref.x + SQ.itemW(ref) };
    if (!pos) {
      // am Ende der zuletzt benutzten Reihe
      for (var rr = 0; rr < P.rails && !pos; rr++) {
        var r = (lastRail + rr) % P.rails, end = 0;
        P.items.forEach(function (o) { if (o.r === r) end = Math.max(end, o.x + SQ.itemW(o)); });
        if (SQ.fits(P, r, end, w)) pos = { r: r, x: end };
      }
    }
    if (!pos) pos = SQ.firstFree(P, w, lastRail);
    if (!pos) { toast('The panel is full. Add a row or increase the row width in project details.'); return; }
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
      } else if (pt.inside) toast('There\'s no room there.');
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
      var spec = window.__res[+c.dataset.i]; if (!spec || !spec.w) return;
      pointerDown(e, { kind: 'new', spec: spec, w: spec.w, label: spec.name });
    });
    $('#cards').addEventListener('click', function (e) {
      var card = e.target.closest('.card');
      if (card && !window.__res[+card.dataset.i].w) quickAdd(window.__res[+card.dataset.i]);
    });
    $('#accessories').onclick = function (e) {
      var button = e.target.closest('[data-item]');
      if (button) { sel = button.dataset.item; renderAll(); }
    };
    $('#cards').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); quickAdd(window.__res[+e.target.dataset.i]); } });
    $('#cab').addEventListener('pointerdown', function (e) {
      var m = e.target.closest('.mod'); if (!m) { return; }
      var it = byId(m.dataset.id); if (!it) return;
      pointerDown(e, { kind: 'move', id: it.id, w: SQ.itemW(it), ign: it.id, label: SQ.spec(it.t, it.p).name });
    });
    $('#canvas').addEventListener('click', function (e) { if (!e.target.closest('.mod, [data-item]') && sel) { sel = null; renderAll(); } });
    $('#cab').addEventListener('contextmenu', function (e) { if (drag) e.preventDefault(); });
  }

  /* ---------- Ansichten ---------- */
  function renderPlan() { $('#sld').innerHTML = R.sldAll(P, 1).svg; }
  function proUrl() {
    var s = ''; new TextEncoder().encode(JSON.stringify(P)).forEach(function (b) { s += String.fromCharCode(b); });
    return 'https://biblioteca-eu.gonzajas1710.workers.dev/pro/betrieb/#p=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function updatePrice(field, ids) {
    var value = field.value.trim(), cents = SQ.priceCents(value);
    if (value && cents == null) {
      var old = byId(ids[0]).cents;
      field.value = old == null ? '' : SQ.money(old);
      toast('Enter a list price, such as 1,234.56.'); return;
    }
    if (ids.every(function (id) { return byId(id).cents === cents; })) return;
    commit(function () { ids.forEach(function (id) { byId(id).cents = cents; }); });
  }
  function renderListe() {
    var u = SQ.usage(P), bom = SQ.bom(P), ch = SQ.checks(P), pl = SQ.phaseLoad(P), mx = Math.max(1, pl.L1, pl.L2, pl.L3);
    var h = '<h2>Parts List and Checks</h2><p class="mut">' + esc(P.meta.objekt) + (P.meta.kunde ? ' · ' + esc(P.meta.kunde) : '') + '</p>';
    h += '<div class="box"><h3>Panel space</h3><div class="meter"><i style="width:' + u.pct + '%"></i></div><p style="margin:6px 0 0"><b>' + SQ.nz(u.used) + '</b> of ' + u.cap + ' modules used (' + u.pct + ' %), <b>' + SQ.nz(u.free) + ' modules</b> available · ' + SQ.nz(u.reserve) + ' modules spare capacity including blank covers · ' + P.items.length + ' devices</p></div>';
    h += '<div class="box"><h3>Load by phase</h3><p class="mut" style="margin:0 0 6px;font-size:13px">Each total adds up the outgoing circuit current ratings for that phase. Actual load requires a separate calculation.</p>' + [['L1', '#7A4A21'], ['L2', '#1A1A1A'], ['L3', '#8E939B']].slice(0, SQ.mono(P) ? 1 : 3).map(function (a) { return '<div class="ph"><span style="color:' + a[1] + '">' + a[0] + '</span><div class="meter" style="--c:' + a[1] + '"><i style="width:' + (pl[a[0]] / mx * 100) + '%"></i></div><span>' + pl[a[0]] + ' A</span></div>'; }).join('') + '</div>';
    h += '<div class="box"><h3>Items to check</h3>' + ch.map(function (c) { return '<div class="chk ' + (c.lvl === 'warn' ? 'warn' : c.lvl === 'ok' ? 'ok' : '') + '"><div><b>' + esc(c.t) + '</b>' + esc(c.d) + '</div></div>'; }).join('') + '<p class="mut" style="font-size:12.5px">These checks flag possible issues in the data you entered. A licensed electrician must design and test the installation.</p></div>';
    h += '<div class="box"><h3>Parts list</h3>' + (bom.length ? '<div class="bom-scroll"><table><thead><tr><th>Item</th><th>Qty.</th><th>Description</th><th>List price ($ per unit)</th><th>Amount ($)</th></tr></thead><tbody>' + bom.map(function (r, i) {
      return '<tr><td>' + r.pos + '</td><td>' + r.n + '×</td><td><b>' + esc(r.name) + '</b><small>' + esc(r.data) +
        (r.hs || r.bn ? '<br>' + esc((r.hs + ' ' + r.bn).trim()) : '') + '</small></td><td><input class="fld bom-price" aria-label="List price for item ' + r.pos + '" data-price="' + i + '" inputmode="decimal" maxlength="14" placeholder="–" value="' +
        (r.cents == null ? '' : SQ.money(r.cents)) + '"></td><td class="n">' + SQ.money(r.cents == null ? null : r.cents * r.n) + '</td></tr>';
    }).join('') + '</tbody><tfoot><tr><th colspan="4">Total for priced items</th><td class="n">$' + SQ.money(SQ.total(bom)) + '</td></tr></tfoot></table></div><p class="mut">The unit price applies to every device in the item. You can also change prices on the device itself.</p>' : '<p>No devices yet.</p>') + '</div>';
    h += '<div class="row2"><button class="btn pri" id="lPdf">Export PDF</button><button class="btn dark" id="lWa">Share via WhatsApp</button></div>';
    h += '<div class="box"><h3>Quote with your logo</h3><p class="mut" style="margin:0 0 8px">Use the Business Pack to turn this parts list into a quote with your prices.</p><a class="btn dark" id="lPro" style="text-decoration:none" target="_blank" rel="noopener" href="' + proUrl() + '">Open in Business Pack</a></div>';
    h += '<div class="note"><b>Note:</b> Boardwise Studio helps you plan and document electrical panels. Have a licensed electrician handle electrical work, design to your local code, test the installation, and sign off on it. Module widths (modules) and device specifications are typical values. Check the manufacturer\'s data sheet before you buy. In the US and Canada, residential and commercial wiring follows the NEC (NFPA 70) or the CEC and your local authority having jurisdiction (AHJ). Voltages, wire colors, breaker types and sizes differ from the 230/400 V IEC practice shown here. Check your local code and have a licensed electrician verify any work.</div>';
    $('#liste').innerHTML = h;
    $('#liste').onchange = function (e) {
      if (e.target.hasAttribute('data-price')) updatePrice(e.target, bom[+e.target.dataset.price].ids);
    };
    $('#lPdf').onclick = function () { exportPdf(false); }; $('#lWa').onclick = function () { exportPdf(true); };
  }

  /* ---------- Simulator ---------- */
  var SIMD = window.SQSIM.circuits(), simIdx = 0, simFault = '', S = null, simTimer = null, simRes = null;
  function simStart() { S = new window.SQSIM.Sim(SIMD[simIdx], simFault); simRes = null; }
  function renderSim() {
    if (!S) simStart();
    var d = SIMD[simIdx];
    var h = '<h2>Contactor Simulator</h2><p class="mut">Try the controls, simulate faults, and check the switching sequence.</p>';
    h += '<div class="seg" id="sSeg">' + SIMD.map(function (c, i) { return '<button data-i="' + i + '" class="' + (i === simIdx ? 'on' : '') + '">' + esc(c.name) + '</button>'; }).join('') + '</div>';
    h += '<p>' + esc(d.info) + '</p>';
    h += '<div class="ladder" id="sLad" style="overflow:auto;padding:6px"></div>';
    h += '<div class="lamps" id="sLamps"></div><div id="sWarn"></div>';
    h += '<div class="sim-ctl" id="sCtl">' + d.inputs.map(function (i) { return '<button class="btn" data-k="' + i.k + '" data-kind="' + i.kind + '">' + esc(i.lab) + '</button>'; }).join('') + '</div>';
    h += '<label class="dt" for="sFault">SIMULATE A FAULT</label><select class="fld" id="sFault">' + d.faults.map(function (f) { return '<option value="' + f[0] + '"' + (f[0] === simFault ? ' selected' : '') + '>' + esc(f[1]) + '</option>'; }).join('') + '</select>';
    h += '<div class="row2" style="margin-top:12px"><button class="btn pri" id="sTest">Run automatic check</button><button class="btn" id="sReset">Reset</button></div><div id="sRes"></div>';
    h += '<div class="note"><b>Note:</b> The simulator shows the control logic in a circuit diagram. Have a licensed electrician handle the power circuit, short-circuit protection, and commissioning.</div>';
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
    $('#sRes').innerHTML = '<div class="box"><h3>' + (bad ? bad + ' of ' + r.length + ' checks failed' : 'All ' + r.length + ' checks passed') + '</h3>' + r.map(function (x) { return '<div class="res ' + (x[0] ? 'ok' : 'no') + '"><b>' + (x[0] ? '✓' : '✕') + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
  }
  function simPaint() {
    var d = SIMD[simIdx];
    $('#sLad').innerHTML = window.SQSIM.draw(S);
    $('#sLamps').innerHTML = d.lamps.map(function (l) { return '<div class="lamp ' + (S.q(l.k) ? 'on' : '') + '"><i></i>' + esc(l.lab) + '</div>'; }).join('');
    var w = d.warn ? d.warn(S) : '';
    if (S.fl) w = 'The contactor chatters. Each time it pulls in, it opens its own holding contact and drops out. The cycle then repeats. The holding contact (13/14) must be normally open.';
    $('#sWarn').innerHTML = w ? '<div class="alarm">' + esc(w) + '</div>' : '';
  }

  /* ---------- Wissen ---------- */
  var wTab = 'protokoll';
  function chk(id) { return !!K.chk[id]; }
  function renderWissen() {
    var C = window.SQC, h = '<h2>Jobsite Reference</h2><div class="seg" id="wSeg">' + [['protokoll', 'Troubleshooting guide'], ['fehler', '23 common pitfalls'], ['plan', '90-day plan'], ['ref', 'Quick reference']].map(function (a) { return '<button data-t="' + a[0] + '" class="' + (a[0] === wTab ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>';
    if (wTab === 'protokoll') {
      h += '<p>Find the cause of a fault in 7 steps. Check off each step as you go.</p>';
      C.protokoll.forEach(function (s, i) {
        h += '<div class="step"><h3><i>' + (i + 1) + '</i>' + esc(s.t) + '</h3><div class="bd"><p style="margin:0 0 6px">' + esc(s.d) + '</p>' + s.pts.map(function (p, j) { var id = 'pr' + i + '_' + j; return '<label class="todo' + (chk(id) ? ' done' : '') + '"><input type="checkbox" data-id="' + id + '"' + (chk(id) ? ' checked' : '') + '><span>' + esc(p) + '</span></label>'; }).join('') + '</div></div>';
      });
      h += '<div class="row2"><button class="btn" id="wReset" data-p="pr">Clear checkmarks</button></div>';
    } else if (wTab === 'fehler') {
      h += '<p>23 common troubleshooting pitfalls and how to fix each one.</p>';
      C.fehler.forEach(function (f, i) { h += '<details class="f"><summary><i>' + (i + 1) + '</i>' + esc(f[0]) + '</summary><div><p><b>Why it goes wrong:</b> ' + esc(f[1]) + '</p><p><b>How to fix it:</b> ' + esc(f[2]) + '</p></div></details>'; });
    } else if (wTab === 'plan') {
      var tot = 0, done = 0; C.plan.forEach(function (w, i) { w[1].forEach(function (t, j) { tot++; if (chk('pl' + i + '_' + j)) done++; }); });
      h += '<p>Build in-demand skills with a 90-day plan. Take three small steps each week for 13 weeks. <span class="prog">' + done + ' / ' + tot + ' complete</span></p><div class="meter"><i style="width:' + (done / tot * 100) + '%;background:var(--or)"></i></div>';
      C.plan.forEach(function (w, i) {
        h += '<div class="step"><h3><i>' + (i + 1) + '</i>Week ' + (i + 1) + ': ' + esc(w[0]) + '</h3><div class="bd">' + w[1].map(function (t, j) { var id = 'pl' + i + '_' + j; return '<label class="todo' + (chk(id) ? ' done' : '') + '"><input type="checkbox" data-id="' + id + '"' + (chk(id) ? ' checked' : '') + '><span>' + esc(t) + '</span></label>'; }).join('') + '</div></div>';
      });
      h += '<div class="row2"><button class="btn" id="wReset" data-p="pl">Reset plan</button></div>';
    } else {
      var N = SQ.allVariants().length;
      h += '<div class="box"><h3>Typical wire colors in the diagram</h3>' + C.farben.map(function (f) { return '<div class="sw"><i style="background:' + (f[0] === 'PE' ? 'repeating-linear-gradient(45deg,#E9C500 0 6px,#1E9B49 6px 12px)' : f[2]) + '"></i><b style="width:30px">' + f[0] + '</b><span>' + f[1] + ' · ' + f[3] + '</span></div>'; }).join('') + '</div>';
      h += '<div class="box"><h3>Typical planning values for copper conductors</h3><table><tbody>' + C.quer.map(function (q) { return '<tr><td class="n">' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join('') + '</tbody></table><p class="mut" style="font-size:12.5px">Check how the cable will be installed. Have a licensed electrician determine ampacity and voltage drop based on the installation method, cable grouping, ambient temperature, and run length (IEC 60364-5-52). Check your local code.</p></div>';
      h += '<div class="box"><h3>Example device series</h3><table><tbody>' + C.serien.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table><p>Use the manufacturer\'s data sheet to select the right model. The library uses generic devices for planning.</p></div>';
      h += '<div class="box"><h3>Standards at a glance</h3><table><tbody>' + C.normen.map(function (n) { return '<tr><td class="n" style="width:42%;white-space:normal">' + esc(n[0]) + '</td><td>' + esc(n[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      h += '<div class="box"><h3>Device library</h3><p>The device library contains <b>' + N + ' device variants</b> across ' + Object.keys(FAM).length + ' families (protection, control, metering, automation, and terminals). Entries list pole count, rated current, trip curve, and width in TE. Enter the manufacturer and part number for each device. Both appear in the parts list and PDF.</p></div>';
    }
    h += '<p class="foot">These technical notes provide guidance for licensed electricians. Follow applicable standards, manufacturer specifications, and your company\'s requirements. Have a licensed electrician handle the work.</p>';
    $('#wissen').innerHTML = h;
  }

  /* ---------- Projekte und Daten ---------- */
  function openModal(html, bind) { var m = $('#modal'); $('#sheet').innerHTML = html; m.hidden = false; if (bind) bind($('#sheet')); }
  function closeModal() { $('#modal').hidden = true; }
  function projList() {
    var ids = Object.keys(DB.projects).sort(function (a, b) { return (DB.projects[b].updated || 0) - (DB.projects[a].updated || 0); });
    var h = '<h2>Projects</h2><div class="plist">' + ids.map(function (id) { var p = DB.projects[id], u = SQ.usage(p); return '<button class="pitem' + (id === DB.cur ? ' on' : '') + '" data-id="' + id + '"><span style="flex:1;min-width:0"><b>' + esc(p.meta.objekt || 'Project') + '</b><small>' + esc(p.meta.kunde || 'No customer specified') + ' · ' + p.items.length + ' devices · ' + u.pct + ' %</small></span></button>'; }).join('') + '</div>';
    h += '<div class="grp dt" style="margin-top:12px">NEW PROJECT</div><div class="two"><div><label>Rows</label><select class="fld" id="nR">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === 2 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Width (TE per row)</label><select class="fld" id="nT">' + [12, 18, 24, 36].map(function (n) { return '<option' + (n === 24 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="row2" style="margin-top:12px"><button class="btn pri" id="pNew">Blank project</button><button class="btn" id="pSample">Sample single-family home</button></div><div class="row2" style="margin-top:8px"><button class="btn dark" id="pClose">Done</button></div>';
    h += '<p class="mut" style="font-size:12.5px">Your projects are saved on this device' + (memOnly ? ' (browser storage is blocked, so you\'ll lose your changes when you close the app)' : '') + '.</p>';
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
    var m = P.meta, h = '<h2>' + (isNew ? 'Project details' : 'Edit project details') + '</h2><p class="mut" style="margin:0">Project details for planning and PDF export.</p>';
    h += '<label>Site / project</label><input class="fld" id="mO" maxlength="48" value="' + esc(m.objekt) + '">';
    h += '<div class="two"><div><label>Customer</label><input class="fld" id="mK" maxlength="40" value="' + esc(m.kunde) + '"></div><div><label>Prepared by</label><input class="fld" id="mB" maxlength="40" value="' + esc(m.bearbeiter) + '"></div></div>';
    h += '<label>Address</label><input class="fld" id="mA" maxlength="60" value="' + esc(m.adresse) + '">';
    h += '<div class="two"><div><label>Grounding system</label><select class="fld" id="mN">' + ['TN-C-S', 'TN-S', 'TT'].concat(SQ.network(P) === 'TN-C' ? ['TN-C'] : []).map(function (n) { return '<option value="' + n + '"' + (n === SQ.network(P) ? ' selected' : '') + '>' + SQ.netLabel(n) + '</option>'; }).join('') + '</select></div><div><label>Date</label><input class="fld" type="date" id="mD" value="' + esc(m.datum) + '"></div></div>';
    h += '<label for="mC">Supply type</label><select class="fld" id="mC"><option value="dreiphasig">THREE-PHASE (L1, L2, L3, N, PE)</option><option value="einphasig"' + (SQ.mono(P) ? ' selected' : '') + '>SINGLE-PHASE (L1, N, PE)</option></select>';
    h += '<label for="mLarge">PDF label layout</label><select class="fld" id="mLarge"><option value="large">Large · one sheet per row, up to five outgoing circuits per sheet</option><option value="compact"' + (m.largeLabels === false ? ' selected' : '') + '>Compact · full panel view</option></select>';
    h += '<div class="two"><div><label>Rows</label><select class="fld" id="mR">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === P.rails ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Width (TE per row)</label><select class="fld" id="mT">' + [12, 18, 24, 36].map(function (n) { return '<option' + (n === P.te ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="row2" style="margin-top:14px"><button class="btn pri" id="mOk">Save</button><button class="btn" id="mDup">Duplicate</button><button class="btn bad" id="mDel">Delete</button></div>';
    openModal(h, function (sh) {
      sh.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.id === 'mOk') {
          var nr = +$('#mR').value, nt = +$('#mT').value;
          var bad = P.items.some(function (i) { return i.r >= nr || i.x + SQ.itemW(i) > nt; });
          if (bad) { toast('Some devices fall outside the new panel dimensions. Move them first.'); return; }
          commit(function () { P.meta = { objekt: $('#mO').value.trim() || 'Project', kunde: $('#mK').value.trim(), bearbeiter: $('#mB').value.trim(), adresse: $('#mA').value.trim(), netz: $('#mN').value, anschluss: $('#mC').value, largeLabels: $('#mLarge').value === 'large', datum: $('#mD').value }; if (SQ.mono(P)) P.items.forEach(function (it) { if (SQ.isSinglePh(it)) it.ph = 'L1'; }); P.rails = nr; P.te = nt; zoom = 0; });
          closeModal();
        } else if (b.id === 'mDup') { var c = JSON.parse(JSON.stringify(P)); c.id = 'p' + Date.now().toString(36); c.meta.objekt += ' (copy)'; c.updated = Date.now(); setP(c); hist = []; redo = []; sel = null; save(); closeModal(); renderAll(); toast('Project duplicated.'); }
        else if (b.id === 'mDel') {
          if (!confirm('Delete this project?')) return;
          delete DB.projects[P.id]; var ids = Object.keys(DB.projects);
          if (ids.length) setP(DB.projects[ids[0]]); else { var s = SQ.newProject(); setP(s); }
          hist = []; redo = []; sel = null; zoom = 0; save(); closeModal(); renderAll();
        }
      };
    });
  }
  function welcome() {
    openModal('<h2>Welcome to Boardwise Studio</h2><p>Build your breaker panel. Tap a device to add it, or drag it into place. You can view the panel layout, single-line diagram, and bill of materials, then export a PDF.</p><div class="note"><b>Important:</b> Boardwise Studio helps you plan and document your panel. A licensed electrician is responsible for the design, testing, and final acceptance under your local code. In the US and Canada, residential and commercial wiring follows the NEC (NFPA 70) or the CEC and your local authority having jurisdiction (AHJ). Voltages, wire colors, breaker types and sizes differ from the 230/400 V IEC practice shown here. Check your local code and have a licensed electrician verify any work.</div><p class="mut" style="font-size:13.5px">A sample project for a single-family home is already open. All projects stay on your device.</p><div class="row2"><button class="btn pri" id="wOk">Get started</button></div>', function (sh) { sh.onclick = function (e) { if (e.target.id === 'wOk') { DB.seen = true; save(); closeModal(); } }; });
  }

  /* ---------- Export ---------- */
  var busy = false;
  function slug(s) { return String(s || 'Project').replace(/[^A-Za-z0-9äöüÄÖÜß]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'Project'; }
  function exportPdf(share) {
    if (busy) return; busy = true;
    if (!P.items.length) { toast('This project is still empty.'); busy = false; return; }
    toast('Creating PDF …');
    var pages = R.pdfPages(P), name = 'Panel_' + slug(P.meta.objekt) + '.pdf';
    window.SQPDF.make(pages, P.meta.objekt, function (i, n) { toast('Creating PDF … Page ' + i + ' of ' + n); }).then(function (blob) {
      busy = false;
      var file = null; try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) { }
      if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: P.meta.objekt, text: 'Electrical panel: ' + P.meta.objekt }).catch(function () { }); toast('Sharing options opened.'); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast(pages.length + ' pages · ' + Math.round(blob.size / 1024) + ' KB');
      window.__lastPdf = { name: name, size: blob.size, pages: pages.length };
      if (share) setTimeout(function () { window.open('https://wa.me/?text=' + encodeURIComponent('Electrical panel ' + P.meta.objekt + ' (PDF attached)'), '_blank', 'noopener'); }, 600);
    }).catch(function (e) { busy = false; toast('PDF error: ' + e.message); });
  }

  /* ---------- Steuerung ---------- */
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
    $('#cats').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; renderTray(); };
    var qt; $('#q').oninput = function (e) { clearTimeout(qt); qt = setTimeout(function () { query = e.target.value; renderTray(); }, 120); };
    $('#tabs').onclick = function (e) { var b = e.target.closest('button'); if (b) setView(b.dataset.v); };
    $('#zIn').onclick = function () { zoom = Math.min(3, zoom * 1.2); renderCanvas(); };
    $('#zOut').onclick = function () { zoom = Math.max(0.5, zoom / 1.2); renderCanvas(); };
    $('#zFit').onclick = fitZoom;
    $('#undo').onclick = undo; $('#redo').onclick = redoFn;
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
    if (['plan', 'liste', 'sim', 'wissen'].indexOf(h) >= 0) setView(h);
    if (!DB.seen) welcome();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(function () { });
    window.__sq = { get P() { return P; }, SQ: SQ };
  }
  init();
})();
