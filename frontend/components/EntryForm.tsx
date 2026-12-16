'use client';
import { useState, type FormEvent } from 'react';
import { api, errorText } from '@/lib/api';
import { compressImage, imageUrl, type Category, type Entry } from '@/lib/records';

export function EntryForm({ entry, categories, defaultCategory, onSaved, onCancel }: {
    entry?: Entry; categories: Category[]; defaultCategory?: string; onSaved: () => void; onCancel: () => void;
}) {
    const [values, setValues] = useState({
        name: entry?.name ?? '', number: entry?.number ?? '',
        expiry: entry?.expiry ?? '', categoryId: entry ? entry.categoryId ?? '' : defaultCategory ?? '',
    });
    // undefined = tidak diubah, null = dihapus, teks = foto baru
    const [image, setImage] = useState<string | null>();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const bind = (key: keyof typeof values) => ({
        value: values[key],
        onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }),
    });
    const preview = image ? `data:image/jpeg;base64,${image}` : image === undefined && entry?.hasImage ? imageUrl(entry) : '';

    async function pick(file?: File) {
        if (!file) return;
        try { setImage(await compressImage(file)); setError(''); } catch (e) { setError(errorText(e)); }
    }

    async function submit(e: FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await api(entry ? `/records/${entry.id}` : '/records', entry ? 'PUT' : 'POST', { ...values, image });
            onSaved();
        } catch (err) { setError(errorText(err)); setBusy(false); }
    }

    return (
        <form onSubmit={submit} className="space-y-3">
            <label className="relative flex aspect-[16/9] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-stone-300 bg-stone-50 text-sm text-stone-500">
                {preview ? <img src={preview} alt="Preview foto" className="h-full w-full object-contain" /> : 'Ketuk untuk memilih foto'}
                <input type="file" accept="image/*" aria-label="Foto" className="absolute inset-0 cursor-pointer opacity-0"
                    onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            {preview && <button type="button" className="text-sm text-red-700 underline" onClick={() => setImage(null)}>Hapus foto</button>}
            <label className="block"><span className="label">Nama</span><input className="input" maxLength={100} {...bind('name')} /></label>
            <label className="block"><span className="label">Nomor</span><input className="input" maxLength={60} autoComplete="off" {...bind('number')} /></label>
            <label className="block"><span className="label">Kategori</span>
                <select className="input" {...bind('categoryId')}>
                    <option value="">Tanpa kategori</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></label>
            <label className="block"><span className="label">Berlaku sampai</span><input className="input" type="date" {...bind('expiry')} /></label>
            {values.expiry && (
                <button type="button" className="text-xs text-stone-500 underline" onClick={() => setValues({ ...values, expiry: '' })}>
                    Tanpa tanggal berlaku
                </button>
            )}
            <p className="text-xs text-stone-500">Semua boleh kosong. Jangan simpan PIN, CVV, atau OTP.</p>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div className="flex gap-2">
                <button className="btn flex-1" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
                <button type="button" className="btn-ghost" onClick={onCancel} disabled={busy}>Batal</button>
            </div>
        </form>
    );
}
