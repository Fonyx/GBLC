// Shared settings for locking and unlocking the season data and photos.
// Must match the browser side in <guid>/js/gate.js.
import { webcrypto as crypto } from 'node:crypto';
import { createInterface } from 'node:readline';

export const ITERATIONS = 600000;

const enc = new TextEncoder();
const dec = new TextDecoder();
export const b64 = (u8) => Buffer.from(u8).toString('base64');
export const unb64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));

export async function deriveKey(password, salt, iterations = ITERATIONS) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export const newSalt = () => crypto.getRandomValues(new Uint8Array(16));

export async function encryptText(key, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
  return { iv: b64(iv), ct: b64(ct) };
}
export async function decryptText(key, box) {
  return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)));
}

// A media file on disk is: 12-byte IV followed by the AES-GCM ciphertext.
export async function encryptBytes(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return out;
}
export async function decryptBytes(key, blob) {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: blob.slice(0, 12) }, key, blob.slice(12)));
}

// Published name of a photo: a hash of the salt and its file name, so names reveal nothing
// and change whenever the data is re-locked.
export async function mediaName(saltB64, file) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(saltB64 + ':' + file)));
  return Array.from(h.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('') + '.bin';
}

// Every photo file name the data mentions: photo/src fields ending in an image extension.
export function mediaRefs(text) {
  const out = new Set();
  const re = /(?:src|photo)\s*:\s*['"]([^'"]+\.(?:jpe?g|png|webp|gif))['"]/gi;
  let m; while ((m = re.exec(text))) out.add(m[1]);
  return [...out];
}

export async function askPassword() {
  if (process.env.GBLC_PASSWORD) return process.env.GBLC_PASSWORD;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const pw = await new Promise((res) => rl.question('Password: ', res));
  rl.close();
  return pw.trim();
}
