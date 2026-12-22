-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "TipeUser" AS ENUM ('platform_admin', 'sekolah');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('platform_admin', 'admin_sekolah', 'kepala_sekolah', 'tata_usaha', 'bendahara', 'guru', 'wali_kelas', 'siswa', 'orang_tua');

-- CreateTable
CREATE TABLE "sekolah" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "npsn" TEXT,
    "jenjang" TEXT,
    "alamat" TEXT,
    "kota" TEXT,
    "provinsi" TEXT,
    "kode_pos" TEXT,
    "telepon" TEXT,
    "email" TEXT,
    "website" TEXT,
    "logo" TEXT,
    "kepala_sekolah" TEXT,
    "status" TEXT NOT NULL DEFAULT 'aktif',
    "aktif_sejak" TIMESTAMP(3),
    "nonaktif_sejak" TIMESTAMP(3),
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sekolah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT,
    "name" TEXT NOT NULL,
    "username" TEXT,
    "email" TEXT,
    "password" TEXT NOT NULL,
    "tipe" "TipeUser" NOT NULL DEFAULT 'sekolah',
    "role" "Role" NOT NULL DEFAULT 'siswa',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "foto" TEXT,
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tahun_ajaran" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tanggal_mulai" TIMESTAMP(3) NOT NULL,
    "tanggal_selesai" TIMESTAMP(3) NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tahun_ajaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "semester" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "tahun_ajaran_id" INTEGER NOT NULL,
    "nomor" TEXT NOT NULL,
    "tanggal_mulai" TIMESTAMP(3) NOT NULL,
    "tanggal_selesai" TIMESTAMP(3) NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "semester_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tingkat" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rombel" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "tahun_ajaran_id" INTEGER NOT NULL,
    "kelas_id" INTEGER NOT NULL,
    "nama" TEXT NOT NULL,
    "ruangan" TEXT,
    "kapasitas" INTEGER NOT NULL DEFAULT 32,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rombel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mata_pelajaran" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kelompok" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mata_pelajaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siswa" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "user_id" INTEGER,
    "nis" TEXT NOT NULL,
    "nisn" TEXT,
    "nama" TEXT NOT NULL,
    "jenis_kelamin" TEXT NOT NULL,
    "tempat_lahir" TEXT,
    "tanggal_lahir" TIMESTAMP(3),
    "agama" TEXT,
    "alamat" TEXT,
    "no_hp" TEXT,
    "foto" TEXT,
    "status" TEXT NOT NULL DEFAULT 'aktif',
    "tahun_masuk" TEXT,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orang_tua" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "user_id" INTEGER,
    "nama" TEXT NOT NULL,
    "nik" TEXT,
    "jenis_kelamin" TEXT,
    "hubungan" TEXT,
    "no_hp" TEXT,
    "email" TEXT,
    "pekerjaan" TEXT,
    "alamat" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orang_tua_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "relasi_orang_tua_siswa" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "orang_tua_id" INTEGER NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "hubungan" TEXT,
    "wali_utama" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "relasi_orang_tua_siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siswa_rombel" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "rombel_id" INTEGER NOT NULL,
    "tahun_ajaran_id" INTEGER NOT NULL,
    "nomor_absen" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siswa_rombel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guru" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "user_id" INTEGER,
    "nip" TEXT,
    "nuptk" TEXT,
    "nama" TEXT NOT NULL,
    "jenis_kelamin" TEXT,
    "tempat_lahir" TEXT,
    "tanggal_lahir" TIMESTAMP(3),
    "agama" TEXT,
    "no_hp" TEXT,
    "email" TEXT,
    "alamat" TEXT,
    "foto" TEXT,
    "pendidikan_terakhir" TEXT,
    "status_kepegawaian" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guru_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penugasan_guru" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "guru_id" INTEGER NOT NULL,
    "rombel_id" INTEGER NOT NULL,
    "mata_pelajaran_id" INTEGER NOT NULL,
    "semester_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "penugasan_guru_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wali_kelas" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "guru_id" INTEGER NOT NULL,
    "rombel_id" INTEGER NOT NULL,
    "tahun_ajaran_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wali_kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jadwal_pelajaran" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "semester_id" INTEGER NOT NULL,
    "rombel_id" INTEGER NOT NULL,
    "penugasan_guru_id" INTEGER NOT NULL,
    "hari" INTEGER NOT NULL,
    "jam_mulai" TEXT NOT NULL,
    "jam_selesai" TEXT NOT NULL,
    "ruangan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jadwal_pelajaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penilaian" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "penugasan_guru_id" INTEGER NOT NULL,
    "semester_id" INTEGER NOT NULL,
    "jenis_nilai" TEXT NOT NULL,
    "nilai" DOUBLE PRECISION NOT NULL,
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "penilaian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "presensi_siswa" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "jadwal_id" INTEGER,
    "penugasan_guru_id" INTEGER NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "keterangan" TEXT,
    "dicatat_oleh" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "presensi_siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengajuan_izin" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "jenis" TEXT NOT NULL,
    "tanggal_mulai" TIMESTAMP(3) NOT NULL,
    "tanggal_selesai" TIMESTAMP(3) NOT NULL,
    "alasan" TEXT NOT NULL,
    "dokumen" TEXT,
    "status" TEXT NOT NULL DEFAULT 'menunggu',
    "diproses_oleh" INTEGER,
    "catatan_proses" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengajuan_izin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jenis_tagihan" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "nominal_default" DOUBLE PRECISION,
    "berulang" BOOLEAN NOT NULL DEFAULT false,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "keterangan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jenis_tagihan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tagihan" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "jenis_tagihan_id" INTEGER NOT NULL,
    "tahun_ajaran_id" INTEGER NOT NULL,
    "semester_id" INTEGER,
    "keterangan" TEXT,
    "nominal" DOUBLE PRECISION NOT NULL,
    "jatuh_tempo" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'belum_bayar',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tagihan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT NOT NULL,
    "tagihan_id" INTEGER NOT NULL,
    "siswa_id" INTEGER NOT NULL,
    "jumlah" DOUBLE PRECISION NOT NULL,
    "tanggal_bayar" TIMESTAMP(3) NOT NULL,
    "metode" TEXT,
    "bukti_bayar" TEXT,
    "status" TEXT NOT NULL DEFAULT 'menunggu',
    "diverifikasi_oleh" INTEGER,
    "diverifikasi_at" TIMESTAMP(3),
    "catatan" TEXT,
    "alasan_tolak" TEXT,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aktivitas_log" (
    "id" SERIAL NOT NULL,
    "kode_sekolah" TEXT,
    "user_id" INTEGER,
    "aksi" TEXT NOT NULL,
    "modul" TEXT,
    "subjek_tipe" TEXT,
    "subjek_id" INTEGER,
    "deskripsi" TEXT,
    "data_lama" JSONB,
    "data_baru" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "aktivitas_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sekolah_kode_sekolah_key" ON "sekolah"("kode_sekolah");

