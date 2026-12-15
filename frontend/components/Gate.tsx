'use client';
import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { api, errorText } from '@/lib/api';
import { Navbar } from './Navbar';
import { PinInput } from './PinInput';

type Access = { needsCode: boolean; pinEnabled: boolean; locked: boolean; online: boolean };
const Context = createContext<{ access: Access; refresh: () => Promise<void> } | null>(null);
export const useAccess = () => useContext(Context)!;

const IDLE_MS = 5 * 60 * 1000;

/** Langsung tampil, kecuali PIN aktif atau (saat online) perangkat belum diaktifkan. */
export function Gate({ children }: { children: ReactNode }) {
    const [access, setAccess] = useState<Access>();
    const [error, setError] = useState('');

    const refresh = useCallback(async () => {
        try {
            setAccess(await api<Access>('/access'));
            setError('');
        } catch (e) { setError(errorText(e)); }
    }, []);

    useEffect(() => {
        refresh();
        window.addEventListener('kila:access', refresh);
        return () => window.removeEventListener('kila:access', refresh);
    }, [refresh]);

    // Kunci otomatis setelah 5 menit diam.
    useEffect(() => {
        if (!access?.pinEnabled || access.locked) return;
        let last = Date.now();
        const touch = () => { last = Date.now(); };
        const check = () => {
            if (Date.now() - last > IDLE_MS) api('/access/lock', 'POST').then(refresh).catch(() => { });
        };
        const events = ['pointerdown', 'keydown', 'scroll'] as const;
        events.forEach((e) => window.addEventListener(e, touch));
        const timer = setInterval(check, 10_000);
        return () => {
            events.forEach((e) => window.removeEventListener(e, touch));
            clearInterval(timer);
        };
    }, [access, refresh]);

    if (error) return <p className="card mx-4 mt-10 text-center text-red-700">{error}</p>;
    if (!access) return <p className="mt-20 text-center text-stone-400">Memuat…</p>;
    if (access.needsCode) return <Unlock mode="code" done={refresh} />;
    if (access.locked) return <Unlock mode="pin" done={refresh} />;

    return (
        <Context.Provider value={{ access, refresh }}>
            <Navbar />
            <main className="mx-auto w-full max-w-5xl px-4 pt-5 pb-28 md:px-6 md:pb-10">{children}</main>
        </Context.Provider>
    );
}

function Unlock({ mode, done }: { mode: 'code' | 'pin'; done: () => Promise<void> }) {
    const [value, setValue] = useState('');
    const [error, setError] = useState('');

    async function submit(e: FormEvent) {
        e.preventDefault();
        try {
            await api(mode === 'pin' ? '/access/unlock' : '/access/activate', 'POST',
                mode === 'pin' ? { pin: value } : { code: value });
            await done();
        } catch (err) {
            setError(errorText(err));
            setValue('');
        }
    }

    return (
        <form onSubmit={submit} className="card mx-auto mt-16 w-[calc(100%-2rem)] max-w-xs space-y-4">
            <img src="/icon.svg" alt="" className="mx-auto h-14 w-14" />
            {mode === 'pin'
                ? <PinInput label="Masukkan PIN" value={value} onChange={setValue} autoFocus />
                : (
                    <label className="block">
                        <span className="label">Kode akses (sekali per perangkat)</span>
                        <input className="input" type="password" value={value} onChange={(e) => setValue(e.target.value)} />
                    </label>
                )}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button className="btn w-full" disabled={!value}>Buka</button>
        </form>
    );
}
