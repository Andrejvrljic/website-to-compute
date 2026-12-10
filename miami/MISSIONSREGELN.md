# Regeln für neue Missionen in Nice City

1. **Krimi- und GTA-Stil – ruhig an der Grenze (seit v29 präzisiert):** Deftige Story-Twists sind erwünscht: Einbruch, Verfolgung, Sabotage, eine Drogenplantage mit Benzin abfackeln, Diebesgut umleiten, Bluffen und Erpressen. Grenze: Niemand wird sichtbar verletzt. Es gibt nur Strichfiguren, keine Verletzungen, kein Blut, keine Waffengewalt gegen Menschen; Feuer und Zerstörung treffen Sachen, nicht Personen. Echte Gefahren-Anleitungen bleiben tabu (Waffenbau, Drogenherstellung, Biowaffen): solche Ideen werden in eine gleichwertige Krimi-Handlung umgebaut (Beispiel: statt „Bakterien als Biowaffe“ → „gefälschtes Insulin aus einem illegalen Labor“).
2. Fachinhalte auf Schulniveau, fachlich korrekt, mit Merkkarte am Ende.
3. Lernkontrolle kreativ: Recherche (Dokumente lesen), Rätsel (Baukasten, Schalter, Entschlüsseln), Gespräche mit richtigen/falschen Antworten.
4. Missionsgebäude sind nur während der passenden Mission betretbar; Innenräume werden erst beim Betreten erzeugt.
5. Mastermind fragt seit v29 nur Allgemeinwissen (`src/kwissen.js`) und Wissen über Nice City – keine Fachfragen aus den Akten. Neue Allgemeinwissen-Fragen: nur zeitstabile Fakten; was sich ändern kann, mit Bezugsjahr in der Erklärung.

