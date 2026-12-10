# Nice City – Übergabe an einen neuen Chat (Stand: Version 31, 30.11.2026)

> **So startest du im neuen Chat:** ZIP hochladen und den Text aus `START-PROMPT.md` als erste Nachricht schicken.
> Diese Datei ist die vollständige Arbeitsgrundlage für Claude.

---

## 1. Was ist Nice City?

GTA-artiges Open-World-Lernspiel (Three.js) für den Unterricht an einem Gymnasium in NRW. Fächer: **Biologie** (Sek I und Oberstufe) und **Physik** (nur Sek I).

- Gespielt wird auf dem **iPad** im Browser. Ausgeliefert wird über **Netlify** (Zip hochladen).
- Stadt im Miami-Stil mit Stadtteilen:
  - Downtown (rechtwinklig)
  - Brickell, Little Havana, Coral Gables, Westchester, Hialeah (Industrie)
  - Nice Beach, Ocean Drive, Star Island
  - Everglades (kleiner Sumpf im Westen)
- Weitere Inhalte:
  - Verkehr und Fußgänger, Fahndungslevel
  - betretbare Läden und Wohnung
  - Treffpunkte mit Minispielen (Darts, Billard, Flipper, Schach) und Beziehungen
  - Bibliothek zum Lernen
  - Lehreransicht im Logbuch
- **17 Akten mit 79 Kapiteln** (siehe Abschnitt 6).

## 2. Feste Wünsche und Regeln der Nutzerin oder des Nutzers (unbedingt einhalten)

- **Antwortstil:** Deutsch, kompakt. Claude ist **kritischer Sparringspartner**, nicht Bestätiger: Annahmen prüfen, Schwächen offen nennen, Wahrheit vor Zustimmung. Gründlich und schrittweise arbeiten, doppelt prüfen.
- **Stil:** Krimi- und Gangster-Stil, darf „an die Grenze gehen“, aber **FSK 12**.
  - Gefährliche Themen werden in gleichwertige, harmlose Krimi-Handlungen umgebaut (siehe `miami/MISSIONSREGELN.md`).
- **Stufenwahl pro Akte:**
  - Biologie: Profi = Oberstufe, Kleinkrimineller = Sek I
  - Physik: Profi = Kl. 9/10, Kleinkrimineller = Kl. 7/8
  - Körper: Kl. 9/10 bzw. Kl. 5–8
  - Sinne: Kl. 9/10 bzw. Kl. 7/8
  - **Physik-Oberstufe ist nicht gewünscht.**
- **Jede Mission ist interaktiv, ohne Zeitdruck.**
- **Jede Mission hat eine „Lernansicht“** (Labor, Experiment, Simulation), die man selbst durchspielt.
- **Auslieferung:**
  - Zip mit dem Namen `nice-city-vN.zip`, Inhalt = `dist/*`, für Netlify.
  - VERSION vor dem Build hochzählen.
- **Die Welt nicht umbauen**, wenn neue Inhalte dazukommen: Gebäude bleiben, wo sie sind.
- Die Nutzerin oder der Nutzer spielt auf dem iPad. Leistung ist bisher gut (flüssig), Detailgrad darf steigen.

## 3. Projektstruktur

```
miami/
  VERSION              aktuelle Versionsnummer (31)
  build.mjs            esbuild → dist/index.html (alles inline) + Icons + Manifest
  package.json         Abhängigkeiten: three, esbuild  (npm install nötig)
  MISSIONSREGELN.md    Regeln für neue Missionen
  assets/              App-Icons
  dist/                fertiger Build (index.html ≈ 1,8 MB)
  src/                 Quellcode (ES-Module)
tests/                 Playwright-Testskripte (Python)
```

### Wichtige Module in `src/`

| Datei | Inhalt |
|---|---|
| `main.js` | Einstieg, Kamera, Spielschleife. Exponiert `window.NICECITY` für Tests (`state`, `world`, `gk`, `K`, `MG`, `ent`, `setCam`, `teleport`, `built()` …) |
| `world.js` | Welt-Layout: Straßennetz (Graph, Kurven, Kreisverkehr, Brücken), Stadtteile, Gebäude, Kollision. **`KURS`**: Startpunkte aller Missionen (g = Auftraggeber, s = zwei Schauplätze). `KURS_NEW` enthält neuere Punkte und fließt bewusst nicht in die Bebauungsplanung ein (`KEEP_GEN`). `keepNear()` hält Punkte frei von Bäumen und Deko. |
| `build.js` | Statische 3D-Welt, fast alles als InstancedMesh. Gebäudedetails pro Haus deterministisch über einen Hash (`hr()`), nicht über `rng`, damit die Welt stabil bleibt. Geparkte Autos sind instanzierte Automodelle. |
| `roads3d.js` | Straßen-Meshes, Markierungen, Bordsteine, Ampeln, Straßenmöbel |
| `geo.js` | Geometrie-Helfer, **Automodelle v2** (`CARS`, `carGeo`, extrudiertes Profil, Felgen …), `carMat()` (Phong) |
| `entities.js` | Spieler, Fahrzeuge, KI-Verkehr, Fußgänger, Tiere. Schadensmodell `damageVehicle`/`crashDamage` (ein Treffer pro Aufprall, 600 ms Sperre, höchstens 34 % pro Crash) |
| `interior.js`, `stores.js`, `shop.js` | Innenräume und begehbare Läden |
| `venues.js`, `minigames.js` | Treffpunkte; Minispiele (alle mit rotem „✕ Verlassen“; Flipper v2) |
| `kurs.js` | **Akten und Kapitel** (`SUBJECTS`), Stufenwahl, Logbuch, `trackName()`/`trackShort()`, Feld `levels` für eigene Stufennamen |
| `gkurs.js` | Missionsmaschine: alle Missionen in `MIS` registriert; Ablauf Dialog → Aktion → Rätsel → Lernansicht → Quiz |
| `kbase.js` | `mkQ` (Fragen), `order`, `assign` (Rätsel-Vorlagen) |
| `k*.js` | **Ein Datenmodul pro Akte** (Fragen + Missionen), z. B. `kmech.js`, `kelek.js`, `kkoerper.js`, `koptik.js`, `kschall.js`, `ksinne.js` |
| `kactdata.js` | `ACTS`: Aktion pro Missionsschritt (`<missionId>_0` = Stadtaktion, `<missionId>_1` = Lernansicht `lab_…`) |
| `kact.js` | Aktionstypen: collect, photo, chase, tail, sneak, search, race, carry, escape … |
| `klabs.js` | Lernansichten-Framework `L(titel, intro, fragen, setup)` + alle Labore (`LABS`). Helfer: `cv`, `note`, `say`, `btn`, `el`, `plot`, `checks` (Checkliste), `chipRow`, `de` (deutsche Zahlen) |
| `teacher.js` | Lehreransicht (Spielzeit und Ereignisse pro Tag) |
| `lib.js` | Bibliothek (Lernen vor Tests) |
| `kgen45.js` | G4 Mendel und G5 Proteinbiosynthese als Missionen der Missionsmaschine (je 5 Schritte), Fragen, Rätsel, Merksätze |
| `kwissen.js` | Allgemeinwissen für Mastermind (nicht in der Bibliothek) |
| `mendel.js`, `genetik.js` | nur noch Kulisse (Plantage, Schilder, Boje, Container) |
| `garage.js` | Garage an der Wohnung (2 Plätze, Spielstand `save.garage`), Startpunkt beim Weiterspielen |
| `puzzle.js` | Rätsel-Oberfläche; mischt die Anzeige zentral, „✕ Verlassen“ |
| `template.html` | HTML und CSS. Wichtige Klassen: `.actOv`, `.labW`, `.chip`, `.chkList`, `.gridTab`, `.mgOv`, `.mgX`, `.mgFlip` |

## 4. Bauen, Testen, Ausliefern

