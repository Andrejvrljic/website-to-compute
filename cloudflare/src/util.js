// Hilfsfunktionen für Worker und Durable Object
export const now = () => Date.now();

// Raumcode = Klassencode, z. B. "7B-BIO" (Groß-/Kleinschreibung egal)
export function cleanRoom(r) {
  r = String(r || '').trim().toUpperCase().replace(/\s+/g, '-');
  return /^[A-Z0-9-]{3,24}$/.test(r) ? r : null;
}
// Spielername: 2–20 Zeichen, Buchstaben/Ziffern/Leerzeichen/._-
export function cleanName(n) {
  n = String(n || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return /^[\p{L}\p{N} ._-]{2,20}$/u.test(n) ? n : null;
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const randHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
export async function sha256(s) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); }
// PIN-Hash (PBKDF2). Wenige Iterationen wegen des CPU-Limits im kostenlosen Workers-Tarif;
// der eigentliche Schutz ist die Sperre nach 5 Fehlversuchen.
export async function pinHash(pin, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 10000 }, key, 256);
  return hex(bits);
}
export function sameHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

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
