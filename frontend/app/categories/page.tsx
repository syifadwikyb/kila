'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { api, errorText } from '@/lib/api';
import type { Category } from '@/lib/records';
import { useData } from '@/lib/useData';

export default function Categories() {
    const { data, error, reload } = useData();
    const [name, setName] = useState('');
    const [problem, setProblem] = useState('');

    async function run(work: () => Promise<unknown>) {
        try { await work(); setProblem(''); } catch (e) { setProblem(errorText(e)); }
        await reload();
    }
    function add(e: FormEvent) {
        e.preventDefault();
        run(async () => { await api('/categories', 'POST', { name }); setName(''); });
    }
    function rename(c: Category) {
        const next = prompt('Nama kategori', c.name)?.trim();
        if (next) run(() => api(`/categories/${c.id}`, 'PUT', { name: next }));
    }
    function remove(c: Category) {
        if (confirm(`Hapus kategori "${c.name}"? Data di dalamnya tidak ikut terhapus.`)) {
            run(() => api(`/categories/${c.id}`, 'DELETE'));
        }
    }

    return (
        <div className="space-y-4">
            <h1 className="text-xl font-semibold">Kategori</h1>
            <form onSubmit={add} className="flex gap-2">
                <input className="input" placeholder="Kategori baru" aria-label="Kategori baru" maxLength={40}
                    value={name} onChange={(e) => setName(e.target.value)} />
                <button className="btn shrink-0" disabled={!name.trim()}>Tambah</button>
            </form>
            {(error || problem) && <p role="alert" className="text-sm text-red-700">{error || problem}</p>}
            <ul className="space-y-3">
                {data?.categories.map((c) => (
                    <li key={c.id} className="card flex items-center gap-3 !rounded-3xl !p-4">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-stone-100 font-semibold uppercase">
                            {c.name.charAt(0)}
                        </span>
                        <Link href={`/category/${c.id}`} className="min-w-0 flex-1">
                            <span className="block truncate font-semibold">{c.name}</span>
                            <span className="text-sm text-stone-500">{data.entries.filter((e) => e.categoryId === c.id).length} data</span>
                        </Link>
                        <button className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label={`Edit ${c.name}`} onClick={() => rename(c)}>
                            <Icon name="edit" className="h-4 w-4" />
                        </button>
                        <button className="rounded-full p-2 text-red-600 hover:bg-stone-100" aria-label={`Hapus ${c.name}`} onClick={() => remove(c)}>
                            <Icon name="trash" className="h-4 w-4" />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
