/* Tablou Studio - model, bibliotecă, listă de materiale, verificări. Fără dependențe. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm pe modul

  var POLTXT = { '1P': '1 pole', '1P+N': '1P+N', '2P': '2 poles', '3P': '3 poles', '3P+N': '3P+N', '4P': '4 poles' };
  var nz = function (n) { return String(n); };

  /* Familii de aparate. opts = proprietăți, def = implicit, w = lățime în module (valori tipice de producător). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Main isolator', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Main isolator ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Load-break switch, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Circuit breaker (MCB)', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'MCB ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Modular miniature circuit breaker (MCB), ' + POLTXT[p.poles] + ', curve ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Residual-current switch (RCCB)', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'RCCB ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA type ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Residual-current circuit breaker (RCCB), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, type ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Combined RCD + MCB', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'RCBO ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA type ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Residual-current breaker with overcurrent protection (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, type ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Surge protective device', des: 'F', kind: 'spd',
      opts: { var: ['Type 1+2 · 3P+N', 'Type 2 · 3P+N', 'Type 2 · 1P+N', 'Type 3 · 1P+N'] }, def: { var: 'Type 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'SPD ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Type ', 'T'); },
      data: function (p) { return 'Surge protective device (SPD), ' + p['var'] + ', Uc 275 V'; } },
    lsn: { cat: 'schutz', label: 'MCB 1P+N, 1 module', des: 'F', kind: 'breaker',
      opts: { ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32], kA: ['4.5', '6'] }, def: { ch: 'C', In: 16, kA: '4.5' }, fix: { poles: '1P+N' },
      w: function () { return 1; },
      name: function (p) { return 'MCB ' + p.ch + p.In + ' 1P+N (1 module) ' + (p.kA || '4.5') + ' kA'; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return '1P+N miniature circuit breaker on a single module, curve ' + p.ch + ', ' + p.In + ' A, ' + (p.kA || '4.5') + ' kA'; } },
    sfz: { cat: 'schutz', label: 'Fused load-break switch', des: 'F', kind: 'fswitch',
      opts: { rol: ['Main', 'Outgoing'], fz: ['D02', '10×38'], poles: ['1P', '1P+N', '3P', '3P+N'], In: [2, 4, 6, 10, 16, 20, 25, 32, 35, 50, 63] },
      def: { rol: 'Main', fz: 'D02', poles: '3P', In: 63 },
      valid: function (p) { return (p.fz === 'D02' ? [16, 20, 25, 35, 50, 63] : [2, 4, 6, 10, 16, 20, 25, 32]).indexOf(p.In) >= 0; },
      w: function (p) { return (p.fz === 'D02' ? { '1P': 2, '1P+N': 3, '3P': 5, '3P+N': 6 } : { '1P': 1, '1P+N': 2, '3P': 3, '3P+N': 4 })[p.poles]; },
      name: function (p) { return 'Fuse switch ' + p.fz + ' ' + p.poles + ' ' + p.In + ' A' + (p.rol === 'Main' ? ' (main)' : ' (outgoing)'); },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Fused load-break switch ' + p.fz + ', ' + POLTXT[p.poles] + ', ' + p.In + ' A'; } },
    pf: { cat: 'schutz', label: 'Fuse holder (“radio” fuse and 10×38)', des: 'F', kind: 'fholder',
      opts: { var: ['5×20 terminal · ½ module', '5×20 · 1 module', '5×20 · 2 modules', '10×38 · 1 pole', '10×38 · 2 poles'], In: [1, 2, 4, 6, 10] },
      def: { 'var': '5×20 terminal · ½ module', In: 2 },
      valid: function (p) { return p.In <= 6 || p['var'].indexOf('10×38') === 0; },
      w: function (p) { return /½/.test(p['var']) ? 0.5 : /2 modules|2 poles/.test(p['var']) ? 2 : 1; },
      name: function (p) { if (/½/.test(p['var'])) return 'Terminal with 5×20 fuse, ½ module, ' + p.In + ' A'; return 'Fuse holder ' + p['var'] + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { if (/½/.test(p['var'])) return 'Rail-mount terminal with 5×20 fuse, 4 mm², about 8–9 mm, fuse ' + p.In + ' A'; return 'DIN fuse holder, ' + p['var'] + ', fuse ' + p.In + ' A, control circuit'; } },
    mpm: { cat: 'steuern', label: 'Motor protection breaker', des: 'Q', kind: 'mpm',
      opts: { rng: ['0.4–0.63', '0.63–1', '1–1.6', '1.6–2.5', '2.5–4', '4–6.3', '6.3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6.3' },
      w: function () { return 3; },
      name: function (p) { return 'Motor breaker ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return '3-pole motor protection breaker, setting range ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Contactor', des: 'K', kind: 'contactor',
      opts: { var: ['Modular contactor 2NO', 'Modular contactor 4NO', 'Power contactor 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Power contactor 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Power contactor 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Modular contactor 2NO': 2, 'Modular contactor 4NO': 4, 'Power contactor 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, coil ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, coil voltage ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relays / timing', des: 'K', kind: 'relay',
      opts: { var: ['Impulse relay 1NO', 'Impulse relay 2NO', 'Staircase timer', 'Multifunction time relay', 'Interface relay 1C 24 V', 'Interface relay 2C 24 V', 'Digital time switch', 'Twilight sensor'] },
      def: { 'var': 'Impulse relay 1NO' },
      w: function (p) { return { 'Impulse relay 1NO': 1, 'Impulse relay 2NO': 2, 'Staircase timer': 2, 'Multifunction time relay': 1, 'Interface relay 1C 24 V': 1, 'Interface relay 2C 24 V': 1, 'Digital time switch': 2, 'Twilight sensor': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Impulse relay', 'RI').replace('Interface relay', 'RX').replace('Staircase timer', 'AS').replace('Multifunction time relay', 'RT').replace('Digital time switch', 'CEAS').replace('Twilight sensor', 'CREP'); },
      data: function (p) { return p['var'] + ' (DIN rail mounting)'; } },
    mon: { cat: 'steuern', label: 'Monitoring relay', des: 'K', kind: 'relay',
      opts: { var: ['Single-phase · min./max. voltage', 'Three-phase · sequence and phase loss', 'Three-phase · min./max. voltage and asymmetry', 'Three-phase · multifunction'] },
      def: { 'var': 'Three-phase · sequence and phase loss' },
      w: function (p) { return { 'Single-phase · min./max. voltage': 1, 'Three-phase · sequence and phase loss': 1, 'Three-phase · min./max. voltage and asymmetry': 2, 'Three-phase · multifunction': 3 }[p['var']]; },
      name: function (p) { return 'Monitoring relay ' + p['var'].toLowerCase(); },
      short: function (p) { return /^Single/.test(p['var']) ? 'U 1~' : 'U 3~'; },
      data: function (p) { return 'Monitoring relay, ' + p['var'].toLowerCase() + ', DIN rail'; } },
    psu: { cat: 'auto', label: '24 V DC power supply', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return '24 V DC supply ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Switch-mode supply AC 230 V / DC 24 V, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Automation / PLC', des: 'A', kind: 'plc',
      opts: { var: ['Programmable relay 8I/4O', 'Expansion 4I/4O', 'Compact PLC 14I/10O', 'Compact PLC 24I/16O'] }, def: { 'var': 'Programmable relay 8I/4O' },
      w: function (p) { return { 'Programmable relay 8I/4O': 4, 'Expansion 4I/4O': 2, 'Compact PLC 14I/10O': 8, 'Compact PLC 24I/16O': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('PLC') >= 0 ? 'PLC' : (p['var'].indexOf('Ext') === 0 ? 'EXT' : 'LOGIC'); },
      data: function (p) { return p['var'] + ', DIN rail mounting'; } },
    meter: { cat: 'messen', label: 'Meter / measuring device', des: 'P', kind: 'meter',
      opts: { var: ['Single-phase energy meter 63 A', 'Three-phase energy meter 63 A', 'Voltmeter 0–500 V', 'Ammeter 5 A (with CT)', 'Hour meter'] }, def: { 'var': 'Three-phase energy meter 63 A' },
      w: function (p) { return { 'Single-phase energy meter 63 A': 2, 'Three-phase energy meter 63 A': 4, 'Voltmeter 0–500 V': 2, 'Ammeter 5 A (with CT)': 2, 'Hour meter': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Amm/.test(p['var']) ? 'A' : /Hour/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', DIN rail mounting'; } },
    term: { cat: 'klemmen', label: 'Terminals / sockets', des: 'X', kind: 'term',
      opts: { var: ['Neutral bar 12 positions', 'PE bar 12 positions', 'Distribution block 4P 125 A', 'Modular socket (Schuko / type E)'] }, def: { 'var': 'Neutral bar 12 positions' },
      w: function (p) { return { 'Neutral bar 12 positions': 2, 'PE bar 12 positions': 2, 'Distribution block 4P 125 A': 4, 'Modular socket (Schuko / type E)': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /^Neutral/.test(p['var']) ? 'N' : /^PE/.test(p['var']) ? 'PE' : /socket/.test(p['var']) ? 'SD' : 'BD'; },
      data: function (p) { return p['var']; } },
    clm: { cat: 'klemmen', label: '1-module distribution terminals (phase, neutral, PE)', des: 'X', kind: 'clamp',
      opts: { var: ['Phase L1 brown', 'Phase L2 black', 'Phase L3 grey', 'Neutral blue', 'PE green-yellow'], sec: ['16 mm²', '25 mm²', '35 mm²'] },
      def: { 'var': 'Phase L1 brown', sec: '25 mm²' },
      w: function () { return 1; },
      name: function (p) { return 'Distribution terminal ' + p['var'].replace('Phase', 'phase').replace('Neutral', 'neutral') + ' ' + p.sec; },
      short: function (p) { return /Neutral/.test(p['var']) ? 'N' : /PE/.test(p['var']) ? 'PE' : p['var'].split(' ')[1]; },
      data: function (p) { return '1-module distribution terminal, ' + p['var'] + ', input up to ' + p.sec; } },
    clr: { cat: 'klemmen', label: 'Rail terminal (½ module): phase, neutral, PE', des: 'X', kind: 'clamp',
      opts: { var: ['Phase L3 grey', 'Phase L1 brown', 'Phase L2 black', 'Neutral blue', 'PE green-yellow'], sec: ['2.5 mm²', '4 mm²', '6 mm²', '10 mm²', '16 mm²'] },
      def: { 'var': 'Phase L3 grey', sec: '6 mm²' },
      w: function () { return 0.5; },
      name: function (p) { return 'Rail terminal ' + p['var'].replace('Phase', 'phase').replace('Neutral', 'neutral') + ' ' + p.sec; },
      short: function (p) { return /Neutral/.test(p['var']) ? 'N' : /PE/.test(p['var']) ? 'PE' : p['var'].split(' ')[1]; },
      data: function (p) { return 'DIN rail terminal, ½ module (approx. 8.2 mm), ' + p['var'] + ', cross-section up to ' + p.sec + ' (UT 6 type / equivalent); useful for connecting motors'; } },
    lamp: { cat: 'klemmen', label: 'Lamps / buttons', des: 'H', kind: 'lamp',
      opts: { var: ['Indicator lamp', 'Push button'], color: ['green', 'red', 'yellow', 'white', 'blue'] }, def: { 'var': 'Indicator lamp', color: 'green' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Indicator lamp' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Blanking plate', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Blanking plate ' + p.TE + (p.TE === 1 ? ' module' : ' modules'); },
      short: function () { return ''; },
      data: function (p) { return 'Blind cover, ' + p.TE + (p.TE === 1 ? ' module' : ' modules'); } }
  };

  var CATS = [
    { id: 'all', label: 'Popular' },
    { id: 'schutz', label: 'Protection' },
    { id: 'steuern', label: 'Control' },
    { id: 'messen', label: 'Measuring' },
    { id: 'auto', label: 'Automation' },
    { id: 'klemmen', label: 'Terminals' }
  ];

  var POP = [ // variante populare (ecranul de start)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Type 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['lsn', { ch: 'C', In: 16 }], ['sfz', { rol: 'Main', fz: 'D02', poles: '3P', In: 63 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Power contactor 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6.3' }], ['rel', { 'var': 'Impulse relay 1NO' }],
    ['meter', { 'var': 'Three-phase energy meter 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Programmable relay 8I/4O' }],
    ['term', { 'var': 'Neutral bar 12 positions' }], ['term', { 'var': 'PE bar 12 positions' }], ['lamp', { 'var': 'Indicator lamp', color: 'green' }], ['blank', { TE: 1 }],
    ['pf', { 'var': '5×20 terminal · ½ module', In: 2 }], ['mon', { 'var': 'Three-phase · sequence and phase loss' }], ['clm', { 'var': 'Phase L1 brown' }]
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
      rec(0, {});
    });
    VARS = out;
    return out;
  }

  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9+,.]/g, ''); };
  function search(q, cat) {
    var all = allVariants();
    q = (q || '').trim();
    if (!q) {
      if (cat && cat !== 'all') return all.filter(function (v) { return v.cat === cat; }).slice(0, 60);
      return POP.map(function (a) { return spec(a[0], Object.assign({}, FAM[a[0]].def, a[1])); });
    }
    var AL = { rcd: 'rccb', residual: 'rccb', differential: 'rccb', aardlek: 'rccb', fi: 'rccb', ddr: 'rccb', gfci: 'rccb', 'earth-leakage': 'rccb' };
    var toks = q.toLowerCase().split(/\s+/).map(function (t) { return norm(AL[t] || t); }).filter(Boolean);
    var res = all.filter(function (v) {
      if (cat && cat !== 'all' && v.cat !== cat) return false;
      var hay = norm(v.name + ' ' + v.data);
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    return res.slice(0, 80);
  }

  /* conductoarele unui aparat (pentru culori) */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || (FAM[t].fix && FAM[t].fix.poles) || '';
    if (t === 'clm' || t === 'clr') return /L1/.test(p['var']) ? ['L1'] : /L2/.test(p['var']) ? ['L2'] : /L3/.test(p['var']) ? ['L3'] : /Neutral/.test(p['var']) ? ['N'] : ['PE'];
    if (t === 'mon') return /^Single/.test(p['var']) ? [ph, 'N'] : ['L1', 'L2', 'L3'];
    if (t === 'pf') return /2 modules|2 poles/.test(p['var']) ? [ph, 'N'] : [ph];
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Power contactor 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Modular contactor 4NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /Three-phase/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/Single-phase/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^Neutral/.test(p['var']) ? ['N'] : /^PE/.test(p['var']) ? ['PE'] : [];
    if (t === 'rel' || t === 'plc' || t === 'lamp' || t === 'blank') return [];
    if (pl === '1P') return [ph];
    if (pl === '1P+N' || pl === '2P') return [ph, 'N'];
    if (pl === '3P') return ['L1', 'L2', 'L3'];
    return ['L1', 'L2', 'L3', 'N'];
  }
  function currentOf(it) { return it.p.In || 0; }
  function isMcb(it) { return it.t === 'ls' || it.t === 'lsn'; }
  function isCircuit(it) { return isMcb(it) || it.t === 'rcbo' || it.t === 'mpm' || it.t === 'psu' || it.t === 'pf' || (it.t === 'sfz' && it.p.rol === 'Outgoing'); }
  function polesOf(it) { return it.p.poles || (FAM[it.t].fix && FAM[it.t].fix.poles) || ''; }
  function isSinglePh(it) { var c = conductors(it); return c.length >= 1 && c.length <= 2 && c[0] !== 'N' && c[0] !== 'PE' && it.t !== 'mpm' && it.t !== 'clm' && it.t !== 'clr'; }

  /* ---------- Model ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'New project', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', racord: 'trifazat', datum: new Date().toISOString().slice(0, 10) },
      rails: opt.rails || 2, te: opt.te || 24, items: [] };
  }
  function sorted(proj) { return proj.items.slice().sort(function (a, b) { return a.r - b.r || a.x - b.x; }); }
  function itemW(it) { return FAM[it.t].w(it.p); }
  function fits(proj, r, x, w, ignoreId) {
    if (r < 0 || r >= proj.rails || x < 0 || x + w > proj.te) return false;
    return !proj.items.some(function (o) { return o.id !== ignoreId && o.r === r && x < o.x + itemW(o) && o.x < x + w; });
  }
  function firstFree(proj, w, r0) {
    for (var r = r0 || 0; r < proj.rails; r++) for (var x = 0; x + w <= proj.te; x += 0.5) if (fits(proj, r, x, w)) return { r: r, x: x };
    for (r = 0; r < (r0 || 0); r++) for (x = 0; x + w <= proj.te; x += 0.5) if (fits(proj, r, x, w)) return { r: r, x: x };
    return null;
  }
  function phaseLoad(proj) {
    var s = { L1: 0, L2: 0, L3: 0 };
    proj.items.forEach(function (it) {
      if (!isCircuit(it) || it.t === 'pf' || ((it.t === 'sfz' || isMcb(it)) && proj.items.some(function (o) { return o.up === it.id && (o.t === 'fi' || isCircuit(o)); }))) return;
      var c = conductors(it);
      if (it.t === 'mpm') { return; }
      var I = currentOf(it);
      var ph = c.filter(function (x) { return x === 'L1' || x === 'L2' || x === 'L3'; });
      if (ph.length === 1) s[ph[0]] += I; else if (ph.length === 3) { s.L1 += I; s.L2 += I; s.L3 += I; }
    });
    return s;
  }
  function autoPhase(proj) {
    if (proj.meta && proj.meta.racord === 'monofazat') return 'L1';
    var s = phaseLoad(proj), best = 'L1';
    ['L1', 'L2', 'L3'].forEach(function (k) { if (s[k] < s[best]) best = k; });
    return best;
  }
  function addItem(proj, type, p, r, x) {
    var it = { id: newId(), t: type, p: Object.assign({}, FAM[type].def, p), ph: 'L1', lab: '', bn: '', hs: '', up: '', r: r, x: x };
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
  /* ce poate alimenta un circuit sau un diferențial; un diferențial poate pleca și din alt diferențial, separator de plecare sau siguranță automată */
  function isOutSw(o) { return o.t === 'sfz' && o.p.rol === 'Outgoing'; }
  function canFeed(o, it) {
    if (o.id === it.id) return false;
    if (it.t === 'fi') return o.t === 'fi' || isOutSw(o) || isMcb(o);
    return isCircuit(it) && (o.t === 'fi' || (isOutSw(o) && it.t !== 'sfz'));
  }
  function feeders(proj, it) {
    var by = {};
    proj.items.forEach(function (o) { by[o.id] = o; });
    var loops = function (o) { // alimentarea aleasă nu are voie să se întoarcă în același aparat
      var seen = {};
      while (o && !seen[o.id]) { if (o.id === it.id) return true; seen[o.id] = 1; var n = by[o.up]; o = n && canFeed(n, o) ? n : null; }
      return false;
    };
    return sorted(proj).filter(function (o) { return canFeed(o, it) && !loops(o); });
  }
  /* grupe în ordinea citirii; it.up schimbă alimentarea: '' = implicit (circuite: după poziție, diferențiale: din bară), 'bus' = direct din bară, id = aparatul ales.
     grupa.parent = grupa din care pleacă (null = bara principală), grupa.upfi = primul diferențial din amonte */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [], byHead = {}, moved = [], used = {}, heads = [];
    var up = function (it) {
      if (!it.up) return '';
      if (it.up === 'bus') return 'bus';
      return feeders(proj, it).some(function (o) { return o.id === it.up; }) ? it.up : '';
    };
    S.forEach(function (it) { if (isCircuit(it) || it.t === 'fi') { var u = up(it); if (u && u !== 'bus') used[u] = 1; } });
    var mk = function (g, it, auto) { byHead[it.id] = g; gs.push(g); heads.push({ g: g, u: up(it), auto: auto }); return g; };
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'sfz' && it.p.rol === 'Main') || (it.t === 'meter' && /energy/.test(it.p['var']))) { chain.push(it); return; }
      if (it.t === 'fi') { cur = mk({ fi: it, circuits: [] }, it, null); return; }
      if (used[it.id] && (isOutSw(it) || isMcb(it))) { mk({ fi: null, head: it, circuits: [] }, it, cur && cur.fi ? cur : null); return; }
      if (isCircuit(it)) {
        if (up(it)) { moved.push(it); return; }
        if (it.t === 'rcbo') { gs.push({ fi: null, own: it, circuits: [it] }); cur = null; return; }
        if (!cur) { cur = { fi: null, circuits: [] }; gs.push(cur); }
        cur.circuits.push(it); return;
      }
      other.push(it);
    });
    var bus = null;
    moved.forEach(function (it) {
      var u = up(it);
      if (u !== 'bus') { byHead[u].circuits.push(it); return; }
      if (it.t === 'rcbo') { gs.push({ fi: null, own: it, circuits: [it] }); return; }
      if (!bus) { bus = { fi: null, circuits: [] }; gs.push(bus); }
      bus.circuits.push(it);
    });
    gs.forEach(function (g) { g.parent = null; });
    heads.forEach(function (h) { h.g.parent = h.u === 'bus' ? null : h.u ? byHead[h.u] || null : h.auto; h.g.fixed = !!h.u; });
    gs.forEach(function (g) { // fără cicluri: alegerea din listă are prioritate față de poziție
      var path = [], x = g;
      while (x && path.indexOf(x) < 0) { path.push(x); x = x.parent; }
      if (x) { var loop = path.slice(path.indexOf(x)); (loop.filter(function (o) { return !o.fixed; })[0] || loop[0]).parent = null; }
    });
    gs.forEach(function (g) { var x = g.parent; while (x && !x.fi) x = x.parent; g.upfi = x ? x.fi : null; });
    return { chain: chain, groups: gs, other: other };
  }
  var QUER = { 2: '1.5', 4: '1.5', 35: '10', 6: '1.5', 10: '1.5', 13: '1.5', 16: '2.5', 20: '2.5', 25: '4', 32: '6', 40: '10', 50: '10', 63: '16' };
  function cable(it) {
    var c = conductors(it), n = c.length + 1;
    if (it.t === 'psu') return 'H05VV-F 3×1.5';
    if (it.t === 'pf') return 'control 1.5';
    var q = QUER[it.p.In] || '–';
    if (it.t === 'mpm') { var mx = parseFloat(it.p.rng.split('–')[1].replace(',', '.')); q = mx <= 14 ? '1.5' : mx <= 23 ? '2.5' : mx <= 25 ? '4' : '6'; }
    return 'XVB-F ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Listă de materiale ---------- */
  function parsePrice(v) { if (v == null || v === '') return null; var x = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(x) && x >= 0 ? Math.round(x * 100) / 100 : null; }
  function fmtPrice(x) { if (x == null) return ''; var p = x.toFixed(2).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + p[1]; }
  function bom(proj) {
    var rows = {}, order = [];
    sorted(proj).forEach(function (it) {
      var sp = spec(it.t, it.p);
      var pr = parsePrice(it.pr);
      var key = it.t + '|' + sp.name + '|' + (it.bn || '') + '|' + (it.hs || '') + '|' + (pr == null ? '' : pr);
      if (!rows[key]) { rows[key] = { n: 0, name: sp.name, data: sp.data, bn: it.bn || '', hs: it.hs || '', te: sp.w, t: it.t, pr: pr }; order.push(key); }
      rows[key].n++;
    });
    return order.map(function (k, i) { var r = rows[k]; r.pos = i + 1; return r; });
  }
  function usage(proj) {
    var used = proj.items.reduce(function (a, it) { return a + itemW(it); }, 0), cap = proj.rails * proj.te;
    return { used: used, cap: cap, free: cap - used, pct: cap ? Math.round(used / cap * 100) : 0 };
  }

  /* ---------- Verificare de coerență (observații, nu recepție) ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Still empty', 'Drag devices onto the rails and the observations appear here.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs' || (i.t === 'sfz' && i.p.rol === 'Main'); });
    if (!hs.length) add('warn', 'Main isolator missing', 'Every panel needs a device for isolation (main isolator). HD 60364-5-53.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Check surge protection', 'There is no SPD. Whether a surge protective device is needed is decided under the AREI/RGIE and the risk assessment (typical – verify).');
    if (proj.items.some(function (i) { return i.t === 'spd'; }) && !proj.items.some(function (i) { return i.t === 'sfz'; })) add('info', 'SPD back-up fuse', 'Check in the SPD datasheet whether a back-up fuse is required and what maximum value it allows.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Group ' + (idx + 1);
      if (!gr.fi && !gr.own && !gr.upfi) {
        var short = gr.circuits.filter(function (c) { return isMcb(c) && c.p.In <= 32; });
        if (short.length) add('warn', 'No residual-current protection', 'Circuit breakers of up to 32 A with no RCD upstream: ' + short.length + '. In Belgium, circuits for sockets, bathrooms/showers, kitchens and wet appliances are typically protected by a 30 mA RCD, and the installation as a whole by an RCD of at most 300 mA (typical – verify against the current AREI/RGIE).');
      }
      if (gr.upfi && !(gr.fi && gr.fi.p.In <= gr.upfi.p.In)) { var mu = gr.circuits.concat(gr.head ? [gr.head] : []).reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0); if (mu > gr.upfi.p.In) add('warn', 'RCD too small (' + no + ')', 'A downstream breaker (' + mu + ' A) is larger than the RCD (' + gr.upfi.p.In + ' A).'); }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'RCD too small (' + no + ')', 'A downstream breaker (' + mx + ' A) is larger than the RCD (' + gr.fi.p.In + ' A). The RCD rated current must be coordinated with the overcurrent protection.');
        if (gr.circuits.length > 6) add('info', 'Many circuits on one RCD (' + no + ')', 'Circuits behind a single RCD: ' + gr.circuits.length + '. When it trips the whole group drops; several RCDs help continuity.');
        if (gr.fi.p.mA > 30 && !(gr.upfi && gr.upfi.p.mA <= 30) && gr.circuits.some(function (c) { return isMcb(c) && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(polesOf(c)); })) add('info', 'RCD of ' + gr.fi.p.mA + ' mA (' + no + ')', '30 mA is used as additional protection for sockets and wet areas. A higher current only makes sense as fire protection or upstream selective protection (a general 300 mA RCD is typical in Belgium).');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (isMcb(it) && it.p.In > hsI) add('warn', 'Breaker larger than the isolator', it.p.ch + it.p.In + ' exceeds the main isolator of ' + hsI + ' A.'); });
    if (proj.meta && proj.meta.racord === 'monofazat') {
      var tri = proj.items.filter(function (it) { var c = conductors(it); return c.indexOf('L2') >= 0 || c.indexOf('L3') >= 0; });
      if (tri.length) add('warn', 'Single-phase supply with three-phase devices', 'The project is set to SINGLE-PHASE supply (L1, N, PE), but there are ' + tri.length + ' three-phase devices. Either change the supply to three-phase or replace the devices with single-phase versions.');
    }
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Unevenly loaded phases', 'Sum of rated currents: L1 ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Spread the single-phase circuits evenly across L1/L2/L3 (chosen at each device).');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Little spare space', 'Free modules: ' + nz(u.free) + ' of ' + u.cap + ' (' + Math.round(u.free / u.cap * 100) + ' %). Practical recommendation: about 20 % spare.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'No obvious gaps', 'This is only a consistency check. Sizing, selectivity, short-circuit withstand and acceptance remain with the qualified electrician.');
    return out;
  }

  /* ---------- Proiect exemplu: casă ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Peeters family'; p.meta.objekt = 'House panel, 12 kW'; p.meta.adresse = 'Voorbeeldstraat 12, 1000 Brussels'; p.meta.bearbeiter = 'Example project';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'Main');
    put('spd', { 'var': 'Type 2 · 3P+N' }, 'Surge');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'RCD 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Hob');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Kitchen sockets', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Dishwasher', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Washing machine', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Living room sockets', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Bedroom sockets', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Ground floor lights', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Upper floor lights', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'RCD 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Bathroom sockets', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Children’s room', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garage', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Outdoor lights', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'Wallbox / heating', 'L1');
    put('rel', { 'var': 'Impulse relay 1NO' }, 'Hall light');
    put('term', { 'var': 'Neutral bar 12 positions' }, '');
    put('term', { 'var': 'PE bar 12 positions' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, isMcb: isMcb, polesOf: polesOf, feeders: feeders, parsePrice: parsePrice, fmtPrice: fmtPrice, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
