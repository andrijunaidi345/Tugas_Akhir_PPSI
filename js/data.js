/* ==========================================================================
   Data Simulasi & Konstanta Domain — Kabupaten Lampung Selatan
   Catatan: Seluruh data di bawah adalah data simulasi frontend (localStorage)
   untuk demonstrasi alur aplikasi sebelum terhubung ke backend Rust/PostgreSQL.
   ========================================================================== */

window.AppData = (() => {
  const STORAGE_KEY = 'lamsel_infra_v1';

  const CATEGORIES = [
    { id: 'cat-jalan', name: 'Jalan', color: '#DC2626', description: 'Jalan berlubang, retak, amblas, atau rusak berat.', active: true },
    { id: 'cat-jembatan', name: 'Jembatan', color: '#7C3AED', description: 'Kerusakan permukaan, pagar pengaman, atau struktur jembatan.', active: true },
    { id: 'cat-drainase', name: 'Drainase', color: '#0284C7', description: 'Saluran air tersumbat, jebol, atau menimbulkan genangan.', active: true },
    { id: 'cat-penerangan', name: 'Penerangan Jalan', color: '#D97706', description: 'Lampu penerangan jalan umum (PJU) mati atau tiang rusak.', active: true },
    { id: 'cat-fasum', name: 'Fasilitas Umum', color: '#0D9488', description: 'Kerusakan halte, taman, trotoar, atau fasilitas publik lainnya.', active: true },
    { id: 'cat-lainnya', name: 'Lainnya', color: '#475569', description: 'Kerusakan infrastruktur daerah di luar kategori utama.', active: true }
  ];

  const DISTRICTS = [
    { id: 'kec-kalianda', name: 'Kalianda', lat: -5.7365, lng: 105.5968, active: true },
    { id: 'kec-natar', name: 'Natar', lat: -5.3134, lng: 105.1972, active: true },
    { id: 'kec-sidomulyo', name: 'Sidomulyo', lat: -5.6215, lng: 105.5432, active: true },
    { id: 'kec-tanjung-bintang', name: 'Tanjung Bintang', lat: -5.3982, lng: 105.4150, active: true },
    { id: 'kec-bakauheni', name: 'Bakauheni', lat: -5.8691, lng: 105.7525, active: true },
    { id: 'kec-jati-agung', name: 'Jati Agung', lat: -5.3378, lng: 105.3315, active: true },
    { id: 'kec-katibung', name: 'Katibung', lat: -5.5620, lng: 105.4420, active: true },
    { id: 'kec-ketapang', name: 'Ketapang', lat: -5.7885, lng: 105.7740, active: true },
    { id: 'kec-merbau-mataram', name: 'Merbau Mataram', lat: -5.4750, lng: 105.4680, active: true },
    { id: 'kec-palas', name: 'Palas', lat: -5.6730, lng: 105.6910, active: true },
    { id: 'kec-penengahan', name: 'Penengahan', lat: -5.7810, lng: 105.6620, active: true },
    { id: 'kec-rajabasa', name: 'Rajabasa', lat: -5.8140, lng: 105.6220, active: true },
    { id: 'kec-sragi', name: 'Sragi', lat: -5.6890, lng: 105.7410, active: true },
    { id: 'kec-tanjung-sari', name: 'Tanjung Sari', lat: -5.3690, lng: 105.4750, active: true },
    { id: 'kec-way-panji', name: 'Way Panji', lat: -5.6030, lng: 105.6050, active: true },
    { id: 'kec-way-sulan', name: 'Way Sulan', lat: -5.5240, lng: 105.5120, active: true },
    { id: 'kec-candipuro', name: 'Candipuro', lat: -5.5690, lng: 105.6290, active: true }
  ];

  const STATUSES = {
    'Menunggu verifikasi': { bg: '#FEF3C7', fg: '#92400E', icon: 'clock', desc: 'Laporan menunggu pemeriksaan admin' },
    'Perlu informasi': { bg: '#FFEDD5', fg: '#9A3412', icon: 'alert-circle', desc: 'Pelapor perlu melengkapi data' },
    'Terverifikasi': { bg: '#DBEAFE', fg: '#1E40AF', icon: 'check-circle', desc: 'Laporan lolos verifikasi admin' },
    'Ditolak': { bg: '#FEE2E2', fg: '#991B1B', icon: 'x-circle', desc: 'Laporan tidak diterima' },
    'Terjadwal': { bg: '#F3E8FF', fg: '#6B21A8', icon: 'calendar', desc: 'Pemeriksaan/pekerjaan telah dijadwalkan' },
    'Dalam penanganan': { bg: '#CFFAFE', fg: '#155E75', icon: 'wrench', desc: 'Pekerjaan sedang berlangsung' },
    'Selesai': { bg: '#DCFCE7', fg: '#166534', icon: 'check-square', desc: 'Penanganan selesai' },
    'Ditutup': { bg: '#F1F5F9', fg: '#334155', icon: 'archive', desc: 'Laporan telah ditutup' }
  };

  const ROLE_LABELS = {
    pelapor: 'Masyarakat / Pelapor',
    admin: 'Admin Operasional',
    petugas: 'Petugas Lapangan',
    pengawas: 'Pengawas',
    pimpinan: 'Pimpinan'
  };

  function makePlaceholderPhoto(title, color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#E2E8F0"/>
      <rect x="24" y="24" width="592" height="312" rx="12" fill="#F8FAFC" stroke="${color}" stroke-width="3"/>
      <circle cx="320" cy="145" r="36" fill="${color}" opacity="0.16"/>
      <path d="M300 158 L314 140 L326 152 L334 142 L344 158 Z" fill="${color}"/>
      <text x="320" y="210" font-family="sans-serif" font-size="16" font-weight="700" fill="#0F172A" text-anchor="middle">${title}</text>
      <text x="320" y="236" font-family="sans-serif" font-size="12" fill="#64748B" text-anchor="middle">Dokumentasi Foto Simulasi — Kab. Lampung Selatan</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function createSeedState() {
    const users = [
      { id: 'usr-pelapor-1', fullName: 'Budi Santoso', email: 'pelapor@lamsel.go.id', phone: '081272001122', role: 'pelapor', active: true, password: 'DemoPassword123' },
      { id: 'usr-pelapor-2', fullName: 'Siti Aminah', email: 'siti.aminah@warga.id', phone: '081379003344', role: 'pelapor', active: true, password: 'DemoPassword123' },
      { id: 'usr-admin-1', fullName: 'Rina Kusuma, S.T.', email: 'admin@lamsel.go.id', phone: '081172100001', role: 'admin', active: true, password: 'DemoPassword123' },
      { id: 'usr-petugas-1', fullName: 'Dinas PUPR', email: 'petugas@lamsel.go.id', phone: '081272200002', role: 'petugas', active: true, password: 'DemoPassword123' },
      { id: 'usr-petugas-2', fullName: 'PT PLN (Persero)', email: 'dedi.petugas@lamsel.go.id', phone: '081272200003', role: 'petugas', active: true, password: 'DemoPassword123' },
      { id: 'usr-petugas-3', fullName: 'Dinas Perhubungan', email: 'dishub.petugas@lamsel.go.id', phone: '081272200004', role: 'petugas', active: true, password: 'DemoPassword123' },
      { id: 'usr-petugas-4', fullName: 'Dinas Lingkungan Hidup', email: 'dlh.petugas@lamsel.go.id', phone: '081272200005', role: 'petugas', active: true, password: 'DemoPassword123' },
      { id: 'usr-pengawas-1', fullName: 'Ir. Bambang Suryono, M.T.', email: 'pengawas@lamsel.go.id', phone: '081172250001', role: 'pengawas', active: true, password: 'DemoPassword123' },
      { id: 'usr-pimpinan-1', fullName: 'Drs. Hendra Wijaya, M.M.', email: 'pimpinan@lamsel.go.id', phone: '081172300001', role: 'pimpinan', active: true, password: 'DemoPassword123' }
    ];

    const reports = [
      {
        id: 'rep-101',
        reportNumber: 'LS-2026-000101',
        reporterId: 'usr-pelapor-1',
        categoryId: 'cat-jalan',
        districtId: 'kec-kalianda',
        title: 'Jalan berlubang cukup dalam di Jl. Kesuma Bangsa',
        description: 'Terdapat lubang jalan dengan diameter sekitar 1,2 meter dan kedalaman 15 cm di dekat simpang pasar. Sangat membahayakan pengendara roda dua terutama saat malam dan hujan.',
        publicArea: 'Jl. Kesuma Bangsa (Area Simpang Pasar), Kec. Kalianda',
        privateAddress: 'Perumahan Kalianda Indah Blok C4',
        lat: -5.7342,
        lng: 105.5951,
        status: 'Dalam penanganan',
        submittedAt: '2026-12-01T08:30:00Z',
        updatedAt: '2026-12-10T14:20:00Z',
        assignedTo: 'usr-petugas-1',
        dueDate: '2026-12-18',
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('Jalan Berlubang Jl. Kesuma Bangsa', '#DC2626')]
      },
      {
        id: 'rep-102',
        reportNumber: 'LS-2026-000102',
        reporterId: 'usr-pelapor-1',
        categoryId: 'cat-drainase',
        districtId: 'kec-natar',
        title: 'Saluran drainase tersumbat lumpur dan sampah di Jl. Lintas Sumatera Natar',
        description: 'Air meluap ke badan jalan setiap hujan deras karena gorong-gorong tersumbat sedimentasi.',
        publicArea: 'Jl. Lintas Sumatera KM 22, Kec. Natar',
        privateAddress: 'Dusun Sukadamai RT 03',
        lat: -5.3180,
        lng: 105.1995,
        status: 'Perlu informasi',
        submittedAt: '2026-12-08T10:15:00Z',
        updatedAt: '2026-12-09T11:00:00Z',
        assignedTo: null,
        dueDate: null,
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('Drainase Tersumbat Natar', '#0284C7')]
      },
      {
        id: 'rep-103',
        reportNumber: 'LS-2026-000103',
        reporterId: 'usr-pelapor-2',
        categoryId: 'cat-penerangan',
        districtId: 'kec-bakauheni',
        title: 'Lima titik lampu PJU padam di akses pelabuhan Bakauheni',
        description: 'Deretan lampu jalan dari bundaran menuju gerbang pelabuhan padam total sejak 4 hari lalu.',
        publicArea: 'Jalan Akses Pelabuhan, Kec. Bakauheni',
        privateAddress: 'Desa Hatta No. 12',
        lat: -5.8655,
        lng: 105.7510,
        status: 'Terjadwal',
        submittedAt: '2026-12-05T19:40:00Z',
        updatedAt: '2026-12-11T09:10:00Z',
        assignedTo: 'usr-petugas-1',
        dueDate: '2026-12-16',
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('PJU Padam Akses Bakauheni', '#D97706')]
      },
      {
        id: 'rep-104',
        reportNumber: 'LS-2026-000104',
        reporterId: 'usr-pelapor-1',
        categoryId: 'cat-jembatan',
        districtId: 'kec-sidomulyo',
        title: 'Pagar pengaman jembatan penghubung desa bengkok dan berkarat',
        description: 'Pagar besi sisi timur jembatan mengalami kerusakan sehingga berisiko bagi pejalan kaki dan pelajar.',
        publicArea: 'Jembatan Way Sidomulyo, Kec. Sidomulyo',
        privateAddress: 'Jl. Trans Desa No. 8',
        lat: -5.6240,
        lng: 105.5470,
        status: 'Menunggu verifikasi',
        submittedAt: '2026-11-20T07:50:00Z',
        updatedAt: '2026-11-20T07:50:00Z',
        assignedTo: null,
        dueDate: null,
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('Jembatan Way Sidomulyo', '#7C3AED')]
      },
      {
        id: 'rep-105',
        reportNumber: 'LS-2026-000105',
        reporterId: 'usr-pelapor-2',
        categoryId: 'cat-fasum',
        districtId: 'kec-tanjung-bintang',
        title: 'Atap halte angkutan umum rusak dan bocor',
        description: 'Seng atap halte di depan kawasan sekolah terlepas sebagian akibat angin kencang.',
        publicArea: 'Halte Simpang Tanjung Bintang, Kec. Tanjung Bintang',
        privateAddress: 'Jl. Saburai No. 45',
        lat: -5.3990,
        lng: 105.4180,
        status: 'Selesai',
        submittedAt: '2026-11-15T09:00:00Z',
        updatedAt: '2026-12-03T16:30:00Z',
        assignedTo: 'usr-petugas-2',
        dueDate: '2026-12-05',
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('Halte Tanjung Bintang', '#0D9488')]
      },
      {
        id: 'rep-106',
        reportNumber: 'LS-2026-000106',
        reporterId: 'usr-pelapor-1',
        categoryId: 'cat-jalan',
        districtId: 'kec-jati-agung',
        title: 'Bahu jalan amblas di sekitar tikungan Karang Anyar',
        description: 'Tebing bahu jalan tergerus air hujan sepanjang 6 meter.',
        publicArea: 'Jl. Raya Karang Anyar, Kec. Jati Agung',
        privateAddress: 'Perum Asri Blok A2',
        lat: -5.3410,
        lng: 105.3340,
        status: 'Terverifikasi',
        submittedAt: '2026-12-10T11:20:00Z',
        updatedAt: '2026-12-12T08:45:00Z',
        assignedTo: null,
        dueDate: null,
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('Bahu Jalan Amblas Jati Agung', '#DC2626')]
      },
      {
        id: 'rep-107',
        reportNumber: 'LS-2026-000107',
        reporterId: 'usr-pelapor-2',
        categoryId: 'cat-lainnya',
        districtId: 'kec-palas',
        title: 'Permintaan pemasangan rambu batas kecepatan',
        description: 'Pengajuan rambu lalu lintas baru di area persawahan.',
        publicArea: 'Jl. Poros Desa Palas, Kec. Palas',
        privateAddress: 'Dusun Mekar RT 02',
        lat: -5.6750,
        lng: 105.6930,
        status: 'Ditolak',
        submittedAt: '2026-12-02T13:10:00Z',
        updatedAt: '2026-12-04T10:00:00Z',
        assignedTo: null,
        dueDate: null,
        duplicateOf: null,
        archived: false,
        photos: []
      },
      {
        id: 'rep-108',
        reportNumber: 'LS-2026-000108',
        reporterId: 'usr-pelapor-1',
        categoryId: 'cat-drainase',
        districtId: 'kec-katibung',
        title: 'Penutup bak kontrol drainase pecah di tepi jalan raya',
        description: 'Pelat beton penutup saluran pecah dan menyisakan lubang terbuka di pinggir jalan.',
        publicArea: 'Jl. Lintas Sumatera Katibung, Kec. Katibung',
        privateAddress: 'Desa Tarahan',
        lat: -5.5650,
        lng: 105.4440,
        status: 'Menunggu verifikasi',
        submittedAt: '2026-11-24T15:00:00Z',
        updatedAt: '2026-11-24T15:00:00Z',
        assignedTo: null,
        dueDate: null,
        duplicateOf: null,
        archived: false,
        photos: [makePlaceholderPhoto('Bak Kontrol Drainase Katibung', '#0284C7')]
      }
    ];

    const history = [
      { id: 'h-1', reportId: 'rep-101', oldStatus: null, newStatus: 'Menunggu verifikasi', reason: 'Laporan dikirim oleh pelapor.', actorName: 'Pelapor', createdAt: '2026-12-01T08:30:00Z' },
      { id: 'h-2', reportId: 'rep-101', oldStatus: 'Menunggu verifikasi', newStatus: 'Terverifikasi', reason: 'Lokasi dan foto jelas, memenuhi syarat.', actorName: 'Rina Kusuma, S.T. (Admin)', createdAt: '2026-12-02T09:15:00Z' },
      { id: 'h-3', reportId: 'rep-101', oldStatus: 'Terverifikasi', newStatus: 'Terjadwal', reason: 'Ditugaskan kepada Dinas PUPR untuk verifikasi dan penambalan.', actorName: 'Rina Kusuma, S.T. (Admin)', createdAt: '2026-12-03T10:00:00Z' },
      { id: 'h-4', reportId: 'rep-101', oldStatus: 'Terjadwal', newStatus: 'Dalam penanganan', reason: 'Tim teknis mulai pembersihan dan penambalan aspal.', actorName: 'Dinas PUPR (Petugas)', createdAt: '2026-12-10T14:20:00Z' },
      { id: 'h-5', reportId: 'rep-102', oldStatus: null, newStatus: 'Menunggu verifikasi', reason: 'Laporan dikirim oleh pelapor.', actorName: 'Pelapor', createdAt: '2026-12-08T10:15:00Z' },
      { id: 'h-6', reportId: 'rep-102', oldStatus: 'Menunggu verifikasi', newStatus: 'Perlu informasi', reason: 'Mohon cantumkan patokan bangunan terdekat atau foto sudut lebih lebar.', actorName: 'Rina Kusuma, S.T. (Admin)', createdAt: '2026-12-09T11:00:00Z' },
      { id: 'h-7', reportId: 'rep-105', oldStatus: 'Dalam penanganan', newStatus: 'Selesai', reason: 'Penggantian rangka dan atap seng halte telah rampung.', actorName: 'Rina Kusuma, S.T. (Admin)', createdAt: '2026-12-03T16:30:00Z' },
      { id: 'h-8', reportId: 'rep-107', oldStatus: 'Menunggu verifikasi', newStatus: 'Ditolak', reason: 'Laporan berupa pengajuan fasilitas baru, bukan kerusakan infrastruktur eksisting.', actorName: 'Rina Kusuma, S.T. (Admin)', createdAt: '2026-12-04T10:00:00Z' }
    ];

    const verifications = [
      {
        id: 'ver-1',
        reportId: 'rep-101',
        officerId: 'usr-petugas-1',
        inspectionDate: '2026-12-04',
        result: 'Kerusakan Terkonfirmasi (Prioritas Tinggi)',
        conditionNotes: 'Lubang berukuran 1,2m x 0,9m dengan kedalaman 15cm, berada di jalur padat.',
        recommendation: 'Penambalan aspal hotmix segera.',
        createdAt: '2026-12-04T13:15:00Z'
      }
    ];

    const followUpActions = [
      {
        id: 'fup-1',
        reportId: 'rep-101',
        actorName: 'Dinas PUPR',
        actionDate: '2026-12-10',
        status: 'Dalam penanganan',
        description: 'Pembersihan area lubang dan pemadatan lapisan dasar sebelum pengaspalan.',
        obstacle: 'Hujan ringan pada sore hari memperlambat pengeringan permukaan.',
        createdAt: '2026-12-10T14:20:00Z'
      }
    ];

    const assignments = [
      { id: 'asg-1', reportId: 'rep-101', assignedTo: 'usr-petugas-1', assignedBy: 'usr-admin-1', assignedAt: '2026-12-03T10:00:00Z', notes: 'Segera cek lokasi dan ukur luas kerusakan.' },
      { id: 'asg-2', reportId: 'rep-103', assignedTo: 'usr-petugas-1', assignedBy: 'usr-admin-1', assignedAt: '2026-12-11T09:10:00Z', notes: 'Periksa panel KWh dan jaringan kabel PJU.' },
      { id: 'asg-3', reportId: 'rep-105', assignedTo: 'usr-petugas-2', assignedBy: 'usr-admin-1', assignedAt: '2026-11-18T08:00:00Z', notes: 'Perbaikan atap halte.' }
    ];

    const notifications = [
      { id: 'notif-1', userId: 'usr-pelapor-1', title: 'Perlu Informasi Tambahan', message: 'Laporan LS-2026-000102 memerlukan patokan lokasi lebih spesifik.', reportId: 'rep-102', read: false, createdAt: '2026-12-09T11:00:00Z' },
      { id: 'notif-2', userId: 'usr-pelapor-1', title: 'Laporan Dalam Penanganan', message: 'Laporan LS-2026-000101 sedang dalam tahap perbaikan lapangan.', reportId: 'rep-101', read: true, createdAt: '2026-12-10T14:20:00Z' }
    ];

    const auditLogs = [
      { id: 'aud-1', actorName: 'Rina Kusuma, S.T.', role: 'admin', action: 'VERIFY_REPORT', entityType: 'report', entityId: 'LS-2026-000101', detail: 'Memverifikasi laporan kerusakan jalan di Kalianda.', createdAt: '2026-12-02T09:15:00Z' },
      { id: 'aud-2', actorName: 'Rina Kusuma, S.T.', role: 'admin', action: 'ASSIGN_OFFICER', entityType: 'report', entityId: 'LS-2026-000101', detail: 'Menugaskan Dinas PUPR ke laporan LS-2026-000101.', createdAt: '2026-12-03T10:00:00Z' },
      { id: 'aud-3', actorName: 'Rina Kusuma, S.T.', role: 'admin', action: 'REJECT_REPORT', entityType: 'report', entityId: 'LS-2026-000107', detail: 'Menolak laporan LS-2026-000107 dengan alasan di luar cakupan kerusakan.', createdAt: '2026-12-04T10:00:00Z' },
      { id: 'aud-4', actorName: 'Dinas PUPR', role: 'petugas', action: 'FIELD_VERIFICATION', entityType: 'report', entityId: 'LS-2026-000101', detail: 'Mengirim hasil verifikasi lapangan untuk LS-2026-000101.', createdAt: '2026-12-04T13:15:00Z' }
    ];

    return {
      currentUserId: null,
      categories: CATEGORIES,
      districts: DISTRICTS,
      users,
      reports,
      history,
      verifications,
      followUpActions,
      assignments,
      notifications,
      auditLogs,
      nextSeq: 109
    };
  }

  return {
    STORAGE_KEY,
    CATEGORIES,
    DISTRICTS,
    STATUSES,
    ROLE_LABELS,
    makePlaceholderPhoto,
    createSeedState
  };
})();
