# PRODUCT REQUIREMENT DOCUMENT (PRD)
## Monitoring Infrastruktur Kabupaten Lampung Selatan
### Sistem Informasi Pengaduan Kerusakan dan Monitoring Tindak Lanjut Infrastruktur

**Versi:** 1.0 | **Status:** Draft untuk validasi | **Platform:** Web  
**Teknologi:** React + TypeScript, Rust (Axum), PostgreSQL

## 1. Ringkasan Produk
Monitoring Infrastruktur Kabupaten Lampung Selatan adalah aplikasi web untuk mencatat, memverifikasi, memantau, dan mendokumentasikan laporan kerusakan infrastruktur. Masyarakat menyampaikan laporan; admin memeriksa dan mengelola laporan; petugas melakukan verifikasi serta mencatat tindak lanjut; pengawas melihat dashboard dan rekapitulasi.

Fokus MVP adalah **pengaduan kerusakan dan monitoring tindak lanjut**, bukan sensor IoT, pemantauan fisik real-time, atau pengelolaan seluruh proyek pembangunan dan anggaran daerah.

## 2. Latar Belakang
Infrastruktur seperti jalan, jembatan, drainase, penerangan jalan, dan fasilitas umum mendukung aktivitas masyarakat. Informasi kerusakan dapat tersebar melalui berbagai saluran, sehingga pencatatan, penentuan lokasi, dan pemantauan status berpotensi kurang terorganisasi. Sistem ini diusulkan untuk menyatukan pelaporan, lokasi, verifikasi, penugasan, status, dan dokumentasi.

Permasalahan dalam dokumen ini adalah asumsi perancangan proyek, bukan hasil survei resmi. Kebutuhan dan kewenangan harus divalidasi dengan calon pengguna atau instansi terkait.

## 3. Permasalahan
1. Laporan kerusakan berpotensi tersebar di berbagai saluran.
2. Data laporan belum tentu tercatat dalam format seragam.
3. Lokasi kerusakan bisa kurang spesifik.
4. Pelapor membutuhkan informasi perkembangan.
5. Petugas membutuhkan daftar laporan yang dapat diverifikasi dan ditindaklanjuti.
6. Pengawas memerlukan rekap menurut kategori, wilayah, periode, dan status.
7. Dokumentasi pemeriksaan dan penanganan perlu tersimpan terstruktur.

## 4. Tujuan
- Memudahkan masyarakat menyampaikan laporan.
- Menyediakan lokasi laporan melalui koordinat dan peta.
- Membantu admin memeriksa kelengkapan dan validitas.
- Mendukung petugas mencatat pemeriksaan dan progres.
- Menampilkan status laporan kepada pelapor.
- Menyediakan dashboard dan rekapitulasi.
- Menyimpan riwayat perubahan dan aktivitas penting.

## 5. Pengguna dan Peran
**Masyarakat/Pelapor:** membuat laporan dan melihat laporan miliknya.  
**Admin:** mengelola data dasar, memeriksa laporan, mengatur akun, dan memantau sistem.  
**Petugas Lapangan:** memeriksa lokasi, mengisi hasil verifikasi, dan mencatat progres sesuai kewenangan.  
**Pimpinan/Pengawas:** melihat dashboard, statistik, dan rekap.

## 6. Ruang Lingkup
### Termasuk MVP
- Login, autentikasi, dan role-based access control (RBAC).
- Data kategori infrastruktur dan kecamatan.
- Form laporan, foto, alamat, dan koordinat.
- Daftar dan detail laporan.
- Pemeriksaan admin dan alasan penolakan/permintaan informasi.
- Penugasan petugas.
- Verifikasi lapangan.
- Pembaruan status dan catatan tindak lanjut.
- Riwayat status.
- Dashboard statistik dan peta laporan.
- Filter serta ekspor rekap sederhana.
- Audit log aktivitas penting.