```bash
cd miami && npm install            # three + esbuild
# Version erhöhen
echo 32 > VERSION && node build.mjs   # → dist/index.html
cd dist && zip -qr ../../nice-city-v32.zip .
```

### Tests

- Benötigt: Python, Playwright, Chrome mit SwiftShader. Pfade in den Skripten: `/home/claude/miami/dist/index.html` und `/usr/bin/google-chrome`.
- **Projekt nach `/home/claude/miami` entpacken** und die Tests nach `/home/claude/` kopieren. Screenshots landen in `/home/claude/shots/`.

| Skript | Prüft |
|---|---|
| `pzall.py` | Alle Rätsel in beiden Stufen lösbar, alle Quizfragen vorhanden, jeder Schritt hat eine Aktion |
| `fullprobe.py` | Alle Missions-, Tür- und NPC-Punkte erreichbar und nicht verbaut |
| `roomprobe.py` | Alle Innenräume |
| `v20world.py <ids>` | Stadtaktionen der genannten Missionen, z. B. `python3 v20world.py mgesch,ekreis` |
| `labtest.py`, `labtest2.py`, `labtest3.py` | Lernansichten automatisch durchspielen |
| `audit.py` | Weltfehler: Objekte in Pools, auf Straßen, in Gebäuden |
| `bcount.py` | Gebäude pro Stadtteil |
| `traffic.py` | KI-Verkehr bleibt auf der Straße |
| `findspots.py` | Freie Gehweg-Punkte für neue Missionen finden |
| `tailchk.py` | Beschatten real nachfahren |
| `pintest.py` | Flipper automatisch spielen und Verlassen-Knopf prüfen |
| `carshot.py`, `roadshot3.py` | Screenshots |
| `smoke.py`, `teachtest.py`, `storetest.py` | Logbuch, Lehreransicht, Läden |
| `v29test.py` | Neue Lernansichten (Kreuzungs-Simulator, Spleißen/Gen-zu-Protein, Ribosom, Operon) in beiden Stufen, Welt-Aktionen G4/G5, Mastermind-Pool, Übernahme alter Spielstände |
| `v29gangster.py` | Zerlegen- und Brand-Aktionen der umgebauten Missionen, Fahndung |
| `v28test.py` | Mischung aller Rätsel (keine ablesbare Lösung), Verlassen in Dialog/Rätsel/allen Aktions- und Laborfenstern, Auswertung fortsetzen, Sammeln, Garage speichern/laden |

**Bekannte Testfehler, also kein echter Fehler:**
- `v20world.py` meldet bei Beschatten-Aktionen am Ostrand (`katem`, `adaemm`, `rbombe`) „parkt – noch ~6700 m“. Ursache: Der Test versetzt den Zielwagen um 500 m nach Osten ins Meer. Mit `tailchk.py` ist geprüft, dass die Fahrt real funktioniert.
- `fullprobe.py` zeigt immer dieselben sieben gewollten Einträge: `npc:bigfoot`, `SPOT.akw.*`, `SPOT.craft.van`, `SPOT.hideout.boss`, `SPOT.farm.verde`, `SPOT.bayProbe`.
- `audit.py` zeigt sechs gewollte Gebäude dicht am Gehweg (`building_on_sidewalk`).
- `labtest.py` (alle Labore) braucht über 10 Minuten – im Hintergrund laufen lassen oder mit Labornamen als Argument einschränken. `lab_synapse` meldet dort „NO-QUESTIONS NOT-DONE“: Das Skript wartet bei SwiftShader zu kurz (3,2 s pro Impuls). Mit 15 s läuft das Labor durch – kein Spielfehler (gleiches Verhalten schon in v27).

### Online-Vorschau (Artefakt)

Das Spiel wurde zusätzlich als Claude-Artefakt veröffentlicht, Slug `bfc97882-64b3-45d6-a410-4dc8b1a19422`, letzte Version `1795953263-cc04`. In einem neuen Chat vorher mit `get_artifact` die aktuelle Version holen. Andernfalls ein neues Artefakt anlegen.

## 5. So kommt eine neue Akte hinein (bewährter Ablauf)

1. **Lehrplan prüfen** (NRW-Kernlehrplan; bei Bedarf suchen). Themen und Stufen festlegen.
2. **`kurs.js`:** Akte in `SUBJECTS` eintragen.
   - Felder: `id`, `name`, `short` (eindeutiges Kartenkürzel), `icon`, `chapters` mit `{n, id, title, mission, ids:['k_<id>']}`.
   - Physik bekommt `fach: 'Physik'`. Eigene Stufennamen über `levels: ['Kl. 9/10', 'Kl. 7/8']`.
   - Reihenfolge: Bio-Akten vor `radio`, Physik dahinter (das Logbuch gruppiert nach Fach).
3. **Startpunkte:**
   - `findspots.py` laufen lassen (Gehweg-Punkte, mindestens 30 m von bestehenden entfernt).
   - Dann je Mission einen Auftraggeber und zwei Schauplätze über die Stadtteile verteilen und in **`KURS_NEW`** in `world.js` eintragen, nicht in `KURS`. So verschiebt sich keine Bebauung.
4. **Datenmodul `src/k<akte>.js`** nach dem Muster von `kmech.js`:
   - Fragen mit `mkQ`: je Mission 3 gemeinsame, 2 Profi-Fragen, 2 Klein-Fragen (`_k`). Präfixe müssen eindeutig sein; vorher mit `grep` prüfen.
   - Missionen mit `giver`, `intro`, `steps[2]`, wobei jeder Schritt `doc` und ein Rätsel `pz` hat.
   - Außerdem `back`, `quiz {profi, klein}`, `outro`, `merk {profi, klein}`.
   - Die erste Mission bekommt `after: () => K.askTrack('<akte>')`.
   - `doc` muss ein fester Text sein; `kl()` nur innerhalb von `pz`-Funktionen benutzen.
5. **`kactdata.js`:**
   - `<id>_0` = Stadtaktion mit Fachkarten. Aktionstypen in einer Akte abwechseln.
   - `<id>_1` = `{ type: 'lab_<name>' }`.
6. **`klabs.js`:**
   - Lernansicht mit `L(...)`, Checkliste über `checks(...)`, zwei Verständnisfragen.
   - In `LABS` registrieren.
   - Kein Zeitdruck. Animationen auch bei niedriger Bildrate robust halten (dt-Begrenzung beachten).
7. **`gkurs.js`:** Modul importieren und in `MIS` einhängen.
8. Bauen, dann testen: `pzall` → `labtest`-Variante → `fullprobe` → `v20world <ids>` → `audit`. Bei Bedarf Screenshots der Lernansichten ansehen.
9. VERSION hochzählen, Zip bauen, ausliefern. Antwort kompakt mit kritischen Hinweisen.

## 5b. Neu in v28
- **Antworten gemischt:** Vorher zeigten 128 von 130 Reihenfolge-Rätseln die Bausteine in Lösungsreihenfolge (die alte Formel in `order()` mischte bei ≤7 Bausteinen gar nicht); 39 Zuordnungen hatten die Lösung 1-2-3-4. Mastermind und 2er-Fachkarten waren ungemischt. Jetzt mischt die Oberfläche zentral (siehe MISSIONSREGELN „Antwort-Reihenfolge“).
- **„✕ Verlassen“ überall:** Dialog/Quiz, Rätsel, alle Aktions-/Karten-/Laborfenster. Details in MISSIONSREGELN „Verlassen“.
- **Garage** südlich an der Wohnung (Palm Apartments, Ocean Drive), 2 Stellplätze. Ein Auto, das in einer Box steht, wird automatisch gespeichert (Typ, Farbe, Neon, Schaden; gekaufte Autos über `own`-Index) und steht beim nächsten Laden wieder dort. Rausfahren = Platz frei. Grüne Rahmen zeigen freie Boxen, wenn man im Auto in der Nähe ist. Beim **Weiterspielen** startet man vor der Garage; ein **neues Spiel** startet weiter am Ocean Drive (Intro).
- Stufennamen bleiben; interne Einordnung der Fragentiefe steht in MISSIONSREGELN.

