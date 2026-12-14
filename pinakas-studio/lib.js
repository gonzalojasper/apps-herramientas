/* Elosztó Studio. Modelo, catálogo, lista de materiales y revisiones. Sin dependencias. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm por módulo

  var POLTXT = { '1P': '1P', '1P+N': '1P+N', '2P': '2P', '3P': '3P', '3P+N': '3P+N', '4P': '4P' };
  var nz = function (n) { return String(n).replace('.', ','); };

  // Los valores del catálogo también identifican variantes en los proyectos guardados.
  var optionLabels = {
    'Τύπος 1+2 · 3P+N': 'Τύπος 1+2 · 3P+N',
    'Τύπος 2 · 3P+N': 'Τύπος 2 · 3P+N',
    'Τύπος 2 · 1P+N': 'Τύπος 2 · 1P+N',
    'Τύπος 3 · 1P+N': 'Τύπος 3 · 1P+N',
    'Επαφέας ράγας 2 NO': 'Επαφέας ράγας 2 NO',
    'Επαφέας ράγας 4 NO': 'Επαφέας ράγας 4 NO',
    'Επαφέας ισχύος 3P': 'Επαφέας ισχύος 3P',
    'Παλμικό ρελέ 1 NO': 'Παλμικό ρελέ 1 NO',
    'Παλμικό ρελέ 2 NO': 'Παλμικό ρελέ 2 NO',
    'Αυτόματος κλιμακοστασίου': 'Αυτόματος κλιμακοστασίου',
    'Χρονικό ρελέ πολλαπλών λειτουργιών': 'Χρονικό ρελέ πολλαπλών λειτουργιών',
    'Ενδιάμεσο ρελέ με 1 μεταγωγική επαφή, 24 V': 'Ενδιάμεσο ρελέ με 1 μεταγωγική επαφή, 24 V',
    'Ενδιάμεσο ρελέ με 2 μεταγωγικές επαφές, 24 V': 'Ενδιάμεσο ρελέ με 2 μεταγωγικές επαφές, 24 V',
    'Ψηφιακός χρονοδιακόπτης': 'Ψηφιακός χρονοδιακόπτης',
    'Διακόπτης λυκόφωτος': 'Διακόπτης λυκόφωτος',
    'Λογική μονάδα 8DI/4DO': 'Λογική μονάδα, 8 είσοδοι, 4 έξοδοι',
    'Μονάδα επέκτασης 4DI/4DO': 'Μονάδα επέκτασης, 4 είσοδοι, 4 έξοδοι',
    'Συμπαγές PLC 14DI/10DO': 'Συμπαγές PLC, 14 είσοδοι, 10 έξοδοι',
    'Συμπαγές PLC 24DI/16DO': 'Συμπαγές PLC, 24 είσοδοι, 16 έξοδοι',
    'Μονοφασικός μετρητής ενέργειας 63 A': 'Μονοφασικός μετρητής ενέργειας 63 A',
    'Τριφασικός μετρητής ενέργειας 63 A': 'Τριφασικός μετρητής ενέργειας 63 A',
    'Βολτόμετρο 0–500 V': 'Βολτόμετρο 0–500 V',
    'Αμπερόμετρο 5 A (με μετασχηματιστή μέτρησης ρεύματος)': 'Αμπερόμετρο 5 A (με μετασχηματιστή μέτρησης ρεύματος)',
    'Ωρομετρητής λειτουργίας': 'Ωρομετρητής λειτουργίας',
    'Μπάρα ουδετέρου (N), 12 ακροδέκτες': 'Μπάρα ουδετέρου (N), 12 ακροδέκτες',
    'Μπάρα αγωγού προστασίας (PE), 12 ακροδέκτες': 'Μπάρα αγωγού προστασίας (PE), 12 ακροδέκτες',
    'Μπλοκ διανομής 4P 125 A': 'Μπλοκ διανομής 4P 125 A',
    'Πρίζα ράγας με επαφή γείωσης': 'Πρίζα ράγας με επαφή γείωσης',
    'Ενδεικτική λυχνία': 'Ενδεικτική λυχνία',
    'Μπουτόν': 'Μπουτόν',
    'vert': 'Πράσινο',
    'rouge': 'Κόκκινο',
    'jaune': 'Κίτρινο',
    'blanc': 'Λευκό',
    'bleu': 'Μπλε',
    '24 V AC': '24 V AC',
    '230 V AC': '230 V AC',
    '24 V DC': '24 V DC'
  };
  function optionLabel(value) { return optionLabels[value] || nz(value); }

  /* Familias de equipos. opts contiene las opciones, def los valores iniciales y w el ancho típico del fabricante en módulos. */
  var FAM = {
    hs: { cat: 'schutz', label: 'Γενικός διακόπτης', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '2P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Γενικός διακόπτης ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + ' A'; },
      data: function (p) { return 'Διακόπτης-αποζεύκτης, ' + POLTXT[p.poles] + ', ' + p.In + ' A, 400 V AC'; } },
    ls: { cat: 'schutz', label: 'Μικροαυτόματος', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P+N', ch: 'C', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Μικροαυτόματος ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Μικροαυτόματος (MCB), ' + POLTXT[p.poles] + ', χαρακτηριστική καμπύλη ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'ΔΔΡ (ρελέ διαρροής)', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '2P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'ΔΔΡ ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA, τύπος ' + p.rt; },
      short: function (p) { return p.mA + ' mA'; },
      data: function (p) { return 'ΔΔΡ (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, τύπος ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'ΔΔΡ με προστασία από υπερένταση', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'C', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'ΔΔΡ με προστασία από υπερένταση ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA, τύπος ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'ΔΔΡ με προστασία από υπερένταση (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, τύπος ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Απαγωγός υπερτάσεων', des: 'F', kind: 'spd',
      opts: { var: ['Τύπος 1+2 · 3P+N', 'Τύπος 2 · 3P+N', 'Τύπος 2 · 1P+N', 'Τύπος 3 · 1P+N'] }, def: { var: 'Τύπος 2 · 1P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Απαγωγός υπερτάσεων ' + optionLabel(p['var']); },
      short: function (p) { return 'T' + (p['var'].match(/[\d+]+/) || [''])[0]; },
      data: function (p) { return 'Αντικεραυνικό (SPD), ' + optionLabel(p['var']) + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Διακόπτης προστασίας κινητήρα', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Διακόπτης προστασίας κινητήρα ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Τριπολικός διακόπτης προστασίας κινητήρα, εύρος ρύθμισης ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Επαφέας', des: 'K', kind: 'contactor',
      opts: { var: ['Επαφέας ράγας 2 NO', 'Επαφέας ράγας 4 NO', 'Επαφέας ισχύος 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Επαφέας ισχύος 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Επαφέας ισχύος 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Επαφέας ράγας 2 NO': 2, 'Επαφέας ράγας 4 NO': 4, 'Επαφέας ισχύος 3P': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']) + ' ' + p.In + ' A, πηνίο ' + optionLabel(p.coil); },
      short: function (p) { return 'K ' + p.In + ' A'; },
      data: function (p) { return optionLabel(p['var']) + ', ' + p.In + ' A, τάση πηνίου ' + optionLabel(p.coil); } },
    rel: { cat: 'steuern', label: 'Ρελέ και χρονικά', des: 'K', kind: 'relay',
      opts: { var: ['Παλμικό ρελέ 1 NO', 'Παλμικό ρελέ 2 NO', 'Αυτόματος κλιμακοστασίου', 'Χρονικό ρελέ πολλαπλών λειτουργιών', 'Ενδιάμεσο ρελέ με 1 μεταγωγική επαφή, 24 V', 'Ενδιάμεσο ρελέ με 2 μεταγωγικές επαφές, 24 V', 'Ψηφιακός χρονοδιακόπτης', 'Διακόπτης λυκόφωτος'] },
      def: { 'var': 'Παλμικό ρελέ 1 NO' },
      w: function (p) { return { 'Παλμικό ρελέ 1 NO': 1, 'Παλμικό ρελέ 2 NO': 2, 'Αυτόματος κλιμακοστασίου': 2, 'Χρονικό ρελέ πολλαπλών λειτουργιών': 1, 'Ενδιάμεσο ρελέ με 1 μεταγωγική επαφή, 24 V': 1, 'Ενδιάμεσο ρελέ με 2 μεταγωγικές επαφές, 24 V': 1, 'Ψηφιακός χρονοδιακόπτης': 2, 'Διακόπτης λυκόφωτος': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return { 'Παλμικό ρελέ 1 NO': '1 NO', 'Παλμικό ρελέ 2 NO': '2 NO',
        'Ενδιάμεσο ρελέ με 1 μεταγωγική επαφή, 24 V': '1 CO', 'Ενδιάμεσο ρελέ με 2 μεταγωγικές επαφές, 24 V': '2 CO',
        'Αυτόματος κλιμακοστασίου': 'Κλιμακοστάσιο', 'Χρονικό ρελέ πολλαπλών λειτουργιών': 'Χρονικό ρελέ', 'Ψηφιακός χρονοδιακόπτης': 'Χρονοδιακόπτης', 'Διακόπτης λυκόφωτος': 'Λυκόφως' }[p['var']]; },
      data: function (p) { return optionLabel(p['var']) + ' (στήριξη σε ράγα DIN)'; } },
    psu: { cat: 'auto', label: 'Τροφοδοτικό 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Τροφοδοτικό 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + ' A'; },
      data: function (p) { return 'Διακοπτικό τροφοδοτικό 230 V AC / 24 V DC, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Προγραμματιζόμενος λογικός ελεγκτής (PLC)', des: 'A', kind: 'plc',
      opts: { var: ['Λογική μονάδα 8DI/4DO', 'Μονάδα επέκτασης 4DI/4DO', 'Συμπαγές PLC 14DI/10DO', 'Συμπαγές PLC 24DI/16DO'] }, def: { 'var': 'Λογική μονάδα 8DI/4DO' },
      w: function (p) { return { 'Λογική μονάδα 8DI/4DO': 4, 'Μονάδα επέκτασης 4DI/4DO': 2, 'Συμπαγές PLC 14DI/10DO': 8, 'Συμπαγές PLC 24DI/16DO': 12 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return p['var'].includes('PLC') ? 'PLC' : (p['var'].indexOf('Επέκτασης') === 0 ? 'ΕΠΕΚΤΑΣΗ' : 'ΛΟΓΙΚΗ'); },
      data: function (p) { return optionLabel(p['var']) + ', στήριξη σε ράγα DIN'; } },
    meter: { cat: 'messen', label: 'Μετρητές και όργανα', des: 'P', kind: 'meter',
      opts: { var: ['Μονοφασικός μετρητής ενέργειας 63 A', 'Τριφασικός μετρητής ενέργειας 63 A', 'Βολτόμετρο 0–500 V', 'Αμπερόμετρο 5 A (με μετασχηματιστή μέτρησης ρεύματος)', 'Ωρομετρητής λειτουργίας'] }, def: { 'var': 'Τριφασικός μετρητής ενέργειας 63 A' },
      w: function (p) { return { 'Μονοφασικός μετρητής ενέργειας 63 A': 2, 'Τριφασικός μετρητής ενέργειας 63 A': 4, 'Βολτόμετρο 0–500 V': 2, 'Αμπερόμετρο 5 A (με μετασχηματιστή μέτρησης ρεύματος)': 2, 'Ωρομετρητής λειτουργίας': 2 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /^Βολτόμετρο/.test(p['var']) ? 'V' : /^Αμπερόμετρο/.test(p['var']) ? 'A' : /^Ωρομ/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return optionLabel(p['var']) + ', στήριξη σε ράγα DIN'; } },
    term: { cat: 'klemmen', label: 'Κλέμμες και πρίζες', des: 'X', kind: 'term',
      opts: { var: ['Μπάρα ουδετέρου (N), 12 ακροδέκτες', 'Μπάρα αγωγού προστασίας (PE), 12 ακροδέκτες', 'Μπλοκ διανομής 4P 125 A', 'Πρίζα ράγας με επαφή γείωσης'] }, def: { 'var': 'Μπάρα ουδετέρου (N), 12 ακροδέκτες' },
      w: function (p) { return { 'Μπάρα ουδετέρου (N), 12 ακροδέκτες': 2, 'Μπάρα αγωγού προστασίας (PE), 12 ακροδέκτες': 2, 'Μπλοκ διανομής 4P 125 A': 4, 'Πρίζα ράγας με επαφή γείωσης': 3 }[p['var']]; },
      name: function (p) { return optionLabel(p['var']); },
      short: function (p) { return /ουδετέρου/.test(p['var']) ? 'N' : /προστασίας/.test(p['var']) ? 'PE' : /Πρίζα/.test(p['var']) ? 'SD' : '4P'; },
      data: function (p) { return optionLabel(p['var']); } },
    lamp: { cat: 'klemmen', label: 'Λυχνίες και μπουτόν', des: 'H', kind: 'lamp',
      opts: { var: ['Ενδεικτική λυχνία', 'Μπουτόν'], color: ['vert', 'rouge', 'jaune', 'blanc', 'bleu'] }, def: { 'var': 'Ενδεικτική λυχνία', color: 'vert' },
      w: function () { return 1; },
      name: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ' (ράγας)'; },
      short: function (p) { return p['var'] === 'Ενδεικτική λυχνία' ? 'H' : 'S'; },
      data: function (p) { return optionLabel(p['var']) + ' · ' + optionLabel(p.color) + ', ράγας, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Τάπα κάλυψης', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Τάπα κάλυψης ' + p.TE + ' στ.'; },
      short: function () { return ''; },
      data: function (p) { return 'Τάπα κάλυψης, ' + p.TE + ' στ.'; } }
  };

  var CATS = [
    { id: 'all', label: 'Συχνά' },
    { id: 'schutz', label: 'Προστασία' },
    { id: 'steuern', label: 'Χειρισμός' },
    { id: 'messen', label: 'Μέτρηση' },
    { id: 'auto', label: 'Αυτοματισμός' },
    { id: 'klemmen', label: 'Κλέμμες' }
  ];

  var POP = [ // variantes frecuentes de la pantalla inicial
    ['hs', { poles: '2P', In: 63 }], ['spd', { 'var': 'Τύπος 2 · 1P+N' }],
    ['fi', { poles: '2P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 63, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P+N', ch: 'B', In: 10 }], ['ls', { poles: '1P+N', ch: 'B', In: 16 }], ['ls', { poles: '1P+N', ch: 'C', In: 20 }],
    ['ls', { poles: '1P+N', ch: 'C', In: 32 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Επαφέας ισχύος 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Παλμικό ρελέ 1 NO' }],
    ['meter', { 'var': 'Τριφασικός μετρητής ενέργειας 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Λογική μονάδα 8DI/4DO' }],
    ['term', { 'var': 'Μπάρα ουδετέρου (N), 12 ακροδέκτες' }], ['term', { 'var': 'Μπάρα αγωγού προστασίας (PE), 12 ακροδέκτες' }], ['lamp', { 'var': 'Ενδεικτική λυχνία', color: 'vert' }], ['blank', { TE: 1 }]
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

  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/ς/g, 'σ').replace(/[^\p{L}\p{N}+,.]/gu, ''); };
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
      var hay = norm(v.name + ' ' + v.data + (v.name.indexOf('ΔΔΡ') >= 0 ? ' ρελέ διαρροής αντιηλεκτροπληξιακό διαφορικό' : ''));
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    return res.slice(0, 80);
  }

  /* Conductores de cada equipo para asignar los colores de los cables */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Επαφέας ισχύος 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Επαφέας ράγας 4 NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /^Τριφασικός/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/^Μονοφασικός/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /ουδετέρου/.test(p['var']) ? ['N'] : /προστασίας/.test(p['var']) ? ['PE'] : [];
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
  var huDate = new Intl.DateTimeFormat('el-GR', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' });
  function formatDate(iso) {
    if (!iso) return '–';
    var date = new Date(iso + 'T00:00:00Z');
    return Number.isNaN(date.getTime()) ? iso : huDate.format(date);
  }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Νέο έργο', adresse: '', bearbeiter: '', netz: 'TN-C-S (230/400 V)', datum: localDateISO(new Date()) },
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
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /μετρητής/.test(it.p['var']))) { chain.push(it); return; }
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
    return 'Καλώδιο ' + (n < 3 ? 3 : n) + '×' + q;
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
    if (!proj.items.length) { add('info', 'Ο πίνακας είναι άδειος', 'Σύρε μια συσκευή στη ράγα DIN και εδώ θα δεις τι χρειάζεται έλεγχο.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Λείπει ο γενικός διακόπτης', 'Βεβαιώσου με αδειούχο εγκαταστάτη ότι ο πίνακας μπορεί να απομονωθεί με γενικό διακόπτη ή διακόπτη-αποζεύκτη σύμφωνα με το ΕΛΟΤ 60364.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Έλεγξε την προστασία από υπερτάσεις', 'Στη μελέτη λείπει ο απαγωγός υπερτάσεων. Ζήτα από αδειούχο εγκαταστάτη να εκτιμήσει τον κίνδυνο και να κρίνει αν χρειάζεται σύμφωνα με το ΕΛΟΤ 60364.');
    g.groups.forEach(function (gr, idx) {
      var no = (idx + 1) + '. ομάδα';
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Λείπει η προστασία με ΔΔΡ', short.length + ' κύκλωμα/κυκλώματα με μικροαυτόματο έως 32 A χωρίς ΔΔΡ. Δες με αδειούχο εγκαταστάτη ποια κυκλώματα χρειάζονται ΔΔΡ έως 30 mA. Ακολούθησε το ΕΛΟΤ 60364 και, για προστασία με ΔΔΡ 30 mA, το ΕΛΟΤ HD 60364-4-41. Επιβεβαίωσε μαζί του ποιες εκδόσεις ισχύουν.');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Έλεγξε το ονομαστικό ρεύμα του ΔΔΡ (' + no + ')', 'Ο μικροαυτόματος (' + mx + ' A) έχει μεγαλύτερο ονομαστικό ρεύμα από το ΔΔΡ (' + gr.fi.p.In + ' A). Έλεγξε αν η διάταξη προστασίας πριν από το ΔΔΡ το καλύπτει σε περίπτωση υπερφόρτισης.');
        if (gr.circuits.length > 6) add('info', 'Πολλά κυκλώματα σε ένα ΔΔΡ (' + no + ')', 'Πλήθος κυκλωμάτων που προστατεύει αυτό το ΔΔΡ: ' + gr.circuits.length + '. Αν πέσει, μένουν όλα χωρίς τάση. Μοίρασε τα κυκλώματα σε περισσότερα ΔΔΡ.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'ΔΔΡ ' + gr.fi.p.mA + ' mA (' + no + ')', 'Δες με αδειούχο εγκαταστάτη αν αυτή η ομάδα χρειάζεται ΔΔΡ έως 30 mA σύμφωνα με το ΕΛΟΤ 60364.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'Ονομαστικό ρεύμα πάνω από αυτό του γενικού διακόπτη', it.p.ch + it.p.In + ' ξεπερνά το ονομαστικό ρεύμα του γενικού διακόπτη ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (!isMono(proj) && mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Ανισοκατανομή φορτίου στις φάσεις', 'Άθροισμα ονομαστικών ρευμάτων στη L1: ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Μοίρασε τα μονοφασικά κυκλώματα στις L1, L2 και L3. Μπορείς να διαλέξεις φάση για κάθε συσκευή.');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Μένει λίγος ελεύθερος χώρος', u.cap + ' θέσεις στοιχείων, από τις οποίες ελεύθερες: ' + u.free + ' (' + Math.round(u.free / u.cap * 100) + '%). Όταν σχεδιάζεις τον πίνακα, άφησε περίπου 20 % ελεύθερο για μελλοντικές προσθήκες.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Ο έλεγχος δεν εντόπισε προβλήματα', 'Η εφαρμογή ελέγχει τα στοιχεία που έβαλες. Πριν θέσεις την εγκατάσταση σε λειτουργία, ζήτα από αδειούχο εγκαταστάτη να ελέγξει τη διαστασιολόγηση, την επιλεκτικότητα και την αντοχή σε βραχυκύκλωμα.');
    return out;
  }

  /* ---------- Proyecto de ejemplo de una vivienda unifamiliar ---------- */
  function sample() {
    var p = newProject({ rails: 3, te: 24 });
    p.meta.kunde = 'Εύα Παπαδοπούλου'; p.meta.objekt = 'Πίνακας διαμερίσματος, 9 kVA'; p.meta.adresse = 'Ασκληπιού 12, 106 80 Αθήνα'; p.meta.bearbeiter = 'Πέτρος Νικολάου';
    var x = 0, r = 0;
    var put = function (t, pr, lab) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; x += itemW(it); return it; };
    var ls = function (In, lab) { return put('ls', { poles: '1P+N', ch: 'B', In: In }, lab); };
    put('hs', { poles: '4P', In: 63 }, 'Γενικός διακόπτης');
    put('spd', { 'var': 'Τύπος 2 · 3P+N' }, 'Απαγωγός υπερτάσεων');
    put('fi', { poles: '4P', In: 63, mA: 30, rt: 'A' }, 'Ομάδα ΔΔΡ 1');
    ls(32, 'Εστίες κουζίνας'); ls(16, 'Πλυντήριο ρούχων'); ls(16, 'Πλυντήριο πιάτων'); ls(16, 'Φούρνος'); ls(16, 'Πρίζες πάγκου κουζίνας'); ls(10, 'Φωτισμός ισογείου');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 63, mA: 30, rt: 'A' }, 'Ομάδα ΔΔΡ 2');
    ls(16, 'Θερμοσίφωνας'); ls(16, 'Πρίζες σαλονιού'); ls(16, 'Πρίζες υπνοδωματίων'); ls(16, 'Πρίζες μπάνιου'); ls(10, 'Φωτισμός ορόφου'); ls(16, 'Εξωτερικά ρολά');
    put('rel', { 'var': 'Παλμικό ρελέ 1 NO' }, 'Φωτισμός διαδρόμου');
    put('term', { 'var': 'Μπάρα ουδετέρου (N), 12 ακροδέκτες' }, '');
    put('term', { 'var': 'Μπάρα αγωγού προστασίας (PE), 12 ακροδέκτες' }, '');
    return p;
  }

  G.SQ = { formatDate: formatDate, optionLabel: optionLabel, TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, isMono: isMono, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
