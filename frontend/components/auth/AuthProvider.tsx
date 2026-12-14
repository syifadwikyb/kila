'use client';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, errorText } from '@/lib/api';
import type { Box } from '@/lib/crypto';
import { LockScreen } from './LockScreen';

const AUTO_LOCK_MS = 5 * 60 * 1000;
const PUBLIC = ['/login', '/register', '/recover'];

export type Profile = { email: string; name: string; salt: string; wrappedKey: Box; members: { name: string; email: string }[] };
type Key = Uint8Array<ArrayBuffer>;
type Auth = {
  profile: Profile | null;
  vaultKey: Key | null;
  signIn: (profile: Profile, vaultKey: Key) => void;
  signOut: () => Promise<void>;
  lock: () => void;
};

const Context = createContext<Auth | null>(null);
export const useAuth = () => useContext(Context)!;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [vaultKey, setVaultKey] = useState<Key | null>(null); // hanya di memori
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const path = usePathname();
  const router = useRouter();
  const isPublic = PUBLIC.includes(path);

  useEffect(() => {
    api<Profile>('/auth/me')
      .then(setProfile)
      .catch((e) => { if (!(e instanceof ApiError && e.status === 401)) setError(errorText(e)); })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready && !error && !profile && !isPublic) router.replace('/login');
  }, [ready, error, profile, isPublic, router]);

  const lock = useCallback(() => setVaultKey(null), []);

  useEffect(() => {
    if (!vaultKey) return;
    let last = Date.now();
    const touch = () => { last = Date.now(); };
    const check = () => { if (Date.now() - last > AUTO_LOCK_MS) lock(); };
    const events = ['pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, touch));
    const timer = setInterval(check, 10_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      events.forEach((e) => window.removeEventListener(e, touch));
      document.removeEventListener('visibilitychange', check);
      clearInterval(timer);
    };
  }, [vaultKey, lock]);

  const signIn = (p: Profile, k: Key) => { setProfile(p); setVaultKey(k); };
  const signOut = async () => {
    await api('/auth/logout', 'POST');
    setVaultKey(null);
    setProfile(null);
    router.replace('/login');
  };

  let content: ReactNode = children;
  if (!ready) content = <p className="text-center text-slate-500">Memuat…</p>;
  else if (error) content = <p className="card text-red-700">{error}</p>;
  else if (!isPublic && !profile) content = null;
  else if (!isPublic && !vaultKey) content = <LockScreen />;

  return <Context.Provider value={{ profile, vaultKey, signIn, signOut, lock }}>{content}</Context.Provider>;
}
