# Nice City – Multiplayer (Cloudflare + GitHub)

Seit Version 58 können mehrere Spielerinnen und Spieler gleichzeitig in derselben Stadt unterwegs sein.

- **Mitspieler sehen:** zu Fuß mit ihrem Outfit oder im Auto bzw. Boot, mit Namensschild, Fahndungssternen und Punkt auf der Minimap und der großen Karte.
- **Beitreten nur mit dem Klassennamen:** Jede Klasse ist eine eigene Stadt. Kein Passwort, keine PIN; der Name kommt vom Startbildschirm.
- **Chat:** mit Schnellnachrichten und Emotes (👋 💃 😂 👍 ❤️ 😎). Nachrichten erscheinen als Sprechblase über der Figur.
- **Rangliste pro Klasse:** Missionen und Geld.
- **Cloud-Sicherung** des Spielstands (pro iPad).

Ohne Anmeldung läuft das Spiel wie bisher komplett offline.

## Aufbau

```
miami/            das Spiel (unverändert offline spielbar)
  src/mp.js       Multiplayer-Client (Mitspieler, Chat, Rangliste, Cloud-Sicherung)
cloudflare/       Server
  wrangler.toml   Konfiguration: Worker + Durable Object + D1 + statische Dateien (../miami/dist)
  src/worker.js   /api/* (Login, Spielstand, Rangliste) und /ws (WebSocket → Raum)
  src/room.js     Durable Object „Room“: ein Raum pro Klasse, verteilt Positionen und Chat in Echtzeit
  src/util.js     Prüfungen, Hash, Chatfilter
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
2. Dann tippen sie auf **🌐** (links unter ☰) oder gehen über *Pause → 🌐 Multiplayer* und geben **nur ihre Klasse** ein, z. B. `8b`.
   - Groß-/Kleinschreibung, Leerzeichen und Bindestriche sind egal: `8b`, `8 B` und `8-b` sind dieselbe Klasse.
   - Gespielt wird unter dem Namen vom Startbildschirm. Zwei Kinder mit demselben Namen stören sich nicht.
   - Neue Spieler starten ein paar Meter versetzt, damit niemand in einer anderen Figur steckt.
3. Ab dann verbindet sich das Profil auf diesem iPad automatisch mit der Klasse. Über *🌐 → Klasse wechseln* geht es in eine andere.
4. **iPad-Wechsel:** Ohne PIN gibt es kein Konto, das man auf einem anderen Gerät wieder öffnen kann. Jedes iPad hat im Hintergrund seinen eigenen Schlüssel. Den Fortschritt nimmt man wie bisher mit *Pause → Spielstand sichern / laden* (Code) mit.
5. Tastatur: **T** öffnet den Chat.

Regeln, die der Server durchsetzt:

- Höchstens 40 Personen pro Klasse gleichzeitig (`MAX_PLAYERS`).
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
  - den Spielernamen
  - die Klasse
  - einen Hash des Geräteschlüssels
  - den Spielstand
  - Chatnachrichten (7 Tage)

  Das liegt bei Cloudflare (US-Anbieter; Datenbank und Räume mit Standort-Hinweis Westeuropa, aber keine garantierte EU-Speicherung). Deshalb nur **Vornamen oder Spitznamen** verwenden und die Nutzung vorab mit der Schule bzw. dem Datenschutzbeauftragten klären.
- **Chat:** Der Wortfilter ist einfach und leicht zu umgehen. In einer Klasse würde ich den Chat erst freigeben, wenn Regeln besprochen sind. Sonst `CHAT_ENABLED = "0"` setzen, dann bleiben Emotes und Namensschilder. Ein Moderations- oder Löschwerkzeug für Lehrkräfte gibt es noch nicht. Den Verlauf siehst du im Cloudflare-Dashboard unter D1 → `chat`.
- **Klasse = einziger Schutz:** Wer den Klassennamen errät (`8b` ist leicht zu erraten), landet in dieser Stadt. Wenn das stört, einen weniger offensichtlichen Namen vereinbaren, z. B. `8b-Krause`.
- **Namen sind nicht geschützt:** Jeder kann sich im Startbildschirm jeden Namen geben. Auf andere Spielstände zugreifen kann damit aber niemand, denn die hängen am Geräteschlüssel.
- **Kosten:**
  - Echtzeit-Nachrichten laufen über Durable Objects. Ein Spieler sendet höchstens 5 Positionen pro Sekunde, und nur wenn er sich bewegt.
  - Im kostenlosen Tarif reicht das grob für eine Klasse und eine Doppelstunde pro Tag.
  - Bei regelmäßigem Einsatz mit mehreren Klassen lohnt sich der bezahlte Workers-Tarif (5 $/Monat).
- **Kein echtes Zusammenspiel:**
  - Mitspieler sind „Geister“: Man kann sie nicht anfahren oder schlagen, und Missionen, Polizei, Verkehr und Fußgänger laufen auf jedem Gerät für sich.
  - Gemeinsame Missionen oder Wettrennen wären der nächste große Schritt. Dafür müsste der Server Spielzustand verwalten, nicht nur weiterleiten.
- **Mehrere Tabs:** Dasselbe Profil in zwei Tabs auf einem Gerät wirft den ersten Tab aus der Klasse.
