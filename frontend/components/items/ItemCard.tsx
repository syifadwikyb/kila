'use client';
import { useEffect, useState } from 'react';
import { errorText } from '@/lib/api';
import { loadImage, type Item } from '@/lib/items';
import { calendarFile, status } from '@/lib/status';

export function ItemCard({ item, vaultKey, onEdit }: { item: Item; vaultKey: Uint8Array<ArrayBuffer>; onEdit: () => void }) {
  const [shown, setShown] = useState(false);
  const [photo, setPhoto] = useState('');
  const [message, setMessage] = useState('');
  const state = status(item.expiry);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Tersalin ✓');
    } catch {
      setMessage('Gagal menyalin');
    }
    setTimeout(() => setMessage(''), 2000);
  }

  async function togglePhoto() {
    if (photo) return setPhoto('');
    try { setPhoto(URL.createObjectURL(await loadImage(vaultKey, item.id))); }
    catch (e) { setMessage(errorText(e)); }
  }

  function addToCalendar() {
    const url = URL.createObjectURL(new Blob([calendarFile(item.id, item.title, item.expiry)], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'kila-pengingat.ics' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const masked = `•••• ${item.number.slice(-4)}`;

  return (
    <article className="card space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold break-words">{item.title}</h2>
          <p className="text-sm text-slate-500">{item.category}{item.holder && ` · ${item.holder}`}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${state.tone}`}>{state.label}</span>
      </div>
      {item.number && (
        <button className="block font-mono text-lg tracking-wide break-all" onClick={() => setShown(!shown)}
          aria-label={shown ? 'Sembunyikan nomor' : 'Tampilkan nomor'}>
          {shown ? item.number : masked}
        </button>
      )}
      {item.note && <p className="text-sm whitespace-pre-wrap text-slate-600">{item.note}</p>}
      {photo && <img src={photo} alt={`Foto ${item.title}`} className="w-full rounded-xl" />}
      <div className="flex flex-wrap gap-2">
        {item.number && <button className="btn-ghost" onClick={() => copy(item.number)}>Salin nomor</button>}
        {item.number && item.holder && (
          <button className="btn-ghost" onClick={() => copy(`${item.title} ${item.number} a.n. ${item.holder}`)}>Salin + nama</button>
        )}
        {item.hasImage && <button className="btn-ghost" onClick={togglePhoto}>{photo ? 'Tutup foto' : 'Lihat foto'}</button>}
        {item.expiry && <button className="btn-ghost" onClick={addToCalendar}>Ke kalender</button>}
        <button className="btn-ghost" onClick={onEdit}>Ubah</button>
      </div>
      <p aria-live="polite" className="text-sm text-brand empty:hidden">{message}</p>
    </article>
  );
}
