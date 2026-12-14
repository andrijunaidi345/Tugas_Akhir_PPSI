/* ==========================================================================
   Halaman Area Publik (6 Halaman sesuai SKILL.md Bagian 6A)
   1. Beranda Publik
   2. Panduan Pengaduan
   3. Peta Laporan Publik
   4. Lacak Status Laporan
   5. Masuk, Daftar, & Lupa Kata Sandi
   6. Halaman Status Sistem (403, 404, 500, Sesi Berakhir)
   ========================================================================== */

window.PublicPages = (() => {
  const { escapeHTML, renderStatusBadge, renderCategoryBadge, showToast, mountInteractiveMap, ICONS } = window.AppUI;

  function getPrimaryCTA(user) {
    if (!user || user.role === 'pelapor') {
      return { href: '#/pelapor/buat-laporan', label: 'Buat Laporan' };
    }
    if (user.role === 'admin') return { href: '#/admin/laporan', label: 'Kelola Laporan' };
    if (user.role === 'petugas') return { href: '#/petugas/dashboard', label: 'Lihat Tugas Saya' };
    if (user.role === 'pengawas') return { href: '#/pengawas/sla', label: 'Pantau SLA' };
    return { href: '#/pimpinan/cetak-rekap', label: 'Cetak Rekap PDF' };
  }

  // 1. Beranda Publik
  function renderBeranda(root) {
    const state = window.AppStore.getState();
    const user = window.AppStore.getCurrentUser();
    const primaryCta = getPrimaryCTA(user);
    const publicReports = state.reports.filter(r => !r.archived);
    const total = publicReports.length;
    const selesai = publicReports.filter(r => r.status === 'Selesai' || r.status === 'Ditutup').length;
    const penanganan = publicReports.filter(r => r.status === 'Dalam penanganan' || r.status === 'Terjadwal').length;
    const pctDone = total ? Math.round((selesai / total) * 100) : 0;
    const recent = publicReports.slice(0, 4);

    root.innerHTML = `
      <section class="hero-section">
        <div class="container">
          <div class="grid-12 items-center">
            <div class="col-7">
              <span class="role-pill hero-pill mb-4">Layanan Resmi Pemerintah Kabupaten Lampung Selatan</span>
              <h1 class="display-hero mb-4">Laporkan &amp; Pantau Perbaikan Infrastruktur Daerah</h1>
              <p class="body-lg hero-subtitle mb-6" style="max-width:600px;">
                Sampaikan pengaduan kerusakan jalan, jembatan, drainase, penerangan jalan, dan fasilitas umum di Kabupaten Lampung Selatan secara terstruktur, transparan, dan terpantau hingga selesai.
              </p>
              <div class="flex flex-wrap gap-3 mb-6">
                <a href="${primaryCta.href}" class="btn btn-accent btn-lg">${primaryCta.label}</a>
                <a href="#/peta" class="btn hero-btn-outline btn-lg">Lihat Peta Lengkap</a>
              </div>
              <form id="hero-track-form" class="hero-quick-track">
                <input id="hero-track-input" type="text" placeholder="Lacak cepat: LS-2026-000101" aria-label="Nomor laporan untuk dilacak" />
                <button type="submit" class="btn btn-primary">Lacak</button>
              </form>
            </div>
            <div class="col-5">
              <div class="card">
                <div class="flex justify-between items-center mb-4">
                  <div class="title-lg">Rekapitulasi Layanan</div>
                  <span class="badge" style="background:var(--color-primary-container);color:var(--color-primary);">17 Kecamatan</span>
                </div>
                <div class="grid-12 mb-4" style="gap:16px;">
                  <div class="col-6 card card-compact" style="background:var(--color-surface-container);">
                    <div class="metric-value">${total}</div>
                    <div class="metric-label">Total Laporan Masuk</div>
                  </div>
                  <div class="col-6 card card-compact" style="background:var(--status-done-bg);">
                    <div class="metric-value" style="color:var(--status-done-fg);">${selesai}</div>
                    <div class="metric-label" style="color:var(--status-done-fg);">Tindak Lanjut Selesai</div>
                  </div>
                </div>
                <div class="card card-compact mb-4" style="background:var(--color-bg);">
                  <div class="flex justify-between body-sm mb-1">
                    <span class="label-md">Tingkat Penyelesaian</span>
                    <span class="mono">${pctDone}%</span>
                  </div>
                  <div style="height:8px;background:var(--color-surface-high);border-radius:999px;overflow:hidden;">
                    <div style="height:100%;width:${pctDone}%;background:var(--color-secondary);border-radius:999px;"></div>
                  </div>
                </div>
                <div class="card card-compact" style="background:var(--color-primary-container);">
                  <div class="flex justify-between items-center gap-2">
                    <div>
                      <div class="metric-value" style="color:var(--color-primary);font-size:26px;line-height:32px;">${penanganan}</div>
                      <div class="metric-label" style="color:var(--color-primary);">Sedang Dijadwalkan / Ditangani</div>
                    </div>
                    <a href="#/peta" class="btn btn-primary btn-sm">Lihat Peta</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section-sm">
        <div class="container">
          <div class="flex justify-between items-end flex-wrap gap-3 mb-6">
            <div>
              <h2 class="headline-md mb-1">Kategori Infrastruktur yang Dilayani</h2>
              <p class="body-md text-muted" style="margin:0;">Klik kategori untuk melihat sebaran laporan pada peta wilayah.</p>
            </div>
            <a href="#/peta" class="btn btn-outline btn-sm">Semua Kategori</a>
          </div>
          <div class="grid-12">
            ${state.categories.filter(c => c.active).map(cat => {
              const catCount = publicReports.filter(r => r.categoryId === cat.id).length;
              return `
                <a href="#/peta?cat=${cat.id}" class="col-4 card card-interactive" style="height:100%;text-decoration:none;color:inherit;display:flex;flex-direction:column;justify-content:space-between;">
                  <div>
                    <div class="flex justify-between items-start gap-2 mb-3">
                      <div class="cat-icon-box" style="background:${cat.color}18;color:${cat.color};">
                        <span class="cat-dot" style="background:${cat.color};width:14px;height:14px;"></span>
                      </div>
                      <span class="badge badge-cat mono">${catCount} laporan</span>
                    </div>
                    <h3 class="title-md mb-2">${escapeHTML(cat.name)}</h3>
                    <p class="body-sm text-muted" style="margin:0;">${escapeHTML(cat.description)}</p>
                  </div>
                  <div class="label-md mt-4" style="color:var(--color-primary);">Lihat di Peta &rarr;</div>
                </a>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <section class="section-sm" style="background:var(--color-surface);border-top:1px solid var(--color-outline);border-bottom:1px solid var(--color-outline);">
        <div class="container">
          <div class="mb-6">
            <h2 class="headline-md mb-2">Alur Penanganan Pengaduan</h2>
            <p class="body-md text-muted">Setiap laporan melewati tahapan verifikasi dan dokumentasi yang transparan.</p>
          </div>
          <div class="grid-12">
            ${[
              { n: '1', t: 'Kirim Laporan', d: 'Pelapor mengisi kategori, uraian, foto, dan titik lokasi di Lampung Selatan.' },
              { n: '2', t: 'Verifikasi Admin', d: 'Admin memeriksa kelengkapan data dan menentukan kelayakan tindak lanjut.' },
              { n: '3', t: 'Pemeriksaan Lapangan', d: 'Petugas lapangan meninjau lokasi, mengambil koordinat, dan mencatat kondisi.' },
              { n: '4', t: 'Penanganan & Selesai', d: 'Perbaikan dilaksanakan dan progres diperbarui hingga dinyatakan selesai.' }
            ].map(step => `
              <div class="col-3">
                <div class="card card-compact" style="height:100%;background:var(--color-bg);">
                  <div class="step-num mb-3" style="background:var(--color-primary);color:#fff;">${step.n}</div>
                  <h3 class="title-md mb-2">${step.t}</h3>
                  <p class="body-sm text-muted" style="margin:0;">${step.d}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section-sm">
        <div class="container">
          <div class="grid-12">
            <div class="col-7">
              <div class="flex justify-between items-center mb-4">
                <h2 class="headline-sm">Cuplikan Peta Sebaran</h2>
                <a href="#/peta" class="btn btn-outline btn-sm">Lihat Peta Lengkap</a>
              </div>
              <div id="home-map-preview"></div>
            </div>
            <div class="col-5">
              <div class="flex justify-between items-center mb-4">
                <h2 class="headline-sm">Laporan Terbaru</h2>
                <a href="#/lacak" class="btn btn-ghost btn-sm">Lacak Nomor</a>
              </div>
              <div class="flex flex-col gap-3">
                ${recent.map(r => `
                  <div class="card card-compact">
                    <div class="flex justify-between items-center mb-2 gap-2">
                      <span class="mono">${escapeHTML(r.reportNumber)}</span>
                      ${renderStatusBadge(r.status)}
                    </div>
                    <div class="title-md mb-2">${escapeHTML(r.title)}</div>
                    <div class="flex justify-between items-center body-sm text-muted">
                      <span>${escapeHTML(r.publicArea)}</span>
                      <span>${window.AppStore.formatDateID(r.submittedAt)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="section-sm">
        <div class="container">
          <div class="cta-banner">
            <div>
              <h2 class="headline-sm mb-2" style="color:#FFFFFF;">Temukan Kerusakan Infrastruktur di Sekitar Anda?</h2>
              <p class="body-md" style="color:#E2E8F0;margin:0;max-width:600px;">Sampaikan laporan disertai foto dan titik lokasi agar segera ditindaklanjuti oleh petugas Kabupaten Lampung Selatan.</p>
            </div>
            <div class="flex flex-wrap gap-3">
              <a href="${primaryCta.href}" class="btn btn-accent btn-lg">${primaryCta.label}</a>
              <a href="#/panduan" class="btn hero-btn-outline btn-lg">Baca Panduan</a>
            </div>
          </div>
        </div>
      </section>
    `;

    const quickTrackForm = document.getElementById('hero-track-form');
    if (quickTrackForm) {
      quickTrackForm.onsubmit = (e) => {
        e.preventDefault();
        const val = document.getElementById('hero-track-input').value.trim();
        window.location.hash = val ? `#/lacak?nomor=${encodeURIComponent(val)}` : '#/lacak';
      };
    }

    mountInteractiveMap(document.getElementById('home-map-preview'), {
      reports: publicReports,
      compact: true,
      onSelectReport: (rep) => {
        window.location.hash = `#/lacak?nomor=${encodeURIComponent(rep.reportNumber)}`;
      }
    });
  }

  // 2. Panduan Pengaduan
  function renderPanduan(root) {
    const { STATUSES } = window.AppData;
    root.innerHTML = `
      <div class="container section-sm">
        <div class="mb-6">
          <h1 class="headline-lg mb-2">Panduan Pengaduan Masyarakat</h1>
          <p class="body-lg text-muted">Informasi lengkap mengenai tata cara pelaporan, arti status, syarat foto, dan perlindungan privasi.</p>
        </div>

        <div class="grid-12">
          <div class="col-4">
            <div class="card" style="position:sticky;top:88px;">
              <h2 class="title-lg mb-3">Daftar Isi Panduan</h2>
              <div class="flex flex-col gap-2">
                <a href="#/panduan" class="nav-link active" data-scroll="cara-lapor">1. Cara Membuat Laporan</a>
                <a href="#/panduan" class="nav-link" data-scroll="arti-status">2. Arti Status Laporan</a>
                <a href="#/panduan" class="nav-link" data-scroll="syarat-foto">3. Syarat Foto &amp; Lokasi</a>
                <a href="#/panduan" class="nav-link" data-scroll="privasi-kontak">4. Privasi &amp; Kontak Bantuan</a>
              </div>
            </div>
          </div>
          <div class="col-8 flex flex-col gap-6">
            <div id="cara-lapor" class="card">
              <h2 class="headline-sm mb-3">1. Cara Membuat Laporan</h2>
              <ol class="body-md" style="padding-left:20px;margin:0;display:flex;flex-direction:column;gap:8px;">
                <li>Masuk atau daftar sebagai akun Pelapor melalui menu <strong>Masuk / Daftar</strong>.</li>
                <li>Klik tombol <strong>Buat Laporan</strong> untuk membuka formulir 4 langkah.</li>
                <li>Isi informasi kerusakan secara spesifik (judul singkat, kategori, dan uraian kondisi).</li>
                <li>Tentukan kecamatan, lokasi umum yang mudah dikenali, serta koordinat GPS atau pin peta.</li>
                <li>Unggah minimal satu foto kerusakan yang jelas, lalu tinjau ringkasan sebelum mengirim.</li>
                <li>Simpan nomor laporan (<span class="mono">LS-YYYY-NNNNNN</span>) untuk memantau perkembangan.</li>
              </ol>
            </div>

            <div id="arti-status" class="card">
              <h2 class="headline-sm mb-3">2. Arti Status Laporan</h2>
              <div class="flex flex-col gap-3">
                ${Object.entries(STATUSES).map(([name, cfg]) => `
                  <div class="flex items-center justify-between gap-4" style="padding:10px 0;border-bottom:1px solid var(--color-outline);">
                    <div>${renderStatusBadge(name)}</div>
                    <div class="body-sm text-muted" style="flex:1;text-align:right;">${escapeHTML(cfg.desc)}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div id="syarat-foto" class="card">
              <h2 class="headline-sm mb-3">3. Syarat Foto &amp; Akurasi Lokasi</h2>
              <ul class="body-md" style="padding-left:20px;margin:0;display:flex;flex-direction:column;gap:8px;">
                <li>Format foto yang didukung: <strong>JPG, JPEG, atau PNG</strong> dengan ukuran maksimal <strong>5 MB</strong> per foto.</li>
                <li>Ambil foto pada kondisi cahaya cukup dan tampilkan objek kerusakan serta lingkungan sekitarnya.</li>
                <li>Jika izin GPS perangkat tidak tersedia atau ditolak, Anda tetap dapat mengetik lokasi manual dan memilih titik langsung pada peta.</li>
              </ul>
            </div>

            <div id="privasi-kontak" class="card">
              <h2 class="headline-sm mb-3">4. Privasi &amp; Kontak Bantuan</h2>
              <p class="body-md">Sistem menjaga privasi pelapor. <strong>Nama lengkap pelapor dan alamat rumah pribadi tidak pernah ditampilkan pada Peta Publik maupun halaman Lacak Laporan</strong>.</p>
              <div class="alert alert-info mt-4">
                <div>
                  <strong>Pusat Bantuan Layanan Pengaduan</strong><br>
                  Dinas Pekerjaan Umum &amp; Penataan Ruang Kab. Lampung Selatan<br>
                  Email: layanan-infrastruktur@lampungselatankab.go.id (Simulasi) | Jam Operasional: Senin–Jumat, 08.00–16.00 WIB
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-scroll]').forEach(link => {
      link.onclick = (e) => {
        e.preventDefault();
        const target = document.getElementById(link.getAttribute('data-scroll'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
  }

  // 3. Peta Laporan Publik
  function renderPetaPublik(root, queryParams) {
    const state = window.AppStore.getState();
    const primaryCta = getPrimaryCTA(window.AppStore.getCurrentUser());
    let filterCat = (queryParams && queryParams.get('cat')) || '';
    let filterDist = '';
    let filterStatus = '';
    let searchText = '';

    root.innerHTML = `
      <div class="container section-sm">
        <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
          <div>
            <h1 class="headline-lg mb-1">Peta Laporan Publik</h1>
            <p class="body-md text-muted">Sebaran laporan kerusakan infrastruktur di Kabupaten Lampung Selatan (data identitas pelapor dirahasiakan).</p>
          </div>
          <a href="${primaryCta.href}" class="btn btn-primary">${primaryCta.label}</a>
        </div>

        <div class="card mb-6">
          <div class="grid-12">
            <div class="col-3">
              <label class="form-label" for="peta-search">Cari Lokasi / Judul</label>
              <input id="peta-search" type="text" class="form-control" placeholder="Contoh: Kalianda, Jl. Kesuma..." />
            </div>
            <div class="col-3">
              <label class="form-label" for="peta-cat">Filter Kategori</label>
              <select id="peta-cat" class="form-control">
                <option value="">Semua Kategori</option>
                ${state.categories.map(c => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${escapeHTML(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="col-3">
              <label class="form-label" for="peta-dist">Filter Kecamatan</label>
              <select id="peta-dist" class="form-control">
                <option value="">Semua Kecamatan</option>
                ${state.districts.map(d => `<option value="${d.id}">${escapeHTML(d.name)}</option>`).join('')}
              </select>
            </div>
            <div class="col-3">
              <label class="form-label" for="peta-status">Filter Status</label>
              <select id="peta-status" class="form-control">
                <option value="">Semua Status</option>
                ${Object.keys(window.AppData.STATUSES).map(s => `<option value="${s}">${escapeHTML(s)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="grid-12">
          <div class="col-8">
            <div id="public-map-box"></div>
            <div class="card card-compact mt-4">
              <div class="label-md mb-2">Legenda Kategori Infrastruktur</div>
              <div class="flex flex-wrap gap-3">
                ${state.categories.map(c => `
                  <div class="flex items-center gap-2 body-sm">
                    <span class="cat-dot" style="background:${c.color};width:10px;height:10px;"></span>
                    <span>${escapeHTML(c.name)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="col-4">
            <div class="card" style="height:100%;">
              <h2 class="title-lg mb-3">Daftar Titik Laporan (<span id="peta-count">0</span>)</h2>
              <div id="peta-list" class="flex flex-col gap-3" style="max-height:460px;overflow-y:auto;"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    function updateView() {
      const filtered = state.reports.filter(r => {
        if (r.archived) return false;
        if (filterCat && r.categoryId !== filterCat) return false;
        if (filterDist && r.districtId !== filterDist) return false;
        if (filterStatus && r.status !== filterStatus) return false;
        if (searchText) {
          const q = searchText.toLowerCase();
          const match = r.title.toLowerCase().includes(q) || r.publicArea.toLowerCase().includes(q) || r.reportNumber.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });

      document.getElementById('peta-count').textContent = filtered.length;

      mountInteractiveMap(document.getElementById('public-map-box'), {
        reports: filtered,
        onSelectReport: (rep) => {
          window.location.hash = `#/lacak?nomor=${encodeURIComponent(rep.reportNumber)}`;
        }
      });

      const listEl = document.getElementById('peta-list');
      if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state" style="padding:24px;">
            <div class="title-md mb-2">Tidak Ada Laporan Ditemukan</div>
            <p class="body-sm text-muted mb-3">Coba ubah kata kunci pencarian atau reset filter kategori dan kecamatan.</p>
            <button type="button" class="btn btn-outline btn-sm" id="peta-reset-btn">Reset Filter</button>
          </div>
        `;
        document.getElementById('peta-reset-btn').onclick = () => {
          filterCat = ''; filterDist = ''; filterStatus = ''; searchText = '';
          document.getElementById('peta-search').value = '';
          document.getElementById('peta-cat').value = '';
          document.getElementById('peta-dist').value = '';
          document.getElementById('peta-status').value = '';
          updateView();
        };
      } else {
        listEl.innerHTML = filtered.map(r => `
          <div class="card card-compact" style="background:var(--color-bg);">
            <div class="flex justify-between items-center mb-1">
              <span class="mono">${escapeHTML(r.reportNumber)}</span>
              ${renderCategoryBadge(r.categoryId)}
            </div>
            <div class="label-lg mb-1">${escapeHTML(r.title)}</div>
            <div class="body-sm text-muted mb-2">${escapeHTML(r.publicArea)}</div>
            <div class="flex justify-between items-center">
              ${renderStatusBadge(r.status)}
              <a href="#/lacak?nomor=${encodeURIComponent(r.reportNumber)}" class="btn btn-ghost btn-sm">Lacak</a>
            </div>
          </div>
        `).join('');
      }
    }

    document.getElementById('peta-search').oninput = (e) => { searchText = e.target.value.trim(); updateView(); };
    document.getElementById('peta-cat').onchange = (e) => { filterCat = e.target.value; updateView(); };
    document.getElementById('peta-dist').onchange = (e) => { filterDist = e.target.value; updateView(); };
    document.getElementById('peta-status').onchange = (e) => { filterStatus = e.target.value; updateView(); };
    updateView();
  }

  // 4. Lacak Status Laporan
  function renderLacak(root, queryParams) {
    const state = window.AppStore.getState();
    const initialNomor = queryParams.get('nomor') || '';

    root.innerHTML = `
      <div class="container section-sm" style="max-width:900px;">
        <div class="mb-6">
          <h1 class="headline-lg mb-2">Lacak Status Laporan</h1>
          <p class="body-md text-muted">Masukkan nomor laporan Anda (contoh: <span class="mono">LS-2026-000101</span>) untuk melihat perkembangan tindak lanjut.</p>
        </div>

        <div class="card mb-6">
          <form id="lacak-form" class="flex flex-wrap gap-3 items-end">
            <div class="form-group" style="flex:1;min-width:240px;margin-bottom:0;">
              <label class="form-label" for="lacak-input">Nomor Laporan</label>
              <input id="lacak-input" type="text" class="form-control mono" placeholder="LS-2026-000101" value="${escapeHTML(initialNomor)}" />
            </div>
            <button type="submit" class="btn btn-primary">Lacak Laporan</button>
          </form>
          <div class="flex flex-wrap gap-2 mt-3 body-sm text-muted">
            <span>Contoh cepat:</span>
            <button type="button" class="btn btn-ghost btn-sm lacak-sample" data-num="LS-2026-000101">LS-2026-000101</button>
            <button type="button" class="btn btn-ghost btn-sm lacak-sample" data-num="LS-2026-000102">LS-2026-000102</button>
            <button type="button" class="btn btn-ghost btn-sm lacak-sample" data-num="LS-2026-000105">LS-2026-000105</button>
          </div>
        </div>

        <div id="lacak-result"></div>
      </div>
    `;

    function searchReport(nomor) {
      const resEl = document.getElementById('lacak-result');
      const cleaned = nomor.trim().toUpperCase();
      if (!cleaned) {
        resEl.innerHTML = `
          <div class="alert alert-info">Silakan masukkan nomor laporan dengan format <span class="mono">LS-YYYY-NNNNNN</span> lalu klik <strong>Lacak Laporan</strong>.</div>
        `;
        return;
      }

      const rep = state.reports.find(r => r.reportNumber.toUpperCase() === cleaned);
      if (!rep) {
        resEl.innerHTML = `
          <div class="empty-state">
            <h2 class="title-lg mb-2">Nomor Laporan Tidak Ditemukan</h2>
            <p class="body-md text-muted mb-4">Laporan dengan nomor <span class="mono">${escapeHTML(cleaned)}</span> tidak ditemukan dalam sistem. Periksa kembali penulisan nomor laporan Anda.</p>
            <a href="#/peta" class="btn btn-outline">Lihat Peta Laporan</a>
          </div>
        `;
        return;
      }

      const history = state.history.filter(h => h.reportId === rep.id);
      const dist = window.AppStore.getDistrict(rep.districtId);

      resEl.innerHTML = `
        <div class="card mb-6">
          <div class="flex justify-between items-start flex-wrap gap-3 mb-4">
            <div>
              <div class="mono text-muted mb-1">${escapeHTML(rep.reportNumber)}</div>
              <h2 class="headline-sm">${escapeHTML(rep.title)}</h2>
            </div>
            ${renderStatusBadge(rep.status)}
          </div>
          <div class="flex flex-wrap gap-2 mb-4">
            ${renderCategoryBadge(rep.categoryId)}
            <span class="badge badge-cat">Kec. ${escapeHTML(dist.name)}</span>
            <span class="badge badge-cat">Dikirim: ${window.AppStore.formatDateID(rep.submittedAt)}</span>
          </div>
          <p class="body-md mb-3">${escapeHTML(rep.description)}</p>
          <div class="body-sm text-muted">
            <strong>Area Publik:</strong> ${escapeHTML(rep.publicArea)}
            ${rep.lat && rep.lng ? ` &bull; <span class="mono">${rep.lat}, ${rep.lng}</span>` : ''}
          </div>
          <div class="alert alert-info mt-4">
            Data identitas pelapor dan alamat rumah pribadi disembunyikan pada halaman pelacakan publik untuk menjaga privasi.
          </div>
        </div>

        <div class="card">
          <h3 class="title-lg mb-4">Riwayat Tindak Lanjut</h3>
          <div class="timeline">
            ${history.map(h => `
              <div class="timeline-item">
                <span class="timeline-dot"></span>
                <div class="flex justify-between items-center flex-wrap gap-2 mb-1">
                  ${renderStatusBadge(h.newStatus)}
                  <span class="body-sm text-muted">${window.AppStore.formatDateTimeID(h.createdAt)}</span>
                </div>
                <div class="body-md">${escapeHTML(h.reason)}</div>
                <div class="body-sm text-muted">Oleh: ${escapeHTML(h.actorName)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    document.getElementById('lacak-form').onsubmit = (e) => {
      e.preventDefault();
      searchReport(document.getElementById('lacak-input').value);
    };
    root.querySelectorAll('.lacak-sample').forEach(btn => {
      btn.onclick = () => {
        const num = btn.getAttribute('data-num');
        document.getElementById('lacak-input').value = num;
        searchReport(num);
      };
    });

    searchReport(initialNomor);
  }

  // 5. Masuk, Daftar, & Lupa Kata Sandi (Split Layout Profesional)
  function renderAuth(root, mode = 'masuk') {
    root.innerHTML = `
      <div class="auth-backdrop">
        <div class="container" style="max-width:960px;">
          <div class="auth-split">
            <div class="auth-brand-panel">
              <div>
                <div class="flex items-center gap-3 mb-6">
                  <img src="assets/logo-lampung-selatan.webp" alt="Logo Kabupaten Lampung Selatan" style="width:48px;height:48px;object-fit:contain;background:#fff;border-radius:10px;padding:4px;" />
                  <div>
                    <div class="title-md" style="color:#FFFFFF;">Pemerintah Kabupaten Lampung Selatan</div>
                    <div class="body-sm" style="color:#CBD5E1;">Sistem Monitoring Infrastruktur Daerah</div>
                  </div>
                </div>
                <h2 class="headline-sm mb-3" style="color:#FFFFFF;">Layanan Pengaduan &amp; Pemantauan Infrastruktur Terpadu</h2>
                <p class="body-sm" style="color:#CBD5E1;margin:0;">
                  Masuk untuk menyampaikan laporan kerusakan, memantau tindak lanjut petugas lapangan, atau mengelola operasional verifikasi daerah.
                </p>

                <div class="auth-feature-list">
                  <div class="auth-feature-item">
                    <span class="auth-feature-dot">✓</span>
                    <span>Nomor pelacakan resmi (<span class="mono" style="color:#FDE68A;">LS-YYYY-NNNNNN</span>) dan riwayat status real-time.</span>
                  </div>
                  <div class="auth-feature-item">
                    <span class="auth-feature-dot">✓</span>
                    <span>Pemetaan titik lokasi terintegrasi Google Maps untuk 17 kecamatan.</span>
                  </div>
                  <div class="auth-feature-item">
                    <span class="auth-feature-dot">✓</span>
                    <span>Perlindungan privasi pelapor &amp; kontrol akses berbasis peran (RBAC).</span>
                  </div>
                </div>
              </div>

              <div class="body-sm" style="color:#94A3B8;border-top:1px solid rgba(255,255,255,0.14);padding-top:14px;">
                Dinas Pekerjaan Umum &amp; Penataan Ruang &bull; Kab. Lampung Selatan
              </div>
            </div>

            <div class="auth-form-panel">
              <div class="mb-4">
                <h1 class="headline-md">${mode === 'masuk' ? 'Masuk ke Akun' : mode === 'daftar' ? 'Daftar Akun Pelapor' : 'Atur Ulang Kata Sandi'}</h1>
                <p class="body-sm text-muted mt-1">
                  ${mode === 'masuk' ? 'Gunakan email dan kata sandi terdaftar Anda.' : mode === 'daftar' ? 'Lengkapi data diri untuk membuat akun pelapor.' : 'Masukkan email terdaftar untuk menerima tautan pemulihan.'}
                </p>
              </div>

              <div class="tabs">
                <a href="#/masuk" class="tab-btn ${mode === 'masuk' ? 'active' : ''}">Masuk</a>
                <a href="#/daftar" class="tab-btn ${mode === 'daftar' ? 'active' : ''}">Daftar</a>
                <a href="#/lupa-sandi" class="tab-btn ${mode === 'lupa-sandi' ? 'active' : ''}">Lupa Sandi</a>
              </div>

              <div id="auth-error" class="alert alert-error mb-4" style="display:none;"></div>
              <div id="auth-success" class="alert alert-success mb-4" style="display:none;"></div>

              ${mode === 'masuk' ? `
                <form id="login-form" novalidate>
                  <div class="form-group">
                    <label class="form-label" for="login-email">Alamat Email <span class="required">*</span></label>
                    <input id="login-email" type="email" class="form-control" placeholder="nama@email.com" autocomplete="email" required />
                  </div>
                  <div class="form-group">
                    <div class="flex justify-between items-center">
                      <label class="form-label" for="login-pass">Kata Sandi <span class="required">*</span></label>
                      <a href="#/lupa-sandi" class="label-sm" style="color:var(--color-primary);text-decoration:none;">Lupa kata sandi?</a>
                    </div>
                    <div class="input-group">
                      <input id="login-pass" type="password" class="form-control" placeholder="Masukkan kata sandi" autocomplete="current-password" required />
                      <button type="button" class="input-group-btn toggle-pass" data-target="login-pass" aria-label="Tampilkan kata sandi">${ICONS.eye}</button>
                    </div>
                  </div>
                  <div class="flex items-center justify-between mb-4">
                    <label class="flex items-center gap-2 body-sm" style="cursor:pointer;">
                      <input type="checkbox" id="remember-me" checked />
                      <span>Ingat sesi saya di peramban ini</span>
                    </label>
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg w-full">Masuk Sekarang</button>
                </form>

                <div class="mt-6" style="border-top:1px solid var(--color-outline);padding-top:14px;">
                  <details>
                    <summary class="label-sm text-muted" style="cursor:pointer;user-select:none;">Akses Cepat Pengujian Internal (5 Peran)</summary>
                    <div class="flex flex-wrap gap-2 mt-3">
                      <button type="button" class="btn btn-outline btn-sm demo-role-btn" data-role="pelapor">Pelapor</button>
                      <button type="button" class="btn btn-outline btn-sm demo-role-btn" data-role="admin">Admin</button>
                      <button type="button" class="btn btn-outline btn-sm demo-role-btn" data-role="petugas">Petugas</button>
                      <button type="button" class="btn btn-outline btn-sm demo-role-btn" data-role="pengawas">Pengawas</button>
                      <button type="button" class="btn btn-outline btn-sm demo-role-btn" data-role="pimpinan">Pimpinan</button>
                    </div>
                  </details>
                </div>
              ` : mode === 'daftar' ? `
                <form id="register-form" novalidate>
                  <div class="form-group">
                    <label class="form-label" for="reg-name">Nama Lengkap <span class="required">*</span></label>
                    <input id="reg-name" type="text" class="form-control" placeholder="Nama lengkap sesuai identitas" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="reg-email">Alamat Email <span class="required">*</span></label>
                    <input id="reg-email" type="email" class="form-control" placeholder="nama@email.com" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="reg-phone">Nomor Telepon / WhatsApp <span class="required">*</span></label>
                    <input id="reg-phone" type="tel" class="form-control" placeholder="0812xxxxxxxx" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="reg-pass">Kata Sandi <span class="required">*</span></label>
                    <div class="input-group">
                      <input id="reg-pass" type="password" class="form-control" placeholder="Minimal 8 karakter" required />
                      <button type="button" class="input-group-btn toggle-pass" data-target="reg-pass" aria-label="Tampilkan kata sandi">${ICONS.eye}</button>
                    </div>
                    <span class="form-hint">Minimal 8 karakter kombinasi huruf dan angka.</span>
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg w-full">Buat Akun Pelapor</button>
                </form>
              ` : `
                <form id="forgot-form" novalidate>
                  <div class="form-group">
                    <label class="form-label" for="forgot-email">Email Terdaftar <span class="required">*</span></label>
                    <input id="forgot-email" type="email" class="form-control" placeholder="nama@email.com" required />
                  </div>
                  <button type="submit" class="btn btn-primary btn-lg w-full">Kirim Tautan Atur Ulang</button>
                </form>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('.toggle-pass').forEach(btn => {
      btn.onclick = () => {
        const inp = document.getElementById(btn.getAttribute('data-target'));
        const isPass = inp.type === 'password';
        inp.type = isPass ? 'text' : 'password';
        btn.innerHTML = isPass ? ICONS.eyeOff : ICONS.eye;
      };
    });

    function redirectByRole(role) {
      if (role === 'admin') window.location.hash = '#/admin/dashboard';
      else if (role === 'petugas') window.location.hash = '#/petugas/dashboard';
      else if (role === 'pengawas') window.location.hash = '#/pengawas/dashboard';
      else if (role === 'pimpinan') window.location.hash = '#/pimpinan/dashboard';
      else window.location.hash = '#/pelapor/dashboard';
    }

    if (mode === 'masuk') {
      document.getElementById('login-form').onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const pass = document.getElementById('login-pass').value;
        const errBox = document.getElementById('auth-error');
        if (!email || !pass) {
          errBox.textContent = 'Email dan kata sandi wajib diisi.';
          errBox.style.display = 'flex';
          return;
        }
        const res = window.AppStore.login(email, pass);
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.style.display = 'flex';
          return;
        }
        showToast(`Selamat datang, ${res.user.fullName}`, 'success');
        redirectByRole(res.user.role);
      };

      root.querySelectorAll('.demo-role-btn').forEach(btn => {
        btn.onclick = () => {
          const u = window.AppStore.loginByRole(btn.getAttribute('data-role'));
          if (u) {
            showToast(`Masuk simulasi sebagai ${u.fullName}`, 'success');
            redirectByRole(u.role);
          }
        };
      });
    } else if (mode === 'daftar') {
      document.getElementById('register-form').onsubmit = (e) => {
        e.preventDefault();
        const fullName = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const phone = document.getElementById('reg-phone').value.trim();
        const password = document.getElementById('reg-pass').value;
        const errBox = document.getElementById('auth-error');

        if (!fullName || !email || !phone || password.length < 8) {
          errBox.textContent = 'Lengkapi seluruh data dan pastikan kata sandi minimal 8 karakter.';
          errBox.style.display = 'flex';
          return;
        }
        const res = window.AppStore.register({ fullName, email, phone, password });
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.style.display = 'flex';
          return;
        }
        showToast('Pendaftaran berhasil! Anda telah masuk.', 'success');
        redirectByRole(res.user.role);
      };
    } else {
      document.getElementById('forgot-form').onsubmit = (e) => {
        e.preventDefault();
        const email = document.getElementById('forgot-email').value.trim();
        const errBox = document.getElementById('auth-error');
        const okBox = document.getElementById('auth-success');
        if (!email || !email.includes('@')) {
          errBox.textContent = 'Masukkan alamat email yang valid.';
          errBox.style.display = 'flex';
          okBox.style.display = 'none';
          return;
        }
        errBox.style.display = 'none';
        okBox.textContent = `Simulasi: Jika email ${email} terdaftar, instruksi atur ulang kata sandi telah dikirimkan.`;
        okBox.style.display = 'flex';
      };
    }
  }

  // 6. Halaman Status Sistem (403, 404, 500, Sesi Berakhir)
  function renderStatusSistem(root, type = '404') {
    const map = {
      '403': {
        code: '403',
        title: 'Akses Ditolak',
        desc: 'Peran akun Anda tidak memiliki izin untuk membuka halaman atau melakukan tindakan ini.',
        actions: `<a href="#/beranda" class="btn btn-primary">Kembali ke Beranda</a><a href="#/masuk" class="btn btn-outline">Ganti Akun</a>`
      },
      '404': {
        code: '404',
        title: 'Halaman Tidak Ditemukan',
        desc: 'Tautan atau halaman yang Anda tuju tidak tersedia atau telah dipindahkan.',
        actions: `<a href="#/beranda" class="btn btn-primary">Kembali ke Beranda</a><a href="#/lacak" class="btn btn-outline">Lacak Laporan</a>`
      },
      '500': {
        code: '500',
        title: 'Terjadi Gangguan Sistem',
        desc: 'Sistem mengalami kendala sementara saat memproses permintaan Anda. Silakan muat ulang halaman.',
        actions: `<button type="button" class="btn btn-primary" onclick="window.location.reload()">Muat Ulang</button><a href="#/beranda" class="btn btn-outline">Kembali ke Beranda</a>`
      },
      'sesi-berakhir': {
        code: 'Sesi Berakhir',
        title: 'Sesi Masuk Anda Telah Berakhir',
        desc: 'Demi keamanan akun, silakan masuk kembali untuk melanjutkan aktivitas.',
        actions: `<a href="#/masuk" class="btn btn-primary">Masuk Kembali</a><a href="#/beranda" class="btn btn-outline">Beranda Publik</a>`
      }
    };
    const cfg = map[type] || map['404'];
    root.innerHTML = `
      <div class="container section-lg" style="max-width:620px;text-align:center;">
        <div class="card">
          <div class="role-pill mb-3">${escapeHTML(cfg.code)}</div>
          <h1 class="headline-md mb-3">${escapeHTML(cfg.title)}</h1>
          <p class="body-lg text-muted mb-6">${escapeHTML(cfg.desc)}</p>
          <div class="flex justify-center flex-wrap gap-3">${cfg.actions}</div>
        </div>
      </div>
    `;
  }

  return {
    renderBeranda,
    renderPanduan,
    renderPetaPublik,
    renderLacak,
    renderAuth,
    renderStatusSistem
  };
})();
