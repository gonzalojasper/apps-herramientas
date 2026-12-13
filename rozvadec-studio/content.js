/* Guía de diagnóstico, errores frecuentes, plan de 90 días y referencias. Consulta la normativa local y las instrucciones del fabricante. */
window.SQC = {
  protokoll: [
    { t: 'Zapiš si závadu', d: 'Než otevřeš rozvodnici, zeptej se, co se stalo. Přesný popis příznaků zkrátí hledání.', pts: ['Co přestalo fungovat: spotřebič, obvod, nebo celá instalace? Od kdy? Stalo se to najednou, nebo postupně?', 'Probíhaly nedávno nějaké práce, byla bouřka, objevila se voda nebo přibyl nový spotřebič?', 'Vypnul jistič nebo proudový chránič? Je na obvodu napětí?', 'Porovnej schéma, seznam materiálu a poslední protokol o měření se skutečnou instalací.'] },
    { t: 'Připrav instalaci pro práci bez napětí', d: 'Na instalaci smí zasahovat jen elektrikář s příslušnou odbornou způsobilostí. Před prací bez napětí uplatni pět zlatých pravidel bezpečnosti.', pts: ['Odpoj všechny zdroje napájení ve všech pólech.', 'Zajisti spínací prvky proti opětovnému zapnutí a označ je.', 'Ověř beznapěťový stav na všech pólech dvoupólovou zkoušečkou. Zkoušečku vyzkoušej před měřením i po něm na známém zdroji.', 'Uzemni a zkratuj tam, kde to instalace vyžaduje.', 'Chraň se před blízkými částmi, které zůstávají pod napětím, a vymez pracovní prostor.'] },
    { t: 'Proveď vizuální kontrolu', d: 'Spousta závad zanechá viditelné stopy ještě před prvním měřením.', pts: ['Hledej změny barvy, spáleniny, zápach z přehřátí a roztavené svorky.', 'Zkontroluj polohu jisticích prvků. Vypnul některý jistič nebo chránič?', 'Hledej povolené svorky, uvolněné vodiče, přimáčknuté kabely nebo škody od hlodavců.', 'Zkontroluj, jestli v rozvodnici není vlhkost, prach nebo hmyz.', 'Ověř, že popisky odpovídají instalaci.'] },
    { t: 'Lokalizuj závadu', d: 'Rozděl trasu na poloviny a zjisti, ve kterém úseku je závada.', pts: ['Sleduj obvod od napájení až po zátěž. Zkontroluj jištění, kabel, ovládací přístroj a spotřebič.', 'Na obvodu bez napětí ho rozpoj uprostřed, třeba v rozbočovací krabici nebo na svorce, a prověř oba úseky.', 'Pokud vypíná chránič, odděl obvody a zkoušej je jeden po druhém, dokud závadu nenajdeš.', 'V ovládacím obvodu zkontroluj zvlášť vstupy, cívku, pomocné kontakty a výstup.'] },
    { t: 'Změř', d: 'Příčinu závady potvrď měřením. Použij vhodný měřicí přístroj. Před každým měřením ho zkontroluj.', pts: ['Napětí: měř mezi L a N, L a PE, N a PE a v trojfázové soustavě i mezi fázemi.', 'Spojitost a odpor měř jen na obvodu bez napětí.', 'Před měřením izolačního odporu odpoj spotřebiče a elektroniku. Zkušební napětí a kritérium vyhovění zvol podle obvodu a souboru ČSN 33 2000 (HD 60364). Platné znění si ověř s revizním technikem.', 'Je-li kabelová trasa dlouhá, ověř impedanci poruchové smyčky a podmínku automatického odpojení.', 'U proudového chrániče změř vybavovací proud a čas a kromě toho stiskni zkušební tlačítko.'] },
    { t: 'Oprav', d: 'Odstraň příčinu závady, ať se neopakuje.', pts: ['Vadnou součást vyměň za kompatibilní s požadovanými parametry.', 'Nikdy nezvyšuj jmenovitý proud jističe jen proto, aby nevypínal.', 'Utáhni svorky momentem, který udává výrobce.', 'Zjisti, odkud závada pochází: přetížení, vlhkost, teplo nebo vibrace.'] },
    { t: 'Otestuj a zdokumentuj', d: 'Než práci ukončíš, opravu ověř.', pts: ['Proveď funkční zkoušku a zopakuj měření na dotčených obvodech.', 'Chránič vyzkoušej tlačítkem i přístrojem. Zapiš nové hodnoty izolačního odporu a spojitosti ochranného vodiče.', 'Aktualizuj schéma a popisky. Ulož si fotky před opravou a po ní.', 'Vyplň protokol o měření a vysvětli odpovědné osobě, co jsi zjistil a co jsi změnil.'] }
  ],
  fehler: [
    ['Začít bez ověření beznapěťového stavu', 'Obvod může být stále pod napětím a způsobit úraz elektrickým proudem.', 'Uplatni pět zlatých pravidel bezpečnosti. Použij dvoupólovou zkoušečku a před měřením i po něm ji vyzkoušej na známém zdroji.'],
    ['Neporovnat schéma se skutečnou instalací', 'Neaktuální schéma tě může zavést na špatný obvod.', 'Ověř místa připojení přímo v instalaci, zapiš si rozdíly a aktualizuj schéma.'],
    ['Opravit jen příznak', 'Když vypínající jistič vyměníš za jistič s vyšším jmenovitým proudem, přetížení tím nevyřešíš.', 'Před změnou jištění ověř průřez vodiče a způsob uložení. Najdi příčinu přetížení.'],
    ['Opakovaně zapínat proudový chránič', 'Opakované zapínání může zakrýt poruchu izolace.', 'Odděl jednotlivé obvody, odpojuj zátěže jednu po druhé a měř izolační odpor.'],
    ['Prohozené střední vodiče mezi skupinami proudových chráničů', 'Pokud mají dva chrániče za sebou společný střední vodič, mohou vypnout oba.', 'Zkontroluj, že každá skupina má vlastní střední vodič. Hledej propojky nebo křížová zapojení na N můstcích.'],
    ['Měřit spojitost pod napětím', 'Naměřená hodnota může být špatně a přístroj se může poškodit nebo způsobit úraz.', 'Před měřením spojitosti nebo odporu odpoj napájení a ověř beznapěťový stav.'],
    ['Měřit izolaci s připojenou elektronikou', 'Přepěťové ochrany, zdroje a měniče mohou zkreslit měření nebo se poškodit.', 'Před zkouškou odpoj zátěže, přepěťovou ochranu a elektroniku.'],
    ['Přehlížet povolené svorky', 'Špatný kontakt se může zahřívat jen tehdy, když jím teče proud.', 'Hledej změny barvy. Utahovací moment ověř bez napětí a oteplení pod zátěží zkontroluj termokamerou.'],
    ['Věřit přístroji bez kontroly', 'Vybitá baterie, poškozený hrot nebo špatný rozsah zkreslí naměřenou hodnotu.', 'Před měřením zkontroluj měřicí hroty a vyzkoušej přístroj na známém zdroji.'],
    ['Udělat několik změn najednou', 'Pak se těžko pozná, která změna závadu vyřešila.', 'Udělej jen jednu změnu, otestuj obvod a výsledek si zapiš, než budeš pokračovat.'],
    ['Nezeptat se odpovědné osoby', 'Můžeš přijít o informace, kdy závada začala a co se dělo předtím.', 'Polož otázky z kroku 1 návodu na hledání závad a odpovědi si zapiš.'],
    ['Zvolit nevhodnou vypínací charakteristiku', 'U dlouhého obvodu nemusí poruchový proud stačit na to, aby jistič s charakteristikou C vypnul včas.', 'Změř impedanci poruchové smyčky, ověř podmínku odpojení a charakteristiku zvol podle zátěže.'],
    ['Neověřit sled fází', 'Motor se může točit opačně, čerpadlo přestane čerpat a ventilátor bude špatně chladit.', 'Před prvním spuštěním ověř sled fází zkoušečkou sledu fází.'],
    ['Připojit na cívku stykače špatné napětí', 'Cívka na 24 V může na 230 V shořet. Cívka na 230 V nemusí na 24 V vůbec sepnout.', 'Porovnej napětí uvedené na cívce s napětím ovládacího obvodu.'],
    ['Zaměnit kontakty NC a NO', 'Nouzové zastavení nebo blokování může přestat fungovat.', 'Zkontroluj schéma a značení přístroje: 13/14 je spínací kontakt NO a 21/22 rozpínací kontakt NC.'],
    ['Nastavit ochranu motoru na maximum', 'Motor může zůstat bez ochrany proti přetížení.', 'Ochranu nastav podle jmenovitého proudu na štítku motoru.'],
    ['Vynechat zkoušku ochranného vodiče', 'Přerušený PE se při běžném provozu nemusí vůbec projevit.', 'Ověř spojitost ochranného vodiče mezi rozvodnicí, přístupnými kovovými částmi a spotřebiči podle souboru ČSN 33 2000 (HD 60364). Pro revize a ověřování platí ČSN 33 2000-6.'],
    ['Nechat ovládací obvod bez vlastního jištění', 'Závada v ovládání může vyřadit celý vývodový obvod.', 'Ovládací obvody jisti zvlášť, ochranou vhodnou pro transformátor nebo napájecí zdroj.'],
    ['Nevyzkoušet tlačítka a nouzové zastavení', 'Nečistoty v kontaktních blocích mohou způsobovat občasné závady.', 'Sepni kontaktní bloky a ověř, jak reagují. Vadné vyměň.'],
    ['Ignorovat úbytek napětí', 'Dlouhý kabel s malým průřezem může způsobovat závady nebo zastavovat zařízení.', 'Změř nebo spočítej úbytek napětí od elektroměru a ověř platný limit podle projektu a souboru ČSN 33 2000 (HD 60364).'],
    ['Smíchat vodiče různých obvodů', 'Chrání-li obvody samostatné chrániče, může je společný střední vodič nečekaně vypínat.', 'Označ vodiče každého obvodu a zkontroluj jejich připojení na N a PE můstcích.'],
    ['Nezdokumentovat zásah', 'Příští hledání závady začne zase od nuly.', 'Hned po zásahu ulož fotky, zapiš měření a aktualizuj popisky.'],
    ['Zapnout bez funkční zkoušky', 'Neúplná oprava může selhat až po předání instalace.', 'Před předáním ověř funkci, vyzkoušej chránič a výsledek projdi s odpovědnou osobou.']
  ],
  plan: [
    ['Zkontroluj, kde právě jsi', ['Vyfoť tři své nedávné zakázky. Co by na nich viděl zákazník?', 'Otevři v aplikaci vzorový projekt a založ si vlastní.', 'Doplň do údajů o projektu své jméno, firmu a adresu.']],
    ['Navrhni bytový rozváděč', ['Zpracuj v projektu rozváděč rodinného domu.', 'Počet a šířku řad zvol tak, aby zbylo zhruba 20 % místa jako rezerva.', 'Duplikuj projekt a používej ho jako šablonu.']],
    ['Pošli své první PDF', ['Exportuj PDF a zkontroluj, že jsou všechny popisky a tabulky čitelné.', 'Dokument přilož k příštímu předání zákazníkovi nebo odpovědné osobě.', 'Zapiš si připomínky, které dostaneš.']],
    ['Připrav seznam materiálu a cenovou nabídku', ['Se seznamem materiálu si vyžádej ceny od dodavatele.', 'Doplň ke každému přístroji výrobce a typové číslo.', 'Připrav cenovou nabídku a přilož pohled na rozvodnici.']],
    ['Označ a uspořádej obvody', ['Každému obvodu dej jasný popisek.', 'Porovnej popisky v rozvodnici s popisky v projektu.', 'Zaveď si jednotný systém značení pro své zakázky.']],
    ['Ověřuj a měř', ['Zopakuj měření izolačního odporu, zkoušku spojitosti PE a zkoušku chrániče podle souboru ČSN 33 2000 (HD 60364). Pro revize a ověřování platí ČSN 33 2000-6.', 'Hodnoty zapiš do protokolu o měření.', 'Když přijde čas, nech přístroj zkalibrovat.']],
    ['Procvič si ovládací obvody', ['Vyzkoušej samodržení v simulátoru stykačů, nejdřív bez závady a potom se závadou.', 'Simuluj reverzaci směru otáčení s blokováním a bez něj.', 'Nakresli schéma ovládacího obvodu z vaší firmy.']],
    ['Používej návod na hledání závad', ['Uplatni sedm kroků při třech nejbližších zásazích.', 'Popiš dvěma větami, co ti pomohlo každou závadu najít.', 'Doplň do seznamu chyby, které najdeš ve své práci.']],
    ['Projdi 23 častých chyb', ['Zkontroluj jeden ze svých rozváděčů podle seznamu 23 chyb.', 'Každé zjištění zdokumentuj fotkou a řešením.', 'Připrav si vlastní kontrolní seznam.']],
    ['Komunikuj se zákazníkem', ['Na každé zakázce předej PDF a fotky před a po.', 'Vysvětli zákazníkovi odvedenou práci jednoduchými slovy.', 'Požádej o krátkou zpětnou vazbu nebo doporučení.']],
    ['Vyber si specializaci', ['Vyber si oblast, například nabíječky elektromobilů, fotovoltaiku, chytrou domácnost nebo ovládací rozváděče.', 'Vytvoř v aplikaci dva vzorové projekty z této oblasti.', 'Vyber si doškolovací kurz nebo školení u výrobce.']],
    ['Předkládej své cenové nabídky', ['Připrav vzorové nabídky na tři běžné zakázky.', 'Rozepiš zvlášť práci, materiál a dokumentaci.', 'Ke každé nabídce přilož PDF.']],
    ['Vyhodnoť pokrok a naplánuj dalších 90 dní', ['Projdi projekty z posledních týdnů. Co ti ušetřilo čas? Co ocenili zákazníci?', 'Stanov si tři cíle na dalších 90 dní.', 'Zopakuj plán s těmito cíli.']]
  ],
  farben: [
    ['L1', 'hnědá', '#7A4A21', 'Fázový vodič 1'], ['L2', 'černá', '#1A1A1A', 'Fázový vodič 2'], ['L3', 'šedá', '#8E939B', 'Fázový vodič 3'], ['N', 'modrá', '#2A6FDB', 'Střední vodič'], ['PE', 'zelenožlutá', 'url(#sqpe)', 'Ochranný vodič']
  ],
  serien: [
    ['ABB S200 / S200M', 'Modulární jističe se jmenovitou vypínací schopností 6 nebo 10 kA.'],
    ['Hager HTN', 'Selektivní hlavní jističe na DIN lištu.'],
    ['Siemens SENTRON 5SV1', 'Proudový chránič s nadproudovou ochranou (RCBO) 1P+N o šířce jednoho modulu.'],
    ['Doepke DFS', 'Proudové chrániče. Typ A, F nebo B vyber podle připojených zařízení.'],
    ['Eaton xPole / FAZ', 'Modulární jističe. Řada FAZ zahrnuje přístroje pro použití, kde je potřeba vyšší vypínací schopnost.'],
    ['Schneider Electric Acti9 iC60', 'Modulární jističe.'],
    ['Legrand DX³', 'Jističe, včetně verzí s 10 kA.']
  ],
  normen: [
    ['ČSN 33 2000', 'Ochrana před úrazem elektrickým proudem, ochrana proudovým chráničem a podmínky odpojení.'],
    ['ČSN 33 2000', 'Ochrana kabelů a vodičů před nadproudy.'],
    ['ČSN 33 2000', 'Ochrana před přechodným přepětím a výběr svodiče přepětí (SPD).'],
    ['ČSN 33 2000', 'Elektrická vedení, způsoby uložení a dovolené zatížení.'],
    ['ČSN 33 2000', 'Přístroje pro odpojování a ovládání.'],
    ['ČSN 33 2000', 'Výchozí revize elektroinstalace: prohlídka, měření a zkoušení.'],
    ['Měřicí přístroje', 'Měřicí a zkušební přístroje pro ověřování ochranných opatření.'],
    ['Bezpečnost práce', 'Uplatni pět zlatých pravidel bezpečnosti. K zásahu potřebuješ příslušnou odbornou způsobilost v elektrotechnice podle nařízení vlády č. 194/2022 Sb.'],
    ['Připojení k síti', 'Připojení a umístění elektroměru domluv s distribuční společností.'],
    ['Rozváděče nízkého napětí', 'Zkontroluj dokumentaci výrobce rozvodnice.'],
    ['Český právní a normový rámec', 'Projekt si nech zkontrolovat elektrikářem s příslušnou odbornou způsobilostí. Platné znění předpisů a norem si ověř s revizním technikem.'],
    ['Normy', 'Soubor ČSN 33 2000 (HD 60364).'],
    ['Způsobilost', 'Nařízení vlády č. 194/2022 Sb. o odborné způsobilosti v elektrotechnice.'],
    ['Chránič 30 mA', 'ČSN 33 2000-4-41 pro ochranu proudovým chráničem 30 mA.'],
    ['Revize', 'ČSN 33 2000-6 pro revize a ověřování.'],
    ['Platné znění', 'Platné znění si ověř s revizním technikem.'],
    ['Potvrzení o absolvování', 'Potvrzení o absolvování není úřední osvědčení.']
  ],
  quer: [
    ['2–16 A', '1,5 mm²'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (16 mm² podle způsobu uložení a dimenzování)']
  ]
};
