/* Elosztó Studio. Modelo, catálogo, lista de materiales y revisiones. Sin dependencias. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm por módulo

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  // Los valores del catálogo también identifican variantes en los proyectos guardados.
  var optionLabels = {
    '1+2. típus · 3P+N': '1+2. típus · 3P+N',
    '2. típus · 3P+N': '2. típus · 3P+N',
    '2. típus · 1P+N': '2. típus · 1P+N',
    '3. típus · 1P+N': '3. típus · 1P+N',
    'Moduláris mágneskapcsoló, 2 záróérintkező': 'Moduláris mágneskapcsoló, 2 záróérintkező',
    'Moduláris mágneskapcsoló, 4 záróérintkező': 'Moduláris mágneskapcsoló, 4 záróérintkező',
    '3 pólusú mágneskapcsoló': 'Teljesítmény-mágneskapcsoló, 3P',
    'Impulzusrelé, 1 záróérintkező': 'Impulzusrelé, 1 záróérintkező',
    'Impulzusrelé, 2 záróérintkező': 'Impulzusrelé, 2 záróérintkező',
    'Lépcsőházi automata': 'Lépcsőházi automata',
    'Többfunkciós időrelé': 'Többfunkciós időrelé',
    'Csatolórelé, 1 váltóérintkező, 24 V': 'Csatolórelé, 1 váltóérintkező, 24 V',
    'Csatolórelé, 2 váltóérintkező, 24 V': 'Csatolórelé, 2 váltóérintkező, 24 V',
    'Digitális kapcsolóóra': 'Digitális kapcsolóóra',
    'Alkonykapcsoló': 'Alkonykapcsoló',
    'Logikai modul 8E/4S': 'Logikai modul, 8 bemenet, 4 kimenet',
    'Bővítőmodul 4E/4S': 'Bővítőmodul, 4 bemenet, 4 kimenet',
    'Kompakt PLC 14E/10S': 'Kompakt PLC, 14 bemenet, 10 kimenet',
    'Kompakt PLC 24E/16S': 'Kompakt PLC, 24 bemenet, 16 kimenet',
    'Egyfázisú fogyasztásmérő, 63 A': 'Egyfázisú fogyasztásmérő, 63 A',
    'Háromfázisú fogyasztásmérő, 63 A': 'Háromfázisú fogyasztásmérő, 63 A',
    'Feszültségmérő, 0–500 V': 'Feszültségmérő, 0–500 V',
    'Árammérő, 5 A (áramváltóval)': 'Árammérő, 5 A (áramváltóval)',
    'Üzemóra-számláló': 'Üzemóra-számláló',
    'Nullasín (N), 12 kapocs': 'Nullasín (N), 12 kapocs',
    'PE-sín, 12 kapocs': 'PE-sín, 12 kapocs',
    'Elosztóblokk, 4P, 125 A': 'Elosztóblokk, 4P, 125 A',
    'Moduláris védőérintkezős dugalj': 'Moduláris védőérintkezős dugalj',
    'Jelzőlámpa': 'Jelzőlámpa',
    'Nyomógomb': 'Nyomógomb',
    'vert': 'Zöld',
    'rouge': 'Piros',
    'jaune': 'Sárga',
    'blanc': 'Fehér',
    'bleu': 'Kék',
    '24 V AC': '24 V AC',
    '230 V AC': '230 V AC',
    '24 V DC': '24 V DC'
  };
  function optionLabel(value) { return optionLabels[value] || nz(value); }

  /* Familias de equipos. opts contiene las opciones, def los valores iniciales y w el ancho típico del fabricante en módulos. */
  var FAM = {
    hs: { cat: 'schutz', label: 'Főkapcsoló', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '2P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Főkapcsoló ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + ' A'; },
      data: function (p) { return 'Terheléskapcsoló-szakaszoló, ' + POLTXT[p.poles] + ', ' + p.In + ' A, 400 V AC'; } },
    ls: { cat: 'schutz', label: 'Kismegszakító', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P+N', ch: 'C', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Kismegszakító ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Kismegszakító, ' + POLTXT[p.poles] + ', jelleggörbe: ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Áram-védőkapcsoló', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '2P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Áram-védőkapcsoló (ÁVK) ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA, típus: ' + p.rt; },
      short: function (p) { return p.mA + ' mA'; },
      data: function (p) { return 'Áram-védőkapcsoló (ÁVK, FI-relé, RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, típus: ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Kombinált kismegszakító', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'C', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'Kombinált kismegszakító ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA, típus: ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Kombinált kismegszakító (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, típus: ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Túlfeszültség-levezető', des: 'F', kind: 'spd',
      opts: { var: ['1+2. típus · 3P+N', '2. típus · 3P+N', '2. típus · 1P+N', '3. típus · 1P+N'] }, def: { var: '2. típus · 1P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Túlfeszültség-levezető ' + optionLabel(p['var']); },
      short: function (p) { return 'T' + p['var'].split('.')[0]; },
      data: function (p) { return 'Túlfeszültség-levezető (SPD), ' + optionLabel(p['var']) + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Motorvédő kapcsoló', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Motorvédő kapcsoló ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Hárompólusú motorvédő kapcsoló, beállítási tartomány: ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Mágneskapcsoló', des: 'K', kind: 'contactor',
      opts: { var: ['Moduláris mágneskapcsoló, 2 záróérintkező', 'Moduláris mágneskapcsoló, 4 záróérintkező', '3 pólusú mágneskapcsoló'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': '3 pólusú mágneskapcsoló', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === '3 pólusú mágneskapcsoló'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Moduláris mágneskapcsoló, 2 záróérintkező': 2, 'Moduláris mágneskapcsoló, 4 záróérintkező': 4, '3 pólusú mágneskapcsoló': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']) + ' ' + p.In + ' A, tekercs: ' + optionLabel(p.coil); },
      short: function (p) { return 'K ' + p.In + ' A'; },
      data: function (p) { return optionLabel(p['var']) + ', ' + p.In + ' A, tekercsfeszültség: ' + optionLabel(p.coil); } },
    rel: { cat: 'steuern', label: 'Relék és időzítők', des: 'K', kind: 'relay',
      opts: { var: ['Impulzusrelé, 1 záróérintkező', 'Impulzusrelé, 2 záróérintkező', 'Lépcsőházi automata', 'Többfunkciós időrelé', 'Csatolórelé, 1 váltóérintkező, 24 V', 'Csatolórelé, 2 váltóérintkező, 24 V', 'Digitális kapcsolóóra', 'Alkonykapcsoló'] },
      def: { 'var': 'Impulzusrelé, 1 záróérintkező' },
      w: function (p) { return { 'Impulzusrelé, 1 záróérintkező': 1, 'Impulzusrelé, 2 záróérintkező': 2, 'Lépcsőházi automata': 2, 'Többfunkciós időrelé': 1, 'Csatolórelé, 1 váltóérintkező, 24 V': 1, 'Csatolórelé, 2 váltóérintkező, 24 V': 1, 'Digitális kapcsolóóra': 2, 'Alkonykapcsoló': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return { 'Impulzusrelé, 1 záróérintkező': '1 NO', 'Impulzusrelé, 2 záróérintkező': '2 NO',
        'Csatolórelé, 1 váltóérintkező, 24 V': '1 CO', 'Csatolórelé, 2 váltóérintkező, 24 V': '2 CO',
        'Lépcsőházi automata': 'Lépcsőház', 'Többfunkciós időrelé': 'Időrelé', 'Digitális kapcsolóóra': 'Óra', 'Alkonykapcsoló': 'Alkony' }[p['var']]; },
      data: function (p) { return optionLabel(p['var']) + ' (DIN-kalapsínre szerelhető)'; } },
    psu: { cat: 'auto', label: '24 V DC tápegység', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return '24 V DC tápegység ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + ' A'; },
      data: function (p) { return '230 V AC / 24 V DC kapcsolóüzemű tápegység, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Programozható logikai vezérlő (PLC)', des: 'A', kind: 'plc',
      opts: { var: ['Logikai modul 8E/4S', 'Bővítőmodul 4E/4S', 'Kompakt PLC 14E/10S', 'Kompakt PLC 24E/16S'] }, def: { 'var': 'Logikai modul 8E/4S' },
      w: function (p) { return { 'Logikai modul 8E/4S': 4, 'Bővítőmodul 4E/4S': 2, 'Kompakt PLC 14E/10S': 8, 'Kompakt PLC 24E/16S': 12 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return p['var'].includes('PLC') ? 'PLC' : (p['var'].indexOf('Bővítő') === 0 ? 'BŐVÍTŐ' : 'LOGIKA'); },
      data: function (p) { return optionLabel(p['var']) + ', DIN-kalapsínre szerelhető'; } },
    meter: { cat: 'messen', label: 'Mérők és műszerek', des: 'P', kind: 'meter',
      opts: { var: ['Egyfázisú fogyasztásmérő, 63 A', 'Háromfázisú fogyasztásmérő, 63 A', 'Feszültségmérő, 0–500 V', 'Árammérő, 5 A (áramváltóval)', 'Üzemóra-számláló'] }, def: { 'var': 'Háromfázisú fogyasztásmérő, 63 A' },
      w: function (p) { return { 'Egyfázisú fogyasztásmérő, 63 A': 2, 'Háromfázisú fogyasztásmérő, 63 A': 4, 'Feszültségmérő, 0–500 V': 2, 'Árammérő, 5 A (áramváltóval)': 2, 'Üzemóra-számláló': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /^Feszültségmérő/.test(p['var']) ? 'V' : /^Árammérő/.test(p['var']) ? 'A' : /^Üzemóra/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return optionLabel(p['var']) + ', DIN-kalapsínre szerelhető'; } },
    term: { cat: 'klemmen', label: 'Kapcsok és dugaljak', des: 'X', kind: 'term',
      opts: { var: ['Nullasín (N), 12 kapocs', 'PE-sín, 12 kapocs', 'Elosztóblokk, 4P, 125 A', 'Moduláris védőérintkezős dugalj'] }, def: { 'var': 'Nullasín (N), 12 kapocs' },
      w: function (p) { return { 'Nullasín (N), 12 kapocs': 2, 'PE-sín, 12 kapocs': 2, 'Elosztóblokk, 4P, 125 A': 4, 'Moduláris védőérintkezős dugalj': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /^Nullasín/.test(p['var']) ? 'N' : /^PE-sín/.test(p['var']) ? 'PE' : /dugalj/.test(p['var']) ? 'SD' : '4P'; },
      data: function (p) { return optionLabel(p['var']); } },
    lamp: { cat: 'klemmen', label: 'Jelzőlámpák és nyomógombok', des: 'H', kind: 'lamp',
      opts: { var: ['Jelzőlámpa', 'Nyomógomb'], color: ['vert', 'rouge', 'jaune', 'blanc', 'bleu'] }, def: { 'var': 'Jelzőlámpa', color: 'vert' },
      w: function () { return 1; },
      name: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ' (moduláris)'; },
      short: function (p) { return p['var'] === 'Jelzőlámpa' ? 'H' : 'S'; },
      data: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ', moduláris, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Takaróelem', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Takaróelem ' + p.TE + ' modul'; },
      short: function () { return ''; },
      data: function (p) { return 'Takaróelem, ' + p.TE + ' modul'; } }
  };

  var CATS = [
    { id: 'all', label: 'Gyakori' },
    { id: 'schutz', label: 'Védelem' },
    { id: 'steuern', label: 'Vezérlés' },
    { id: 'messen', label: 'Mérés' },
    { id: 'auto', label: 'Automatizálás' },
    { id: 'klemmen', label: 'Kapcsok' }
  ];

  var POP = [ // variantes frecuentes de la pantalla inicial
    ['hs', { poles: '2P', In: 63 }], ['spd', { 'var': '2. típus · 1P+N' }],
    ['fi', { poles: '2P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P+N', ch: 'B', In: 10 }], ['ls', { poles: '1P+N', ch: 'B', In: 16 }], ['ls', { poles: '1P+N', ch: 'C', In: 20 }],
    ['ls', { poles: '1P+N', ch: 'C', In: 32 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': '3 pólusú mágneskapcsoló', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Impulzusrelé, 1 záróérintkező' }],
    ['meter', { 'var': 'Háromfázisú fogyasztásmérő, 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Logikai modul 8E/4S' }],
    ['term', { 'var': 'Nullasín (N), 12 kapocs' }], ['term', { 'var': 'PE-sín, 12 kapocs' }], ['lamp', { 'var': 'Jelzőlámpa', color: 'vert' }], ['blank', { TE: 1 }]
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
    var toks = q.replace(/(\d)\s+(mA|kA|A|V|P)\b/gi, '$1$2').toLowerCase().split(/\s+/).map(norm).filter(Boolean);
    var res = all.filter(function (v) {
      if (cat && cat !== 'all' && v.cat !== cat) return false;
      var hay = norm(v.name + ' ' + v.data);
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    return res.slice(0, 80);
  }

  /* Conductores de cada equipo para asignar los colores de los cables */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'mpm' || t === 'sch' && p['var'] === '3 pólusú mágneskapcsoló') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Moduláris mágneskapcsoló, 4 záróérintkező' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /^Háromfázisú/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/^Egyfázisú/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^Nullasín/.test(p['var']) ? ['N'] : /^PE-sín/.test(p['var']) ? ['PE'] : [];
    if (t === 'rel' || t === 'plc' || t === 'lamp' || t === 'blank') return [];
    if (pl === '1P') return [ph];
    if (pl === '1P+N' || pl === '2P') return [ph, 'N'];
    if (pl === '3P') return ['L1', 'L2', 'L3'];
    return ['L1', 'L2', 'L3', 'N'];
  }
  function currentOf(it) { return it.p.In || 0; }
  function isCircuit(it) { return it.t === 'ls' || it.t === 'rcbo' || it.t === 'mpm' || it.t === 'psu'; }
  function isSinglePh(it) { var c = conductors(it); return c.length >= 1 && c.length <= 2 && c[0] !== 'N' && c[0] !== 'PE' && it.t !== 'mpm'; }

  /* ---------- Modelo ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function localDateISO(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  var huDate = new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' });
  function formatDate(iso) {
    if (!iso) return '–';
    var date = new Date(iso + 'T00:00:00Z');
    return Number.isNaN(date.getTime()) ? iso : huDate.format(date);
  }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Új projekt', adresse: '', bearbeiter: '', netz: 'TT (230 V)', datum: localDateISO(new Date()) },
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
  function isMono(proj) { return /\(230 V\)/.test(proj.meta.netz); }
  function autoPhase(proj) {
    if (isMono(proj)) return 'L1';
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
  /* Grupos en orden de lectura con su interruptor diferencial y los equipos que protege */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /fogyasztásmérő/.test(it.p['var']))) { chain.push(it); return; }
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
    return 'Kábel ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Lista de materiales ---------- */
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

  /* ---------- Revisión de los datos del proyecto ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Üres az elosztótábla', 'Húzz egy készüléket a DIN-kalapsínre. Itt jelenik meg, mit érdemes ellenőrizned.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Hiányzik a főkapcsoló', 'Ellenőriztesd, hogy a főkapcsoló vagy a kapcsoló-szakaszoló leválasztja-e az elosztót. Az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) alapján ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Ellenőrizd a túlfeszültség-védelmet', 'A tervben nincs túlfeszültség-levezető. Kérj meg egy szakképzett villanyszerelőt, hogy mérje fel a kockázatot, és állapítsa meg, kell-e ilyen eszköz. Az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) alapján ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.');
    g.groups.forEach(function (gr, idx) {
      var no = (idx + 1) + '. csoport';
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Hiányzik az áram-védőkapcsoló', short.length + ' áramkörben legfeljebb 32 A-es kismegszakító van ÁVK nélkül. Egyeztess szakképzett villanyszerelővel arról, melyik áramkörhöz kell legfeljebb 30 mA-es ÁVK. Irányadó az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (VMBSZ). Ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Ellenőrizd az ÁVK névleges áramát (' + no + ')', 'A kismegszakító névleges árama (' + mx + ' A) nagyobb az ÁVK névleges áramánál (' + gr.fi.p.In + ' A). Ellenőrizd, hogy az ÁVK előtti védelem megvédi-e az ÁVK-t a túlterheléstől.');
        if (gr.circuits.length > 6) add('info', 'Sok áramkör jut egy ÁVK-ra (' + no + ')', 'Ez az ÁVK ' + gr.circuits.length + ' áramkört véd. Ha leold, mindegyik áramkör feszültség nélkül marad. Oszd el az áramköröket több ÁVK között.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'ÁVK, ' + gr.fi.p.mA + ' mA (' + no + ')', 'Kérdezd meg egy szakképzett villanyszerelőtől, hogy kell-e ehhez a csoporthoz legfeljebb 30 mA-es ÁVK. Az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) alapján ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'A névleges áram meghaladja a főkapcsolóét', it.p.ch + it.p.In + ' meghaladja a főkapcsoló névleges áramát: ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (!isMono(proj) && mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Egyenetlen a fázisok terhelése', 'A névleges áramok összege az L1 fázison: ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Oszd el az egyfázisú áramköröket az L1, L2 és L3 fázis között. A fázist készülékenként állíthatod be.');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Kevés a tartalékhely', u.cap + ' modulhelyből ' + u.free + ' szabad (' + Math.round(u.free / u.cap * 100) + '%). Tervezéskor hagyj kb. 20% tartalékhelyet.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Az ellenőrzés nem talált eltérést', 'Az app a megadott adatokat ellenőrzi. Üzembe helyezés előtt ellenőriztesd szakképzett villanyszerelővel a méretezést, a szelektivitást és a zárlati igénybevétellel szembeni ellenállást.');
    return out;
  }

  /* ---------- Proyecto de ejemplo de una vivienda unifamiliar ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Kovács Eszter'; p.meta.objekt = 'Lakáselosztó, 9 kVA'; p.meta.adresse = '1117 Budapest, Fehérvári út 12.'; p.meta.bearbeiter = 'Nagy András';
    var x = 0, r = 0;
    var put = function (t, pr, lab) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; x += itemW(it); return it; };
    var ls = function (In, lab) { return put('ls', { poles: '1P+N', ch: 'B', In: In }, lab); };
    put('hs', { poles: '2P', In: 63 }, 'Főkapcsoló');
    put('spd', { 'var': '2. típus · 1P+N' }, 'Túlfeszültség-levezető');
    put('fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }, '1. ÁVK-csoport');
    ls(32, 'Főzőlap'); ls(16, 'Mosógép'); ls(16, 'Mosogatógép'); ls(16, 'Sütő'); ls(16, 'Konyhapult dugaljai'); ls(10, 'Földszinti világítás');
    r = 1; x = 0;
    put('fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }, '2. ÁVK-csoport');
    ls(16, 'Villanybojler'); ls(16, 'Nappali dugaljai'); ls(16, 'Hálószobák dugaljai'); ls(16, 'Fürdőszobai dugaljak'); ls(10, 'Emeleti világítás'); ls(16, 'Redőnyök');
    put('rel', { 'var': 'Impulzusrelé, 1 záróérintkező' }, 'Folyosóvilágítás');
    put('term', { 'var': 'Nullasín (N), 12 kapocs' }, '');
    put('term', { 'var': 'PE-sín, 12 kapocs' }, '');
    return p;
  }

  G.SQ = { formatDate: formatDate, optionLabel: optionLabel, TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, isMono: isMono, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
