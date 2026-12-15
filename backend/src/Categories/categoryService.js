import { randomUUID } from 'node:crypto';
import { decrypt, encrypt } from '../config/crypto.js';
import { HttpError } from '../middleware/http.js';
import * as repo from './categoryRepository.js';

const DEFAULTS = ['Rekening / ATM', 'KTP', 'SIM', 'STNK / Pajak', 'Paspor', 'BPJS', 'Asuransi', 'Lainnya'];
const seal = (id, name) => encrypt(Buffer.from(name), `category:${id}`);
const required = (name) => {
    if (!name) throw new HttpError(400, 'Nama kategori belum diisi');
    return name;
};

export async function list() {
    await repo.seedOnce(() => DEFAULTS.map((name) => {
        const id = randomUUID();
        return [id, seal(id, name)];
    }));
    return (await repo.list()).map((c) => ({ id: c.id, name: decrypt(c.name, `category:${c.id}`).toString() }));
}
export async function create(name) {
    const id = randomUUID();
    await repo.insert(id, seal(id, required(name)));
    return { id, name };
}
export async function rename(id, name) {
    if (!(await repo.rename(id, seal(id, required(name))))) throw new HttpError(404, 'Kategori tidak ditemukan');
}
export async function remove(id) {
    if (!(await repo.remove(id))) throw new HttpError(404, 'Kategori tidak ditemukan');
}
