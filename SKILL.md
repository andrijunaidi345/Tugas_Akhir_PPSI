---
name: monitoring-infrastruktur-lampung-selatan
description: Panduan desain UI/UX dan pengembangan antarmuka untuk aplikasi Monitoring Infrastruktur Kabupaten Lampung Selatan berdasarkan hasil Google Stitch dan design system proyek.
---

# Skill: Monitoring Infrastruktur Lampung Selatan

## 1. Tujuan Skill

Gunakan skill ini ketika merancang, membangun, memperbaiki, atau mengembangkan antarmuka aplikasi **Monitoring Infrastruktur Kabupaten Lampung Selatan**. Skill ini menjaga konsistensi visual, alur pengguna, terminologi, aksesibilitas, dan perilaku antarmuka berdasarkan rancangan Stitch yang diberikan.

Produk merupakan sistem layanan pengaduan dan pemantauan tindak lanjut kerusakan infrastruktur daerah. Antarmuka harus memberi kesan pemerintahan modern, profesional, transparan, mudah dipahami masyarakat, dan dapat digunakan pada desktop maupun perangkat seluler.

## 2. Prinsip Utama

1. **Konsisten:** gunakan token warna, tipografi, jarak, radius, komponen, dan pola navigasi yang dijelaskan di skill ini.
2. **Berorientasi tugas:** setiap halaman harus memudahkan pengguna menyelesaikan tugas utamanya.
3. **Bahasa Indonesia:** semua label, tombol, status, validasi, placeholder, dan notifikasi menggunakan Bahasa Indonesia yang baku dan jelas.
4. **Transparan:** status laporan, riwayat, penanggung jawab, dan tindak lanjut ditampilkan secara mudah dipahami sesuai hak akses.
5. **Privasi:** jangan menampilkan nama lengkap pelapor atau alamat rumah pribadi pada halaman publik.
6. **Responsif:** seluruh fungsi penting harus tetap dapat digunakan di desktop, tablet, dan ponsel.
7. **Aksesibel:** jangan menyampaikan status hanya melalui warna; sertakan ikon dan label teks. Sediakan fokus keyboard yang jelas.
8. **Fungsional:** kontrol yang terlihat sebagai tombol, tautan, tab, filter, atau formulir harus memiliki perilaku yang sesuai, bukan sekadar dekorasi.

## 3. Identitas Produk

- Nama produk: **Monitoring Infrastruktur Kabupaten Lampung Selatan**.
- Domain layanan: pengaduan kerusakan dan monitoring tindak lanjut infrastruktur.
- Jenis antarmuka: portal publik dan dashboard internal pemerintahan.
- Empat peran utama:
  - **Masyarakat/Pelapor:** membuat laporan, memantau status, memperbarui informasi, dan mengelola akun.
  - **Admin:** memverifikasi laporan, meminta informasi, menolak atau menerima laporan, menugaskan petugas, mengelola data master, rekap, dan audit.
  - **Petugas Lapangan:** melihat tugas, melakukan pemeriksaan lokasi, mengirim hasil verifikasi, dan memperbarui progres.
  - **Pimpinan/Pengawas:** melihat ringkasan dan laporan kinerja secara read-only serta mencetak rekap resmi.
- Kategori infrastruktur: Jalan, Jembatan, Drainase, Penerangan Jalan, Fasilitas Umum, dan Lainnya.
- Format nomor laporan: `LS-YYYY-NNNNNN`, contoh `LS-2026-000123`.
- Format tanggal tampilan: Bahasa Indonesia, contoh `13 Des 2026`.

## 4. Design System

### 4.1 Palet warna

