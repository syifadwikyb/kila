import pg from 'pg';
import { env } from './env.js';

// Server Express berjalan terus, jadi dipakai `pg` + connection string pooled dari Neon.
export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  max: 5,
  idleTimeoutMillis: 300_000,
  connectionTimeoutMillis: 15_000, // Neon bisa butuh waktu untuk "bangun"
});
pool.on('error', (err) => console.error('Koneksi database terputus:', err.message));

export const query = (text, params) => pool.query(text, params);

export async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => { });
    throw err;
  } finally {
    client.release();
  }
}
