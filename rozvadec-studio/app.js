/* Elosztó Studio. Interfaz, edición del tablero, proyectos y exportación. */
(function () {
  'use strict';
  var SQ = window.SQ, R = window.SQR, FAM = SQ.FAM, TE = SQ.TE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = R.esc;
  var KEY = 'rozv.cz.v1', KKEY = 'rozv.cz.guides.v1';

  /* ---------- Almacenamiento ---------- */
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

  /* ---------- Estado ---------- */
  var hist = [], redo = [], sel = null, zoom = 0, cat = 'all', query = '', lastRail = 0, view = 'schrank', fitW = 0;
  function snap() { return JSON.stringify(P); }
  function setP(obj) { P = obj; DB.projects[P.id] = P; DB.cur = P.id; }
  function commit(fn) { hist.push(snap()); if (hist.length > 80) hist.shift(); redo = []; fn(); P.updated = Date.now(); save(); renderAll(); }
  function undo() { if (!hist.length) return; redo.push(snap()); setP(JSON.parse(hist.pop())); sel = P.items.some(function (i) { return i.id === sel; }) ? sel : null; save(); renderAll(); }
  function redoFn() { if (!redo.length) return; hist.push(snap()); setP(JSON.parse(redo.pop())); save(); renderAll(); }
  var toastT;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600); }
  var byId = function (id) { return P.items.filter(function (i) { return i.id === id; })[0]; };

  /* ---------- Encabezado ---------- */
  function renderHead() {
    var u = SQ.usage(P);
    $('#projTitle').textContent = P.meta.objekt || 'Projekt';
    $('#projSub').textContent = (P.meta.kunde ? P.meta.kunde + ' · ' : '') + u.used + '/' + u.cap + ' modulů obsazeno';
  }

  /* ---------- Catálogo de equipos ---------- */
  function renderTray() {
    var cs = $('#cats');
    cs.innerHTML = SQ.CATS.map(function (c) { return '<button data-c="' + c.id + '" class="' + (c.id === cat ? 'on' : '') + '">' + c.label + '</button>'; }).join('');
    var res = SQ.search(query, cat), total = SQ.allVariants().length;
    var count;
    if (query.trim()) {
      count = 'Zobrazené výsledky: ' + res.length + ' · V katalogu je celkem ' + total + ' variant';
    } else if (cat === 'all') {
      count = 'Běžné přístroje · Hledej mezi ' + total + ' variantami v katalogu';
    } else {
      var n = SQ.allVariants().filter(function (v) { return v.cat === cat; }).length;
      count = (n > res.length ? 'Zobrazeno prvních ' + res.length + ' variant (celkem ' + n + ')' : n + ' variant') + ' · Piš a filtruj';
    }
    $('#qcount').textContent = count;
    var cd = $('#cards');
    window.__res = res;
    cd.innerHTML = res.map(function (v, i) { return '<div class="card" role="button" tabindex="0" data-i="' + i + '"><b>' + esc(v.name) + '</b><small>' + esc(v.data.split(', ').slice(-2).join(', ')) + '</small><span class="te">' + v.w + ' mod. · ' + SQ.nz(v.w * TE) + ' mm</span></div>'; }).join('') || '<div class="mut" style="grid-column:1/-1;padding:10px">Žádné výsledky. Zkus „B16“, „chránič 30 mA“ nebo „stykač“.</div>';
  }

  /* ---------- Dibujo del gabinete ---------- */
  function renderCanvas() {
    var cv = $('#canvas'), D = R.dims(P);
    if (!zoom) zoom = Math.max(1.15, Math.min(2.2, (cv.clientWidth - 28) / D.W));
    $('#cab').innerHTML = R.cabinetSVG(P, { zoom: zoom, sel: sel, slots: false });
    var u = SQ.usage(P);
    $('#hint').textContent = P.items.length ? '' : 'Rozvodnice je prázdná. Přidej obvod: klepni na přístroj nebo ho přetáhni na DIN lištu.';
    $('#undo').disabled = !hist.length; $('#redo').disabled = !redo.length;
  }
  function fitZoom() { var cv = $('#canvas'), D = R.dims(P); zoom = Math.max(0.5, Math.min(3, (cv.clientWidth - 28) / D.W)); renderCanvas(); }

  /* ---------- Panel de propiedades ---------- */
  var LBL = { poles: 'Póly', ch: 'Charakt.', In: 'Jmenovitý proud In (A)', mA: 'Citlivost (mA)', rt: 'Typ chrániče', 'var': 'Verze', coil: 'Napětí cívky', rng: 'Rozsah nastavení (A)', A: 'Výstupní proud (A)', color: 'Název barvy', TE: 'Šířka (moduly)' };
  function renderInsp() {
    var el = $('#insp'), it = sel && byId(sel);
    document.body.classList.toggle('sel', !!it);
    if (!it) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false; el.dataset.sel = it.id;
    var f = FAM[it.t], sp = SQ.spec(it.t, it.p), des = SQ.designators(P)[it.id] || '';
    var I = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
    var h = '<div class="row" style="margin-top:0"><div style="flex:1;min-width:0"><div class="dt">' + esc(des) + ' · ' + sp.w + ' mod. · ' + (it.r + 1) + '. řada' + '</div><h3>' + esc(sp.name) + '</h3></div><button class="btn sm dark" id="iOk">Hotovo</button></div>';
    h += '<div class="tools"><button class="ib" id="iL" aria-label="O jeden modul doleva">' + I('M15 5l-7 7 7 7') + '</button><button class="ib" id="iRr" aria-label="O jeden modul doprava">' + I('M9 5l7 7-7 7') + '</button><button class="ib" id="iU" aria-label="O řadu výš">' + I('M5 15l7-7 7 7') + '</button><button class="ib" id="iD" aria-label="O řadu níž">' + I('M5 9l7 7 7-7') + '</button><span class="sp"></span><button class="ib" id="iDup" aria-label="Kopírovat">' + I('M8 8h11v11H8zM5 15V5h10') + '</button><button class="ib bad" id="iDel" aria-label="Smazat">' + I('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13') + '</button></div>';
    h += '<div class="grp">Popisek</div><input class="fld" id="iLab" maxlength="40" placeholder="Například varná deska nebo zásuvky v kuchyni" value="' + esc(it.lab) + '">';
    Object.keys(f.opts).forEach(function (k) {
      var vals = f.opts[k];
      if (it.t === 'sch' && k === 'In') vals = vals.filter(function (v) { return f.valid(Object.assign({}, it.p, { In: v })); });
      h += '<div class="grp">' + (LBL[k] || k) + '</div><div class="opts" data-k="' + k + '">' + vals.map(function (v) { return '<button data-v="' + esc(v) + '" class="' + (String(it.p[k]) === String(v) ? 'on' : '') + '">' + esc(SQ.optionLabel(v)) + '</button>'; }).join('') + '</div>';
    });
    if (SQ.isSinglePh(it) && !SQ.isMono(P)) h += '<div class="grp">Fázový vodič (barva vodiče)</div><div class="opts" data-k="ph">' + ['L1', 'L2', 'L3'].map(function (v, i) { return '<button class="ph' + (i + 1) + (it.ph === v ? ' on' : '') + '" data-v="' + v + '">' + v + ' ' + ['hnědá', 'černá', 'šedá'][i] + '</button>'; }).join('') + '</div>';
    h += '<div class="grp">Výrobce a typové číslo pro seznam materiálu a PDF</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input class="fld" id="iHs" maxlength="24" placeholder="Výrobce" value="' + esc(it.hs) + '"><input class="fld" id="iBn" maxlength="28" placeholder="Typové číslo" value="' + esc(it.bn) + '"></div>';
    el.innerHTML = h;
  }
  function moveItem(it, r, x) { if (SQ.fits(P, r, x, SQ.itemW(it), it.id)) { commit(function () { it.r = r; it.x = x; }); lastRail = r; return true; } toast('Tady není místo.'); return false; }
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
        if (it.t === 'sch' && !FAM.sch.valid(np)) np.In = (np['var'] === 'Výkonový stykač 3P' ? 18 : 25);
        var w = FAM[it.t].w(np);
        if (!SQ.fits(P, it.r, it.x, w, it.id)) { toast('Sem se nevejde. Potřebné místo: ' + w + ' mod.'); return; }
        commit(function () { it.p = np; }); return;
      }
      var id = b.id;
      if (id === 'iClose' || id === 'iOk') { sel = null; renderAll(); }
      else if (id === 'iDel') { commit(function () { P.items = P.items.filter(function (o) { return o.id !== it.id; }); sel = null; }); }
      else if (id === 'iDup') { var w2 = SQ.itemW(it), pos = SQ.fits(P, it.r, it.x + w2, w2) ? { r: it.r, x: it.x + w2 } : SQ.firstFree(P, w2, it.r); if (!pos) { toast('Nezbývá žádné volné místo.'); return; } commit(function () { var n = SQ.addItem(P, it.t, it.p, pos.r, pos.x); n.ph = it.ph; n.lab = it.lab; n.hs = it.hs; n.bn = it.bn; sel = n.id; }); }
      else if (id === 'iL') moveItem(it, it.r, it.x - 1);
      else if (id === 'iRr') moveItem(it, it.r, it.x + 1);
      else if (id === 'iU') moveItem(it, it.r - 1, it.x);
      else if (id === 'iD') moveItem(it, it.r + 1, it.x);
    });
    el.addEventListener('input', function (e) {
      var it = sel && byId(sel); if (!it) return;
      if (e.target.id === 'iLab') it.lab = e.target.value; else if (e.target.id === 'iHs') it.hs = e.target.value; else if (e.target.id === 'iBn') it.bn = e.target.value; else return;
      clearTimeout(inspEvents.t); inspEvents.t = setTimeout(function () { hist.push(snap()); save(); renderCanvas(); renderHead(); if (view !== 'schrank') renderView(); }, 350);
    });
  }

  /* ---------- Inserción y arrastre ---------- */
  function quickAdd(spec) {
    var w = spec.w, pos = null, ref = sel && byId(sel);
    if (ref && SQ.fits(P, ref.r, ref.x + SQ.itemW(ref), w)) pos = { r: ref.r, x: ref.x + SQ.itemW(ref) };
    if (!pos) {
      // al final de la última fila utilizada
      for (var rr = 0; rr < P.rails && !pos; rr++) {
        var r = (lastRail + rr) % P.rails, end = 0;
        P.items.forEach(function (o) { if (o.r === r) end = Math.max(end, o.x + SQ.itemW(o)); });
        if (SQ.fits(P, r, end, w)) pos = { r: r, x: end };
      }
    }
    if (!pos) pos = SQ.firstFree(P, w, lastRail);
    if (!pos) { toast('Nezbývá místo. V údajích projektu zvyš počet řad nebo jejich šířku.'); return; }
    var nid;
    commit(function () { var it = SQ.addItem(P, spec.type, spec.p, pos.r, pos.x); nid = it.id; lastRail = pos.r; });
    toast(spec.name + ' – přidáno (' + (pos.r + 1) + '. sor)');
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
    var x = Math.round((pt.x - D.L0) / TE - w / 2); x = Math.max(0, Math.min(P.te - w, x));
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
      } else if (pt.inside) toast('Tady není místo.');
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

  /* ---------- Vistas ---------- */
  function renderPlan() { $('#sld').innerHTML = R.sldAll(P, 1).svg; }
  function renderListe() {
    var u = SQ.usage(P), bom = SQ.bom(P), ch = SQ.checks(P), pl = SQ.phaseLoad(P), mx = Math.max(1, pl.L1, pl.L2, pl.L3);
    var h = '<h2>Seznam materiálu a kontrola</h2><p class="mut">' + esc(P.meta.objekt) + (P.meta.kunde ? ' · ' + esc(P.meta.kunde) : '') + '</p>';
    h += '<div class="box"><h3>Obsazenost</h3><div class="meter"><i style="width:' + u.pct + '%"></i></div><p style="margin:6px 0 0"><b>' + u.used + '</b> / ' + u.cap + ' obsazeno (' + u.pct + '%), <b>' + u.free + '</b> volných · ' + P.items.length + ' přístrojů</p></div>';
    h += '<div class="box"><h3>' + (SQ.isMono(P) ? 'Celková zátěž' : 'Zátěž po fázích') + '</h3><p class="mut" style="margin:0 0 6px;font-size:13px">Součet jmenovitých proudů jednofázových obvodů je jen orientační. Skutečná zátěž závisí na tom, které spotřebiče zrovna běží.</p>' + [['L1', '#7A4A21'], ['L2', '#1A1A1A'], ['L3', '#8E939B']].slice(0, SQ.isMono(P) ? 1 : 3).map(function (a) { return '<div class="ph"><span style="color:' + a[1] + '">' + (SQ.isMono(P) ? 'L' : a[0]) + '</span><div class="meter" style="--c:' + a[1] + '"><i style="width:' + (pl[a[0]] / mx * 100) + '%"></i></div><span>' + pl[a[0]] + ' A</span></div>'; }).join('') + '</div>';
    h += '<div class="box"><h3>Poznámky</h3>' + ch.map(function (c) { return '<div class="chk ' + (c.lvl === 'warn' ? 'warn' : c.lvl === 'ok' ? 'ok' : '') + '"><div><b>' + esc(c.t) + '</b>' + esc(c.d) + '</div></div>'; }).join('') + '<p class="mut" style="font-size:12.5px">Tyto poznámky vycházejí ze zadaných údajů. Dimenzování a zkoušky instalace patří elektrikáři s příslušnou odbornou způsobilostí.</p></div>';
    h += '<div class="box"><h3>Seznam materiálu (' + bom.reduce(function (a, r) { return a + r.n; }, 0) + ' ks)</h3>' + (bom.length ? '<table><thead><tr><th>Položka</th><th>Ks</th><th>Název</th></tr></thead><tbody>' + bom.map(function (r) { return '<tr><td class="n">' + r.pos + '</td><td class="n">' + r.n + '×</td><td><b>' + esc(r.name) + '</b><small>' + esc(r.data) + (r.hs || r.bn ? '<br>' + esc((r.hs + ' ' + r.bn).trim()) : '') + '</small></td></tr>'; }).join('') + '</tbody></table>' : '<p class="mut">Zatím tu nejsou žádné přístroje.</p>') + '</div>';
    h += '<div class="row2"><button class="btn pri" id="lPdf">Exportuj PDF</button><button class="btn dark" id="lWa">Sdílej přes WhatsApp</button></div>';
    h += '<div class="note"><b>Důležité</b> Rozváděč Studio ti pomáhá navrhnout a zdokumentovat projekt. Nech si ho zkontrolovat elektrikářem s příslušnou odbornou způsobilostí. Pro dimenzování, zkoušky a uvedení do provozu je nutné uplatnit soubor ČSN 33 2000 (HD 60364), nařízení vlády č. 194/2022 Sb. a pět zlatých pravidel bezpečnosti. Platné znění si ověř s revizním technikem. Šířky v modulech a údaje v katalogu jsou orientační. Před nákupem zkontroluj technický list.</div>';
    $('#liste').innerHTML = h;
    $('#lPdf').onclick = function () { exportPdf(false); }; $('#lWa').onclick = function () { exportPdf(true); };
  }

  /* ---------- Simulador ---------- */
  var SIMD = window.SQSIM.circuits(), simIdx = 0, simFault = '', S = null, simTimer = null, simRes = null;
  function simStart() { S = new window.SQSIM.Sim(SIMD[simIdx], simFault); simRes = null; }
  function renderSim() {
    if (!S) simStart();
    var d = SIMD[simIdx];
    var h = '<h2>Simulátor stykačů</h2><p class="mut">Ovládej obvod v reálném čase, simuluj závady a spusť automatické testy, než začneš zapojovat na stavbě.</p>';
    h += '<div class="seg" id="sSeg">' + SIMD.map(function (c, i) { return '<button data-i="' + i + '" class="' + (i === simIdx ? 'on' : '') + '">' + esc(c.name) + '</button>'; }).join('') + '</div>';
    h += '<p>' + esc(d.info) + '</p>';
    h += '<div class="ladder" id="sLad" style="overflow:auto;padding:6px"></div>';
    h += '<div class="lamps" id="sLamps"></div><div id="sWarn"></div>';
    h += '<div class="sim-ctl" id="sCtl">' + d.inputs.map(function (i) { return '<button class="btn" data-k="' + i.k + '" data-kind="' + i.kind + '">' + esc(i.lab) + '</button>'; }).join('') + '</div>';
    h += '<label class="dt" for="sFault">SIMULUJ ZÁVADU</label><select class="fld" id="sFault">' + d.faults.map(function (f) { return '<option value="' + f[0] + '"' + (f[0] === simFault ? ' selected' : '') + '>' + esc(f[1]) + '</option>'; }).join('') + '</select>';
    h += '<div class="row2" style="margin-top:12px"><button class="btn pri" id="sTest">Spusť testy</button><button class="btn" id="sReset">Restartuj</button></div><div id="sRes"></div>';
    h += '<div class="note"><b>Důležité</b> Simulátor ukazuje funkci ovládacího obvodu. Silový obvod, ochrana před zkratem a uvedení do provozu vyžadují elektrikáře s příslušnou odbornou způsobilostí.</div>';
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
    $('#sRes').innerHTML = '<div class="box"><h3>' + (bad ? r.length + ' testů, z toho ' + bad + ' neúspěšných' : 'Úspěšné testy (' + r.length + ')') + '</h3>' + r.map(function (x) { return '<div class="res ' + (x[0] ? 'ok' : 'no') + '"><b>' + (x[0] ? '✓' : '✕') + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
  }
  function simPaint() {
    var d = SIMD[simIdx];
    $('#sLad').innerHTML = window.SQSIM.draw(S);
    $('#sLamps').innerHTML = d.lamps.map(function (l) { return '<div class="lamp ' + (S.q(l.k) ? 'on' : '') + '"><i></i>' + esc(l.lab) + '</div>'; }).join('');
    var w = d.warn ? d.warn(S) : '';
    if (S.fl) w = 'Stykač sepne, rozpojí svůj vlastní přídržný kontakt a odpadne. Cyklus se opakuje. Pro samodržení použij spínací kontakt NO (13/14).';
    $('#sWarn').innerHTML = w ? '<div class="alarm">' + esc(w) + '</div>' : '';
  }

  /* ---------- Guías ---------- */
  var wTab = 'protokoll';
  function chk(id) { return !!K.chk[id]; }
  function renderWissen() {
    var C = window.SQC, h = '<h2>Návody na stavbu</h2><div class="seg" id="wSeg">' + [['protokoll', 'Hledání závad'], ['fehler', '23 častých chyb'], ['plan', 'Plán na 90 dní'], ['ref', 'Reference'], ['cert', 'Certifikát']].map(function (a) { return '<button data-t="' + a[0] + '" class="' + (a[0] === wTab ? 'on' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>';
    if (wTab === 'protokoll') {
      h += '<p>Najdi příčinu závady v 7 krocích. Odškrtávej, co už máš zkontrolované.</p>';
      C.protokoll.forEach(function (s, i) {
        h += '<div class="step"><h3><i>' + (i + 1) + '</i>' + esc(s.t) + '</h3><div class="bd"><p style="margin:0 0 6px">' + esc(s.d) + '</p>' + s.pts.map(function (p, j) { var id = 'pr' + i + '_' + j; return '<label class="todo' + (chk(id) ? ' done' : '') + '"><input type="checkbox" data-id="' + id + '"' + (chk(id) ? ' checked' : '') + '><span>' + esc(p) + '</span></label>'; }).join('') + '</div></div>';
      });
      h += '<div class="row2"><button class="btn" id="wReset" data-p="pr">Smaž zaškrtnutí</button></div>';
    } else if (wTab === 'fehler') {
      h += '<p>Projdi těchto 23 chyb při diagnostice a jak je napravit.</p>';
      C.fehler.forEach(function (f, i) { h += '<details class="f"><summary><i>' + (i + 1) + '</i>' + esc(f[0]) + '</summary><div><p><b>Co se děje:</b> ' + esc(f[1]) + '</p><p><b>Řešení:</b> ' + esc(f[2]) + '</p></div></details>'; });
    } else if (wTab === 'plan') {
      var tot = 0, done = 0; C.plan.forEach(function (w, i) { w[1].forEach(function (t, j) { tot++; if (chk('pl' + i + '_' + j)) done++; }); });
      h += '<p>Rozvíjej svou praxi 90 dní. Splň tři úkoly týdně po dobu 13 týdnů. <span class="prog">' + done + ' / ' + tot + ' splněných úkolů</span></p><div class="meter"><i style="width:' + (done / tot * 100) + '%;background:var(--or)"></i></div>';
      C.plan.forEach(function (w, i) {
        h += '<div class="step"><h3><i>' + (i + 1) + '.</i> týden · ' + esc(w[0]) + '</h3><div class="bd">' + w[1].map(function (t, j) { var id = 'pl' + i + '_' + j; return '<label class="todo' + (chk(id) ? ' done' : '') + '"><input type="checkbox" data-id="' + id + '"' + (chk(id) ? ' checked' : '') + '><span>' + esc(t) + '</span></label>'; }).join('') + '</div></div>';
      });
      h += '<div class="row2"><button class="btn" id="wReset" data-p="pl">Restartuj plán</button></div>';
    } else if (wTab === 'cert') {
      h += '<div class="box"><h3>Potvrzení o absolvování</h3><p>Napiš své jméno a stáhni si potvrzení v PDF. Potvrzení o absolvování není úřední osvědčení.</p><label class="grp" for="cName">Tvoje celé jméno</label><input class="fld" id="cName" maxlength="48" placeholder="Jméno a příjmení" value="' + esc(K.certName || '') + '"><div class="row2" style="margin-top:12px"><button class="btn pri" id="cPdf">Stáhnout potvrzení (PDF)</button></div></div>';
    } else {
      var N = SQ.allVariants().length;
      h += '<div class="box"><h3>Barvy vodičů</h3>' + C.farben.map(function (f) { return '<div class="sw"><i style="background:' + (f[0] === 'PE' ? 'repeating-linear-gradient(45deg,#E9C500 0 6px,#1E9B49 6px 12px)' : f[2]) + '"></i><b style="width:30px">' + f[0] + '</b><span>' + f[1] + ' · ' + f[3] + '</span></div>'; }).join('') + '</div>';
      h += '<div class="box"><h3>Referenční průřezy (měď, způsob uložení B2)</h3><table><tbody>' + C.quer.map(function (q) { return '<tr><td class="n">' + q[0] + '</td><td>' + q[1] + '</td></tr>'; }).join('') + '</tbody></table><p class="mut" style="font-size:12.5px">Tyto hodnoty jsou orientační. Dimenzování vodičů nech na elektrikáři s příslušnou odbornou způsobilostí podle souboru ČSN 33 2000 (HD 60364), s ohledem na dovolené zatížení, seskupení, teplotu, délku a úbytek napětí. Platné znění si ověř s revizním technikem.</p></div>';
      h += '<div class="box"><h3>Normy a reference</h3><table><tbody>' + C.normen.map(function (n) { return '<tr><td class="n" style="width:42%;white-space:normal">' + esc(n[0]) + '</td><td>' + esc(n[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      h += '<div class="box"><h3>Katalog přístrojů</h3><p>Katalog nabízí <b>' + N + ' variant</b> v ' + Object.keys(FAM).length + ' skupinách přístrojů. Pět kategorií: ochrana, ovládání, měření, automatizace a svorky. Můžeš si prohlédnout počet pólů, jmenovitý proud, charakteristiku a šířku v modulech. Zadej výrobce a typové číslo přístrojů, ať se objeví v seznamu materiálu a v PDF.</p></div>';
    }
    h += '<p class="foot">Tyto poznámky slouží jako reference. Řiď se souborem ČSN 33 2000 (HD 60364), technickými listy výrobců a postupy své firmy. Projekt si nech zkontrolovat elektrikářem s příslušnou odbornou způsobilostí.</p>';
    $('#wissen').innerHTML = h;
  }

  function certSVG(name) {
    var t = function (s, y, fs, w, c) { return '<text x="148.5" y="' + y + '" font-size="' + fs + '" font-family="Arial,Helvetica,sans-serif" font-weight="' + (w || 400) + '" fill="' + (c || '#111') + '" text-anchor="middle">' + R.esc(s) + '</text>'; };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="1754" height="1240"><rect width="297" height="210" fill="#fff"/><rect x="10" y="10" width="277" height="190" fill="none" stroke="#E8590C" stroke-width="2"/><rect x="14" y="14" width="269" height="182" fill="none" stroke="#10151C" stroke-width=".5"/>' +
      t('ROZVÁDĚČ STUDIO', 40, 6, 700, '#E8590C') + t('POTVRZENÍ O ABSOLVOVÁNÍ', 62, 13, 700) + t('Toto potvrzení získává', 84, 5, 400, '#5b6270') + t(name, 106, 11, 700) +
      '<line x1="73" y1="113" x2="224" y2="113" stroke="#111" stroke-width=".4"/>' + t('za práci s aplikací Rozváděč Studio a jejími pěti bonusy:', 128, 4.6) +
      t('simulátor stykačů, knihovna přístrojů, hledání poruch, 23 častých chyb a plán na 90 dní.', 137, 4.6) + t('Datum: ' + SQ.formatDate(todayISO()), 160, 5, 700) +
      t('Nejde o úřední osvědčení ani o doklad o odborné způsobilosti v elektrotechnice.', 184, 3.8, 400, '#5b6270') + '</svg>';
  }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function certPdf() {
    var name = ($('#cName').value || '').trim();
    if (!name) { toast('Nejdřív napiš své jméno.'); $('#cName').focus(); return; }
    K.certName = name; saveK(); toast('Generuji PDF…');
    var file = 'Potvrzeni_' + slug(name) + '.pdf';
    window.SQPDF.make([certSVG(name)], 'Potvrzení o absolvování').then(function (blob) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      window.__lastCert = { name: file, size: blob.size }; toast('Potvrzení je stažené.');
    }).catch(function (e) { toast('Chyba při generování PDF: ' + e.message); });
  }

  /* ---------- Proyectos y datos ---------- */
  function openModal(html, bind) { var m = $('#modal'); $('#sheet').innerHTML = html; m.hidden = false; if (bind) bind($('#sheet')); }
  function closeModal() { $('#modal').hidden = true; }
  function projList() {
    var ids = Object.keys(DB.projects).sort(function (a, b) { return (DB.projects[b].updated || 0) - (DB.projects[a].updated || 0); });
    var h = '<h2>Projekty</h2><div class="plist">' + ids.map(function (id) { var p = DB.projects[id], u = SQ.usage(p); return '<button class="pitem' + (id === DB.cur ? ' on' : '') + '" data-id="' + id + '"><span style="flex:1;min-width:0"><b>' + esc(p.meta.objekt || 'Projekt') + '</b><small>' + esc(p.meta.kunde || 'bez zákazníka') + ' · ' + p.items.length + ' přístr. · ' + u.pct + '%</small></span></button>'; }).join('') + '</div>';
    h += '<div class="grp dt" style="margin-top:12px">NOVÝ PROJEKT</div><div class="two"><div><label>Řady</label><select class="fld" id="nR">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === 2 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Počet modulů na řadu</label><select class="fld" id="nT">' + [12, 18, 24, 36].map(function (n) { return '<option' + (n === 24 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="row2" style="margin-top:12px"><button class="btn pri" id="pNew">Založit prázdný projekt</button><button class="btn" id="pSample">Otevřít vzorový projekt</button></div><div class="row2" style="margin-top:8px"><button class="btn dark" id="pClose">Hotovo</button></div>';
    h += '<p class="mut" style="font-size:12.5px">' + (memOnly ? 'Prohlížeč zablokoval ukládání. Po zavření o změny přijdeš.' : 'Tvoje projekty ukládá prohlížeč v tomto zařízení.') + '</p>';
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
    var m = P.meta, h = '<h2>' + (isNew ? 'Údaje o projektu' : 'Uprav údaje o projektu') + '</h2><p class="mut" style="margin:0">Tyto údaje se zobrazují v zápatí každé stránky PDF.</p>';
    h += '<label>Stavba nebo projekt</label><input class="fld" id="mO" maxlength="48" value="' + esc(m.objekt) + '">';
    h += '<div class="two"><div><label>Zákazník</label><input class="fld" id="mK" maxlength="40" value="' + esc(m.kunde) + '"></div><div><label>Vypracoval</label><input class="fld" id="mB" maxlength="40" value="' + esc(m.bearbeiter) + '"></div></div>';
    h += '<label>Adresa</label><input class="fld" id="mA" maxlength="60" value="' + esc(m.adresse) + '">';
    h += '<div class="two"><div><label>Soustava uzemnění</label><select class="fld" id="mN">' + ['TT (230 V)', 'TT (400/230 V)', 'TN-C-S (400/230 V)', 'TN-S (400/230 V)', 'TN-C (400/230 V)'].map(function (n) { return '<option' + (n === m.netz ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Datum</label><input class="fld" type="date" id="mD" value="' + esc(m.datum) + '"></div></div>';
    h += '<div class="two"><div><label>Řady</label><select class="fld" id="mR">' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (n === P.rails ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div><label>Počet modulů na řadu</label><select class="fld" id="mT">' + [12, 18, 24, 36].map(function (n) { return '<option' + (n === P.te ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="row2" style="margin-top:14px"><button class="btn pri" id="mOk">Ulož</button><button class="btn" id="mDup">Duplikuj</button><button class="btn bad" id="mDel">Smaž</button></div>';
    openModal(h, function (sh) {
      sh.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.id === 'mOk') {
          var nrw = +$('#mR').value, nt = +$('#mT').value;
          var bad = P.items.some(function (i) { return i.r >= nrw || i.x + SQ.itemW(i) > nt; });
          if (bad) { toast('Některé přístroje se do nové velikosti nevejdou. Před uložením je přesuň.'); return; }
          commit(function () { P.meta = { objekt: $('#mO').value.trim() || 'Projekt', kunde: $('#mK').value.trim(), bearbeiter: $('#mB').value.trim(), adresse: $('#mA').value.trim(), netz: $('#mN').value, datum: $('#mD').value }; P.rails = nrw; P.te = nt; zoom = 0; });
          closeModal();
        } else if (b.id === 'mDup') { var c = JSON.parse(JSON.stringify(P)); c.id = 'p' + Date.now().toString(36); c.meta.objekt += ' (kopie)'; c.updated = Date.now(); setP(c); hist = []; redo = []; sel = null; save(); closeModal(); renderAll(); toast('Projekt byl zduplikován.'); }
        else if (b.id === 'mDel') {
          if (!confirm('Chceš tento projekt smazat?')) return;
          delete DB.projects[P.id]; var ids = Object.keys(DB.projects);
          if (ids.length) setP(DB.projects[ids[0]]); else { var s = SQ.newProject(); setP(s); }
          hist = []; redo = []; sel = null; zoom = 0; save(); closeModal(); renderAll();
        }
      };
    });
  }
  function welcome() {
    openModal('<h2>Vítej v aplikaci Rozváděč Studio</h2><p>Navrhni si rozváděč. Klepnutím přidáš přístroj, nebo ho podrž a přetáhni na lištu. Můžeš si prohlédnout pohled na rozvodnici, jednopólové schéma a seznam materiálu a projekt exportovat do PDF.</p><div class="note"><b>Důležité</b> Projekt si nech zkontrolovat elektrikářem s příslušnou odbornou způsobilostí. Před uvedením do provozu musí odborník ověřit dimenzování, provést zkoušky a zkontrolovat instalaci podle souboru ČSN 33 2000 (HD 60364) a nařízení vlády č. 194/2022 Sb. Platné znění si ověř s revizním technikem.</div><p class="mut" style="font-size:13.5px">Úvodní projekt ukazuje rozváděč rodinného domu. Tvoje projekty se ukládají v tomto zařízení.</p><div class="row2"><button class="btn pri" id="wOk">Začni</button></div>', function (sh) { sh.onclick = function (e) { if (e.target.id === 'wOk') { DB.seen = true; save(); closeModal(); } }; });
  }

  /* ---------- Exportación ---------- */
  var busy = false;
  function slug(s) { return String(s || 'Projekt').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'Projekt'; }
  function exportPdf(share) {
    if (busy) return; busy = true;
    if (!P.items.length) { toast('Projekt je prázdný.'); busy = false; return; }
    toast('Generuji PDF…');
    var pages = R.pdfPages(P), name = 'Dokumentace_' + slug(P.meta.objekt) + '.pdf';
    window.SQPDF.make(pages, P.meta.objekt, function (i, n) { toast('Připravuje se PDF… ' + i + '/' + n + '. strana'); }).then(function (blob) {
      busy = false;
      var file = null; try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) { }
      if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: P.meta.objekt, text: 'Rozváděč: ' + P.meta.objekt }).catch(function () { }); toast('Otevřela se nabídka sdílení.'); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast(pages.length + ' str. · ' + Math.round(blob.size / 1024) + ' KB');
      window.__lastPdf = { name: name, size: blob.size, pages: pages.length };
      if (share) setTimeout(function () { window.open('https://wa.me/?text=' + encodeURIComponent('Rozváděč ' + P.meta.objekt + ' (PDF v příloze)'), '_blank', 'noopener'); }, 600);
    }).catch(function (e) { busy = false; toast('Chyba při generování PDF: ' + e.message); });
  }

  /* ---------- Controles ---------- */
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
    $('#wissen').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.parentElement.id === 'wSeg') { wTab = b.dataset.t; renderWissen(); } else if (b.id === 'cPdf') { certPdf(); } else if (b.id === 'wReset') { var p = b.dataset.p; Object.keys(K.chk).forEach(function (k) { if (k.indexOf(p) === 0) delete K.chk[k]; }); saveK(); renderWissen(); } });
    $('#wissen').addEventListener('change', function (e) { var i = e.target; if (i.dataset.id) { if (i.checked) K.chk[i.dataset.id] = 1; else delete K.chk[i.dataset.id]; saveK(); i.closest('.todo').classList.toggle('done', i.checked); if (wTab === 'plan') { var s = $('#wissen .prog'); renderWissen(); } } });
    document.addEventListener('keydown', function (e) {
      var tg = e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); e.shiftKey ? redoFn() : undo(); return; }
      var it = sel && byId(sel); if (!it || view !== 'schrank') return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); commit(function () { P.items = P.items.filter(function (o) { return o.id !== it.id; }); sel = null; }); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); moveItem(it, it.r, it.x - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); moveItem(it, it.r, it.x + 1); }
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