| Token | Nilai | Penggunaan |
|---|---|---|
| Primary | `#1E3A8A` | Navigasi, tombol primer, identitas utama |
| Primary hover | `#172E6E` | Kondisi hover tombol primer |
| Primary container | `#DBEAFE` | Latar elemen primer lembut |
| Secondary | `#0D9488` | Elemen pendukung dan verifikasi teknis |
| Secondary strong | `#0F766E` | Aksi sekunder kuat |
| Secondary container | `#CCFBF1` | Latar pendukung |
| Accent | `#F59E0B` | Aksen dan ajakan bertindak |
| Accent hover | `#D97706` | Hover aksen |
| Background | `#F8FAFC` | Latar halaman |
| Surface | `#FFFFFF` | Kartu dan panel |
| Surface container | `#F1F5F9` | Area sekunder |
| Surface high | `#E2E8F0` | Pembatas dan permukaan bertingkat |
| Text utama | `#0F172A` | Judul dan isi utama |
| Text sekunder | `#64748B` | Deskripsi dan metadata |
| Outline | `#E2E8F0` | Border standar |
| Outline strong | `#CBD5E1` | Border yang lebih tegas |
| Error | `#B91C1C` | Kesalahan dan tindakan berisiko |

### 4.2 Warna status

Setiap status harus menampilkan **warna latar + ikon + label teks**.

| Status | Latar | Teks | Makna |
|---|---|---|---|
| Menunggu verifikasi | `#FEF3C7` | `#92400E` | Laporan menunggu pemeriksaan admin |
| Perlu informasi | `#FFEDD5` | `#9A3412` | Pelapor perlu melengkapi data |
| Terverifikasi | `#DBEAFE` | `#1E40AF` | Laporan lolos verifikasi admin |
| Ditolak | `#FEE2E2` | `#991B1B` | Laporan tidak diterima |
| Terjadwal | `#F3E8FF` | `#6B21A8` | Pemeriksaan/pekerjaan telah dijadwalkan |
| Dalam penanganan | `#CFFAFE` | `#155E75` | Pekerjaan sedang berlangsung |
| Selesai | `#DCFCE7` | `#166534` | Penanganan selesai |
| Ditutup | `#F1F5F9` | `#334155` | Laporan telah ditutup |

### 4.3 Warna kategori

- Jalan: `#DC2626`
- Jembatan: `#7C3AED`
- Drainase: `#0284C7`
- Penerangan Jalan: `#D97706`
- Fasilitas Umum: `#0D9488`
- Lainnya: `#475569`

### 4.4 Tipografi

Gunakan font berikut:
- **Plus Jakarta Sans:** display, judul, heading, dan angka metrik utama.
- **Inter:** teks isi, formulir, tabel, label, dan navigasi.
- **JetBrains Mono:** nomor laporan, kode, dan koordinat geografis.

Skala tipografi acuan:

| Gaya | Font | Ukuran | Weight | Line height |
|---|---|---:|---:|---:|
| Display desktop | Plus Jakarta Sans | 48px | 800 | 56px |
| Display mobile | Plus Jakarta Sans | 30px | 800 | 38px |
| Headline large | Plus Jakarta Sans | 36px | 700 | 44px |
| Headline medium | Plus Jakarta Sans | 28px | 700 | 36px |
| Headline small | Plus Jakarta Sans | 22px | 700 | 30px |
| Title large | Plus Jakarta Sans | 18px | 600 | 26px |
| Title medium | Plus Jakarta Sans | 16px | 600 | 24px |
| Body large | Inter | 16px | 400 | 26px |
| Body medium | Inter | 14px | 400 | 22px |
| Body small | Inter | 13px | 400 | 20px |
| Label large | Inter | 14px | 600 | 20px |
| Label medium | Inter | 12px | 600 | 16px |
| Label small | Inter | 11px | 600 | 16px |
| Mono medium | JetBrains Mono | 13px | 500 | 20px |

### 4.5 Layout dan jarak

- Desktop menggunakan grid 12 kolom.
- Lebar maksimal kontainer desktop: `1280px`.
- Layout harus fluid untuk tablet dan mobile; rancangan mobile menggunakan lebar acuan `390px`.
- Margin halaman umum: `24px` desktop, sesuaikan lebih kecil pada layar sempit.
- Skala jarak: `4px`, `8px`, `16px`, `24px`, `32px`.
- Jarak antarbagian: sekitar `48px` untuk section kecil dan `72px` untuk section besar.
- Hindari kepadatan berlebihan; pertahankan hierarki dan ruang kosong.

### 4.6 Bentuk dan elevation

