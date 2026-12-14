/* Simulador de contactores. Incluye circuitos de mando con autorretención, enclavamiento y relé temporizador. Permite accionar el circuito y simular fallas en tiempo real. */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  /* Cada contacto se representa con un nombre y su tipo ('NO' o 'NC'). Una rama contiene contactos en serie y un nodo agrupa ramas en paralelo. */
  var C = function (k, t, lab) { return { k: k, t: t, lab: lab || k }; };

  function circuits() {
    return [
      { id: 'halt', name: 'Αυτοσυγκράτηση στην εκκίνηση κινητήρα', info: 'Με το S2 ο επαφέας K1 οπλίζει. Η βοηθητική του επαφή τον κρατά οπλισμένο και αφού αφήσεις το S2. Το S1 σταματά τον κινητήρα. Το F1 είναι ο διακόπτης προστασίας του κινητήρα.',
        inputs: [{ k: 'S2', lab: 'Εκκίνηση (S2)', kind: 'push' }, { k: 'S1', lab: 'Στάση (S1)', kind: 'push' }, { k: 'F1', lab: 'Ρίξε το F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Ο κινητήρας δουλεύει' }], faults: [['', 'Χωρίς βλάβη'], ['nohold', 'Η επαφή αυτοσυγκράτησης του K1 είναι αποσυνδεδεμένη'], ['s1no', 'Το μπουτόν στάσης S1 είναι συνδεδεμένο ως NO αντί για NC'], ['holdnc', 'Η βοηθητική επαφή του K1 είναι συνδεδεμένη ως NC (21/22) αντί για NO (13/14)']],
        build: function (f) {
          var s2 = [C('S2', 'NO', 'S2 εκκίνηση')], hold = [C('K1', f === 'holdnc' ? 'NC' : 'NO', 'K1')];
          var par = f === 'nohold' ? [s2] : [s2, hold];
          return { rungs: [{ coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', f === 's1no' ? 'NO' : 'NC', 'S1 στάση')]], par] }], hints: {} };
        },
        test: function (S) {
          var r = [], ok;
          S.reset(); S.step(2);
          ok = !S.q('K1'); r.push([ok, 'Αρχική κατάσταση: ο K1 είναι σε ηρεμία']);
          S.press('S2'); S.step(2); var ona = S.q('K1'); S.release('S2'); S.step(2);
          r.push([ona, 'Μόλις πατήσεις το S2, ο K1 οπλίζει']);
          r.push([S.q('K1') && !S.fl, 'Όταν αφήσεις το S2, η αυτοσυγκράτηση κρατά τον K1 οπλισμένο']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1'), 'Μόλις πατήσεις το S1, ο K1 πέφτει και μένει σε ηρεμία']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2); S.set('F1', true); S.step(2);
          r.push([!S.q('K1'), 'Αν πέσει ο διακόπτης προστασίας του κινητήρα, πέφτει και ο K1']);
          S.set('F1', false); S.step(2);
          r.push([!S.q('K1'), 'Όταν επαναφέρεις το F1, η προστασία εμποδίζει τον κινητήρα να ξεκινήσει μόνος του']);
          return r;
        } },
      { id: 'wende', exclusive: [['K1', 'K2']], name: 'Αντιστροφή φοράς περιστροφής με μανδάλωση', info: 'Οι K1 και K2 ελέγχουν τις δύο φορές περιστροφής. Η επαφή NC κάθε επαφέα είναι σε σειρά με το πηνίο του άλλου. Έτσι η μανδάλωση αποτρέπει βραχυκύκλωμα μεταξύ φάσεων στο κύκλωμα ισχύος.',
        inputs: [{ k: 'S2', lab: 'Μπροστά (S2)', kind: 'push' }, { k: 'S3', lab: 'Πίσω (S3)', kind: 'push' }, { k: 'S1', lab: 'Στάση (S1)', kind: 'push' }, { k: 'F1', lab: 'Ρίξε το F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Κίνηση μπροστά' }, { k: 'K2', lab: 'Κίνηση πίσω' }], faults: [['', 'Χωρίς βλάβη'], ['nolock1', 'Λείπει η επαφή NC του K2 από το κύκλωμα του πηνίου του K1'], ['nolock2', 'Λείπει η επαφή NC του K1 από το κύκλωμα του πηνίου του K2'], ['nolockall', 'Χωρίς μανδάλωση']],
        build: function (f) {
          var base = function (btn, self, other, lock) {
            var nodes = [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 στάση')]], [[C(btn, 'NO', btn)], [C(self, 'NO', self)]]];
            if (lock) nodes.push([[C(other, 'NC', other)]]);
            return { coil: self, nodes: nodes };
          };
          return { rungs: [base('S2', 'K1', 'K2', f !== 'nolock1' && f !== 'nolockall'), base('S3', 'K2', 'K1', f !== 'nolock2' && f !== 'nolockall')], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && !S.q('K2'), 'Στην κίνηση μπροστά ο K1 οπλίζει και μένει οπλισμένος']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([!S.crash, 'Αν δώσεις εντολή για πίσω ενώ ο κινητήρας γυρίζει μπροστά, οι K1 και K2 δεν πρέπει ποτέ να βρεθούν οπλισμένοι ταυτόχρονα']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1') && !S.q('K2'), 'Μόλις πατήσεις το S1, πέφτουν και οι δύο επαφείς']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([S.q('K2') && !S.q('K1'), 'Στην κίνηση πίσω ο K2 οπλίζει και μένει οπλισμένος']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([!S.crash, 'Αν δώσεις εντολή για μπροστά ενώ ο κινητήρας γυρίζει πίσω, οι δύο επαφείς δεν οπλίζουν ταυτόχρονα']);
          return r;
        },
        warn: function (S) { return S.crash ? 'Βραχυκύκλωμα. Οι K1 και K2 όπλισαν ταυτόχρονα. Οι επαφές αναστροφής θα ένωναν δύο φάσεις στο κύκλωμα ισχύος. Έλεγξε τη μανδάλωση. Κάθε πηνίο πρέπει να είναι σε σειρά με την επαφή NC του άλλου επαφέα. Πάτα «Επαναφορά».' : ''; } },
      { id: 'sd', name: 'Εκκίνηση αστέρα–τριγώνου με χρονικό ρελέ', info: 'Ο K1 είναι ο κύριος επαφέας, ο K2 είναι του αστέρα και ο K3 του τριγώνου. Μετά την εκκίνηση, το χρονικό ρελέ T1 περνά τη συνδεσμολογία από αστέρα σε τρίγωνο με καθυστέρηση 3 s. Οι επαφές NC των K2 και K3 κάνουν τη μανδάλωση.',
        inputs: [{ k: 'S2', lab: 'Εκκίνηση (S2)', kind: 'push' }, { k: 'S1', lab: 'Στάση (S1)', kind: 'push' }, { k: 'F1', lab: 'Ρίξε το F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Κύριος K1' }, { k: 'K2', lab: 'Αστέρας K2' }, { k: 'K3', lab: 'Τρίγωνο K3' }], faults: [['', 'Χωρίς βλάβη'], ['nolock', 'Λείπει η μανδάλωση μεταξύ K2 και K3'], ['noT1', 'Το χρονικό ρελέ T1 είναι αποσυνδεδεμένο (ο κινητήρας μένει συνδεδεμένος σε αστέρα)']],
        timers: { T1: 3000 }, exclusive: [['K2', 'K3']],
        build: function (f) {
          var r1 = { coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 στάση')]], [[C('S2', 'NO', 'S2 εκκίνηση')], [C('K1', 'NO', 'K1')]]] };
          var rt = { coil: 'T1', timer: true, nodes: f === 'noT1' ? [[[C('K1', 'NO', 'K1')]], [[C('S1', 'NO', 'nyitva')]]] : [[[C('K1', 'NO', 'K1')]]] };
          var r2 = { coil: 'K2', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NC', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K3', 'NC', 'K3')]]]) };
          var r3 = { coil: 'K3', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NO', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K2', 'NC', 'K2')]]]) };
          return { rungs: [r1, rt, r2, r3], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && S.q('K2') && !S.q('K3'), 'Στην εκκίνηση οπλίζουν οι K1 και K2 (αστέρας)']);
          S.step(40);
          r.push([S.q('K1') && !S.q('K2') && S.q('K3'), 'Μετά από 3 s πέφτει ο K2 και ο K3 συνδέει τον κινητήρα σε τρίγωνο']);
          r.push([!S.crash, 'Στη μετάβαση οι K2 και K3 δεν πρέπει ποτέ να βρεθούν οπλισμένοι ταυτόχρονα']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(5);
          r.push([!S.q('K1') && !S.q('K2') && !S.q('K3'), 'Μόλις πατήσεις το S1, πέφτουν όλοι οι επαφείς']);
          return r;
        },
        warn: function (S) { return S.crash ? 'Βραχυκύκλωμα. Οι K2 (αστέρας) και K3 (τρίγωνο) όπλισαν ταυτόχρονα. Η μανδάλωση δεν λειτούργησε στη μετάβαση. Πάτα «Επαναφορά».' : ''; } }
    ];
  }

  /* ---- Lógica ---- */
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

  /* ---- Dibujo ---- */
  function symbolContact(x, y, c, closed, power) {
    // x,y indica el centro del borne izquierdo. El ancho es 44.
    var col = power ? '#0E9F4F' : '#1B2028', s = '';
    s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 12) + '" y2="' + y + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + y + '" x2="' + (x + 44) + '" y2="' + y + '" stroke="' + (power && closed ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
    s += '<line x1="' + (x + 12) + '" y1="' + (y - 8) + '" x2="' + (x + 12) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + (y - 8) + '" x2="' + (x + 32) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/>';
    if (c.t === 'NC') s += '<line x1="' + (x + 12) + '" y1="' + (y + 8) + '" x2="' + (x + 32) + '" y2="' + (y - 8) + '" stroke="' + col + '" stroke-width="1.6"/>';
    if (c.k === 'F1') s += '<path d="M' + (x + 16) + ' ' + (y + 12) + ' h12 v-4" fill="none" stroke="' + col + '" stroke-width="1.2"/>';
    if (!closed && c.t === 'NO') s += '<line x1="' + (x + 12) + '" y1="' + y + '" x2="' + (x + 32) + '" y2="' + y + '" stroke="#C3C9D0" stroke-width="0" />';
    s += '<text x="' + (x + 22) + '" y="' + (y - 14) + '" font-size="10" text-anchor="middle" font-family="Arial" fill="#1B2028" font-weight="700">' + esc(c.lab) + '</text>';
    s += '<text x="' + (x + 22) + '" y="' + (y + 22) + '" font-size="8" text-anchor="middle" font-family="Arial" fill="#6B7480">' + (c.t === 'NO' ? 'Επαφή NO' : 'Επαφή NC') + '</text>';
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
      s += '<text x="26" y="' + (L.y + 8) + '" font-size="8.5" font-family="Arial" fill="#6B7480" font-weight="700">' + (layouts.indexOf(L) + 1) + '. κλάδος ελέγχου' + (r.timer ? ' · χρονικό ρελέ: ' + (sim.timers[r.coil] / 1000) + ' s' : '') + '</text>';
      r.nodes.forEach(function (n) {
        var nodeOk = n.some(function (b) { return b.every(function (c) { return sim.closed(c); }); });
        var segW = 44 + 16, x1 = xx + 8, x2 = xx + 8 + 44;
        // barra de entrada de las ramas en paralelo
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
        xx = x2; powered = powered && nodeOk; if (n.length === 1) { /* espacio según el ancho del contacto */ }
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
