'use client';
import { useState, type FormEvent } from 'react';
import { api, errorText } from '@/lib/api';
import { CATEGORIES, compressImage, emptyItem, saveItem, type Item, type ItemData } from '@/lib/items';

export function ItemForm({ item, vaultKey, onClose }: {
  item?: Item; vaultKey: Uint8Array<ArrayBuffer>; onClose: () => void;
}) {
  const [data, setData] = useState<ItemData>(() => item ?? emptyItem);
  const [file, setFile] = useState<File>();
  const [removePhoto, setRemovePhoto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const bind = (name: keyof ItemData) => ({
    value: data[name],
    onChange: (e: { target: { value: string } }) => setData({ ...data, [name]: e.target.value }),
  });

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try { await work(); onClose(); } catch (e) { setError(errorText(e)); setBusy(false); }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const { title, category, holder, number, expiry, note } = data;
    run(async () => saveItem(vaultKey, { title, category, holder, number, expiry, note }, item,
      file ? await compressImage(file) : removePhoto ? null : undefined));
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h2 className="font-semibold">{item ? 'Ubah item' : 'Item baru'}</h2>
      <label className="block"><span className="label">Judul (mis. BCA, SIM A)</span>
        <input className="input" required maxLength={100} {...bind('title')} /></label>
      <label className="block"><span className="label">Jenis</span>
        <select className="input" {...bind('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="block"><span className="label">Atas nama</span>
        <input className="input" maxLength={100} {...bind('holder')} /></label>
      <label className="block"><span className="label">Nomor</span>
        <input className="input" maxLength={60} autoComplete="off" {...bind('number')} /></label>
      <label className="block"><span className="label">Berlaku sampai</span>
        <input className="input" type="date" {...bind('expiry')} /></label>
      <label className="block"><span className="label">Keterangan</span>
        <textarea className="input" rows={3} maxLength={2000} {...bind('note')} /></label>
      <label className="block"><span className="label">Foto</span>
        <input type="file" accept="image/*" className="text-sm" onChange={(e) => setFile(e.target.files?.[0])} /></label>
      <p className="text-xs text-slate-500">Jangan simpan PIN, CVV, atau OTP. Tutup nomor kartu dan CVV sebelum memotret ATM.</p>
      {item?.hasImage && !file && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={removePhoto} onChange={(e) => setRemovePhoto(e.target.checked)} /> Hapus foto
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>Batal</button>
        {item && (
          <button type="button" className="btn-ghost ml-auto text-red-700" disabled={busy}
            onClick={() => confirm(`Hapus "${item.title}"?`) && run(() => api(`/items/${item.id}`, 'DELETE'))}>
            Hapus
          </button>
        )}
      </div>
    </form>
  );
}
