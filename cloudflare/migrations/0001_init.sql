-- Nice City – Datenbank (Cloudflare D1)
-- Spieler: Name + Raum (Klassencode) + PIN. Nur Vornamen/Spitznamen verwenden!
CREATE TABLE IF NOT EXISTS players (
  id          TEXT PRIMARY KEY,
  room        TEXT NOT NULL,
  name        TEXT NOT NULL,
  name_key    TEXT NOT NULL,              -- name in Kleinbuchstaben, für Eindeutigkeit pro Raum
  pin_hash    TEXT NOT NULL,
  pin_salt    TEXT NOT NULL,
  fails       INTEGER NOT NULL DEFAULT 0, -- falsche PIN-Eingaben in Folge
  locked_until INTEGER NOT NULL DEFAULT 0,
  missions    INTEGER NOT NULL DEFAULT 0, -- für die Rangliste (aus dem Spielstand übernommen)
  money       INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  last_seen   INTEGER NOT NULL,
  UNIQUE (room, name_key)
);
CREATE INDEX IF NOT EXISTS players_room ON players (room, missions DESC, money DESC);

-- Anmeldungen (nur der SHA-256-Hash des Tokens wird gespeichert)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  player_id   TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  created_at  INTEGER NOT NULL,
  last_used   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_player ON sessions (player_id);

-- Cloud-Spielstand (JSON des lokalen Spielstands)
CREATE TABLE IF NOT EXISTS saves (
  player_id   TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  data        TEXT NOT NULL,
  updated_at  INTEGER NOT NULL
);

-- Chatverlauf pro Raum (wird nach 7 Tagen gelöscht)
CREATE TABLE IF NOT EXISTS chat (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  room        TEXT NOT NULL,
  player_id   TEXT NOT NULL,
  name        TEXT NOT NULL,
  text        TEXT NOT NULL,
  ts          INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS chat_room_ts ON chat (room, ts);