### Di luar MVP
- Sensor IoT dan pemantauan otomatis.
- Integrasi sistem pemerintah tanpa API/persetujuan yang tersedia.
- Pengelolaan anggaran, tender, kontrak, dan keseluruhan proyek konstruksi.
- Keputusan teknis atau anggaran otomatis.
- Aplikasi mobile native terpisah.
- Integrasi WhatsApp atau layanan berbayar yang belum disepakati.

## 7. Kategori Infrastruktur
- Jalan: berlubang, retak, atau rusak.
- Jembatan: kerusakan permukaan atau bagian jembatan.
- Drainase: tersumbat atau rusak.
- Penerangan Jalan: lampu tidak berfungsi.
- Fasilitas Umum: kerusakan fasilitas publik.
- Lainnya: kategori yang dapat dikonfigurasi admin.

Kategori dan instansi penanggung jawab harus disesuaikan dengan kewenangan yang sebenarnya.

## 8. Alur Bisnis
1. Pelapor mengisi kategori, judul, deskripsi, foto, dan lokasi.
2. Sistem memvalidasi dan menyimpan laporan dengan nomor unik serta status awal **Menunggu Verifikasi**.
3. Admin memeriksa kelengkapan; dapat menerima, meminta informasi tambahan, atau menolak dengan alasan.
4. Laporan valid dapat ditugaskan kepada petugas.
5. Petugas melakukan pemeriksaan lapangan dan mengisi hasil verifikasi.
6. Laporan masuk tahap penjadwalan atau penanganan sesuai prosedur instansi.
7. Petugas/admin mencatat progres dan dokumentasi.
8. Pihak berwenang menyatakan tindak lanjut selesai, kemudian status diperbarui.
9. Pelapor memantau status; data tersedia pada dashboard sesuai hak akses.

### Status
- Menunggu Verifikasi
- Perlu Informasi Tambahan
- Terverifikasi
- Ditolak/Tidak Valid
- Menunggu Jadwal
- Dalam Penanganan
- Selesai
- Ditutup (jika diperlukan secara administratif)

Transisi status dibatasi aturan dan dicatat dalam riwayat. Verifikasi tidak otomatis berarti pekerjaan selesai.

## 9. Kebutuhan Fungsional
**FR-01 Autentikasi:** login/logout; kredensial valid; password di-hash.  
**FR-02 RBAC:** menu dan endpoint dibatasi berdasarkan peran; izin diperiksa di backend.  
**FR-03 Buat laporan:** judul, kategori, uraian, wilayah, alamat, koordinat opsional, foto, waktu; nomor unik; status awal otomatis.  
**FR-04 Foto:** validasi ukuran dan tipe file, pemeriksaan konten/ MIME, nama file aman, keterkaitan ke laporan.  
**FR-05 Lokasi/peta:** validasi koordinat; tampilkan titik laporan yang diizinkan; alamat tetap dapat digunakan bila koordinat tidak tersedia.  
**FR-06 Pemeriksaan admin:** menerima, meminta data, atau menolak; alasan dan perubahan status tersimpan.  
**FR-07 Verifikasi lapangan:** tanggal, petugas, kondisi aktual, hasil, rekomendasi, dan foto; tercatat dengan waktu.  
**FR-08 Penugasan:** admin berwenang menetapkan petugas; perubahan ditelusuri; petugas melihat tugasnya.  
**FR-09 Tindak lanjut:** catatan tindakan, tanggal, status, kendala, dan dokumentasi; progres tersimpan sebagai riwayat.  
**FR-10 Pelacakan:** pelapor hanya dapat melihat laporan miliknya dan riwayat status.  
**FR-11 Dashboard:** total laporan, menunggu verifikasi, terverifikasi, penanganan, selesai, distribusi kategori/wilayah, dan tren jika data memadai.  
**FR-12 Rekap/ekspor:** filter kategori, wilayah, status, periode; ekspor sesuai akses dan filter.  
**FR-13 Audit log:** aktor, aksi, waktu, dan objek; tidak menyimpan password/token; hanya peran berwenang yang dapat melihat.

