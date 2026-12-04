/* Schaltungs-Simulator (Bonus): Stromlaufpläne mit Schützen, Selbsthaltung, Verriegelung, Zeitrelais. Echtzeit-Logik, Fehler einbaubar. */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  /* Kontakt-Kurzform: [Name, 'NO'|'NC'], Zweig = Liste in Reihe, Knoten = Liste von Zweigen (parallel) */
  var C = function (k, t, lab) { return { k: k, t: t, lab: lab || k }; };

  function circuits() {
    return [
      { id: 'halt', name: 'Selbsthaltung (Motorstarter)', info: 'Ein Taster EIN, ein Taster AUS, Motorschutz F1 und ein Schütz K1, das sich über seinen eigenen Hilfskontakt hält.',
        inputs: [{ k: 'S2', lab: 'EIN (S2)', kind: 'push' }, { k: 'S1', lab: 'AUS (S1)', kind: 'push' }, { k: 'F1', lab: 'Motorschutz F1 auslösen', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Motor läuft' }], faults: [['', 'Kein Fehler'], ['nohold', 'Selbsthaltekontakt K1 nicht angeschlossen'], ['s1no', 'AUS-Taster S1 als Schliesser statt Öffner'], ['holdnc', 'Hilfskontakt K1 als Öffner (21/22) statt Schliesser (13/14)']],
        build: function (f) {
          var s2 = [C('S2', 'NO', 'S2 EIN')], hold = [C('K1', f === 'holdnc' ? 'NC' : 'NO', 'K1')];
          var par = f === 'nohold' ? [s2] : [s2, hold];
          return { rungs: [{ coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', f === 's1no' ? 'NO' : 'NC', 'S1 AUS')]], par] }], hints: {} };
        },
        test: function (S) {
          var r = [], ok;
          S.reset(); S.step(2);
          ok = !S.q('K1'); r.push([ok, 'Ausgangslage: K1 ist aus']);
          S.press('S2'); S.step(2); var ona = S.q('K1'); S.release('S2'); S.step(2);
          r.push([ona, 'EIN drücken: K1 zieht an']);
          r.push([S.q('K1') && !S.fl, 'EIN loslassen: K1 hält sich selbst (Selbsthaltung)']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1'), 'AUS drücken: K1 fällt ab und bleibt aus']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2); S.set('F1', true); S.step(2);
          r.push([!S.q('K1'), 'Motorschutz löst aus: K1 fällt ab']);
          S.set('F1', false); S.step(2);
          r.push([!S.q('K1'), 'Motorschutz zurückgesetzt: Motor startet nicht von allein wieder (Wiederanlaufschutz)']);
          return r;
        } },
      { id: 'wende', exclusive: [['K1', 'K2']], name: 'Wendeschaltung mit Verriegelung', info: 'Rechts/Links über zwei Schütze K1 und K2. Die gegenseitige Verriegelung (Öffner K2 in der Spule K1 und umgekehrt) verhindert den Phasenkurzschluss im Hauptstromkreis.',
        inputs: [{ k: 'S2', lab: 'Rechts (S2)', kind: 'push' }, { k: 'S3', lab: 'Links (S3)', kind: 'push' }, { k: 'S1', lab: 'AUS (S1)', kind: 'push' }, { k: 'F1', lab: 'Motorschutz F1 auslösen', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Rechtslauf' }, { k: 'K2', lab: 'Linkslauf' }], faults: [['', 'Kein Fehler'], ['nolock1', 'Verriegelung K2 (Öffner) in Spule K1 fehlt'], ['nolock2', 'Verriegelung K1 (Öffner) in Spule K2 fehlt'], ['nolockall', 'Keine Verriegelung']],
        build: function (f) {
          var base = function (btn, self, other, lock) {
            var nodes = [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 AUS')]], [[C(btn, 'NO', btn)], [C(self, 'NO', self)]]];
            if (lock) nodes.push([[C(other, 'NC', other)]]);
            return { coil: self, nodes: nodes };
          };
          return { rungs: [base('S2', 'K1', 'K2', f !== 'nolock1' && f !== 'nolockall'), base('S3', 'K2', 'K1', f !== 'nolock2' && f !== 'nolockall')], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && !S.q('K2'), 'Rechts: K1 zieht an und hält']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([!S.crash, 'Links drücken während Rechtslauf: K1 und K2 dürfen NIE gleichzeitig anziehen']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1') && !S.q('K2'), 'AUS: beide Schütze fallen ab']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([S.q('K2') && !S.q('K1'), 'Links: K2 zieht an und hält']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([!S.crash, 'Rechts drücken während Linkslauf: keine Doppelbetätigung']);
          return r;
        },
        warn: function (S) { return S.crash ? 'KURZSCHLUSS: K1 und K2 waren gleichzeitig angezogen. Im Hauptstromkreis wären zwei Aussenleiter über die Wendekontakte verbunden. Verriegelung (Öffner K1/K2 in der jeweils anderen Spule) ergänzen. Mit „Zurücksetzen“ löschen.' : ''; } },
      { id: 'sd', name: 'Stern-Dreieck-Anlauf mit Zeitrelais', info: 'K1 Netz, K2 Stern, K3 Dreieck. Zeitrelais T1 (3 s Anzugsverzögerung) schaltet nach dem Anlauf von Stern auf Dreieck. Öffner K2/K3 verriegeln gegeneinander.',
        inputs: [{ k: 'S2', lab: 'EIN (S2)', kind: 'push' }, { k: 'S1', lab: 'AUS (S1)', kind: 'push' }, { k: 'F1', lab: 'Motorschutz F1 auslösen', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Netz K1' }, { k: 'K2', lab: 'Stern K2' }, { k: 'K3', lab: 'Dreieck K3' }], faults: [['', 'Kein Fehler'], ['nolock', 'Verriegelung K2/K3 fehlt'], ['noT1', 'Zeitrelais T1 nicht angeschlossen (bleibt in Stern)']],
        timers: { T1: 3000 }, exclusive: [['K2', 'K3']],
        build: function (f) {
          var r1 = { coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 AUS')]], [[C('S2', 'NO', 'S2 EIN')], [C('K1', 'NO', 'K1')]]] };
          var rt = { coil: 'T1', timer: true, nodes: f === 'noT1' ? [[[C('K1', 'NO', 'K1')]], [[C('S1', 'NO', 'offen')]]] : [[[C('K1', 'NO', 'K1')]]] };
          var r2 = { coil: 'K2', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NC', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K3', 'NC', 'K3')]]]) };
          var r3 = { coil: 'K3', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NO', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K2', 'NC', 'K2')]]]) };
          return { rungs: [r1, rt, r2, r3], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && S.q('K2') && !S.q('K3'), 'Start: K1 + K2 (Stern) ziehen an']);
          S.step(40);
          r.push([S.q('K1') && !S.q('K2') && S.q('K3'), 'Nach 3 s: Stern fällt ab, Dreieck K3 zieht an']);
          r.push([!S.crash, 'K2 und K3 dürfen beim Umschalten nie gleichzeitig angezogen sein']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(5);
          r.push([!S.q('K1') && !S.q('K2') && !S.q('K3'), 'AUS: alles fällt ab']);
          return r;
        },
        warn: function (S) { return S.crash ? 'KURZSCHLUSS: K2 (Stern) und K3 (Dreieck) waren gleichzeitig angezogen (beim Umschalten fehlt die gegenseitige Verriegelung). Mit „Zurücksetzen“ löschen.' : ''; } }
    ];
  }

  /* ---- Logik ---- */
  function Sim(def, fault) {
    var me = this; me.def = def; me.fault = fault || ''; me.model = def.build(me.fault);
    me.in = {}; me.coil = {}; me.mech = {}; me.acc = {}; me.timers = def.timers || {}; me.crash = false; me.fl = false;
    me.reset();
  }
  Sim.prototype.reset = function () { var m = this; m.in = {}; m.coil = {}; m.mech = {}; m.acc = {}; m.crash = false; m.fl = false; m.def.inputs.forEach(function (i) { m.in[i.k] = false; }); m.model.rungs.forEach(function (r) { m.coil[r.coil] = false; m.mech[r.coil] = false; m.acc[r.coil] = 0; }); m.eval(); };
  Sim.prototype.val = function (k) { return k in this.in ? this.in[k] : (k in this.timers ? !!this.coil[k] : !!this.mech[k]); };
  Sim.prototype.closed = function (c) {
    var v = this.val(c.k);
    if (c.k === 'F1') return c.t === 'NC' ? !v : v;
    return c.t === 'NO' ? v : !v;
  };
  Sim.prototype.pathOk = function (r) { var me = this; return r.nodes.every(function (n) { return n.some(function (b) { return b.every(function (c) { return me.closed(c); }); }); }); };
  Sim.prototype.sig = function () { var m = this; return Object.keys(m.coil).sort().map(function (k) { return k + (m.coil[k] ? 1 : 0) + (m.mech[k] ? 1 : 0); }).join(','); };
Sim.prototype.eval = function () {
  var me = this, prev = me.sig(), seen = {}, ex = me.def.exclusive || [];
  me.fl = false; seen[prev] = 1;
  for (var k = 0; k < 40; k++) {
    var nc = {}, oc = Object.assign({}, me.coil);
    me.model.rungs.forEach(function (r) { if (!r.timer) nc[r.coil] = me.pathOk(r); });
    Object.keys(nc).forEach(function (c) { me.coil[c] = nc[c]; me.mech[c] = nc[c] || oc[c]; });
    me.model.rungs.forEach(function (r) { if (r.timer) me.mech[r.coil] = me.coil[r.coil]; });
    ex.forEach(function (p) { if (me.mech[p[0]] && me.mech[p[1]]) me.crash = true; });
    var s = me.sig();
    if (s === prev) break;
    if (seen[s]) { me.fl = true; break; }
    seen[s] = 1; prev = s;
  }
  if (me.fl) me.model.rungs.forEach(function (r) { if (!r.timer) { me.coil[r.coil] = false; me.mech[r.coil] = false; } });
};
Sim.prototype.step = function (n) {
    var me = this;
    for (var i = 0; i < n; i++) {
      me.model.rungs.forEach(function (r) {
        if (!r.timer) return;
        var p = me.pathOk(r);
        me.acc[r.coil] = p ? Math.min((me.acc[r.coil] || 0) + 100, 99999) : 0;
        me.coil[r.coil] = me.acc[r.coil] >= (me.timers[r.coil] || 0); me.mech[r.coil] = me.coil[r.coil];
      });
      me.eval();
    }
  };
  Sim.prototype.press = function (k) { this.in[k] = true; this.eval(); };
  Sim.prototype.release = function (k) { this.in[k] = false; this.eval(); };
  Sim.prototype.set = function (k, v) { this.in[k] = v; this.eval(); };
  Sim.prototype.q = function (k) { return !!this.mech[k]; };

  /* ---- Zeichnen ---- */
  function symbolContact(x, y, c, closed, power) {
    // x,y: linke Anschlussmitte; Breite 44
    var col = power ? '#0E9F4F' : '#1B2028', s = '';
    s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 12) + '" y2="' + y + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + y + '" x2="' + (x + 44) + '" y2="' + y + '" stroke="' + (power && closed ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
    s += '<line x1="' + (x + 12) + '" y1="' + (y - 8) + '" x2="' + (x + 12) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + (y - 8) + '" x2="' + (x + 32) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/>';
    if (c.t === 'NC') s += '<line x1="' + (x + 12) + '" y1="' + (y + 8) + '" x2="' + (x + 32) + '" y2="' + (y - 8) + '" stroke="' + col + '" stroke-width="1.6"/>';
    if (c.k === 'F1') s += '<path d="M' + (x + 16) + ' ' + (y + 12) + ' h12 v-4" fill="none" stroke="' + col + '" stroke-width="1.2"/>';
    if (!closed && c.t === 'NO') s += '<line x1="' + (x + 12) + '" y1="' + y + '" x2="' + (x + 32) + '" y2="' + y + '" stroke="#C3C9D0" stroke-width="0" />';
    s += '<text x="' + (x + 22) + '" y="' + (y - 14) + '" font-size="10" text-anchor="middle" font-family="Arial" fill="#1B2028" font-weight="700">' + esc(c.lab) + '</text>';
    s += '<text x="' + (x + 22) + '" y="' + (y + 22) + '" font-size="8" text-anchor="middle" font-family="Arial" fill="#6B7480">' + (c.t === 'NO' ? 'Schliesser' : 'Öffner') + '</text>';
    return s;
  }
  function draw(sim) {
    var rungs = sim.model.rungs, y = 30, s = '', W = 0;
    var layouts = rungs.map(function (r) {
      var h = r.nodes.reduce(function (m, n) { return Math.max(m, n.length); }, 1) * 54 + 26;
      return { r: r, h: h, y: 0 };
    });
    layouts.forEach(function (L) { L.y = y; y += L.h + 6; });
    layouts.forEach(function (L) { var cols = L.r.nodes.length; W = Math.max(W, 36 + cols * 60 + 80); });
    var H = y + 22; W = Math.max(W, 330);
    s += '<line x1="18" y1="10" x2="18" y2="' + (H - 12) + '" stroke="#7A4A21" stroke-width="4"/><line x1="' + (W - 18) + '" y1="10" x2="' + (W - 18) + '" y2="' + (H - 12) + '" stroke="#2A6FDB" stroke-width="4"/>';
    s += '<text x="18" y="8" font-size="9" font-family="Arial" fill="#7A4A21" font-weight="700" text-anchor="middle">L1</text><text x="' + (W - 18) + '" y="8" font-size="9" font-family="Arial" fill="#2A6FDB" font-weight="700" text-anchor="middle">N</text>';
    layouts.forEach(function (L) {
      var r = L.r, ymain = L.y + 36, xx = 18, powered = true;
      s += '<text x="26" y="' + (L.y + 8) + '" font-size="8.5" font-family="Arial" fill="#6B7480" font-weight="700">Strompfad ' + (layouts.indexOf(L) + 1) + (r.timer ? ' · Zeitrelais ' + (sim.timers[r.coil] / 1000) + ' s' : '') + '</text>';
      r.nodes.forEach(function (n) {
        var nodeOk = n.some(function (b) { return b.every(function (c) { return sim.closed(c); }); });
        var segW = 44 + 16, x1 = xx + 8, x2 = xx + 8 + 44;
        // Eingangssammelleitung wenn parallel
        if (n.length > 1) {
          var yb = ymain + (n.length - 1) * 54;
          s += '<line x1="' + xx + '" y1="' + ymain + '" x2="' + x1 + '" y2="' + ymain + '" stroke="' + (powered ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
          s += '<line x1="' + x1 + '" y1="' + ymain + '" x2="' + x1 + '" y2="' + yb + '" stroke="' + (powered ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/><line x1="' + x2 + '" y1="' + ymain + '" x2="' + x2 + '" y2="' + yb + '" stroke="' + (powered && nodeOk ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
        }
        var anyFlow = false;
        n.forEach(function (b, bi) {
          var yy = ymain + bi * 54, bpowered = powered, bx = x1;
          b.forEach(function (c) {
            var cl = sim.closed(c);
            s += symbolContact(bx - 0, yy, c, cl, bpowered && cl);
            bpowered = bpowered && cl; bx += 44;
          });
          if (bpowered) anyFlow = true;
          if (n.length === 1) { s += '<line x1="' + xx + '" y1="' + yy + '" x2="' + x1 + '" y2="' + yy + '" stroke="' + (powered ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>'; }
          else { s += '<line x1="' + x1 + '" y1="' + yy + '" x2="' + x1 + '" y2="' + yy + '" stroke="#1B2028"/>'; }
        });
        xx = x2; powered = powered && nodeOk; if (n.length === 1) { /* Reihenabstand: Kontakt-Breite */ }
        xx += 8;
      });
      // Spule
      var on = !!sim.coil[r.coil], cx = Math.max(xx + 30, W - 90);
      s += '<line x1="' + xx + '" y1="' + ymain + '" x2="' + (cx - 16) + '" y2="' + ymain + '" stroke="' + (powered ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
      s += '<rect x="' + (cx - 16) + '" y="' + (ymain - 14) + '" width="32" height="28" rx="2" fill="' + (on ? '#DCFCE7' : '#fff') + '" stroke="' + (on ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/><text x="' + cx + '" y="' + (ymain + 4) + '" font-size="12" text-anchor="middle" font-family="Arial" font-weight="800" fill="#1B2028">' + esc(r.coil) + '</text>';
      s += '<line x1="' + (cx + 16) + '" y1="' + ymain + '" x2="' + (W - 18) + '" y2="' + ymain + '" stroke="' + (on ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
      if (r.timer) { var pct = Math.min(1, (sim.acc[r.coil] || 0) / (sim.timers[r.coil] || 1)); s += '<rect x="' + (cx - 16) + '" y="' + (ymain + 18) + '" width="32" height="4" fill="#E5E7EB"/><rect x="' + (cx - 16) + '" y="' + (ymain + 18) + '" width="' + (32 * pct) + '" height="4" fill="#E8590C"/>'; }
    });
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + ' ' + H + '" width="100%" class="ladder">' + s + '</svg>';
  }

  G.SQSIM = { circuits: circuits, Sim: Sim, draw: draw };
})(window);
