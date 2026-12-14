'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { deriveFromCode, deriveFromPassword, newCode, open, randomBytes, seal, toBase64, type Box } from '@/lib/crypto';
import { useAuth, type Profile } from './AuthProvider';
import { Field, FormShell } from './FormShell';

export function RegisterForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [recoveryCode, setRecoveryCode] = useState('');

  if (recoveryCode) {
    return (
      <div className="card mt-6 space-y-3">
        <h1 className="text-xl font-semibold">Simpan kunci pemulihan</h1>
        <p className="text-sm text-slate-600">
          Ditampilkan sekali saja. Kalau kata sandi lupa dan kunci ini hilang, data tidak bisa dibuka lagi.
          Catat di kertas atau simpan di tempat aman.
        </p>
        <code className="block rounded-xl bg-slate-100 p-3 text-center text-lg break-words select-all">{recoveryCode}</code>
        <button className="btn w-full" onClick={() => router.replace('/')}>Sudah saya simpan</button>
      </div>
    );
  }

  return (
    <FormShell
      title="Daftar Kila"
      subtitle="Orang kedua wajib mengisi kode undangan."
      submit="Buat akun"
      onSubmit={async ({ name, email, password, confirm, invite }) => {
        if (password.length < 10) throw new Error('Kata sandi minimal 10 karakter');
        if (password !== confirm) throw new Error('Ulangan kata sandi tidak sama');

        let vaultKey = randomBytes(32);
        let inviteAuth: string | undefined;
        if (invite.trim()) {
          const code = await deriveFromCode(invite, 'invite');
          inviteAuth = code.auth;
          const { wrappedKey } = await api<{ wrappedKey: Box }>('/auth/invite/open', 'POST', { inviteAuth });
          vaultKey = await open(code.wrapKey, wrappedKey, 'vault');
        }

        const salt = toBase64(randomBytes(16));
        const { authKey, wrapKey } = await deriveFromPassword(password, salt);
        const recovery = newCode(32);
        const rec = await deriveFromCode(recovery, 'recovery');
        const profile = await api<Profile>('/auth/register', 'POST', {
          name, email, salt, authKey, inviteAuth,
          wrappedKey: await seal(wrapKey, vaultKey, 'vault'),
          recoveryAuth: rec.auth,
          recoveryWrappedKey: await seal(rec.wrapKey, vaultKey, 'vault'),
        });
        signIn(profile, vaultKey);
        setRecoveryCode(recovery);
      }}
      footer={<Link className="underline" href="/login">Sudah punya akun? Masuk</Link>}
    >
      <Field label="Nama" name="name" maxLength={80} autoComplete="name" />
      <Field label="Email" name="email" type="email" autoComplete="username" />
      <Field label="Kata sandi (min. 10 karakter)" name="password" type="password" autoComplete="new-password" />
      <Field label="Ulangi kata sandi" name="confirm" type="password" autoComplete="new-password" />
      <Field label="Kode undangan (kalau ada)" name="invite" required={false} autoComplete="off" />
    </FormShell>
  );
}