## 10. Kebutuhan Nonfungsional
**Keamanan:** HTTPS produksi; password Argon2id/bcrypt; validasi backend; query terparameterisasi SQLx; RBAC; pembatasan login/upload; secrets melalui environment/secret manager; error tidak membocorkan stack trace.  
**Kinerja:** pagination; indeks database; target awal endpoint biasa ≤2 detik pada beban uji yang disepakati, tidak termasuk layanan eksternal.  
**Usability:** Bahasa Indonesia; form dan status jelas; responsif desktop/mobile.  
**Integritas:** foreign key, constraint, transaksi, backup, dan riwayat perubahan.  
**Aksesibilitas:** kontras memadai; label form; status tidak hanya dibedakan dengan warna; navigasi keyboard dasar.  
**Maintainability:** modul backend terstruktur, migrasi versioned, API terdokumentasi, serta unit/integration test.

## 11. Aturan Bisnis
1. Setiap laporan memiliki ID dan nomor unik.
2. Laporan baru berstatus Menunggu Verifikasi.
3. Penolakan harus memiliki alasan.
4. Perubahan status dicatat.
5. Status selesai memerlukan catatan penyelesaian/dasar penutupan.
6. Pelapor hanya mengubah data pada tahap yang diizinkan.
7. Verifikasi hanya dilakukan oleh petugas berwenang.
8. Penghapusan permanen dibatasi; utamakan arsip sesuai kebijakan.
9. Jumlah laporan bukan ukuran otomatis tingkat kerusakan atau prioritas.
10. Prioritas ditentukan pihak berwenang, bukan semata algoritma.

## 12. Rancangan Database PostgreSQL
- **users:** id UUID, full_name, email UNIQUE, password_hash, role, is_active, created_at, updated_at.
- **infrastructure_categories:** id, name, description, is_active, created_at.
- **districts:** id, name, is_active. Daftar wilayah diverifikasi dari sumber administratif resmi.
- **reports:** id, report_number UNIQUE, reporter_id FK, category_id FK, district_id FK, title, description, address_text, latitude, longitude, status, submitted_at, updated_at.
- **report_images:** id, report_id FK, storage_key, image_type, uploaded_by FK, created_at.
- **report_assignments:** id, report_id FK, assigned_to FK, assigned_by FK, assigned_at, notes.
- **field_verifications:** id, report_id FK, officer_id FK, inspection_date, result, condition_notes, recommendation, created_at.
- **follow_up_actions:** id, report_id FK, created_by FK, action_date, status, description, completion_notes, created_at.
- **report_status_history:** id, report_id FK, changed_by FK nullable, old_status, new_status, reason, created_at.
- **audit_logs:** id, actor_id FK nullable, action, entity_type, entity_id, metadata JSONB, ip_address sesuai kebijakan, created_at.

Gunakan FK, unique/check constraints, indeks pada status/kategori/wilayah/tanggal, dan transaksi untuk perubahan status beserta pencatatan riwayat.

## 13. Rancangan REST API
Prefix: `/api/v1`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `GET /categories`
- `GET /districts`
- `POST /reports`
- `GET /reports`
- `GET /reports/{id}`
- `PATCH /reports/{id}`
- `POST /reports/{id}/images`
- `POST /reports/{id}/review`
- `POST /reports/{id}/assignments`
- `POST /reports/{id}/verification`
- `POST /reports/{id}/actions`
- `GET /reports/{id}/history`
- `GET /dashboard/summary`
- `GET /reports/export`
- `GET /admin/audit-logs`

Semua endpoint menerapkan autentikasi, otorisasi, validasi, pagination, dan format respons/error konsisten.

## 14. UI/UX dan Halaman
**Publik:** beranda, login/registrasi, form laporan, peta laporan dengan data terbatas, pelacakan.  
**Dashboard:** kartu statistik, grafik kategori/wilayah, laporan terbaru, filter.  
**Manajemen:** daftar/detail laporan, verifikasi, penugasan, progres, kategori, kecamatan, pengguna, audit log, rekap.

