'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { api, errorText } from '@/lib/api';
import { deriveFromCode, newCode, seal } from '@/lib/crypto';

export default function ProfilePage() {
  const { profile, vaultKey, signOut } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  if (!profile || !vaultKey) return null;

  async function invite() {
    try {
      const fresh = newCode(16);
      const derived = await deriveFromCode(fresh, 'invite');
      await api('/auth/invite', 'POST', { inviteAuth: derived.auth, wrappedKey: await seal(derived.wrapKey, vaultKey!, 'vault') });
      setCode(fresh);
    } catch (e) { setError(errorText(e)); }
  }

  return (
    <div className="space-y-4">
      <Link href="/" className="btn-ghost inline-block">← Kembali</Link>
      <section className="card space-y-2">
        <h1 className="text-xl font-semibold">{profile.name}</h1>
        <p className="text-sm text-slate-500">{profile.email}</p>
      </section>
      <section className="card space-y-3">
        <h2 className="font-semibold">Anggota ({profile.members.length}/2)</h2>
        <ul className="text-sm">{profile.members.map((m) => <li key={m.email}>{m.name} · {m.email}</li>)}</ul>
        {profile.members.length < 2 && <button className="btn" onClick={invite}>Buat kode undangan</button>}
        {code && (
          <>
            <code className="block rounded-xl bg-slate-100 p-3 text-center break-words select-all">{code}</code>
            <p className="text-sm text-slate-600">Berlaku 24 jam, sekali pakai. Kirim hanya ke orang yang kamu percaya.</p>
          </>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </section>
      <button className="btn-ghost" onClick={signOut}>Keluar</button>
    </div>
  );
}
