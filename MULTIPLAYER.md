# Nice City – Multiplayer (Cloudflare + GitHub)

Seit Version 58 können mehrere Spielerinnen und Spieler gleichzeitig in derselben Stadt unterwegs sein.

- **Mitspieler sehen:** zu Fuß mit ihrem Outfit oder im Auto bzw. Boot, mit Namensschild, Fahndungssternen und Punkt auf der Minimap und der großen Karte.
- **Eine gemeinsame Lobby:** Es gibt keinen Raumcode. Wer online geht, ist mit allen anderen in derselben Stadt.
- **Chat:** mit Schnellnachrichten und Emotes (👋 💃 😂 👍 ❤️ 😎). Nachrichten erscheinen als Sprechblase über der Figur.
- **Rangliste aller Spieler:** Missionen und Geld.
- **Cloud-Spielstand:** mit Name + PIN auf jedem iPad weiterspielen.

Ohne Anmeldung läuft das Spiel wie bisher komplett offline.

## Aufbau

```
miami/            das Spiel (unverändert offline spielbar)
  src/mp.js       Multiplayer-Client (Mitspieler, Chat, Rangliste, Cloud-Sicherung)
cloudflare/       Server
  wrangler.toml   Konfiguration: Worker + Durable Object + D1 + statische Dateien (../miami/dist)
  src/worker.js   /api/* (Login, Spielstand, Rangliste) und /ws (WebSocket → Raum)
  src/room.js     Durable Object „Room“: die gemeinsame Lobby, verteilt Positionen und Chat in Echtzeit
  src/util.js     Prüfungen, PIN-Hash, Chatfilter
  migrations/     D1-Tabellen: players, sessions, saves, chat
  scripts/ensure-d1.mjs   legt die Datenbank beim ersten Deploy automatisch an
.github/workflows/deploy.yml   baut das Spiel und veröffentlicht alles auf Cloudflare
```

**Ein** Worker liefert das Spiel und den Server unter derselben Adresse aus, z. B. `https://nice-city.<dein-name>.workers.dev`. Für die Schülerinnen und Schüler gibt es also nur einen Link.

## Einrichtung (einmalig, ca. 5 Minuten)

1. **API-Token prüfen.** Den Token hast du schon. Er braucht mindestens diese Rechte:
   - *Account → Workers Scripts → Edit*
   - *Account → D1 → Edit*

   Am einfachsten geht das mit der Vorlage „Edit Cloudflare Workers“ und zusätzlich *D1 → Edit*.
2. **Konto-ID** heraussuchen: Cloudflare-Dashboard → *Workers & Pages*, rechts „Account ID“.
3. **Secrets in GitHub anlegen:** Repository → *Settings → Secrets and variables → Actions → New repository secret*
   - `CLOUDFLARE_API_TOKEN` = dein Token
   - `CLOUDFLARE_ACCOUNT_ID` = die Konto-ID

   Den Token **nirgends sonst** eintragen, auch nicht in Dateien oder in den Chat.
4. **workers.dev-Subdomain:** Falls du im Dashboard noch nie *Workers & Pages* geöffnet hast, dort einmal hineinklicken. Cloudflare vergibt dann die Subdomain.
5. **Veröffentlichen:** Den Branch nach `main` mergen. Jeder Push auf `main`, der `miami/` oder `cloudflare/` ändert, veröffentlicht automatisch. Manuell geht es über *Actions → „Nice City – Cloudflare Deploy“ → Run workflow*.

   Beim ersten Lauf legt der Workflow die D1-Datenbank `nice-city-db` (Standort Westeuropa) an und spielt die Tabellen ein. Die Adresse des Spiels steht am Ende im Log des Schritts „Worker veröffentlichen“.

Zusätzlich hängt an jedem Lauf das Netlify-Paket `nice-city-vN.zip` als Artefakt.

### Spiel weiter über Netlify ausliefern?

Das geht. Dann muss der Client wissen, wo der Server liegt:

- **Entweder:** in GitHub unter *Settings → Secrets and variables → Actions → Variables* die Variable `NC_SERVER = https://nice-city.<dein-name>.workers.dev` anlegen. Das Zip aus dem Workflow enthält die Adresse dann schon.
- **Oder:** lokal so bauen:

  ```bash
  NC_SERVER=https://… node build.mjs
  ```
- **Notlösung:** Im Spiel unter 🌐 → *Erweitert* die Server-Adresse eintragen.

Die API erlaubt standardmäßig Aufrufe von jeder Herkunft. Einschränken kannst du das in `wrangler.toml` mit `ALLOWED_ORIGINS`.

