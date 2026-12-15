import { query } from '../config/db.js';

export const list = async () =>
    (await query(
        `SELECT id, category_id AS "categoryId", data, image IS NOT NULL AS "hasImage",
            (extract(epoch FROM updated_at) * 1000)::bigint::text AS "updatedAt"
     FROM records ORDER BY updated_at DESC`,
    )).rows;

export const findImage = async (id) => (await query('SELECT image FROM records WHERE id = $1', [id])).rows[0]?.image;

export const insert = (id, categoryId, data, image) =>
    query('INSERT INTO records (id, category_id, data, image) VALUES ($1,$2,$3,$4)', [id, categoryId, data, image]);

// image: undefined = biarkan, null = hapus, teks = ganti
export const update = async (id, categoryId, data, image) =>
    (await query(
        `UPDATE records SET category_id = $2, data = $3, updated_at = now(),
       image = CASE WHEN $4 THEN $5 ELSE image END
     WHERE id = $1`,
        [id, categoryId, data, image !== undefined, image ?? null],
    )).rowCount;

export const remove = async (id) => (await query('DELETE FROM records WHERE id = $1', [id])).rowCount;
