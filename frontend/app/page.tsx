'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { ItemCard } from '@/components/items/ItemCard';
import { ItemForm } from '@/components/items/ItemForm';
import { errorText } from '@/lib/api';
import { listItems, type Item } from '@/lib/items';
import { daysLeft } from '@/lib/status';

export default function Home() {
  const { vaultKey, lock } = useAuth();
  const [items, setItems] = useState<Item[]>();
  const [editing, setEditing] = useState<Item | 'new'>();
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!vaultKey) return;
    try {
      setItems(await listItems(vaultKey));
      setError('');
    } catch (e) { setError(errorText(e)); }
  }, [vaultKey]);

  useEffect(() => {
    reload();
    window.addEventListener('focus', reload); // ambil perubahan dari HP satunya
    return () => window.removeEventListener('focus', reload);
  }, [reload]);

  if (!vaultKey) return null;

  const rank = (i: Item) => daysLeft(i.expiry) ?? Number.MAX_SAFE_INTEGER;
  const visible = (items ?? [])
    .filter((i) => `${i.title} ${i.holder} ${i.category}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => rank(a) - rank(b));

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-brand">Kila</h1>
        <nav className="flex gap-2">
          <Link href="/profile" className="btn-ghost">Akun</Link>
          <button className="btn-ghost" onClick={lock}>Kunci</button>
        </nav>
      </header>

      {editing ? (
        <ItemForm key={editing === 'new' ? 'new' : editing.id} vaultKey={vaultKey}
          item={editing === 'new' ? undefined : editing}
          onClose={() => { setEditing(undefined); reload(); }} />
      ) : (
        <>
          <div className="flex gap-2">
            <input className="input" type="search" placeholder="Cari…" aria-label="Cari" value={search}
              onChange={(e) => setSearch(e.target.value)} />
            <button className="btn shrink-0" onClick={() => setEditing('new')}>+ Tambah</button>
          </div>
          {error && <p role="alert" className="card text-red-700">{error}</p>}
          {!items && !error && <p className="text-slate-500">Memuat…</p>}
          {items?.length === 0 && <p className="card text-slate-600">Belum ada data. Tekan “+ Tambah” untuk mulai.</p>}
          {visible.map((item) => (
            <ItemCard key={`${item.id}:${item.version}`} item={item} vaultKey={vaultKey} onEdit={() => setEditing(item)} />
          ))}
        </>
      )}
    </div>
  );
}