## So spielt die Klasse

1. Alle öffnen den Link und starten mit ihrem Vornamen wie gewohnt.
2. Dann tippen sie auf **🌐** (links unter ☰) oder gehen über *Pause → 🌐 Multiplayer* und geben ein:
   - ihren Namen
   - eine selbst gewählte PIN mit 4–8 Ziffern

   Es gibt **keinen Raumcode**: Alle landen in derselben Lobby (Name `LOBBY` in `wrangler.toml`). Neue Spieler starten ein paar Meter versetzt, damit niemand in einer anderen Figur steckt.
3. Ab dann verbindet sich das Profil auf diesem iPad automatisch.
4. **Auf einem anderen iPad:** gleiche Daten eingeben. Der Cloud-Spielstand wird übernommen. Gibt es auf beiden Geräten unterschiedlichen Fortschritt, fragt das Spiel, welcher gelten soll.
5. Tastatur: **T** öffnet den Chat.

Regeln, die der Server durchsetzt:

- Ein Name ist eindeutig. Wer die PIN 5-mal falsch eingibt, ist für 10 Minuten gesperrt.
- Höchstens 60 Personen gleichzeitig online (`MAX_PLAYERS`). Mehr ginge, aber jede Position muss an alle anderen verteilt werden, die Last wächst also mit der Spielerzahl im Quadrat.
- Höchstens eine Chatnachricht alle 1,5 s, maximal 140 Zeichen, mit Schimpfwortfilter.
- Den Chat kannst du mit `CHAT_ENABLED = "0"` komplett abschalten.

## Lokal testen

```bash
cd miami && npm ci && node build.mjs
cd ../cloudflare && npm ci
npx wrangler d1 migrations apply nice-city-db --local
npx wrangler dev          # → http://127.0.0.1:8787 (Spiel + Server, lokale Datenbank)
```

## Kritische Hinweise

- **Datenschutz (Schule, NRW):** Die Datenbank speichert:
  - den Namen, wie er eingegeben wurde
  - den Raumcode
  - einen Hash der PIN
  - den Spielstand
  - Chatnachrichten (7 Tage)

  Das liegt bei Cloudflare (US-Anbieter; Datenbank und Räume mit Standort-Hinweis Westeuropa, aber keine garantierte EU-Speicherung). Deshalb nur **Vornamen oder Spitznamen** verwenden und die Nutzung vorab mit der Schule bzw. dem Datenschutzbeauftragten klären.
- **Chat:** Der Wortfilter ist einfach und leicht zu umgehen. In einer Klasse würde ich den Chat erst freigeben, wenn Regeln besprochen sind. Sonst `CHAT_ENABLED = "0"` setzen, dann bleiben Emotes und Namensschilder. Ein Moderations- oder Löschwerkzeug für Lehrkräfte gibt es noch nicht. Den Verlauf siehst du im Cloudflare-Dashboard unter D1 → `chat`.
- **Eine Lobby für alle:** Wer den Link hat, trifft auf alle anderen, auch auf Fremde, falls der Link weitergegeben wird. Für den Einsatz in mehreren Klassen wären getrennte Räume wieder sinnvoll; der Server kann das noch (Spalte `room`), es wird nur nicht mehr abgefragt.
- **PIN-Sicherheit:** 4 Ziffern sind schwach. Die Sperre nach 5 Fehlversuchen schützt nur vor simplem Durchprobieren. Für ein Schulspiel reicht das, für echte Daten nicht.
- **Kosten:**
  - Echtzeit-Nachrichten laufen über Durable Objects. Ein Spieler sendet höchstens 5 Positionen pro Sekunde, und nur wenn er sich bewegt.
  - Im kostenlosen Tarif reicht das grob für eine Klasse und eine Doppelstunde pro Tag.
  - Bei regelmäßigem Einsatz mit mehreren Klassen lohnt sich der bezahlte Workers-Tarif (5 $/Monat).
- **Kein echtes Zusammenspiel:**
  - Mitspieler sind „Geister“: Man kann sie nicht anfahren oder schlagen, und Missionen, Polizei, Verkehr und Fußgänger laufen auf jedem Gerät für sich.
  - Gemeinsame Missionen oder Wettrennen wären der nächste große Schritt. Dafür müsste der Server Spielzustand verwalten, nicht nur weiterleiten.
- **Spielstand-Konflikte:** Es gilt der zuletzt gesicherte Stand. Wer gleichzeitig auf zwei iPads spielt, überschreibt sich selbst. Eine zweite Verbindung mit demselben Namen wirft die erste aus dem Raum.