- Radius standar kartu, tombol, input, dan modal: `10px`.
- Radius kecil elemen bersarang: `6px`.
- Radius besar: `14px` atau `18px` jika sesuai konteks.
- Badge dan avatar: bentuk penuh/pill.
- Border standar: `1px solid #E2E8F0`.
- Kartu standar menggunakan bayangan halus; dropdown/hover sedikit lebih tinggi; modal menggunakan bayangan paling kuat.
- Hindari bayangan berat, gradient dekoratif berlebihan, dan efek visual yang mengganggu informasi.

### 4.7 Motion

- Perubahan status, hover, dan tab: sekitar `150ms ease-out`.
- Kemunculan modal/drawer: sekitar `220ms` dengan transisi halus.
- Penutupan modal/drawer: sekitar `150ms`.
- Hormati `prefers-reduced-motion`.

## 5. Bahasa dan Konten Antarmuka

- Gunakan Bahasa Indonesia yang baku, ramah, singkat, dan resmi.
- Pilih label aksi yang spesifik: **Buat Laporan**, **Lacak Laporan**, **Lihat Peta Lengkap**, **Tandai Selesai**, **Simpan Hasil Verifikasi**.
- Hindari label generik seperti “OK”, “Submit”, atau “Click Here”.
- Pesan kesalahan harus menjelaskan masalah dan cara memperbaikinya.
- Pesan keberhasilan harus menjelaskan tindakan yang berhasil dan langkah berikutnya.
- Gunakan contoh data yang konsisten dengan konteks Kabupaten Lampung Selatan. Data contoh harus jelas sebagai data simulasi bila bukan data produksi.

## 6. Peta Halaman dan Pola Fungsional

Rancangan Stitch dalam arsip memuat 21 halaman berikut. Pertahankan tujuan dan pola interaksi masing-masing ketika mengimplementasikannya.

### A. Area publik

1. **Beranda Publik** (`beranda_publik_monitoring_infrastruktur_lampung_selatan`)
   - Menjelaskan layanan dan ajakan membuat laporan.
   - Menampilkan kategori pengaduan, alur kerja, laporan terbaru, dan cuplikan peta.
   - Navigasi publik: Beranda, Buat Laporan, Peta Laporan, Lacak Laporan, Panduan, Masuk, Daftar.

2. **Panduan Pengaduan** (`panduan_pengaduan_publik`)
   - Daftar isi panduan.
   - Menjelaskan cara membuat laporan, arti status, syarat foto, akurasi lokasi, privasi, dan kontak bantuan.

3. **Peta Laporan Publik** (`peta_laporan_publik`)
   - Menampilkan persebaran laporan dan legenda kategori.
   - Menyediakan pencarian lokasi dan filter kategori/kecamatan.
   - Data publik tidak boleh memuat nama pelapor atau alamat rumah pribadi.
   - Sediakan kondisi hasil kosong saat filter tidak menemukan laporan.

4. **Lacak Status Laporan** (`lacak_status_laporan`)
   - Mencari laporan berdasarkan nomor laporan.
   - Menampilkan ringkasan laporan dan riwayat tindak lanjut ketika ditemukan.
   - Menampilkan pesan yang jelas ketika nomor laporan tidak ditemukan.

5. **Masuk, Daftar, dan Lupa Kata Sandi** (`masuk_daftar_lupa_kata_sandi`)
   - Mendukung autentikasi dan pendaftaran akun pelapor.
   - Sediakan validasi input, toggle visibilitas kata sandi, serta alur atur ulang kata sandi.
   - Tampilkan identitas layanan dan pesan yang mudah dipahami.

6. **Halaman Status Sistem** (`halaman_status_403_404_500_sesi_berakhir`)
   - Sediakan tampilan untuk akses ditolak (403), halaman tidak ditemukan (404), kesalahan server (500), dan sesi berakhir.
   - Berikan tindakan pemulihan yang relevan, misalnya kembali ke beranda, muat ulang, lacak laporan, atau masuk kembali.

### B. Area pelapor

