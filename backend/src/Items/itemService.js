import { HttpError } from '../middleware/http.js';
import * as repo from './itemRepository.js';

export const list = (user) => repo.list(user.vault_id);

export async function image(user, id) {
  const found = await repo.findImage(user.vault_id, id);
  if (!found) throw new HttpError(404, 'Foto tidak ditemukan');
  return found;
}

export async function create(user, item) {
  const row = await repo.insert(user.vault_id, item);
  if (!row) throw new HttpError(409, 'Item sudah ada');
  return row;
}

export async function update(user, item) {
  const row = await repo.update(user.vault_id, item);
  if (!row) throw new HttpError(409, 'Item sudah diubah atau dihapus orang lain. Muat ulang dulu.');
  return row;
}

export async function remove(user, id) {
  if (!(await repo.remove(user.vault_id, id))) throw new HttpError(404, 'Item tidak ditemukan');
}
