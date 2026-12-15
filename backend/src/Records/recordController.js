import { HttpError, text, uuid } from '../middleware/http.js';
import * as service from './recordService.js';

function parseImage(value) {
    if (value === undefined || value === null) return value;
    const bytes = typeof value === 'string' ? Buffer.from(value, 'base64') : Buffer.alloc(0);
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!isJpeg || bytes.length > 2_500_000) throw new HttpError(400, 'Foto tidak valid atau terlalu besar');
    return bytes;
}

function parse(body = {}) {
    const expiry = text(body.expiry, 'berlaku sampai', 10);
    if (expiry && !/^\d{4}-\d{2}-\d{2}$/.test(expiry)) throw new HttpError(400, 'Tanggal tidak valid');
    return {
        categoryId: body.categoryId ? uuid(body.categoryId) : null,
        fields: {
            name: text(body.name, 'nama'),
            issuer: text(body.issuer, 'bank/penerbit', 60),
            number: text(body.number, 'nomor', 60),
            expiry,
        },
        image: parseImage(body.image),
    };
}

export async function list(_req, res) {
    res.json(await service.list());
}
export async function image(req, res) {
    res.type('image/jpeg').send(await service.image(uuid(req.params.id)));
}
export async function create(req, res) {
    res.status(201).json(await service.create(parse(req.body)));
}
export async function update(req, res) {
    await service.update(uuid(req.params.id), parse(req.body));
    res.status(204).end();
}
export async function remove(req, res) {
    await service.remove(uuid(req.params.id));
    res.status(204).end();
}