## 5c. Neu in v29
- **G4 „Grüner Daumen“ und G5 „Bittere Medizin“** laufen jetzt über die Missionsmaschine (`kgen45.js`, Aktionen in `kactdata.js`), je 5 Schritte:
  - G4: Einstellungstest (Erbsenschoten sammeln) → **Lernansicht Kreuzungs-Simulator** → Schleichen zu den Hanfbeeten → Beweisfotos (+ Reyes’ heimlicher Anruf) → **Brandanschlag**: Kanister aus dem Schuppen, 5 Felder tränken (ab Feld 3 jagt dich Verde; erwischt er dich, ist der Kanister weg), anzünden, weg vom Feuer. Neuer Aktionstyp `arson` in `kact.js`, Feuer/Asche in `mendel.js` (Ereignis `nc-ignite`).
  - G5: Spurenfotos an der Uni → **Lernansicht Spleißen** (Profi) bzw. **Vom Gen zum Protein** (Kleinkrimineller) → Verfolgung an Lagerhalle 7 + **Lernansicht Ribosom** → Schleichen ins Sumpflabor → **Lernansicht Operon-Steuercomputer**.
  - Alle Rätsel und Fragen der alten Reihen sind übernommen, der Feuer-Twist von G4 auch.
  - Missionsregel 1 präzisiert: GTA-Twists an der Grenze sind erwünscht, solange niemand sichtbar verletzt wird.
  - Innenräume, Reaktor-Kampf und Bootsfahrt der alten G5 entfallen; die Schauplätze sind dieselben (Uni, Marina statt Boje, Lagerhalle, Everglades).
  - Alte Spielstände: Wer alle alten Teile (n1–n3 bzw. g1–g4) hatte, bekommt die neue Mission als erledigt. Angefangene alte Reihen starten neu.
- **Gangster-Umbau** (Missionsregel „Gangster-Regel“): neue Aktion **Zerlegen** (`smash`) und verallgemeinerter **Brandanschlag** (`arson`, Kisten + Karte je Ziel + Verfolger), Fahndung über das Ereignis `nc-crime`.
  - G6 Zwillinge: Streifenwagen knacken (Fahndung ★) · G3 Wunderpille: Verkaufsstände zerlegen · N2 Schocker-Deal: Lager abfackeln · I1 Schwarzmarkt-Pillen: Lager abfackeln · N4 Neon Nights: Candys Versteck zerlegen · H1 Adrenalin-Kick: Shot-Kisten zerschlagen, dann Flucht · H4 Muscle Beach: Doping-Kühlschränke zerlegen · Ö2 Mangroven: Bagger lahmlegen.
  - Gangsterhaftere Abschlusstexte u. a. bei Fälscherwerkstatt, Stille Post, Impfstoff-Schmuggel, Fake-Ladegeräte, Bäckerei-Sabotage, Eiswagen-Krieg.
  - Test: `v29gangster.py`. Hinweis: Wer nach dem Streifenwagen-Test direkt weitertestet, hat die Polizei am Hals – das stört Folgetests (gewolltes Spielverhalten).
- **Mastermind** fragt Allgemeinwissen (70 Fragen in 7 Bereichen + 7 Nice-City-Fragen), drei aus verschiedenen Bereichen. Überwiegend Profi-Modus → schwerere Fragen, sonst leichtere.
- Lernansichten können jetzt modusabhängige Fragen haben (`L(title, intro, () => [...], setup)`).
- Wichtig: `I.setScene(scene)` steht jetzt in `main.js` (früher versteckt in `genetik.js`) – ohne den Aufruf funktionieren keine Innenräume.

## 5d. Neu in v30 (Action-Details, Grundgerüst unverändert)
- **Wachen** beim Sammeln/Fotografieren (13 Aktionen): Ab dem 2. Fund taucht eine Figur auf und jagt dich – Nachtwächter (Uni), Böller-Kid, Türsteher, Tiefsee-Bandit, Mega Mikes Koch, Miracles Assistent, Bank-Wachmann (ruft die Polizei), Clean King, Kiosk-Boss, Gene Kings Security, Hausmeister von Copy King, Hafenwächter, Mr. Joules Werkschutz. Erwischt → Aktion startet neu.
- **Beute** (14 Aktionen): Kurieren das Bargeld abnehmen (bis 300 $), Kassen an zerlegten Ständen, Kleingeld im Müll, Bargeld in der Krypto-Farm.
- Frechere Fundsprüche bei einigen Suchaktionen.
- **Kleinkrimineller-Modus leichter** (für jüngere Jahrgänge): langsamere Wachen/Verfolger, später einsetzend, kleinere Sichtkegel, weniger Schläge beim Zerlegen (Details in MISSIONSREGELN „Gangster-Regel“).
- **Bäckerei Pepe** neben Bäckermeister Pepe in Downtown (Haus x −22…−10, z −124…−112, Tür zur Straße): Brötchen, Brezel, Croissant, Käsebrötchen, Pan Cubano, Erdbeerkuchen, Donut, Frühstückspaket (heilen wie im Café). Nach der Mission „Die Bäckerei-Sabotage“ alles zum halben Preis. Innenraum `v_bakery` (stores.js, ox −1620), Eintrag `bakery` in `venues.js` (Treffpunkte können jetzt ohne Spiele/Leute auskommen und einen Rabatt haben). Test: `v30bakery.py`.
- Technik: `makeGuard`, `loot`, `crime` in `kact.js`; Ereignisse `nc-loot` (→ `M.addMoney`) und `nc-crime` (→ `WN.crime`) in `main.js`. Test: `v29action.py`.
- Hinweis für Tests: Unter SwiftShader läuft die Spielzeit stark verlangsamt – Wachen brauchen dort 20–30 s, bis sie einen stehenden Spieler erreichen.

## 5e. Neu in v31 (Polizei nachjustiert – Gesetze einhalten soll sich lohnen)
- **Untertauchen:** Solange dich keine Streife sieht, läuft eine Uhr (Anzeige `#hideInfo` unter den Sternen). Die Fahndung endet dann komplett: 1★ nach 25 s, 2★ nach 40 s, 3★ nach 150 s. Bei 4★ und 5★ endet sie nie von allein – nur Mastermind hilft. Wirst du gesehen, beginnt die Uhr von vorn. (Nach dem letzten Sichtkontakt dauert es zusätzlich ~12 s, bis die Polizei dich „verloren“ hat.)
- **Polizeitempo je Stern** relativ zu deinem Sprint (`E.RUN_SPEED` = 8,5): zu Fuß 1★ 80 %, 2★ 100 %, 3★ 112 %, 4★ 120 %, 5★/SWAT 130 %. Streifenwagen entsprechend (bei enger Verfolgung im Auto: 1★ 3 langsamer als du, 2★ gleich, ab 3★ schneller).
- Hinweise beim Aufstieg auf 2★, 3★ und 4★ erklären die neuen Regeln. Werte in `wanted.js` (`HIDE`, `FOOT`, `CAR`, `CAR_PLUS`). Test: `v31police.py`.

## 5f. Neu in v32 (lebendigere Stadt)
- **Autoklau:** Zieht man jemanden aus einem fahrenden KI-Auto (nicht Polizei/Boote), fällt der Fahrer auf der Fahrerseite auf den Boden, rappelt sich auf, läuft schimpfend weg und wird danach ein normaler Fußgänger (`ejectDriver` in `entities.js`). Dafür gibt es 8 unsichtbare Reserve-Plätze im Fußgänger-Pool (`SPARE_PEDS`, `st:'off'`); sind alle belegt, wird der älteste wiederverwendet. Off-Plätze sind von Treffern/Flucht ausgenommen.
- **Fußgängerdichte je Viertel:** `STREET_PEDS = 155` Straßenfußgänger (vorher ca. 50), verteilt nach `PED_DENSITY` (Downtown 1.0 … Everglades 0.05). Strand unverändert (46). Insgesamt ca. 207 sichtbare + 8 Reserve, weiter als InstancedMesh (gleiche Draw-Calls). Test: `v32peds.py`.

