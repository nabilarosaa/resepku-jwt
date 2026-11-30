import { ambilToken, hapusToken } from './authApi.js';

// Menghubungkan frontend dengan backend NestJS (lihat folder backend/)
const BASE_URL = 'http://localhost:3000/resep';

// Fungsi umum untuk memanggil backend.
// Melempar Error dengan pesan yang mudah dibaca kalau gagal.
async function kirim(alamat, opsi) {
  // Sertakan token JWT di setiap request: Authorization: Bearer <token>
  const headers = { ...(opsi && opsi.headers), Authorization: `Bearer ${ambilToken()}` };

  let res;
  try {
    res = await fetch(alamat, { ...opsi, headers });
  } catch (err) {
    throw new Error('Tidak bisa terhubung ke backend. Pastikan server NestJS berjalan di http://localhost:3000.');
  }

  // 401 = token tidak ada/kedaluwarsa -> hapus token, kembali ke halaman login
  if (res.status === 401) {
    hapusToken();
    window.dispatchEvent(new Event('sesi-berakhir'));
    throw new Error('Sesi berakhir. Silakan login lagi.');
  }

  if (!res.ok) {
    let pesan = `Server membalas dengan status ${res.status}.`;
    try {
      // Format error NestJS: { statusCode, message, error }
      const isi = await res.json();
      if (Array.isArray(isi.message)) pesan = isi.message.join('. ');
      else if (isi.message) pesan = isi.message;
    } catch (err) {
      // isi balasan bukan JSON, pakai pesan bawaan
    }
    throw new Error(pesan);
  }

  return res.json();
}

const JSON_HEADER = { 'Content-Type': 'application/json' };

// GET /resep
export function ambilSemuaResep() {
  return kirim(BASE_URL);
}

// POST /resep
export function tambahResepKeBackend(resep) {
  return kirim(BASE_URL, { method: 'POST', headers: JSON_HEADER, body: JSON.stringify(resep) });
}

// PATCH /resep/:id
export function ubahResepDiBackend(id, perubahan) {
  return kirim(`${BASE_URL}/${id}`, { method: 'PATCH', headers: JSON_HEADER, body: JSON.stringify(perubahan) });
}

// DELETE /resep/:id
export function hapusResepDiBackend(id) {
  return kirim(`${BASE_URL}/${id}`, { method: 'DELETE' });
}
