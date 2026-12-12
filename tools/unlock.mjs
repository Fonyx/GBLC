// Decrypts <guid>/js/data.enc.js back into private/data.js so you can edit it.
//   node tools/unlock.mjs
// private/ is git-ignored, so the readable copy never gets committed.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unlock, askPassword } from './crypto.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = readdirSync(root).find((d) => /^[0-9a-f-]{36}$/.test(d) && statSync(join(root, d)).isDirectory());
const raw = readFileSync(join(root, site, 'js', 'data.enc.js'), 'utf8');
const box = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
const password = await askPassword();
try {
  const text = await unlock(box, password);
  mkdirSync(join(root, 'private'), { recursive: true });
  writeFileSync(join(root, 'private', 'data.js'), text);
  console.log('Unlocked → private/data.js');
} catch {
  console.error('Wrong password.');
  process.exit(1);
}