## 5g. Neu in v33 (Prügeleien)
- **Fahrer wehren sich:** 30 % der rausgeworfenen Fahrer (`FIGHT_CHANCE` in `entities.js`) stehen auf, laufen zum Auto (Tempo 5,4 – zu Fuß rennend entkommt man), ziehen den Spieler aus *ihrem* Wagen, wenn der langsamer als 3,5 ist, und schlagen zu (`FIGHT_DMG = 7` LP, alle 1,1 s). Sie geben nach 22 s, bei >45 m Abstand oder wenn der Spieler K.o. ist auf. Umgehauen stehen sie wieder auf und kämpfen weiter, bis das Zeitbudget abgelaufen ist. Während Missionen und in Innenräumen gibt es keine Wehrer (`hooks.busy` = `GK.actRunning() || I.current()`).
- **K.o.-Grenze:** Jede Figur zählt, wie oft sie umgehauen/angefahren wurde (`knock`, `KO_LIMIT = 3`). Beim 4. Mal bleibt sie ohnmächtig liegen (💫-Sprite, max. 6 gleichzeitig). Sie verschwindet erst, wenn der Spieler mehr als 70 m entfernt ist und 20 s vergangen sind (normale Fußgänger tauchen dann zu Hause wieder auf, Reservefiguren werden frei).
- **Lebenspunkte immer sichtbar** (Balken + Zahl, `#hp`). `#hideInfo` ist dafür auf 302 px nach unten gerückt.
- **Niederlage in der Stadt:** Sanitäter bringen den Spieler zur Garage am Haus (`GA.START`); im Sumpf weiter die Ranger. Behandlungskosten wie bisher max. $200. Test: `v33fight.py`.

## 5h. Neu in v34
- **K.o. ist eine schwere Tat:** Wer eine Figur ohnmächtig schlägt oder fährt, hat sofort mindestens 2★ (`crime('ko')` in `wanted.js` setzt `wanted = max(wanted, 2.05)`). Wer schon mehr Sterne hat, bekommt keine dazu. Test: `v34ko.py`.

## 5i. Neu in v35: Akte Zellbiologie (Bio, 4 Kapitel, beide Modi)
- Modul `kzelle.js` (Fragen `zm*`, `zo*`, `zb*`, `zs*` mit `_k`-Varianten), Aktionen `zmikro_0…zosmose_1` in `kactdata.js`, Orte in `world.js` (`KURS_NEW`, „Runde 3“), Fach `zelle` in `kurs.js` (Standard-Tracks: Profi = Oberstufe/EF, Kleinkrimineller = Sek I), eingehängt in `gkurs.js` (MIS jetzt 83).
  1. **Der Veggie-Schwindel** (Mikroskop & Zelltypen): Proben sammeln mit Koch als Wächter → `lab_micro` (Objektiv, Feintrieb, Gesamtvergrößerung, Muskelfasern ohne Zellwand im „Veggie“-Burger finden).
  2. **Golgi Logistics** (Zellorganellen): Schleichen → `lab_cell` (Organellen ↔ Abteilungen; Profi: Sekretionsweg Ribosom→ER→Vesikel→Golgi→Vesikel→Exocytose; Klein: Pflanzen-/Tierzelle umschalten).
  3. **Der Membran-Dealer** (Biomembran): Verfolgung mit Lügen-Karten → `lab_membrane` (Doppelschicht ausrichten, Teilchen über Lipidschicht/Kanal/Carrier/gar nicht schicken).
  4. **Die Salz-Brüder** (Diffusion & Osmose): Kanister zerlegen (vandal) → `lab_osmosis` (Kartoffelstäbchen-Massenkurve, isotonischer Punkt; Plasmolyse/Deplasmolyse; Profi: rotes Blutkörperchen hypo/iso/hyper).
- Test: `v35zelle.py` (Rätsel beider Modi, alle 4 Labs profi+klein bis „fertig“).

## 5j. Neu in v36: Akte „Stationen des Lebens“ (Bio, 4 Kapitel, Profi = Oberstufe, Klein = Kl. 8–10)
- Rahmenhandlung Organhandel (Ring um „Dr. Ersatzteil“) als Unterrichtsproblem, das der Organspende ein Argument liefert. Regeln: keine OP- oder Verletzungsszenen; die persönliche Spendeentscheidung wird nie bewertet (auch „Nein“ ist richtig); Übungsausweise nur für erfundene Personen.
- Modul `kleben.js` (Fragen `ln*`, `lh*`, `lt*`, `ls*`), Aktionen `lniere_0…lspende_1`, Orte „Runde 4“ in `KURS_NEW`, Fach `leben` in `kurs.js`, MIS jetzt 87.
  1. **Die Wartezimmer-Haie** (Niere): Vermittler beschatten → `lab_kidney` (Stoffe durchs Nephron; ADH- bzw. Trinkregler → Harnmenge).
  2. **Die Container-Klinik** (Transplantation & Organhandel): Beweisfotos mit Wachmann → Flucht zum Transplantationszentrum → `lab_match` (AB0-Passung, Profi: HLA, Immunsuppression zu wenig/zu viel/richtig).
  3. **Die Gerüchteküche** (Hirntod): Fake-Flyer abreißen → `lab_braindeath` (IHA-Diagnostik nach Richtlinie, Monitore EKG/Beatmung/EEG, zweite unabhängige Ärztin).
  4. **Dr. Ersatzteils letzter Deal** (Organspende): Verfolgung mit Mythen-Karten → `lab_donation` (Übungsausweise, Altersgrenzen 14/16, DSO-Zahlen 2025).
- Rechtsstand im Spiel: „Stand Ende 2026: Entscheidungslösung, Widerspruchslösung im Bundestag in Beratung“ – **nach einer Gesetzesänderung `ls1`, `lspende`-Rätsel, `merk` anpassen!** Zahlen: DSO-Jahresbericht 2025 (985 Spender, 3.256 Organe, 8.199 auf der Warteliste).
- Synapse und Mitose/Meiose gibt es bereits: Neurobiologie Kap. 2/3, Genetik Kap. 3. Test: `v36leben.py`.

## 5k. Neu in v37: Akte „Pflanzen & Blüten“ (Bio, 4 Kapitel, Profi = Kl. 9/10, Klein = Kl. 5/6)
- Modul `kpflanze.js` (Fragen `pp*`, `pb*`, `pe*`, `ps*`), Aktionen `pbau_0…psamen_1`, Orte „Runde 5“ in `KURS_NEW`, Fach `pflanze`, MIS jetzt 91. Neue Zerlege-Art `kind: 'drone'` (Sprühdrohne) in `kact.js`.
  1. **Der Palmen-Klau** (Organe & Wassertransport): Jungpflanzen zurückholen (Wächter) → `lab_xylem` (Sellerie-Versuch: Wind, Sonne, Tüte, Blätter – Variablenkontrolle).
  2. **Die blauen Rosen** (Blütenaufbau): Schleichen → `lab_flower` (von außen nach innen zerlegen, Legebild, Stielquerschnitt; Profi: Blütenformel K5 C5 A∞ G∞).
  3. **Der Bienen-Krieg** (Bestäubung & Befruchtung): Sprühdrohnen zerlegen (vandal) → `lab_pollen` (Biene steuern, Kreuzbestäubung, falsche Art, Pollenschlauch, Gift-Test).
  4. **Das tote Saatgut** (Samen & Keimung): Lieferwagen beschatten → `lab_germ` (Keimschalen: Wasser/Temperatur/O₂/Licht einzeln variieren, totes Saatgut).