## Kursstruktur (seit Nov. 2026)
- Themen laufen der Reihe nach: Genetik 1 DNA-Aufbau → 2 Replikation → 3 Mitose/Meiose → 4 Mendel → 5 Proteinbiosynthese → 6 Epigenetik → 7 RNAi → 8 Klonierung. Ein Kapitel öffnet erst, wenn das vorige erledigt ist (Lehrkraft-Link #lehrer schaltet alles frei).
- Jede Mission hat eine feste Nummer (G1, G2 …) und einen festen Startpunkt mit Schild; auf der Karte erscheint nur der nächste freie Start.
- Nach der ersten Mission eines Fachs wählt man den Modus: Profi (Oberstufe) oder Kleinkrimineller (Sek I). Rätsel, Fragen, Merksätze und Mastermind-Fragen richten sich danach (Fragen mit lvl 'p' / 'k', Varianten mit Endung _k). Wechsel im Logbuch möglich.
- Jede abgeschlossene Mission landet mit Datum, Modus und Lernzielen im Gangster-Logbuch (Menü), das sich als Text für die Lehrkraft kopieren lässt.

## Akten (seit Version 2)
- Jedes Fach ist eine Akte mit eigener Reihenfolge, eigenem Kürzel auf der Karte (G, N, I …) und eigener Moduswahl nach Kapitel 1.
- Neue Missionen werden als Datenmodul angelegt (z. B. src/kneuro.js) mit Auftraggeber, zwei Schauplätzen (Rätsel aus kbase.js) und Fragen in Profi- und Sek-I-Fassung. Startpunkte stehen zentral in world.js (KURS) und werden automatisch frei gehalten.
- Reihenfolge der Akten orientiert sich am Kernlehrplan NRW (Sek I G9 Kl. 9/10, Sek II EF und Q-Phase).

## Interaktivität (ab v5)
- Kein Auto-Start: Alle Missionen starten frei über die Karte (gelbe Punkte).
- Jede neue Mission bekommt mindestens eine Aktion (Daten in kactdata.js): collect, chase, tail (nur mit Auto), carry, race, reaction, memory, shield.
- Kein Zeitdruck (Regel ab v6). Jede Aktion trägt Fachkarten: beim Einsammeln je Beweisstück, vor Lieferungen (richtig packen), nach Verfolgung/Beschattung/Rennen (Verhör/Abhören/Auswertung). Falsche Antwort → Erklärung → neuer Versuch.
- Wo möglich echte Fach-Simulation statt Quiz (z. B. Abschirmlabor mit live Zählrate).
- Nach der Aktion folgen Dokument + Rätsel. Navigationspfeil zeigt immer aufs aktuelle (Aktions-)Ziel.

## Gangster-Regel (seit v29)
- Wo eine Mission die Wahl hat zwischen „brav ermitteln“ und „Gangster-Lösung“, nimm die Gangster-Lösung: Stand zerlegen statt fotografieren, Lager abfackeln statt beschlagnahmen, Streifenwagen knacken statt Akte anfragen.
- Action-Details per Daten zuschalten (Grundgerüst bleibt): `guardAt` + `guardName`/`guardMsg`/`guardCols` (Wache jagt dich ab dem n-ten Fund beim Sammeln/Fotos, erwischt → neu ansetzen, `caughtHeat` optional), `loot` + `lootWhy` (Geld bei Fund, Schnappen, Zerlegen, Suchen), `heat` (Fahndung).
- Kleinkrimineller-Modus = jüngere Jahrgänge = leichter: Die Missionsmaschine gibt Aktionen `klein: true` mit. Dann sind Wachen langsamer (70 %), kommen einen Fund später und mit mehr Vorsprung; Brand-Verfolger sind langsamer und kommen ein Ziel später; Flucht-Verfolger (82 %) und fliehende Kuriere (88 %) sind langsamer; Sichtkegel beim Schleichen sind kürzer und schmaler; beim Zerlegen reichen weniger Schläge. Neue Aktionen sollen `a.klein` ebenfalls berücksichtigen.
- Zerstörung trifft nur Sachen. Delikte erhöhen die Fahndung (`heat`: 'vandal', 'arson', 'copsmash') – Mastermind oder Untertauchen helfen. So bleibt es ein Spiel mit Konsequenzen.

## Erlebnis-Regel (ab v8)
- Jede Mission hat zwei Schritte – und JEDER Schritt hat ein Erlebnis in der Welt oder eine Fach-Simulation (kactdata.js), danach Akte + Rätsel.
- Ausnahme (seit v29): G4 „Grüner Daumen“ und G5 „Bittere Medizin“ haben je 5 Schritte, weil sie früher mehrteilige Reihen waren und sonst Inhalte verloren gingen. Die Missionsmaschine kann beliebig viele Schritte.
- Welt-Aktionen: Zerlegen (`smash`: Kisten, Stände, Kühlschränke, Bagger oder ein Auto/Streifenwagen kaputthauen; in den Trümmern je eine Fachkarte), Brandanschlag (`arson`: Ziele mit Benzin tränken, anzünden, weg; optional Kisten, Karte je Ziel, Verfolger), Sammeln (mit Fachkarten oder Funden), Beweisfotos (Sucher), Verfolgen + Verhör, Beschatten + Abhören, Schleichen (Sichtkegel), Flucht (Verfolger), Spürgerät-Suche (heiß/kalt), Kurierfahrt, Checkpoint-Fahrt.
- Fach-Simulationen: Abschirmlabor, Fusionsreaktor, Zeitmaschine (Halbwertszeit), Oszilloskop (Aktionspotenzial), Thermocycler (PCR), Gelkammer, Leitstand (Kettenreaktion), Methylierungs-Scanner, Blutzucker-Tag, Hormon-Regelkreis, Reaktionstest, Gedächtnisspiel.
- Abwechslung: Innerhalb einer Akte möglichst keine zwei gleichen Aktionstypen direkt hintereinander.

## Lernansicht-Regel (ab v17)
Jede Mission hat mindestens eine Lernansicht: ein Experiment, eine Simulation oder ein interaktives Schaubild, das in der Welt über einen Monitor, ein Mikroskop, ein Buch o. Ä. geöffnet wird (`lab: 'lab_…'` in kactdata.js oder ein eigener Simulationstyp). Fragen erscheinen erst, wenn die Beobachtung gemacht wurde.

## Antwort-Reihenfolge (ab v28)
- Die Lösung darf nie an der Anzeige-Reihenfolge ablesbar sein. Das erledigt die Oberfläche **zentral**:
  - `puzzle.js` mischt bei jedem Öffnen die Bausteine (Reihenfolge-Rätsel mit `unique`) und die Zeilen (Zuordnungen, `kind: 'switch'`). Eine Anzeige, in der die Lösung auf- oder absteigend steht, wird verworfen. Paletten zum Mehrfachbenutzen (z. B. Basen A/C/G/T) bleiben geordnet. Wo eine feste Reihenfolge fachlich nötig ist: `fixed: true` im Rätsel.
  - Quizfragen, Mastermind, Fachkarten (auch mit 2 Antworten) und Fragen in Lernansichten werden gemischt.
  - Gesprächsknoten mit richtigen/falschen Antworten bekommen `mix: true`.
- Beim Schreiben neuer Daten deshalb ruhig in Lösungsreihenfolge notieren (übersichtlich), aber nie eine eigene Anzeige ohne Mischen bauen.

## Verlassen (ab v28)
- Jedes Fenster hat einen roten Knopf „✕ Verlassen“: Gespräche/Quiz (`#dlg`), Rätsel (`#puzzle`), alle Aktions-, Karten- und Laborfenster (`overlay()` in `kact.js`), Minispiele (`.mgX`).
- Verlassen heißt: Fenster zu, Spielstand bleibt, wie er war; der Schritt kann am Schauplatz neu gestartet werden. Bei unterbrochener Auswertung nach einer geschafften Aktion bietet der Schauplatz „Auswertung fortsetzen“ an (Spielstand `pp`).
- Neue Aktionen: immer `overlay()` benutzen. Lokales Aufräumen über `o.cleanup`, eigene Behandlung über `o.onQuit`. Timer/Animationen in `kact.js`/`klabs.js` laufen über Wrapper und enden beim Verlassen automatisch.
- Quiz-Geld gibt es pro Frage nur einmal (`save.qPaid`), damit Verlassen/Neustart nicht zum Geldfarmen taugt.

## Schwierigkeits-Einordnung (intern, nicht für die Anzeige)
Die Stufennamen im Spiel bleiben. Für Lehrkraft und Programmierung gilt bei der Fragentiefe:
| Akte | Profi | Kleinkrimineller |
|---|---|---|
| Biologie (Genetik, Neuro, Immun, Forensik, Ökologie, Evolution, Stoffwechsel, Hormone) | Oberstufe (EF/Q) | Sek I, Kl. 9/10 |
| Körper | Kl. 9/10 | Kl. 5–8 |
| Sinne | Kl. 9/10 | Kl. 7/8 |
| Physik Radioaktivität, Info, Energie, Bewegung, Strom | Kl. 9/10 | Kl. 7/8 |
| Physik Optik, Schall & Wärme | Kl. 7/8 (Vertiefung) | Kl. 5/6 (Grundlagen) |
