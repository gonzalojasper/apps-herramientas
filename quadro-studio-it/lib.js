/* Quadro Studio. Modello, catalogo, distinta materiali e revisioni. Senza dipendenze. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm per modulo

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  // I valori del catalogo identificano anche le varianti nei progetti salvati.
  var optionLabels = {
    'Type 1+2 · 3P+N': 'Tipo 1+2 · 3P+N',
    'Type 2 · 3P+N': 'Tipo 2 · 3P+N',
    'Type 2 · 1P+N': 'Tipo 2 · 1P+N',
    'Type 3 · 1P+N': 'Tipo 3 · 1P+N',
    'Contacteur modulaire 2NO': 'Contattore modulare 2 NA',
    'Contacteur modulaire 4NO': 'Contattore modulare 4 NA',
    'Contacteur de puissance 3P': 'Contattore di potenza 3P',
    'Télérupteur 1NO': 'Relè passo-passo 1 NA',
    'Télérupteur 2NO': 'Relè passo-passo 2 NA',
    'Minuterie d’escalier': 'Temporizzatore luci scale',
    'Relais temporisé multifonction': 'Relè temporizzato multifunzione',
    'Relais d’interface 1RT 24 V': 'Relè d\'interfaccia a 1 scambio, 24 V',
    'Relais d’interface 2RT 24 V': 'Relè d\'interfaccia a 2 scambi, 24 V',
    'Horloge digitale': 'Interruttore orario digitale',
    'Interrupteur crépusculaire': 'Interruttore crepuscolare',
    'Module logique 8E/4S': 'Modulo logico 8E/4S',
    'Extension 4E/4S': 'Modulo di espansione 4E/4S',
    'Automate compact 14E/10S': 'PLC compatto 14E/10S',
    'Automate compact 24E/16S': 'PLC compatto 24E/16S',
    'Compteur d’énergie monophasé 63 A': 'Contatore di energia monofase 63 A',
    'Compteur d’énergie triphasé 63 A': 'Contatore di energia trifase 63 A',
    'Voltmètre 0–500 V': 'Voltmetro 0–500 V',
    'Ampèremètre 5 A (avec transformateur de courant)': 'Amperometro 5 A (con trasformatore di corrente)',
    'Compteur d’heures de fonctionnement': 'Contaore di funzionamento',
    'Barrette N 12 bornes': 'Morsettiera di neutro (N), 12 morsetti',
    'Barrette PE 12 bornes': 'Morsettiera di terra (PE), 12 morsetti',
    'Bloc de répartition 4P 125 A': 'Blocco di distribuzione 4P 125 A',
    'Prise de courant modulaire avec terre': 'Presa di corrente modulare con messa a terra',
    'Voyant': 'Spia luminosa',
    'Bouton-poussoir': 'Pulsante',
    'vert': 'Verde',
    'rouge': 'Rosso',
    'jaune': 'Giallo',
    'blanc': 'Bianco',
    'bleu': 'Blu',
    '24 V AC': '24 V c.a.',
    '230 V AC': '230 V c.a.',
    '24 V DC': '24 V c.c.'
  };
  function optionLabel(value) { return optionLabels[value] || nz(value); }

  /* Famiglie di apparecchi. opts contiene le opzioni, def i valori iniziali e w la larghezza tipica del produttore in moduli. */
  var FAM = {
    hs: { cat: 'schutz', label: 'Interruttore generale', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '2P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Interruttore generale ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + ' A'; },
      data: function (p) { return 'Interruttore-sezionatore, ' + POLTXT[p.poles] + ', ' + p.In + ' A, 400 V CA'; } },
    ls: { cat: 'schutz', label: 'Interruttore magnetotermico', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P+N', ch: 'C', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Interruttore magnetotermico ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Interruttore automatico magnetotermico, ' + POLTXT[p.poles] + ', curva ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Interruttore differenziale', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '2P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Interruttore differenziale ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA, tipo ' + p.rt; },
      short: function (p) { return p.mA + ' mA'; },
      data: function (p) { return 'Interruttore differenziale (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, tipo ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Magnetotermico differenziale (RCBO)', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'C', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'Magnetotermico differenziale ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA, tipo ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Interruttore automatico con protezione differenziale (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, tipo ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Scaricatore di sovratensione (SPD)', des: 'F', kind: 'spd',
      opts: { var: ['Type 1+2 · 3P+N', 'Type 2 · 3P+N', 'Type 2 · 1P+N', 'Type 3 · 1P+N'] }, def: { var: 'Type 2 · 1P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Scaricatore di sovratensione ' + optionLabel(p['var']); },
      short: function (p) { return p['var'].split(' · ')[0].replace('Type ', 'T'); },
      data: function (p) { return 'Dispositivo di protezione contro le sovratensioni (SPD), ' + optionLabel(p['var']) + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Interruttore salvamotore', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Interruttore salvamotore ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Interruttore salvamotore tripolare, campo di regolazione ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Contattore', des: 'K', kind: 'contactor',
      opts: { var: ['Contacteur modulaire 2NO', 'Contacteur modulaire 4NO', 'Contacteur de puissance 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Contacteur de puissance 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Contacteur de puissance 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
w: function (p) { return { 'Contacteur modulaire 2NO': 2, 'Contacteur modulaire 4NO': 4, 'Contacteur de puissance 3P': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']) + ' ' + p.In + ' A, bobina ' + optionLabel(p.coil); },
      short: function (p) { return 'K ' + p.In + ' A'; },
      data: function (p) { return optionLabel(p['var']) + ', ' + p.In + ' A, tensione della bobina ' + optionLabel(p.coil); } },
    rel: { cat: 'steuern', label: 'Relè e temporizzatori', des: 'K', kind: 'relay',
      opts: { var: ['Télérupteur 1NO', 'Télérupteur 2NO', 'Minuterie d’escalier', 'Relais temporisé multifonction', 'Relais d’interface 1RT 24 V', 'Relais d’interface 2RT 24 V', 'Horloge digitale', 'Interrupteur crépusculaire'] },
      def: { 'var': 'Télérupteur 1NO' },
      w: function (p) { return { 'Télérupteur 1NO': 1, 'Télérupteur 2NO': 2, 'Minuterie d’escalier': 2, 'Relais temporisé multifonction': 1, 'Relais d’interface 1RT 24 V': 1, 'Relais d’interface 2RT 24 V': 1, 'Horloge digitale': 2, 'Interrupteur crépusculaire': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return p['var'].replace('Télérupteur', 'RI').replace('Relais d’interface', 'RI').replace('Minuterie d’escalier', 'TE').replace('Relais temporisé multifonction', 'RT').replace('Horloge digitale', 'PH').replace('Interrupteur crépusculaire', 'IC'); },
      data: function (p) { return optionLabel(p['var']) + ' (montaggio su guida DIN)'; } },
    psu: { cat: 'auto', label: 'Alimentatore 24 V CC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Alimentatore 24 V CC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + ' A'; },
      data: function (p) { return 'Alimentatore switching 230 V CA / 24 V CC, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Controllore logico programmabile (PLC)', des: 'A', kind: 'plc',
      opts: { var: ['Module logique 8E/4S', 'Extension 4E/4S', 'Automate compact 14E/10S', 'Automate compact 24E/16S'] }, def: { 'var': 'Module logique 8E/4S' },
      w: function (p) { return { 'Module logique 8E/4S': 4, 'Extension 4E/4S': 2, 'Automate compact 14E/10S': 8, 'Automate compact 24E/16S': 12 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return p['var'].indexOf('Automate') >= 0 ? 'PLC' : (p['var'].indexOf('Extension') === 0 ? 'EXT' : 'LOGICO'); },
      data: function (p) { return optionLabel(p['var']) + ', montaggio su guida DIN'; } },
    meter: { cat: 'messen', label: 'Contatori e strumenti', des: 'P', kind: 'meter',
      opts: { var: ['Compteur d’énergie monophasé 63 A', 'Compteur d’énergie triphasé 63 A', 'Voltmètre 0–500 V', 'Ampèremètre 5 A (avec transformateur de courant)', 'Compteur d’heures de fonctionnement'] }, def: { 'var': 'Compteur d’énergie triphasé 63 A' },
      w: function (p) { return { 'Compteur d’énergie monophasé 63 A': 2, 'Compteur d’énergie triphasé 63 A': 4, 'Voltmètre 0–500 V': 2, 'Ampèremètre 5 A (avec transformateur de courant)': 2, 'Compteur d’heures de fonctionnement': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Ampère/.test(p['var']) ? 'A' : /heures/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return optionLabel(p['var']) + ', montaggio su guida DIN'; } },
    term: { cat: 'klemmen', label: 'Morsetti e prese di corrente', des: 'X', kind: 'term',
      opts: { var: ['Barrette N 12 bornes', 'Barrette PE 12 bornes', 'Bloc de répartition 4P 125 A', 'Prise de courant modulaire avec terre'] }, def: { 'var': 'Barrette N 12 bornes' },
      w: function (p) { return { 'Barrette N 12 bornes': 2, 'Barrette PE 12 bornes': 2, 'Bloc de répartition 4P 125 A': 4, 'Prise de courant modulaire avec terre': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /^Barrette N/.test(p['var']) ? 'N' : /^Barrette PE/.test(p['var']) ? 'PE' : /Prise/.test(p['var']) ? 'PC' : 'BR'; },
      data: function (p) { return optionLabel(p['var']); } },
    lamp: { cat: 'klemmen', label: 'Spie luminose e pulsanti', des: 'H', kind: 'lamp',
      opts: { var: ['Voyant', 'Bouton-poussoir'], color: ['vert', 'rouge', 'jaune', 'blanc', 'bleu'] }, def: { 'var': 'Voyant', color: 'vert' },
      w: function () { return 1; },
      name: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ' (modulare)'; },
      short: function (p) { return p['var'] === 'Voyant' ? 'H' : 'S'; },
      data: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ', modulare, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Modulo cieco', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Modulo cieco ' + p.TE + (p.TE === 1 ? ' modulo' : ' moduli'); },
      short: function () { return ''; },
      data: function (p) { return 'Modulo cieco, ' + p.TE + (p.TE === 1 ? ' modulo' : ' moduli'); } }
  };

  var CATS = [
    { id: 'all', label: 'Frequenti' },
    { id: 'schutz', label: 'Protezione' },
    { id: 'steuern', label: 'Comando' },
    { id: 'messen', label: 'Misura' },
    { id: 'auto', label: 'Automazione' },
    { id: 'klemmen', label: 'Morsetti' }
  ];

  var POP = [ // varianti frequenti della schermata iniziale
    ['hs', { poles: '2P', In: 63 }], ['spd', { 'var': 'Type 2 · 1P+N' }],
    ['fi', { poles: '2P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P+N', ch: 'C', In: 10 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['ls', { poles: '1P+N', ch: 'C', In: 20 }],
    ['ls', { poles: '1P+N', ch: 'C', In: 32 }], ['rcbo', { poles: '1P+N', ch: 'C', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Contacteur de puissance 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Télérupteur 1NO' }],
    ['meter', { 'var': 'Compteur d’énergie triphasé 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Module logique 8E/4S' }],
    ['term', { 'var': 'Barrette N 12 bornes' }], ['term', { 'var': 'Barrette PE 12 bornes' }], ['lamp', { 'var': 'Voyant', color: 'vert' }], ['blank', { TE: 1 }]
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

  /* Conduttori di ogni apparecchio per assegnare i colori dei cavi */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Contacteur de puissance 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Contacteur modulaire 4NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /triphasé/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/monophasé/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^Barrette N/.test(p['var']) ? ['N'] : /^Barrette PE/.test(p['var']) ? ['PE'] : [];
    if (t === 'rel' || t === 'plc' || t === 'lamp' || t === 'blank') return [];
    if (pl === '1P') return [ph];
    if (pl === '1P+N' || pl === '2P') return [ph, 'N'];
    if (pl === '3P') return ['L1', 'L2', 'L3'];
    return ['L1', 'L2', 'L3', 'N'];
  }
  function currentOf(it) { return it.p.In || 0; }
  function isCircuit(it) { return it.t === 'ls' || it.t === 'rcbo' || it.t === 'mpm' || it.t === 'psu'; }
  function isSinglePh(it) { var c = conductors(it); return c.length >= 1 && c.length <= 2 && c[0] !== 'N' && c[0] !== 'PE' && it.t !== 'mpm'; }

  /* ---------- Modello ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Nuovo progetto', adresse: '', bearbeiter: '', netz: 'TT (230 V)', datum: new Date().toISOString().slice(0, 10) },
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
  /* Gruppi in ordine di lettura con il relativo interruttore differenziale e gli apparecchi protetti */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /énergie/.test(it.p['var']))) { chain.push(it); return; }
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
  var QUER = { 6: '1,5', 10: '1,5', 13: '1,5', 16: '2,5', 20: '4', 25: '6', 32: '6', 40: '10', 50: '16', 63: '25' };
  function cable(it) {
    var c = conductors(it), n = c.length + 1;
    if (it.t === 'psu') return 'H05VV-F 3×1,5';
    var q = QUER[it.p.In] || '–';
    return 'Cavo ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Distinta materiali ---------- */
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

  /* ---------- Verifica dei dati del progetto ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Il quadro è vuoto', 'Trascina un apparecchio su una guida DIN per vedere qui i punti da verificare.'); return out; }
var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Manca l\'interruttore generale', 'Verifica con un elettricista abilitato che un interruttore generale o un interruttore sezionatore consenta di sezionare il quadro secondo la norma CEI 64-8.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Verifica la protezione contro le sovratensioni', 'Il progetto non include uno scaricatore di sovratensione transitoria (SPD). Chiedi a un elettricista abilitato di valutare il rischio e stabilire se sia necessario secondo la norma CEI 64-8.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Gruppo ' + (idx + 1);
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Manca la protezione differenziale', 'Interruttori magnetotermici fino a 32 A senza un interruttore differenziale a monte: ' + short.length + '. Consulta un elettricista abilitato per verificare quali richiedano una protezione differenziale fino a 30 mA secondo la norma CEI 64-8.');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Verifica la corrente nominale del differenziale (' + no + ')', 'L\'interruttore magnetotermico (' + mx + ' A) ha una corrente nominale superiore a quella dell\'interruttore differenziale (' + gr.fi.p.In + ' A). Verifica che la protezione a monte protegga il differenziale dai sovraccarichi.');
        if (gr.circuits.length > 5) add('warn', 'Troppi circuiti su un solo differenziale (' + no + ')', 'Circuiti collegati a questo differenziale: ' + gr.circuits.length + '. Nelle abitazioni, la norma CEI 64-8 raccomanda di distribuire i circuiti su più differenziali. Suddividili tra più interruttori differenziali.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'Differenziale da ' + gr.fi.p.mA + ' mA (' + no + ')', 'Verifica con un elettricista abilitato se questo gruppo richieda una protezione differenziale ad alta sensibilità da 30 mA secondo la norma CEI 64-8.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'La corriente nominal supera aquella del interruttore generale', it.p.ch + it.p.In + ' supera la corrente nominale dell\'interruttore generale di ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (!isMono(proj) && mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Carico squilibrato tra le fasi', 'Somma delle correnti nominali su L1: ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Distribuisci i circuiti monofase tra L1, L2 e L3. Puoi selezionare la fase per ciascun apparecchio.');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Poco spazio di riserva rimasto', 'Moduli liberi: ' + u.free + ' su ' + u.cap + ' (' + Math.round(u.free / u.cap * 100) + ' %). Come regola di progettazione, lascia circa il 20% di spazio di riserva.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'La verifica non ha rilevato anomalie', 'L\'applicazione controlla i dati inseriti. Chiedi a un elettricista abilitato di verificare il dimensionamento, la selettività e la tenuta al cortocircuito prima della messa in servizio.');
    return out;
  }

  /* ---------- Progetto di esempio per un'abitazione monofamiliare ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Famiglia Rossi'; p.meta.objekt = 'Quadro abitazione, 9,2 kW'; p.meta.adresse = 'Via Roma 12, 20121 Milano'; p.meta.bearbeiter = 'Esempio';
    var x = 0, r = 0;
    var put = function (t, pr, lab) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; x += itemW(it); return it; };
    var ls = function (In, lab) { return put('ls', { poles: '1P+N', ch: 'C', In: In }, lab); };
    put('hs', { poles: '2P', In: 40 }, 'Interruttore generale');
    put('spd', { 'var': 'Type 2 · 1P+N' }, 'Scaricatore di sovratensione transitoria');
    put('fi', { poles: '2P', In: 40, mA: 30, rt: 'A' }, 'Differenziale 1');
    ls(10, 'Illuminazione'); ls(16, 'Prese generali'); ls(25, 'Cucina e forno'); ls(20, 'Lavatrice'); ls(20, 'Lavastoviglie');
    r = 1; x = 0;
    put('fi', { poles: '2P', In: 40, mA: 30, rt: 'A' }, 'Differenziale 2');
    ls(20, 'Scaldabagno elettrico'); ls(16, 'Prese bagno e cucina'); ls(16, 'Prese camere da letto'); ls(16, 'Aria condizionata'); ls(10, 'Illuminazione piano superiore');
    put('rel', { 'var': 'Télérupteur 1NO' }, 'Illuminazione corridoio');
    put('term', { 'var': 'Barrette N 12 bornes' }, '');
    put('term', { 'var': 'Barrette PE 12 bornes' }, '');
    return p;
  }

  function formatDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : (s || ''); }

  G.SQ = { formatDate: formatDate, optionLabel: optionLabel, TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, isMono: isMono, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
