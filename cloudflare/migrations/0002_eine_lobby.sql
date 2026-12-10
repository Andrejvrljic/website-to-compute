-- Umstellung auf eine gemeinsame Lobby „WELT“ (kein Raumcode mehr).
-- Testkonten aus der ersten Server-Prüfung entfernen
DELETE FROM sessions WHERE player_id IN (SELECT id FROM players WHERE room = 'DEBUG-77');
DELETE FROM saves    WHERE player_id IN (SELECT id FROM players WHERE room = 'DEBUG-77');
DELETE FROM players  WHERE room = 'DEBUG-77';
-- Bestehende Konten in die Lobby übernehmen (gibt es den Namen dort schon, bleibt das alte Konto, wie es ist)
UPDATE OR IGNORE players SET room = 'WELT';
UPDATE chat SET room = 'WELT';
