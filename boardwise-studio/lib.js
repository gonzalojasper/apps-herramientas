/* Schaltschrank Studio - Modell, Bibliothek, Stückliste, Prüfungen. Ohne Abhängigkeiten. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm pro Teilungseinheit

  var POLTXT = { '1P': '1-pole', '1P+N': '1+N-pole', '2P': '2-pole', '3P': '3-pole', '3P+N': '3+N-pole', '4P': '4-pole' };
  var nz = function (n) { return String(n); };

  /* Gerätefamilien. opts = wählbare Eigenschaften, def = Standard, w = Breite in TE (typische Herstellerwerte). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Main switch', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Main switch ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Load-break switch, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Circuit breaker', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], kA: [6, 10], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16, kA: 6 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Circuit breaker ' + p.ch + p.In + ' ' + p.poles + ' · ' + (p.kA || 6) + ' kA'; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Miniature circuit breaker (MCB), ' + POLTXT[p.poles] + ', trip curve ' + p.ch + ', ' + p.In + ' A, ' + (p.kA || 6) + ' kA'; } },
    fi: { cat: 'schutz', label: 'RCD', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'RCD ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA Type ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Residual-current device (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, Type ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'RCBO', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'RCBO ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA Type ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Combined RCD and breaker (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, Type ' + p.rt; } },
    kompakt: { cat: 'schutz', label: 'RCBO, 1 module', des: 'F', kind: 'rcbo',
      opts: { ch: ['B', 'C'], In: [6, 10, 13, 16] },
      def: { poles: '1P+N', ch: 'B', In: 16, rt: 'A', mA: 30 },
      w: function () { return 1; },
      name: function (p) { return 'RCBO ' + p.ch + p.In + ' 1P+N · 1 module'; },
      short: function (p) { return p.ch + p.In; },
      data: function () { return 'RCBO, Type A, 30 mA, 6 kA'; } },
    sls: { cat: 'schutz', label: 'Selective main breaker', des: 'F', kind: 'breaker',
      opts: { In: [35, 50, 63] }, def: { poles: '3P', In: 35 },
      w: function () { return 4.5; },
      name: function (p) { return 'Selective main breaker E' + p.In + ' 3P'; },
      short: function (p) { return 'SMB E' + p.In; },
      data: function () { return 'Selective main circuit breaker for DIN rail mounting, typically 4.5 modules wide'; } },
    klemme: { cat: 'klemmen', label: 'Terminal block', des: 'X', kind: 'clamp',
      opts: { leiter: ['L1 brown', 'L2 black', 'L3 gray', 'N blue', 'PE green-yellow'], sec: [2.5, 4, 6, 10, 16] },
      def: { leiter: 'L3 gray', sec: 6 },
      w: function (p) { return p.sec <= 6 ? 0.5 : 1; },
      name: function (p) { return 'Terminal block ' + p.leiter + ' · ' + nz(p.sec) + ' mm²'; },
      short: function (p) { return p.leiter.split(' ')[0]; },
      data: function (p) { return (p.leiter.startsWith('PE ') ? 'Ground terminal block (PE)' : 'Feed-through terminal block') + ', ' + (p.sec <= 6 ? '½ module in the layout (UT 6 is typically 8.2 mm wide)' : '1 module in the layout. Check the actual width.'); } },
    schiene: { cat: 'klemmen', label: 'Busbar', des: '', kind: 'accessory',
      opts: { poles: ['1P', '3P'] }, def: { poles: '3P' },
      w: function () { return 0; },
      name: function (p) { return 'Busbar ' + p.poles + ' · 12 modules'; },
      short: function () { return 'PS'; },
      data: function () { return 'Busbar spanning 12 modules. Takes up no additional module space. Check the connection and device compatibility.'; } },
    feld: { cat: 'klemmen', label: 'Meter enclosure', des: '', kind: 'accessory',
      opts: { var: ['Electronic meter mount', 'Three-point mount'] }, def: { var: 'Electronic meter mount' },
      w: function () { return 0; },
      name: function (p) { return 'Meter enclosure · ' + p.var.replace('BKE-I for eHZ', 'Electronic meter mount'); },
      short: function () { return 'MTR'; },
      data: function () { return 'Meter compartment, communications space, and a breaker compartment. Check the dimensions and configuration against your utility\'s connection requirements.'; } },
    spd: { cat: 'schutz', label: 'Surge protection', des: 'F', kind: 'spd',
      opts: { var: ['Type 1+2 · 3P+N', 'Type 2 · 3P+N', 'Type 2 · 1P+N', 'Type 3 · 1P+N'] }, def: { var: 'Type 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Surge protection ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Type ', 'T'); },
      data: function (p) { return 'Surge protective device (SPD), ' + p['var'] + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Motor protection switch', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Motor protection switch ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return '3-pole motor protection switch, adjustable range ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Contactor', des: 'K', kind: 'contactor',
      opts: { var: ['Modular contactor, 2 NO', 'Modular contactor, 4 NO', 'Power contactor 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Power contactor 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Power contactor 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Modular contactor, 2 NO': 2, 'Modular contactor, 4 NO': 4, 'Power contactor 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, coil ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, coil voltage ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relays / timers', des: 'K', kind: 'relay',
      opts: { var: ['Impulse relay, 1 NO', 'Impulse relay, 2 NO', 'Stairwell timer', 'Multifunction timer relay', 'Interface relay, 1 changeover contact, 24 V', 'Interface relay, 2 changeover contacts, 24 V', 'Digital time switch', 'Dusk switch'] },
      def: { 'var': 'Impulse relay, 1 NO' },
      w: function (p) { return { 'Impulse relay, 1 NO': 1, 'Impulse relay, 2 NO': 2, 'Stairwell timer': 2, 'Multifunction timer relay': 1, 'Interface relay, 1 changeover contact, 24 V': 1, 'Interface relay, 2 changeover contacts, 24 V': 1, 'Digital time switch': 2, 'Dusk switch': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Impulse relay', 'IR').replace('Interface relay', 'IFR').replace('Stairwell timer', 'STT').replace('Multifunction timer relay', 'MTR').replace('Digital time switch', 'CLK').replace('Dusk switch', 'DUSK').split(',')[0]; },
      data: function (p) { return p['var'] === 'Digital time switch' ? 'DIN rail digital time switch' : p['var'] + ', DIN rail mount'; } },
    psu: { cat: 'auto', label: '24 V DC power supply', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return '24 V DC power supply ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Switch-mode power supply, 230 V AC input / 24 V DC output, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Controls / PLCs', des: 'A', kind: 'plc',
      opts: { var: ['Logic module, 8 inputs/4 outputs', 'Expansion module, 4 inputs/4 outputs', 'Compact PLC, 14 inputs/10 outputs', 'Compact PLC, 24 inputs/16 outputs'] }, def: { 'var': 'Logic module, 8 inputs/4 outputs' },
      w: function (p) { return { 'Logic module, 8 inputs/4 outputs': 4, 'Expansion module, 4 inputs/4 outputs': 2, 'Compact PLC, 14 inputs/10 outputs': 8, 'Compact PLC, 24 inputs/16 outputs': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('PLC') >= 0 ? 'PLC' : (p['var'].indexOf('Exp.') === 0 ? 'EXT' : 'LOGIC'); },
      data: function (p) { return p['var'] + ', DIN rail mount'; } },
    meter: { cat: 'messen', label: 'Meters / instruments', des: 'P', kind: 'meter',
      opts: { var: ['1-phase active energy meter, 63 A', '3-phase active energy meter, 63 A', 'Voltmeter, 0–500 V', 'Ammeter, 5 A (current transformer input)', 'Hour meter'] }, def: { 'var': '3-phase active energy meter, 63 A' },
      w: function (p) { return { '1-phase active energy meter, 63 A': 2, '3-phase active energy meter, 63 A': 4, 'Voltmeter, 0–500 V': 2, 'Ammeter, 5 A (current transformer input)': 2, 'Hour meter': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Ammeter/.test(p['var']) ? 'A' : /Hour/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', DIN rail mount'; } },
    term: { cat: 'klemmen', label: 'Terminals / outlets', des: 'X', kind: 'term',
      opts: { var: ['12-position neutral terminal block', '12-position ground terminal block (PE)', '4-pole distribution block, 125 A', 'DIN rail socket outlet'] }, def: { 'var': '12-position neutral terminal block' },
      w: function (p) { return { '12-position neutral terminal block': 2, '12-position ground terminal block (PE)': 2, '4-pole distribution block, 125 A': 4, 'DIN rail socket outlet': 3, 'DIN rail Schuko outlet': 3 }[p['var']]; },
      name: function (p) { return p['var'].replace('Schuko outlet', 'socket outlet'); },
      short: function (p) { return /^N-/.test(p['var']) ? 'N' : /^PE/.test(p['var']) ? 'PE' : /outlet/.test(p['var']) ? 'OUT' : 'DB'; },
      data: function (p) { return p.var.replace('Schuko outlet', 'socket outlet'); } },
    lamp: { cat: 'klemmen', label: 'Indicator lights / push buttons', des: 'H', kind: 'lamp',
      opts: { var: ['Indicator light', 'Push button'], color: ['green', 'red', 'yellow', 'white', 'blue'] }, def: { 'var': 'Indicator light', color: 'green' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Indicator light' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Filler plate', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Filler plate ' + p.TE + ' modules'; },
      short: function () { return ''; },
      data: function (p) { return 'Filler plate ' + p.TE + ' modules'; } }
  };

  var CATS = [
    { id: 'all', label: 'Popular' },
    { id: 'schutz', label: 'Protection' },
    { id: 'steuern', label: 'Controls' },
    { id: 'messen', label: 'Take measurements' },
    { id: 'auto', label: 'Automation' },
    { id: 'klemmen', label: 'Terminals' }
  ];

  var POP = [ // beliebte Varianten (Startansicht)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Type 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Power contactor 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Impulse relay, 1 NO' }],
    ['meter', { 'var': '3-phase active energy meter, 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Logic module, 8 inputs/4 outputs' }],
    ['term', { 'var': '12-position neutral terminal block' }], ['term', { 'var': '12-position ground terminal block (PE)' }], ['lamp', { 'var': 'Indicator light', color: 'green' }], ['blank', { TE: 1 }], ['klemme', {}], ['kompakt', {}], ['sls', {}], ['schiene', {}], ['feld', {}]
  ];

  function spec(type, p) {
    var f = FAM[type];
    return { type: type, p: p, name: f.name(p), short: f.short(p), w: f.w(p), data: f.data(p), cat: f.cat };
  }

  var VARS = null;
  function allVariants() {
    if (VARS) return VARS;
    var out = [];
    Object.keys(FAM).forEach(function (t) {
      var f = FAM[t], keys = Object.keys(f.opts);
      var rec = function (i, cur) {
        if (i === keys.length) {
          if (f.valid && !f.valid(cur)) return;
          out.push(spec(t, Object.assign({}, cur)));
          return;
        }
        f.opts[keys[i]].forEach(function (v) { var c = Object.assign({}, cur); c[keys[i]] = v; rec(i + 1, c); });
      };
      rec(0, Object.assign({}, f.def));
    });
    VARS = out;
    return out;
  }

  var norm = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9äöüß+,.]/g, ''); };
  function search(q, cat) {
    var all = allVariants();
    q = (q || '').trim();
    if (!q) {
      if (cat && cat !== 'all') return all.filter(function (v) { return v.cat === cat; }).slice(0, 60);
      return POP.map(function (a) { return spec(a[0], Object.assign({}, FAM[a[0]].def, a[1])); });
    }
    var toks = q.toLowerCase().split(/\s+/).map(norm).filter(Boolean);
    var res = all.filter(function (v) {
      if (cat && cat !== 'all' && v.cat !== cat) return false;
      var hay = norm(v.name + ' ' + v.data);
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    return res.slice(0, 80);
  }

  /* Leiter eines Geräts (für die Kabelfarben) */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'klemme') return [FAM.klemme.short(p)];
    if (t === 'feld' || (t === 'schiene' && p.poles === '1P')) return [];
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Power contactor 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Modular contactor, 4 NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /3-phase/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/1-phase/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^N-/.test(p['var']) ? ['N'] : /^PE/.test(p['var']) ? ['PE'] : [];
    if (t === 'rel' || t === 'plc' || t === 'lamp' || t === 'blank') return [];
    if (pl === '1P') return [ph];
    if (pl === '1P+N' || pl === '2P') return [ph, 'N'];
    if (pl === '3P') return ['L1', 'L2', 'L3'];
    return ['L1', 'L2', 'L3', 'N'];
  }
  function currentOf(it) { return it.p.In || 0; }
  function isRcbo(it) { return FAM[it.t].kind === 'rcbo'; }
  function isCircuit(it) { return it.t === 'ls' || isRcbo(it) || it.t === 'mpm' || it.t === 'psu'; }
  function isSinglePh(it) { var c = conductors(it); return c.length >= 1 && c.length <= 2 && c[0] !== 'N' && c[0] !== 'PE' && it.t !== 'klemme' && it.t !== 'schiene'; }

  /* ---------- Modell ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'New project', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', anschluss: 'dreiphasig', datum: new Date().toISOString().slice(0, 10) },
      rails: opt.rails || 2, te: opt.te || 24, items: [] };
  }
  function sorted(proj) { return proj.items.slice().sort(function (a, b) { return a.r - b.r || a.x - b.x; }); }
  function itemW(it) { return FAM[it.t].w(it.p); }
  function fits(proj, r, x, w, ignoreId) {
    if (r < 0 || r >= proj.rails || x < 0 || x + w > proj.te) return false;
    return !proj.items.some(function (o) { return itemW(o) > 0 && o.id !== ignoreId && o.r === r && x < o.x + itemW(o) && o.x < x + w; });
  }
  function firstFree(proj, w, r0) {
    for (var r = r0 || 0; r < proj.rails; r++) for (var x = 0; x + w <= proj.te; x += 0.5) if (fits(proj, r, x, w)) return { r: r, x: x };
    for (r = 0; r < (r0 || 0); r++) for (x = 0; x + w <= proj.te; x += 0.5) if (fits(proj, r, x, w)) return { r: r, x: x };
    return null;
  }
  function phaseLoad(proj) {
    var s = { L1: 0, L2: 0, L3: 0 };
    proj.items.forEach(function (it) {
      if (!isCircuit(it) && it.t !== 'fi') return;
      if (it.t === 'fi') return;
      var c = conductors(it);
      if (it.t === 'mpm') { return; }
      var I = currentOf(it);
      var ph = c.filter(function (x) { return x === 'L1' || x === 'L2' || x === 'L3'; });
      if (ph.length === 1) s[ph[0]] += I; else if (ph.length === 3) { s.L1 += I; s.L2 += I; s.L3 += I; }
    });
    return s;
  }
  function autoPhase(proj) {
    if (mono(proj)) return 'L1';
    var s = phaseLoad(proj), best = 'L1';
    ['L1', 'L2', 'L3'].forEach(function (k) { if (s[k] < s[best]) best = k; });
    return best;
  }
  function addItem(proj, type, p, r, x) {
    var it = { id: newId(), t: type, p: Object.assign({}, FAM[type].def, p), ph: 'L1', lab: '', bn: '', hs: '', r: r, x: x };
    it.ph = autoPhase(proj);
    proj.items.push(it);
    return it;
  }
  function designators(proj) {
    var cnt = {}, map = {};
    sorted(proj).forEach(function (it) {
      var d = FAM[it.t].des;
      if (!d) return;
      cnt[d] = (cnt[d] || 0) + 1;
      map[it.id] = '-' + d + cnt[d];
    });
    return map;
  }
  /* Gruppen (FI -> nachgeschaltete Geräte) in Lesereihenfolge */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'sls' || it.t === 'spd' || (it.t === 'meter' && /energy/i.test(it.p['var']))) { chain.push(it); return; }
      if (it.t === 'fi') { cur = { fi: it, circuits: [] }; gs.push(cur); return; }
      if (isCircuit(it)) {
        if (isRcbo(it)) { gs.push({ fi: null, own: it, circuits: [it] }); cur = null; return; }
        if (!cur) { cur = { fi: null, circuits: [] }; gs.push(cur); }
        cur.circuits.push(it); return;
      }
      other.push(it);
    });
    return { chain: chain, groups: gs, other: other };
  }
  function mono(proj) { return proj.meta.anschluss === 'einphasig'; }
  function connection(proj) { return mono(proj) ? 'SINGLE-PHASE (L1, N, PE)' : 'THREE-PHASE (L1, L2, L3, N, PE)'; }
  function network(proj) { return (proj.meta.netz || '').split(' ')[0]; }
  // Display names for the stored grounding codes.
  var NETS = { 'TN-C-S': 'Bonded neutral', 'TN-S': 'Separate N and ground', 'TT': 'Local ground rod', 'TN-C': 'Combined PEN' };
  function netLabel(code) { return NETS[code] || code; }
  var QUER = { 6: 1.5, 10: 1.5, 13: 1.5, 16: 2.5, 20: 2.5, 25: 4, 32: 6, 40: 10, 50: 16, 63: 25 };
  var cables = [];
  [3, 4, 5].forEach(function (n) {
    [1.5, 2.5, 4, 6, 10, 16, 25].forEach(function (q) { cables.push('Cable ' + n + '×' + nz(q) + ' mm²'); });
  });
  function cable(it) {
    if (it.cable) return it.cable.replace(/^NYM-J /, 'Cable ');
    if (!QUER[it.p.In]) return 'Cable unspecified';
    var cores = conductors(it).includes('L2') && conductors(it).includes('L3') ? 5 : 3;
    return 'Cable ' + cores + '×' + nz(QUER[it.p.In]) + ' mm²';
  }
  function purpose(it) {
    if (it.use) return it.use;
    if (/outlet|socket|receptacle|\bcee\b/i.test(it.lab)) return 'Outlets';
    if (/\blight(s|ing)?\b/i.test(it.lab)) return 'Residential lighting';
    return '';
  }
  // Geldbeträge werden intern in Cent geführt. Leere Preise bleiben offen.
  function priceCents(value) {
    var s = String(value == null ? '' : value).trim();
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s)) return null;
    var parts = s.replace(/,/g, '').split('.');
    var cents = Number(parts[0]) * 100 + Number(((parts[1] || '') + '00').slice(0, 2));
    return Number.isSafeInteger(cents) ? cents : null;
  }
  var euros = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function money(cents) { return cents == null ? '–' : euros.format(cents / 100); }
  function bom(proj) {
    var rows = new Map();
    sorted(proj).forEach(function (it) {
      var sp = spec(it.t, it.p), price = it.cents == null ? null : it.cents;
      var key = JSON.stringify([it.t, sp.name, it.bn || '', it.hs || '', price]);
      if (!rows.has(key)) rows.set(key, { pos: rows.size + 1, n: 0, ids: [], name: sp.name, data: sp.data, bn: it.bn || '', hs: it.hs || '', te: sp.w, t: it.t, cents: price });
      var row = rows.get(key);
      row.n++;
      row.ids.push(it.id);
    });
    return Array.from(rows.values());
  }
  function total(rows) { return rows.reduce(function (sum, r) { return sum + (r.cents || 0) * r.n; }, 0); }
  function usage(proj) {
    var blanks = proj.items.reduce(function (a, it) { return a + (it.t === 'blank' ? itemW(it) : 0); }, 0);
    var used = proj.items.reduce(function (a, it) { return a + itemW(it); }, 0), cap = proj.rails * proj.te;
    return { used: used, cap: cap, free: cap - used, reserve: cap - used + blanks, pct: cap ? Math.round(used / cap * 100) : 0 };
  }

  /* ---------- Plausibilitätsprüfung (Hinweise, keine Abnahme) ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'No devices yet', 'Add devices from the library.'); return out; }
    var marks = designators(proj);
    var hs = proj.items.filter(function (it) { return it.t === 'hs'; });
    var sls = proj.items.filter(function (it) { return it.t === 'sls'; });
    var breakers = proj.items.filter(function (it) { return it.t === 'ls' || isRcbo(it); });
    if (!hs.length && !sls.length) add('info', 'Check how to disconnect power', 'Document the disconnect location in the panel or upstream.');
    if (!proj.items.some(function (it) { return it.t === 'spd'; })) add('info', 'Check surge protection', 'Review the surge protection design, including upstream SPDs, (IEC 60364; check your local code).');
    if (network(proj) === 'TN-C') add('warn', 'Confirm where the PEN conductor splits', 'The diagram shows separate N and PE conductors. Check the grounding system at the panel and where the PEN conductor splits.');
    g.groups.forEach(function (gr) {
      gr.circuits.forEach(function (it) {
        if (it.t !== 'ls' && !isRcbo(it)) return;
        var fi = gr.own || gr.fi, use = purpose(it), id = marks[it.id];
        var socket = use === 'Outlets', lighting = use === 'Residential lighting';
        if ((!fi || fi.p.mA > 30) && (socket || lighting || (!use && it.p.In <= 32))) {
          var text = socket ? 'General-access outlets rated up to 32 A usually call for 30 mA additional protection (IEC 60364 practice).' :
            lighting ? 'Residential lighting circuits usually call for 30 mA additional protection (IEC 60364 practice).' :
            'Circuit use is unspecified. Check whether this outgoing circuit needs additional protection.';
          add(lighting || (socket && it.p.In <= 32) ? 'warn' : 'info', id + ' · Check additional protection', text + ' RCD assignment in the diagram: ' + (fi ? marks[fi.id] + ', ' + fi.p.mA + ' mA.' : 'no RCD.') + ' Check your local code.');
        }
        if (gr.fi && it.p.In > gr.fi.p.In) add('warn', id + ' · Check the RCD current rating', 'The outgoing circuit has a higher current rating than ' + marks[gr.fi.id] + '. Check the overload protection of the RCD.');
        if (gr.fi && !conductors(it).filter(function (c) { return /^L/.test(c); }).every(function (c) { return conductors(gr.fi).includes(c); })) add('warn', id + ' · Check the phase assignment', 'The assigned RCD doesn\'t carry all the line conductors planned for this circuit.');
        if (it.iz == null && it.cable) {
          var section = /×([\d,]+) mm²/.exec(it.cable);
          if (section && Number(section[1].replace(',', '.')) < QUER[it.p.In]) add('info', id + ' · Check the conductor cross-section', 'The selected cross-section is below the typical design value for ' + it.p.In + ' A. Determine Iz for the actual installation conditions.');
        }
        if (it.iz != null && it.p.In > it.iz) add('warn', id + ' · Protection rating exceeds Iz', it.p.In + ' A exceeds the specified ampacity of ' + nz(it.iz) + ' A. Check the cable and protective device.');
        var cores = it.cable && /^(?:NYM-J|Cable) (\d+)×/.exec(it.cable);
        var required = conductors(it).length + 1;
        if (cores && Number(cores[1]) < required) add('warn', id + ' · Check the conductor count', 'The selected cable has too few conductors for the planned live conductors and the ground conductor.');
      });
      if (gr.fi && gr.circuits.length > 6) add('info', marks[gr.fi.id] + ' · Check continuity of service', gr.circuits.length + ' outgoing circuits are assigned to this RCD based on device position. Review how the circuits are grouped.');
    });
    proj.items.filter(function (it) { return it.t === 'term' && /outlet/.test(it.p.var); }).forEach(function (it) {
      add('info', marks[it.id] + ' · Panel outlet', 'On site, identify the protected circuit that supplies the outlet. Verify its additional (RCD) protection against your local code. The diagram shows no circuit assignment for this accessory.');
    });
    if (breakers.some(function (it) { return it.iz == null; })) add('info', 'Ampacity unspecified', 'Determine Iz for the selected cross-section based on the installation method, cable grouping, temperature, and number of current-carrying conductors. Enter Iz for the outgoing circuit. Also check voltage drop and disconnection requirements (IEC 60364; check your local code).');
    sls.forEach(function (it) {
      if (!breakers.length) return;
      var critical = breakers.filter(function (b) { return b.p.In >= it.p.In; });
      add(critical.length ? 'warn' : 'info', marks[it.id] + ' · Check coordination between the selective main breaker and the breaker',
        (critical.length ? 'The outgoing circuit current equals or exceeds the selective main breaker rating. ' : '') + 'Use the expected short-circuit current to check the device pair in the manufacturer\'s selective coordination table.');
    });
    if (mono(proj)) {
      var tri = proj.items.filter(function (it) { return conductors(it).includes('L2') && conductors(it).includes('L3'); });
      if (tri.length) add('warn', 'Three-phase devices on a single-phase supply', tri.length + ' devices are set up for multiple phases. Check the supply configuration and device type.');
    }
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'Breaker rating exceeds main switch rating', it.p.ch + it.p.In + ' exceeds the main switch rating of ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (!mono(proj) && mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Uneven phase loading', 'Total rated current on L1: ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Distribute single-phase circuits evenly across L1/L2/L3. You can select the phase in the device settings.');
    if (u.cap && u.reserve / u.cap < 0.2) add('warn', 'Limited spare space', 'Spare space including filler plates: ' + nz(u.reserve) + ' of ' + u.cap + ' modules (' + Math.round(u.reserve / u.cap * 100) + ' %). Allow about 20 % spare space when planning a residential panel.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'No additional warnings', 'Address the outstanding checks when sizing the installation.');
    return out;
  }

  /* ---------- Beispielprojekt: Einfamilienhaus ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'The Miller Family'; p.meta.objekt = 'Single-family home subpanel, 12 kW'; p.meta.adresse = '12 Sample St, New York, NY 10115'; p.meta.bearbeiter = 'Sample project';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'Main switch');
    put('spd', { 'var': 'Type 2 · 3P+N' }, 'Surge protection');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'RCD group 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Range');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Kitchen outlets', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Dishwasher', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Washing machine', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Living room outlets', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Bedroom outlets', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'First-floor lighting', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Second-floor lighting', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'RCD group 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Bathroom outlets', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Kids\' room', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garage', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Outdoor lighting', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'EV charger / heating', 'L1');
    put('rel', { 'var': 'Impulse relay, 1 NO' }, 'Hallway light');
    put('term', { 'var': '12-position neutral terminal block' }, '');
    put('term', { 'var': '12-position ground terminal block (PE)' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    mono: mono, network: network, netLabel: netLabel, connection: connection, cables: cables, purpose: purpose, isRcbo: isRcbo,
    priceCents: priceCents, money: money, total: total, conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
