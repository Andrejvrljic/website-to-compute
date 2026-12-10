# Arbeitsregeln für Claude in diesem Repository

## Nach jeder Änderung: alles selbst erledigen (ausdrücklicher Wunsch des Nutzers)
Der Nutzer sagt nur, was ins Update soll. Claude erledigt alles Weitere ohne Rückfrage:
1. Einbauen, testen (lokal mit `wrangler dev` + Playwright, passende Testskripte aus `tests/`), VERSION hochzählen, Doku anpassen.
2. Committen, auf den Arbeitsbranch pushen, **selbst einen Pull Request nach `main` erstellen** (offenen PR vom Arbeitsbranch aktualisieren statt einen zweiten anzulegen; ist der letzte schon gemergt, den Branch auf `main` bringen und neu anlegen).
3. Den GitHub-Probelauf („Nice City – Cloudflare Deploy“) abwarten. Ist er grün (oder läuft er bei reinen Doku-Änderungen gar nicht), den PR **selbst mergen** (`gh api -X PUT repos/Andrejvrljic/website-to-compute/pulls/<n>/merge -f merge_method=merge`). Ist er rot: Fehler beheben, nicht mergen.
4. Nach dem Merge den Deploy-Lauf auf `main` abwarten und die Seite https://nice-city.dinnerboneagg.workers.dev prüfen (mindestens `/api/health`, bei Spieländerungen einen kurzen Browsertest).
5. Geht online etwas kaputt: sofort einen Revert-PR erstellen, mergen und Bescheid geben.
6. Am Ende kurz melden: was drin ist, was getestet wurde, PR-Link, dass es online ist, und was der Nutzer auf dem iPad prüfen sollte.

## Projekt
- Spiel: `miami/` (Three.js, Bau mit `node build.mjs`). Multiplayer-Server: `cloudflare/`. Doku: `MULTIPLAYER.md`, `UEBERGABE.md`.
- Feste Regeln und Vorlieben stehen in `UEBERGABE.md` (Abschnitt 2) und `miami/MISSIONSREGELN.md`: Deutsch, kompakt, kritischer Sparringspartner; VERSION vor dem Build hochzählen.