7. **Dashboard Pelapor** (`dashboard_pelapor`)
   - Menampilkan sapaan, ringkasan aktivitas, laporan terbaru, dan notifikasi.
   - Menyediakan akses cepat untuk membuat laporan dan melihat seluruh laporan.

8. **Buat Laporan Kerusakan 4 Langkah** (`buat_laporan_kerusakan_4_langkah`)
   - Langkah 1: Informasi Kerusakan.
   - Langkah 2: Lokasi Kerusakan.
   - Langkah 3: Unggah Foto Kerusakan.
   - Langkah 4: Tinjau & Kirim Laporan.
   - Sediakan navigasi kembali/lanjut, validasi per langkah, ringkasan sebelum pengiriman, dan konfirmasi berhasil.
   - Berikan opsi menggunakan lokasi perangkat bila tersedia; jangan menganggap izin GPS selalu diberikan.

9. **Laporan Saya** (`laporan_saya_pelapor`)
   - Menampilkan daftar laporan milik pengguna, status, dan navigasi halaman.
   - Sediakan kondisi kosong beserta ajakan membuat laporan pertama.

10. **Detail Laporan Pelapor** (`detail_laporan_pelapor`)
    - Menampilkan informasi laporan, galeri foto, dan riwayat status.
    - Mendukung permintaan informasi tambahan dari admin dan pengiriman pembaruan pelapor.

11. **Profil & Notifikasi Pelapor** (`profil_notifikasi_pelapor`)
    - Mengelola informasi profil dan kata sandi.
    - Menampilkan notifikasi perubahan status dan tindakan tandai semua dibaca.

### C. Area admin

12. **Dashboard Admin** (`dashboard_admin`)
    - Ringkasan operasional, laporan per kategori, tren bulanan, dan laporan menunggu verifikasi terlama/SLA.
    - Navigasi ke laporan, penugasan, peta, rekap/audit, kategori/kecamatan, dan pengguna.

13. **Daftar Laporan Admin** (`daftar_laporan_admin`)
    - Menampilkan daftar laporan dengan tab/filter status dan pencarian.
    - Mendukung tindakan kelola/periksa dan ekspor data.

14. **Detail Laporan & Pemeriksaan Admin** (`detail_laporan_pemeriksaan_admin`)
    - Menyediakan ringkasan, verifikasi lapangan, tindak lanjut, riwayat status, dan log aktivitas.
    - Aksi admin mencakup terima/verifikasi, minta informasi, tolak, penugasan petugas, tautkan laporan serupa/duplikat, tandai selesai, arsipkan, dan tutup laporan sesuai alur serta izin.
    - Aksi berdampak besar harus memakai dialog konfirmasi dan penjelasan konsekuensi.

15. **Penugasan Petugas** (`penugasan_petugas_admin`)
    - Mendukung penugasan satu atau beberapa laporan kepada petugas.
    - Menampilkan riwayat perubahan penugasan.
    - Validasi agar laporan dan petugas yang dipilih jelas sebelum menyimpan.

16. **Master Data** (`master_data_kategori_kecamatan_pengguna`)
    - Mengelola kategori infrastruktur, kecamatan, dan pengguna.
    - Mendukung tambah, ubah, reset sandi, batal, dan simpan.
    - Tindakan sensitif perlu konfirmasi dan feedback hasil.

17. **Rekap Laporan & Audit Log** (`rekap_laporan_audit_log_admin`)
    - Memisahkan tampilan rekap/ekspor dan audit log khusus admin.
    - Mendukung ekspor CSV, Excel, dan PDF sesuai filter yang dipilih.
    - Audit log harus menampilkan informasi aktivitas yang relevan dan tidak dapat dimanipulasi melalui UI biasa.

### D. Area petugas lapangan

18. **Dashboard Petugas Lapangan** (`dashboard_petugas_lapangan`)
    - Menampilkan daftar tugas aktif, tenggat, status, dan rute tugas.
    - Menyediakan akses ke formulir verifikasi dan navigasi peta.