- Test: `v37pflanze.py`.

## 5l. Neu in v38: Gegen Polizisten kämpfen
- Polizisten zu Fuß sind Trefferziele (`o.tgt` in `state.extra`, `hitOfficer` in `wanted.js`). Ausdauer: normal 2, SWAT 4 (Faust 1, Schläger 2, Pfefferspray 3, Taser/Schrotflinte 4). Ausdauer weg → 3,5–7 s am Boden (SWAT ×0,7), in der Zeit keine Festnahme und keine Sicht → Fluchtfenster. Wasserpistole: nur verlangsamt.
- Jeder Angriff: `crime('copassault')` (+0,8, max. alle 1,5 s). Mehr als 3-mal umgehauen → K.o. (bleibt liegen, verschwindet ab 70 m), `copko` + Regel „K.o. = mind. 2★“.
- Festnahme zu Fuß nicht mehr sofort: Der Polizist packt (Hinweis), nach 1,1 s im Griff ist man festgenommen – zuschlagen oder wegrennen löst den Griff. Test: `v38copfight.py`.

## 5m. Neu in v39
- **Geparkte Autos aufbrechen:** Die 146 statischen Parkplatz-Autos (`build.parked`, instanziert) zeigen den Knopf „🔓 Aufbrechen“. Minispiel in `carbreak.js`: Zeiger pendelt, im grünen Bereich tippen setzt einen Stift (Kleinwagen/Pick-up 3, Limousine/SUV 4 Stifte, schmalere Zone und schneller). 3 Fehler → Autoalarm (`caralarm` +0,9). Erfolg → Instanz ausgeblendet, Kollisionsbox `dead`, echtes Fahrzeug gleichen Typs/Farbe entsteht, Spieler sitzt drin (`E.enterVehicleDirect`), `carbreak` +0,35. Abbrechen jederzeit. Nach Neuladen stehen alle Autos wieder.
- **Steuerung in Häusern:** Die Innenkamera schaut immer nach Norden (−z); die Steuerung nutzte bisher den Kamerawinkel von draußen. Jetzt gilt drinnen fest `camYaw = π` (oben = Norden, rechts = Osten). Test: `v39parked.py`.

## 5n. Neu in v40: Waffenkoffer
- Gekaufte Waffen lagen schon immer dauerhaft in `save.weapons` (Festnahme und K.o. nehmen nur Geld) – geprüft. Verloren ging nur die **ausgerüstete** Waffe beim Neuladen, und man konnte nur blind durchschalten.
- Neu: Knopf „Koffer“ (immer sichtbar) öffnet `openArsenal()` in `main.js`: alle 8 Waffen, gekaufte zum Ausrüsten, fehlende gesperrt mit Preis und Missionsgrenze. Ausgerüstete Waffe wird als `save.eqWeapon` gespeichert und beim Laden wieder angelegt. Festnahme-Text sagt „Deine Waffen behältst du“. Test: `v40arsenal.py`.

## 5o. Neu in v41
- **Lenkstufen:** Sehr sanft (0,5) · Sanft (0,7, neuer Standard) · Mittel (1,0); alte Einstellung „Direkt“ wird zu „Mittel“. Bei hohem Tempo zusätzlich gedämpfte Gierrate (√(35/v)).
- **Fahrzeuge:** Beschleunigung ×0,9 und nach oben abflachend (1 − 0,55·(v/max)²); Endgeschwindigkeiten neu (km/h): Supersportwagen 340, Muscle 280, Sport 270, Cabrio 250, Luxus 240, Polizei 230, Limousine/Taxi 190, SUV 185, Pick-up 175, Kleinwagen 165, Van 150. Boote unverändert. 0–100: kaum langsamer (z. B. Super 1,0 → 1,1 s, Limousine 2,0 → 2,3 s).
- **Pistole** ($8.000, ab 11 Missionen, `WP.pistol`, Art `sleep`): Reichweite 20 m, Getroffene werden sofort bewusstlos (K.o.-Zustand, kein Blut) → Regel „K.o. = mind. 2★“; Polizisten ebenfalls bewusstlos (`copko`); Alligatoren ziehen sich zurück. Test: `v41speed.py`.

## 5p. Neu in v42: Verfolgungsziele markiert
- Aktionen mit beweglichem Ziel tragen `follow: 'person'` (chase) bzw. `follow: 'car'` (tail). `GK.followTarget()` liefert die Position; `updateFollowMark` in `main.js` zeichnet darüber einen großen, drehenden, wippenden Pfeil (pink/gelb leuchtend) und einen pulsierenden Ring am Boden – `depthTest: false`, also auch hinter Häusern sichtbar; Größe wächst mit der Entfernung. Zusätzlich ein Kartenpunkt („🏃“/„🚗“, am Kartenrand festgeklemmt). Test: `v42follow.py`.

## 5q. Neu in v43: Waffenladen repariert
- **Fehler seit v41:** Für die neue Pistole fehlte das Ausstellungsmodell im Laden (`WGEO.pistol` in `stores.js`) → beim Aufbau von „Bullseye“ brach der Code ab, im Laden ging nichts mehr. Modell ergänzt; außerdem Fallback, damit ein fehlendes Modell den Laden nie wieder lahmlegt.
- Gekaufte Waffen werden sofort ausgerüstet; doppelter Kauf ausgeschlossen; Pistole in `DOWN_T`/`DMG` ergänzt.
- **Checkliste für neue Waffen:** `entities.js` (WP + Modell + Armhaltung), `shop.js` (WEAPONS), `stores.js` (WGEO), `main.js` (WEAP, WICON, WNAME, hornLabel), `wanted.js` (DOWN_T, DMG). Test `v43weapons.py` prüft Laden, Sperren, alle Käufe, jede Waffe im Einsatz, Festnahme, Koffer.

## 5r. Neu in v44
- Waffen sind nur noch über das Geld freigeschaltet, nicht mehr über abgeschlossene Missionen (`ok = true` in `renderShop`, keine Prüfung in `buyWeapon`, Schilder im Laden und Koffer ohne Missionsgrenze). Das Feld `missions` in `WEAPONS` ist ohne Wirkung und bleibt nur als Notiz stehen.

## 5s. Neu in v45: Akte „Mechanik: Kraftwandler“ (Physik, Fach-ID `kraftw`, Modul `kkraftw.js`)
- Eigene Akte neben „Bewegung & Kraft“ (`mech`/`kmech.js` – nicht verwechseln!). Kapitel `kwfeder` (Kräfte, Hooke, Masse/Gewichtskraft – Federwaagen-Betrug, `lab_spring`), `kwhebel` (Hebel, Brechstange – `lab_lever`), `kwrolle` (Rollen, Flaschenzug, Tresor – Transport + `lab_pulley`), `kwenergie` (Arbeit, Energie, Leistung – Verfolgung im Skatepark, `lab_energy`). Fragen `wk*`, `wh*`, `wf*`, `wa*`. Bezug: VISION PHY-KRF-01, PHY-HEB-01, PHY-FLZ-01, PHY-ARB-01.
- Neue Werkzeuge in `tests/`: `pickspots.py N MIN` (freie Orte), `register.py spec.json` (trägt eine Akte überall ein, bricht bei doppelten IDs ab), `pack.sh` (Version + Pakete). Test: `v45kraftw.py [lab]`.

## 5t. Neu in v46: Akte „Haus- und Nutztiere“ (Bio, Fach-ID `tiere`, Modul `ktiere.js`, Profi = Kl. 7/8, Klein = Kl. 5/6)
- Kapitel `thund` (Wolf → Hund, Zucht/künstliche Selektion, illegaler Welpenhandel – Beschattung + `lab_dog` Zucht-Simulator mit Kontrollgruppe), `trind` (Wiederkäuer, vier Mägen, Gebiss, Milch-Panscherei über Dichte – Schleichen + `lab_rumen`), `thuhn` (Eiercode 0–3, Ei-Aufbau, Frischetest, Umstempel-Betrug – Sammeln mit Wächter + `lab_egg`). Fragen `th*`, `tr*`, `te*`. Bezug: VISION BIO-PET-01, BIO-CAT-01, BIO-CHK-01.
- `register.py` trägt neue Akten jetzt robust direkt hinter `...PFLANZE` in `MIS` ein und bricht ab, wenn das misslingt. Test: `v46tiere.py [lab]`.

