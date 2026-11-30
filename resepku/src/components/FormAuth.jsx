import { useState } from 'react';
import { login, register } from '../api/authApi.js';

const input = 'w-full rounded-xl border border-primary/30 px-4 py-3 outline-none focus:border-primary';

function FormAuth({ onLoginBerhasil }) {
  const [modeDaftar, setModeDaftar] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [mengirim, setMengirim] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setMengirim(true);
    try {
      if (modeDaftar) {
        await register(email, password);
        setModeDaftar(false);
        setInfo('Registrasi berhasil. Silakan login.');
      } else {
        await login(email, password);
        onLoginBerhasil();
      }
    } catch (err) {
      setError(err.message);
    }
    setMengirim(false);
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-2xl font-bold md:text-3xl">{modeDaftar ? 'Daftar' : 'Login'}</h1>
      <p className="mt-1">{modeDaftar ? 'Buat akun ResepKu baru.' : 'Masuk untuk mengelola resepmu.'}</p>

      <form onSubmit={kirim} className="mt-8 flex flex-col gap-5 rounded-2xl border border-primary/15 bg-white p-6">
        <div>
          <label htmlFor="email" className="mb-2 block font-semibold">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com" className={input} />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block font-semibold">Password</label>
          <input id="password" type="password" required minLength={6} value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className={input} />
        </div>

        {info && <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{info}</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button type="submit" disabled={mengirim}
          className="rounded-full bg-primary px-8 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60">
          {mengirim ? 'Memproses...' : modeDaftar ? 'Daftar' : 'Login'}
        </button>

        <button type="button" onClick={() => { setModeDaftar(!modeDaftar); setError(''); setInfo(''); }}
          className="text-sm font-semibold text-primary">
          {modeDaftar ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar'}
        </button>
      </form>
    </main>
  );
}

export default FormAuth;
