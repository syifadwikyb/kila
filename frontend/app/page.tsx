'use client';
import { useEffect, useState } from 'react';
import { CategoryGrid } from '@/components/CategoryGrid';
import { EntryList } from '@/components/EntryList';
import { Icon } from '@/components/Icon';
import { daysLeft, isUrgent } from '@/lib/status';
import { useData } from '@/lib/useData';

type Filter = 'all' | 'soon' | 'late';

export default function Home() {
  const { data, error, reload } = useData();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 1000);
    return () => clearTimeout(t);
  }, [search]);
  const term = search.trim() ? query.trim().toLowerCase() : '';

  const entries = data?.entries ?? [];
  const isLate = (expiry: (typeof entries)[number]['expiry']) => (daysLeft(expiry) ?? 0) < 0;
  const groups = {
    all: entries,
    soon: entries.filter((e) => isUrgent(e.expiry) && !isLate(e.expiry)),
    late: entries.filter((e) => isLate(e.expiry)),
  };
  const found = groups[filter].filter((e) => {
    const category = data?.categories.find((c) => c.id === e.categoryId)?.name ?? '';
    return [e.name, e.number, category].join(' ').toLowerCase().includes(term);
  });

  const chips: [Filter, string][] = [['all', 'Semua'], ['soon', 'Segera habis'], ['late', 'Sudah lewat']];

  return (
    <div className="space-y-4">
      <header className="flex items-baseline gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Kila</h1>
        <span className="text-sm text-stone-500">{entries.length} data</span>
      </header>

      <div className="relative">
        <Icon name="search" className="absolute top-3.5 left-4 h-5 w-5 text-stone-400" />
        <input className="input !rounded-full !border-0 !bg-white !py-3 !pl-12 shadow-sm" type="search"
          placeholder="Cari semua data..." aria-label="Cari" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {chips.map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key)} aria-pressed={filter === key}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition ${filter === key ? 'bg-brand text-white' : 'bg-white text-stone-600'}`}>
            {label} <span className="opacity-70">{groups[key].length}</span>
          </button>
        ))}
      </div>

      {error && <p role="alert" className="card text-red-700">{error}</p>}
      {!data && !error && <p className="text-stone-400">Memuat...</p>}
      {data && (term || filter !== 'all'
        ? <EntryList entries={found} categories={data.categories} reload={reload} empty="Tidak ditemukan." />
        : (
          <section className="space-y-3">
            <h2 className="font-semibold">Kategori</h2>
            <CategoryGrid categories={data.categories} entries={data.entries} />
          </section>
        ))}
    </div>
  );
}