## 5u. Neu in v47: Akte „Humangenetik“ (Bio, Fach-ID `hgen`, Modul `khgen.js`, Profi = Oberstufe, Klein = Kl. 9/10)
- Kapitel `hgstamm` (Stammbaum-Symbole, Erbgänge, Blutgruppen-Ausschluss – falscher Erbe, Verfolgung + `lab_pedigree`), `hgkaryo` (Karyogramm, Trisomie 21, Turner – Fake-Gentest-Labor, Schleichen + `lab_karyo`), `hgerb` (intermediärer Erbgang Wunderblume, Kodominanz – Transport + `lab_wunder` mit Kreuzungsschema), `hgmuko` (Mutationsarten, Mukoviszidose/CFTR, Schweißtest – „Wunderheiler“, Beschattung + `lab_sweat`). Fragen `hghs*`, `hghk*`, `hghw*`, `hghm*` (die Kurz-IDs `hs*`/`hk*` waren schon belegt).
- Haltung: Menschen mit Trisomie oder Erbkrankheit sind nie Täter oder Problem; die Betrüger sind es. Eine Betroffene (Lena) ist Auftraggeberin. Test: `v47hgen.py [lab]`.

## 5v. Neu in v48: Akte „Bewegungsapparat“ (Bio, Fach-ID `bewap`, Modul `kbewap.js`, Profi = Kl. 7/8, Klein = Kl. 5/6)
- Kapitel `bskel` (Skelett, Knochenbau, Bruchheilung, Essig-/Glühversuch – gefälschte Röntgenbilder, Verfolgung + `lab_xray`), `bgelenk` (Gelenktypen, Gelenkaufbau – gestohlene Armprothese, Beschattung + `lab_joint`), `bmuskel` (Gegenspielerprinzip, Sehnen, Unterarm als Hebel – manipuliertes Armdrücken, Sammeln mit Türsteher + `lab_arm`). Fragen `bwk*`, `bwg*`, `bwm*`. Bezug zur Akte `kraftw` (Hebelgesetz). Test: `v48bewap.py [lab]`.

## 5w. Neu in v49: Akte „Biomoleküle“ (Bio, Fach-ID `biomol`, Modul `kbiomol.js`, Profi = Oberstufe, Klein = Kl. 9/10)
- Kapitel `bmkh` (Zuckerarten, Iod/Fehling/GOD, Saccharose nicht reduzierend – gestreckter Honig, Sammeln mit Wächter + `lab_sugar`), `bmfett` (Triglycerid, gesättigt/ungesättigt, Phospholipide, Hinweis vs. Beweis beim Kühlschranktest – gefälschtes Olivenöl, Beschattung + `lab_fat`), `bmprot` (Aminosäuren, Strukturebenen, Denaturierung, Biuret vs. Stickstoff-Messung/Amino-Spiking – Proteinpulver, Verfolgung + `lab_biuret`), `bmglyk` (Glykolyse-Bilanz, alkoholische/Milchsäure-Gärung, NAD⁺-Regeneration – Süßstoff-Sabotage, Schleichen + `lab_yeast` mit Ballon-Gärversuch und Temperaturwahl). Fragen `bmk*`, `bmf*`, `bmp*`, `bmg*`.
- Abgrenzung: Die Grund-Nachweise (Kl. 5–7) bleiben in `kkoerper.js`; Zellatmung/Energie im Sport in `kstoff.js`. Test: `v49biomol.py [lab]`.

## 5x. Neu in v50: Deutlichere Navigation
- HUD-Kompass (`#nav` in `template.html`): 52-px-Kreis mit SVG-Pfeil statt kleinem ▲, darunter das Richtungswort (`#navTurn`: geradeaus / halb links / links / … / umdrehen) und die Entfernung. Liegt das Ziel hinter der Kamera (> 140°), wird der Kreis pink (`#nav.back`). Der Drehwinkel wird stetig fortgeschrieben (`navRot`), damit der Pfeil beim Übergang ±180° nicht einmal komplett herumwirbelt.
- 3D-Leitpfeil (`makeGuide`/`updateNav` in `main.js`): zu Fuß ein Pfeil-Schild (Sprite) über dem Kopf, gedreht wie der Kompass (oben = geradeaus, unten = umdrehen); im Auto ein flacher, pulsierender Pfeil auf der Straße 4 m neben dem Wagen in Weltrichtung zum Ziel. Ab 12 m vor dem Ziel ausgeblendet (dann übernimmt die Lichtsäule). Ein flacher bzw. räumlicher Pfeil über dem Kopf wurde verworfen: Er ist bei Ziel vorne/hinten genau von der Spitze aus zu sehen und dann unlesbar. Test: `v50nav.py`.

## 5y. Neu in v51: Akte „Druck & Fliegen“ (Physik, Fach-ID `druck`, Modul `kdruck.js`, Profi = Kl. 9/10, Klein = Kl. 7/8)
- Kapitel `dluft` (Luftdruck, Saugnapf F = Δp·A, Höhenabhängigkeit, Magdeburger Halbkugeln – Fassadenkletterer, Verfolgung + `lab_suction`), `dhydro` (Schweredruck, Pascal, hydraulische Presse inkl. Wegverhältnis, Taucher – Schrottpresse, Schleichen + `lab_hydraulic`), `dfall` (freier Fall, Luftwiderstand ~ v², Endgeschwindigkeit, Fallschirm, v-t-Diagramm – abgeworfene Schmuggelpakete, Sammeln mit Kurier + `lab_fall`), `dflug` (vier Kräfte, Auftrieb ~ v², Anstellwinkel, Strömungsabriss – Lastdrohnen, Zerstören + `lab_wing`). Fragen `drl*`, `drh*`, `drf*`, `drw*`.
- Abgrenzung: Dichte & statischer Auftrieb (Archimedes) bleiben in `kmech.js` (Kapitel `mdruck`). Test: `v51druck.py [lab]` (wartet beim Fallversuch auf die „Aufprall“-Meldung).

## 5z. Neu in v52: Akte „Wetter, Erde & Weltall“ (Fach-Gruppe Physik, Fach-ID `erde`, Modul `kerde.js`, Profi = Kl. 7/8, Klein = Kl. 5/6)
- Kapitel `wjahr` (Achsneigung, Einfallswinkel, Südhalbkugel, Perihel-Mythos – Reisebüro-Schwindel, Sammeln mit Wächter + `lab_season`), `wwetter` (Wetter vs. Klima, Messgeräte, Klimadiagramm Nice City/Berlin, Wasserkreislauf – Wetter-Hacker, Beschattung + `lab_climate`), `wsturm` (Hurrikan-Entstehung, Saffir-Simpson, Gewitter-Entfernung, seriöse Warnungen – Fake-Evakuierung, Verfolgung + `lab_storm`), `wvulkan` (Plattengrenzen, Vulkanausbruch, Seismogramm P/S, Magnitude, keine Vorhersage – Erdbeben-Orakel, Transport + `lab_quake`), `wmond` (Mondphasen, gebundene Rotation, Finsternisse, Weltraumvertrag – Mondgrundstücke, Schleichen + `lab_moon`). Fragen `wej*`, `wew*`, `wes*`, `wev*`, `wem*`.
- Läuft unter der Fach-Überschrift „Physik“ (die Logbuch-Gruppierung kennt bisher nur Biologie/Physik); inhaltlich sind Jahreszeiten, Klima, Plattentektonik Erdkunde-Themen. Klimadiagramme sind gerundete Mittelwerte und nicht im Walter-Lieth-Maßstab (10 °C ≙ 20 mm). Test: `v52erde.py [lab]`.

