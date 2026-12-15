import express from 'express';
import { requireDevice, requireUnlocked } from './Access/accessMiddleware.js';
import { accessRouter } from './Access/accessRoute.js';
import { categoryRouter } from './Categories/categoryRoute.js';
import { query } from './config/db.js';
import { errorHandler, requireAppHeader } from './middleware/http.js';
import { recordRouter } from './Records/recordRoute.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '4mb' }));

// Tanpa kode akses, hanya terima alamat lokal.
app.use((req, res, next) => {
  const host = req.get('x-forwarded-host') || req.get('host') || '';
  if (!process.env.ACCESS_CODE && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
    return res.status(403).json({ error: 'Ditolak' });
  }
  next();
});

app.use((_req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  next();
});

app.get('/api/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
});
app.use('/api', requireAppHeader);
app.use('/api/access', accessRouter);
app.use('/api/categories', requireDevice, requireUnlocked, categoryRouter);
app.use('/api/records', requireDevice, requireUnlocked, recordRouter);
app.use(errorHandler);
