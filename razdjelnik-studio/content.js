/* Sadržaj bonus dijelova (Kompas kvarova, 23 zamke, Plan od 90 dana, Podsjetnik). Tehničke tvrdnje su orijentacija; obvezujuće su norme i podaci proizvođača. Norme: Tehnički propis za niskonaponske električne instalacije (NN 5/10) i serija HRN HD 60364. */
window.SQC = {
  protokoll: [
    { t: 'Prijem kvara', d: 'Prvo mirno pitaj, tek onda otvori razdjelnik. Što je opis kvara točniji, to je potraga kraća.', pts: ['Što ispada (jedan uređaj, jedan krug, sve)? Od kada, naglo ili postupno?', 'Je li bilo okidača: preuređenje, nevrijeme, voda, novi uređaj?', 'Reagira li zaštitni uređaj (automatski osigurač, FID sklopka) ili jednostavno nema napona?', 'Uzmi shemu, popis dijelova i zadnji zapisnik o ispitivanju; usporedi ih s instalacijom.'] },
    { t: 'Osiguraj sigurnost', d: 'Na instalaciji rade samo ovlašteni električari. Pet pravila sigurnosti vrijede prije svakog rada na dijelovima bez napona.', pts: ['Isključi napajanje (odvoji sve polove).', 'Osiguraj od ponovnog uključenja (lokot, natpis).', 'Utvrdi odsutnost napona na svim polovima (dvopolni ispitivač napona; prije i poslije provjeri na poznatom izvoru).', 'Uzemlji i kratko spoji gdje to instalacija traži.', 'Susjedne dijelove pod naponom pokrij ili ogradi.'] },
    { t: 'Vizualni pregled', d: 'Mnogo se kvarova vidi prije nego što išta izmjeriš.', pts: ['Promjene boje, tragovi paljenja, miris po spaljenom, otopljene stezaljke.', 'Položaj zaštitnih uređaja: jesu li automatski osigurač i FID sklopka u položaju okidanja?', 'Labave stezaljke, otpušteni vodiči, mjesta prignječenja, oštećenja od glodavaca.', 'Vlaga, prašina, kukci u ormariću.', 'Podudara li se označavanje s instalacijom?'] },
    { t: 'Sužavanje', d: 'Raspolovi umjesto pogađanja: uvijek provjeri polovicu dionice u kojoj kvar mora biti.', pts: ['Radi od zaštitnog uređaja prema trošilu: napajanje, zaštitni uređaj, vod, sklopni uređaj, trošilo.', 'Krug prekini na sredini (razvodna kutija, stezaljka) i provjeri obje polovice.', 'Kad okida FID sklopka: uključuj krugove jedan po jedan dok ne okine ponovno.', 'Upravljanja: ulaze, zavojnicu, pomoćne kontakte i izlaz procjenjuj odvojeno.'] },
    { t: 'Mjerenje', d: 'Mjerenje odlučuje, ne pretpostavka. Mjerni uređaji prema HRN EN 61557, a prije svakog mjerenja provjeri da radi.', pts: ['Napon: L–N, L–PE, N–PE, a kod trofaznog i L–L.', 'Neprekinutost i otpor mjeri samo u beznaponskom stanju.', 'Otpor izolacije s 500 V DC (nazivni napon do 500 V), prethodno odspoji trošila i elektroniku. Orijentacijska vrijednost prema HRN HD 60364-6: najmanje 1 MΩ.', 'Impedanciju petlje kvara i uvjet isključenja mjeri kad sumnjaš na predugačke vodove.', 'FID sklopka: izmjeri struju i vrijeme okidanja, ne samo pritisni tipku za ispitivanje.'] },
    { t: 'Otklanjanje', d: 'Otkloni uzrok, ne simptom.', pts: ['Neispravan dio zamijeni istovrijednim ili boljim (isti podaci).', 'Nikad ne povećavaj nazivnu struju automatskog osigurača da bi zaobišao okidanje.', 'Stezaljke zategni propisanim momentom.', 'Razjasni zašto je došlo do kvara (preopterećenje, vlaga, toplina, vibracije) da se ne vrati.'] },
    { t: 'Ispitivanje i dokumentiranje', d: 'Posao je gotov tek nakon ispitivanja.', pts: ['Funkcionalna proba i ponovljeno mjerenje zahvaćenih krugova.', 'Ispitivanje FID sklopke (tipka i mjerenje), ponovno zabilježi otpor izolacije i vrijednosti zaštitnog vodiča.', 'Ažuriraj shemu i označavanje; fotografije prije i poslije.', 'Ispuni zapisnik o ispitivanju i objasni korisniku što je pronađeno i promijenjeno.'] }
  ],
  fehler: [
    ['Početi bez provjere napona', 'Najčešća i najopasnija greška.', 'Poštuj pet pravila sigurnosti, koristi dvopolni ispitivač napona i provjeri ga prije i poslije mjerenja na poznatom izvoru.'],
    ['Shemu ne usporediti s instalacijom', 'Sheme su često zastarjele; tražiš na krivom mjestu.', 'Na licu mjesta napravi nasumične provjere, označi odstupanja u shemi i poslije je ažuriraj.'],
    ['Otkloniti samo simptom', 'Automatski osigurač okida pa se ugradi veći.', 'Nikad ne povećavaj nazivnu struju bez provjere presjeka vodiča i načina polaganja. Traži uzrok preopterećenja.'],
    ['FID sklopku stalno ponovno uključivati', 'Ponavljano uključivanje skriva pravi kvar izolacije.', 'Isključuj krugove jedan po jedan, mjeri izolaciju, trošila izvlači jedno po jedno.'],
    ['Zamijenjen neutralni vodič između FID krugova', 'Zajednički N iza dvije FID sklopke uzrokuje okidanje obje.', 'Svaki FID krug ima svoj N. Traži premosnice i zamjene na N-sabirnici.'],
    ['Mjeriti neprekinutost pod naponom', 'Pogrešne vrijednosti, u najgorem slučaju oštećen uređaj ili nesreća.', 'Neprekinutost i otpor mjeri samo isključeno i bez napona.'],
    ['Mjeriti izolaciju s priključenom elektronikom', 'Odvodnici prenapona, napajanja i prigušivači svjetla iskrive rezultat ili se oštete.', 'Odspoji trošila, odvoji SPD i elektroniku, tek onda mjeri.'],
    ['Previdjeti labave stezaljke', 'Loš kontakt se zagrijava, a opaža se tek pod opterećenjem.', 'Provjeri moment zatezanja, traži promjene boje, pod opterećenjem provjeri termokamerom.'],
    ['Slijepo vjerovati mjernom uređaju', 'Prazna baterija, neispravni mjerni kabeli, pogrešno područje.', 'Prije mjerenja usporedi na poznatom izvoru i provjeri mjerne kabele.'],
    ['Više izmjena odjednom', 'Poslije nitko ne zna što je pomoglo.', 'Jedna izmjena, jedan test, zabilježi rezultat, pa sljedeća.'],
    ['Ne pitati korisnika', 'Najbolja informacija (od kada, nakon čega) ostaje neiskorištena.', 'Uvijek postavi pitanja iz 1. koraka Kompasa kvarova i zapiši odgovore.'],
    ['Pogrešna karakteristika okidanja', 'Automatski osigurač C na dugom vodu u slučaju kvara isključuje prekasno.', 'Izmjeri impedanciju petlje i dokaži uvjet isključenja; karakteristiku odaberi prema trošilu.'],
    ['Nije provjeren redoslijed faza', 'Motor se vrti unatrag, pumpa ne tlači, ventilator slabo hladi.', 'Provjeri redoslijed faza ispitivačem prije prvog pokretanja motora.'],
    ['Pogrešan napon zavojnice kontaktora', 'Kontaktor od 24 V na 230 V pregori; kontaktor od 230 V na 24 V ne privuče.', 'Napon zavojnice na uređaju usporedi s naponom upravljanja.'],
    ['Zamijenjeni radni i mirni kontakt', 'Sklop radi naopako: nužno zaustavljanje ne djeluje, blokada nedostaje.', 'Pazi na oznake: 13/14 radni, 21/22 mirni. Usporedi u shemi i na uređaju.'],
    ['Motorna zaštita namještena na najveću vrijednost', 'Motor više nije zaštićen.', 'Namjesti na nazivnu struju s natpisne pločice, ne na kraj ljestvice.'],
    ['Zaštitni vodič nije izmjeren', 'Prekinut PE se u normalnom radu ne primjećuje.', 'Izmjeri vezu zaštitnog vodiča između ormarića, kućišta i trošila (niska vrijednost, prema HRN HD 60364-6).'],
    ['Upravljački krug bez vlastite zaštite', 'Kvar u upravljačkom krugu inače pogađa cijeli izvod.', 'Upravljačke krugove zaštiti zasebno (upravljački transformator, napajanje, odgovarajući automatski osigurač).'],
    ['Tipkala i nužno zaustavljanje nisu izmjereni', 'Prljavi kontaktni blokovi daju slučajne kvarove.', 'Aktiviraj kontaktne blokove i izmjeri neprekinutost; kod sumnje zamijeni.'],
    ['Zanemaren pad napona', 'Dugi vodovi s premalim presjekom: uređaji loše rade ili isključuju.', 'Izmjeri ili izračunaj pad napona; orijentacijski ukupni pad napona na instalaciji ne bi smio prelaziti oko 4 % (HRN HD 60364-5-52, informativni dodatak).'],
    ['Miješanje strujnih krugova', 'Dva kruga dijele N ili PE u jednom vodu; FID okida bez razloga.', 'Svaki krug ima vlastiti set vodiča, uredno odvojen na N- i PE-sabirnici.'],
    ['Ništa nije dokumentirano', 'Sljedeći put potraga počinje od nule.', 'Fotografije, izmjerene vrijednosti i izmjene odmah unesi u zapisnik i oznake.'],
    ['Ponovno uključenje bez funkcionalnog testa', 'Pola kvara se vrati, a klijent to primijeti prvi.', 'Prije predaje obavi funkcionalni test, test FID sklopke i dogovor s korisnikom.']
  ],
  plan: [
    ['Inventura', ['Fotografiraj tri svoja zadnja posla i iskreno ih ocijeni: kako bi ih vidio klijent?', 'Otvori primjer projekta u aplikaciji i napravi vlastiti projekt.', 'Ispuni svoje zaglavlje (ime, tvrtka, adresa).']],
    ['Izradi standardni razdjelnik', ['Rekreiraj tipični razdjelnik obiteljske kuće kao projekt.', 'Odaberi redove i širinu tako da ostane oko 20 % rezerve.', 'Dupliciraj projekt kao predložak.']],
    ['Pošalji prvi PDF', ['Izvezi PDF i kritički ga pogledaj: je li sve čitljivo?', 'Priloži dokument sljedećem klijentu ili šefu.', 'Zabilježi povratnu informaciju.']],
    ['Popis dijelova i ponuda', ['Iz popisa dijelova zatraži cijene kod veletrgovca.', 'Upiši proizvođača i šifre u uređaje.', 'Napiši ponudu s priloženom shemom ormarića.']],
    ['Označavanje i red', ['Svim strujnim krugovima daj jasne nazive.', 'Označavanje u stvarnom ormariću usporedi s aplikacijom.', 'Utvrdi vlastiti standard označavanja.']],
    ['Ispitivanje i mjerenje', ['Ponovi otpor izolacije, zaštitni vodič i ispitivanje FID sklopke prema HRN HD 60364-6.', 'Izmjerene vrijednosti upiši u vlastiti zapisnik.', 'Mjerni uređaj daj na umjeravanje ako je rok.']],
    ['Vježbaj upravljanje', ['U simulatoru kontaktora složi samodržanje, bez kvara i s kvarom.', 'Odigraj promjenu smjera vrtnje s blokadom i bez nje.', 'Nacrtaj pravo upravljanje iz svoje tvrtke u shemi.']],
    ['Traženje kvara s Kompasom kvarova', ['Primijeni sedam koraka na sljedeća tri izlaska.', 'Za svaki izlazak u dvije rečenice zapiši što je bilo odlučujuće.', 'Dopuni popis zamki vlastitim iskustvima.']],
    ['23 zamke kao audit', ['Pregledaj vlastiti razdjelnik prema 23 zamke.', 'Nalaze dokumentiraj fotografijom i rješenjem.', 'Od toga napravi osobnu kontrolnu listu.']],
    ['Komunikacija s klijentom', ['Uz svaki posao priloži fotografije prije/poslije i PDF.', 'Klijentu jednostavnim riječima objasni što si izgradio.', 'Zamoli za kratku povratnu informaciju ili preporuku.']],
    ['Odaberi težište', ['Odluči koje područje želiš razviti (punionica, fotonaponski sustav, automatika zgrade, izrada upravljanja).', 'Napravi dva primjera projekta u aplikaciji za to područje.', 'Odaberi dodatnu izobrazbu ili školovanje kod proizvođača.']],
    ['Samouvjereno daj ponude', ['Pripremi standardne ponude za tri tipična posla.', 'Posebno iskaži rad, materijal i dokumentaciju.', 'Svoj PDF učini stalnim dijelom ponude.']],
    ['Osvrt i sljedećih 90 dana', ['Pregledaj sve projekte zadnjih tjedana: što je uštedjelo vrijeme, što je uvjerilo klijente?', 'Zapiši tri cilja za sljedećih 90 dana.', 'Plan započni iznova s novim ciljevima.']]
  ],
  farben: [
    ['L1', 'smeđa', '#7A4A21', 'Fazni vodič 1'], ['L2', 'crna', '#1A1A1A', 'Fazni vodič 2'], ['L3', 'siva', '#8E939B', 'Fazni vodič 3'], ['N', 'plava', '#2A6FDB', 'Neutralni vodič'], ['PE', 'zeleno-žuta', 'url(#sqpe)', 'Zaštitni vodič']
  ],
  normen: [
    ['Tehnički propis za niskonaponske električne instalacije (NN 5/10)', 'Temeljni hrvatski propis za niskonaponske instalacije; upućuje na norme HRN HD 60364'],
    ['HRN HD 60364-4-41', 'Zaštita od električnog udara (FID sklopke, uvjeti isključenja)'],
    ['HRN HD 60364-4-43', 'Zaštita vodova od nadstruja'],
    ['HRN HD 60364-4-44 / -5-53', 'Zaštita od prenapona, odvodnici prenapona (SPD)'],
    ['HRN HD 60364-5-52', 'Sustavi ožičenja, strujna opteretivost, pad napona'],
    ['HRN HD 60364-5-53', 'Uređaji za rastavljanje i sklapanje'],
    ['HRN HD 60364-6', 'Prvo ispitivanje: pregled, mjerenje, ispitivanje'],
    ['HRN EN 50110-1', 'Rad na električnim instalacijama, pet pravila sigurnosti'],
    ['HRN EN 61439', 'Niskonaponski sklopni blokovi (razdjelnici, ormari)'],
    ['HRN EN 61557', 'Mjerni uređaji za ispitivanje zaštitnih mjera']
  ],
  quer: [
    ['6–13 A', '1,5 mm²'], ['16 A', '2,5 mm²'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (pri povoljnom načinu polaganja 16 mm²)']
  ]
};
