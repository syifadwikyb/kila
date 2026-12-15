import { appendFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Env dibaca dari root monorepo (tempat `neon` menulisnya).
const rootFile = (name) => fileURLToPath(new URL(`../../../${name}`, import.meta.url));
for (const name of ['.env.local', '.env']) {
  if (existsSync(rootFile(name))) process.loadEnvFile(rootFile(name));
}

const isProd = process.env.NODE_ENV === 'production';
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!process.env.DATABASE_URL) fail('DATABASE_URL belum ada di .env.local.');

if (!process.env.APP_SECRET) {
  if (isProd) fail('APP_SECRET wajib diisi.');
  process.env.APP_SECRET = randomBytes(32).toString('hex');
  appendFileSync(rootFile('.env.local'), `\nAPP_SECRET=${process.env.APP_SECRET}\n`);
  console.log('APP_SECRET baru ditambahkan ke .env.local. Simpan cadangannya.');
}
if (process.env.APP_SECRET.length < 32) fail('APP_SECRET minimal 32 karakter.');

const accessCode = process.env.ACCESS_CODE || '';
// Tanpa login hanya aman di komputer sendiri. Saat online wajib ada kode akses.
if (isProd && accessCode.length < 12) fail('Saat online, ACCESS_CODE minimal 12 karakter wajib diisi.');

export const env = {
  databaseUrl: process.env.DATABASE_URL,
  migrationUrl: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  appSecret: process.env.APP_SECRET,
  accessCode,
  port: Number(process.env.PORT || 4000),
  host: process.env.HOST || '127.0.0.1',
  isProd,
};
