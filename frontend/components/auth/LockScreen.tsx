'use client';
import { deriveFromPassword, open } from '@/lib/crypto';
import { useAuth } from './AuthProvider';
import { Field, FormShell } from './FormShell';

export function LockScreen() {
  const { profile, signIn, signOut } = useAuth();
  if (!profile) return null;

  return (
    <FormShell
      title="Kila terkunci"
      subtitle={`Halo ${profile.name}, masukkan kata sandi untuk membuka.`}
      submit="Buka"
      onSubmit={async ({ password }) => {
        const { wrapKey } = await deriveFromPassword(password, profile.salt);
        const key = await open(wrapKey, profile.wrappedKey, 'vault').catch(() => {
          throw new Error('Kata sandi salah');
        });
        signIn(profile, key);
      }}
      footer={<button className="underline" onClick={signOut}>Keluar dari akun</button>}
    >
      <Field label="Kata sandi" name="password" type="password" autoComplete="current-password" autoFocus />
    </FormShell>
  );
}
