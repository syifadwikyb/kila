// Lupa PIN? Jalankan `npm run reset-pin` dari komputer yang punya .env.local.
import { pool } from './config/db.js';

await pool.query('UPDATE app_state SET pin_hash = NULL, pin_attempts = 0, pin_locked_until = NULL');
await pool.query('DELETE FROM unlock_sessions');
await pool.end();
console.log('PIN dimatikan.');
