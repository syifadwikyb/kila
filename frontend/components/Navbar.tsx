'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';

const LINKS: [string, string, IconName][] = [
  ['/', 'Beranda', 'home'], ['/categories', 'Kategori', 'grid'], ['/add', 'Tambah', 'plus'], ['/profile', 'Profil', 'user'],
];

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  try { localStorage.setItem('kila-theme', dark ? 'dark' : 'light'); } catch {}
}

export function Navbar() {
  const path = usePathname();
  const active = (href: string) =>
    href === '/' ? path === '/' : path.startsWith(href) || (href === '/categories' && path.startsWith('/category/'));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b md:pb-0">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-2 md:h-16 md:px-6">
        <Link href="/" className="mr-auto hidden items-center gap-2 text-lg font-semibold md:flex">
          <img src="/icon.svg" alt="" className="h-8 w-8" /> Kila
        </Link>
        {LINKS.map(([href, label, icon]) => (
          <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center gap-1 py-2 text-[11px] md:flex-none md:flex-row md:gap-2 md:rounded-lg md:px-3.5 md:text-sm ${
              active(href) ? 'font-semibold text-ink md:bg-stone-100' : 'text-stone-400 hover:text-ink'}`}>
            <Icon name={icon} />
            {label}
          </Link>
        ))}
        <button type="button" onClick={toggleTheme} aria-label="Ganti mode gelap atau terang"
          className="flex flex-1 flex-col items-center gap-1 py-2 text-[11px] text-stone-400 hover:text-ink md:ml-2 md:flex-none md:rounded-lg md:px-3">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 4a8 8 0 010 16z" fill="currentColor" />
          </svg>
          <span className="md:hidden">Tema</span>
        </button>
      </div>
    </nav>
  );
}
