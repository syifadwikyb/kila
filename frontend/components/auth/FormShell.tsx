'use client';
import { useState, type FormEvent, type ReactNode } from 'react';
import { errorText } from '@/lib/api';

export function FormShell({ title, subtitle, submit, onSubmit, children, footer }: {
  title: string; subtitle?: string; submit: string; children: ReactNode; footer?: ReactNode;
  onSubmit: (form: Record<string, string>) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError('');
    try { await onSubmit(values); } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-sm space-y-4 pt-6">
      <div className="text-center">
        <img src="/icon.svg" alt="" className="mx-auto mb-3 h-14 w-14" />
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      <form onSubmit={handle} className="card space-y-3">
        {children}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Memproses…' : submit}</button>
      </form>
      {footer && <div className="text-center text-sm text-slate-600">{footer}</div>}
    </div>
  );
}

export function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" required {...props} />
    </label>
  );
}
