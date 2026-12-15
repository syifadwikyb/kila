'use client';
import { useState } from 'react';
import { api, errorText } from '@/lib/api';
import { imageUrl, maskNumber, nameAndNumber, titleOf, type Category, type Entry } from '@/lib/records';
import { calendarFile, daysLeft, formatDate, status } from '@/lib/status';
import { EntryForm } from './EntryForm';
import { Icon, type IconName } from './Icon';
import { Modal } from './Modal';

function useCopy() {
    const [message, setMessage] = useState('');
    async function copy(value: string) {
        try {
            await navigator.clipboard.writeText(value);
            setMessage('Tersalin ✓');
        } catch { setMessage('Gagal menyalin'); }
        setTimeout(() => setMessage(''), 1800);
    }
    return { message, copy };
}

const IconButton = ({ icon, label, onClick, danger }: { icon: IconName; label: string; onClick: () => void; danger?: boolean }) => (
    <button type="button" onClick={onClick} aria-label={label} title={label}
        className={`rounded-full p-1.5 hover:bg-stone-100 ${danger ? 'text-red-600' : 'text-stone-500'}`}>
        <Icon name={icon} className="h-[18px] w-[18px]" />
    </button>
);

function CopyButtons({ entry }: { entry: Entry }) {
    const { message, copy } = useCopy();
    return (
        <div>
            <div className="grid grid-cols-2 gap-2">
                <button className="btn flex items-center justify-center gap-1.5 text-sm" disabled={!entry.number}
                    onClick={() => copy(nameAndNumber(entry))}><Icon name="copy" className="h-4 w-4" /> Nama + nomor</button>
                <button className="btn-ghost flex items-center justify-center gap-1.5" disabled={!entry.number}
                    onClick={() => copy(entry.number)}><Icon name="copy" className="h-4 w-4" /> Nomor saja</button>
            </div>
            <p aria-live="polite" className="mt-1 text-center text-xs text-brand empty:hidden">{message}</p>
        </div>
    );
}

