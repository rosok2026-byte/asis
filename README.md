# ASIS Next.js

Implementasi ASIS menggunakan Next.js App Router, Prisma, dan PostgreSQL.

## Menjalankan secara lokal

1. Install dependensi dengan `npm ci`.
2. Salin `.env.example` ke `.env`, lalu isi `DATABASE_URL` dan buat `AUTH_SECRET` acak yang panjang.
3. Siapkan database PostgreSQL kosong, lalu jalankan:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run dev
   ```

Build produksi menggunakan webpack: `npm run build`, lalu jalankan `npm start`.

## Database dan data lama

Migration awal membuat struktur tabel berdasarkan `prisma/schema.prisma`. Migration ini tidak menyalin data dari database Laravel. Pindahkan data lama melalui proses impor terpisah setelah backup, pemetaan relasi, dan verifikasi data. Jangan jalankan impor pada database produksi sebelum proses tersebut ditinjau.

Untuk memeriksa pemetaan dari SQLite Laravel tanpa menulis file atau menghubungi PostgreSQL:

```bash
python3 scripts/export_laravel_sqlite.py \
  --source ../sekolah/database/database.sqlite \
  --dry-run
```

Jika hasil dry run sudah ditinjau, buat SQL impor pada lokasi privat:

```bash
umask 077
python3 scripts/export_laravel_sqlite.py \
  --source ../sekolah/database/database.sqlite \
  --output /secure/path/asis-import.sql
```

Ekspor memuat data pribadi dan hash kata sandi, jadi jaga berkas tersebut seperti backup database. Script membuka SQLite dalam mode read-only dan SQL hasil ekspor menolak target yang tabel aplikasinya sudah berisi data. Setelah membuat backup database PostgreSQL kosong dan meninjau SQL, impor dapat dijalankan secara eksplisit dengan `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f /secure/path/asis-import.sql`. Script belum memindahkan foto, logo, atau lampiran; salin berkas unggahan secara terpisah setelah memastikan lokasinya dan kebijakan retensinya.

`npm run db:seed:demo` membuat data dan akun demo untuk pengembangan lokal. Jangan jalankan seed demo pada database produksi. Ganti semua kata sandi demo sebelum akun tersebut dipakai.

## Berkas unggahan

Lampiran privat disimpan di `private_uploads/`; foto dan logo disimpan di `public/uploads/`. Penyimpanan lokal membutuhkan disk persisten dan tidak cocok untuk deployment multi-instance tanpa volume bersama. Untuk produksi, gunakan object storage persisten dan pertahankan otorisasi unduhan lampiran privat.

## Deployment

Set `DATABASE_URL` dan `AUTH_SECRET` pada environment deployment. Terapkan schema menggunakan `npm run db:migrate` sebelum menjalankan aplikasi. Simpan kredensial hanya di environment secrets, bukan di source code.
