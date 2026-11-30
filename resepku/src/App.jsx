import { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar.jsx';
import HeaderBeranda from './components/HeaderBeranda.jsx';
import DaftarResep from './components/DaftarResep.jsx';
import KosongResep from './components/KosongResep.jsx';
import FormTambahResep from './components/FormTambahResep.jsx';
import Notifikasi from './components/Notifikasi.jsx';
import DetailResep from './components/DetailResep.jsx';
import InspirasiResep from './components/InspirasiResep.jsx';
import FormAuth from './components/FormAuth.jsx';
import { ambilToken, hapusToken } from './api/authApi.js';
import { BATAS_BERANDA, filterResep, urutkanTerbaru } from './data/resep.js';
import {
  ambilSemuaResep, tambahResepKeBackend, ubahResepDiBackend, hapusResepDiBackend,
} from './api/resepApi.js';

function halamanDariHash() {
  const hash = window.location.hash;
  if (hash === '#tambah') return 'tambah';
  if (hash.startsWith('#resep/')) return 'detail';
  return 'beranda';
}

function App() {
  const [sudahLogin, setSudahLogin] = useState(() => !!ambilToken());
  const [daftarResep, setDaftarResep] = useState([]);
  const [statusData, setStatusData] = useState('loading'); // 'loading' | 'success' | 'error'
  const [pesanError, setPesanError] = useState('');
  const [halaman, setHalaman] = useState(halamanDariHash);
  const [kata, setKata] = useState('');
  const [notif, setNotif] = useState('');
  const timer = useRef(null);

  // Mengambil semua resep dari backend (GET /resep)
  async function muatResep() {
    setStatusData('loading');
    try {
      setDaftarResep(await ambilSemuaResep());
      setStatusData('success');
    } catch (err) {
      setPesanError(err.message);
      setStatusData('error');
    }
  }

  // Ambil data resep hanya kalau sudah login
  useEffect(() => {
    if (sudahLogin) muatResep();
  }, [sudahLogin]);

  // Token ditolak backend (401) -> kembali ke halaman login
  useEffect(() => {
    const keLogin = () => setSudahLogin(false);
    window.addEventListener('sesi-berakhir', keLogin);
    return () => window.removeEventListener('sesi-berakhir', keLogin);
  }, []);

  function logout() {
    hapusToken();
    setDaftarResep([]);
    setSudahLogin(false);
  }

  useEffect(() => {
    const ikutiHash = () => setHalaman(halamanDariHash());
    window.addEventListener('hashchange', ikutiHash);
    return () => window.removeEventListener('hashchange', ikutiHash);
  }, []);

  function tampilNotifikasi(teks) {
    setNotif(teks);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotif(''), 1500);
  }

  function bukaHalaman(nama) {
    window.location.hash = nama === 'tambah' ? 'tambah' : '';
    history.replaceState(null, '', nama === 'tambah' ? '#tambah' : window.location.pathname);
    setHalaman(nama);
  }

  // Tambah resep: POST /resep. Kalau gagal, error dilempar ke form supaya ditampilkan di sana.
  async function tambahResep(resepBaru) {
    const dibuat = await tambahResepKeBackend(resepBaru);
    setDaftarResep((daftar) => [...daftar, dibuat]);
    bukaHalaman('beranda');
    tampilNotifikasi('Resep berhasil disimpan!');
  }

  // Ubah data: PATCH /resep/:id (mengubah status favorit)
  async function toggleFavorit(id) {
    const target = daftarResep.find((r) => r.id === id);
    try {
      const diubah = await ubahResepDiBackend(id, { favorit: !target.favorit });
      setDaftarResep((daftar) => daftar.map((r) => (r.id === id ? diubah : r)));
      tampilNotifikasi(diubah.favorit ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit');
    } catch (err) {
      tampilNotifikasi(err.message);
    }
  }

  // Hapus resep: DELETE /resep/:id
  async function hapusResep(id) {
    const target = daftarResep.find((r) => r.id === id);
    if (!confirm('Hapus resep "' + target.judul + '"?')) return;
    try {
      await hapusResepDiBackend(id);
      setDaftarResep((daftar) => daftar.filter((r) => r.id !== id));
      tampilNotifikasi('Resep dihapus');
    } catch (err) {
      tampilNotifikasi(err.message);
    }
  }

  function judulSudahAda(judul) {
    const kunci = judul.trim().toLowerCase();
    return daftarResep.some((r) => r.judul.toLowerCase() === kunci);
  }

  // Menyimpan resep dari API (data lengkap: bahan, langkah, durasi, porsi) ke backend ResepKu.
  async function simpanDariApi(r) {
    if (judulSudahAda(r.judul)) return;
    const dibuat = await tambahResepKeBackend({
      judul: r.judul,
      kategori: r.kategori,
      waktu: Math.max(1, r.waktu || 0),
      porsi: Math.max(1, r.porsi || 0),
      deskripsi: r.deskripsi,
      bahan: r.bahan,
      langkah: r.langkah,
      foto: r.foto,
    });
    setDaftarResep((daftar) => [...daftar, dibuat]);
    tampilNotifikasi('Resep disimpan ke ResepKu!');
  }

  const kataCari = kata.trim();
  const hasilCari = urutkanTerbaru(filterResep(daftarResep, kata));
  const terbaru = urutkanTerbaru(daftarResep).slice(0, BATAS_BERANDA);
  const favorit = urutkanTerbaru(daftarResep.filter((r) => r.favorit)).slice(0, BATAS_BERANDA);

  if (!sudahLogin) {
    return <FormAuth onLoginBerhasil={() => setSudahLogin(true)} />;
  }

  return (
    <>
      <Navbar onKlikBeranda={() => bukaHalaman('beranda')} onLogout={logout} />

      {halaman === 'detail' ? (
        <main className="mx-auto max-w-3xl px-4 py-10 md:px-8">
          <DetailResep
            resep={daftarResep.find((r) => String(r.id) === window.location.hash.slice('#resep/'.length))}
            onKembali={() => bukaHalaman('beranda')}
          />
        </main>
      ) : halaman === 'tambah' ? (
        <main className="mx-auto max-w-3xl px-4 py-10 md:px-8">
          <FormTambahResep
            onTambah={tambahResep}
            onBatal={() => bukaHalaman('beranda')}
            judulSudahAda={judulSudahAda}
          />
        </main>
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-10 md:px-8">
          <HeaderBeranda
            jumlah={daftarResep.length}
            kata={kata}
            onUbahKata={setKata}
            onTambah={() => bukaHalaman('tambah')}
          />

          {statusData === 'loading' && (
            <p role="status" className="mt-12 text-center">Memuat data resep...</p>
          )}

          {statusData === 'error' && (
            <div role="alert" className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-10 text-center">
              <h3 className="text-lg font-bold text-red-700">Gagal memuat data resep</h3>
              <p className="text-sm text-red-700">{pesanError}</p>
              <button type="button" onClick={muatResep}
                className="rounded-full bg-primary px-8 py-3 font-semibold text-white hover:opacity-90">
                Coba Lagi
              </button>
            </div>
          )}

          {statusData === 'success' && (daftarResep.length === 0 ? (
            <KosongResep
              pesan="Belum ada data resep. Yuk, tambahkan resep pertamamu!"
              teksTombol="Tambah Resep"
              onKlik={() => bukaHalaman('tambah')}
            />
          ) : kataCari !== '' ? (
            hasilCari.length > 0 ? (
              <DaftarResep
                judul="Hasil pencarian"
                daftar={hasilCari}
                onToggleFavorit={toggleFavorit}
                onHapus={hapusResep}
              />
            ) : (
              <p className="mt-12 text-center">Tidak ada resep yang cocok. Coba kata kunci lain.</p>
            )
          ) : (
            <>
              <DaftarResep
                judul="Resep terbaru"
                daftar={terbaru}
                onToggleFavorit={toggleFavorit}
                onHapus={hapusResep}
                aksi={
                  <a href="resep_saya.html"
                    className="rounded-full border border-primary px-5 py-2 font-semibold text-primary hover:bg-primary/10">
                    Lihat semua resep
                  </a>
                }
              />

              {favorit.length > 0 ? (
                <DaftarResep
                  judul="Resep favorit"
                  daftar={favorit}
                  onToggleFavorit={toggleFavorit}
                  onHapus={hapusResep}
                  className="mt-12"
                />
              ) : (
                <section className="mt-12">
                  <h2 className="text-xl font-bold md:text-2xl">Resep favorit</h2>
                  <div className="mt-4">
                    <KosongResep
                      kotak
                      pesan="Belum ada resep favorit di sini. Pilih resep favoritmu!"
                      teksTombol="Lihat Resep Saya"
                      onKlik={() => { window.location.href = 'resep_saya.html'; }}
                    />
                  </div>
                </section>
              )}
            </>
          ))}

          <InspirasiResep onSimpan={simpanDariApi} sudahAda={judulSudahAda} />
        </main>
      )}

      <Notifikasi teks={notif} />
    </>
  );
}

export default App;
