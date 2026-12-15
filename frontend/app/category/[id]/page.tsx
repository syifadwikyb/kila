'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { EntryList } from '@/components/EntryList';
import { Icon } from '@/components/Icon';
import { useData } from '@/lib/useData';

export default function CategoryPage() {
    const { id } = useParams<{ id: string }>();
    const { data, error, reload } = useData();
    const name = id === 'none' ? 'Tanpa kategori' : data?.categories.find((c) => c.id === id)?.name;

    return (
        <div className="space-y-4">
            <header className="flex items-center gap-3">
                <Link href="/" aria-label="Kembali" className="btn-ghost !p-2"><Icon name="back" /></Link>
                <h1 className="min-w-0 flex-1 truncate text-xl font-semibold">{name}</h1>
                {id !== 'none' && <Link href={`/add?category=${id}`} className="btn text-sm">+ Tambah</Link>}
            </header>
            {error && <p role="alert" className="card text-red-700">{error}</p>}
            {!data && !error && <p className="text-stone-400">Memuat…</p>}
            {data && (
                <EntryList entries={data.entries.filter((e) => (e.categoryId ?? 'none') === id)}
                    categories={data.categories} reload={reload} empty="Belum ada data di kategori ini." />
            )}
        </div>
    );
}
