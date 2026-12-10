/* Pinakas Studio - model, bibliotheek, stuklijst en controles. Zonder afhankelijkheden. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm per module

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  /* Componentfamilies. opts = instelbare eigenschappen, def = standaardwaarden, w = breedte in modules (gangbare fabrikantwaarden). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Hoofdschakelaar', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Hoofdschakelaar ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Lastscheider, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Installatieautomaat', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Installatieautomaat ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Installatieautomaat, ' + POLTXT[p.poles] + ', uitschakelkarakteristiek ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Aardlekschakelaar', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Aardlekschakelaar ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA type ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Aardlekschakelaar (ALS), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, type ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Aardlekautomaat', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'Aardlekautomaat ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA type ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Aardlekautomaat (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, type ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Overspanningsbeveiliging', des: 'F', kind: 'spd',
      opts: { var: ['Type 1+2 · 3P+N', 'Type 2 · 3P+N', 'Type 2 · 1P+N', 'Type 3 · 1P+N'] }, def: { var: 'Type 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Overspanningsbeveiliging ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Type ', 'T'); },
      data: function (p) { return 'Overspanningsbeveiliging (SPD), ' + p['var'] + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Motorbeveiligingsschakelaar', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Motorbeveiligingsschakelaar ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Driepolige motorbeveiligingsschakelaar, instelbereik ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Contactor', des: 'K', kind: 'contactor',
      opts: { var: ['Modulaire contactor 2NO', 'Modulaire contactor 4NO', 'Vermogenscontactor 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Vermogenscontactor 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Vermogenscontactor 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Modulaire contactor 2NO': 2, 'Modulaire contactor 4NO': 4, 'Vermogenscontactor 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, spoel ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, spoelspanning ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relais en tijdschakelaars', des: 'K', kind: 'relay',
      opts: { var: ['Impulsrelais 1NO', 'Impulsrelais 2NO', 'Trappenhuisautomaat', 'Multifunctioneel tijdrelais', 'Koppelrelais 1 wisselcontact 24 V', 'Koppelrelais 2 wisselcontacten 24 V', 'Digitale tijdschakelaar', 'Schemerschakelaar'] },
      def: { 'var': 'Impulsrelais 1NO' },
      w: function (p) { return { 'Impulsrelais 1NO': 1, 'Impulsrelais 2NO': 2, 'Trappenhuisautomaat': 2, 'Multifunctioneel tijdrelais': 1, 'Koppelrelais 1 wisselcontact 24 V': 1, 'Koppelrelais 2 wisselcontacten 24 V': 1, 'Digitale tijdschakelaar': 2, 'Schemerschakelaar': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Impulsrelais', 'IR').replace('Koppelrelais', 'KR').replace('Trappenhuisautomaat', 'THA').replace('Multifunctioneel tijdrelais', 'TR').replace('Digitale tijdschakelaar', 'TS').replace('Schemerschakelaar', 'SS'); },
      data: function (p) { return p['var'] + ' (montage op DIN-rail)'; } },
    psu: { cat: 'auto', label: '24 V DC-voeding', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return '24 V DC-voeding ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Schakelende voeding 230 V AC / 24 V DC, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Besturing / PLC', des: 'A', kind: 'plc',
      opts: { var: ['Logicamodule 8I/4Q', 'Uitbreidingsmodule 4I/4Q', 'Compacte PLC 14I/10Q', 'Compacte PLC 24I/16Q'] }, def: { 'var': 'Logicamodule 8I/4Q' },
      w: function (p) { return { 'Logicamodule 8I/4Q': 4, 'Uitbreidingsmodule 4I/4Q': 2, 'Compacte PLC 14I/10Q': 8, 'Compacte PLC 24I/16Q': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('PLC') >= 0 ? 'PLC' : (p['var'].indexOf('Uitbreidingsmodule') === 0 ? 'EXT' : 'LOGICA'); },
      data: function (p) { return p['var'] + ', montage op DIN-rail'; } },
    meter: { cat: 'messen', label: 'Meters en meetapparatuur', des: 'P', kind: 'meter',
      opts: { var: ['Energiemeter eenfasig 63 A', 'Energiemeter driefasig 63 A', 'Voltmeter 0–500 V', 'Ampèremeter 5 A (met stroomtransformator)', 'Bedrijfsurenteller'] }, def: { 'var': 'Energiemeter driefasig 63 A' },
      w: function (p) { return { 'Energiemeter eenfasig 63 A': 2, 'Energiemeter driefasig 63 A': 4, 'Voltmeter 0–500 V': 2, 'Ampèremeter 5 A (met stroomtransformator)': 2, 'Bedrijfsurenteller': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Ampère/.test(p['var']) ? 'A' : /uren/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', montage op DIN-rail'; } },
    term: { cat: 'klemmen', label: 'Klemmen en wandcontactdozen', des: 'X', kind: 'term',
      opts: { var: ['N-rail 12 aansluitingen', 'PE-rail 12 aansluitingen', 'Verdeelblok 4P 125 A', 'Modulaire wandcontactdoos met randaarde'] }, def: { 'var': 'N-rail 12 aansluitingen' },
      w: function (p) { return { 'N-rail 12 aansluitingen': 2, 'PE-rail 12 aansluitingen': 2, 'Verdeelblok 4P 125 A': 4, 'Modulaire wandcontactdoos met randaarde': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /^N-/.test(p['var']) ? 'N' : /^PE/.test(p['var']) ? 'PE' : /wandcontactdoos/.test(p['var']) ? 'WCD' : 'VB'; },
      data: function (p) { return p['var']; } },
    lamp: { cat: 'klemmen', label: 'Signaallampen en drukknoppen', des: 'H', kind: 'lamp',
      opts: { var: ['Signaallamp', 'Drukknop'], color: ['groen', 'rood', 'geel', 'wit', 'blauw'] }, def: { 'var': 'Signaallamp', color: 'groen' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Signaallamp' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Afdekplaat', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Afdekplaat ' + p.TE + (p.TE === 1 ? ' module' : ' modules'); },
      short: function () { return ''; },
      data: function (p) { return 'Afdekplaat, ' + p.TE + (p.TE === 1 ? ' module' : ' modules'); } }
  };

  var CATS = [
    { id: 'all', label: 'Populair' },
    { id: 'schutz', label: 'Beveiliging' },
    { id: 'steuern', label: 'Besturing' },
    { id: 'messen', label: 'Meting' },
    { id: 'auto', label: 'Automatisering' },
    { id: 'klemmen', label: 'Klemmen' }
  ];

  var POP = [ // populaire varianten (beginscherm)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Type 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Vermogenscontactor 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Impulsrelais 1NO' }],
    ['meter', { 'var': 'Energiemeter driefasig 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Logicamodule 8I/4Q' }],
    ['term', { 'var': 'N-rail 12 aansluitingen' }], ['term', { 'var': 'PE-rail 12 aansluitingen' }], ['lamp', { 'var': 'Signaallamp', color: 'groen' }], ['blank', { TE: 1 }]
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
    var toks = q.toLowerCase().split(/\s+/).map(norm).filter(Boolean);
    var res = all.filter(function (v) {
      if (cat && cat !== 'all' && v.cat !== cat) return false;
      var hay = norm(v.name + ' ' + v.data);
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    return res.slice(0, 80);
  }

  /* Geleiders per component (voor de aderkleuren) */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Vermogenscontactor 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Modulaire contactor 4NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /driefasig/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/eenfasig/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^N-/.test(p['var']) ? ['N'] : /^PE/.test(p['var']) ? ['PE'] : [];
    if (t === 'rel' || t === 'plc' || t === 'lamp' || t === 'blank') return [];
    if (pl === '1P') return [ph];
    if (pl === '1P+N' || pl === '2P') return [ph, 'N'];
    if (pl === '3P') return ['L1', 'L2', 'L3'];
    return ['L1', 'L2', 'L3', 'N'];
  }
  function currentOf(it) { return it.p.In || 0; }
  function isCircuit(it) { return it.t === 'ls' || it.t === 'rcbo' || it.t === 'mpm' || it.t === 'psu'; }
  function isSinglePh(it) { var c = conductors(it); return c.length >= 1 && c.length <= 2 && c[0] !== 'N' && c[0] !== 'PE' && it.t !== 'mpm'; }

  /* ---------- Model ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Νέο προσχέδιο', adresse: '', bearbeiter: '', netz: '230 V', datum: new Date().toISOString().slice(0, 10) },
      rails: opt.rails || 2, te: opt.te || 24, items: [] };
  }
  function sorted(proj) { return proj.items.slice().sort(function (a, b) { return a.r - b.r || a.x - b.x; }); }
  function itemW(it) { return FAM[it.t].w(it.p); }
  function fits(proj, r, x, w, ignoreId) {
    if (r < 0 || r >= proj.rails || x < 0 || x + w > proj.te) return false;
    return !proj.items.some(function (o) { return o.id !== ignoreId && o.r === r && x < o.x + itemW(o) && o.x < x + w; });
  }
  function firstFree(proj, w, r0) {
    for (var r = r0 || 0; r < proj.rails; r++) for (var x = 0; x + w <= proj.te; x++) if (fits(proj, r, x, w)) return { r: r, x: x };
    for (r = 0; r < (r0 || 0); r++) for (x = 0; x + w <= proj.te; x++) if (fits(proj, r, x, w)) return { r: r, x: x };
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
  /* Secties in leesvolgorde (ALS met de achterliggende groepen) */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /Energiemeter/.test(it.p['var']))) { chain.push(it); return; }
      if (it.t === 'fi') { cur = { fi: it, circuits: [] }; gs.push(cur); return; }
      if (isCircuit(it)) {
        if (it.t === 'rcbo') { gs.push({ fi: null, own: it, circuits: [it] }); cur = null; return; }
        if (!cur) { cur = { fi: null, circuits: [] }; gs.push(cur); }
        cur.circuits.push(it); return;
      }
      other.push(it);
    });
    return { chain: chain, groups: gs, other: other };
  }
  var QUER = { 6: '1,5', 10: '1,5', 13: '1,5', 16: '2,5', 20: '2,5', 25: '4', 32: '6', 40: '10', 50: '10', 63: '16' };
  function cable(it) {
    var c = conductors(it), n = c.length + 1;
    if (it.t === 'psu') return 'H05VV-F 3×1,5';
    var q = QUER[it.p.In] || '–';
    return 'Kabel ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Stuklijst ---------- */
  function bom(proj) {
    var rows = {}, order = [];
    sorted(proj).forEach(function (it) {
      var sp = spec(it.t, it.p);
      var key = it.t + '|' + sp.name + '|' + (it.bn || '') + '|' + (it.hs || '');
      if (!rows[key]) { rows[key] = { n: 0, name: sp.name, data: sp.data, bn: it.bn || '', hs: it.hs || '', te: sp.w, t: it.t }; order.push(key); }
      rows[key].n++;
    });
    return order.map(function (k, i) { var r = rows[k]; r.pos = i + 1; return r; });
  }
  function usage(proj) {
    var used = proj.items.reduce(function (a, it) { return a + itemW(it); }, 0), cap = proj.rails * proj.te;
    return { used: used, cap: cap, free: cap - used, pct: cap ? Math.round(used / cap * 100) : 0 };
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, phaseLoad: phaseLoad,
    autoPhase: autoPhase, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
