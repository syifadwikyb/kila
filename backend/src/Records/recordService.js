import { randomUUID } from 'node:crypto';
import { decrypt, encrypt } from '../config/crypto.js';
import { HttpError } from '../middleware/http.js';
import * as repo from './recordRepository.js';

const sealData = (id, fields) => encrypt(Buffer.from(JSON.stringify(fields)), `record:${id}`);
const sealImage = (id, image) => (image ? encrypt(image, `image:${id}`) : image);
const notFound = () => new HttpError(404, 'Data tidak ditemukan');

// Kategori bisa saja sudah dihapus di perangkat lain.
const badCategory = (err) => {
    if (err.code === '23503') throw new HttpError(400, 'Kategori sudah tidak ada');
    throw err;
};

export async function list() {
    return (await repo.list()).map(({ data, ...row }) => ({
        ...row, ...JSON.parse(decrypt(data, `record:${row.id}`)),
    }));
}
export async function image(id) {
    const stored = await repo.findImage(id);
    if (!stored) throw new HttpError(404, 'Foto tidak ditemukan');
    return decrypt(stored, `image:${id}`);
}
export async function create({ categoryId, fields, image }) {
    const id = randomUUID();
    await repo.insert(id, categoryId, sealData(id, fields), sealImage(id, image) ?? null).catch(badCategory);
    return { id };
}
export async function update(id, { categoryId, fields, image }) {
    if (!(await repo.update(id, categoryId, sealData(id, fields), sealImage(id, image)).catch(badCategory))) {
        throw notFound();
    }
}
export async function remove(id) {
    if (!(await repo.remove(id))) throw notFound();
}
