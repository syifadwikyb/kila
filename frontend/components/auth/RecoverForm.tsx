'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { deriveFromCode, deriveFromPassword, open, randomBytes, seal, toBase64, type Box } from '@/lib/crypto';
import { useAuth, type Profile } from './AuthProvider';
import { Field, FormShell } from './FormShell';

export function RecoverForm() {
  const { signIn } = useAuth();
  const router = useRouter();

  return (
    <FormShell
      title="Atur ulang kata sandi"
      submit="Simpan kata sandi baru"
      onSubmit={async ({ email, recovery, password }) => {
        if (password.length < 10) throw new Error('Kata sandi minimal 10 karakter');
        const rec = await deriveFromCode(recovery, 'recovery');
        const { recoveryWrappedKey } = await api<{ recoveryWrappedKey: Box }>(
          '/auth/recover/open', 'POST', { email, recoveryAuth: rec.auth });
        const vaultKey = await open(rec.wrapKey, recoveryWrappedKey, 'vault');
        const salt = toBase64(randomBytes(16));
        const { authKey, wrapKey } = await deriveFromPassword(password, salt);
        const profile = await api<Profile>('/auth/recover/reset', 'POST', {
          email, recoveryAuth: rec.auth, salt, authKey,
          wrappedKey: await seal(wrapKey, vaultKey, 'vault'),
        });
        signIn(profile, vaultKey);
        router.replace('/');
      }}
      footer={<Link className="underline" href="/login">Kembali</Link>}
    >
      <Field label="Email" name="email" type="email" />
      <Field label="Kunci pemulihan" name="recovery" autoComplete="off" />
      <Field label="Kata sandi baru" name="password" type="password" autoComplete="new-password" />
    </FormShell>
  );
}
