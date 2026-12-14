import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Env dibaca dari root monorepo (tempat `neon deploy` menulisnya).
for (const name of ['.env.local', '.env']) {
  const file = fileURLToPath(new URL(`../../../${name}`, import.meta.url));
  if (existsSync(file)) process.loadEnvFile(file);
}

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL belum ada. Jalankan `neon deploy` di root proyek.');
  process.exit(1);
}
if (!process.env.APP_SECRET && process.env.NODE_ENV === 'production') {
  console.error('APP_SECRET wajib diisi di production.');
  process.exit(1);
}

export const env = {
  databaseUrl: process.env.DATABASE_URL,
  migrationUrl: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  appSecret: process.env.APP_SECRET || randomBytes(32).toString('hex'),
  port: Number(process.env.PORT || 4000),
  isProd: process.env.NODE_ENV === 'production',
};
