import { api } from './api';
import { open, openJson, seal, sealJson, type Box } from './crypto';

export const CATEGORIES = ['Rekening / ATM', 'KTP', 'SIM', 'STNK / Pajak', 'Paspor', 'BPJS', 'Asuransi', 'Kontrak / Sewa', 'Garansi', 'Lainnya'];

export type ItemData = {
  title: string; category: string; holder: string; number: string; expiry: string; note: string;
};
export type Item = ItemData & { id: string; version: number; hasImage: boolean };
export const emptyItem: ItemData = { title: '', category: CATEGORIES[0], holder: '', number: '', expiry: '', note: '' };

type Row = Box & { id: string; version: number; hasImage: boolean };
type Key = Uint8Array<ArrayBuffer>;

export async function listItems(key: Key): Promise<Item[]> {
  const rows = await api<Row[]>('/items');
  return Promise.all(rows.map(async (r) => ({
    ...(await openJson<ItemData>(key, r, `item:${r.id}`)),
    id: r.id, version: r.version, hasImage: r.hasImage,
  })));
}

/** image: undefined = tidak diubah, null = dihapus */
export async function saveItem(key: Key, data: ItemData, existing?: Item, image?: Key | null) {
  const id = existing?.id ?? crypto.randomUUID();
  const body = {
    box: await sealJson(key, data, `item:${id}`),
    image: image ? await seal(key, image, `image:${id}`) : image,
  };
  if (existing) await api(`/items/${id}`, 'PUT', { ...body, version: existing.version });
  else await api('/items', 'POST', { ...body, id });
}

export const loadImage = async (key: Key, id: string) =>
  new Blob([await open(key, await api<Box>(`/items/${id}/image`), `image:${id}`)], { type: 'image/jpeg' });

/** Perkecil foto sebelum dienkripsi; sekaligus membuang data lokasi (EXIF). */
export async function compressImage(file: File): Promise<Key> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.8));
  if (!blob) throw new Error('Foto tidak bisa diproses');
  return new Uint8Array(await blob.arrayBuffer());
}
