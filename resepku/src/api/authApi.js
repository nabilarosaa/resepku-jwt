// Register & login ke backend NestJS, serta penyimpanan token JWT di browser
const BASE_URL = 'http://localhost:3000/auth';
const KUNCI_TOKEN = 'accessToken';

export function ambilToken() {
  return localStorage.getItem(KUNCI_TOKEN);
}

export function hapusToken() {
  localStorage.removeItem(KUNCI_TOKEN);
}

async function kirimAuth(jalur, data) {
  let res;
  try {
    res = await fetch(`${BASE_URL}/${jalur}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (err) {
    throw new Error('Tidak bisa terhubung ke backend. Pastikan server NestJS berjalan.');
  }

  const isi = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 429) throw new Error('Terlalu banyak percobaan login. Coba lagi sebentar lagi.');
    throw new Error(Array.isArray(isi.message) ? isi.message.join('. ') : isi.message || 'Terjadi kesalahan.');
  }
  return isi;
}

export function register(email, password) {
  return kirimAuth('register', { email, password });
}

// Login berhasil -> simpan accessToken
export async function login(email, password) {
  const { accessToken } = await kirimAuth('login', { email, password });
  localStorage.setItem(KUNCI_TOKEN, accessToken);
}
