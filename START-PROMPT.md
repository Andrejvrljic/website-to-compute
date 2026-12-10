Kopiere den folgenden Text als erste Nachricht in den neuen Chat und lade dazu die Datei `nice-city-projekt-v57.zip` hoch.

---

Ich arbeite an „Nice City“, einem GTA-artigen Three.js-Lernspiel für Biologie und Physik (Gymnasium NRW, iPad, Netlify). Im angehängten ZIP ist der komplette Projektstand (Version 57): Quellcode, fertiger Build, Testskripte und eine Übergabedatei.

Bitte so starten:
1. Entpacke das ZIP. Der Ordner `miami` muss nach `/home/claude/miami`, die Dateien aus `tests/` nach `/home/claude/`.
2. Lies zuerst `UEBERGABE.md` vollständig und dann `miami/MISSIONSREGELN.md`. Das sind verbindliche Regeln und meine Vorlieben.
3. Führe `npm install` im Ordner `miami` aus, baue mit `node build.mjs` und prüfe mit `pzall.py`, dass alles läuft. Falls Playwright/Chrome fehlen, installiere sie oder sag mir, was nicht geht.
4. Gib mir dann eine kurze Bestätigung: Version, Anzahl Akten und Missionen, ob Build und Test durchlaufen, und welche offenen Punkte du aus der Übergabe siehst.

Danach machen wir weiter. Antworte auf Deutsch, kompakt, als kritischer Sparringspartner. Neue Versionen lieferst du immer als `nice-city-vN.zip` (Inhalt = `dist/*`) für Netlify.
