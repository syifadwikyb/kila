import Link from 'next/link';
import type { Category, Entry } from '@/lib/records';
import { isUrgent } from '@/lib/status';
import { Icon, type IconName } from './Icon';

const STYLES: [RegExp, IconName, string][] = [
    [/rekening|atm|bank/i, 'card', 'bg-stone-100 text-brand'],
    [/ktp|nik|kk/i, 'id', 'bg-stone-100 text-brand'],
    [/sim|stnk|pajak|motor|mobil|kendaraan/i, 'car', 'bg-stone-100 text-brand'],
    [/paspor|visa/i, 'globe', 'bg-stone-100 text-brand'],
    [/bpjs|asuransi/i, 'shield', 'bg-stone-100 text-brand'],
];

export function CategoryGrid({ categories, entries }: { categories: Category[]; entries: Entry[] }) {
    const orphan = entries.some((e) => !e.categoryId);
    const tiles = [...categories, ...(orphan ? [{ id: 'none', name: 'Tanpa kategori' }] : [])];

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {tiles.map((c) => {
                const inside = entries.filter((e) => (e.categoryId ?? 'none') === c.id);
                const urgent = inside.filter((e) => isUrgent(e.expiry)).length;
                const [, icon, tone] = STYLES.find(([match]) => match.test(c.name)) ?? [null, 'folder' as IconName, 'bg-stone-100 text-brand'];
                return (
                    <Link key={c.id} href={`/category/${c.id}`} className="card flex min-h-36 flex-col justify-between transition hover:-translate-y-1">
                        <span className="flex items-start justify-between">
                            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                                <Icon name={icon} className="h-6 w-6" />
                            </span>
                            {urgent > 0 && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-semibold">{urgent}!</span>}
                        </span>
                        <span className="mt-4 block">
                            <span className="block leading-snug font-medium break-words">{c.name}</span>
                            <span className="text-xs text-ink/45">{inside.length} data</span>
                        </span>
                    </Link>
                );
            })}
        </div>
    );
}