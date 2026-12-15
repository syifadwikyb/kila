import { query } from '../config/db.js';

export const state = async () => (await query('SELECT * FROM app_state')).rows[0];

// Hitung percobaan secara atomik supaya tidak bisa ditebak secara paralel.
// Percobaan ke-5 mengunci selama 15 menit.
export const takeAttempt = async (kind) => {
    const col = kind === 'pin' ? 'pin' : 'access';
    const { rowCount } = await query(
        `UPDATE app_state SET
       ${col}_attempts = CASE WHEN ${col}_attempts >= 4 THEN 0 ELSE ${col}_attempts + 1 END,
       ${col}_locked_until = CASE WHEN ${col}_attempts >= 4 THEN now() + interval '15 minutes' END
     WHERE ${col}_locked_until IS NULL OR ${col}_locked_until <= now()`,
    );
    return rowCount === 1;
};
export const clearAttempts = (kind) => {
    const col = kind === 'pin' ? 'pin' : 'access';
    return query(`UPDATE app_state SET ${col}_attempts = 0, ${col}_locked_until = NULL`);
};

export const setPin = (hash) =>
    query('UPDATE app_state SET pin_hash = $1, pin_attempts = 0, pin_locked_until = NULL', [hash]);

export const insertSession = (hash) =>
    query(`INSERT INTO unlock_sessions VALUES ($1, now() + interval '5 minutes')`, [hash]);
/** Sesi diperpanjang setiap dipakai; mati setelah 5 menit diam. */
export const touchSession = async (hash) =>
    (await query(
        `UPDATE unlock_sessions SET expires_at = now() + interval '5 minutes'
     WHERE token_hash = $1 AND expires_at > now()`,
        [hash],
    )).rowCount === 1;
export const deleteSession = (hash) => query('DELETE FROM unlock_sessions WHERE token_hash = $1', [hash]);
export const deleteAllSessions = () => query('DELETE FROM unlock_sessions');
