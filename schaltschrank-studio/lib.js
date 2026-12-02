/* Schaltschrank Studio - Modell, Bibliothek, Stückliste, Prüfungen. Ohne Abhängigkeiten. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm pro Teilungseinheit

  var POLTXT = { '1P': '1-polig', '1P+N': '1+N-polig', '2P': '2-polig', '3P': '3-polig', '3P+N': '3+N-polig', '4P': '4-polig' };
  var nz = function (n) { return String(n).replace('.', ','); };

  /* Gerätefamilien. opts = wählbare Eigenschaften, def = Standard, w = Breite in TE (typische Herstellerwerte). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Hauptschalter', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Hauptschalter ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Lasttrennschalter, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'LS-Schalter', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'LS-Schalter ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Leitungsschutzschalter, ' + POLTXT[p.poles] + ', Charakteristik ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'FI-Schutzschalter', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'FI-Schutzschalter ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA Typ ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Fehlerstrom-Schutzschalter (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, Typ ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'FI/LS-Kombi', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'FI/LS ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA Typ ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'FI/LS-Schalter (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, Typ ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Überspannungsschutz', des: 'F', kind: 'spd',
      opts: { var: ['Typ 1+2 · 3P+N', 'Typ 2 · 3P+N', 'Typ 2 · 1P+N', 'Typ 3 · 1P+N'] }, def: { var: 'Typ 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Überspannungsschutz ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Typ ', 'T'); },
      data: function (p) { return 'Überspannungs-Schutzeinrichtung (SPD), ' + p['var'] + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Motorschutzschalter', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Motorschutzschalter ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Motorschutzschalter 3-polig, Einstellbereich ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Schütz', des: 'K', kind: 'contactor',
      opts: { var: ['Installationsschütz 2S', 'Installationsschütz 4S', 'Leistungsschütz 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Leistungsschütz 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Leistungsschütz 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Installationsschütz 2S': 2, 'Installationsschütz 4S': 4, 'Leistungsschütz 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, Spule ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, Spulenspannung ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relais / Zeit', des: 'K', kind: 'relay',
      opts: { var: ['Stromstoßschalter 1S', 'Stromstoßschalter 2S', 'Treppenlicht-Zeitrelais', 'Zeitrelais multifunktion', 'Koppelrelais 1W 24 V', 'Koppelrelais 2W 24 V', 'Schaltuhr digital', 'Dämmerungsschalter'] },
      def: { 'var': 'Stromstoßschalter 1S' },
      w: function (p) { return { 'Stromstoßschalter 1S': 1, 'Stromstoßschalter 2S': 2, 'Treppenlicht-Zeitrelais': 2, 'Zeitrelais multifunktion': 1, 'Koppelrelais 1W 24 V': 1, 'Koppelrelais 2W 24 V': 1, 'Schaltuhr digital': 2, 'Dämmerungsschalter': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Stromstoßschalter', 'SSch').replace('Koppelrelais', 'KR').replace('Treppenlicht-Zeitrelais', 'TLZ').replace('Zeitrelais multifunktion', 'ZR').replace('Schaltuhr digital', 'UHR').replace('Dämmerungsschalter', 'DÄM'); },
      data: function (p) { return p['var'] + ' (Hutschienenmontage)'; } },
    psu: { cat: 'auto', label: 'Netzteil 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Netzteil 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Schaltnetzteil AC 230 V / DC 24 V, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Steuerung / SPS', des: 'A', kind: 'plc',
      opts: { var: ['Logikmodul 8E/4A', 'Erweiterung 4E/4A', 'Kompakt-SPS 14E/10A', 'Kompakt-SPS 24E/16A'] }, def: { 'var': 'Logikmodul 8E/4A' },
      w: function (p) { return { 'Logikmodul 8E/4A': 4, 'Erweiterung 4E/4A': 2, 'Kompakt-SPS 14E/10A': 8, 'Kompakt-SPS 24E/16A': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('SPS') >= 0 ? 'SPS' : (p['var'].indexOf('Erw') === 0 ? 'EXT' : 'LOGIK'); },
      data: function (p) { return p['var'] + ', Hutschienenmontage'; } },
    meter: { cat: 'messen', label: 'Zähler / Messgerät', des: 'P', kind: 'meter',
      opts: { var: ['Wirkenergiezähler 1-phasig 63 A', 'Wirkenergiezähler 3-phasig 63 A', 'Voltmeter 0–500 V', 'Amperemeter 5 A (Wandler)', 'Betriebsstundenzähler'] }, def: { 'var': 'Wirkenergiezähler 3-phasig 63 A' },
      w: function (p) { return { 'Wirkenergiezähler 1-phasig 63 A': 2, 'Wirkenergiezähler 3-phasig 63 A': 4, 'Voltmeter 0–500 V': 2, 'Amperemeter 5 A (Wandler)': 2, 'Betriebsstundenzähler': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Ampere/.test(p['var']) ? 'A' : /Betrieb/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', Hutschienenmontage'; } },
    term: { cat: 'klemmen', label: 'Klemmen / Dosen', des: 'X', kind: 'term',
      opts: { var: ['N-Klemmenblock 12-fach', 'PE-Klemmenblock 12-fach', 'Verteilerblock 4-polig 125 A', 'Hutschienen-Steckdose Schuko'] }, def: { 'var': 'N-Klemmenblock 12-fach' },
      w: function (p) { return { 'N-Klemmenblock 12-fach': 2, 'PE-Klemmenblock 12-fach': 2, 'Verteilerblock 4-polig 125 A': 4, 'Hutschienen-Steckdose Schuko': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /^N-/.test(p['var']) ? 'N' : /^PE/.test(p['var']) ? 'PE' : /Steckdose/.test(p['var']) ? 'SD' : 'VB'; },
      data: function (p) { return p['var']; } },
    lamp: { cat: 'klemmen', label: 'Leuchtmelder / Taster', des: 'H', kind: 'lamp',
      opts: { var: ['Leuchtmelder', 'Drucktaster'], color: ['grün', 'rot', 'gelb', 'weiß', 'blau'] }, def: { 'var': 'Leuchtmelder', color: 'grün' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Leuchtmelder' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Blindabdeckung', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Blindabdeckung ' + p.TE + ' TE'; },
      short: function () { return ''; },
      data: function (p) { return 'Blindabdeckung ' + p.TE + ' TE'; } }
  };

  var CATS = [
    { id: 'all', label: 'Beliebt' },
    { id: 'schutz', label: 'Schutz' },
    { id: 'steuern', label: 'Steuern' },
    { id: 'messen', label: 'Messen' },
    { id: 'auto', label: 'Automation' },
    { id: 'klemmen', label: 'Klemmen' }
  ];

  var POP = [ // beliebte Varianten (Startansicht)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Typ 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Leistungsschütz 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Stromstoßschalter 1S' }],
    ['meter', { 'var': 'Wirkenergiezähler 3-phasig 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Logikmodul 8E/4A' }],
    ['term', { 'var': 'N-Klemmenblock 12-fach' }], ['term', { 'var': 'PE-Klemmenblock 12-fach' }], ['lamp', { 'var': 'Leuchtmelder', color: 'grün' }], ['blank', { TE: 1 }]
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
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Leistungsschütz 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Installationsschütz 4S' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /3-phasig/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/1-phasig/.test(p['var']) ? [ph, 'N'] : []);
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

  /* ---------- Modell ---------- */
  var uid = 0;
  function newId() { uid++; return 'i' + Date.now().toString(36) + uid; }
  function newProject(opt) {
    opt = opt || {};
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Neues Projekt', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', datum: new Date().toISOString().slice(0, 10) },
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
  /* Gruppen (FI -> nachgeschaltete Geräte) in Lesereihenfolge */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /Energie/.test(it.p['var']))) { chain.push(it); return; }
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
  var QUER = { 6: '1,5', 10: '1,5', 13: '1,5', 16: '1,5–2,5', 20: '2,5', 25: '4', 32: '6', 40: '10', 50: '10', 63: '16' };
  function cable(it) {
    var c = conductors(it), n = c.length + 1;
    if (it.t === 'psu') return 'H05VV-F 3×1,5';
    var q = QUER[it.p.In] || '–';
    return 'NYM-J ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Stückliste ---------- */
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

  /* ---------- Plausibilitätsprüfung (Hinweise, keine Abnahme) ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Noch leer', 'Ziehe Bauteile auf die Hutschienen, dann erscheinen hier die Hinweise.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Kein Hauptschalter', 'Jeder Verteiler braucht eine Freischaltmöglichkeit (Hauptschalter bzw. Lasttrennschalter). DIN VDE 0100-537.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Überspannungsschutz prüfen', 'Kein SPD vorhanden. Ob ein Überspannungsschutz erforderlich ist, richtet sich nach DIN VDE 0100-443 / -534 und der Risikobewertung.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Gruppe ' + (idx + 1);
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Ohne Fehlerstromschutz', short.length + ' LS-Schalter bis 32 A liegen vor keinem FI. Für Steckdosenkreise (und im Wohnbereich weitere Endstromkreise) ist ein 30-mA-RCD vorzusehen (DIN VDE 0100-410).');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'FI zu klein (' + no + ')', 'Ein nachgeschalteter LS (' + mx + ' A) ist größer als der FI (' + gr.fi.p.In + ' A). Der FI-Nennstrom soll nicht kleiner sein als der vorgeschaltete Überstromschutz.');
        if (gr.circuits.length > 6) add('info', 'Viele Kreise an einem FI (' + no + ')', gr.circuits.length + ' Stromkreise hinter einem FI. Bei Auslösung fällt die ganze Gruppe aus; mehrere FI verbessern die Verfügbarkeit.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'FI mit ' + gr.fi.p.mA + ' mA (' + no + ')', 'Als Zusatzschutz für Steckdosen gilt 30 mA. Ein höherer Auslösestrom ist nur als Brand- oder selektiver Vorschutz sinnvoll.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'LS größer als Hauptschalter', it.p.ch + it.p.In + ' liegt über dem Hauptschalter mit ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Phasen ungleich belastet', 'Nennstromsumme L1 ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Einphasige Kreise gleichmäßig auf L1/L2/L3 verteilen (im Gerät wählbar).');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Wenig Platzreserve', 'Frei: ' + u.free + ' von ' + u.cap + ' TE (' + Math.round(u.free / u.cap * 100) + ' %). Empfohlen ist etwa 20 % Reserve (DIN 18015-1).');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Keine offensichtlichen Lücken', 'Diese Prüfung ist eine Plausibilitätshilfe. Auslegung, Selektivität, Kurzschlussfestigkeit und Abnahme bleiben bei der Elektrofachkraft.');
    return out;
  }

  /* ---------- Beispielprojekt: Einfamilienhaus ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Familie Beispiel'; p.meta.objekt = 'Unterverteilung EFH, 12 kW'; p.meta.adresse = 'Musterstraße 12, 10115 Berlin'; p.meta.bearbeiter = 'Beispiel-Projekt';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'Hauptschalter');
    put('spd', { 'var': 'Typ 2 · 3P+N' }, 'Überspannungsschutz');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'FI Gruppe 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Herd');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Küche Steckdosen', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Spülmaschine', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Waschmaschine', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Wohnzimmer Steckdosen', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Schlafzimmer Steckdosen', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Licht EG', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Licht OG', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'FI Gruppe 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Bad Steckdosen', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Kinderzimmer', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garage', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Außenlicht', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'Wallbox / Heizung', 'L1');
    put('rel', { 'var': 'Stromstoßschalter 1S' }, 'Flurlicht');
    put('term', { 'var': 'N-Klemmenblock 12-fach' }, '');
    put('term', { 'var': 'PE-Klemmenblock 12-fach' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
