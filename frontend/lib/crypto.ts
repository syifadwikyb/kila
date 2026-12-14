// Semua enkripsi terjadi di browser. Server hanya menerima hasil yang sudah diacak.
export type Box = { iv: string; data: string };

const ITERATIONS = 600_000;
const enc = new TextEncoder();
const dec = new TextDecoder();
type Bytes = Uint8Array<ArrayBuffer>;

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export const fromBase64 = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const randomBytes = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));

const aesKey = (raw: Bytes) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

export async function seal(raw: Bytes, plain: Bytes, context: string): Promise<Box> {
  const iv = randomBytes(12);
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: enc.encode(context) }, await aesKey(raw), plain);
  return { iv: toBase64(iv), data: toBase64(new Uint8Array(data)) };
}

export async function open(raw: Bytes, box: Box, context: string): Promise<Bytes> {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(box.iv), additionalData: enc.encode(context) },
    await aesKey(raw), fromBase64(box.data));
  return new Uint8Array(plain);
}

export const sealJson = (key: Bytes, value: unknown, context: string) =>
  seal(key, enc.encode(JSON.stringify(value)), context);
export const openJson = async <T>(key: Bytes, box: Box, context: string): Promise<T> =>
  JSON.parse(dec.decode(await open(key, box, context)));

/** Satu kata sandi menghasilkan dua kunci: satu untuk login, satu (tidak pernah dikirim) untuk membuka brankas. */
export async function deriveFromPassword(password: string, salt: string) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations: ITERATIONS }, base, 512));
  return { authKey: toBase64(bits.slice(0, 32)), wrapKey: bits.slice(32) };
}

/** Untuk kode acak panjang (undangan & pemulihan). */
export async function deriveFromCode(code: string, purpose: 'invite' | 'recovery') {
  const clean = code.replace(/[^0-9a-f]/gi, '').toLowerCase();
  const base = await crypto.subtle.importKey('raw', enc.encode(clean), 'HKDF', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('kila'), info: enc.encode(purpose) }, base, 512));
  return { auth: toBase64(bits.slice(0, 32)), wrapKey: bits.slice(32) };
}

export const newCode = (bytes: number) =>
  Array.from(randomBytes(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
    .toUpperCase().match(/.{1,4}/g)!.join('-');
