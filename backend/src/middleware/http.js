export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function requireString(value, name, max = 500) {
  if (typeof value !== 'string' || !value || value.length > max) {
    throw new HttpError(400, `Data "${name}" tidak valid`);
  }
  return value;
}

export function requireBox(box, name, max = 20_000) {
  return {
    iv: requireString(box?.iv, `${name}.iv`, 64),
    data: requireString(box?.data, `${name}.data`, max),
  };
}

// Header khusus membuat situs lain tidak bisa mengirim permintaan atas namamu (CSRF).
export function requireAppHeader(req, _res, next) {
  if (req.method !== 'GET' && req.get('x-kila') !== '1') throw new HttpError(403, 'Ditolak');
  next();
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Terjadi kesalahan di server' : err.message });
}
