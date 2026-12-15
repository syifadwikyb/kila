import { query, transaction } from '../config/db.js';

export const list = async () => (await query('SELECT id, name FROM categories ORDER BY created_at, id')).rows;
export const insert = (id, name, db) =>
  (db?.query.bind(db) ?? query)(
    'INSERT INTO categories (id, name, created_at) VALUES ($1, $2, clock_timestamp())', [id, name]);
export const rename = async (id, name) =>
  (await query('UPDATE categories SET name = $2 WHERE id = $1', [id, name])).rowCount;
export const remove = async (id) => (await query('DELETE FROM categories WHERE id = $1', [id])).rowCount;

let seeded = false; // cukup dicek sekali selama server hidup
export const seedOnce = async (makeRows) => {
  if (seeded) return;
  await transaction(async (db) => {
    const first = await db.query('UPDATE app_state SET seeded = true WHERE NOT seeded');
    if (first.rowCount) for (const [id, name] of makeRows()) await insert(id, name, db);
  });
  seeded = true;
};
