import { env } from '../config/env.js';
import { requireBox, requireString } from '../middleware/http.js';
import { COOKIE, readToken } from '../middleware/requireAuth.js';
import * as repo from './authRepository.js';
import * as service from './authService.js';

const email = (req) => requireString(req.body?.email, 'email', 200).trim().toLowerCase();
const str = (req, name) => requireString(req.body?.[name], name);
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: env.isProd, path: '/' };

const profile = async (user) => ({
  email: user.email,
  name: user.name,
  salt: user.kdf_salt,
  wrappedKey: user.wrapped_key,
  members: await repo.listMembers(user.vault_id),
});

async function startSession(res, user, status = 200) {
  const token = await service.createSession(user.id);
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 7 * 24 * 3600 * 1000 });
  res.status(status).json(await profile(user));
}

export async function prelogin(req, res) {
  res.json({ salt: await service.saltFor(email(req)) });
}

export async function register(req, res) {
  const user = await service.register({
    email: email(req),
    name: requireString(req.body.name, 'name', 80),
    salt: str(req, 'salt'),
    authKey: str(req, 'authKey'),
    wrappedKey: requireBox(req.body.wrappedKey, 'wrappedKey'),
    recoveryAuth: str(req, 'recoveryAuth'),
    recoveryWrappedKey: requireBox(req.body.recoveryWrappedKey, 'recoveryWrappedKey'),
    inviteAuth: req.body.inviteAuth ? str(req, 'inviteAuth') : null,
  });
  await startSession(res, user, 201);
}

export async function login(req, res) {
  await startSession(res, await service.login(email(req), str(req, 'authKey')));
}

export async function me(req, res) {
  res.json(await profile(req.user));
}

export async function logout(req, res) {
  const token = readToken(req);
  if (token) await repo.deleteSession(service.hashToken(token));
  res.clearCookie(COOKIE, cookieOptions).status(204).end();
}

export async function createInvite(req, res) {
  await service.createInvite(req.user, str(req, 'inviteAuth'), requireBox(req.body.wrappedKey, 'wrappedKey'));
  res.status(201).json({ ok: true });
}

export async function openInvite(req, res) {
  res.json({ wrappedKey: await service.openInvite(str(req, 'inviteAuth')) });
}

export async function openRecovery(req, res) {
  const user = await service.checkRecovery(email(req), str(req, 'recoveryAuth'));
  res.json({ recoveryWrappedKey: user.recovery_wrapped_key });
}

export async function resetPassword(req, res) {
  const user = await service.resetPassword({
    email: email(req),
    recoveryAuth: str(req, 'recoveryAuth'),
    salt: str(req, 'salt'),
    authKey: str(req, 'authKey'),
    wrappedKey: requireBox(req.body.wrappedKey, 'wrappedKey'),
  });
  await startSession(res, await repo.findUserByEmail(user.email));
}
