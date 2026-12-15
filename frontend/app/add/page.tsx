'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { EntryForm } from '@/components/EntryForm';
import { api, errorText } from '@/lib/api';
import type { Category } from '@/lib/records';

function AddEntry() {
  const router = useRouter();
  const category = useSearchParams().get('category') ?? '';
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');

  // Cukup ambil kategori; form langsung tampil tanpa menunggu semua data.
  useEffect(() => {
    api<Category[]>('/categories').then(setCategories).catch((e) => setError(errorText(e)));
  }, []);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-xl font-semibold">Tambah data</h1>
      {error && <p role="alert" className="card text-red-700">{error}</p>}
      <div className="card">
        <EntryForm categories={categories} defaultCategory={category} onCancel={() => router.back()}
          onSaved={() => router.push(category ? `/category/${category}` : '/')} />
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense><AddEntry /></Suspense>;
}
