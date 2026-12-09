/* Simulateur de contacteurs : schémas de commande avec contacteurs, auto-maintien, verrouillage et relais temporisé. Tu manœuvres le montage en temps réel et tu peux simuler des pannes. */
(function (G) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  /* Notation abrégée des contacts: [Name, 'NO'|'NC'], branche = liste en série, nœud = liste de branches (en parallèle) */
  var C = function (k, t, lab) { return { k: k, t: t, lab: lab || k }; };

  function circuits() {
    return [
      { id: 'halt', name: 'Auto-maintien (démarrage moteur)', info: 'Un bouton-poussoir marche S2, un bouton-poussoir arrêt S1, un disjoncteur-moteur F1 et un contacteur K1 maintenu par son propre contact auxiliaire.',
        inputs: [{ k: 'S2', lab: 'Marche (S2)', kind: 'push' }, { k: 'S1', lab: 'Arrêt (S1)', kind: 'push' }, { k: 'F1', lab: 'Fais déclencher F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Moteur en marche' }], faults: [['', 'Aucune panne'], ['nohold', 'Contact d’auto-maintien de K1 non raccordé'], ['s1no', 'Bouton arrêt S1 câblé en contact NO au lieu de NF'], ['holdnc', 'Contact auxiliaire de K1 en NF (21/22) au lieu de NO (13/14)']],
        build: function (f) {
          var s2 = [C('S2', 'NO', 'S2 marche')], hold = [C('K1', f === 'holdnc' ? 'NC' : 'NO', 'K1')];
          var par = f === 'nohold' ? [s2] : [s2, hold];
          return { rungs: [{ coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', f === 's1no' ? 'NO' : 'NC', 'S1 arrêt')]], par] }], hints: {} };
        },
        test: function (S) {
          var r = [], ok;
          S.reset(); S.step(2);
          ok = !S.q('K1'); r.push([ok, 'État initial : K1 est au repos']);
          S.press('S2'); S.step(2); var ona = S.q('K1'); S.release('S2'); S.step(2);
          r.push([ona, 'Appuie sur Marche : K1 colle']);
          r.push([S.q('K1') && !S.fl, 'Relâche Marche : K1 reste collé (auto-maintien)']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1'), 'Appuie sur Arrêt : K1 décolle et reste au repos']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2); S.set('F1', true); S.step(2);
          r.push([!S.q('K1'), 'Le disjoncteur-moteur déclenche : K1 décolle']);
          S.set('F1', false); S.step(2);
          r.push([!S.q('K1'), 'Protection réarmée : le moteur ne redémarre pas tout seul (protection contre le redémarrage)']);
          return r;
        } },
      { id: 'wende', exclusive: [['K1', 'K2']], name: 'Inversion du sens de rotation avec verrouillage', info: 'Marche avant/arrière avec deux contacteurs, K1 et K2. Le verrouillage croisé (contact NF de K2 dans la bobine de K1 et inversement) empêche un court-circuit entre phases dans le circuit de puissance.',
        inputs: [{ k: 'S2', lab: 'Avant (S2)', kind: 'push' }, { k: 'S3', lab: 'Arrière (S3)', kind: 'push' }, { k: 'S1', lab: 'Arrêt (S1)', kind: 'push' }, { k: 'F1', lab: 'Fais déclencher F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Rotation avant' }, { k: 'K2', lab: 'Rotation arrière' }], faults: [['', 'Aucune panne'], ['nolock1', 'Il manque le contact NF de K2 dans le circuit de la bobine K1'], ['nolock2', 'Il manque le contact NF de K1 dans le circuit de la bobine K2'], ['nolockall', 'Sans verrouillage']],
        build: function (f) {
          var base = function (btn, self, other, lock) {
            var nodes = [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 arrêt')]], [[C(btn, 'NO', btn)], [C(self, 'NO', self)]]];
            if (lock) nodes.push([[C(other, 'NC', other)]]);
            return { coil: self, nodes: nodes };
          };
          return { rungs: [base('S2', 'K1', 'K2', f !== 'nolock1' && f !== 'nolockall'), base('S3', 'K2', 'K1', f !== 'nolock2' && f !== 'nolockall')], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && !S.q('K2'), 'Avant : K1 colle et reste collé']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([!S.crash, 'Arrière pendant la marche avant : K1 et K2 ne doivent JAMAIS être collés en même temps']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(2);
          r.push([!S.q('K1') && !S.q('K2'), 'Arrêt : les deux contacteurs décollent']);
          S.press('S3'); S.step(2); S.release('S3'); S.step(2);
          r.push([S.q('K2') && !S.q('K1'), 'Arrière : K2 colle et reste collé']);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([!S.crash, 'Avant pendant la marche arrière : pas de double enclenchement']);
          return r;
        },
        warn: function (S) { return S.crash ? 'COURT-CIRCUIT : K1 et K2 étaient collés en même temps. Dans le circuit de puissance, les contacts d’inversion auraient relié deux phases entre elles. Ajoute le verrouillage (contact NF de K1/K2 dans la bobine de l’autre). Remets à zéro avec « Réinitialiser ».' : ''; } },
      { id: 'sd', name: 'Démarrage étoile-triangle avec relais temporisé', info: 'K1 ligne, K2 étoile, K3 triangle. Après la phase de lancement, le relais temporisé T1 (retard au travail de 3 s) bascule d’étoile en triangle. Les contacts NF de K2 et K3 assurent le verrouillage croisé.',
        inputs: [{ k: 'S2', lab: 'Marche (S2)', kind: 'push' }, { k: 'S1', lab: 'Arrêt (S1)', kind: 'push' }, { k: 'F1', lab: 'Fais déclencher F1', kind: 'toggle' }],
        lamps: [{ k: 'K1', lab: 'Ligne K1' }, { k: 'K2', lab: 'Étoile K2' }, { k: 'K3', lab: 'Triangle K3' }], faults: [['', 'Aucune panne'], ['nolock', 'Il manque le verrouillage K2/K3'], ['noT1', 'Relais temporisé T1 non raccordé (le moteur reste en étoile)']],
        timers: { T1: 3000 }, exclusive: [['K2', 'K3']],
        build: function (f) {
          var r1 = { coil: 'K1', nodes: [[[C('F1', 'NC', 'F1')]], [[C('S1', 'NC', 'S1 arrêt')]], [[C('S2', 'NO', 'S2 marche')], [C('K1', 'NO', 'K1')]]] };
          var rt = { coil: 'T1', timer: true, nodes: f === 'noT1' ? [[[C('K1', 'NO', 'K1')]], [[C('S1', 'NO', 'ouvert')]]] : [[[C('K1', 'NO', 'K1')]]] };
          var r2 = { coil: 'K2', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NC', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K3', 'NC', 'K3')]]]) };
          var r3 = { coil: 'K3', nodes: [[[C('K1', 'NO', 'K1')]], [[C('T1', 'NO', 'T1')]]].concat(f === 'nolock' ? [] : [[[C('K2', 'NC', 'K2')]]]) };
          return { rungs: [r1, rt, r2, r3], hints: {} };
        },
        test: function (S) {
          var r = [];
          S.reset(); S.step(2);
          S.press('S2'); S.step(2); S.release('S2'); S.step(2);
          r.push([S.q('K1') && S.q('K2') && !S.q('K3'), 'Marche : K1 + K2 (étoile) collent']);
          S.step(40);
          r.push([S.q('K1') && !S.q('K2') && S.q('K3'), 'Après 3 s : l’étoile décolle, le triangle K3 colle']);
          r.push([!S.crash, 'Pendant la commutation, K2 et K3 ne doivent jamais être collés en même temps']);
          S.press('S1'); S.step(2); S.release('S1'); S.step(5);
          r.push([!S.q('K1') && !S.q('K2') && !S.q('K3'), 'Arrêt : tout décolle']);
          return r;
        },
        warn: function (S) { return S.crash ? 'COURT-CIRCUIT : K2 (étoile) et K3 (triangle) étaient collés en même temps (le verrouillage croisé manque lors de la commutation). Remets à zéro avec « Réinitialiser ».' : ''; } }
    ];
  }

  /* ---- Logique ---- */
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

  /* ---- Dessin ---- */
  function symbolContact(x, y, c, closed, power) {
    // x,y : milieu de la borne gauche, largeur 44
    var col = power ? '#0E9F4F' : '#1B2028', s = '';
    s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 12) + '" y2="' + y + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + y + '" x2="' + (x + 44) + '" y2="' + y + '" stroke="' + (power && closed ? '#0E9F4F' : '#1B2028') + '" stroke-width="2"/>';
    s += '<line x1="' + (x + 12) + '" y1="' + (y - 8) + '" x2="' + (x + 12) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/><line x1="' + (x + 32) + '" y1="' + (y - 8) + '" x2="' + (x + 32) + '" y2="' + (y + 8) + '" stroke="' + col + '" stroke-width="2"/>';
    if (c.t === 'NC') s += '<line x1="' + (x + 12) + '" y1="' + (y + 8) + '" x2="' + (x + 32) + '" y2="' + (y - 8) + '" stroke="' + col + '" stroke-width="1.6"/>';
    if (c.k === 'F1') s += '<path d="M' + (x + 16) + ' ' + (y + 12) + ' h12 v-4" fill="none" stroke="' + col + '" stroke-width="1.2"/>';
    if (!closed && c.t === 'NO') s += '<line x1="' + (x + 12) + '" y1="' + y + '" x2="' + (x + 32) + '" y2="' + y + '" stroke="#C3C9D0" stroke-width="0" />';
    s += '<text x="' + (x + 22) + '" y="' + (y - 14) + '" font-size="10" text-anchor="middle" font-family="Arial" fill="#1B2028" font-weight="700">' + esc(c.lab) + '</text>';
    s += '<text x="' + (x + 22) + '" y="' + (y + 22) + '" font-size="8" text-anchor="middle" font-family="Arial" fill="#6B7480">' + (c.t === 'NO' ? 'Contact NO' : 'Contact NF') + '</text>';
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
      s += '<text x="26" y="' + (L.y + 8) + '" font-size="8.5" font-family="Arial" fill="#6B7480" font-weight="700">Ligne de courant ' + (layouts.indexOf(L) + 1) + (r.timer ? ' · relais temporisé ' + (sim.timers[r.coil] / 1000) + ' s' : '') + '</text>';
      r.nodes.forEach(function (n) {
        var nodeOk = n.some(function (b) { return b.every(function (c) { return sim.closed(c); }); });
        var segW = 44 + 16, x1 = xx + 8, x2 = xx + 8 + 44;
        // barre d’entrée des branches en parallèle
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
        xx = x2; powered = powered && nodeOk; if (n.length === 1) { /* espacement : largeur du contact */ }
        xx += 8;
      });
      // bobine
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
