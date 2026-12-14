import { query } from '../config/db.js';

export const findUserByEmail = async (email, db) =>
  (await (db?.query.bind(db) ?? query)('SELECT * FROM users WHERE email = $1', [email])).rows[0];

export const findSessionUser = async (tokenHash) =>
  (await query(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [tokenHash],
  )).rows[0];

export const insertSession = (tokenHash, userId) =>
  query(`INSERT INTO sessions VALUES ($1, $2, now() + interval '7 days')`, [tokenHash, userId]);

export const deleteSession = (tokenHash) =>
  query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);

export const insertUser = async (db, u) =>
  (await db.query(
    `INSERT INTO users (vault_id, email, name, kdf_salt, auth_hash, wrapped_key, recovery_hash, recovery_wrapped_key)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [u.vaultId, u.email, u.name, u.salt, u.authHash, u.wrappedKey, u.recoveryHash, u.recoveryWrappedKey],
  )).rows[0];

export const listMembers = async (vaultId) =>
  (await query('SELECT name, email FROM users WHERE vault_id = $1 ORDER BY created_at', [vaultId])).rows;

export const insertInvite = (inviteHash, vaultId, wrappedKey) =>
  query(`INSERT INTO invites VALUES ($1, $2, $3, now() + interval '24 hours')`, [
    inviteHash, vaultId, wrappedKey,
  ]);

export const findInvite = async (inviteHash) =>
  (await query('SELECT * FROM invites WHERE invite_hash = $1 AND expires_at > now()', [inviteHash])).rows[0];

export const updatePassword = async (db, userId, salt, authHash, wrappedKey) => {
  await db.query('UPDATE users SET kdf_salt = $2, auth_hash = $3, wrapped_key = $4 WHERE id = $1', [
    userId, salt, authHash, wrappedKey,
  ]);
  await db.query('DELETE FROM sessions WHERE user_id = $1', [userId]);
};