-- CreateIndex
CREATE UNIQUE INDEX "users_kode_sekolah_username_key" ON "users"("kode_sekolah", "username");

-- CreateIndex
CREATE UNIQUE INDEX "tahun_ajaran_kode_sekolah_nama_key" ON "tahun_ajaran"("kode_sekolah", "nama");

-- CreateIndex
CREATE UNIQUE INDEX "semester_kode_sekolah_tahun_ajaran_id_nomor_key" ON "semester"("kode_sekolah", "tahun_ajaran_id", "nomor");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_kode_sekolah_nama_key" ON "kelas"("kode_sekolah", "nama");

-- CreateIndex
CREATE UNIQUE INDEX "rombel_kode_sekolah_tahun_ajaran_id_nama_key" ON "rombel"("kode_sekolah", "tahun_ajaran_id", "nama");

-- CreateIndex
CREATE UNIQUE INDEX "mata_pelajaran_kode_sekolah_kode_key" ON "mata_pelajaran"("kode_sekolah", "kode");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_user_id_key" ON "siswa"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_kode_sekolah_nis_key" ON "siswa"("kode_sekolah", "nis");

-- CreateIndex
CREATE UNIQUE INDEX "orang_tua_user_id_key" ON "orang_tua"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "relasi_orang_tua_siswa_orang_tua_id_siswa_id_key" ON "relasi_orang_tua_siswa"("orang_tua_id", "siswa_id");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_rombel_siswa_id_tahun_ajaran_id_key" ON "siswa_rombel"("siswa_id", "tahun_ajaran_id");

-- CreateIndex
CREATE UNIQUE INDEX "guru_user_id_key" ON "guru"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "penugasan_guru_guru_id_rombel_id_mata_pelajaran_id_semester_key" ON "penugasan_guru"("guru_id", "rombel_id", "mata_pelajaran_id", "semester_id");

-- CreateIndex
CREATE UNIQUE INDEX "wali_kelas_rombel_id_key" ON "wali_kelas"("rombel_id");

-- CreateIndex
CREATE UNIQUE INDEX "jadwal_pelajaran_kode_sekolah_semester_id_rombel_id_hari_ja_key" ON "jadwal_pelajaran"("kode_sekolah", "semester_id", "rombel_id", "hari", "jam_mulai");

