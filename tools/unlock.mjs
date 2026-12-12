// Decrypts <guid>/js/data.enc.js → private/data.js and its photos → private/media/,
// so you can edit them. private/ is git-ignored, so the readable copies never get committed.
//   node tools/unlock.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveKey, unb64, decryptText, decryptBytes, mediaName, mediaRefs, askPassword } from './crypto.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = readdirSync(root).find((d) => /^[0-9a-f-]{36}$/.test(d) && statSync(join(root, d)).isDirectory());
const raw = readFileSync(join(root, site, 'js', 'data.enc.js'), 'utf8');
const box = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
const password = await askPassword();
const key = await deriveKey(password, unb64(box.salt), box.iter);

let text;
try { text = await decryptText(key, box); }
catch { console.error('Wrong password.'); process.exit(1); }

mkdirSync(join(root, 'private', 'media'), { recursive: true });
writeFileSync(join(root, 'private', 'data.js'), text);
const refs = mediaRefs(text);
for (const f of refs) {
  const sealed = new Uint8Array(readFileSync(join(root, site, 'media', await mediaName(box.salt, f))));
  writeFileSync(join(root, 'private', 'media', f), await decryptBytes(key, sealed));
}
console.log('Unlocked → private/data.js and ' + refs.length + ' photo(s) in private/media/');