## 5za. Neu in v53: Akte „Elektronik & Codes“ (Physik, Fach-ID `elektro`, Modul `kelektro.js`, Profi = Kl. 9/10, Klein = Kl. 7/8)
- Kapitel `ediode` (Diode, LED, Durchlass/Sperrrichtung, Vorwiderstand, Gleichrichter – manipulierte Ampeln, Beschattung + `lab_diode`), `etrans` (Transistor als Schalter/Verstärker, LDR-Dämmerungsschalter, I_C = B·I_B – Taschenlampen-Trick der Einbrecher, Schleichen + `lab_transistor`), `emorse` (Morsecode, Codierung vs. Verschlüsselung, variable vs. feste Codelänge/ASCII – Lichtsignale vom Frachter, Verfolgung + `lab_morse` mit Abspielen und selbst SOS senden), `espeaker` (Lautsprecher/Lorentzkraft, dynamisches Mikrofon/Induktion, Frequenz–Tonhöhe, Amplitude–Lautstärke – Wanzen im Rathaus, Sammeln mit Hausmeister + `lab_speaker` mit WebAudio-Ton). Fragen `eld*`, `elt*`, `elm*`, `els*`.
- Binärzahlen und 5G wurden bewusst NICHT doppelt gebaut: Sie stehen schon in der Akte „Informationsübertragung“ (`kinfo.js`, Kapitel `ddigital`, `dfunk`). Test: `v53elektro.py [lab]`.

## 5zb. Neu in v54: Sonderakte „Erwachsenwerden“ (Bio/Sexualerziehung, Fach-ID `erw`, Modul `kerw.js`, „Ausführlich“ = Kl. 7/8, „Grundlagen“ = Kl. 5/6)
- **Standardmäßig ausgeblendet.** Freischaltung je Gerät (localStorage `nc_erw`) in der Lehreransicht (mit Hinweis auf Elterninformation, danach Neuladen) oder per Link mit `#erwachsen`. Umsetzung: `K.ERW_ON` in `kurs.js` entfernt das Fach vor dem Aufbau von `CHAPTERS`; in `gkurs.js` steht `...(K.ERW_ON ? ERW : [])`. Organisatorische Sperre, kein Manipulationsschutz.
- Behutsame Gestaltung: keine Wachen, keine Fahndung, keine Polizei; Schritt 1 ist Sammeln/Transport, Rätsel klären Gerüchte. Nur schematische Grafiken (Zeitleiste, Zyklus-Kreis, Balken). Eigener ruhiger Modus-Dialog (Schulsozialarbeiterin statt „Mastermind“), Modusnamen „Ausführlich/Grundlagen“ (`trackName`).
- Kapitel `epub` (Pubertät, Hormonsteuerung, individuelles Tempo – Gerüchte-App + `lab_puberty` Mythos/Fakt + Altersbänder), `ezyklus` (Zyklusphasen, Hormone schematisch, Eisprung ≈ 14 Tage vor nächster Periode, keine „sicheren Tage“ – Zyklus-App + `lab_cycle`), `everhuet` (Methoden, Pearl-Index-Spannen, nur Kondom schützt vor STI, CE/Haltbarkeit, Selbstbestimmung – gefälschte Kondome + `lab_contra`). Fragen `ewp*`, `ewz*`, `ewv*`.
- `register.py` prüft jetzt zusätzlich doppelte Top-Level-Konstanten in `klabs.js`. Test: `v54erw.py [lab]` (prüft auch, dass die Akte ohne Freigabe nicht vorhanden ist).

## 5zc. Neu in v55: Ergänzungskapitel in sechs bestehenden Akten (Modul `kextra.js`, Konstante `EXTRA`)
- Immunbiologie 5 `iresist` Antibiotikaresistenz (Selektion, Plasmide, MRSA, Reserveantibiotika – Pillenhändler, Verfolgung + `lab_resist`), Evolution 5 `evsynth` Synthetische Evolutionstheorie (Lamarck/Darwin/Synthese, Evolutionsfaktoren, Gendrift, Hardy-Weinberg – „GeneGym“, Schleichen + `lab_drift`), Ökologie 5 `owald` Wald & Klimaregeln (Stockwerke, Zersetzer, Bergmann/Allen, O/V – Fennek im Privatzoo, Beschattung + `lab_allen`), Stoffwechsel 5 `scalvin` Lichtreaktion & Calvin-Zyklus (Wirkungsspektrum, Engelmann, RuBisCO – grüne Grow-Lampen, Sammeln + `lab_lightspec`), Schall & Wärme 5 `ateilchen` Teilchenmodell (Aggregatzustände, Schmelz-/Verdampfungswärme, Sublimation – Trockeneis-Bande, Verfolgung + `lab_particles`), Energieversorgung 6 `emagnet` Magnete & regenerative Energien (Pole, Ferromagnetismus, Erdmagnetfeld, Tagesbilanz Solar/Wind/Speicher – Windpark-Saboteur, Schleichen + `lab_energymix`).
- Fragen `xr*`, `xs*`, `xw*`, `xc*`, `xt*`, `xm*` (je mit dem Fach-Etikett der Ziel-Akte). Neues Werkzeug `register_extra.py` hängt Kapitel an bestehende Fächer an (n = nächste Nummer). Kapitel werden wie gewohnt erst nach dem vorherigen Kapitel der Akte freigeschaltet. Test: `v55extra.py [lab]`.

## 5zd. Neu in v56: Begehbare Gebäude + mehr Tiere
- **`homes.js`**: Rund 440 Gebäude sind begehbar (Privathäuser, Wohnblöcke, Hochhäuser, Hotels). Der Eingang ist der schon gezeichnete (Haustür `b.door` bzw. neu `b.entry` aus `build.js`, nur wenn dort eine Glastür gezeichnet wurde); Gebäude nahe Missions-/Laden-Orten sind ausgenommen. Innenräume entstehen erst beim Betreten (`I.registerLazy`, Startwert pro Gebäude → immer gleiche Einrichtung) und werden beim Verlassen samt Etagen abgebaut (`def.group`, neu `I.ensure`, `I.has`, `def.parentLabel` in `interior.js`).
  - Privathaus: Wohn-/Schlafbereich + Küchenecke, zufällige Möbel; Bewohner schimpft, gibt `crime('trespass')` (mindestens 1 Stern) und schubst (7 HP/1,1 s). Wohnblock: öffentliches Treppenhaus mit Klingeln/Briefkästen. Hochhaus/Hotel: Lobby + 1 Etage (2 bei > 60 m) per Aufzug (Bodenmarkierungen).
  - Easter Egg: höchstes Hochhaus („Skyline Tower“), oberste Etage „Chefetage“: Zettel mit Rätsel → Code **9821**, Tresor 10 000 $, einmalig (`save.towerSafe`), `crime('safe')` (mindestens 1 Stern).
  - Knock-out in einem Innenraum verlässt den Raum zuerst (`I.exit()` im knockout-Hook).
- **`fauna.js`**: je Art ein InstancedMesh: Weißer Ibis (42, Wiesen, flieht), Braunpelikan (15 auf Stegen + 5 im Gleitflug), Grüner Leguan (22, als eingeschleppt gekennzeichnet), Meeresschildkröte (7 vor dem Strand), Florida-Panther (2, Sumpf, sehr scheu). Erste Begegnung → Steckbrief-Toast (`save.fauna`). Tests: `v56homes.py`, `v56fauna.py`.

