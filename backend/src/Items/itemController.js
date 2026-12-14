import { HttpError, requireBox, requireString } from '../middleware/http.js';
import * as service from './itemService.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function uuid(value) {
  if (!UUID.test(requireString(value, 'id', 36))) throw new HttpError(400, 'ID tidak valid');
  return value;
}
const image = (value) => (value == null ? value : requireBox(value, 'image', 3_500_000));

export async function list(req, res) {
  res.json(await service.list(req.user));
}
export async function getImage(req, res) {
  res.json(await service.image(req.user, uuid(req.params.id)));
}
export async function create(req, res) {
  res.status(201).json(await service.create(req.user, {
    id: uuid(req.body?.id),
    box: requireBox(req.body.box, 'box'),
    image: image(req.body.image),
  }));
}
export async function update(req, res) {
  if (!Number.isInteger(req.body?.version)) throw new HttpError(400, 'Versi tidak valid');
  res.json(await service.update(req.user, {
    id: uuid(req.params.id),
    version: req.body.version,
    box: requireBox(req.body.box, 'box'),
    image: image(req.body.image),
  }));
}
export async function remove(req, res) {
  await service.remove(req.user, uuid(req.params.id));
  res.status(204).end();
}
