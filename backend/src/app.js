import express from 'express';
import { authRouter } from './Auth/authRoute.js';
import { query } from './config/db.js';
import { itemRouter } from './Items/itemRoute.js';
import { errorHandler, requireAppHeader } from './middleware/http.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '4mb' }));
app.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
});
app.use('/api', requireAppHeader);
app.use('/api/auth', authRouter);
app.use('/api/items', itemRouter);
app.use(errorHandler);