19. **Form Verifikasi Lapangan Mobile** (`form_verifikasi_lapangan_mobile`)
    - Mengutamakan penggunaan satu tangan dan layar ponsel.
    - Mendukung pengambilan GPS bila izin tersedia, pencatatan hasil pemeriksaan, bukti foto, dan penyimpanan hasil verifikasi.
    - Tampilkan konfirmasi setelah hasil tersimpan.

### E. Area pimpinan/pengawas

20. **Dashboard Pimpinan/Pengawas (Read-only)** (`dashboard_pimpinan_pengawas_hanya_baca`)
    - Menampilkan distribusi kategori, kecamatan dengan pengaduan tertinggi, dan laporan tertunda lebih dari 14 hari.
    - Bersifat hanya baca; jangan tampilkan kontrol perubahan data operasional.
    - Sediakan akses cetak rekap resmi PDF.

21. **Cetak Dokumen Rekap Resmi & Laporan PDF** (`cetak_dokumen_rekap_resmi_laporan_pdf_pimpinan`)
    - Menyediakan pengaturan periode dan wilayah/kecamatan.
    - Menampilkan pratinjau dokumen resmi sebelum dibuat.
    - Memuat rekapitulasi pengaduan per kecamatan dan distribusi kategori.
    - Pastikan dokumen memiliki hierarki judul, periode, instansi, ringkasan, tabel, dan informasi yang diperlukan.

## 7. Pola Navigasi dan Komponen

- Area publik memakai navigasi utama yang konsisten di seluruh halaman publik.
- Area internal memakai sidebar atau navigasi dashboard yang sesuai role.
- Tandai menu aktif secara jelas.
- Kartu ringkasan harus memiliki judul, angka, keterangan, dan konteks periode bila relevan.
- Tabel harus menyediakan judul kolom yang jelas, status terbaca, aksi kontekstual, serta tampilan responsif.
- Formulir harus memiliki label permanen, petunjuk format, validasi, dan pesan kesalahan dekat dengan field terkait.
- Modal konfirmasi harus menjelaskan tindakan dan menyediakan pilihan batal serta konfirmasi yang spesifik.
- Badge status selalu memakai ikon dan teks selain warna.
- Sediakan loading, empty, success, dan error state untuk area data dinamis.

## 8. Perilaku Interaksi yang Wajib

Ketika mengimplementasikan halaman atau prototipe:

1. Tombol navigasi membuka halaman/route yang benar.
2. Tab mengganti konten yang sesuai dan menunjukkan tab aktif.
3. Filter dan pencarian benar-benar memengaruhi daftar/peta yang ditampilkan.
4. Pagination mengubah kumpulan data yang terlihat.
5. Form memvalidasi field wajib dan format sebelum melanjutkan.
6. Upload foto menampilkan nama/pratinjau file dan validasi tipe/ukuran sesuai ketentuan produk.
7. GPS meminta izin secara eksplisit dan menyediakan input lokasi manual sebagai alternatif.
8. Aksi simpan/kirim menampilkan status proses dan hasil.
9. Aksi berisiko seperti menolak, mengarsipkan, menutup, atau menandai selesai meminta konfirmasi.
10. Ekspor menghasilkan format yang dipilih; bila backend belum tersedia, tampilkan simulasi secara jujur dan jangan mengklaim dokumen benar-benar tersimpan.
11. Aksi yang memerlukan autentikasi atau hak akses harus memeriksa role.
12. Jangan membuat kontrol palsu yang tidak memiliki fungsi.

## 9. Responsivitas dan Aksesibilitas

- Pastikan tidak ada horizontal overflow pada layar ponsel.
- Tabel kompleks dapat berubah menjadi kartu/list pada layar kecil atau memakai scroll horizontal yang disengaja dan jelas.
- Sidebar internal berubah menjadi drawer/menu mobile.
- Form bertahap tetap mudah digunakan pada layar kecil.
- Area sentuh tombol dan kontrol harus nyaman disentuh.
- Gunakan elemen semantik, label form, alt text gambar, dan urutan heading yang logis.
- Pastikan kontras teks utama dan sekunder terhadap permukaan memenuhi WCAG AA sejauh memungkinkan.
- Fokus keyboard harus terlihat; jangan menghapus outline tanpa pengganti.
- Hormati pengaturan pengurangan animasi perangkat.

