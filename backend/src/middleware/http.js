export class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Semua kolom boleh kosong; hanya dibatasi panjangnya. */
export function text(value, name, max = 100) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' || value.length > max) throw new HttpError(400, `Isian "${name}" tidak valid`);
  return value.trim();
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function uuid(value) {
  if (typeof value !== 'string' || !UUID.test(value)) throw new HttpError(400, 'ID tidak valid');
  return value.toLowerCase();
}

// Header khusus membuat situs lain tidak bisa mengirim permintaan atas namamu (CSRF).
export function requireAppHeader(req, _res, next) {
  if (!['GET', 'HEAD'].includes(req.method) && req.get('x-kila') !== '1') throw new HttpError(403, 'Ditolak');
  next();
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Terjadi kesalahan di server' : err.message, code: err.code });
}
