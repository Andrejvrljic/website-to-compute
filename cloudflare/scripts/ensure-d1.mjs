// Legt die D1-Datenbank „nice-city-db“ an, falls es sie noch nicht gibt, und trägt ihre ID in wrangler.toml ein.
// Läuft im GitHub-Workflow (braucht CLOUDFLARE_API_TOKEN und CLOUDFLARE_ACCOUNT_ID).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NAME = 'nice-city-db';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wrangler = (args) => execFileSync('npx', ['wrangler', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const list = () => { const out = wrangler(['d1', 'list', '--json']); return JSON.parse(out.slice(out.indexOf('['), out.lastIndexOf(']') + 1)); };

let db = list().find((d) => d.name === NAME);
if (!db) {
  console.log(`D1-Datenbank „${NAME}“ fehlt – lege sie an (Standort: Westeuropa) …`);
  console.log(wrangler(['d1', 'create', NAME, '--location', 'weur']));
  db = list().find((d) => d.name === NAME);
}
const id = db && (db.uuid || db.database_id || db.id);
if (!id) { console.error('Konnte die ID der D1-Datenbank nicht ermitteln.'); process.exit(1); }
const file = path.join(dir, 'wrangler.toml');
const toml = fs.readFileSync(file, 'utf8').replace(/database_id\s*=\s*"[^"]*"/, `database_id = "${id}"`);
fs.writeFileSync(file, toml);
console.log(`D1-Datenbank „${NAME}“: ${id}`);
