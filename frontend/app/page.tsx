'use client';
import { useEffect, useState } from 'react';
import { CategoryGrid } from '@/components/CategoryGrid';
import { EntryList } from '@/components/EntryList';
import { Icon } from '@/components/Icon';
import { daysLeft, isUrgent } from '@/lib/status';
import { useData } from '@/lib/useData';

export default function Home() {
  const { data, error, reload } = useData();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); useEffect(() => { const t = setTimeout(() => setQuery(search), 1000); return () => clearTimeout(t); }, [search]); const term = search.trim() ? query.trim().toLowerCase() : '';
  const found = data?.entries.filter((e) => {
    const category = data.categories.find((c) => c.id === e.categoryId)?.name ?? '';
    return [e.name, e.issuer, e.number, category].join(' ').toLowerCase().includes(term);
  });
  const late = data?.entries.filter((e) => (daysLeft(e.expiry) ?? 0) < 0).length ?? 0;
  const soon = (data?.entries.filter((e) => isUrgent(e.expiry)).length ?? 0) - late;
  const stats: [string, number, string][] = [
    ['Total data', data?.entries.length ?? 0, 'text-ink'],
    ['Segera habis', soon, soon ? 'text-amber-800' : 'text-ink'],
    ['Sudah lewat', late, late ? 'text-red-700' : 'text-ink'],
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold md:hidden">Kila</h1>
      <dl className="card grid grid-cols-3 divide-x divide-stone-200 !px-0">
        {stats.map(([label, n, tone]) => (
          <div key={label} className="px-3 text-center">
            <dd className={`text-2xl font-semibold ${tone}`}>{n}</dd>
            <dt className="text-xs text-stone-500">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="relative">
        <Icon name="search" className="absolute top-3.5 left-4 h-5 w-5 text-stone-400" />
        <input className="input !pl-12" type="search" placeholder="Cari semua data..." aria-label="Cari"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p role="alert" className="card text-red-700">{error}</p>}
      {!data && !error && <p className="text-stone-400">Memuat...</p>}
      {data && (term
        ? <EntryList entries={found!} categories={data.categories} reload={reload} empty="Tidak ditemukan." />
        : (
          <section className="space-y-3">
            <h2 className="font-semibold">Kategori</h2>
            <CategoryGrid categories={data.categories} entries={data.entries} />
          </section>
        ))}
    </div>
  );
}