## 5ze. Neu in v57: Nachbarschaftshilfe (19 Zufallsbegegnungen)
- 19 Privathäuser (Westchester, Little Havana, Coral Gables; Mindestabstand 45 m, fester Startwert) tragen ein gelbes Schild „HILFE GESUCHT!“ neben der Haustür. Nicht auf der Karte, nicht in der Lehreransicht. Kontext „🔔 Klingeln“ → Bewohner bittet herein (kein Stern, kein Angriff), Gesprächspunkt neben dem Sofa öffnet die Aufgabe; danach Belohnung 100–250 $ und `save.help[lab] = true` (einmalig), später nur Grüßen.
- Aufgaben als Labs `help_*` in `klabs.js` mit eigenem Rahmen `HL()` (Tag „NACHBARSCHAFTSHILFE“, Bild/Emoji-Szene, Entscheidungsreihen mit Haken, 1 Abschlussfrage). Schwierigkeit nach dem Modus der zugehörigen Akte, ohne gewählten Modus die leichte Variante (`klHelp`).
- Physik: Sicherung (P = U·I, 16 A), Lichterkette (Reihe/parallel), Standby (kWh, Kosten), Marmeladenglas (Ausdehnung), Klavier (Flaschenzug), Lesebrille (Sammellinse), Dämmung. Biologie: Pflanze & Dünger (Osmose), Hund & Schokolade (Theobromin → Tierarzt), Blutzucker (Insulin → Ärztin), Nussallergie (Zutatenliste, Notruf 112), Aquarium (Fotosynthese/Atmung), Antibiotika-Reste, Schimmelbrot, Bienenschwarm (Bestäubung → Imkerin), Sonnenbrand (UV, LSF), Karies, Raucherhusten, Kompost (Zersetzer). Gesundheitsthemen enden immer bei „Erwachsene/Ärztin/Notruf“.
- Test: `v57help.py [lab]` (löst alle 19 Aufgaben in beiden Modi per Seiten-Skript).

## 5zf. Neu in v58: Multiplayer (Cloudflare + GitHub)
- Details, Einrichtung und kritische Punkte: **`MULTIPLAYER.md`** im Repository-Hauptordner.
- Repository: `miami/` (Spiel), `tests/`, `cloudflare/` (Server), `.github/workflows/deploy.yml` (baut und veröffentlicht bei jedem Push auf `main`). `miami/dist/` wird nicht mehr eingecheckt, der Workflow baut es.
- Server: Cloudflare Worker `cloudflare/src/worker.js` liefert das Spiel und `/api/*` aus:
  - `POST /api/login` mit Raumcode + Name + PIN
  - `GET/PUT /api/save` für den Cloud-Spielstand
  - `GET /api/board` für die Rangliste
- `/ws` führt zum Durable Object `Room` (`room.js`), eins pro Raumcode. Es nutzt WebSocket-Hibernation und leitet Zustand (`s`), Outfit (`o`), Emote (`e`) und Chat (`c`) weiter.
- Datenbank D1 `nice-city-db` mit den Tabellen `players`, `sessions`, `saves` und `chat` (`cloudflare/migrations/`).
- Client `miami/src/mp.js`:
  - Mitspieler als `makePersonGroup` + `SH.applyOutfit(o, parts)` bzw. `E.makeVehicleVisual(type, color)` (neu, ohne Physik)
  - Interpolation mit 250 ms Verzögerung, Namensschild als Sprite (Sterne, Emote, Sprechblase), Minimap/Karte über `MP.mapMarkers()`
  - Knopf `#bNet` und Fenster `#mpPanel`
- Cloud-Sicherung: `M.onPersist` (neu) löst nach 15 s einen Upload aus. Beim Anmelden wird der Cloud-Stand verglichen (`M.importData`, neu). `profileLoaded()` in `main.js` frischt danach alle Systeme auf.
- Server-Adresse: Standard ist dieselbe Adresse wie das Spiel. Für Netlify zur Bauzeit `NC_SERVER=… node build.mjs` (esbuild-`define __MP_SERVER__`) oder im Spiel unter 🌐 → Erweitert.
- Lokal testen: siehe `MULTIPLAYER.md` (`wrangler dev`, Port 8787). Getestet mit zwei Browsern:
  - Sichtbarkeit zu Fuß und im Auto
  - Chat mit Filter
  - Betreten und Verlassen des Raums
  - Cloud-Spielstand auf einem neuen Gerät und Auswahl bei Konflikt
  - automatische Wiederanmeldung nach Neuladen
  - Offline-Betrieb über `file://`
- `window.NICECITY.mp` für Tests: `login(room, name, pin)`, `send`, `remotes`, `chat`, `state`, `uploadSave`.

## 5zg. Neu in v59: Beitreten nur mit dem Klassennamen
- Kein Name-/PIN-Formular mehr: Im 🌐-Fenster steht nur das Feld **Klasse**. Jede Klasse ist ein eigener Raum (Durable Object pro Klasse), mit eigener Rangliste.
- Normalisierung (`cleanRoom` in `cloudflare/src/util.js`): Großschreibung; Leerzeichen, Punkte und Bindestriche fallen weg (`8 b` = `8B`).
- Name = Spielerprofil vom Startbildschirm. Pro Profil erzeugt das Gerät einen geheimen 64-Hex-Schlüssel (`cfg.keys` in localStorage `niceCity.mp`). Er ist zugleich das Token (`POST /api/join {room, name, key}`).
  - Server: `players.dev_hash`, Migration `0002_klassen.sql`.
  - Doppelte Namen in einer Klasse sind erlaubt (`name_key = id`).
  - Alte PIN-Konten aus v58 werden vom Client verworfen (`account.v !== 2`).
- Folge: Ein Spielstand zieht nicht mehr per Login aufs andere iPad mit. Dafür gibt es weiter den Spielstand-Code.
- Neue und weiterspielende Spieler starten 1,5–4,5 m versetzt (`spreadStart()` in `main.js`). `v28test` G prüft deshalb nicht mehr die exakte Garagen-Position.

## 6. Inhalte (Stand v57)

- **Genetik** (8): DNA-Aufbau · Replikation · Mitose & Meiose · Mendel · Proteinbiosynthese · Epigenetik · RNA-Interferenz · Klonierung
- **Neurobiologie** (5): Reiz & Reaktion · Nervenzelle · Synapse & Nervengifte · Drogen & Sucht · Gehirn & Gedächtnis
- **Immunbiologie** (4) · **Gentechnik & Forensik** (5) · **Ökologie** (4) · **Evolution** (4) · **Stoffwechsel** (4) · **Hormone** (4)
- **Ernährung, Atmung & Kreislauf** (4): Verdauung · Atmung & Rauchen · Herz & Kreislauf · Blutgruppen
- **Sinnesorgane** (4): Auge · Akkommodation & Sehfehler · Ohr & Lärm · Haut & Tastsinn
- **Physik – Radioaktivität** (7) · **Informationsübertragung** (5) · **Energieversorgung** (5)
- **Physik – Bewegung & Kraft** (4) · **Elektrische Stromkreise** (4) · **Licht & Optik** (4) · **Schall & Wärme** (4)

## 7. Offene Punkte und Ideen

- Die Fragentiefe von Optik/Schall auf der leichten Stufe gegen Kl. 5/6 prüfen (interne Einordnung).
- Mögliche weitere Akten:
  - Physik Sek I: Magnetismus, Druck in Flüssigkeiten und Gasen
  - Biologie Sek I: Zellen & Mikroskopie, Pflanzen & Fotosynthese (Grundlagen)
- Auf dem iPad geprüft (v27): Flipper v2, Autolack, lange Lernansichten – in Ordnung.
- Auf dem iPad prüfen (v28): Garage einparken (Boxen breit genug?), „✕ Verlassen“ in langen Lernansichten erreichbar (Knopf bleibt beim Scrollen oben).
- Auf dem iPad prüfen (v29): Introns antippen in der Spleiß-Lernansicht (Treffer groß genug?), G4/G5 einmal komplett durchspielen.
- Geparkte Autos: Die Instanzfarbe tönt auch Scheiben und Chrom leicht mit (bewusst in Kauf genommen).
