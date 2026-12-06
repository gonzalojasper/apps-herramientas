/* Obsah bonusových častí (Kompas porúch, 23 pascí, 90-dňový plán, Tabuľky). Technické tvrdenia sú orientačné; záväzné sú normy a údaje výrobcu. */
window.SQC = {
  protokoll: [
    { t: 'Zaznamenaj poruchu', d: 'Najprv sa pokojne opýtaj, až potom otvor rozvádzač. Čím presnejší popis poruchy, tým kratšie hľadanie.', pts: ['Čo vypadlo (jeden spotrebič, jeden obvod, všetko)? Odkedy, náhle alebo postupne?', 'Bol nejaký spúšťač: prestavba, búrka, voda, nový spotrebič?', 'Vypína ochranný prístroj (istič, chránič), alebo jednoducho nie je napätie?', 'Zober schému, zoznam materiálu a posledný revízny protokol; porovnaj ich so zariadením.'] },
    { t: 'Zabezpeč bezpečnosť', d: 'Na zariadení pracuje len elektrikár s odbornou spôsobilosťou. Päť bezpečnostných pravidiel platí pred každou prácou na častiach bez napätia.', pts: ['Odpoj od siete (všetky póly).', 'Zabezpeč proti opätovnému zapnutiu (zámok, štítok).', 'Over beznapäťový stav na všetkých póloch (dvojpólová skúšačka napätia, pred meraním aj po ňom ju skús na známom zdroji).', 'Uzemni a spoj nakrátko tam, kde to zariadenie vyžaduje.', 'Susedné časti pod napätím zakry alebo ohraď.'] },
    { t: 'Zraková kontrola', d: 'Veľa porúch uvidíš skôr, ako začneš merať.', pts: ['Zafarbenie, stopy po spálení, zápach po spálenine, roztavené svorky.', 'Poloha ochranných prístrojov: istič a chránič vo vypnutej polohe?', 'Uvoľnené svorky, uvoľnené vodiče, miesta stlačenia, poškodenie hlodavcami.', 'Vlhkosť, prach, hmyz v rozvádzači.', 'Zodpovedá popis zariadeniu?'] },
    { t: 'Zúženie hľadania', d: 'Polovič, nehádaj: vždy skontroluj tú polovicu trasy, v ktorej musí byť chyba.', pts: ['Postupuj od ochranného prístroja k záťaži: napájanie, ochranný prístroj, vedenie, spínací prístroj, spotrebič.', 'Obvod v strede (odbočná krabica, svorka) rozpoj a skontroluj obe polovice.', 'Pri vypnutí chrániča: zapínaj obvody po jednom, kým chránič znova nevypne.', 'Riadenia: vstupy, cievku, pomocné kontakty a výstup posudzuj osobitne.'] },
    { t: 'Meranie', d: 'Meranie rozhoduje, nie domnienka. Merače podľa platných STN, pred každým meraním skontroluj ich funkciu.', pts: ['Napätie: L–N, L–PE, N–PE, pri trojfázovom aj L–L.', 'Spojitosť a odpor len v beznapäťovom stave.', 'Izolačný odpor pri 500 V DC (menovité napätie do 500 V), spotrebiče a elektroniku vopred odpoj. Orientačná hodnota: najmenej 1 MΩ.', 'Impedancia slučky a podmienka odpojenia pri podozrení na príliš dlhé vedenia.', 'Chránič: zmeraj vybavovací prúd a čas, nielen stlač skúšobné tlačidlo.'] },
    { t: 'Odstránenie', d: 'Odstráň príčinu, nie príznak.', pts: ['Chybný prvok nahraď rovnocenným alebo lepším (rovnaké parametre).', 'Nikdy nezvyšuj menovitý prúd ističa, aby si sa vyhol vypínaniu.', 'Svorky doťahuj predpísaným momentom.', 'Zisti príčinu poruchy (preťaženie, vlhkosť, teplo, vibrácie), aby sa nevrátila.'] },
    { t: 'Skontroluj a zdokumentuj', d: 'Práca je hotová až po teste.', pts: ['Funkčná skúška a opakované meranie dotknutých obvodov.', 'Kontrola chrániča (tlačidlo aj meranie), znova zapíš hodnoty izolácie a ochranného vodiča.', 'Aktualizuj schému a popisy; fotky pred a po.', 'Vyplň protokol a vysvetli prevádzkovateľovi, čo sa našlo a čo sa zmenilo.'] }
  ],
  fehler: [
    ['Začať bez skúšky napätia', 'Najčastejšia a najnebezpečnejšia chyba.', 'Dodrž päť bezpečnostných pravidiel, použi dvojpólovú skúšačku napätia a pred meraním aj po ňom ju vyskúšaj na známom zdroji.'],
    ['Neporovnať schému so zariadením', 'Schémy sú často zastarané a hľadáš na zlom mieste.', 'Na mieste urob vzorkovú kontrolu, odchýlky označ v schéme a potom ju aktualizuj.'],
    ['Odstrániť len príznak', 'Istič vypína, tak sa osadí väčší.', 'Menovitý prúd nikdy nezvyšuj bez kontroly prierezu vodiča a spôsobu uloženia. Hľadaj príčinu preťaženia.'],
    ['Stále znova zapínať chránič', 'Opakované zapínanie skrýva skutočnú poruchu izolácie.', 'Vypínaj obvody po jednom, zmeraj izoláciu, spotrebiče odpájaj po jednom.'],
    ['Zamenený nulový vodič medzi obvodmi chráničov', 'Spoločný N za dvoma chráničmi spôsobí vypnutie oboch.', 'Každý obvod chrániča má vlastný N. Hľadaj mostíky a zámeny na N svorkovnici.'],
    ['Meranie spojitosti pod napätím', 'Nesprávne hodnoty, v horšom prípade pokazený merač alebo úraz.', 'Spojitosť a odpor merať len po odpojení a v beznapäťovom stave.'],
    ['Meranie izolácie s pripojenou elektronikou', 'Prepäťová ochrana, zdroje a stmievače skreslia výsledok alebo sa zničia.', 'Spotrebiče odpoj, SPD a elektroniku oddeľ, až potom merať.'],
    ['Prehliadnuté uvoľnené svorky', 'Zlý kontakt sa zahrieva a prejaví sa až pod záťažou.', 'Skontroluj moment doťahovania, hľadaj zafarbenie, pod záťažou kontroluj termokamerou.'],
    ['Slepá dôvera v merač', 'Vybitá batéria, chybné meracie vodiče, zlý rozsah.', 'Pred meraním over na známom zdroji a skontroluj meracie vodiče.'],
    ['Viac zmien naraz', 'Potom nikto nevie, čo pomohlo.', 'Jedna zmena, jeden test, zapíš výsledok, až potom ďalšia.'],
    ['Nespýtať sa prevádzkovateľa', 'Najlepšia informácia (odkedy, po čom) ostane nevyužitá.', 'Otázky z kroku 1 Kompasu porúch vždy polož a zapíš.'],
    ['Nesprávna vypínacia charakteristika', 'Istič C na dlhom vedení vypne pri poruche neskoro.', 'Zmeraj impedanciu slučky a preukáž podmienku odpojenia; charakteristiku vyber podľa záťaže.'],
    ['Nekontrolované točivé pole', 'Motor sa točí opačne, čerpadlo nečerpá, ventilátor zle chladí.', 'Pred prvým spustením motora skontroluj sled fáz indikátorom točivého poľa.'],
    ['Zlé napätie cievky stykača', 'Stykač 24 V na 230 V zhorí; stykač 230 V na 24 V nepritiahne.', 'Napätie cievky na prístroji porovnaj s riadiacim napätím.'],
    ['Zamenený spínací a rozpínací kontakt', 'Zapojenie funguje opačne: núdzové zastavenie nepôsobí, blokovanie chýba.', 'Dodržuj označenie: 13/14 spínací, 21/22 rozpínací. Skontroluj v schéme aj na prístroji.'],
    ['Motorový istič nastavený na maximum', 'Motor už nie je chránený.', 'Nastav na menovitý prúd zo štítka, nie na koniec stupnice.'],
    ['Nezmeraný ochranný vodič', 'Prerušený PE sa v bežnej prevádzke neprejaví.', 'Zmeraj spojenie ochranného vodiča medzi rozvádzačom, skriňou a spotrebičmi (nízky odpor).'],
    ['Riadiaci obvod bez vlastného istenia', 'Chyba v riadiacom obvode inak zasiahne celý vývod.', 'Riadiace obvody istí samostatne (riadiaci transformátor, zdroj, vhodný istič).'],
    ['Tlačidlá a núdzové zastavenie bez prezváňania', 'Znečistené kontaktné bloky spôsobujú náhodné chyby.', 'Kontaktné bloky stlač a prezvoň, pri podozrení vymeň.'],
    ['Ignorovaný pokles napätia', 'Dlhé vedenia s malým prierezom: spotrebiče zle bežia alebo vypínajú.', 'Pokles napätia zmeraj alebo vypočítaj a porovnaj s hodnotou z projektu.'],
    ['Miešanie obvodov', 'Dva obvody zdieľajú N alebo PE v jednom kábli; chránič vypína bez dôvodu.', 'Pre každý obvod vlastná sada vodičov, čisté oddelenie na N a PE svorkovnici.'],
    ['Nič nezdokumentované', 'Pri ďalšej poruche začína hľadanie od nuly.', 'Fotky, namerané hodnoty a zmeny hneď zapíš do protokolu a do popisov.'],
    ['Zapnutie bez funkčného testu', 'Polovica chyby sa vráti a zákazník si ju všimne prvý.', 'Pred odovzdaním funkčný test, test chrániča a rozhovor s prevádzkovateľom.']
  ],
  plan: [
    ['Zhodnotenie stavu', ['Odfoť tri svoje posledné práce a úprimne ich posúď: ako by ich videl zákazník?', 'Otvor ukážkový projekt v aplikácii a založ vlastný projekt.', 'Vyplň si popisové pole (meno, firma, adresa).']],
    ['Štandardný rozvádzač', ['Vytvor typický rozvádzač rodinného domu ako projekt.', 'Rady a šírku zvoľ tak, aby ostala približne 20 % rezerva.', 'Projekt zduplikuj ako vzor.']],
    ['Prvé PDF odoslať', ['Exportuj PDF a kriticky si ho pozri: je všetko čitateľné?', 'Pošli podklad ďalšiemu zákazníkovi alebo šéfovi.', 'Zapíš si reakciu.']],
    ['Zoznam materiálu a ponuka', ['Zo zoznamu materiálu zisti ceny u veľkoobchodu.', 'Doplň výrobcov a objednávacie čísla do prístrojov.', 'Napíš cenovú ponuku s priloženou schémou rozvádzača.']],
    ['Popisy a poriadok', ['Všetky obvody opatri jasným označením.', 'Popisy v skutočnom rozvádzači porovnaj s aplikáciou.', 'Stanov si vlastný štandard popisovania.']],
    ['Kontrolovať a merať', ['Zopakuj meranie izolačného odporu, ochranného vodiča a skúšku chrániča podľa platných STN.', 'Namerané hodnoty zapíš do vlastného protokolu.', 'Daj kalibrovať merač, ak je to potrebné.']],
    ['Precvičiť riadenie', ['V simulátore stykačov postav samodržanie, bezchybné aj s chybou.', 'Prejdi reverzáciu s blokovaním aj bez neho.', 'Prekresli skutočné riadenie z tvojej firmy do schémy.']],
    ['Hľadanie porúch s Kompasom porúch', ['Použi sedem krokov pri najbližších troch výjazdoch.', 'Pri každom výjazde zapíš do dvoch viet, čo poruchu spôsobilo.', 'Zoznam pascí doplň vlastnými skúsenosťami.']],
    ['23 pascí ako audit', ['Prejdi vlastný rozvádzač podľa 23 pascí.', 'Nálezy zdokumentuj s fotkou a riešením.', 'Urob z toho osobný kontrolný zoznam.']],
    ['Komunikácia so zákazníkom', ['Ku každej zákazke prilož fotky pred a po a PDF.', 'Zákazníkovi jednoduchými slovami vysvetli, čo si postavil.', 'Popros o krátku spätnú väzbu alebo odporúčanie.']],
    ['Vyber si zameranie', ['Rozhodni sa, ktorú oblasť chceš rozvíjať (wallbox, fotovoltika, automatizácia budov, rozvádzače).', 'Založ v aplikácii dva ukážkové projekty.', 'Vyber si školenie alebo školenie výrobcu.']],
    ['Ponuky s istotou', ['Priprav si štandardné ponuky na tri typické práce.', 'Prácu, materiál a dokumentáciu uvádzaj osobitne.', 'Používaj svoje PDF ako pevnú súčasť ponuky.']],
    ['Spätný pohľad a ďalších 90 dní', ['Prejdi všetky projekty z posledných týždňov: čo ušetrilo čas, čo zákazníkov presvedčilo?', 'Zapíš si tri ciele na ďalších 90 dní.', 'Začni plán odznova s novými cieľmi.']]
  ],
  farben: [
    ['L1', 'hnedá', '#7A4A21', 'Fázový vodič 1'], ['L2', 'čierna', '#1A1A1A', 'Fázový vodič 2'], ['L3', 'sivá', '#8E939B', 'Fázový vodič 3'], ['N', 'modrá', '#2A6FDB', 'Nulový vodič'], ['PE', 'zeleno-žltá', 'url(#sqpe)', 'Ochranný vodič']
  ],
  normen: [
    ['STN 33 2000-4-41', 'Ochrana pred úrazom elektrickým prúdom (chránič RCD, podmienky odpojenia)'],
    ['STN 33 2000-5-53', 'Spínacie, ovládacie a ochranné prístroje (výber a zriadenie)'],
    ['STN EN IEC 61439-1', 'Rozvádzače nízkeho napätia (rozvádzače, skrine)'],
    ['STN EN 61008 / 61009', 'Prúdové chrániče (RCD) a chrániče s nadprúdovou ochranou (RCBO)'],
    ['STN 33 2000 (séria)', 'Elektrické inštalácie nízkeho napätia: ochrana, vedenia, skúšky'],
    ['Vyhláška č. 508/2009 Z. z.', 'Odborná spôsobilosť na prácu na elektrických zariadeniach'],
    ['Päť bezpečnostných pravidiel', 'Odpojiť, zabezpečiť proti zapnutiu, overiť beznapäťový stav, uzemniť, ohradiť okolie']
  ],
  quer: [
    ['6–13 A', '1,5 mm²'], ['16 A', '2,5 mm²'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (pri priaznivom spôsobe uloženia 16 mm²)']
  ]
};
