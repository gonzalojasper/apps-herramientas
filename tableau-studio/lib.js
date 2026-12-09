/* Tableau Studio - modèle, bibliothèque, nomenclature et contrôles. Sans dépendances. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm par module

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  /* Familles d’appareils. opts = propriétés au choix, def = valeurs par défaut, w = largeur en modules (valeurs courantes des fabricants). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Interrupteur général', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Interrupteur général ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Interrupteur-sectionneur, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Disjoncteur divisionnaire', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Disjoncteur divisionnaire ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Disjoncteur divisionnaire, ' + POLTXT[p.poles] + ', courbe ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Interrupteur différentiel', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Interrupteur différentiel ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA type ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Interrupteur différentiel (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, type ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Disjoncteur différentiel', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'Disjoncteur différentiel ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA type ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Disjoncteur différentiel (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, type ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Parafoudre', des: 'F', kind: 'spd',
      opts: { var: ['Type 1+2 · 3P+N', 'Type 2 · 3P+N', 'Type 2 · 1P+N', 'Type 3 · 1P+N'] }, def: { var: 'Type 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Parafoudre ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Type ', 'T'); },
      data: function (p) { return 'Parafoudre (SPD), ' + p['var'] + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Disjoncteur-moteur', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Disjoncteur-moteur ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Disjoncteur-moteur tripolaire, plage de réglage ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Contacteur', des: 'K', kind: 'contactor',
      opts: { var: ['Contacteur modulaire 2NO', 'Contacteur modulaire 4NO', 'Contacteur de puissance 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Contacteur de puissance 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Contacteur de puissance 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Contacteur modulaire 2NO': 2, 'Contacteur modulaire 4NO': 4, 'Contacteur de puissance 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, bobine ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, tension de bobine ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relais / temporisation', des: 'K', kind: 'relay',
      opts: { var: ['Télérupteur 1NO', 'Télérupteur 2NO', 'Minuterie d’escalier', 'Relais temporisé multifonction', 'Relais d’interface 1RT 24 V', 'Relais d’interface 2RT 24 V', 'Horloge digitale', 'Interrupteur crépusculaire'] },
      def: { 'var': 'Télérupteur 1NO' },
      w: function (p) { return { 'Télérupteur 1NO': 1, 'Télérupteur 2NO': 2, 'Minuterie d’escalier': 2, 'Relais temporisé multifonction': 1, 'Relais d’interface 1RT 24 V': 1, 'Relais d’interface 2RT 24 V': 1, 'Horloge digitale': 2, 'Interrupteur crépusculaire': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Télérupteur', 'TL').replace('Relais d’interface', 'RI').replace('Minuterie d’escalier', 'ME').replace('Relais temporisé multifonction', 'RT').replace('Horloge digitale', 'HOR').replace('Interrupteur crépusculaire', 'CRÉ'); },
      data: function (p) { return p['var'] + ' (montage sur rail DIN)'; } },
    psu: { cat: 'auto', label: 'Alimentation 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Alimentation 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Alimentation à découpage 230 V AC / 24 V DC, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Commande / PLC', des: 'A', kind: 'plc',
      opts: { var: ['Module logique 8E/4S', 'Extension 4E/4S', 'Automate compact 14E/10S', 'Automate compact 24E/16S'] }, def: { 'var': 'Module logique 8E/4S' },
      w: function (p) { return { 'Module logique 8E/4S': 4, 'Extension 4E/4S': 2, 'Automate compact 14E/10S': 8, 'Automate compact 24E/16S': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('Automate') >= 0 ? 'PLC' : (p['var'].indexOf('Extension') === 0 ? 'EXT' : 'LOGIQUE'); },
      data: function (p) { return p['var'] + ', montage sur rail DIN'; } },
    meter: { cat: 'messen', label: 'Compteurs et mesure', des: 'P', kind: 'meter',
      opts: { var: ['Compteur d’énergie monophasé 63 A', 'Compteur d’énergie triphasé 63 A', 'Voltmètre 0–500 V', 'Ampèremètre 5 A (avec transformateur de courant)', 'Compteur d’heures de fonctionnement'] }, def: { 'var': 'Compteur d’énergie triphasé 63 A' },
      w: function (p) { return { 'Compteur d’énergie monophasé 63 A': 2, 'Compteur d’énergie triphasé 63 A': 4, 'Voltmètre 0–500 V': 2, 'Ampèremètre 5 A (avec transformateur de courant)': 2, 'Compteur d’heures de fonctionnement': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Ampère/.test(p['var']) ? 'A' : /heures/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', montage sur rail DIN'; } },
    term: { cat: 'klemmen', label: 'Bornes / prises', des: 'X', kind: 'term',
      opts: { var: ['Barrette N 12 bornes', 'Barrette PE 12 bornes', 'Bloc de répartition 4P 125 A', 'Prise de courant modulaire avec terre'] }, def: { 'var': 'Barrette N 12 bornes' },
      w: function (p) { return { 'Barrette N 12 bornes': 2, 'Barrette PE 12 bornes': 2, 'Bloc de répartition 4P 125 A': 4, 'Prise de courant modulaire avec terre': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /^Barrette N/.test(p['var']) ? 'N' : /^Barrette PE/.test(p['var']) ? 'PE' : /Prise/.test(p['var']) ? 'PC' : 'BR'; },
      data: function (p) { return p['var']; } },
    lamp: { cat: 'klemmen', label: 'Voyants / boutons-poussoirs', des: 'H', kind: 'lamp',
      opts: { var: ['Voyant', 'Bouton-poussoir'], color: ['vert', 'rouge', 'jaune', 'blanc', 'bleu'] }, def: { 'var': 'Voyant', color: 'vert' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Voyant' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Obturateur', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Obturateur ' + p.TE + (p.TE === 1 ? ' module' : ' modules'); },
      short: function () { return ''; },
      data: function (p) { return 'Obturateur, ' + p.TE + (p.TE === 1 ? ' module' : ' modules'); } }
  };

  var CATS = [
    { id: 'all', label: 'Populaires' },
    { id: 'schutz', label: 'Protection' },
    { id: 'steuern', label: 'Commande' },
    { id: 'messen', label: 'Mesure' },
    { id: 'auto', label: 'Automatisme' },
    { id: 'klemmen', label: 'Bornes' }
  ];

  var POP = [ // variantes populaires (écran d’accueil)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Type 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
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

  /* Conducteurs de chaque appareil (pour les couleurs des câbles) */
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

  /* ---------- Modèle ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Nouveau projet', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', datum: new Date().toISOString().slice(0, 10) },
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
  /* Groupes dans l’ordre de lecture (ID et appareils en aval) */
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
  var QUER = { 6: '1,5', 10: '1,5', 13: '1,5', 16: '2,5', 20: '2,5', 25: '4', 32: '6', 40: '10', 50: '10', 63: '16' };
  function cable(it) {
    var c = conductors(it), n = c.length + 1;
    if (it.t === 'psu') return 'H05VV-F 3×1,5';
    var q = QUER[it.p.In] || '–';
    return 'Câble ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Nomenclature ---------- */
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

  /* ---------- Contrôle de cohérence (points à vérifier, pas une réception) ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Le tableau est encore vide', 'Fais glisser un appareil sur un rail DIN pour voir apparaître ici les points à vérifier.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Aucun interrupteur général', 'Vérifie que l’alimentation du tableau peut être coupée par un interrupteur général ou un interrupteur-sectionneur, selon la NF C 15-100.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Vérifie la protection contre les surtensions', 'Le projet ne contient aucun parafoudre. Fais déterminer par un électricien qualifié, d’après la NF C 15-100 et l’analyse du risque, s’il est nécessaire.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Groupe ' + (idx + 1);
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Protection différentielle absente', 'Disjoncteurs divisionnaires jusqu’à 32 A sans interrupteur différentiel en amont : ' + short.length + '. Vérifie pour quels circuits la NF C 15-100 exige une protection différentielle de 30 mA maximum.');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Vérifie le courant assigné de l’ID (' + no + ')', 'Le disjoncteur divisionnaire (' + mx + ' A) a un courant assigné supérieur à celui de l’interrupteur différentiel (' + gr.fi.p.In + ' A). Vérifie que la protection en amont protège bien l’ID contre les surcharges.');
        if (gr.circuits.length > 6) add('info', 'Beaucoup de circuits sur un seul ID (' + no + ')', 'Nombre de circuits derrière cet ID : ' + gr.circuits.length + '. Si l’ID déclenche, tous ces circuits sont coupés. Les répartir sur plusieurs interrupteurs différentiels limite la coupure.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'ID de ' + gr.fi.p.mA + ' mA (' + no + ')', 'Vérifie si ce groupe a besoin d’une protection différentielle de 30 mA maximum selon la NF C 15-100.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'Courant assigné supérieur à celui de l’interrupteur général', it.p.ch + it.p.In + ' dépasse le courant assigné de l’interrupteur général, qui est de ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Phases déséquilibrées', 'Somme des courants assignés sur L1 : ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + '  A. Répartis les circuits monophasés de façon équilibrée sur L1, L2 et L3. La phase se règle sur chaque appareil.');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Peu de réserve', 'Modules libres : ' + u.free + ' sur ' + u.cap + ' (' + Math.round(u.free / u.cap * 100) + ' %). Prévois environ 20 % de réserve dans ton projet.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Aucune anomalie détectée par ce contrôle', 'L’application vérifie la cohérence de tes saisies. Fais contrôler le dimensionnement, la sélectivité et la tenue aux courts-circuits par un électricien qualifié, qui réceptionnera aussi l’installation.');
    return out;
  }

  /* ---------- Projet exemple : maison individuelle ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Famille Martin'; p.meta.objekt = 'Tableau de la maison, 12 kW'; p.meta.adresse = '12 rue de l’Exemple, 69003 Lyon'; p.meta.bearbeiter = 'Projet exemple';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'Interrupteur général');
    put('spd', { 'var': 'Type 2 · 3P+N' }, 'Parafoudre');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Groupe ID 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Cuisinière');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prises cuisine', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Lave-vaisselle', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Lave-linge', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prises séjour', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prises chambre', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Éclairage rez-de-chaussée', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Éclairage étage', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Groupe ID 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Prises salle de bains', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Chambre enfant', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garage', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Éclairage extérieur', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'Borne de recharge / chauffage', 'L1');
    put('rel', { 'var': 'Télérupteur 1NO' }, 'Éclairage couloir');
    put('term', { 'var': 'Barrette N 12 bornes' }, '');
    put('term', { 'var': 'Barrette PE 12 bornes' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
