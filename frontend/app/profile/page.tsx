'use client';
import { useState, type FormEvent } from 'react';
import { useAccess } from '@/components/Gate';
import { PinInput } from '@/components/PinInput';
import { api, errorText } from '@/lib/api';

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  try { localStorage.setItem('kila-theme', dark ? 'dark' : 'light'); } catch { }
}

export default function Profile() {
  const { access, refresh } = useAccess();
  const [form, setForm] = useState<'set' | 'off'>();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function show(mode?: 'set' | 'off') {
    setForm(mode);
    setCurrent(''); setNext(''); setAgain(''); setError(''); setMessage('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (form === 'set' && next.length !== 4) return setError('PIN harus 4 angka');
    if (form === 'set' && next !== again) return setError('Ulangan PIN tidak sama');
    try {
      await api('/access/pin', 'POST', { current, next: form === 'set' ? next : '' });
      await refresh();
      show();
      setMessage(form === 'set' ? 'PIN aktif.' : 'PIN dimatikan.');
    } catch (err) { setError(errorText(err)); }
  }

  const post = (path: string) => api(path, 'POST').then(refresh).catch((e) => setError(errorText(e)));

  return (
    <div className="mx-auto space-y-4">
      <h1 className="text-xl font-semibold">Profil</h1>
      <section className="card space-y-3">
        <div>
          <h2 className="font-semibold">Kode PIN 4 digit</h2>
          <p className="text-sm text-stone-500">{access.pinEnabled ? 'Aktif. Terkunci otomatis setelah 5 menit.' : 'Belum aktif.'}</p>
        </div>
        {!form && (
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => show('set')}>{access.pinEnabled ? 'Ganti PIN' : 'Aktifkan PIN'}</button>
            {access.pinEnabled && <button className="btn-ghost" onClick={() => show('off')}>Matikan</button>}
            {access.pinEnabled && <button className="btn-ghost" onClick={() => post('/access/lock')}>Kunci sekarang</button>}
          </div>
        )}
        {form && (
          <form onSubmit={submit} className="space-y-3">
            {access.pinEnabled && <PinInput label="PIN sekarang" value={current} onChange={setCurrent} autoFocus />}
            {form === 'set' && <PinInput label="PIN baru" value={next} onChange={setNext} />}
            {form === 'set' && <PinInput label="Ulangi PIN baru" value={again} onChange={setAgain} />}
            <div className="flex gap-2">
              <button className="btn flex-1">{form === 'set' ? 'Simpan PIN' : 'Matikan PIN'}</button>
              <button type="button" className="btn-ghost" onClick={() => show()}>Batal</button>
            </div>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {message && <p className="text-sm text-brand">{message}</p>}
      </section>

      <section className="card flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Tema</h2>
          <p className="text-sm text-stone-500">Mode terang atau gelap</p>
        </div>
        <button type="button" className="btn-ghost" onClick={toggleTheme}>Ganti</button>
      </section>

      {access.online && <button className="btn-ghost" onClick={() => post('/access/forget')}>Keluarkan perangkat ini</button>}
    </div>
  );
}
