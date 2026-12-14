import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth } from '../middleware/requireAuth.js';
import * as c from './authController.js';

// Batasi percobaan menebak, per email (semua permintaan datang lewat proxy frontend).
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => `${req.path}:${String(req.body?.email ?? '').toLowerCase()}`,
  message: { error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' },
});

export const authRouter = Router()
  .post('/prelogin', limiter, c.prelogin)
  .post('/register', limiter, c.register)
  .post('/login', limiter, c.login)
  .post('/logout', c.logout)
  .get('/me', requireAuth, c.me)
  .post('/invite', requireAuth, c.createInvite)
  .post('/invite/open', limiter, c.openInvite)
  .post('/recover/open', limiter, c.openRecovery)
  .post('/recover/reset', limiter, c.resetPassword);
