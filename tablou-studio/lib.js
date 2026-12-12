/* Tablou Studio - model, bibliotecă, listă de materiale, verificări. Fără dependențe. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm pe modul

  var POLTXT = { '1P': '1 pol', '1P+N': '1P+N', '2P': '2 poli', '3P': '3 poli', '3P+N': '3P+N', '4P': '4 poli' };
  var nz = function (n) { return String(n).replace('.', ','); };

  /* Familii de aparate. opts = proprietăți, def = implicit, w = lățime în module (valori tipice de producător). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Separator general', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Separator general ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Separator de sarcină, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Siguranță automată', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Siguranță automată ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Întrerupător automat modular (MCB), ' + POLTXT[p.poles] + ', curbă ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Întrerupător diferențial', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Diferențial ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA tip ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Întrerupător diferențial (RCCB), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, tip ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Siguranță diferențială', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'RCBO ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA tip ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Disjunctor diferențial (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, tip ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Descărcător de supratensiune', des: 'F', kind: 'spd',
      opts: { var: ['Tip 1+2 · 3P+N', 'Tip 2 · 3P+N', 'Tip 2 · 1P+N', 'Tip 3 · 1P+N'] }, def: { var: 'Tip 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Descărcător ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Tip ', 'T'); },
      data: function (p) { return 'Dispozitiv de protecție la supratensiuni (SPD), ' + p['var'] + ', Uc 275 V'; } },
    lsn: { cat: 'schutz', label: 'Siguranță automată 1P+N, 1 modul', des: 'F', kind: 'breaker',
      opts: { ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32], kA: ['4,5', '6'] }, def: { ch: 'C', In: 16, kA: '4,5' }, fix: { poles: '1P+N' },
      w: function () { return 1; },
      name: function (p) { return 'Siguranță automată ' + p.ch + p.In + ' 1P+N (1 modul) ' + (p.kA || '4,5') + ' kA'; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Întrerupător automat 1P+N pe un singur modul, curbă ' + p.ch + ', ' + p.In + ' A, ' + (p.kA || '4,5') + ' kA'; } },
    sfz: { cat: 'schutz', label: 'Separator de sarcină cu fuzibile', des: 'F', kind: 'fswitch',
      opts: { rol: ['General', 'Plecare'], fz: ['D02', '10×38'], poles: ['1P', '1P+N', '3P', '3P+N'], In: [2, 4, 6, 10, 16, 20, 25, 32, 35, 50, 63] },
      def: { rol: 'General', fz: 'D02', poles: '3P', In: 63 },
      valid: function (p) { return (p.fz === 'D02' ? [16, 20, 25, 35, 50, 63] : [2, 4, 6, 10, 16, 20, 25, 32]).indexOf(p.In) >= 0; },
      w: function (p) { return (p.fz === 'D02' ? { '1P': 2, '1P+N': 3, '3P': 5, '3P+N': 6 } : { '1P': 1, '1P+N': 2, '3P': 3, '3P+N': 4 })[p.poles]; },
      name: function (p) { return 'Separator cu fuzibile ' + p.fz + ' ' + p.poles + ' ' + p.In + ' A' + (p.rol === 'General' ? ' (general)' : ' (plecare)'); },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Separator de sarcină cu fuzibile ' + p.fz + ', ' + POLTXT[p.poles] + ', ' + p.In + ' A'; } },
    pf: { cat: 'schutz', label: 'Portsiguranță (fuzibil „radio” și 10×38)', des: 'F', kind: 'fholder',
      opts: { var: ['Clemă radio 5×20 · ½ modul', 'Radio 5×20 · 1 modul', 'Radio 5×20 · 2 module', '10×38 · 1 pol', '10×38 · 2 poli'], In: [1, 2, 4, 6, 10] },
      def: { 'var': 'Clemă radio 5×20 · ½ modul', In: 2 },
      valid: function (p) { return p.In <= 6 || p['var'].indexOf('10×38') === 0; },
      w: function (p) { return /½/.test(p['var']) ? 0.5 : /2 module|2 poli/.test(p['var']) ? 2 : 1; },
      name: function (p) { if (/½/.test(p['var'])) return 'Clemă cu siguranță radio 5×20, ½ modul, ' + p.In + ' A'; return 'Portsiguranță ' + p['var'] + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { if (/½/.test(p['var'])) return 'Clemă șir cu siguranță 5×20, 4 mm², circa 8–9 mm, fuzibil ' + p.In + ' A'; return 'Portsiguranță DIN, ' + p['var'] + ', fuzibil ' + p.In + ' A, circuit de comandă'; } },
    mpm: { cat: 'steuern', label: 'Disjunctor motor', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Disjunctor motor ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Disjunctor de protecție motor 3 poli, domeniu de reglaj ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Contactor', des: 'K', kind: 'contactor',
      opts: { var: ['Contactor modular 2ND', 'Contactor modular 4ND', 'Contactor de forță 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Contactor de forță 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Contactor de forță 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Contactor modular 2ND': 2, 'Contactor modular 4ND': 4, 'Contactor de forță 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, bobină ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, tensiune bobină ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relee / temporizare', des: 'K', kind: 'relay',
      opts: { var: ['Releu de impuls 1ND', 'Releu de impuls 2ND', 'Automat de scară', 'Releu de timp multifuncțional', 'Releu de interfață 1C 24 V', 'Releu de interfață 2C 24 V', 'Programator orar digital', 'Senzor crepuscular'] },
      def: { 'var': 'Releu de impuls 1ND' },
      w: function (p) { return { 'Releu de impuls 1ND': 1, 'Releu de impuls 2ND': 2, 'Automat de scară': 2, 'Releu de timp multifuncțional': 1, 'Releu de interfață 1C 24 V': 1, 'Releu de interfață 2C 24 V': 1, 'Programator orar digital': 2, 'Senzor crepuscular': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Releu de impuls', 'RI').replace('Releu de interfață', 'RX').replace('Automat de scară', 'AS').replace('Releu de timp multifuncțional', 'RT').replace('Programator orar digital', 'CEAS').replace('Senzor crepuscular', 'CREP'); },
      data: function (p) { return p['var'] + ' (montaj pe șină DIN)'; } },
    mon: { cat: 'steuern', label: 'Releu de monitorizare', des: 'K', kind: 'relay',
      opts: { var: ['Monofazat · tensiune min./max.', 'Trifazat · succesiune și lipsă fază', 'Trifazat · tensiune min./max. și asimetrie', 'Trifazat · multifuncțional'] },
      def: { 'var': 'Trifazat · succesiune și lipsă fază' },
      w: function (p) { return { 'Monofazat · tensiune min./max.': 1, 'Trifazat · succesiune și lipsă fază': 1, 'Trifazat · tensiune min./max. și asimetrie': 2, 'Trifazat · multifuncțional': 3 }[p['var']]; },
      name: function (p) { return 'Releu de monitorizare ' + p['var'].toLowerCase(); },
      short: function (p) { return /^Mono/.test(p['var']) ? 'U 1~' : 'U 3~'; },
      data: function (p) { return 'Releu de monitorizare, ' + p['var'].toLowerCase() + ', șină DIN'; } },
    psu: { cat: 'auto', label: 'Sursă 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Sursă 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Sursă în comutație AC 230 V / DC 24 V, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Automatizare / PLC', des: 'A', kind: 'plc',
      opts: { var: ['Releu programabil 8I/4O', 'Extensie 4I/4O', 'PLC compact 14I/10O', 'PLC compact 24I/16O'] }, def: { 'var': 'Releu programabil 8I/4O' },
      w: function (p) { return { 'Releu programabil 8I/4O': 4, 'Extensie 4I/4O': 2, 'PLC compact 14I/10O': 8, 'PLC compact 24I/16O': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('PLC') >= 0 ? 'PLC' : (p['var'].indexOf('Ext') === 0 ? 'EXT' : 'LOGIC'); },
      data: function (p) { return p['var'] + ', montaj pe șină DIN'; } },
    meter: { cat: 'messen', label: 'Contor / aparat de măsură', des: 'P', kind: 'meter',
      opts: { var: ['Contor energie monofazat 63 A', 'Contor energie trifazat 63 A', 'Voltmetru 0–500 V', 'Ampermetru 5 A (cu TC)', 'Contor ore de funcționare'] }, def: { 'var': 'Contor energie trifazat 63 A' },
      w: function (p) { return { 'Contor energie monofazat 63 A': 2, 'Contor energie trifazat 63 A': 4, 'Voltmetru 0–500 V': 2, 'Ampermetru 5 A (cu TC)': 2, 'Contor ore de funcționare': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Amper/.test(p['var']) ? 'A' : /ore/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', montaj pe șină DIN'; } },
    term: { cat: 'klemmen', label: 'Cleme / prize', des: 'X', kind: 'term',
      opts: { var: ['Bară de nul 12 poziții', 'Bară de PE 12 poziții', 'Bloc de distribuție 4P 125 A', 'Priză modulară Schuko'] }, def: { 'var': 'Bară de nul 12 poziții' },
      w: function (p) { return { 'Bară de nul 12 poziții': 2, 'Bară de PE 12 poziții': 2, 'Bloc de distribuție 4P 125 A': 4, 'Priză modulară Schuko': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /de nul/.test(p['var']) ? 'N' : /de PE/.test(p['var']) ? 'PE' : /Priză/.test(p['var']) ? 'SD' : 'BD'; },
      data: function (p) { return p['var']; } },
    clm: { cat: 'klemmen', label: 'Cleme de distribuție de 1 modul (faze, nul, PE)', des: 'X', kind: 'clamp',
      opts: { var: ['Fază L1 maro', 'Fază L2 negru', 'Fază L3 gri', 'Nul albastru', 'PE verde-galben'], sec: ['16 mm²', '25 mm²', '35 mm²'] },
      def: { 'var': 'Fază L1 maro', sec: '25 mm²' },
      w: function () { return 1; },
      name: function (p) { return 'Clemă de distribuție ' + p['var'].replace('Fază', 'fază').replace('Nul', 'nul') + ' ' + p.sec; },
      short: function (p) { return /Nul/.test(p['var']) ? 'N' : /PE/.test(p['var']) ? 'PE' : p['var'].split(' ')[1]; },
      data: function (p) { return 'Clemă de distribuție pe un modul, ' + p['var'] + ', intrare până la ' + p.sec; } },
    clr: { cat: 'klemmen', label: 'Clemă pe șir (½ modul): fază, nul, PE', des: 'X', kind: 'clamp',
      opts: { var: ['Fază L3 gri', 'Fază L1 maro', 'Fază L2 negru', 'Nul albastru', 'PE verde-galben'], sec: ['2,5 mm²', '4 mm²', '6 mm²', '10 mm²', '16 mm²'] },
      def: { 'var': 'Fază L3 gri', sec: '6 mm²' },
      w: function () { return 0.5; },
      name: function (p) { return 'Clemă pe șir ' + p['var'].replace('Fază', 'fază').replace('Nul', 'nul') + ' ' + p.sec; },
      short: function (p) { return /Nul/.test(p['var']) ? 'N' : /PE/.test(p['var']) ? 'PE' : p['var'].split(' ')[1]; },
      data: function (p) { return 'Clemă pe șină DIN, ½ modul (aprox. 8,2 mm), ' + p['var'] + ', secțiune până la ' + p.sec + ' (tip UT 6 / echivalent); util la conectarea motoarelor'; } },
    lamp: { cat: 'klemmen', label: 'Lămpi / butoane', des: 'H', kind: 'lamp',
      opts: { var: ['Lampă de semnalizare', 'Buton'], color: ['verde', 'roșu', 'galben', 'alb', 'albastru'] }, def: { 'var': 'Lampă de semnalizare', color: 'verde' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Lampă de semnalizare' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Obturator', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Obturator ' + p.TE + (p.TE === 1 ? ' modul' : ' module'); },
      short: function () { return ''; },
      data: function (p) { return 'Capac orb, ' + p.TE + (p.TE === 1 ? ' modul' : ' module'); } }
  };

  var CATS = [
    { id: 'all', label: 'Populare' },
    { id: 'schutz', label: 'Protecție' },
    { id: 'steuern', label: 'Comandă' },
    { id: 'messen', label: 'Măsură' },
    { id: 'auto', label: 'Automatizare' },
    { id: 'klemmen', label: 'Cleme' }
  ];

  var POP = [ // variante populare (ecranul de start)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Tip 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['lsn', { ch: 'C', In: 16 }], ['sfz', { rol: 'General', fz: 'D02', poles: '3P', In: 63 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Contactor de forță 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Releu de impuls 1ND' }],
    ['meter', { 'var': 'Contor energie trifazat 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Releu programabil 8I/4O' }],
    ['term', { 'var': 'Bară de nul 12 poziții' }], ['term', { 'var': 'Bară de PE 12 poziții' }], ['lamp', { 'var': 'Lampă de semnalizare', color: 'verde' }], ['blank', { TE: 1 }],
    ['pf', { 'var': 'Clemă radio 5×20 · ½ modul', In: 2 }], ['mon', { 'var': 'Trifazat · succesiune și lipsă fază' }], ['clm', { 'var': 'Fază L1 maro' }]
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
    var AL = { rcd: 'diferential', residual: 'diferential', differential: 'diferential', fi: 'diferential', ddr: 'diferential' };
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
    if (t === 'clm' || t === 'clr') return /L1/.test(p['var']) ? ['L1'] : /L2/.test(p['var']) ? ['L2'] : /L3/.test(p['var']) ? ['L3'] : /Nul/.test(p['var']) ? ['N'] : ['PE'];
    if (t === 'mon') return /^Mono/.test(p['var']) ? [ph, 'N'] : ['L1', 'L2', 'L3'];
    if (t === 'pf') return /2 module|2 poli/.test(p['var']) ? [ph, 'N'] : [ph];
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Contactor de forță 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Contactor modular 4ND' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /trifazat/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/monofazat/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /de nul/.test(p['var']) ? ['N'] : /de PE/.test(p['var']) ? ['PE'] : [];
    if (t === 'rel' || t === 'plc' || t === 'lamp' || t === 'blank') return [];
    if (pl === '1P') return [ph];
    if (pl === '1P+N' || pl === '2P') return [ph, 'N'];
    if (pl === '3P') return ['L1', 'L2', 'L3'];
    return ['L1', 'L2', 'L3', 'N'];
  }
  function currentOf(it) { return it.p.In || 0; }
  function isMcb(it) { return it.t === 'ls' || it.t === 'lsn'; }
  function isCircuit(it) { return isMcb(it) || it.t === 'rcbo' || it.t === 'mpm' || it.t === 'psu' || it.t === 'pf' || (it.t === 'sfz' && it.p.rol === 'Plecare'); }
  function polesOf(it) { return it.p.poles || (FAM[it.t].fix && FAM[it.t].fix.poles) || ''; }
  function isSinglePh(it) { var c = conductors(it); return c.length >= 1 && c.length <= 2 && c[0] !== 'N' && c[0] !== 'PE' && it.t !== 'mpm' && it.t !== 'clm' && it.t !== 'clr'; }

  /* ---------- Model ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Proiect nou', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', racord: 'trifazat', datum: new Date().toISOString().slice(0, 10) },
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
  function isOutSw(o) { return o.t === 'sfz' && o.p.rol === 'Plecare'; }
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
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'sfz' && it.p.rol === 'General') || (it.t === 'meter' && /energie/.test(it.p['var']))) { chain.push(it); return; }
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
  var QUER = { 2: '1,5', 4: '1,5', 35: '10', 6: '1,5', 10: '1,5', 13: '1,5', 16: '2,5', 20: '2,5', 25: '4', 32: '6', 40: '10', 50: '10', 63: '16' };
  function cable(it) {
    var c = conductors(it), n = c.length + 1;
    if (it.t === 'psu') return 'H05VV-F 3×1,5';
    if (it.t === 'pf') return 'comandă 1,5';
    var q = QUER[it.p.In] || '–';
    if (it.t === 'mpm') { var mx = parseFloat(it.p.rng.split('–')[1].replace(',', '.')); q = mx <= 14 ? '1,5' : mx <= 23 ? '2,5' : mx <= 25 ? '4' : '6'; }
    return 'CYY-F ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Listă de materiale ---------- */
  function parsePrice(v) { if (v == null || v === '') return null; var x = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(x) && x >= 0 ? Math.round(x * 100) / 100 : null; }
  function fmtPrice(x) { if (x == null) return ''; var p = x.toFixed(2).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + p[1]; }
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
    if (!proj.items.length) { add('info', 'Încă gol', 'Trage aparate pe șine și observațiile apar aici.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs' || (i.t === 'sfz' && i.p.rol === 'General'); });
    if (!hs.length) add('warn', 'Lipsește separatorul general', 'Fiecare tablou are nevoie de un aparat pentru separare (separator general). SR HD 60364-5-537.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Verifică protecția la supratensiuni', 'Nu există SPD. Necesitatea unui descărcător se stabilește conform I7-2011 (subcap. 4.4) și evaluării riscului.');
    if (proj.items.some(function (i) { return i.t === 'spd'; }) && !proj.items.some(function (i) { return i.t === 'sfz'; })) add('info', 'Siguranța de rezervă a SPD', 'Verifică în fișa tehnică a descărcătorului dacă este necesară o siguranță de rezervă (back-up) și ce valoare maximă admite.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Grupa ' + (idx + 1);
      if (!gr.fi && !gr.own && !gr.upfi) {
        var short = gr.circuits.filter(function (c) { return isMcb(c) && c.p.In <= 32; });
        if (short.length) add('warn', 'Fără protecție diferențială', 'Siguranțe automate de cel mult 32 A fără diferențial în amonte: ' + short.length + '. Circuitele de prize până la 32 A cer un diferențial de cel mult 30 mA (I7-2011, art. 4.1.5.2.1).');
      }
      if (gr.upfi && !(gr.fi && gr.fi.p.In <= gr.upfi.p.In)) { var mu = gr.circuits.concat(gr.head ? [gr.head] : []).reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0); if (mu > gr.upfi.p.In) add('warn', 'Diferențial prea mic (' + no + ')', 'O siguranță din aval (' + mu + ' A) este mai mare decât diferențialul (' + gr.upfi.p.In + ' A).'); }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Diferențial prea mic (' + no + ')', 'O siguranță din aval (' + mx + ' A) este mai mare decât diferențialul (' + gr.fi.p.In + ' A). Curentul nominal al diferențialului trebuie corelat cu protecția la supracurent.');
        if (gr.circuits.length > 6) add('info', 'Multe circuite pe un diferențial (' + no + ')', 'Circuite în spatele unui singur diferențial: ' + gr.circuits.length + '. La declanșare cade toată grupa; mai multe diferențiale ajută continuitatea.');
        if (gr.fi.p.mA > 30 && !(gr.upfi && gr.upfi.p.mA <= 30) && gr.circuits.some(function (c) { return isMcb(c) && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(polesOf(c)); })) add('info', 'Diferențial de ' + gr.fi.p.mA + ' mA (' + no + ')', 'Ca protecție suplimentară la prize se folosește 30 mA. Un curent mai mare are sens doar ca protecție la incendiu sau selectivă în amonte.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (isMcb(it) && it.p.In > hsI) add('warn', 'Siguranță mai mare decât separatorul', it.p.ch + it.p.In + ' depășește separatorul general de ' + hsI + ' A.'); });
    if (proj.meta && proj.meta.racord === 'monofazat') {
      var tri = proj.items.filter(function (it) { var c = conductors(it); return c.indexOf('L2') >= 0 || c.indexOf('L3') >= 0; });
      if (tri.length) add('warn', 'Racord monofazat cu aparate trifazate', 'Proiectul este setat pe racord MONOFAZAT (L1, N, PE), dar sunt ' + tri.length + ' aparate trifazate. Fie schimbi racordul pe trifazat, fie înlocuiești aparatele cu variante monofazate.');
    }
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Faze încărcate inegal', 'Suma curenților nominali: L1 ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Repartizează echilibrat circuitele monofazate pe L1/L2/L3 (se alege la fiecare aparat).');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Rezervă de spațiu mică', 'Module libere: ' + nz(u.free) + ' din ' + u.cap + ' (' + Math.round(u.free / u.cap * 100) + ' %). Recomandare practică: circa 20 % rezervă.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Fără lipsuri evidente', 'Aceasta este doar o verificare de coerență. Dimensionarea, selectivitatea, rezistența la scurtcircuit și recepția rămân la electricianul autorizat.');
    return out;
  }

  /* ---------- Proiect exemplu: casă ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Familia Popescu'; p.meta.objekt = 'Tablou casă, 12 kW'; p.meta.adresse = 'Str. Exemplului 12, București'; p.meta.bearbeiter = 'Proiect exemplu';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'General');
    put('spd', { 'var': 'Tip 2 · 3P+N' }, 'Supratensiune');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Diferențial 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Plită');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prize bucătărie', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Mașină de vase', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Mașină de spălat', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prize living', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prize dormitor', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Lumini parter', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Lumini etaj', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Diferențial 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prize baie', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Camera copiilor', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garaj', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Lumini exterior', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'Wallbox / încălzire', 'L1');
    put('rel', { 'var': 'Releu de impuls 1ND' }, 'Lumină hol');
    put('term', { 'var': 'Bară de nul 12 poziții' }, '');
    put('term', { 'var': 'Bară de PE 12 poziții' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, isMcb: isMcb, polesOf: polesOf, feeders: feeders, parsePrice: parsePrice, fmtPrice: fmtPrice, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
