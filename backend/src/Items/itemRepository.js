import { query } from '../config/db.js';

// Semua query dibatasi vault_id: orang di luar brankas tidak bisa menyentuh item.
export const list = async (vaultId) =>
  (await query(
    `SELECT id, iv, data, version, image_data IS NOT NULL AS "hasImage"
     FROM items WHERE vault_id = $1 ORDER BY updated_at DESC`,
    [vaultId],
  )).rows;

export const findImage = async (vaultId, id) =>
  (await query(
    'SELECT image_iv AS iv, image_data AS data FROM items WHERE vault_id = $1 AND id = $2 AND image_data IS NOT NULL',
    [vaultId, id],
  )).rows[0];

export const insert = async (vaultId, { id, box, image }) =>
  (await query(
    `INSERT INTO items (id, vault_id, iv, data, image_iv, image_data)
     VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING RETURNING version`,
    [id, vaultId, box.iv, box.data, image?.iv ?? null, image?.data ?? null],
  )).rows[0];

// image: undefined = biarkan, null = hapus, object = ganti
export const update = async (vaultId, { id, version, box, image }) =>
  (await query(
    `UPDATE items SET iv = $4, data = $5, version = version + 1, updated_at = now(),
       image_iv   = CASE WHEN $6 THEN $7 ELSE image_iv END,
       image_data = CASE WHEN $6 THEN $8 ELSE image_data END
     WHERE vault_id = $1 AND id = $2 AND version = $3 RETURNING version`,
    [vaultId, id, version, box.iv, box.data, image !== undefined, image?.iv ?? null, image?.data ?? null],
  )).rows[0];

export const remove = async (vaultId, id) =>
  (await query('DELETE FROM items WHERE vault_id = $1 AND id = $2', [vaultId, id])).rowCount;
