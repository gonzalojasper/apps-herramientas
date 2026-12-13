/* Guía de diagnóstico, errores frecuentes, plan de 90 días y referencias. Consulta la normativa local y las instrucciones del fabricante. */
window.SQC = {
  protokoll: [
    { t: 'Jegyezd fel a hibát', d: 'Mielőtt kinyitod az elosztószekrényt, kérdezd meg, mi történt. Ha pontosan ismered a tüneteket, hamarabb megtalálod a hibát.', pts: ['Mi állt le: egy készülék, egy áramkör vagy az egész berendezés? Mióta áll fenn a hiba? Hirtelen vagy fokozatosan jelentkezett?', 'Dolgoztak mostanában a hálózaton? Volt vihar, beázás, vagy került be új készülék?', 'Leoldott a kismegszakító vagy az áram-védőkapcsoló (ÁVK)? Kap feszültséget az áramkör?', 'Vesd össze az egyvonalas kapcsolási rajzot, az anyaglistát és a legutóbbi mérési jegyzőkönyvet a helyszíni állapottal.'] },
    { t: 'Készítsd elő a feszültségmentes munkát', d: 'A villamos berendezésen csak szakképzett villanyszerelő dolgozhat. Munkakezdés előtt tartsd be a feszültségmentesítés öt biztonsági szabályát.', pts: ['Válaszd le az összes betáplálást minden póluson.', 'Rögzítsd a leválasztó eszközöket kikapcsolt állásban, és jelöld őket, hogy senki se kapcsolhassa vissza.', 'Kétpólusú feszültségvizsgálóval ellenőrizd minden póluson a feszültség hiányát. A műszert előtte és utána is próbáld ki ismert feszültségforráson.', 'Földelj és zárj rövidre ott, ahol a berendezés ezt megköveteli.', 'Gondoskodj a közeli, feszültség alatt maradó részek elleni védelemről, és határold el a munkaterületet.'] },
    { t: 'Nézd át a berendezést', d: 'Sok hibának már az első mérés előtt látszik a nyoma.', pts: ['Keress elszíneződést, égésnyomot, égett szagot vagy megolvadt kapcsokat.', 'Nézd meg a védelmi készülékek állását. Leoldott valamelyik kismegszakító vagy ÁVK?', 'Keress laza kapcsokat, kilazult vezetőket, összenyomódott kábeleket vagy rágásnyomokat.', 'Nézd meg, van-e nedvesség, por vagy rovar az elosztószekrényben.', 'Ellenőrizd, hogy a feliratok egyeznek-e a tényleges bekötéssel.'] },
    { t: 'Keresd meg a hibát', d: 'Oszd két részre a nyomvonalat, és derítsd ki, melyik szakaszon van a hiba.', pts: ['Kövesd végig az áramkört a betáplálástól a terhelésig. Nézd át a védelmet, a kábelt, a vezérlőkészüléket és a fogyasztót.', 'Feszültségmentes állapotban bontsd meg az áramkört egy közbenső ponton, például egy kötődoboznál vagy kapocsnál. Ellenőrizd mindkét szakaszt.', 'Ha leold az ÁVK, válaszd le az áramköröket, és ellenőrizd őket egyenként, amíg megtalálod a hibát.', 'A vezérlőáramkörben külön ellenőrizd a bemeneteket, a tekercset, a segédérintkezőket és a kimenetet.'] },
    { t: 'Mérj', d: 'Méréssel igazold a hiba okát. Használj a méréshez megfelelő műszert. Minden mérés előtt ellenőrizd a műszert.', pts: ['Mérj feszültséget L és N, L és PE, valamint N és PE között. Háromfázisú rendszerben a fázisok között is mérj.', 'Folytonosságot és ellenállást csak feszültségmentes áramkörön mérj.', 'Szigetelési ellenállás mérése előtt válaszd le a fogyasztókat és az elektronikus készülékeket. A vizsgálófeszültséget és a megfelelőségi feltételeket az áramkörhöz válaszd meg az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) szerint. Mindig ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.', 'Ha hosszú a kábel nyomvonala, ellenőrizd a hurokimpedanciát és a lekapcsolási feltételt.', 'Az ÁVK-n mérd meg a kioldóáramot és a kioldási időt. Nyomd meg a tesztgombot is.'] },
    { t: 'Javítsd ki a hibát', d: 'Szüntesd meg a hiba okát, hogy ne jöjjön elő újra.', pts: ['A hibás alkatrészt cseréld olyanra, amely kompatibilis és megfelel a szükséges műszaki követelményeknek.', 'A leoldás elkerülésére soha ne válts nagyobb névleges áramú kismegszakítóra.', 'A kapcsokat a gyártó által megadott nyomatékkal húzd meg.', 'Derítsd ki, mi okozta a hibát. Lehet túlterhelés, nedvesség, hő vagy rezgés.'] },
    { t: 'Próbáld ki és dokumentáld', d: 'A munka lezárása előtt ellenőrizd a javítást.', pts: ['Végezz működési próbát, és ismételd meg a méréseket az érintett áramkörökön.', 'Próbáld ki az ÁVK-t a tesztgombbal és műszerrel is. Jegyezd fel a szigetelési ellenállás és a védővezető folytonosságának új mérési eredményeit.', 'Frissítsd az egyvonalas kapcsolási rajzot és a feliratokat. Mentsd el a javítás előtt és után készült fotókat.', 'Töltsd ki a mérési jegyzőkönyvet, és mondd el a felelősnek, milyen hibát találtál és mit változtattál.'] }
  ],
  fehler: [
    ['Munkakezdés a feszültség hiányának ellenőrzése nélkül', 'Az áramkör még feszültség alatt lehet, és áramütést okozhat.', 'Tartsd be a feszültségmentesítés öt biztonsági szabályát. Használj kétpólusú feszültségvizsgálót. A műszert a mérés előtt és után is próbáld ki ismert feszültségforráson.'],
    ['A rajz összevetésének kihagyása', 'Egy elavult rajz alapján könnyen rossz áramkörnél keresheted a hibát.', 'Ellenőrizd a helyszínen a bekötési pontokat. Jegyezd fel az eltéréseket, és frissítsd az egyvonalas kapcsolási rajzot.'],
    ['Csak a tünetet kezeled', 'Ha a folyton leoldó kismegszakítót nagyobb névleges áramúra cseréled, a túlterhelés megmarad.', 'Mielőtt módosítod a védelmet, ellenőrizd a vezető keresztmetszetét és a szerelési módot. Keresd meg a túlterhelés okát.'],
    ['Az ÁVK ismételt visszakapcsolása', 'Az ismételt visszakapcsolás elfedheti a szigetelési hibát.', 'Válaszd le az áramköröket külön-külön. Kösd le a fogyasztókat egyenként, és mérd meg a szigetelési ellenállást.'],
    ['Nullvezetők felcserélése az ÁVK-csoportok között', 'Ha két ÁVK után közös a nullvezető, mindkét ÁVK leoldhat.', 'Ellenőrizd, hogy minden csoportnak saját nullvezetője van-e. Keress áthidalást vagy keresztbekötést a nullasíneken.'],
    ['Folytonosságmérés feszültség alatt', 'Hibás értéket kaphatsz, a műszer megsérülhet, és baleset is történhet.', 'Folytonosság- vagy ellenállásmérés előtt válaszd le a betáplálást, és ellenőrizd a feszültség hiányát.'],
    ['Szigetelésmérés bekötött elektronikával', 'A túlfeszültség-levezetők, a tápegységek és a frekvenciaváltók befolyásolhatják a mérést, vagy károsodhatnak.', 'A vizsgálat előtt válaszd le a fogyasztókat, a túlfeszültség-levezetőt és az elektronikus készülékeket.'],
    ['A laza kapcsok figyelmen kívül hagyása', 'A rossz érintkezés előfordul, hogy csak terhelés alatt melegszik.', 'Keress elszíneződést. Feszültségmentes állapotban ellenőrizd a meghúzási nyomatékot. Terhelés alatt hőkamerával ellenőrizd a melegedést.'],
    ['Mérés a műszer ellenőrzése nélkül', 'A lemerült elem, a sérült mérőcsúcs vagy a rosszul beállított méréshatár hibás eredményt adhat.', 'Mérés előtt nézd át a mérőcsúcsokat, és próbáld ki a műszert ismert feszültségforráson.'],
    ['Több változtatás egyszerre', 'Utólag nehéz kideríteni, melyik változtatás szüntette meg a hibát.', 'Egyszerre csak egy dolgon változtass. Próbáld ki az áramkört, és jegyezd fel az eredményt, mielőtt továbblépsz.'],
    ['A helyszíni felelős kikérdezésének kihagyása', 'Így lemaradhatsz arról, mikor kezdődött a hiba, és mi történt előtte.', 'Tedd fel a hibakeresési útmutató 1. lépésében szereplő kérdéseket, és jegyezd fel a válaszokat.'],
    ['Rossz kioldási jelleggörbe választása', 'Hosszú áramkörön előfordulhat, hogy a hibaáram túl kicsi ahhoz, hogy egy C jelleggörbéjű kismegszakító időben leoldjon.', 'Mérd meg a hurokimpedanciát, ellenőrizd a lekapcsolási feltételt, és a terheléshez válassz jelleggörbét.'],
    ['A fázissorrend ellenőrzésének kihagyása', 'A motor visszafelé foroghat, a szivattyú nem szállít vizet, a ventilátor pedig rosszul hűthet.', 'Első indítás előtt ellenőrizd a fázissorrendet fázissorrend-jelzővel.'],
    ['Rossz feszültség a mágneskapcsoló tekercsén', 'Egy 24 V-os tekercs 230 V-on leéghet. Egy 230 V-os tekercs 24 V-on lehet, hogy nem húz be.', 'Vesd össze a tekercsen feltüntetett feszültséget a vezérlőáramkör feszültségével.'],
    ['Az NC és NO érintkezők összekeverése', 'A vészleállítás vagy a reteszelés működésképtelenné válhat.', 'Ellenőrizd a kapcsolási rajzot és a készülék jelöléseit. A 13/14 záróérintkezőt, a 21/22 nyitóérintkezőt jelöl.'],
    ['A motorvédelem maximumra állítása', 'A motor túlterhelés elleni védelem nélkül maradhat.', 'A védelmet a motor adattábláján megadott névleges áramra állítsd.'],
    ['A védővezető vizsgálatának kihagyása', 'A PE szakadása normál üzemben észrevétlen maradhat.', 'Ellenőrizd a védővezető folytonosságát az elosztószekrény, a hozzáférhető fémrészek és a fogyasztók között az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) szerint. Mindig ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.'],
    ['Vezérlőáramkör külön védelem nélkül', 'A vezérlés hibája az egész kimeneti áramkört érintheti.', 'Adj külön védelmet a vezérlőáramköröknek. A védelmet a transzformátorhoz vagy a tápegységhez válaszd meg.'],
    ['A nyomógombok és a vészleállító próbájának kihagyása', 'Az érintkezőblokkokba került szennyeződés időszakos hibákat okozhat.', 'Működtesd az érintkezőblokkokat, és ellenőrizd, hogy kapcsolnak-e. A hibásakat cseréld ki.'],
    ['A feszültségesés figyelmen kívül hagyása', 'Ha hosszú a kábel és kicsi a keresztmetszete, a berendezések hibásan működhetnek vagy leállhatnak.', 'Mérd meg vagy számítsd ki a feszültségesést a fogyasztásmérőtől. Vesd össze a terv szerinti határértékkel az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) alapján. Ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.'],
    ['Különböző áramkörök vezetékeinek összekeverése', 'Ha külön ÁVK védi az áramköröket, a közös nullvezető miatt váratlanul leoldhatnak.', 'Azonosítsd az áramkörök vezetőit, és ellenőrizd a bekötésüket az N- és a PE-sínen.'],
    ['A beavatkozás dokumentálásának kihagyása', 'A következő hibakeresést elölről kell kezdeni.', 'Amint végeztél, mentsd el a fotókat, írd fel a mérési eredményeket, és frissítsd a feliratokat.'],
    ['Visszakapcsolás működési próba nélkül', 'Ha félbemarad a javítás, az átadás után is előjöhet a hiba.', 'Átadás előtt ellenőrizd a működést, próbáld ki az ÁVK-t, és nézd át az eredményt a felelőssel.']
  ],
  plan: [
    ['Mérd fel, hol tartasz', ['Fotózd le három friss munkádat. Mit látna rajtuk az ügyfél?', 'Nyisd meg a mintaprojektet az appban, és hozz létre egy sajátot.', 'Írd be a projektadatokhoz a nevedet, a céged nevét és a címedet.']],
    ['Tervezz lakáselosztót', ['Rajzold meg egy családi ház elosztótábláját egy projektben.', 'Úgy válaszd meg a sorok számát és szélességét, hogy nagyjából 20% hely maradjon tartaléknak.', 'Másold le a projektet, és használd sablonként.']],
    ['Küldd el az első PDF-et', ['Exportáld a PDF-et, és nézd meg, hogy minden felirat és táblázat olvasható-e.', 'A következő átadáskor mellékeld a dokumentumot az ügyfélnek vagy a felelősnek.', 'Írd fel a visszajelzéseket.']],
    ['Készíts anyaglistát és árajánlatot', ['Az anyaglista alapján kérj árakat a forgalmazótól.', 'Add meg minden készülék gyártóját és cikkszámát.', 'Készíts árajánlatot, és mellékeld az elosztószekrény nézetét.']],
    ['Jelöld és rendezd az áramköröket', ['Adj minden áramkörnek egyértelmű nevet, és címkézd fel.', 'Vesd össze az elosztószekrény feliratait a tervben szereplőkkel.', 'Találj ki egységes jelölést a munkáidhoz.']],
    ['Ellenőrizz és mérj', ['Ismételd meg a szigetelésiellenállás-mérést, a PE folytonosságának ellenőrzését és az ÁVK vizsgálatát az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) alapján. Ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.', 'Írd be az értékeket a mérési jegyzőkönyvbe.', 'Kalibráltasd a műszert, amikor esedékes.']],
    ['Gyakorolj vezérlőáramkörökkel', ['Próbáld ki az öntartást a mágneskapcsoló-szimulátorban, először hiba nélkül, aztán hibával.', 'Szimuláld a forgásirányváltást reteszeléssel és reteszelés nélkül.', 'Rajzold meg a cégednél használt egyik vezérlőáramkör kapcsolási rajzát.']],
    ['Használd a hibakeresési útmutatót', ['A következő három hibakeresésnél menj végig a hét lépésen.', 'Írd le két mondatban, mi segített megtalálni az egyes hibákat.', 'Írd hozzá a listához a munka közben talált hibákat.']],
    ['Nézd át a 23 gyakori hibát', ['Ellenőrizd az egyik elosztódat a 23 hibát felsoroló lista alapján.', 'Fotózz le minden hibát, és írd mellé a megoldást.', 'Készíts saját ellenőrzőlistát.']],
    ['Egyeztess az ügyféllel', ['Minden munkánál add át a PDF-et és az előtte-utána fotókat.', 'Mondd el az ügyfélnek egyszerűen, mit csináltál.', 'Kérj rövid visszajelzést vagy ajánlást.']],
    ['Válassz szakterületet', ['Válassz szakterületet, például villanyautó-töltőket, napelemes rendszereket, okosotthonokat vagy vezérlőszekrényeket.', 'Készíts két mintaprojektet az appban a választott szakterülethez.', 'Válassz szakmai továbbképzést vagy gyártói oktatást.']],
    ['Mutasd be az árajánlataidat', ['Készíts mintaárajánlatot három gyakori munkára.', 'Tüntesd fel külön a munkadíjat, az anyagköltséget és a dokumentáció díját.', 'Minden árajánlathoz mellékeld a PDF-et.']],
    ['Nézd át, hol tartasz, és tervezd meg a következő 90 napot', ['Nézd át az elmúlt hetek projektjeit. Mivel spóroltál időt? Mit értékeltek az ügyfelek?', 'Tűzz ki három célt a következő 90 napra.', 'Menj végig újra a terven ezekkel a célokkal.']]
  ],
  farben: [
    ['L1', 'barna', '#7A4A21', '1. fázisvezető'], ['L2', 'fekete', '#1A1A1A', '2. fázisvezető'], ['L3', 'szürke', '#8E939B', '3. fázisvezető'], ['N', 'kék', '#2A6FDB', 'Nullvezető'], ['PE', 'zöld-sárga', 'url(#sqpe)', 'Védővezető']
  ],
  serien: [
    ['ABB S200 / S200M', 'Moduláris kismegszakítók 6 vagy 10 kA névleges zárlati megszakítóképességgel.'],
    ['Hager HTN', 'DIN-kalapsínre szerelhető szelektív főmegszakítók.'],
    ['Siemens SENTRON 5SV1', 'Egymodulos 1P+N kombinált kismegszakító (RCBO).'],
    ['Doepke DFS', 'Áram-védőkapcsolók. A csatlakoztatott készülékek alapján válassz A, F vagy B típust.'],
    ['Eaton xPole / FAZ', 'Moduláris kismegszakítók. A FAZ sorozatban nagyobb megszakítóképességű kiviteleket is találsz.'],
    ['Schneider Electric Acti9 iC60', 'Moduláris kismegszakítók.'],
    ['Legrand DX³', 'Kismegszakítók, 10 kA-es kivitelben is.']
  ],
  normen: [
    ['MSZ HD 60364', 'Áramütés elleni védelem, áram-védőkapcsolós védelem és a lekapcsolás feltételei.'],
    ['MSZ HD 60364', 'Kábelek és vezetékek túláramvédelme.'],
    ['MSZ HD 60364', 'Védelem tranziens túlfeszültségek ellen és a túlfeszültség-levezető (SPD) kiválasztása.'],
    ['MSZ HD 60364', 'Vezetékrendszerek, szerelési módok és a vezetékek áramterhelhetősége.'],
    ['MSZ HD 60364', 'Leválasztó- és vezérlőkészülékek.'],
    ['MSZ HD 60364', 'A villamos berendezés első ellenőrzése szemrevételezéssel, mérésekkel és próbákkal.'],
    ['Mérőműszerek', 'Mérő- és vizsgálóműszerek a villamos védelmi intézkedések ellenőrzéséhez.'],
    ['Biztonságos munkavégzés', 'Tartsd be a villamos munkavégzés öt biztonsági szabályát. A munkához legyen meg a szükséges képesítésed vagy érvényes jogosultságod.'],
    ['Hálózati csatlakozás', 'Egyeztesd a csatlakozást és a fogyasztásmérő helyét az elosztói engedélyessel.'],
    ['Kisfeszültségű elosztótáblák', 'Ellenőrizd az elosztótábla gyártói dokumentációját.'],
    ['Magyar szabványok és előírások', 'Nézesd át a tervet az MSZ HD 60364 szabványsorozat és a 40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ) alapján. Ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.'],
    ['Szabványsorozat', 'MSZ HD 60364 szabványsorozat.'],
    ['Rendelet', '40/2017. (XII. 4.) NGM rendelet (Villamos Műszaki Biztonsági Szabályzat, VMBSZ).'],
    ['Hálózat', '230/400 V-os hálózat.'],
    ['Tervellenőrzés', 'Kérj meg egy szakképzett villanyszerelőt, hogy nézze át a tervedet.'],
    ['Hatályos kiadás', 'Ellenőrizd a hatályos kiadást szakképzett villanyszerelővel.'],
    ['Elvégzési igazolás', 'Az elvégzési igazolás nem hivatalos tanúsítvány.']
  ],
  quer: [
    ['2–16 A', '1,5 mm²'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (16 mm² a szerelési mód és a méretezés függvényében)']
  ]
};