Prinsip desain: profesional dan sederhana; desktop-first tetapi responsif; tabel dengan pencarian/filter/pagination; formulir dengan validasi; status berwarna sekaligus berlabel; peta sebagai pendukung data.

## 15. Kriteria Keberhasilan
- Laporan dapat dikirim dan tersimpan dengan nomor unik.
- Alur verifikasi, penugasan, progres, dan penutupan dapat diuji.
- Riwayat status tercatat.
- Pelapor dapat melihat laporan miliknya.
- Dashboard menghitung data sesuai filter.
- Peta menampilkan koordinat valid.
- Ekspor hanya dapat dilakukan pengguna berwenang.
- Pengujian tidak menemukan akses lintas peran yang tidak sah.
- Pengguna uji dapat menyelesaikan alur utama.

Kriteria ini merupakan ukuran kesiapan produk, bukan klaim dampak nyata sebelum aplikasi digunakan.

## 16. Risiko dan Mitigasi
- **Laporan palsu/duplikat:** verifikasi admin dan penandaan laporan serupa.
- **Lokasi tidak akurat:** validasi koordinat dan pemeriksaan lapangan.
- **File berbahaya:** validasi MIME, ukuran, dan pemeriksaan file.
- **Data pribadi terekspos:** minimisasi data, pembatasan publik, RBAC.
- **Status tidak diperbarui:** riwayat dan daftar laporan tertunda.
- **Kewenangan berbeda:** kategori/unit penanggung jawab dapat dikonfigurasi.
- **Integrasi belum tersedia:** MVP berjalan mandiri.
- **Hosting terbatas:** optimasi query, pagination, dan storage yang sesuai.

## 17. Asumsi yang Perlu Divalidasi
- Instansi/unit penanggung jawab setiap kategori.
- Daftar kecamatan dan wilayah.
- Prosedur verifikasi, penugasan, dan penyelesaian.
- Apakah pelapor wajib memiliki akun.
- Kebijakan publikasi lokasi/foto.
- Format rekap yang dibutuhkan.
- Integrasi dengan sistem yang sudah ada.
- Retensi data, backup, dan perlindungan privasi.

## 18. Tahapan Pengembangan
1. **Analisis:** validasi pengguna, status, kategori, dan alur.
2. **Desain:** user flow, wireframe, ERD, kontrak API.
3. **Backend:** Axum, PostgreSQL/migrasi, auth/RBAC, modul laporan.
4. **Frontend:** React/TypeScript, dashboard, form, admin, peta.
5. **Testing/security review:** unit, integrasi, akses, upload, transisi status.
6. **Deployment/dokumentasi:** frontend, backend Rust, PostgreSQL, konfigurasi dan panduan.

Estimasi awal proyek mahasiswa: 4–6 minggu, bergantung pada tim dan cakupan final.

## 19. Definition of Done
- Fitur MVP selesai dan terintegrasi.
- Alur laporan sampai penutupan berhasil diuji.
- Migrasi database tersedia.
- Hak akses seluruh peran diuji.
- Dashboard menggunakan data aktual.
- Peta menampilkan lokasi valid.
- Error dan validasi ditangani.
- Pengujian utama lulus.
- Aplikasi ter-deploy.
- Dokumentasi instalasi, konfigurasi, dan penggunaan tersedia.

## 20. Kesimpulan
Produk ini merupakan sistem informasi pengaduan kerusakan dan monitoring tindak lanjut infrastruktur Kabupaten Lampung Selatan. Sistem mengutamakan laporan terstruktur, lokasi, verifikasi, status, dokumentasi, dan dashboard. React, Rust, dan PostgreSQL menjadi teknologi utama. Sistem berfungsi sebagai alat bantu informasi dan monitoring; keputusan teknis serta administratif tetap berada pada instansi yang berwenang.
