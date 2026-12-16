'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';

const LINKS: [string, string, IconName][] = [
  ['/', 'Beranda', 'home'], ['/categories', 'Kategori', 'grid'], ['/profile', 'Profil', 'user'],
];

export function Navbar() {
  const path = usePathname();
  const active = (href: string) =>
    href === '/' ? path === '/' : path.startsWith(href) || (href === '/categories' && path.startsWith('/category/'));

  return (
    <nav className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 px-4 md:sticky md:top-0 md:bottom-auto md:border-b md:border-stone-200 md:bg-white md:px-0">
      <div className="mx-auto flex max-w-5xl items-center justify-center gap-3 md:h-16 md:px-6">
        <Link href="/" className="mr-auto hidden items-center gap-2 text-lg font-semibold md:flex">
          <img src="/icon.svg" alt="" className="h-8 w-8" /> Kila
        </Link>
        <div className="flex items-center gap-1 rounded-full bg-ink p-1.5 shadow-lg md:bg-transparent md:p-0 md:shadow-none">
          {LINKS.map(([href, label, icon]) => (
            <Link key={href} href={href} replace={path !== '/' && href !== '/'} aria-label={label}
              aria-current={active(href) ? 'page' : undefined}
              className={`flex h-11 w-11 items-center justify-center gap-2 rounded-full text-sm md:h-auto md:w-auto md:px-3.5 md:py-2 ${active(href) ? 'bg-white font-semibold text-ink md:bg-stone-100' : 'text-white/60 md:text-stone-400 md:hover:text-ink'}`}>
              <Icon name={icon} />
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}
        </div>
        <Link href="/add" replace={path !== '/'} aria-label="Tambah"
          className="flex h-14 w-14 items-center justify-center gap-2 rounded-full bg-brand text-sm font-medium text-white shadow-lg md:h-auto md:w-auto md:px-4 md:py-2">
          <Icon name="plus" />
          <span className="hidden md:inline">Tambah</span>
        </Link>
      </div>
    </nav>
  );
}