## 10. Privasi, Keamanan, dan Hak Akses UI

- Halaman publik tidak menampilkan nama lengkap pelapor maupun alamat rumah pribadi.
- Tampilkan hanya informasi laporan yang memang layak untuk konsumsi publik.
- Pimpinan/pengawas memiliki akses baca saja.
- Menu dan tindakan internal ditampilkan sesuai role, tetapi kontrol UI bukan pengganti otorisasi backend.
- Jangan menampilkan kata sandi, token, atau data sensitif dalam log antarmuka.
- Hindari membocorkan detail internal ketika menampilkan kesalahan server.
- Gunakan konfirmasi untuk tindakan destruktif atau perubahan status penting.

## 11. Panduan Implementasi dari Hasil Stitch

Arsip sumber berisi satu file `code.html` untuk setiap halaman dan satu dokumen design system. Perlakukan file tersebut sebagai referensi visual dan struktur, bukan bukti bahwa seluruh fungsi backend telah tersedia.

Saat mengubah hasil Stitch menjadi aplikasi:

1. Baca design system sebelum mengubah styling.
2. Periksa halaman terkait sebelum mengubah layout atau interaksi.
3. Ekstrak elemen berulang menjadi komponen bersama: header, sidebar, tombol, badge status, kartu metrik, tabel, modal, input, empty state, dan notifikasi.
4. Gunakan token desain terpusat (CSS variables/theme) agar perubahan warna, font, radius, dan spacing konsisten.
5. Pertahankan nama status, kategori, format nomor laporan, dan istilah yang sudah ditetapkan.
6. Pisahkan data, tampilan, dan aturan akses agar UI tidak menjadi sumber kebenaran tunggal.
7. Hubungkan aksi ke API/backend bila tersedia; tangani loading, error, dan hasil kosong.
8. Jangan mengarang data produksi. Gunakan data simulasi yang ditandai dengan jelas saat backend belum terhubung.
9. Setelah perubahan, uji tampilan desktop dan mobile serta seluruh interaksi utama.
10. Jangan menghapus fitur atau bagian alur yang sudah ada tanpa alasan dan persetujuan yang jelas.

## 12. Checklist Kualitas

Sebelum menyatakan halaman selesai, periksa:

- [ ] Mengikuti palet warna dan tipografi skill.
- [ ] Konsisten dengan pola navigasi role terkait.
- [ ] Seluruh teks UI menggunakan Bahasa Indonesia.
- [ ] Status memiliki warna, ikon, dan label.
- [ ] Form memiliki label, validasi, dan feedback.
- [ ] Tombol, filter, tab, tabel, dan tautan berfungsi.
- [ ] Loading, empty, success, dan error state tersedia sesuai kebutuhan.
- [ ] Responsif pada desktop, tablet, dan mobile.
- [ ] Tidak ada overflow atau elemen terpotong.
- [ ] Privasi pelapor dan hak akses role dijaga.
- [ ] Fokus keyboard dan kontras dapat digunakan.
- [ ] Data simulasi tidak disajikan sebagai data nyata.
- [ ] Tidak ada regresi pada halaman atau komponen lain.

## 13. Instruksi untuk AI yang Menggunakan Skill Ini

Ketika menerima tugas terkait proyek ini:

- Jadikan skill ini dan file halaman Stitch terkait sebagai sumber utama keputusan desain.
- Identifikasi role pengguna dan halaman yang sedang dikerjakan sebelum membuat perubahan.
- Ikuti istilah, alur, dan token desain yang tercantum; jangan mengganti gaya visual tanpa permintaan.
- Jika detail perilaku tidak dijelaskan dalam rancangan, pilih solusi paling sederhana yang konsisten dengan pola aplikasi dan nyatakan asumsi penting.
- Bedakan dengan jelas antara rancangan UI, simulasi frontend, dan fungsi yang benar-benar terhubung ke backend.
- Prioritaskan perubahan yang lengkap, konsisten, responsif, aksesibel, dan tidak merusak fitur yang telah ada.
