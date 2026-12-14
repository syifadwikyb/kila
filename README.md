# Kila
Radar urusan administrasi dan masa berlaku. Monorepo: `frontend/` (Next.js, React TSX, Tailwind) dan `backend/` (Express, PostgreSQL).

## Menjalankan (Node 20.12 ke atas)
Semua perintah dari folder root `kila`.

```bash
npm install
npm i -g neon@latest        # kalau gagal, ganti `neon` dengan `npx neon@latest`
neon init -y --org-id org-shiny-forest-44020906 --project-id frosty-waterfall-19233624 --branch production --services postgres
neon deploy --env .env.local
```
Jika browser terbuka untuk masuk, selesaikan di sana (atau jalankan `neon login` lalu ulangi).

Tambahkan `APP_SECRET` ke `.env.local`:
```bash
node -e "console.log('APP_SECRET='+require('crypto').randomBytes(32).toString('hex'))" >> .env.local
```
Lalu:
```bash
npm run migrate
npm run build
npm run dev                 # buka http://localhost:3000
```
Cek sambungan database: http://localhost:3000/api/health harus menampilkan `{"ok":true}`.

## Pemakaian pertama
1. Daftar (orang pertama), simpan kunci pemulihan.
2. Menu **Akun** → **Buat kode undangan**, kirim ke orang kedua.
3. Orang kedua daftar dengan kode itu. Setelah itu pendaftaran tertutup.

Daftarkan akunmu segera setelah aplikasi online: siapa pun yang pertama mendaftar menjadi pemilik brankas.

## Keamanan
- Judul, nomor, nama, tanggal, keterangan, dan foto dienkripsi AES-256-GCM di browser sebelum dikirim.
- Kata sandi dan kunci brankas tidak pernah dikirim ke server.
- Server masih tahu: email dan nama akun, jumlah item, waktu diubah, dan perkiraan ukurannya.
- Terkunci otomatis setelah 5 menit tidak dipakai, dan setiap halaman dimuat ulang.
- Belum ada: cadangan/ekspor dan ganti kata sandi dari menu (pakai "Lupa kata sandi").
