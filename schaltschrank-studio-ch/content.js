/* Inhalte der Bonus-Bereiche (Protokoll, 23 Fehler, 90-Tage-Plan, Nachschlagen). Technische Aussagen als Orientierung; verbindlich sind Normen und Herstellerangaben. */
window.SQC = {
  protokoll: [
    { t: 'Störung aufnehmen', d: 'Ruhig fragen, bevor du den Schrank öffnest. Je genauer das Fehlerbild, desto kürzer die Suche.', pts: ['Was fällt aus (ein Gerät, ein Kreis, alles)? Seit wann, plötzlich oder schleichend?', 'Gab es einen Auslöser: Umbau, Gewitter, Wasser, neues Gerät?', 'Löst ein Schutzgerät aus (LS, FI) oder kommt einfach keine Spannung an?', 'Schaltplan, Stückliste und letztes Prüfprotokoll holen; mit der Anlage vergleichen.'] },
    { t: 'Sicherheit herstellen', d: 'Nur Elektrofachkräfte arbeiten an der Anlage. Die fünf Sicherheitsregeln (SN EN 50110-1, ESTI) gelten vor jeder Arbeit an spannungsfreien Teilen.', pts: ['Freischalten (allpolig trennen).', 'Gegen Wiedereinschalten sichern (Schloss, Schild).', 'Spannungsfreiheit allpolig feststellen (zweipoliger Spannungsprüfer, vorher und nachher an bekannter Quelle prüfen).', 'Erden und Kurzschliessen, wo es die Anlage verlangt.', 'Benachbarte, unter Spannung stehende Teile abdecken oder abschranken.'] },
    { t: 'Sichtprüfung', d: 'Viele Fehler sieht man, bevor man misst.', pts: ['Verfärbungen, Brandspuren, Schmorgeruch, aufgeschmolzene Klemmen.', 'Stellung der Schutzgeräte: LS und FI in Auslösestellung?', 'Lose Klemmen, gelöste Leiter, Quetschstellen, Nagetierschäden.', 'Feuchtigkeit, Staub, Insekten im Schrank.', 'Beschriftung stimmt mit der Anlage überein?'] },
    { t: 'Eingrenzen', d: 'Halbieren statt Raten: Immer die Hälfte der Strecke prüfen, in der der Fehler liegen muss.', pts: ['Vom Schutzgerät zur Last arbeiten: Einspeisung, Schutzgerät, Leitung, Schaltgerät, Verbraucher.', 'Kreis in der Mitte (Abzweigdose, Klemme) trennen und beide Hälften prüfen.', 'Bei FI-Auslösung: Kreise einzeln zuschalten, bis der FI wieder fällt.', 'Steuerungen: Eingänge, Spule, Hilfskontakte und Ausgang getrennt beurteilen.'] },
    { t: 'Messen', d: 'Messen ist die Entscheidung, nicht die Vermutung. Messgeräte nach SN EN 61557, vor jeder Messung auf Funktion prüfen.', pts: ['Spannung: L–N, L–PE, N–PE, bei Drehstrom auch L–L.', 'Durchgang und Widerstand nur im spannungsfreien Zustand.', 'Isolationswiderstand mit 500 V DC (Nennspannung bis 500 V), Verbraucher und Elektronik vorher abklemmen. Richtwert nach NIN 6: mindestens 1 MΩ.', 'Schleifenimpedanz und Abschaltbedingung bei Verdacht auf zu lange Leitungen.', 'FI: Auslösestrom und -zeit messen, nicht nur die Prüftaste drücken.'] },
    { t: 'Beheben', d: 'Die Ursache beheben, nicht das Symptom.', pts: ['Defektes Bauteil durch ein gleichwertiges oder besseres ersetzen (gleiche Daten).', 'Nie den Nennstrom eines LS erhöhen, um eine Auslösung zu umgehen.', 'Klemmen mit dem vorgeschriebenen Drehmoment anziehen.', 'Ursache für den Ausfall klären (Überlast, Feuchte, Wärme, Vibration), damit er nicht wiederkommt.'] },
    { t: 'Prüfen und dokumentieren', d: 'Erst nach dem Test ist die Arbeit fertig.', pts: ['Funktionsprobe und Wiederholungsmessung der betroffenen Kreise.', 'FI-Prüfung (Taste und Messung), Isolations- und Schutzleiterwerte erneut erfassen.', 'Schaltplan und Beschriftung aktualisieren; Fotos vorher und nachher.', 'Prüfprotokoll ausfüllen und dem Betreiber erklären, was gefunden und geändert wurde.'] }
  ],
  fehler: [
    ['Ohne Spannungsprüfung loslegen', 'Der häufigste und gefährlichste Fehler.', 'Fünf Sicherheitsregeln einhalten, zweipoligen Spannungsprüfer nutzen und ihn vor und nach der Messung an einer bekannten Quelle testen.'],
    ['Schaltplan nicht mit der Anlage vergleichen', 'Pläne sind oft veraltet; man sucht an der falschen Stelle.', 'Vor Ort Stichproben machen, Abweichungen im Plan markieren und danach nachführen.'],
    ['Nur das Symptom beheben', 'Der LS löst aus, also kommt ein grösserer hinein.', 'Nennstrom nie erhöhen, ohne Leitungsquerschnitt und Verlegeart zu prüfen. Ursache der Überlast suchen.'],
    ['FI immer wieder einschalten', 'Wiederholtes Zuschalten versteckt einen echten Isolationsfehler.', 'Kreise einzeln abschalten, Isolation messen, Verbraucher einzeln ausstecken.'],
    ['Neutralleiter zwischen FI-Kreisen vertauscht', 'Ein gemeinsamer N hinter zwei FI lässt beide auslösen.', 'Jeder FI-Kreis hat seinen eigenen N. Brücken und Verwechslungen am N-Block suchen.'],
    ['Durchgang unter Spannung messen', 'Falsche Werte, im schlimmsten Fall ein defektes Messgerät oder ein Unfall.', 'Durchgang und Widerstand nur freigeschaltet und spannungsfrei messen.'],
    ['Isolationsmessung mit angeschlossener Elektronik', 'Überspannungsschutz, Netzteile und Dimmer verfälschen oder zerstören sich.', 'Verbraucher abklemmen, SPD und Elektronik trennen, danach messen.'],
    ['Lose Klemmen übersehen', 'Wackelkontakte wärmen sich auf und fallen erst unter Last auf.', 'Anzugsdrehmoment prüfen, Verfärbungen suchen, unter Last mit Wärmebild kontrollieren.'],
    ['Dem Messgerät blind vertrauen', 'Leere Batterie, defekte Prüfleitung, falscher Bereich.', 'Vor der Messung an einer bekannten Quelle gegenprüfen und Prüfleitungen kontrollieren.'],
    ['Mehrere Änderungen gleichzeitig', 'Danach weiss niemand, was geholfen hat.', 'Eine Änderung, ein Test, Ergebnis notieren, dann die nächste.'],
    ['Betreiber nicht befragt', 'Die beste Information (seit wann, nach was) bleibt ungenutzt.', 'Die Fragen aus Schritt 1 des Protokolls immer stellen und aufschreiben.'],
    ['Falsche Auslösecharakteristik', 'Ein C-LS an einer langen Leitung schaltet im Fehlerfall zu spät ab.', 'Schleifenimpedanz messen und die Abschaltbedingung nachweisen; Charakteristik passend zur Last wählen.'],
    ['Drehfeld nicht geprüft', 'Motor dreht rückwärts, Pumpe fördert nicht, Lüfter kühlt schlecht.', 'Drehfeld mit Drehfeldanzeiger prüfen, bevor der Motor erstmals läuft.'],
    ['Falsche Spulenspannung am Schütz', 'Ein 24-V-Schütz an 230 V brennt durch; ein 230-V-Schütz an 24 V zieht nicht an.', 'Spulenspannung auf dem Gerät mit der Steuerspannung abgleichen.'],
    ['Öffner und Schliesser verwechselt', 'Schaltung läuft verkehrt: Not-Halt wirkt nicht, Verriegelung fehlt.', 'Kennzeichnung beachten: 13/14 Schliesser, 21/22 Öffner. Im Plan und am Gerät gegenlesen.'],
    ['Motorschutz auf Maximalwert gestellt', 'Der Motor ist nicht mehr geschützt.', 'Auf den Nennstrom laut Typenschild einstellen, nicht auf den Skalenendwert.'],
    ['Schutzleiter nicht gemessen', 'Ein unterbrochener PE fällt im Normalbetrieb nicht auf.', 'Schutzleiterverbindung zwischen Schrank, Gehäuse und Verbrauchern messen (niederohmig, nach NIN 6).'],
    ['Steuerstromkreis ohne eigene Absicherung', 'Ein Fehler im Steuerkreis trifft sonst den ganzen Abgang.', 'Steuerkreise getrennt absichern (Steuertrafo, Netzteil, passender LS).'],
    ['Taster und Not-Halt nicht durchgemessen', 'Verschmutzte Kontaktblöcke geben Zufallsfehler.', 'Kontaktblöcke betätigen und durchmessen, bei Verdacht ersetzen.'],
    ['Spannungsfall ignoriert', 'Lange Leitungen mit zu kleinem Querschnitt: Geräte laufen schlecht oder schalten ab.', 'Spannungsfall messen oder berechnen und mit dem Grenzwert der Planung (NIN 5.2) vergleichen.'],
    ['Stromkreise mischen', 'Zwei Kreise teilen sich N oder PE in einer Leitung; der FI löst ohne Grund aus.', 'Pro Kreis eigener Leiter-Satz, saubere Trennung am N- und PE-Block.'],
    ['Nichts dokumentiert', 'Beim nächsten Mal beginnt die Suche wieder bei null.', 'Fotos, Messwerte und Änderungen sofort ins Protokoll und in die Beschriftung übernehmen.'],
    ['Ohne Funktionstest wieder einschalten', 'Ein halber Fehler kommt zurück, und der Kunde merkt es zuerst.', 'Vor der Übergabe Funktionstest, FI-Test und Rücksprache mit dem Betreiber.']
  ],
  plan: [
    ['Bestandsaufnahme', ['Drei deiner letzten Arbeiten fotografieren und ehrlich bewerten: Wie würde ein Kunde sie sehen?', 'Das Beispielprojekt in der App öffnen und ein eigenes Projekt anlegen.', 'Dein Schriftfeld ausfüllen (Name, Betrieb, Adresse).']],
    ['Standardverteiler bauen', ['Den typischen Einfamilienhaus-Verteiler als Projekt nachbauen.', 'Reihen und Breite so wählen, dass etwa 20 % Reserve bleiben.', 'Das Projekt als Vorlage duplizieren.']],
    ['Das erste PDF verschicken', ['Das PDF exportieren und kritisch ansehen: Ist alles lesbar?', 'Dem nächsten Kunden oder deinem Chef die Unterlage mitschicken.', 'Rückmeldung notieren.']],
    ['Stückliste und Offerte', ['Aus der Stückliste die Preise beim Grosshändler abfragen.', 'Hersteller und Bestellnummern in den Geräten nachtragen.', 'Eine Offerte mit angehängtem Schrankplan schreiben.']],
    ['Beschriftung und Ordnung', ['Alle Stromkreise mit klaren Bezeichnungen versehen.', 'Die Beschriftung im echten Schrank mit der App abgleichen.', 'Einen persönlichen Beschriftungsstandard festlegen.']],
    ['Prüfen und messen', ['Isolationswiderstand, Schutzleiter und FI-Prüfung nach NIN 6 wiederholen.', 'Messwerte in ein eigenes Protokoll eintragen.', 'Das Messgerät kalibrieren lassen, falls fällig.']],
    ['Steuerungstechnik üben', ['Im Simulator die Selbsthaltung bauen, fehlerfrei und mit Fehler.', 'Wendeschaltung mit und ohne Verriegelung durchspielen.', 'Eine echte Steuerung aus deinem Betrieb im Plan nachzeichnen.']],
    ['Fehlersuche nach Protokoll', ['Die sieben Schritte bei den nächsten drei Einsätzen anwenden.', 'Pro Einsatz in zwei Sätzen festhalten, was den Fehler ausgemacht hat.', 'Die Fehlerliste mit deinen Erfahrungen ergänzen.']],
    ['Die 23 Stolperfallen als Audit', ['Einen eigenen Verteiler anhand der 23 Stolperfallen durchsehen.', 'Funde mit Foto und Lösung dokumentieren.', 'Eine persönliche Checkliste daraus machen.']],
    ['Kundenkommunikation', ['Vorher-/Nachher-Fotos und PDF zu jedem Auftrag mitliefern.', 'Dem Kunden in einfachen Worten erklären, was du gebaut hast.', 'Um eine kurze Rückmeldung oder Empfehlung bitten.']],
    ['Schwerpunkt wählen', ['Entscheiden, welches Feld du ausbauen willst (Wallbox, PV, Gebäudeautomation, Steuerungsbau).', 'Dafür zwei Beispielprojekte in der App anlegen.', 'Eine Weiterbildung oder Herstellerschulung auswählen.']],
    ['Offerten selbstbewusst stellen', ['Für drei typische Arbeiten Standardofferten vorbereiten.', 'Aufwand, Material und Dokumentation getrennt ausweisen.', 'Dein PDF als festen Bestandteil der Offerte nutzen.']],
    ['Rückblick und nächste 90 Tage', ['Alle Projekte der letzten Wochen durchsehen: Was hat Zeit gespart, was Kunden überzeugt?', 'Drei Ziele für die nächsten 90 Tage festhalten.', 'Den Plan mit neuen Zielen von vorn beginnen.']]
  ],
  farben: [
    ['L1', 'braun', '#7A4A21', 'Aussenleiter 1'], ['L2', 'schwarz', '#1A1A1A', 'Aussenleiter 2'], ['L3', 'grau', '#8E939B', 'Aussenleiter 3'], ['N', 'blau', '#2A6FDB', 'Neutralleiter'], ['PE', 'grün-gelb', 'url(#sqpe)', 'Schutzleiter']
  ],
  normen: [
    ['NIN 4.1', 'Schutz gegen elektrischen Schlag (RCD, Abschaltbedingungen)'],
    ['NIN 4.3', 'Schutz von Kabeln und Leitungen bei Überstrom'],
    ['NIN 4.4.3 / 5.3.4', 'Schutz bei transienten Überspannungen, SPD'],
    ['NIN 5.2', 'Kabel- und Leitungsanlagen, Strombelastbarkeit'],
    ['NIN 5.3.7', 'Geräte zum Trennen und Schalten'],
    ['NIN 6', 'Prüfungen: Besichtigen, Messen, Erproben'],
    ['SN EN 50110-1', 'Betrieb elektrischer Anlagen, fünf Sicherheitsregeln'],
    ['NIV (SR 734.27)', 'Niederspannungs-Installationsverordnung: Bewilligungen und Kontrollen'],
    ['SN EN 61439', 'Niederspannungs-Schaltgerätekombinationen (Verteiler, Schaltschränke)'],
    ['HD 308 S2', 'Kennzeichnung der Adern: braun, schwarz, grau, blau, grün-gelb']
  ],
  quer: [
    ['6–13 A', '1,5 mm²'], ['16 A', '2,5 mm² (1,5 mm² nur bei günstiger Verlegeart)'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (bei günstiger Verlegeart 16 mm²)']
  ]
};
