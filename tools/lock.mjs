// Encrypts private/data.js into <guid>/js/data.enc.js.
//   node tools/lock.mjs            (asks for the password)
//   GBLC_PASSWORD='…' node tools/lock.mjs
// To change the password, just lock again with a new one and share it.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lock, unlock, askPassword } from './crypto.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = readdirSync(root).find((d) => /^[0-9a-f-]{36}$/.test(d) && statSync(join(root, d)).isDirectory());
const src = readFileSync(join(root, 'private', 'data.js'), 'utf8');
const password = await askPassword();
if (password.length < 12) { console.error('Use a longer password (12+ characters).'); process.exit(1); }

const box = await lock(src, password);
if (await unlock(box, password) !== src) throw new Error('Round-trip check failed');
writeFileSync(join(root, site, 'js', 'data.enc.js'),
  '// Encrypted season data (AES-256-GCM, key from PBKDF2-SHA256). Unlock with tools/unlock.mjs.\n' +
  'window.GBLC_LOCKED = ' + JSON.stringify(box) + ';\n');
console.log('Locked → ' + site + '/js/data.enc.js');
