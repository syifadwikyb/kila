import { text, uuid } from '../middleware/http.js';
import * as service from './categoryService.js';

export async function list(_req, res) {
    res.json(await service.list());
}
export async function create(req, res) {
    res.status(201).json(await service.create(text(req.body?.name, 'kategori', 40)));
}
export async function rename(req, res) {
    await service.rename(uuid(req.params.id), text(req.body?.name, 'kategori', 40));
    res.status(204).end();
}
export async function remove(req, res) {
    await service.remove(uuid(req.params.id));
    res.status(204).end();
}
