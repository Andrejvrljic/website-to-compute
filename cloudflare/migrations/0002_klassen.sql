-- Beitreten nur mit dem Klassennamen: Konten hängen an einem Geräteschlüssel statt an Name + PIN.
ALTER TABLE players ADD COLUMN dev_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS players_dev ON players (dev_hash) WHERE dev_hash IS NOT NULL;
-- Testkonten aus der ersten Server-Prüfung entfernen
DELETE FROM sessions WHERE player_id IN (SELECT id FROM players WHERE room = 'DEBUG-77');
DELETE FROM saves    WHERE player_id IN (SELECT id FROM players WHERE room = 'DEBUG-77');
DELETE FROM players  WHERE room = 'DEBUG-77';
