/* Rozvádzač Štúdio - model, knižnica, zoznam materiálu, kontroly. Bez závislostí. */
(function (G) {
  'use strict';
  var TE = 17.5; // mm na modul

  var POLTXT = { '1P': '1-pólový', '1P+N': '1+N-pólový', '2P': '2-pólový', '3P': '3-pólový', '3P+N': '3+N-pólový', '4P': '4-pólový' };
  var nz = function (n) { return String(n).replace('.', ','); };

  /* Rodiny prístrojov. opts = voliteľné vlastnosti, def = štandard, w = šírka v moduloch (typické hodnoty výrobcov). */
  var FAM = {
    hs: { cat: 'schutz', label: 'Hlavný vypínač', des: 'Q', kind: 'switch',
      opts: { poles: ['2P', '3P', '4P'], In: [40, 63, 80, 100, 125] }, def: { poles: '3P', In: 63 },
      w: function (p) { return { '2P': 2, '3P': 3, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Hlavný vypínač ' + p.poles + ' ' + p.In + ' A'; },
      short: function (p) { return p.In + 'A'; },
      data: function (p) { return 'Záťažový odpínač, ' + POLTXT[p.poles] + ', ' + p.In + ' A, AC 400 V'; } },
    ls: { cat: 'schutz', label: 'Istič', des: 'F', kind: 'breaker',
      opts: { poles: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'], ch: ['B', 'C', 'D'], In: [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] },
      def: { poles: '1P', ch: 'B', In: 16 },
      w: function (p) { return { '1P': 1, '1P+N': 2, '2P': 2, '3P': 3, '3P+N': 4, '4P': 4 }[p.poles]; },
      name: function (p) { return 'Istič ' + p.ch + p.In + ' ' + p.poles; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Modulárny istič (MCB), ' + POLTXT[p.poles] + ', charakteristika ' + p.ch + ', ' + p.In + ' A, 6 kA'; } },
    fi: { cat: 'schutz', label: 'Prúdový chránič', des: 'F', kind: 'rcd',
      opts: { poles: ['2P', '4P'], In: [25, 40, 63, 80], mA: [10, 30, 100, 300, 500], rt: ['A', 'F', 'B'] },
      def: { poles: '4P', In: 40, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '2P' ? 2 : 4; },
      name: function (p) { return 'Chránič ' + p.poles + ' ' + p.In + ' A ' + p.mA + ' mA typ ' + p.rt; },
      short: function (p) { return p.mA + 'mA'; },
      data: function (p) { return 'Prúdový chránič (RCD), ' + POLTXT[p.poles] + ', ' + p.In + ' A, ' + p.mA + ' mA, typ ' + p.rt; } },
    rcbo: { cat: 'schutz', label: 'Chránič s ističom', des: 'F', kind: 'rcbo',
      opts: { poles: ['1P+N', '3P+N'], ch: ['B', 'C'], In: [6, 10, 13, 16, 20, 25, 32, 40], mA: [10, 30, 300], rt: ['A', 'F'] },
      def: { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' },
      w: function (p) { return p.poles === '1P+N' ? 2 : 4; },
      name: function (p) { return 'RCBO ' + p.ch + p.In + ' ' + p.poles + ' ' + p.mA + ' mA typ ' + p.rt; },
      short: function (p) { return p.ch + p.In; },
      data: function (p) { return 'Prúdový chránič s nadprúdovou ochranou (RCBO), ' + POLTXT[p.poles] + ', ' + p.ch + p.In + ', ' + p.mA + ' mA, typ ' + p.rt; } },
    spd: { cat: 'schutz', label: 'Prepäťová ochrana', des: 'F', kind: 'spd',
      opts: { var: ['Typ 1+2 · 3P+N', 'Typ 2 · 3P+N', 'Typ 2 · 1P+N', 'Typ 3 · 1P+N'] }, def: { var: 'Typ 2 · 3P+N' },
      w: function (p) { return /3P\+N/.test(p['var']) ? 4 : 2; },
      name: function (p) { return 'Prepäťová ochrana ' + p['var']; },
      short: function (p) { return p['var'].split(' · ')[0].replace('Typ ', 'T'); },
      data: function (p) { return 'Zariadenie na ochranu pred prepätím (SPD), ' + p['var'] + ', Uc 275 V'; } },
    mpm: { cat: 'steuern', label: 'Motorový istič', des: 'Q', kind: 'mpm',
      opts: { rng: ['0,4–0,63', '0,63–1', '1–1,6', '1,6–2,5', '2,5–4', '4–6,3', '6,3–10', '9–14', '13–18', '17–23', '20–25', '24–32'] }, def: { rng: '4–6,3' },
      w: function () { return 3; },
      name: function (p) { return 'Motorový istič ' + p.rng + ' A'; },
      short: function (p) { return p.rng.split('–')[1]; },
      data: function (p) { return 'Motorový istič 3-pólový, rozsah nastavenia ' + p.rng + ' A'; } },
    sch: { cat: 'steuern', label: 'Stykač', des: 'K', kind: 'contactor',
      opts: { var: ['Inštalačný stykač 2NO', 'Inštalačný stykač 4NO', 'Výkonový stykač 3P'], In: [9, 12, 18, 25, 32, 40, 63], coil: ['24 V DC', '24 V AC', '230 V AC'] },
      def: { 'var': 'Výkonový stykač 3P', In: 18, coil: '230 V AC' },
      valid: function (p) { var l = p['var'] === 'Výkonový stykač 3P'; return l ? [9, 12, 18, 25, 32].indexOf(p.In) >= 0 : [25, 40, 63].indexOf(p.In) >= 0; },
      w: function (p) { return { 'Inštalačný stykač 2NO': 2, 'Inštalačný stykač 4NO': 4, 'Výkonový stykač 3P': 3 }[p['var']]; },
      name: function (p) { return p['var'] + ' ' + p.In + ' A, cievka ' + p.coil; },
      short: function (p) { return 'K ' + p.In + 'A'; },
      data: function (p) { return p['var'] + ', ' + p.In + ' A, napätie cievky ' + p.coil; } },
    rel: { cat: 'steuern', label: 'Relé / čas', des: 'K', kind: 'relay',
      opts: { var: ['Impulzné relé 1NO', 'Impulzné relé 2NO', 'Schodiskový automat', 'Multifunkčné časové relé', 'Väzbové relé 1CO 24 V', 'Väzbové relé 2CO 24 V', 'Digitálne spínacie hodiny', 'Súmrakový spínač'] },
      def: { 'var': 'Impulzné relé 1NO' },
      w: function (p) { return { 'Impulzné relé 1NO': 1, 'Impulzné relé 2NO': 2, 'Schodiskový automat': 2, 'Multifunkčné časové relé': 1, 'Väzbové relé 1CO 24 V': 1, 'Väzbové relé 2CO 24 V': 1, 'Digitálne spínacie hodiny': 2, 'Súmrakový spínač': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].replace('Impulzné relé', 'IR').replace('Väzbové relé', 'VR').replace('Schodiskový automat', 'SA').replace('Multifunkčné časové relé', 'ČR').replace('Digitálne spínacie hodiny', 'HOD').replace('Súmrakový spínač', 'SÚM'); },
      data: function (p) { return p['var'] + ' (montáž na lištu DIN)'; } },
    psu: { cat: 'auto', label: 'Zdroj 24 V DC', des: 'G', kind: 'psu',
      opts: { A: [1.3, 2.5, 5, 10] }, def: { A: 2.5 },
      w: function (p) { return { 1.3: 2, 2.5: 3, 5: 4, 10: 6 }[p.A]; },
      name: function (p) { return 'Zdroj 24 V DC ' + nz(p.A) + ' A'; },
      short: function (p) { return nz(p.A) + 'A'; },
      data: function (p) { return 'Spínaný zdroj AC 230 V / DC 24 V, ' + nz(p.A) + ' A'; } },
    plc: { cat: 'auto', label: 'Riadenie / PLC', des: 'A', kind: 'plc',
      opts: { var: ['Programovateľné relé 8I/4O', 'Rozšírenie 4I/4O', 'Kompaktné PLC 14I/10O', 'Kompaktné PLC 24I/16O'] }, def: { 'var': 'Programovateľné relé 8I/4O' },
      w: function (p) { return { 'Programovateľné relé 8I/4O': 4, 'Rozšírenie 4I/4O': 2, 'Kompaktné PLC 14I/10O': 8, 'Kompaktné PLC 24I/16O': 12 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return p['var'].indexOf('PLC') >= 0 ? 'PLC' : (p['var'].indexOf('Rozš') === 0 ? 'EXT' : 'LOGIC'); },
      data: function (p) { return p['var'] + ', montáž na lištu DIN'; } },
    meter: { cat: 'messen', label: 'Elektromer / merací prístroj', des: 'P', kind: 'meter',
      opts: { var: ['Elektromer jednofázový 63 A', 'Elektromer trojfázový 63 A', 'Voltmeter 0–500 V', 'Ampérmeter 5 A (s prevodníkom)', 'Počítadlo prevádzkových hodín'] }, def: { 'var': 'Elektromer trojfázový 63 A' },
      w: function (p) { return { 'Elektromer jednofázový 63 A': 2, 'Elektromer trojfázový 63 A': 4, 'Voltmeter 0–500 V': 2, 'Ampérmeter 5 A (s prevodníkom)': 2, 'Počítadlo prevádzkových hodín': 2 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /Volt/.test(p['var']) ? 'V' : /Amp/.test(p['var']) ? 'A' : /hodín/.test(p['var']) ? 'h' : 'kWh'; },
      data: function (p) { return p['var'] + ', montáž na lištu DIN'; } },
    term: { cat: 'klemmen', label: 'Svorky / zásuvky', des: 'X', kind: 'term',
      opts: { var: ['N svorkovnica 12-násobná', 'PE svorkovnica 12-násobná', 'Rozvodný blok 4-pólový 125 A', 'Zásuvka na lištu DIN 230 V'] }, def: { 'var': 'N svorkovnica 12-násobná' },
      w: function (p) { return { 'N svorkovnica 12-násobná': 2, 'PE svorkovnica 12-násobná': 2, 'Rozvodný blok 4-pólový 125 A': 4, 'Zásuvka na lištu DIN 230 V': 3 }[p['var']]; },
      name: function (p) { return p['var']; },
      short: function (p) { return /^N svork/.test(p['var']) ? 'N' : /^PE svork/.test(p['var']) ? 'PE' : /Zásuvka/.test(p['var']) ? 'ZS' : 'RB'; },
      data: function (p) { return p['var']; } },
    lamp: { cat: 'klemmen', label: 'Signalizácia / tlačidlá', des: 'H', kind: 'lamp',
      opts: { var: ['Signalizačná lampa', 'Tlačidlo'], color: ['zelená', 'červená', 'žltá', 'biela', 'modrá'] }, def: { 'var': 'Signalizačná lampa', color: 'zelená' },
      w: function () { return 1; },
      name: function (p) { return p['var'] + ' ' + p.color + ' (modular)'; },
      short: function (p) { return p['var'] === 'Signalizačná lampa' ? 'H' : 'S'; },
      data: function (p) { return p['var'] + ' ' + p.color + ', modular, 230 V'; } },
    blank: { cat: 'klemmen', label: 'Záslepka', des: '', kind: 'blank',
      opts: { TE: [1, 2, 3, 4] }, def: { TE: 1 },
      w: function (p) { return p.TE; },
      name: function (p) { return 'Záslepka ' + p.TE + (p.TE === 1 ? ' modul' : (p.TE < 5 ? ' moduly' : ' modulov')); },
      short: function () { return ''; },
      data: function (p) { return 'Záslepka, ' + p.TE + (p.TE === 1 ? ' modul' : (p.TE < 5 ? ' moduly' : ' modulov')); } }
  };

  var CATS = [
    { id: 'all', label: 'Obľúbené' },
    { id: 'schutz', label: 'Ochrana' },
    { id: 'steuern', label: 'Riadenie' },
    { id: 'messen', label: 'Meranie' },
    { id: 'auto', label: 'Automatizácia' },
    { id: 'klemmen', label: 'Svorky' }
  ];

  var POP = [ // obľúbené varianty (úvodná obrazovka)
    ['hs', { poles: '3P', In: 63 }], ['hs', { poles: '4P', In: 63 }], ['spd', { 'var': 'Typ 2 · 3P+N' }],
    ['fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }], ['fi', { poles: '2P', In: 25, mA: 30, rt: 'A' }],
    ['ls', { poles: '1P', ch: 'B', In: 10 }], ['ls', { poles: '1P', ch: 'B', In: 16 }], ['ls', { poles: '3P', ch: 'B', In: 16 }],
    ['ls', { poles: '3P', ch: 'C', In: 20 }], ['ls', { poles: '1P+N', ch: 'C', In: 16 }], ['rcbo', { poles: '1P+N', ch: 'B', In: 16, mA: 30, rt: 'A' }],
    ['sch', { 'var': 'Výkonový stykač 3P', In: 18, coil: '230 V AC' }], ['mpm', { rng: '4–6,3' }], ['rel', { 'var': 'Impulzné relé 1NO' }],
    ['meter', { 'var': 'Elektromer trojfázový 63 A' }], ['psu', { A: 2.5 }], ['plc', { 'var': 'Programovateľné relé 8I/4O' }],
    ['term', { 'var': 'N svorkovnica 12-násobná' }], ['term', { 'var': 'PE svorkovnica 12-násobná' }], ['lamp', { 'var': 'Signalizačná lampa', color: 'zelená' }], ['blank', { TE: 1 }]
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

  /* vodiče prístroja (pre farby) */
  function conductors(it) {
    var t = it.t, p = it.p, ph = it.ph || 'L1';
    var pl = p.poles || '';
    if (t === 'mpm' || t === 'sch' && p['var'] === 'Výkonový stykač 3P') return ['L1', 'L2', 'L3'];
    if (t === 'sch') return p['var'] === 'Inštalačný stykač 4NO' ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'spd') return /3P\+N/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : [ph, 'N'];
    if (t === 'psu') return [ph, 'N'];
    if (t === 'meter') return /trojfázový/.test(p['var']) ? ['L1', 'L2', 'L3', 'N'] : (/jednofázový/.test(p['var']) ? [ph, 'N'] : []);
    if (t === 'term') return /^N svork/.test(p['var']) ? ['N'] : /^PE svork/.test(p['var']) ? ['PE'] : [];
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
    return { v: 1, id: 'p' + Date.now().toString(36), meta: { kunde: '', objekt: 'Nový projekt', adresse: '', bearbeiter: '', netz: 'TN-C-S (400/230 V)', datum: new Date().toISOString().slice(0, 10) },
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
  /* skupiny (chránič -> prístroje v ďalšom stupni) v poradí čítania */
  function groups(proj) {
    var S = sorted(proj), chain = [], gs = [], cur = null, other = [];
    S.forEach(function (it) {
      if (it.t === 'blank') return;
      if (it.t === 'hs' || it.t === 'spd' || (it.t === 'meter' && /Elektromer/.test(it.p['var']))) { chain.push(it); return; }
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
    return 'CYKY ' + (n < 3 ? 3 : n) + '×' + q;
  }

  /* ---------- Zoznam materiálu ---------- */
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

  /* ---------- Kontrola vierohodnosti (upozornenia, nie preberanie) ---------- */
  function checks(proj) {
    var out = [], g = groups(proj), u = usage(proj);
    var add = function (lvl, t, d) { out.push({ lvl: lvl, t: t, d: d }); };
    if (!proj.items.length) { add('info', 'Zatiaľ prázdne', 'Ťahaj prístroje na lišty DIN a tu sa objavia upozornenia.'); return out; }
    var hs = proj.items.filter(function (i) { return i.t === 'hs'; });
    if (!hs.length) add('warn', 'Chýba hlavný vypínač', 'Každý rozvádzač potrebuje možnosť odpojenia (hlavný vypínač alebo záťažový odpínač). STN 33 2000-5-53.');
    if (!proj.items.some(function (i) { return i.t === 'spd'; })) add('info', 'Skontroluj prepäťovú ochranu', 'SPD nie je osadená. Či je prepäťová ochrana potrebná, vyplýva z platných STN a z posúdenia rizika.');
    g.groups.forEach(function (gr, idx) {
      var no = 'Skupina ' + (idx + 1);
      if (!gr.fi && !gr.own) {
        var short = gr.circuits.filter(function (c) { return c.t === 'ls' && c.p.In <= 32; });
        if (short.length) add('warn', 'Bez prúdového chrániča', 'Ističe do 32 A bez chrániča v predradení: ' + short.length + '. Zásuvkové obvody majú mať prúdový chránič s rozdielovým prúdom najviac 30 mA (STN 33 2000-4-41).');
      }
      if (gr.fi) {
        var mx = gr.circuits.reduce(function (m, c) { return Math.max(m, currentOf(c)); }, 0);
        if (mx > gr.fi.p.In) add('warn', 'Chránič je príliš malý (' + no + ')', 'Istič v ďalšom stupni (' + mx + ' A) je väčší ako chránič (' + gr.fi.p.In + ' A). Menovitý prúd chrániča má zodpovedať nadprúdovej ochrane.');
        if (gr.circuits.length > 6) add('info', 'Veľa obvodov na jednom chrániči (' + no + ')', 'Obvodov za jedným chráničom: ' + gr.circuits.length + '. Pri vypnutí vypadne celá skupina; viac chráničov zlepší dostupnosť.');
        if (gr.fi.p.mA > 30 && gr.circuits.some(function (c) { return c.t === 'ls' && c.p.In <= 32 && /^(1P|1P\+N|2P)$/.test(c.p.poles); })) add('info', 'Chránič ' + gr.fi.p.mA + ' mA (' + no + ')', 'Ako doplnková ochrana zásuviek sa používa 30 mA. Vyšší vybavovací prúd má zmysel len ako protipožiarna alebo selektívna ochrana vpredu.');
      }
    });
    var hsI = hs.length ? hs.reduce(function (m, h) { return Math.max(m, h.p.In); }, 0) : 0;
    if (hsI) proj.items.forEach(function (it) { if (it.t === 'ls' && it.p.In > hsI) add('warn', 'Istič väčší ako hlavný vypínač', it.p.ch + it.p.In + ' presahuje hlavný vypínač s ' + hsI + ' A.'); });
    var s = phaseLoad(proj), vals = [s.L1, s.L2, s.L3], mx2 = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    if (mx2 > 0 && mx2 > mn * 1.6 && mx2 - mn >= 16) add('info', 'Nerovnomerne zaťažené fázy', 'Súčet menovitých prúdov: L1 ' + s.L1 + ' A · L2 ' + s.L2 + ' A · L3 ' + s.L3 + ' A. Jednofázové obvody rozlož rovnomerne na L1/L2/L3 (nastaví sa pri prístroji).');
    if (u.cap && u.free / u.cap < 0.2) add('warn', 'Malá rezerva miesta', 'Voľné moduly: ' + u.free + ' z ' + u.cap + ' (' + Math.round(u.free / u.cap * 100) + ' %). Praktické odporúčanie: približne 20 % rezerva.');
    if (!out.length || out.every(function (o) { return o.lvl === 'info'; })) add('ok', 'Bez zjavných medzier', 'Táto kontrola je len pomôcka na posúdenie vierohodnosti. Dimenzovanie, selektivita, skratová odolnosť a preberanie zostávajú na elektrikárovi s odbornou spôsobilosťou.');
    return out;
  }

  /* ---------- Ukážkový projekt: rodinný dom ---------- */
  function sample() {
    var p = newProject({ rails: 2, te: 24 });
    p.meta.kunde = 'Rodina Vzorová'; p.meta.objekt = 'Rozvádzač domu, 12 kW'; p.meta.adresse = 'Vzorová 12, 811 01 Bratislava'; p.meta.bearbeiter = 'Ukážkový projekt';
    var x = 0, r = 0;
    var put = function (t, pr, lab, ph) { var it = addItem(p, t, pr, r, x); it.lab = lab || ''; if (ph) it.ph = ph; x += itemW(it); return it; };
    put('hs', { poles: '3P', In: 63 }, 'Hlavný');
    put('spd', { 'var': 'Typ 2 · 3P+N' }, 'Prepätie');
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Chránič 1');
    put('ls', { poles: '3P', ch: 'B', In: 16 }, 'Sporák');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Kuchyňa zásuvky', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Umývačka', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Práčka', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Obývačka zásuvky', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Spálňa zásuvky', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Svetlá prízemie', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Svetlá poschodie', 'L1');
    r = 1; x = 0;
    put('fi', { poles: '4P', In: 40, mA: 30, rt: 'A' }, 'Chránič 2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Kúpeľňa zásuvky', 'L2');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Detská izba', 'L3');
    put('ls', { poles: '1P', ch: 'B', In: 16 }, 'Garáž', 'L1');
    put('ls', { poles: '1P', ch: 'B', In: 10 }, 'Vonkajšie svetlo', 'L2');
    put('ls', { poles: '3P', ch: 'C', In: 16 }, 'Wallbox / kúrenie', 'L1');
    put('rel', { 'var': 'Impulzné relé 1NO' }, 'Svetlo chodba');
    put('term', { 'var': 'N svorkovnica 12-násobná' }, '');
    put('term', { 'var': 'PE svorkovnica 12-násobná' }, '');
    return p;
  }

  G.SQ = { TE: TE, FAM: FAM, CATS: CATS, POLTXT: POLTXT, spec: spec, search: search, allVariants: allVariants,
    conductors: conductors, isCircuit: isCircuit, newProject: newProject, sorted: sorted, itemW: itemW, fits: fits, firstFree: firstFree,
    addItem: addItem, designators: designators, groups: groups, cable: cable, bom: bom, usage: usage, checks: checks, phaseLoad: phaseLoad,
    autoPhase: autoPhase, sample: sample, newId: newId, nz: nz, isSinglePh: isSinglePh };
})(window);