function Badge({ expiry }: { expiry: string }) {
    const state = status(expiry);
    return state && <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${state.tone}`}>{state.label}</span>;
}

function EntryCard({ entry, category, onDetail, onEdit, onDelete }: {
    entry: Entry; category: string; onDetail: () => void; onEdit: () => void; onDelete: () => void;
}) {
    const [shown, setShown] = useState(false);
    return (
        <article className="card space-y-3 !p-3">
            <div className="flex items-center gap-2">
                <span className="mr-auto truncate rounded-full bg-stone-100 px-3 py-1 text-xs font-medium">{category || 'Tanpa kategori'}</span>
                <IconButton icon={shown ? 'eyeOff' : 'eye'} label={shown ? 'Tutup nomor' : 'Tampilkan nomor'} onClick={() => setShown(!shown)} />
                <IconButton icon="edit" label="Edit" onClick={onEdit} />
                <IconButton icon="detail" label="Detail" onClick={onDetail} />
                <IconButton icon="trash" label="Hapus" onClick={onDelete} danger />
            </div>
            <div className="flex gap-3.5">
                <button type="button" onClick={onDetail} aria-label={`Lihat foto ${titleOf(entry)}`}
                    className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[20px] bg-stone-100 text-ink/30 sm:w-32">
                    {entry.hasImage
                        ? <img src={imageUrl(entry)} alt="" loading="lazy" className="h-full w-full object-cover" />
                        : <Icon name="image" className="h-8 w-8" />}
                </button>
                <div className="min-w-0 flex-1 self-center">
                    <p className="truncate text-xs text-ink/45">{entry.issuer}</p>
                    <h2 className="truncate font-medium">{titleOf(entry)}</h2>
                    <p className="truncate text-xl font-semibold tracking-wide tabular-nums">
                        {entry.number ? (shown ? entry.number : maskNumber(entry.number)) : '–'}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-ink/50">
                        <span>s.d. {formatDate(entry.expiry)}</span>
                        <Badge expiry={entry.expiry} />
                    </div>
                </div>
            </div>
            <CopyButtons entry={entry} />
        </article>
    );
}

function Detail({ entry, category, onClose, onEdit }: {
    entry: Entry; category: string; onClose: () => void; onEdit: () => void;
}) {
    const [shown, setShown] = useState(false);

    function addToCalendar() {
        const file = calendarFile(entry.id, titleOf(entry), entry.expiry);
        const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
        Object.assign(document.createElement('a'), { href: url, download: 'kila-pengingat.ics' }).click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    const rows = [['Bank / Penerbit', entry.issuer || '–'], ['Kategori', category || '–'], ['Berlaku sampai', formatDate(entry.expiry)]];

    return (
        <Modal label={`Detail ${titleOf(entry)}`} onClose={onClose}>
            <div className="relative bg-stone-100">
                {entry.hasImage
                    ? <a href={imageUrl(entry)} target="_blank" title="Buka ukuran penuh">
                        <img src={imageUrl(entry)} alt={`Foto ${titleOf(entry)}`} className="max-h-[50dvh] min-h-48 w-full object-contain" />
                    </a>
                    : <div className="flex h-48 items-center justify-center text-stone-400"><Icon name="image" className="h-10 w-10" /></div>}
                <button onClick={onClose} aria-label="Tutup" className="absolute top-3 left-3 rounded-full bg-white p-2 shadow"><Icon name="close" /></button>
            </div>
            <div className="relative -mt-5 space-y-4 rounded-t-3xl bg-white p-5">
                <div className="mx-auto h-1 w-8 rounded-full bg-brand" />
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="text-xl font-semibold break-words">{titleOf(entry)}</h2>
                        <p className="font-mono text-lg break-all">{entry.number ? (shown ? entry.number : maskNumber(entry.number)) : '–'}</p>
                    </div>
                    <IconButton icon={shown ? 'eyeOff' : 'eye'} label={shown ? 'Tutup nomor' : 'Tampilkan nomor'} onClick={() => setShown(!shown)} />
                </div>
                <dl className="divide-y divide-stone-100 text-sm">
                    {rows.map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-stone-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                    ))}
                </dl>
                <Badge expiry={entry.expiry} />
                <CopyButtons entry={entry} />
                <div className="flex gap-2">
                    {entry.expiry && <button className="btn-ghost flex-1" onClick={addToCalendar}>Ke kalender</button>}
                    <button className="btn-ghost flex-1" onClick={onEdit}>Edit</button>
                </div>
            </div>
        </Modal>
    );
}

export function EntryList({ entries, categories, reload, empty }: {
    entries: Entry[]; categories: Category[]; reload: () => void; empty: string;
}) {
    const [open, setOpen] = useState<{ id: string; mode: 'detail' | 'edit' }>();
    const [error, setError] = useState('');
    const categoryName = (e: Entry) => categories.find((c) => c.id === e.categoryId)?.name ?? '';
    const current = entries.find((e) => e.id === open?.id);
    const rank = (e: Entry) => daysLeft(e.expiry) ?? Number.MAX_SAFE_INTEGER;

    async function remove(entry: Entry) {
        if (!confirm(`Hapus "${titleOf(entry)}"?`)) return;
        try { await api(`/records/${entry.id}`, 'DELETE'); setError(''); } catch (e) { setError(errorText(e)); }
        reload();
    }

    return (
        <>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {entries.length === 0 && <p className="card text-center text-stone-500">{empty}</p>}
            <div className="grid gap-3 md:grid-cols-2 xl:gap-4">
                {[...entries].sort((a, b) => rank(a) - rank(b)).map((entry) => (
                    <EntryCard key={entry.id} entry={entry} category={categoryName(entry)}
                        onDetail={() => setOpen({ id: entry.id, mode: 'detail' })}
                        onEdit={() => setOpen({ id: entry.id, mode: 'edit' })}
                        onDelete={() => remove(entry)} />
                ))}
            </div>
            {current && open?.mode === 'detail' && (
                <Detail entry={current} category={categoryName(current)} onClose={() => setOpen(undefined)}
                    onEdit={() => setOpen({ id: current.id, mode: 'edit' })} />
            )}
            {current && open?.mode === 'edit' && (
                <Modal label="Edit data" onClose={() => setOpen(undefined)}>
                    <div className="p-5">
                        <h2 className="mb-3 text-lg font-semibold">Edit data</h2>
                        <EntryForm entry={current} categories={categories} onCancel={() => setOpen(undefined)}
                            onSaved={() => { setOpen(undefined); reload(); }} />
                    </div>
                </Modal>
            )}
        </>
    );
}
