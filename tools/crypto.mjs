// Shared settings for locking and unlocking the season data.
// Must match the browser side in <guid>/js/gate.js.
import { webcrypto as crypto } from 'node:crypto';
import { createInterface } from 'node:readline';

export const ITERATIONS = 600000;

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u8) => Buffer.from(u8).toString('base64');
const unb64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));

async function key(password, salt, iterations) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function lock(text, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await key(password, salt, ITERATIONS);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(text)));
  return { v: 1, iter: ITERATIONS, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
}

export async function unlock(box, password) {
  const k = await key(password, unb64(box.salt), box.iter);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct));
  return dec.decode(pt);
}

export async function askPassword() {
  if (process.env.GBLC_PASSWORD) return process.env.GBLC_PASSWORD;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const pw = await new Promise((res) => rl.question('Password: ', res));
  rl.close();
  return pw.trim();
}
