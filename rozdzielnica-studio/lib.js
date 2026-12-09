/* Rozdzielnica Studio - model, biblioteka, zestawienie materiałów i kontrole. Bez zależności. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm na moduł

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  /* Rodziny aparatów. opts = właściwości do wyboru, def = wartości domyślne, w = szerokość w modułach (typowe wartości producentów). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Rozłącznik główny', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Rozłącznik główny ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Rozłącznik izolacyjny, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Wyłącznik nadprądowy', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Wyłącznik nadprądowy ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Wyłącznik nadprądowy, ' + POLTXT[p.poles] + ', charakterystyka wyzwalania ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Wyłącznik różnicowoprądowy', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Wyłącznik różnicowoprądowy ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA typ ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Wyłącznik różnicowoprądowy (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, typ ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Wyłącznik różnicowo-nadprądowy (RCBO)', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'Wyłącznik różnicowo-nadprądowy ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA typ ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Wyłącznik różnicowo-nadprądowy (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, typ ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Ogranicznik przepięć', des: 'F', kind: 'spd',
      opts: { var: ['Typ 1+2 · 3P+N', 'Typ 2 · 3P+N', 'Typ 2 · 1P+N', 'Typ 3 · 1P+N'] }, def: { var: 'Typ 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Ogranicznik przepięć ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Typ ', 'T'); },
      data: function (p) { return 'Ogranicznik przepięć (SPD), ' + p['var'] + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Wyłącznik silnikowy', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Wyłącznik silnikowy ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Trójbiegunowy wyłącznik silnikowy, zakres nastawy ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Stycznik', des: 'K', kind: 'contactor',
      opts: { var: ['Stycznik modułowy 2NO', 'Stycznik modułowy 4NO', 'Stycznik mocy 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Stycznik mocy 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Stycznik mocy 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Stycznik modułowy 2NO': 2, 'Stycznik modułowy 4NO': 4, 'Stycznik mocy 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, cewka ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, napięcie cewki ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Przekaźniki i zegary', des: 'K', kind: 'relay',
      opts: { var: ['Przekaźnik impulsowy 1NO', 'Przekaźnik impulsowy 2NO', 'Automat schodowy', 'Wielofunkcyjny przekaźnik czasowy', 'Przekaźnik interfejsowy 1 styk przełączny 24 V', 'Przekaźnik interfejsowy 2 styki przełączne 24 V', 'Cyfrowy zegar sterujący', 'Czujnik zmierzchowy'] },
      def: { 'var': 'Przekaźnik impulsowy 1NO' },
      w: function (p) { return { 'Przekaźnik impulsowy 1NO': 1, 'Przekaźnik impulsowy 2NO': 2, 'Automat schodowy': 2, 'Wielofunkcyjny przekaźnik czasowy': 1, 'Przekaźnik interfejsowy 1 styk przełączny 24 V': 1, 'Przekaźnik interfejsowy 2 styki przełączne 24 V': 1, 'Cyfrowy zegar sterujący': 2, 'Czujnik zmierzchowy': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Przekaźnik impulsowy', 'PI').replace('Przekaźnik interfejsowy', 'PS').replace('Automat schodowy', 'AS').replace('Wielofunkcyjny przekaźnik czasowy', 'PC').replace('Cyfrowy zegar sterujący', 'ZS').replace('Czujnik zmierzchowy', 'CZ'); },
      data: function (p) { return p['var'] + ' (montaż na szynie DIN)'; } },
    psu: { cat: 'auto', label: 'Zasilacz 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Zasilacz 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Zasilacz impulsowy 230 V AC / 24 V DC, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Sterowanie / PLC', des: 'A', kind: 'plc',
      opts: { var: ['Moduł logiczny 8I/4Q', 'Moduł rozszerzeń 4I/4Q', 'Kompaktowy sterownik PLC 14I/10Q', 'Kompaktowy sterownik PLC 24I/16Q'] }, def: { 'var': 'Moduł logiczny 8I/4Q' },
      w: function (p) { return { 'Moduł logiczny 8I/4Q': 4, 'Moduł rozszerzeń 4I/4Q': 2, 'Kompaktowy sterownik PLC 14I/10Q': 8, 'Kompaktowy sterownik PLC 24I/16Q': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('PLC') >= 0 ? 'PLC' : (p['var'].indexOf('Moduł rozszerzeń') === 0 ? 'EXT' : 'LOGIKA'); },
      data: function (p) { return p['var'] + ', montaż na szynie DIN'; } },
    meter: { cat: 'messen', label: 'Liczniki i mierniki', des: 'P', kind: 'meter',
      opts: { var: ['Licznik energii jednofazowy 63 A', 'Licznik energii trójfazowy 63 A', 'Woltomierz 0–500 V', 'Amperomierz 5 A (z przekładnikiem prądowym)', 'Licznik godzin pracy'] }, def: { 'var': 'Licznik energii trójfazowy 63 A' },
      w: function (p) { return { 'Licznik energii jednofazowy 63 A': 2, 'Licznik energii trójfazowy 63 A': 4, 'Woltomierz 0–500 V': 2, 'Amperomierz 5 A (z przekładnikiem prądowym)': 2, 'Licznik godzin pracy': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Wolt/.test(p['var']) ? 'V' : /Amper/.test(p['var']) ? 'A' : /godzin/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', montaż na szynie DIN'; } },
    term: { cat: 'klemmen', label: 'Zaciski i gniazda', des: 'X', kind: 'term',
      opts: { var: ['Szyna N 12 zacisków', 'Szyna PE 12 zacisków', 'Blok rozdzielczy 4P 125 A', 'Modułowe gniazdo wtyczkowe z uziemieniem'] }, def: { 'var': 'Szyna N 12 zacisków' },
      w: function (p) { return { 'Szyna N 12 zacisków': 2, 'Szyna PE 12 zacisków': 2, 'Blok rozdzielczy 4P 125 A': 4, 'Modułowe gniazdo wtyczkowe z uziemieniem': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /^Szyna N /.test(p['var']) ? 'N' : /^Szyna PE /.test(p['var']) ? 'PE' : /gniazdo/.test(p['var']) ? 'GN' : 'BR'; },
      data: function (p) { return p['var']; } },
    lamp: { cat: 'klemmen', label: 'Lampki i przyciski', des: 'H', kind: 'lamp',
      opts: { var: ['Lampka sygnalizacyjna', 'Przycisk'], color: ['zielona', 'czerwona', 'żółta', 'biała', 'niebieska'] }, def: { 'var': 'Lampka sygnalizacyjna', color: 'zielona' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Lampka sygnalizacyjna' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Zaślepka', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Zaślepka ' + p.TE + (p.TE === 1 ? ' moduł' : (p.TE % 10 >= 2 && p.TE % 10 <= 4 && (p.TE % 100 < 12 || p.TE % 100 > 14)) ? ' moduły' : ' modułów'); },
      short: function () { return ''; },
      data: function (p) { return 'Zaślepka, ' + p.TE + (p.TE === 1 ? ' moduł' : (p.TE % 10 >= 2 && p.TE % 10 <= 4 && (p.TE % 100 < 12 || p.TE % 100 > 14)) ? ' moduły' : ' modułów'); } }
  };

  var CATS = [
    { id: 'all', label: 'Popularne' },
    { id: 'schutz', label: 'Zabezpieczenia' },
    { id: 'steuern', label: 'Sterowanie' },
    { id: 'messen', label: 'Pomiary' },
    { id: 'auto', label: 'Automatyka' },
    { id: 'klemmen', label: 'Zaciski' }
  ];

  var POP = [ // popularne warianty (ekran startowy)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Typ 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Stycznik mocy 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Przekaźnik impulsowy 1NO' }],
    ['meter', { 'var': 'Licznik energii trójfazowy 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Moduł logiczny 8I/4Q' }],
    ['term', { 'var': 'Szyna N 12 zacisków' }], ['term', { 'var': 'Szyna PE 12 zacisków' }], ['lamp', { 'var': 'Lampka sygnalizacyjna', color: 'zielona' }], ['blank', { TE: 1 }]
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

  var norm = function (s) { return String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[^a-z0-9+,.]/g, ''); };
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

  /* Przewody aparatu (do kolorów żył) */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Stycznik mocy 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Stycznik modułowy 4NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /trójfazowy/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/jednofazowy/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^Szyna N /.test(p['var']) ? ['N'] : /^Szyna PE /.test(p['var']) ? ['PE'] : [];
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
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Nowy projekt', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', datum: new Date().toISOString().slice(0, 10) },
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
  /* Sekcje w kolejności czytania (RCD i aparaty za nim) */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /Licznik energii/.test(it.p['var']))) { chain.push(it); return; }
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
    return 'Przewód ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Zestawienie materiałów ---------- */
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

  /* ---------- Kontrola projektu (uwagi do projektu) ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Rozdzielnica jest jeszcze pusta', 'Przeciągnij aparat na szynę, aby zobaczyć tutaj uwagi.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Brak rozłącznika głównego', 'Sprawdź, czy zasilanie rozdzielnicy można odłączyć rozłącznikiem głównym lub rozłącznikiem izolacyjnym zgodnie z PN-HD 60364.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Sprawdź ochronę przeciwprzepięciową', 'Projekt nie zawiera SPD. Zleć uprawnionemu elektrykowi ocenę, na podstawie PN-HD 60364 i analizy ryzyka, czy ogranicznik przepięć jest potrzebny.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Sekcja ' + (idx + 1);
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Brak ochrony różnicowoprądowej', 'Liczba wyłączników nadprądowych do 32 A bez nadrzędnego RCD: ' + short.length + '. Sprawdź, dla których obwodów PN-HD 60364 wymaga dodatkowej ochrony różnicowoprądowej maks. 30 mA.');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Sprawdź prąd znamionowy RCD (' + no + ')', 'Wyłącznik nadprądowy (' + mx + ' A) ma większy prąd znamionowy niż RCD (' + gr.fi.p.In + ' A). Sprawdź, czy zabezpieczenie poprzedzające chroni RCD przed przeciążeniem.');
        if (gr.circuits.length > 6) add('info', 'Dużo obwodów za jednym RCD (' + no + ')', 'Liczba obwodów za tym RCD: ' + gr.circuits.length + '. Gdy RCD zadziała, wszystkie te obwody tracą zasilanie. Podział na kilka wyłączników RCD ogranicza skutki wyłączenia.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'RCD ' + gr.fi.p.mA + ' mA (' + no + ')', 'Sprawdź, czy ta sekcja wymaga dodatkowej ochrony różnicowoprądowej maks. 30 mA zgodnie z PN-HD 60364.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'Prąd znamionowy większy niż rozłącznika głównego', it.p.ch + it.p.In + ' przekracza prąd znamionowy rozłącznika głównego ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Fazy obciążone nierównomiernie', 'Suma prądów znamionowych na L1: ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + '  A. Rozłóż obwody jednofazowe równomiernie na L1, L2 i L3. Fazę ustawiasz przy każdym aparacie.');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Mała rezerwa miejsca', 'Wolne moduły: ' + u.free + ' z ' + u.cap + ' (' + Math.round(u.free / u.cap * 100) + ' %). W projekcie zostaw około 20 % rezerwy.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Ta kontrola nie wykryła nieprawidłowości', 'Aplikacja sprawdza spójność wprowadzonych danych. Zleć uprawnionemu elektrykowi sprawdzenie doboru, selektywności i wytrzymałości zwarciowej oraz odbiór instalacji.');
    return out;
  }

  /* ---------- Projekt przykładowy: dom jednorodzinny ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Rodzina Kowalskich'; p.meta.objekt = 'Rozdzielnica w domu, 12 kW'; p.meta.adresse = 'ul. Przykładowa 12, Warszawa'; p.meta.bearbeiter = 'Przykład';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'Rozłącznik główny');
    put('spd', { 'var': 'Typ 2 · 3P+N' }, 'Ogranicznik przepięć');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Sekcja RCD 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Kuchenka');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Gniazda kuchnia', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Zmywarka', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Pralka', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Gniazda salon', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Gniazda sypialnia', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Oświetlenie parter', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Oświetlenie piętro', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Sekcja RCD 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Gniazda łazienka', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Pokój dziecięcy', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garaż', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Oświetlenie zewnętrzne', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'Ładowarka / ogrzewanie', 'L1');
    put('rel', { 'var': 'Przekaźnik impulsowy 1NO' }, 'Oświetlenie korytarz');
    put('term', { 'var': 'Szyna N 12 zacisków' }, '');
    put('term', { 'var': 'Szyna PE 12 zacisków' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
