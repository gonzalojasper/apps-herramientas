/* Simulatore di contattori. Include circuiti di comando con autoritenuta, interblocco e relè temporizzatore. Permette di azionare il circuito e simulare guasti in tempo reale. */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  /* Ogni contatto è rappresentato da un nome e dal suo tipo ('NO' o 'NC'). Un ramo contiene contatti in serie e un nodo raggruppa rami in parallelo. */
  var C = function (k, t, lab) { return { k: k, t: t, lab: lab || k }; };

  function circuits() {
    return [
      { id: 'halt', name: 'Autoritenuta nell\'avviamento di un motore', info: 'Il pulsante S2 attiva il contattore K1. Il suo contatto ausiliario lo mantiene attivo quando rilasci S2. Il pulsante S1 arresta il motore e F1 è il salvamotore.',
        inputs: [{ k: 'S2', lab: 'Avvia (S2)', kind: 'push' }, { k: 'S1', lab: 'Arresta (S1)', kind: 'push' }, { k: 'F1', lab: 'Fai scattare F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Motore in marcia' }], faults: [['', 'Nessun guasto'], ['nohold', 'Contatto di autoritenuta di K1 scollegato'], ['s1no', 'Pulsante di arresto S1 collegato come NO al posto di NC'], ['holdnc', 'Contatto ausiliario di K1 collegato come NC (21/22) al posto di NO (13/14)']],
        build: function (f) {
          var s2 = [C('S2', 'NO', 'S2 avvio')], hold = [C('K1', f === 'holdnc' ? 'NC' : 'NO', 'K1')];
          var par = f === 'nohold' ? [s2] : [s2, hold];
          return { rungs: [{ coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', f === 's1no' ? 'NO' : 'NC', 'S1 arresto')]], par] }], hints: {} };
        },
        test: function (S) {
          var r = [], ok;
          S.reset(); S.step(2);
          ok = !S.q('K1'); r.push([ok, 'Stato iniziale: K1 è a riposo']);
          S.press('S2'); S.step(2); var ona = S.q('K1'); S.release('S2'); S.step(2);
          r.push([ona, 'Premendo S2, K1 si attiva']);
          r.push([S.q('K1') && !S.fl, 'Rilasciando S2, l\'autoritenuta mantiene K1 attivo']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1'), 'Premendo S1, K1 si disattiva e torna a riposo']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2); S.set('F1', true); S.step(2);
          r.push([!S.q('K1'), 'Allo scatto del salvamotore, K1 si disattiva']);
          S.set('F1', false); S.step(2);
          r.push([!S.q('K1'), 'Ripristinando F1, la protezione contro il riavvio impedisce al motore di avviarsi da solo']);
          return r;
        } },
      { id: 'wende', exclusive: [['K1', 'K2']], name: 'Inversione del senso di rotazione con interblocco', info: 'K1 e K2 controllano i due sensi di rotazione. Il contatto NC di ciascun contattore è in serie con la bobina dell\'altro. Questo interblocco evita un cortocircuito tra le fasi nel circuito di potenza.',
        inputs: [{ k: 'S2', lab: 'Avanti (S2)', kind: 'push' }, { k: 'S3', lab: 'Indietro (S3)', kind: 'push' }, { k: 'S1', lab: 'Arresta (S1)', kind: 'push' }, { k: 'F1', lab: 'Fai scattare F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Marcia avanti' }, { k: 'K2', lab: 'Marcia indietro' }], faults: [['', 'Nessun guasto'], ['nolock1', 'Manca il contatto NC di K2 nel circuito della bobina di K1'], ['nolock2', 'Manca il contatto NC di K1 nel circuito della bobina di K2'], ['nolockall', 'Senza interblocco']],
        build: function (f) {
          var base = function (btn, self, other, lock) {
            var nodes = [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 arresto')]], [[C(btn, 'NO', btn)], [C(self, 'NO', self)]]];
            if (lock) nodes.push([[C(other, 'NC', other)]]);
            return { coil: self, nodes: nodes };
          };
          return { rungs: [base('S2', 'K1', 'K2', f !== 'nolock1' && f !== 'nolockall'), base('S3', 'K2', 'K1', f !== 'nolock2' && f !== 'nolockall')], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && !S.q('K2'), 'In marcia avanti, K1 si attiva e rimane attivo']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([!S.crash, 'Richiedendo la marcia indietro durante la marcia avanti, K1 e K2 non devono mai attivarsi contemporaneamente']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1') && !S.q('K2'), 'Premendo S1, entrambi i contattori si disattivano']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([S.q('K2') && !S.q('K1'), 'In marcia indietro, K2 si attiva e rimane attivo']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([!S.crash, 'Richiedendo la marcia avanti durante la marcia indietro, i due contattori non si attivano contemporaneamente']);
          return r;
        },
        warn: function (S) { return S.crash ? 'Cortocircuito: K1 e K2 si sono attivati contemporaneamente. I contatti di inversione avrebbero collegato due fasi tra loro nel circuito di potenza. Controlla l\'interblocco: la bobina di ciascun contattore richiede il contatto NC dell\'altro in serie. Premi "Ripristina".' : ''; } },
      { id: 'sd', name: 'Avviamento stella-triangolo con relè temporizzatore', info: 'K1 è il contattore di linea, K2 quello di stella e K3 quello di triangolo. Dopo l\'avviamento, il relè temporizzatore T1 commuta da stella a triangolo con un ritardo di 3 s. I contatti NC di K2 e K3 forniscono l\'interblocco.',
        inputs: [{ k: 'S2', lab: 'Avvia (S2)', kind: 'push' }, { k: 'S1', lab: 'Arresta (S1)', kind: 'push' }, { k: 'F1', lab: 'Fai scattare F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Linea K1' }, { k: 'K2', lab: 'Stella K2' }, { k: 'K3', lab: 'Triangolo K3' }], faults: [['', 'Nessun guasto'], ['nolock', 'Manca l\'interblocco tra K2 e K3'], ['noT1', 'Relè temporizzatore T1 scollegato (il motore rimane a stella)']],
        timers: { T1: 3000 }, exclusive: [['K2', 'K3']],
        build: function (f) {
          var r1 = { coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 arresto')]], [[C('S2', 'NO', 'S2 avvio')], [C('K1', 'NO', 'K1')]]] };
          var rt = { coil: 'T1', timer: true, nodes: f === 'noT1' ? [[[C('K1', 'NO', 'K1')]], [[C('S1', 'NO', 'aperto')]]] : [[[C('K1', 'NO', 'K1')]]] };
          var r2 = { coil: 'K2', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NC', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K3', 'NC', 'K3')]]]) };
          var r3 = { coil: 'K3', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NO', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K2', 'NC', 'K2')]]]) };
          return { rungs: [r1, rt, r2, r3], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
r.push([S.q('K1') && S.q('K2') && !S.q('K3'), 'All\'avvio, si attivano K1 e K2 (stella)']);
          S.step(40);
          r.push([S.q('K1') && !S.q('K2') && S.q('K3'), 'Dopo 3 s, K2 si disattiva e K3 collega il motore a triangolo']);
          r.push([!S.crash, 'Durante la commutazione, K2 e K3 non devono mai attivarsi contemporaneamente']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(5);
          r.push([!S.q('K1') && !S.q('K2') && !S.q('K3'), 'Premendo S1, tutti i contattori si disattivano']);
          return r;
        },
        warn: function (S) { return S.crash ? 'Cortocircuito: K2 (stella) e K3 (triangolo) si sono attivati contemporaneamente. Manca il blocco elettrico durante la commutazione. Premi "Ripristina".' : ''; } }
    ];
  }

  /* ---- Logica ---- */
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

  /* ---- Disegno ---- */
  function symbolContact(x, y, c, closed, power) {
    // x,y indica il centro del morsetto sinistro. La larghezza è 44.
    var col = power ? '#0E9F4F' : '#1B2028', s = '';
    s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 12) + '" y2="' + y + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + y + '" x2="' + (x + 44) + '" y2="' + y + '" stroke="' + (power && closed ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
    s += '<line x1="' + (x + 12) + '" y1="' + (y - 8) + '" x2="' + (x + 12) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + (y - 8) + '" x2="' + (x + 32) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/>';
    if (c.t === 'NC') s += '<line x1="' + (x + 12) + '" y1="' + (y + 8) + '" x2="' + (x + 32) + '" y2="' + (y - 8) + '" stroke="' + col + '" stroke-width="1.6"/>';
    if (c.k === 'F1') s += '<path d="M' + (x + 16) + ' ' + (y + 12) + ' h12 v-4" fill="none" stroke="' + col + '" stroke-width="1.2"/>';
    if (!closed && c.t === 'NO') s += '<line x1="' + (x + 12) + '" y1="' + y + '" x2="' + (x + 32) + '" y2="' + y + '" stroke="#C3C9D0" stroke-width="0" />';
    s += '<text x="' + (x + 22) + '" y="' + (y - 14) + '" font-size="10" text-anchor="middle" font-family="Arial" fill="#1B2028" font-weight="700">' + esc(c.lab) + '</text>';
    s += '<text x="' + (x + 22) + '" y="' + (y + 22) + '" font-size="8" text-anchor="middle" font-family="Arial" fill="#6B7480">' + (c.t === 'NO' ? 'Contatto NO' : 'Contatto NC') + '</text>';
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
      s += '<text x="26" y="' + (L.y + 8) + '" font-size="8.5" font-family="Arial" fill="#6B7480" font-weight="700">Linea di comando ' + (layouts.indexOf(L) + 1) + (r.timer ? ' · relè temporizzatore ' + (sim.timers[r.coil] / 1000) + ' s' : '') + '</text>';
      r.nodes.forEach(function (n) {
        var nodeOk = n.some(function (b) { return b.every(function (c) { return sim.closed(c); }); });
        var segW = 44 + 16, x1 = xx + 8, x2 = xx + 8 + 44;
        // barra di ingresso dei rami in parallelo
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
        xx = x2; powered = powered && nodeOk; if (n.length === 1) { /* spazio in base alla larghezza del contatto */ }
        xx += 8;
      });
      // bobina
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
