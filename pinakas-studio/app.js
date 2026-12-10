'use strict';
const el = (id) => document.getElementById(id);
const names = {
  hs:'Γενικός διακόπτης', ls:'Μικροαυτόματος', fi:'ΔΔΡ', rcbo:'RCBO',
  spd:'Προστασία υπέρτασης', mpm:'Προστασία κινητήρα', sch:'Επαφέας',
  rel:'Ρελέ και χρονικά', psu:'Τροφοδοτικό', plc:'Ελεγκτής PLC',
  meter:'Όργανο μέτρησης', term:'Μπάρα και ακροδέκτες', lamp:'Λυχνία ή μπουτόν',
  blank:'Κάλυμμα'
};
const optionNames = {
  'Modulaire contactor 2NO':'Αρθρωτός επαφέας 2NO','Modulaire contactor 4NO':'Αρθρωτός επαφέας 4NO',
  'Vermogenscontactor 3P':'Επαφέας ισχύος 3P','Impulsrelais 1NO':'Ρελέ παλμού 1NO',
  'Impulsrelais 2NO':'Ρελέ παλμού 2NO','Trappenhuisautomaat':'Χρονικό κλιμακοστασίου',
  'Multifunctioneel tijdrelais':'Χρονικό πολλαπλών λειτουργιών','Koppelrelais 1 wisselcontact 24 V':'Ρελέ 1 επαφής 24 V',
  'Koppelrelais 2 wisselcontacten 24 V':'Ρελέ 2 επαφών 24 V','Digitale tijdschakelaar':'Ψηφιακό χρονικό',
  'Schemerschakelaar':'Διακόπτης φωτεινότητας','Logicamodule 8I/4Q':'Μονάδα λογικής 8I/4Q',
  'Uitbreidingsmodule 4I/4Q':'Μονάδα επέκτασης 4I/4Q','Compacte PLC 14I/10Q':'PLC 14I/10Q',
  'Compacte PLC 24I/16Q':'PLC 24I/16Q','Energiemeter eenfasig 63 A':'Μονοφασικός μετρητής 63 A',
  'Energiemeter driefasig 63 A':'Τριφασικός μετρητής 63 A','Voltmeter 0–500 V':'Βολτόμετρο 0–500 V',
  'Ampèremeter 5 A (met stroomtransformator)':'Αμπερόμετρο 5 A με μετασχηματιστή έντασης',
  'Bedrijfsurenteller':'Ωρομετρητής','N-rail 12 aansluitingen':'Μπάρα N 12 θέσεων',
  'PE-rail 12 aansluitingen':'Μπάρα PE 12 θέσεων','Verdeelblok 4P 125 A':'Μπλοκ διανομής 4P 125 A',
  'Modulaire wandcontactdoos met randaarde':'Ρευματοδότης ράγας','Signaallamp':'Λυχνία',
  'Drukknop':'Μπουτόν','groen':'πράσινο','rood':'κόκκινο','geel':'κίτρινο','wit':'λευκό','blauw':'μπλε'
};
const translated = (value) => optionNames[value] || String(value).replace(/^Type /, 'Τύπος ');
const variants = SQ.allVariants();
let project = SQ.newProject({rails:2, te:18});
let selected = '';
let shown = [];
try {
  const saved = JSON.parse(localStorage.getItem('pinakas-gr-v1'));
  if (saved?.v === 1 && saved.items.every((item) => Object.hasOwn(names,item.t))) project = saved;
} catch {}
const opt = (value, label) => new Option(label,value);
const element = (tag, text) => Object.assign(document.createElement(tag), {textContent:text});
const status = (message) => {el('status').textContent=message};
const desc = (type,p) => {
  const params = Object.entries(p).map(([key,value]) => {
    if (['A','In'].includes(key)) return value + ' A';
    if (key==='mA') return value + ' mA';
    if (key==='TE') return value + ' θέσεις';
    if (key==='rng') return value + ' A';
    return translated(value);
  });
  return names[type]+' · '+params.join(' / ');
};
function drawDiagram(items) {
  const root=el('diagram');
  const groups=SQ.groups(project).groups;
  const feed=items.filter(i=>i.t==='hs').map(i=>i.lab||names[i.t]).join(' / ');
  const chain=element('p','Τροφοδότηση → '+(feed||'Απομόνωση προς καταγραφή'));
  const branches=element('ul','');
  for (const group of groups) {
    const title=group.fi ? (group.fi.lab||names[group.fi.t]) : 'Αναχώρηση';
    const row=element('li', title);
    const leaves=element('ul','');
    leaves.append(...group.circuits.map(i=>element('li', i.lab ? i.lab+' · '+names[i.t] : names[i.t])));
    row.append(leaves);branches.append(row);
  }
  root.replaceChildren(chain,branches);
}
function drawPanel() {
  const items = SQ.sorted(project);
  const usage = SQ.usage(project);
  const list = el('materials');
  list.replaceChildren(...items.map((i) => element('li', (i.lab ? i.lab+' — ' : '')+desc(i.t,i.p))));
  el('rails').replaceChildren();
  for (let r = 0; r < project.rails; r++) {
    const row=element('div',''); row.className='rail'; row.setAttribute('aria-label','Ράγα '+(r+1));
    for (const item of items.filter((i)=>i.r===r)) {
      const button=element('button',item.lab || names[item.t]); button.className='device';
      button.type='button'; button.title=desc(item.t,item.p); button.setAttribute('aria-pressed',String(selected===item.id));
      if(selected===item.id) button.classList.add('selected');
      button.onclick=()=>{selected=item.id;el('label').value=item.lab;drawPanel();el('label').focus()};
      row.append(button);
    }
    if(!row.children.length) { const empty=element('span','Ελεύθερη σειρά'); empty.className='empty'; row.append(empty); }
    el('rails').append(row);
  }
  if(selected) {
    const actions=element('div',''); actions.className='buttons layout-action';
    const move=element('button','Μετακίνηση στην άλλη ράγα'); move.id='move';
    move.onclick=()=>{
      const i=items.find(item=>item.id===selected);
      const other=i.r===0?1:0;
      for(let x=0; x<project.te; x++) {
        if(!SQ.fits(project,other,x,SQ.itemW(i))) continue;
        i.r=other; i.x=x; drawPanel(); return;
      }
      status('Η άλλη ράγα δεν έχει αρκετές συνεχόμενες θέσεις.');
    };
    const rename=element('button','Ενημέρωση ετικέτας');
    rename.onclick=()=>{items.find(item=>item.id===selected).lab=el('label').value.trim();drawPanel()};
    const remove=element('button','Αφαίρεση επιλεγμένου');
    remove.onclick=()=>{project.items=project.items.filter(item=>item.id!==selected);selected='';drawPanel()};
    actions.append(move,rename,remove);el('rails').append(actions);
  }
  drawDiagram(items);
  const warnings=[];
  if(!items.length) warnings.push('Πρόσθεσε συσκευές για να ξεκινήσεις το προσχέδιο.');
  if(items.length && !items.some(i=>i.t==='hs')) warnings.push('Έλεγξε πού γίνεται η γενική απομόνωση.');
  if(usage.free/usage.cap<.2) warnings.push('Το προσχέδιο έχει λίγες ελεύθερες θέσεις για επέκταση.');
  for(const group of SQ.groups(project).groups) {
    if(group.circuits.length>6) warnings.push('Μία ομάδα έχει πάνω από έξι αναχωρήσεις. Έλεγξε την επίπτωση μιας διακοπής σε όλη την ομάδα.');
    if(!group.fi && !group.own && group.circuits.length) warnings.push('Υπάρχουν αναχωρήσεις χωρίς καταχωρισμένη ΔΔΡ στο προσχέδιο. Επαλήθευσε τις απαιτήσεις του συγκεκριμένου κυκλώματος.');
  }
  el('checks').replaceChildren(...warnings.map(w=>element('li',w)));
  status('Χρησιμοποιούνται '+usage.used+' από '+usage.cap+' θέσεις · Ελεύθερες '+usage.free+'.');
  try {localStorage.setItem('pinakas-gr-v1',JSON.stringify(project))} catch {status(el('status').textContent+' Η τοπική αποθήκευση δεν είναι διαθέσιμη.')}
}
function updateVariants() {
  shown=variants.filter(v=>v.type===el('part').value);
  el('variant').replaceChildren(...shown.map((v,i)=>opt(i,desc(v.type,v.p))));
}
function addPart(part, params, label, rail) {
  const width=SQ.FAM[part].w(params);
  for (let x=0; x<project.te; x++) {
    if(!SQ.fits(project,rail,x,width)) continue;
    SQ.addItem(project,part,params,rail,x).lab=label;
    return true;
  }
  return false;
}
el('part').replaceChildren(...Object.entries(names).map(([key,label])=>opt(key,label)));
el('part').onchange=updateVariants;
el('add').onclick=()=>{
  const v=shown[Number(el('variant').value)];
  if(v && addPart(v.type,v.p,el('label').value.trim(),Number(el('rail').value))) {
    el('label').value='';drawPanel();
  } else status('Δεν υπάρχει αρκετός συνεχόμενος χώρος στη σειρά.');
};
el('clear').onclick=()=>{
  if(project.items.length && !confirm('Να ξεκινήσει νέο προσχέδιο;')) return;
  project=SQ.newProject({rails:2,te:18});selected='';drawPanel();
};
el('sample').onclick=()=>{
  if(project.items.length && !confirm('Να φορτωθεί το παράδειγμα στη θέση του προσχεδίου;')) return;
  project=SQ.newProject({rails:2,te:18});selected='';
  addPart('hs',{poles:'2P',In:40},'Γενικός',0);
  addPart('fi',{poles:'2P',In:40,mA:30,rt:'A'},'ΔΔΡ',0);
  addPart('ls',{poles:'1P+N',ch:'C',In:10},'Φωτισμός',0);
  addPart('ls',{poles:'1P+N',ch:'C',In:16},'Κουζίνα',0);
  addPart('ls',{poles:'1P+N',ch:'C',In:16},'Ρευματοδότες',0);
  addPart('term',{'var':'PE-rail 12 aansluitingen'},'Μπάρα PE',1);
  drawPanel();
};
el('print').onclick=()=>window.print();
el('export').onclick=()=>{
  const safe = (s)=>'"'+String(s).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
  const content=['Σειρά;Συσκευή;Ετικέτα',...SQ.sorted(project).map((i)=>[i.r+1,desc(i.t,i.p),i.lab].map(safe).join(';'))].join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',content],{type:'text/csv;charset=utf-8'}));
  const a=Object.assign(document.createElement('a'),{href:url,download:'pinakas-ylika.csv'});a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const circuits=SQSIM.circuits();
const simNames=['Αυτοσυγκράτηση κινητήρα','Αναστροφή με αλληλομανδάλωση','Αστέρας–τρίγωνο με χρονικό'];
const faults=[
  ['Κανονική λειτουργία','Χωρίς επαφή αυτοσυγκράτησης','Το S1 έχει λάθος τύπο επαφής','Λάθος βοηθητική επαφή K1'],
  ['Κανονική λειτουργία','Απουσία πρώτης μανδάλωσης','Απουσία δεύτερης μανδάλωσης','Απουσία και των δύο μανδαλώσεων'],
  ['Κανονική λειτουργία','Απουσία μανδάλωσης K2/K3','Το χρονικό T1 δεν ενεργοποιείται']
];
let active, sim;
const current = () => Number(el('circuit').value);
function drawSim() {
  el('ladder').innerHTML=SQSIM.draw(sim);
  const coils=Object.keys(sim.coil).filter(key=>sim.q(key));
  el('sim-state').textContent=sim.crash?'Σφάλμα στο σενάριο αλληλομανδάλωσης.':('Ενεργές συσκευές: '+(coils.join(', ')||'καμία'));
}
function setupSim(resetFaults) {
  active=circuits[current()];
  if(resetFaults) el('fault').replaceChildren(...active.faults.map(([id],i)=>opt(id,faults[current()][i] || 'Σφάλμα '+i)));
  sim=new SQSIM.Sim(active,el('fault').value);
  el('sim-tests').replaceChildren();
  const labels=current()===1?{S2:'Δεξιά',S3:'Αριστερά',S1:'Παύση',F1:'Προσομοίωσε σφάλμα'}:{S2:'Έναρξη',S1:'Παύση',F1:'Προσομοίωσε σφάλμα'};
  el('sim-controls').replaceChildren(...active.inputs.map(input=>{
    const button=element('button',labels[input.k]||input.k); button.type='button';
    button.onclick=()=>{
      if(input.kind==='toggle') { const on=button.getAttribute('aria-pressed')!=='true'; button.setAttribute('aria-pressed',String(on));sim.set(input.k,on);sim.step(2); }
      else {sim.press(input.k);sim.step(2);sim.release(input.k);sim.step(2);}
      drawSim();
    };
    if(input.kind==='toggle') button.setAttribute('aria-pressed','false');
    return button;
  }));
  const reset=element('button','Επαναφορά');reset.onclick=()=>setupSim(false);el('sim-controls').append(reset);
  drawSim();
}
el('circuit').replaceChildren(...circuits.map((c,i)=>opt(i,simNames[i] || 'Κύκλωμα '+(i+1))));
el('circuit').onchange=()=>setupSim(true);
el('fault').onchange=()=>setupSim(false);
const testTitles=[
  ['Αρχική κατάσταση','Εκκίνηση','Αυτοσυγκράτηση','Παύση','Προστασία κινητήρα','Αποφυγή αυτόματης επανεκκίνησης'],
  ['Εκκίνηση δεξιά','Πρώτη μανδάλωση','Παύση','Εκκίνηση αριστερά','Δεύτερη μανδάλωση'],
  ['Εκκίνηση σε αστέρα','Μεταγωγή σε τρίγωνο','Αλληλομανδάλωση','Παύση']
];
el('sim-test').onclick=()=>{
  const checked=active.test(new SQSIM.Sim(active,el('fault').value));
  el('sim-tests').replaceChildren(...checked.map(([pass],i)=>element('li',(testTitles[current()][i]||'Έλεγχος '+(i+1))+(pass?' · επιτυχία':' · χρειάζεται έλεγχο'))));
};
setInterval(()=>{if(current()===2){sim.step(1);drawSim()}},100);
updateVariants();drawPanel();setupSim(true);
for(const [label,url] of [
  ['Επαφείς και κυκλώματα ελέγχου','bonus1'],['Βιβλιοθήκη συσκευών','bonus2'],
  ['Εντοπισμός βλάβης','bonus3'],['23 παγίδες','bonus4'],['Πλάνο 90 ημερών','bonus5']
]){const entry=element('p','');const link=element('a',label);link.href='odigoi/'+url+'.html';entry.append(link);el('lessons').append(entry)}
