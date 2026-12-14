import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { transaction } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/http.js';
import * as repo from './authRepository.js';

const MAX_MEMBERS = 2;
const scryptAsync = promisify(scrypt);

export const hashToken = (value) => createHash('sha256').update(value).digest('hex');

async function hashSecret(secret) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scryptAsync(secret, salt, 32)).toString('hex')}`;
}
async function verifySecret(secret, stored) {
  const [salt, hash] = stored.split(':');
  const actual = await scryptAsync(secret, Buffer.from(salt, 'hex'), 32);
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}

export async function createSession(userId) {
  const token = randomBytes(32).toString('hex');
  await repo.insertSession(hashToken(token), userId);
  return token;
}

// Email yang tidak terdaftar tetap diberi salt palsu agar tidak bisa ditebak.
export async function saltFor(email) {
  const user = await repo.findUserByEmail(email);
  return user?.kdf_salt ?? createHmac('sha256', env.appSecret).update(email).digest().subarray(0, 16).toString('base64');
}

export async function register(input) {
  const authHash = await hashSecret(input.authKey);
  const recoveryHash = await hashSecret(input.recoveryAuth);

  return transaction(async (db) => {
    // Cegah dua pendaftaran bersamaan menembus batas anggota.
    await db.query('SELECT pg_advisory_xact_lock(727001)');
    let vaultId;
    if (input.inviteAuth) {
      const invite = (await db.query(
        'DELETE FROM invites WHERE invite_hash = $1 AND expires_at > now() RETURNING vault_id',
        [hashToken(input.inviteAuth)],
      )).rows[0];
      if (!invite) throw new HttpError(400, 'Kode undangan salah atau kedaluwarsa');
      const { rows } = await db.query('SELECT count(*)::int AS n FROM users WHERE vault_id = $1', [invite.vault_id]);
      if (rows[0].n >= MAX_MEMBERS) throw new HttpError(409, 'Brankas sudah berisi 2 orang');
      vaultId = invite.vault_id;
    } else {
      if ((await db.query('SELECT 1 FROM vaults LIMIT 1')).rowCount) {
        throw new HttpError(403, 'Pendaftaran ditutup. Minta kode undangan.');
      }
      vaultId = (await db.query('INSERT INTO vaults DEFAULT VALUES RETURNING id')).rows[0].id;
    }
    if (await repo.findUserByEmail(input.email, db)) throw new HttpError(409, 'Email sudah terdaftar');
    return repo.insertUser(db, { ...input, vaultId, authHash, recoveryHash });
  });
}

export async function login(email, authKey) {
  const user = await repo.findUserByEmail(email);
  if (!user || !(await verifySecret(authKey, user.auth_hash))) {
    throw new HttpError(401, 'Email atau kata sandi salah');
  }
  return user;
}

export async function checkRecovery(email, recoveryAuth) {
  const user = await repo.findUserByEmail(email);
  if (!user || !(await verifySecret(recoveryAuth, user.recovery_hash))) {
    throw new HttpError(401, 'Email atau kunci pemulihan salah');
  }
  return user;
}

export async function resetPassword({ email, recoveryAuth, salt, authKey, wrappedKey }) {
  const user = await checkRecovery(email, recoveryAuth);
  const authHash = await hashSecret(authKey);
  await transaction((db) => repo.updatePassword(db, user.id, salt, authHash, wrappedKey));
  return user;
}

export async function createInvite(user, inviteAuth, wrappedKey) {
  if ((await repo.listMembers(user.vault_id)).length >= MAX_MEMBERS) {
    throw new HttpError(409, 'Brankas sudah berisi 2 orang');
  }
  await repo.insertInvite(hashToken(inviteAuth), user.vault_id, wrappedKey);
}

export async function openInvite(inviteAuth) {
  const invite = await repo.findInvite(hashToken(inviteAuth));
  if (!invite) throw new HttpError(400, 'Kode undangan salah atau kedaluwarsa');
  return invite.wrapped_key;
}
