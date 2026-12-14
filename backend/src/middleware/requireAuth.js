import { findSessionUser } from '../Auth/authRepository.js';
import { hashToken } from '../Auth/authService.js';
import { HttpError } from './http.js';

export const COOKIE = 'kila_session';

export function readToken(req) {
  const match = req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`));
  return match?.[1];
}

export async function requireAuth(req, _res, next) {
  const token = readToken(req);
  const user = token && (await findSessionUser(hashToken(token)));
  if (!user) throw new HttpError(401, 'Silakan masuk lagi');
  req.user = user;
  next();
}
