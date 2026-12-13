/* Elosztó Studio. Modelo, catálogo, lista de materiales y revisiones. Sin dependencias. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm por módulo

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  // Los valores del catálogo también identifican variantes en los proyectos guardados.
  var optionLabels = {
    'Typ 1+2 · 3P+N': 'Typ 1+2 · 3P+N',
    'Typ 2 · 3P+N': 'Typ 2 · 3P+N',
    'Typ 2 · 1P+N': 'Typ 2 · 1P+N',
    'Typ 3 · 1P+N': 'Typ 3 · 1P+N',
    'Modulární stykač 2 NO': 'Modulární stykač 2 NO',
    'Modulární stykač 4 NO': 'Modulární stykač 4 NO',
    'Výkonový stykač 3P': 'Výkonový stykač 3P',
    'Impulzní relé 1 NO': 'Impulzní relé 1 NO',
    'Impulzní relé 2 NO': 'Impulzní relé 2 NO',
    'Schodišťový automat': 'Schodišťový automat',
    'Multifunkční časové relé': 'Multifunkční časové relé',
    'Vazební relé s 1 přepínacím kontaktem, 24 V': 'Vazební relé s 1 přepínacím kontaktem, 24 V',
    'Vazební relé se 2 přepínacími kontakty, 24 V': 'Vazební relé se 2 přepínacími kontakty, 24 V',
    'Digitální spínací hodiny': 'Digitální spínací hodiny',
    'Soumrakový spínač': 'Soumrakový spínač',
    'Logický modul 8DI/4DO': 'Logický modul, 8 vstupů, 4 výstupy',
    'Rozšiřující modul 4DI/4DO': 'Rozšiřující modul, 4 vstupy, 4 výstupy',
    'Kompaktní PLC 14DI/10DO': 'Kompaktní PLC, 14 vstupů, 10 výstupů',
    'Kompaktní PLC 24DI/16DO': 'Kompaktní PLC, 24 vstupů, 16 výstupů',
    'Jednofázový elektroměr 63 A': 'Jednofázový elektroměr 63 A',
    'Trojfázový elektroměr 63 A': 'Trojfázový elektroměr 63 A',
    'Voltmetr 0–500 V': 'Voltmetr 0–500 V',
    'Ampérmetr 5 A (s měřicím transformátorem proudu)': 'Ampérmetr 5 A (s měřicím transformátorem proudu)',
    'Počítadlo provozních hodin': 'Počítadlo provozních hodin',
    'Můstek středního vodiče (N), 12 svorek': 'Můstek středního vodiče (N), 12 svorek',
    'Můstek ochranného vodiče (PE), 12 svorek': 'Můstek ochranného vodiče (PE), 12 svorek',
    'Rozbočovací blok 4P 125 A': 'Rozbočovací blok 4P 125 A',
    'Modulární zásuvka s ochranným kontaktem': 'Modulární zásuvka s ochranným kontaktem',
    'Signálka': 'Signálka',
    'Tlačítko': 'Tlačítko',
    'vert': 'Zelená',
    'rouge': 'Červená',
    'jaune': 'Žlutá',
    'blanc': 'Bílá',
    'bleu': 'Modrá',
    '24 V AC': '24 V AC',
    '230 V AC': '230 V AC',
    '24 V DC': '24 V DC'
  };
  function optionLabel(value) { return optionLabels[value] || nz(value); }

  /* Familias de equipos. opts contiene las opciones, def los valores iniciales y w el ancho típico del fabricante en módulos. */
  var FAM = {
    hs: { cat: 'schutz', label: 'Hlavní vypínač', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '2P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Hlavní vypínač ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + ' A'; },
      data: function (p) { return 'Vypínač-odpojovač, ' + POLTXT[p.poles] + ', ' + p.In + ' A, 400 V AC'; } },
    ls: { cat: 'schutz', label: 'Jistič', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P+N', ch: 'C', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Jistič ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Jistič, ' + POLTXT[p.poles] + ', charakteristika ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Proudový chránič', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '2P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Proudový chránič ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA, typ ' + p.rt; },
      short: function (p) { return p.mA + ' mA'; },
      data: function (p) { return 'Proudový chránič (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, typ ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Proudový chránič s nadproudovou ochranou', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'C', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'Proudový chránič s nadproudovou ochranou ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA, typ ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Proudový chránič s nadproudovou ochranou (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, typ ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Svodič přepětí', des: 'F', kind: 'spd',
      opts: { var: ['Typ 1+2 · 3P+N', 'Typ 2 · 3P+N', 'Typ 2 · 1P+N', 'Typ 3 · 1P+N'] }, def: { var: 'Typ 2 · 1P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Svodič přepětí ' + optionLabel(p['var']); },
      short: function (p) { return 'T' + (p['var'].match(/[\d+]+/) || [''])[0]; },
      data: function (p) { return 'Přepěťová ochrana (SPD), ' + optionLabel(p['var']) + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Motorový spouštěč', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Motorový spouštěč ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Třípólový motorový spouštěč, rozsah nastavení ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Stykač', des: 'K', kind: 'contactor',
      opts: { var: ['Modulární stykač 2 NO', 'Modulární stykač 4 NO', 'Výkonový stykač 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Výkonový stykač 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Výkonový stykač 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Modulární stykač 2 NO': 2, 'Modulární stykač 4 NO': 4, 'Výkonový stykač 3P': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']) + ' ' + p.In + ' A, cívka ' + optionLabel(p.coil); },
      short: function (p) { return 'K ' + p.In + ' A'; },
      data: function (p) { return optionLabel(p['var']) + ', ' + p.In + ' A, napětí cívky ' + optionLabel(p.coil); } },
    rel: { cat: 'steuern', label: 'Relé a časovače', des: 'K', kind: 'relay',
      opts: { var: ['Impulzní relé 1 NO', 'Impulzní relé 2 NO', 'Schodišťový automat', 'Multifunkční časové relé', 'Vazební relé s 1 přepínacím kontaktem, 24 V', 'Vazební relé se 2 přepínacími kontakty, 24 V', 'Digitální spínací hodiny', 'Soumrakový spínač'] },
      def: { 'var': 'Impulzní relé 1 NO' },
      w: function (p) { return { 'Impulzní relé 1 NO': 1, 'Impulzní relé 2 NO': 2, 'Schodišťový automat': 2, 'Multifunkční časové relé': 1, 'Vazební relé s 1 přepínacím kontaktem, 24 V': 1, 'Vazební relé se 2 přepínacími kontakty, 24 V': 1, 'Digitální spínací hodiny': 2, 'Soumrakový spínač': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return { 'Impulzní relé 1 NO': '1 NO', 'Impulzní relé 2 NO': '2 NO',
        'Vazební relé s 1 přepínacím kontaktem, 24 V': '1 CO', 'Vazební relé se 2 přepínacími kontakty, 24 V': '2 CO',
        'Schodišťový automat': 'Schodiště', 'Multifunkční časové relé': 'Časové relé', 'Digitální spínací hodiny': 'Hodiny', 'Soumrakový spínač': 'Soumrak' }[p['var']]; },
      data: function (p) { return optionLabel(p['var']) + ' (montáž na DIN lištu)'; } },
    psu: { cat: 'auto', label: 'Napájecí zdroj 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Napájecí zdroj 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + ' A'; },
      data: function (p) { return 'Spínaný napájecí zdroj 230 V AC / 24 V DC, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Programovatelný logický automat (PLC)', des: 'A', kind: 'plc',
      opts: { var: ['Logický modul 8DI/4DO', 'Rozšiřující modul 4DI/4DO', 'Kompaktní PLC 14DI/10DO', 'Kompaktní PLC 24DI/16DO'] }, def: { 'var': 'Logický modul 8DI/4DO' },
      w: function (p) { return { 'Logický modul 8DI/4DO': 4, 'Rozšiřující modul 4DI/4DO': 2, 'Kompaktní PLC 14DI/10DO': 8, 'Kompaktní PLC 24DI/16DO': 12 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return p['var'].includes('PLC') ? 'PLC' : (p['var'].indexOf('Rozšiřující') === 0 ? 'ROZŠÍŘENÍ' : 'LOGICKÝ'); },
      data: function (p) { return optionLabel(p['var']) + ', montáž na DIN lištu'; } },
    meter: { cat: 'messen', label: 'Měřidla a přístroje', des: 'P', kind: 'meter',
      opts: { var: ['Jednofázový elektroměr 63 A', 'Trojfázový elektroměr 63 A', 'Voltmetr 0–500 V', 'Ampérmetr 5 A (s měřicím transformátorem proudu)', 'Počítadlo provozních hodin'] }, def: { 'var': 'Trojfázový elektroměr 63 A' },
      w: function (p) { return { 'Jednofázový elektroměr 63 A': 2, 'Trojfázový elektroměr 63 A': 4, 'Voltmetr 0–500 V': 2, 'Ampérmetr 5 A (s měřicím transformátorem proudu)': 2, 'Počítadlo provozních hodin': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /^Voltmetr/.test(p['var']) ? 'V' : /^Ampérmetr/.test(p['var']) ? 'A' : /^Počítadlo/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return optionLabel(p['var']) + ', montáž na DIN lištu'; } },
    term: { cat: 'klemmen', label: 'Svorky a zásuvky', des: 'X', kind: 'term',
      opts: { var: ['Můstek středního vodiče (N), 12 svorek', 'Můstek ochranného vodiče (PE), 12 svorek', 'Rozbočovací blok 4P 125 A', 'Modulární zásuvka s ochranným kontaktem'] }, def: { 'var': 'Můstek středního vodiče (N), 12 svorek' },
      w: function (p) { return { 'Můstek středního vodiče (N), 12 svorek': 2, 'Můstek ochranného vodiče (PE), 12 svorek': 2, 'Rozbočovací blok 4P 125 A': 4, 'Modulární zásuvka s ochranným kontaktem': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /středního/.test(p['var']) ? 'N' : /ochranného/.test(p['var']) ? 'PE' : /zásuvka/i.test(p['var']) ? 'SD' : '4P'; },
      data: function (p) { return optionLabel(p['var']); } },
    lamp: { cat: 'klemmen', label: 'Signálky a tlačítka', des: 'H', kind: 'lamp',
      opts: { var: ['Signálka', 'Tlačítko'], color: ['vert', 'rouge', 'jaune', 'blanc', 'bleu'] }, def: { 'var': 'Signálka', color: 'vert' },
      w: function () { return 1; },
      name: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ' (modulární)'; },
      short: function (p) { return p['var'] === 'Signálka' ? 'H' : 'S'; },
      data: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ', modulární, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Záslepka', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Záslepka ' + p.TE + ' modul'; },
      short: function () { return ''; },
      data: function (p) { return 'Záslepka, ' + p.TE + ' modul'; } }
  };

  var CATS = [
    { id: 'all', label: 'Časté' },
    { id: 'schutz', label: 'Ochrana' },
    { id: 'steuern', label: 'Ovládání' },
    { id: 'messen', label: 'Měření' },
    { id: 'auto', label: 'Automatizace' },
    { id: 'klemmen', label: 'Svorky' }
  ];

  var POP = [ // variantes frecuentes de la pantalla inicial
    ['hs', { poles: '2P', In: 63 }], ['spd', { 'var': 'Typ 2 · 1P+N' }],
    ['fi', { poles: '2P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P+N', ch: 'B', In: 10 }], ['ls', { poles: '1P+N', ch: 'B', In: 16 }], ['ls', { poles: '1P+N', ch: 'C', In: 20 }],
    ['ls', { poles: '1P+N', ch: 'C', In: 32 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Výkonový stykač 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Impulzní relé 1 NO' }],
    ['meter', { 'var': 'Trojfázový elektroměr 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Logický modul 8DI/4DO' }],
    ['term', { 'var': 'Můstek středního vodiče (N), 12 svorek' }], ['term', { 'var': 'Můstek ochranného vodiče (PE), 12 svorek' }], ['lamp', { 'var': 'Signálka', color: 'vert' }], ['blank', { TE: 1 }]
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
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Výkonový stykač 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Modulární stykač 4 NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /^Trojfázový/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/^Jednofázový/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /středního/.test(p['var']) ? ['N'] : /ochranného/.test(p['var']) ? ['PE'] : [];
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
  var huDate = new Intl.DateTimeFormat('cs-CZ', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' });
  function formatDate(iso) {
    if (!iso) return '–';
    var date = new Date(iso + 'T00:00:00Z');
    return Number.isNaN(date.getTime()) ? iso : huDate.format(date);
  }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Nový projekt', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', datum: localDateISO(new Date()) },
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
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /elektroměr/i.test(it.p['var']))) { chain.push(it); return; }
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
    if (!proj.items.length) { add('info', 'Rozváděč je prázdný', 'Přetáhni přístroj na DIN lištu a tady uvidíš, co máš zkontrolovat.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Chybí hlavní vypínač', 'Ověř s elektrikářem s příslušnou odbornou způsobilostí, že rozváděč lze odpojit hlavním vypínačem nebo vypínačem-odpojovačem podle souboru ČSN 33 2000 (HD 60364).');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Zkontroluj přepěťovou ochranu', 'V projektu chybí svodič přepětí. Nech elektrikáře s příslušnou odbornou způsobilostí posoudit riziko a určit, jestli je potřeba podle souboru ČSN 33 2000 (HD 60364).');
    g.groups.forEach(function (gr, idx) {
      var no = (idx + 1) + '. skupina';
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Chybí ochrana proudovým chráničem', short.length + ' obvod(ů) s jističem do 32 A je bez proudového chrániče. Ověř s elektrikářem s příslušnou odbornou způsobilostí, který obvod potřebuje chránič do 30 mA. Řiď se souborem ČSN 33 2000 (HD 60364), pro ochranu chráničem 30 mA ČSN 33 2000-4-41, a nařízením vlády č. 194/2022 Sb. Platné znění si ověř s revizním technikem.');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Zkontroluj jmenovitý proud chrániče (' + no + ')', 'Jistič (' + mx + ' A) má vyšší jmenovitý proud než proudový chránič (' + gr.fi.p.In + ' A). Ověř, že předřazené jištění chrání chránič proti přetížení.');
        if (gr.circuits.length > 6) add('info', 'Hodně obvodů na jednom chrániči (' + no + ')', 'Tento chránič chrání obvody v počtu ' + gr.circuits.length + '. Když vypne, zůstanou všechny bez napětí. Rozděl obvody mezi víc chráničů.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'Chránič ' + gr.fi.p.mA + ' mA (' + no + ')', 'Poraď se s elektrikářem s příslušnou odbornou způsobilostí, jestli tato skupina potřebuje chránič do 30 mA podle souboru ČSN 33 2000 (HD 60364).');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'Jmenovitý proud je vyšší než u hlavního vypínače', it.p.ch + it.p.In + ' překračuje jmenovitý proud hlavního vypínače ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (!isMono(proj) && mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Nevyvážené zatížení fází', 'Součet jmenovitých proudů na L1: ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Rozděl jednofázové obvody mezi L1, L2 a L3. Fázi můžeš zvolit u každého přístroje.');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Zbývá málo rezervního místa', u.cap + ' modulových míst, z toho volných: ' + u.free + ' (' + Math.round(u.free / u.cap * 100) + '%). Při návrhu nech asi 20 % místa jako rezervu.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Kontrola nenašla žádné nesrovnalosti', 'Aplikace kontroluje zadané údaje. Před uvedením do provozu nech elektrikáře s příslušnou odbornou způsobilostí ověřit dimenzování, selektivitu a zkratovou odolnost.');
    return out;
  }

  /* ---------- Proyecto de ejemplo de una vivienda unifamiliar ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Eva Nováková'; p.meta.objekt = 'Bytový rozváděč, 9 kVA'; p.meta.adresse = 'Hlavní 12, 110 00 Praha'; p.meta.bearbeiter = 'Petr Svoboda';
    var x = 0, r = 0;
    var put = function (t, pr, lab) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; x += itemW(it); return it; };
    var ls = function (In, lab) { return put('ls', { poles: '1P+N', ch: 'B', In: In }, lab); };
    put('hs', { poles: '2P', In: 63 }, 'Hlavní vypínač');
    put('spd', { 'var': 'Typ 2 · 1P+N' }, 'Svodič přepětí');
    put('fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }, 'Skupina chrániče 1');
    ls(32, 'Varná deska'); ls(16, 'Pračka'); ls(16, 'Myčka'); ls(16, 'Trouba'); ls(16, 'Zásuvky u pracovní desky'); ls(10, 'Osvětlení v přízemí');
    r = 1; x = 0;
    put('fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }, 'Skupina chrániče 2');
    ls(16, 'Ohřívač vody'); ls(16, 'Zásuvky v obýváku'); ls(16, 'Zásuvky v ložnicích'); ls(16, 'Zásuvky v koupelně'); ls(10, 'Osvětlení v patře'); ls(16, 'Venkovní rolety');
    put('rel', { 'var': 'Impulzní relé 1 NO' }, 'Osvětlení chodby');
    put('term', { 'var': 'Můstek středního vodiče (N), 12 svorek' }, '');
    put('term', { 'var': 'Můstek ochranného vodiče (PE), 12 svorek' }, '');
    return p;
  }

  G.SQ = { formatDate: formatDate, optionLabel: optionLabel, TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, isMono: isMono, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
