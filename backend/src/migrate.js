import { readdir, readFile } from 'node:fs/promises';
import pg from 'pg';
import { env } from './config/env.js';

const dir = new URL('../migrations/', import.meta.url);
const client = new pg.Client({ connectionString: env.migrationUrl });
await client.connect();
try {
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)');
  for (const name of (await readdir(dir)).sort()) {
    const done = await client.query('SELECT 1 FROM schema_migrations WHERE name = $1', [name]);
    if (done.rowCount) continue;
    await client.query('BEGIN');
    await client.query(await readFile(new URL(name, dir), 'utf8'));
    await client.query('INSERT INTO schema_migrations VALUES ($1)', [name]);
    await client.query('COMMIT');
    console.log('Diterapkan:', name);
  }
  console.log('Migrasi selesai.');
} finally {
  await client.end();
}
