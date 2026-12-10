// Hilfsfunktionen für Worker und Durable Object
export const now = () => Date.now();

// Klasse = Raum. Großschreibung, Leerzeichen, Punkte und Bindestriche zählen nicht: „8b“, „8 B“, „8-b“ → „8B“
export function cleanRoom(r) {
  r = String(r || '').normalize('NFC').toUpperCase().replace(/[\s_.\-]+/g, '');
  return /^[\p{L}\p{N}]{2,24}$/u.test(r) ? r : null;
}
// Spielername: 1–20 Zeichen, Buchstaben/Ziffern/Leerzeichen/._-
export function cleanName(n) {
  n = String(n || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return /^[\p{L}\p{N} ._-]{1,20}$/u.test(n) ? n : null;
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export async function sha256(s) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); }
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
}
export const fail = (status, error, msg) => json({ error, msg }, status);

export async function readJson(req, maxBytes) {
  const len = +(req.headers.get('content-length') || 0);
  if (len > maxBytes) throw Object.assign(new Error('zu groß'), { status: 413 });
  const text = await req.text();
  if (text.length > maxBytes) throw Object.assign(new Error('zu groß'), { status: 413 });
  try { return JSON.parse(text || '{}'); } catch (_) { throw Object.assign(new Error('kein JSON'), { status: 400 }); }
}

// Einfacher Wortfilter für den Klassenchat (ersetzt durch ***). Kein perfekter Schutz –
// der Chatverlauf wird deshalb 7 Tage gespeichert und kann von der Lehrkraft eingesehen werden.
const BAD = ['arschloch', 'arsch', 'fick', 'fuck', 'hurensohn', 'hure', 'wichser', 'fotze', 'schlampe', 'missgeburt', 'spast', 'schwuchtel',
  'neger', 'nigger', 'nigga', 'kanake', 'hitler', 'nazi', 'sieg heil', 'bitch', 'shit', 'scheiße', 'scheisse', 'cunt', 'porn'];
const BAD_RE = new RegExp(BAD.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*')).join('|'), 'giu');
export function cleanChat(t) {
  t = String(t || '').normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 140);
  return t.replace(BAD_RE, (m) => '*'.repeat(Math.min(6, m.length)));
}