-- CreateIndex
CREATE UNIQUE INDEX "presensi_siswa_siswa_id_penugasan_guru_id_tanggal_key" ON "presensi_siswa"("siswa_id", "penugasan_guru_id", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "jenis_tagihan_kode_sekolah_nama_key" ON "jenis_tagihan"("kode_sekolah", "nama");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tahun_ajaran" ADD CONSTRAINT "tahun_ajaran_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "semester" ADD CONSTRAINT "semester_tahun_ajaran_id_fkey" FOREIGN KEY ("tahun_ajaran_id") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rombel" ADD CONSTRAINT "rombel_tahun_ajaran_id_fkey" FOREIGN KEY ("tahun_ajaran_id") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rombel" ADD CONSTRAINT "rombel_kelas_id_fkey" FOREIGN KEY ("kelas_id") REFERENCES "kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mata_pelajaran" ADD CONSTRAINT "mata_pelajaran_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa" ADD CONSTRAINT "siswa_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa" ADD CONSTRAINT "siswa_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orang_tua" ADD CONSTRAINT "orang_tua_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relasi_orang_tua_siswa" ADD CONSTRAINT "relasi_orang_tua_siswa_orang_tua_id_fkey" FOREIGN KEY ("orang_tua_id") REFERENCES "orang_tua"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relasi_orang_tua_siswa" ADD CONSTRAINT "relasi_orang_tua_siswa_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa_rombel" ADD CONSTRAINT "siswa_rombel_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa_rombel" ADD CONSTRAINT "siswa_rombel_rombel_id_fkey" FOREIGN KEY ("rombel_id") REFERENCES "rombel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa_rombel" ADD CONSTRAINT "siswa_rombel_tahun_ajaran_id_fkey" FOREIGN KEY ("tahun_ajaran_id") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guru" ADD CONSTRAINT "guru_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guru" ADD CONSTRAINT "guru_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_guru" ADD CONSTRAINT "penugasan_guru_guru_id_fkey" FOREIGN KEY ("guru_id") REFERENCES "guru"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_guru" ADD CONSTRAINT "penugasan_guru_rombel_id_fkey" FOREIGN KEY ("rombel_id") REFERENCES "rombel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_guru" ADD CONSTRAINT "penugasan_guru_mata_pelajaran_id_fkey" FOREIGN KEY ("mata_pelajaran_id") REFERENCES "mata_pelajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penugasan_guru" ADD CONSTRAINT "penugasan_guru_semester_id_fkey" FOREIGN KEY ("semester_id") REFERENCES "semester"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wali_kelas" ADD CONSTRAINT "wali_kelas_guru_id_fkey" FOREIGN KEY ("guru_id") REFERENCES "guru"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wali_kelas" ADD CONSTRAINT "wali_kelas_rombel_id_fkey" FOREIGN KEY ("rombel_id") REFERENCES "rombel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wali_kelas" ADD CONSTRAINT "wali_kelas_tahun_ajaran_id_fkey" FOREIGN KEY ("tahun_ajaran_id") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal_pelajaran" ADD CONSTRAINT "jadwal_pelajaran_rombel_id_fkey" FOREIGN KEY ("rombel_id") REFERENCES "rombel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jadwal_pelajaran" ADD CONSTRAINT "jadwal_pelajaran_penugasan_guru_id_fkey" FOREIGN KEY ("penugasan_guru_id") REFERENCES "penugasan_guru"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penilaian" ADD CONSTRAINT "penilaian_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penilaian" ADD CONSTRAINT "penilaian_penugasan_guru_id_fkey" FOREIGN KEY ("penugasan_guru_id") REFERENCES "penugasan_guru"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penilaian" ADD CONSTRAINT "penilaian_semester_id_fkey" FOREIGN KEY ("semester_id") REFERENCES "semester"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi_siswa" ADD CONSTRAINT "presensi_siswa_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi_siswa" ADD CONSTRAINT "presensi_siswa_jadwal_id_fkey" FOREIGN KEY ("jadwal_id") REFERENCES "jadwal_pelajaran"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi_siswa" ADD CONSTRAINT "presensi_siswa_penugasan_guru_id_fkey" FOREIGN KEY ("penugasan_guru_id") REFERENCES "penugasan_guru"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pengajuan_izin" ADD CONSTRAINT "pengajuan_izin_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jenis_tagihan" ADD CONSTRAINT "jenis_tagihan_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_jenis_tagihan_id_fkey" FOREIGN KEY ("jenis_tagihan_id") REFERENCES "jenis_tagihan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_tahun_ajaran_id_fkey" FOREIGN KEY ("tahun_ajaran_id") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tagihan" ADD CONSTRAINT "tagihan_semester_id_fkey" FOREIGN KEY ("semester_id") REFERENCES "semester"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_tagihan_id_fkey" FOREIGN KEY ("tagihan_id") REFERENCES "tagihan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_siswa_id_fkey" FOREIGN KEY ("siswa_id") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aktivitas_log" ADD CONSTRAINT "aktivitas_log_kode_sekolah_fkey" FOREIGN KEY ("kode_sekolah") REFERENCES "sekolah"("kode_sekolah") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aktivitas_log" ADD CONSTRAINT "aktivitas_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
