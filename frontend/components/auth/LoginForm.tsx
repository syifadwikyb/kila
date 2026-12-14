'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { deriveFromPassword, open } from '@/lib/crypto';
import { useAuth, type Profile } from './AuthProvider';
import { Field, FormShell } from './FormShell';

export function LoginForm() {
  const { signIn } = useAuth();
  const router = useRouter();

  return (
    <FormShell
      title="Kila"
      subtitle="Simpan rapi, urus tepat waktu."
      submit="Masuk"
      onSubmit={async ({ email, password }) => {
        const { salt } = await api<{ salt: string }>('/auth/prelogin', 'POST', { email });
        const { authKey, wrapKey } = await deriveFromPassword(password, salt);
        const profile = await api<Profile>('/auth/login', 'POST', { email, authKey });
        signIn(profile, await open(wrapKey, profile.wrappedKey, 'vault'));
        router.replace('/');
      }}
      footer={<><Link className="underline" href="/register">Daftar</Link> · <Link className="underline" href="/recover">Lupa kata sandi</Link></>}
    >
      <Field label="Email" name="email" type="email" autoComplete="username" />
      <Field label="Kata sandi" name="password" type="password" autoComplete="current-password" />
    </FormShell>
  );
}
