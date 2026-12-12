// Encrypts private/data.js → <guid>/js/data.enc.js, and every photo it mentions
// (from private/media/) → <guid>/media/<hash>.bin.
//   node tools/lock.mjs            (asks for the password)
//   GBLC_PASSWORD='…' node tools/lock.mjs
// To change the password, lock again with a new one and share it.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveKey, newSalt, b64, encryptText, decryptText, encryptBytes, decryptBytes, mediaName, mediaRefs, askPassword, ITERATIONS } from './crypto.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = readdirSync(root).find((d) => /^[0-9a-f-]{36}$/.test(d) && statSync(join(root, d)).isDirectory());
const src = readFileSync(join(root, 'private', 'data.js'), 'utf8');
const refs = mediaRefs(src);
const missing = refs.filter((f) => !existsSync(join(root, 'private', 'media', f)));
if (missing.length) { console.error('Missing from private/media/: ' + missing.join(', ')); process.exit(1); }

const password = await askPassword();
if (password.length < 12) { console.error('Use a longer password (12+ characters).'); process.exit(1); }

// Names of the photos the currently published lock uses (kept as the 'previous' set).
const currentNames = new Set();
const encPath = join(root, site, 'js', 'data.enc.js');
if (existsSync(encPath)) {
  const raw = readFileSync(encPath, 'utf8');
  const oldBox = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  for (const f of refs) currentNames.add(await mediaName(oldBox.salt, f));
}

const salt = newSalt(), saltB64 = b64(salt);
const key = await deriveKey(password, salt);
const box = { v: 2, iter: ITERATIONS, salt: saltB64, ...(await encryptText(key, src)) };
if (await decryptText(key, box) !== src) throw new Error('Round-trip check failed');
writeFileSync(join(root, site, 'js', 'data.enc.js'),
  '// Encrypted season data (AES-256-GCM, key from PBKDF2-SHA256). Unlock with tools/unlock.mjs.\n' +
  'window.GBLC_LOCKED = ' + JSON.stringify(box) + ';\n');

const out = join(root, site, 'media');
mkdirSync(out, { recursive: true });
// Keep the previous lock's photos for one more round: browsers that still have the old
// data cached keep finding their photos until their cache refreshes.
const keep = new Set();
const prevLock = join(root, '.previous-media.json');
if (existsSync(prevLock)) for (const n of JSON.parse(readFileSync(prevLock, 'utf8'))) keep.add(n);
const fresh = [];
for (const f of refs) fresh.push(await mediaName(saltB64, f));
for (const n of readdirSync(out)) if (!keep.has(n) && !fresh.includes(n) && !currentNames.has(n)) rmSync(join(out, n));
for (const f of refs) {
  const bytes = new Uint8Array(readFileSync(join(root, 'private', 'media', f)));
  const sealed = await encryptBytes(key, bytes);
  const back = await decryptBytes(key, sealed);
  if (back.length !== bytes.length) throw new Error('Photo round-trip failed: ' + f);
  writeFileSync(join(out, await mediaName(saltB64, f)), sealed);
}
writeFileSync(prevLock, JSON.stringify([...currentNames]));
// Cache-bust the scripts so phones pick up the new data straight away.
const idx = join(root, site, 'index.html');
const v = saltB64.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10);
writeFileSync(idx, readFileSync(idx, 'utf8').replace(/(js\/(?:data\.enc|gate|app)\.js)(\?v=[^"']*)?/g, '$1?v=' + v));
console.log('Locked → ' + site + '/js/data.enc.js and ' + refs.length + ' photo(s) in ' + site + '/media/');
