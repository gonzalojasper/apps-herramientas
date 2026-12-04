/* Conținutul secțiunilor bonus (protocol, 23 de greșeli, plan de 90 de zile, referințe). Informațiile tehnice sunt orientative; obligatorii sunt normele și datele producătorului. */
window.SQC = {
  protokoll: [
    { t: 'Preia defecțiunea', d: 'Pune întrebările calm, înainte să deschizi tabloul. Cu cât descrierea e mai exactă, cu atât căutarea e mai scurtă.', pts: ['Ce cade (un aparat, un circuit, totul)? De când, brusc sau treptat?', 'A existat un declanșator: renovare, furtună, apă, un aparat nou?', 'Declanșează o protecție (siguranță, diferențial) sau pur și simplu nu ajunge tensiune?', 'Ia schema, lista de materiale și ultimul buletin de verificare; compară cu instalația.'] },
    { t: 'Asigură zona', d: 'La instalație lucrează doar electricieni autorizați. Cele cinci reguli de securitate (SR EN 50110-1) se aplică înaintea oricărei lucrări cu scoatere de sub tensiune.', pts: ['Separă complet de la alimentare (toți polii).', 'Blochează împotriva reconectării (lacăt, indicator).', 'Verifică lipsa tensiunii pe toți polii (detector bipolar, testat înainte și după pe o sursă cunoscută).', 'Leagă la pământ și în scurtcircuit, acolo unde instalația o cere.', 'Acoperă sau îngrădește părțile vecine rămase sub tensiune.'] },
    { t: 'Control vizual', d: 'Multe defecte se văd înainte de a măsura.', pts: ['Decolorări, urme de arsură, miros de ars, cleme topite.', 'Poziția protecțiilor: siguranțe și diferențiale declanșate?', 'Cleme slăbite, conductoare desfăcute, strivituri, urme de rozătoare.', 'Umezeală, praf, insecte în tablou.', 'Etichetele corespund instalației?'] },
    { t: 'Localizează', d: 'Înjumătățește în loc să ghicești: verifică mereu jumătatea de traseu în care trebuie să fie defectul.', pts: ['Mergi de la protecție spre consumator: alimentare, protecție, linie, aparat de comutație, consumator.', 'Desfă circuitul la mijloc (doză, clemă) și verifică ambele jumătăți.', 'La declanșarea diferențialului: conectează circuitele pe rând până cade din nou.', 'La comenzi: judecă separat intrările, bobina, contactele auxiliare și ieșirea.'] },
    { t: 'Măsoară', d: 'Decizia o dă măsurătoarea, nu bănuiala. Aparate de măsură conform SR EN 61557, verificate înainte de fiecare măsurătoare.', pts: ['Tensiune: L–N, L–PE, N–PE, iar la trifazat și L–L.', 'Continuitate și rezistență numai cu instalația scoasă de sub tensiune.', 'Rezistența de izolație la 500 V c.c. (tensiune nominală până la 500 V), cu consumatorii și electronica deconectate. Valoare orientativă conform SR HD 60364-6: minimum 1 MΩ.', 'Impedanța buclei de defect și condiția de declanșare, dacă bănuiești linii prea lungi.', 'Diferențial: măsoară curentul și timpul de declanșare, nu apăsa doar butonul de test.'] },
    { t: 'Remediază', d: 'Repară cauza, nu simptomul.', pts: ['Înlocuiește aparatul defect cu unul echivalent sau mai bun (aceleași date).', 'Nu mări niciodată curentul nominal al siguranței ca să ocolești o declanșare.', 'Strânge clemele la cuplul prescris.', 'Lămurește cauza (suprasarcină, umezeală, căldură, vibrații), ca să nu revină.'] },
    { t: 'Verifică și documentează', d: 'Lucrarea e gata abia după test.', pts: ['Probă funcțională și remăsurarea circuitelor afectate.', 'Verifică diferențialul (buton și măsurare), notează din nou izolația și continuitatea PE.', 'Actualizează schema și etichetele; fă fotografii înainte și după.', 'Completează buletinul și explică beneficiarului ce ai găsit și ce ai schimbat.'] }
  ],
  fehler: [
    ['Începi fără să verifici tensiunea', 'Cea mai frecventă și cea mai periculoasă greșeală.', 'Respectă cele cinci reguli de securitate, folosește un detector bipolar și testează-l pe o sursă cunoscută înainte și după.'],
    ['Nu compari schema cu instalația', 'Schemele sunt adesea vechi; cauți în locul greșit.', 'Verifică prin sondaj la fața locului, marchează diferențele pe schemă și actualizeaz-o.'],
    ['Repari doar simptomul', 'Siguranța cade, așa că se pune una mai mare.', 'Nu mări curentul nominal fără să verifici secțiunea și modul de pozare. Caută cauza suprasarcinii.'],
    ['Rearmezi diferențialul la nesfârșit', 'Reconectările repetate ascund un defect real de izolație.', 'Deconectează circuitele pe rând, măsoară izolația, scoate consumatorii din priză unul câte unul.'],
    ['Nul inversat între circuite cu diferențiale diferite', 'Un nul comun după două diferențiale le face pe amândouă să declanșeze.', 'Fiecare grupă diferențială are propriul nul. Caută punți și încurcături pe barele de nul.'],
    ['Măsori continuitatea sub tensiune', 'Valori greșite, în cel mai rău caz aparat distrus sau accident.', 'Continuitatea și rezistența se măsoară numai cu instalația scoasă de sub tensiune.'],
    ['Măsori izolația cu electronica conectată', 'Descărcătoarele, sursele și variatoarele falsifică rezultatul sau se strică.', 'Deconectează consumatorii, separă SPD-ul și electronica, apoi măsoară.'],
    ['Nu observi clemele slăbite', 'Contactele imperfecte se încălzesc și cedează abia sub sarcină.', 'Verifică cuplul de strângere, caută decolorări, controlează sub sarcină cu termoviziune.'],
    ['Crezi orbește aparatul de măsură', 'Baterie descărcată, cordon defect, domeniu greșit.', 'Testează pe o sursă cunoscută înainte de măsurare și verifică cordoanele.'],
    ['Faci mai multe modificări deodată', 'Apoi nimeni nu mai știe ce a rezolvat problema.', 'O modificare, un test, rezultatul notat, apoi următoarea.'],
    ['Nu întrebi beneficiarul', 'Cea mai bună informație (de când, după ce) rămâne nefolosită.', 'Pune de fiecare dată întrebările de la pasul 1 și notează răspunsurile.'],
    ['Curbă de declanșare nepotrivită', 'O siguranță C pe o linie lungă declanșează prea târziu la defect.', 'Măsoară impedanța buclei și dovedește condiția de declanșare; alege curba după sarcină.'],
    ['Nu verifici succesiunea fazelor', 'Motorul se rotește invers, pompa nu refulează, ventilatorul răcește prost.', 'Verifică succesiunea fazelor cu un indicator înainte de prima pornire a motorului.'],
    ['Tensiune greșită la bobina contactorului', 'Un contactor de 24 V la 230 V se arde; unul de 230 V la 24 V nu anclanșează.', 'Compară tensiunea bobinei de pe aparat cu tensiunea de comandă.'],
    ['Confunzi contactele NÎ cu ND', 'Schema merge invers: oprirea de urgență nu acționează, interblocarea lipsește.', 'Citește marcajele: 13/14 ND, 21/22 NÎ. Compară pe schemă și pe aparat.'],
    ['Protecția motorului reglată la maxim', 'Motorul nu mai este protejat.', 'Reglează la curentul nominal de pe plăcuța motorului, nu la capătul scalei.'],
    ['Nu măsori conductorul de protecție', 'Un PE întrerupt nu se vede în funcționare normală.', 'Măsoară continuitatea PE între tablou, carcase și consumatori (rezistență mică, conform SR HD 60364-6).'],
    ['Circuit de comandă fără protecție proprie', 'Un defect în comandă oprește toată plecarea.', 'Protejează separat circuitele de comandă (transformator de comandă, sursă, siguranță potrivită).'],
    ['Butoane și oprire de urgență neverificate', 'Blocurile de contacte murdare dau defecte aleatorii.', 'Acționează și măsoară blocurile de contacte; la dubiu, înlocuiește.'],
    ['Ignori căderea de tensiune', 'Linii lungi cu secțiune mică: aparatele merg prost sau se opresc.', 'Măsoară sau calculează; I7-2011 (art. 5.2.5.1) admite din branșamentul de joasă tensiune cel mult 3 % la iluminat și 5 % la ceilalți receptori.'],
    ['Amesteci circuitele', 'Două circuite împart nulul sau PE-ul într-un cablu; diferențialul declanșează fără motiv aparent.', 'Set propriu de conductoare pentru fiecare circuit, separare curată pe barele de nul și PE.'],
    ['Nu documentezi nimic', 'Data viitoare căutarea pornește de la zero.', 'Trece imediat fotografiile, valorile măsurate și modificările în buletin și pe etichete.'],
    ['Repui sub tensiune fără probă funcțională', 'Un defect rezolvat pe jumătate revine, iar clientul îl observă primul.', 'Înainte de predare: probă funcțională, test diferențial și discuție cu beneficiarul.']
  ],
  plan: [
    ['Punctul de plecare', ['Fotografiază trei lucrări recente și evaluează-le sincer: cum le-ar vedea un client?', 'Deschide proiectul exemplu din aplicație și creează un proiect propriu.', 'Completează cartușul (nume, firmă, adresă).']],
    ['Construiește tabloul standard', ['Reconstruiește ca proiect tabloul tipic al unei case.', 'Alege rândurile și lățimea astfel încât să rămână circa 20 % rezervă.', 'Duplică proiectul ca șablon.']],
    ['Trimite primul PDF', ['Exportă PDF-ul și privește-l critic: se citește totul?', 'Trimite documentația următorului client sau șefului.', 'Notează reacția.']],
    ['Lista de materiale și oferta', ['Cere prețurile pentru lista de materiale la furnizor.', 'Completează producătorul și codurile la aparate.', 'Scrie o ofertă cu planșa tabloului atașată.']],
    ['Etichetare și ordine', ['Dă fiecărui circuit o denumire clară.', 'Compară etichetele din tabloul real cu cele din aplicație.', 'Stabilește-ți propriul standard de etichetare.']],
    ['Verificări și măsurători', ['Repetă rezistența de izolație, continuitatea PE și testul diferențialului conform SR HD 60364-6.', 'Trece valorile într-un buletin propriu.', 'Trimite aparatul de măsură la etalonare, dacă e scadent.']],
    ['Exersează comenzile', ['În simulator, construiește automenținerea, cu și fără defect.', 'Rulează inversorul de sens cu și fără interblocare.', 'Desenează în schemă o comandă reală de la tine din firmă.']],
    ['Depanare după protocol', ['Aplică cei șapte pași la următoarele trei intervenții.', 'La fiecare, notează în două fraze ce a provocat defectul.', 'Completează lista de greșeli cu experiența ta.']],
    ['Audit cu cele 23 de greșeli', ['Treci un tablou propriu prin cele 23 de greșeli.', 'Documentează constatările cu fotografie și soluție.', 'Fă din ele o listă personală de verificare.']],
    ['Comunicarea cu clientul', ['Livrează la fiecare lucrare fotografii înainte/după și PDF-ul.', 'Explică-i clientului pe înțeles ce ai construit.', 'Cere o părere scurtă sau o recomandare.']],
    ['Alege o direcție', ['Hotărăște ce domeniu vrei să dezvolți (wallbox, fotovoltaice, automatizarea clădirii, tablouri de comandă).', 'Creează în aplicație două proiecte exemplu pentru el.', 'Alege un curs sau un instructaj de producător.']],
    ['Ofertează cu încredere', ['Pregătește oferte standard pentru trei lucrări tipice.', 'Evidențiază separat manopera, materialul și documentația.', 'Folosește PDF-ul ca parte fixă a ofertei.']],
    ['Bilanț și următoarele 90 de zile', ['Revezi proiectele din ultimele săptămâni: ce ți-a economisit timp, ce a convins clienții?', 'Notează trei obiective pentru următoarele 90 de zile.', 'Reia planul cu obiective noi.']]
  ],
  farben: [
    ['L1', 'maro', '#7A4A21', 'Faza 1'], ['L2', 'negru', '#1A1A1A', 'Faza 2'], ['L3', 'gri', '#8E939B', 'Faza 3'], ['N', 'albastru', '#2A6FDB', 'Conductor neutru'], ['PE', 'verde-galben', 'url(#sqpe)', 'Conductor de protecție']
  ],
  normen: [
    ['I7-2011', 'Normativ pentru proiectarea, execuția și exploatarea instalațiilor electrice aferente clădirilor (cu modificările în vigoare)'],
    ['SR HD 60364-4-41', 'Protecția împotriva șocurilor electrice (diferențial, condiții de declanșare)'],
    ['SR HD 60364-4-43', 'Protecția la supracurenți a cablurilor și conductoarelor'],
    ['SR HD 60364-4-443 / -5-534', 'Protecția la supratensiuni tranzitorii, SPD'],
    ['SR HD 60364-5-52', 'Sisteme de pozare, curenți admisibili'],
    ['SR HD 60364-5-537', 'Aparate pentru separare și comandă'],
    ['SR HD 60364-6', 'Verificarea inițială: inspecție, măsurători, încercări'],
    ['SR EN 50110-1', 'Exploatarea instalațiilor electrice, reguli de securitate'],
    ['SR EN 61439', 'Ansambluri de aparataj de joasă tensiune (tablouri)'],
    ['SR HD 308 S2', 'Identificarea conductoarelor: maro, negru, gri, albastru, verde-galben']
  ],
  quer: [
    ['6–13 A', '1,5 mm² (circuite de iluminat)'], ['16 A', '2,5 mm² (circuite de prize; verifică pozarea, gruparea și lungimea)'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40–50 A', '10 mm²'], ['63 A', '16 mm²']
  ]
};
