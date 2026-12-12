// Gives the page's scripts a fresh ?v= based on their contents, so phones never mix an old
// copy with a new one. lock.mjs runs this; run it yourself after changing app code only:
//   node tools/bust.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export function bust(root) {
  const site = readdirSync(root).find((d) => /^[0-9a-f-]{36}$/.test(d) && statSync(join(root, d)).isDirectory());
  const h = createHash('sha256');
  for (const f of ['data.enc.js', 'gate.js', 'app.js']) h.update(readFileSync(join(root, site, 'js', f)));
  h.update(readFileSync(join(root, site, 'css', 'style.css')));
  const v = h.digest('hex').slice(0, 10);
  const idx = join(root, site, 'index.html');
  writeFileSync(idx, readFileSync(idx, 'utf8').replace(/((?:js\/(?:data\.enc|gate|app)\.js)|(?:css\/style\.css))(\?v=[^"']*)?/g, '$1?v=' + v));
  return v;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('Cache-busted: v=' + bust(join(dirname(fileURLToPath(import.meta.url)), '..')));
}
