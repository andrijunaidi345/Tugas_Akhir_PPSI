/* ==========================================================================
   Halaman Area Petugas Lapangan (6D) & Pimpinan/Pengawas (6E)
   18. Dashboard Petugas Lapangan
   19. Form Verifikasi Lapangan Mobile
   20. Dashboard Pimpinan/Pengawas (Read-only)
   21. Cetak Dokumen Rekap Resmi & Laporan PDF
   ========================================================================== */

window.PetugasPimpinanPages = (() => {
  const { escapeHTML, renderStatusBadge, renderCategoryBadge, showToast, mountInteractiveMap } = window.AppUI;

  // 18. Dashboard Petugas Lapangan
  function renderPetugasDashboard(root) {
    const user = window.AppStore.getCurrentUser();
    const state = window.AppStore.getState();
    const myTasks = state.reports.filter(r => r.assignedTo === user.id && !r.archived);
    const activeTasks = myTasks.filter(r => r.status !== 'Selesai' && r.status !== 'Ditutup');

    root.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <h1 class="headline-md mb-1">Tugas Petugas Lapangan</h1>
          <p class="body-md text-muted">Daftar pemeriksaan lokasi dan tindak lanjut yang ditugaskan kepada ${escapeHTML(user.fullName)}.</p>
        </div>
        <a href="#/petugas/verifikasi" class="btn btn-primary">Buka Form Verifikasi Mobile</a>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-4 card metric-card">
          <div class="metric-label">Tugas Aktif</div>
          <div class="metric-value" style="color:var(--color-primary);">${activeTasks.length}</div>
          <div class="metric-context">Menunggu pemeriksaan / penanganan</div>
        </div>
        <div class="col-4 card metric-card">
          <div class="metric-label">Total Tugas</div>
          <div class="metric-value">${myTasks.length}</div>
          <div class="metric-context">Seluruh penugasan</div>
        </div>
        <div class="col-4 card metric-card">
          <div class="metric-label">Selesai Ditangani</div>
          <div class="metric-value" style="color:var(--status-done-fg);">${myTasks.filter(r => r.status === 'Selesai').length}</div>
          <div class="metric-context">Telah rampung</div>
        </div>
      </div>

      <div class="grid-12">
        <div class="col-7">
          <h2 class="title-lg mb-3">Daftar Tugas Lapangan</h2>
          ${myTasks.length === 0 ? `
            <div class="empty-state">
              <div class="title-md mb-1">Belum Ada Penugasan</div>
              <p class="body-sm text-muted">Saat ini belum ada laporan yang ditugaskan kepada Anda.</p>
            </div>
          ` : `
            <div class="flex flex-col gap-3">
              ${myTasks.map(r => {
                const dist = window.AppStore.getDistrict(r.districtId);
                return `
                  <div class="card card-compact">
                    <div class="flex justify-between items-center mb-2 gap-2">
                      <span class="mono">${escapeHTML(r.reportNumber)}</span>
                      ${renderStatusBadge(r.status)}
                    </div>
                    <h3 class="title-md mb-1">${escapeHTML(r.title)}</h3>
                    <div class="body-sm text-muted mb-2">
                      ${escapeHTML(r.publicArea)} &bull; Kec. ${escapeHTML(dist.name)}<br>
                      Tenggat: <strong>${r.dueDate ? window.AppStore.formatDateID(r.dueDate) : 'Belum ditentukan'}</strong>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <a href="#/petugas/verifikasi/${r.id}" class="btn btn-primary btn-sm">Isi Verifikasi Lapangan</a>
                      ${r.lat && r.lng ? `<a href="https://maps.google.com/?q=${r.lat},${r.lng}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Navigasi Peta</a>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
        <div class="col-5">
          <h2 class="title-lg mb-3">Rute &amp; Sebaran Tugas</h2>
          <div id="petugas-map"></div>
        </div>
      </div>
    `;

    mountInteractiveMap(document.getElementById('petugas-map'), {
      reports: myTasks,
      compact: true,
      onSelectReport: (rep) => {
        window.location.hash = `#/petugas/verifikasi/${rep.id}`;
      }
    });
  }

  // 19. Form Verifikasi Lapangan Mobile
  function renderFormVerifikasi(root, reportId) {
    const user = window.AppStore.getCurrentUser();
    const state = window.AppStore.getState();
    const myTasks = state.reports.filter(r => r.assignedTo === user.id || user.role === 'admin');
    const selected = reportId ? state.reports.find(r => r.id === reportId) : myTasks[0];

    let pickedLat = selected?.lat || -5.7365;
    let pickedLng = selected?.lng || 105.5968;
    let uploadedPhoto = null;
    let mode = 'verifikasi';

    function renderFormView() {
    root.innerHTML = `
      <div style="max-width:560px;margin:0 auto;">
        <div class="mb-4">
          <a href="#/petugas/dashboard" class="btn btn-ghost btn-sm">&larr; Kembali ke Tugas Saya</a>
        </div>

        <div class="card">
          <span class="role-pill mb-2">Mode Lapangan Mobile</span>
          <h1 class="headline-sm mb-1">Verifikasi &amp; Progres Lapangan</h1>
          <p class="body-sm text-muted mb-4">Dirancang untuk penggunaan satu tangan di lokasi pemeriksaan.</p>

          <div class="tabs">
            <button type="button" class="tab-btn ${mode === 'verifikasi' ? 'active' : ''}" data-pt-tab="verifikasi">Verifikasi Awal</button>
            <button type="button" class="tab-btn ${mode === 'progres' ? 'active' : ''}" data-pt-tab="progres">Catat Progres</button>
          </div>

          ${myTasks.length === 0 ? `
            <div class="empty-state">Tidak ada tugas laporan yang tersedia.</div>
          ` : mode === 'progres' ? `
            <form id="petugas-followup-form">
              <div class="form-group">
                <label class="form-label" for="pf-report">Pilih Laporan Tugas <span class="required">*</span></label>
                <select id="pf-report" class="form-control">
                  ${myTasks.map(t => `<option value="${t.id}" ${selected && selected.id === t.id ? 'selected' : ''}>${t.reportNumber} — ${escapeHTML(t.title.slice(0, 42))}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="pf-date">Tanggal Tindakan <span class="required">*</span></label>
                <input id="pf-date" type="date" class="form-control" value="2026-12-13" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="pf-status">Perbarui Status</label>
                <select id="pf-status" class="form-control">
                  <option value="Dalam penanganan">Dalam penanganan</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="pf-desc">Uraian Progres Pekerjaan <span class="required">*</span></label>
                <textarea id="pf-desc" class="form-control" placeholder="Jelaskan progres perbaikan di lokasi..." required></textarea>
              </div>
              <div class="form-group">
                <label class="form-label" for="pf-obstacle">Kendala Lapangan (Opsional)</label>
                <input id="pf-obstacle" type="text" class="form-control" placeholder="Misal: Hujan, akses sempit, dll." />
              </div>
              <div class="form-group">
                <label class="form-label" for="pf-photo">Foto Progres (Opsional)</label>
                <input id="pf-photo" type="file" accept="image/jpeg,image/png" class="form-control" />
              </div>
              <button type="submit" class="btn btn-primary btn-lg w-full">Simpan Progres Tindak Lanjut</button>
            </form>
          ` : `
            <form id="verif-form">
              <div class="form-group">
                <label class="form-label" for="vf-report">Pilih Laporan Tugas <span class="required">*</span></label>
                <select id="vf-report" class="form-control">
                  ${myTasks.map(t => `<option value="${t.id}" ${selected && selected.id === t.id ? 'selected' : ''}>${t.reportNumber} — ${escapeHTML(t.title.slice(0, 42))}</option>`).join('')}
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="vf-date">Tanggal Pemeriksaan <span class="required">*</span></label>
                <input id="vf-date" type="date" class="form-control" value="2026-12-13" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="vf-result">Hasil Verifikasi <span class="required">*</span></label>
                <select id="vf-result" class="form-control" required>
                  <option value="Kerusakan Terkonfirmasi (Prioritas Tinggi)">Kerusakan Terkonfirmasi (Prioritas Tinggi)</option>
                  <option value="Kerusakan Terkonfirmasi (Prioritas Sedang)">Kerusakan Terkonfirmasi (Prioritas Sedang)</option>
                  <option value="Kerusakan Ringan / Pemeliharaan Berkala">Kerusakan Ringan / Pemeliharaan Berkala</option>
                  <option value="Tidak Ditemukan / Sudah Ditangani">Tidak Ditemukan / Sudah Ditangani</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="vf-notes">Catatan Kondisi Aktual <span class="required">*</span></label>
                <textarea id="vf-notes" class="form-control" placeholder="Catat dimensi kerusakan, kondisi sekitar, dan kendala lapangan..." required></textarea>
              </div>

              <div class="form-group">
                <label class="form-label" for="vf-rec">Rekomendasi Tindak Lanjut <span class="required">*</span></label>
                <input id="vf-rec" type="text" class="form-control" placeholder="Contoh: Penambalan hotmix 4 m2" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="vf-status">Perbarui Status Laporan</label>
                <select id="vf-status" class="form-control">
                  <option value="Dalam penanganan">Dalam penanganan</option>
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              <div class="card card-compact mb-4" style="background:var(--color-bg);">
                <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
                  <span class="label-lg">Koordinat Lokasi</span>
                  <button type="button" class="btn btn-secondary btn-sm" id="vf-gps-btn">Ambil GPS Sekarang</button>
                </div>
                <div class="grid-12" style="gap:8px;">
                  <div class="col-6">
                    <input id="vf-lat" type="number" step="0.00001" class="form-control mono" value="${pickedLat}" aria-label="Latitude" />
                  </div>
                  <div class="col-6">
                    <input id="vf-lng" type="number" step="0.00001" class="form-control mono" value="${pickedLng}" aria-label="Longitude" />
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="vf-photo">Bukti Foto Pemeriksaan (Opsional)</label>
                <input id="vf-photo" type="file" accept="image/jpeg,image/png" class="form-control" />
              </div>

              <button type="submit" class="btn btn-primary btn-lg w-full">Simpan Hasil Verifikasi</button>
            </form>
          `}
        </div>
      </div>
    `;

    const selEl = document.getElementById('vf-report');
    if (selEl) {
      selEl.onchange = (e) => {
        window.location.hash = `#/petugas/verifikasi/${e.target.value}`;
      };
    }

    const gpsBtn = document.getElementById('vf-gps-btn');
    if (gpsBtn) {
      gpsBtn.onclick = () => {
        if (!navigator.geolocation) {
          showToast('GPS tidak tersedia di peramban ini. Masukkan koordinat manual.', 'error');
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            document.getElementById('vf-lat').value = pos.coords.latitude.toFixed(5);
            document.getElementById('vf-lng').value = pos.coords.longitude.toFixed(5);
            showToast('Koordinat GPS lapangan diperbarui.', 'success');
          },
          () => showToast('Izin GPS ditolak. Gunakan input manual.', 'error'),
          { timeout: 6000 }
        );
      };
    }

    const photoInput = document.getElementById('vf-photo');
    if (photoInput) {
      photoInput.onchange = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) {
          showToast('Ukuran foto melebihi 5 MB.', 'error');
          e.target.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = () => { uploadedPhoto = reader.result; };
        reader.readAsDataURL(f);
      };
    }

    const form = document.getElementById('verif-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const res = window.AppStore.submitFieldVerification({
          reportId: document.getElementById('vf-report').value,
          inspectionDate: document.getElementById('vf-date').value,
          result: document.getElementById('vf-result').value,
          conditionNotes: document.getElementById('vf-notes').value.trim(),
          recommendation: document.getElementById('vf-rec').value.trim(),
          newStatus: document.getElementById('vf-status').value,
          photo: uploadedPhoto,
          lat: document.getElementById('vf-lat').value,
          lng: document.getElementById('vf-lng').value
        });
        if (res.ok) {
          showToast('Hasil verifikasi lapangan berhasil disimpan.', 'success');
          window.location.hash = '#/petugas/dashboard';
        } else {
          showToast(res.error, 'error');
        }
      };
    }

    root.querySelectorAll('[data-pt-tab]').forEach(b => {
      b.onclick = () => { mode = b.getAttribute('data-pt-tab'); uploadedPhoto = null; renderFormView(); };
    });

    const pfPhoto = document.getElementById('pf-photo');
    if (pfPhoto) {
      pfPhoto.onchange = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => { uploadedPhoto = reader.result; };
        reader.readAsDataURL(f);
      };
    }

    const pfForm = document.getElementById('petugas-followup-form');
    if (pfForm) {
      pfForm.onsubmit = (e) => {
        e.preventDefault();
        const res = window.AppStore.addFollowUpAction({
          reportId: document.getElementById('pf-report').value,
          actionDate: document.getElementById('pf-date').value,
          status: document.getElementById('pf-status').value,
          description: document.getElementById('pf-desc').value,
          obstacle: document.getElementById('pf-obstacle').value,
          photo: uploadedPhoto
        });
        if (res.ok) {
          showToast('Progres tindak lanjut berhasil disimpan.', 'success');
          window.location.hash = '#/petugas/dashboard';
        } else {
          showToast(res.error, 'error');
        }
      };
    }
    }

    renderFormView();
  }

  // 20a. Dashboard Pengawas (Read-Only Pengawasan Operasional & SLA)
  function renderPengawasDashboard(root) {
    const state = window.AppStore.getState();
    const reports = state.reports.filter(r => !r.archived);
    const active = reports.filter(r => !['Selesai', 'Ditutup', 'Ditolak'].includes(r.status));
    const delayed14 = active.filter(r => window.AppStore.daysSince(r.submittedAt) > 14);
    const unassigned = active.filter(r => !r.assignedTo && r.status !== 'Menunggu verifikasi');
    const officers = state.users.filter(u => u.role === 'petugas' && u.active);

    root.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <span class="role-pill mb-2">Pengawas Operasional (Hanya Baca)</span>
          <h1 class="headline-md mb-1">Dashboard Pengawasan &amp; Kepatuhan SLA</h1>
          <p class="body-md text-muted">Pantau kepatuhan waktu penanganan, beban tugas petugas, dan laporan tertunda.</p>
        </div>
        <a href="#/pengawas/sla" class="btn btn-primary">Pantau SLA &amp; Tertunda</a>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-3 card metric-card">
          <div class="metric-label">Laporan Aktif Dipantau</div>
          <div class="metric-value">${active.length}</div>
          <div class="metric-context">Belum selesai / ditutup</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Melewati SLA (&gt; 14 Hari)</div>
          <div class="metric-value" style="color:var(--color-error);">${delayed14.length}</div>
          <div class="metric-context">Butuh eskalasi pengawasan</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Belum Ada Petugas</div>
          <div class="metric-value" style="color:var(--status-pending-fg);">${unassigned.length}</div>
          <div class="metric-context">Lolos verifikasi tanpa petugas</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Aktivitas Audit Tercatat</div>
          <div class="metric-value">${state.auditLogs.length}</div>
          <div class="metric-context">Log perubahan sistem</div>
        </div>
      </div>

      <div class="grid-12">
        <div class="col-6 card">
          <h2 class="title-lg mb-4">Beban Tugas Petugas Lapangan</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Petugas</th><th>Tugas Aktif</th><th>Selesai</th></tr></thead>
              <tbody>
                ${officers.map(o => {
                  const mine = reports.filter(r => r.assignedTo === o.id);
                  const actCount = mine.filter(r => !['Selesai', 'Ditutup'].includes(r.status)).length;
                  const doneCount = mine.filter(r => r.status === 'Selesai' || r.status === 'Ditutup').length;
                  return `
                    <tr>
                      <td class="label-lg">${escapeHTML(o.fullName)}</td>
                      <td class="mono">${actCount}</td>
                      <td class="mono">${doneCount}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-6 card">
          <div class="card-header">
            <h2 class="title-lg">Laporan Tertunda &gt; 14 Hari</h2>
            <a href="#/pengawas/sla" class="btn btn-ghost btn-sm">Lihat Semua</a>
          </div>
          ${delayed14.length === 0 ? `<p class="body-sm text-muted">Tidak ada laporan tertunda lebih dari 14 hari.</p>` : `
            <div class="flex flex-col gap-3">
              ${delayed14.map(r => `
                <div class="card card-compact" style="background:var(--color-bg);">
                  <div class="flex justify-between items-center mb-1">
                    <span class="mono">${escapeHTML(r.reportNumber)}</span>
                    <span class="badge" style="background:#FEE2E2;color:#991B1B;">${window.AppStore.daysSince(r.submittedAt)} hari</span>
                  </div>
                  <div class="label-lg mb-1">${escapeHTML(r.title)}</div>
                  <div class="flex justify-between items-center body-sm text-muted">
                    <span>Kec. ${escapeHTML(window.AppStore.getDistrict(r.districtId).name)}</span>
                    ${renderStatusBadge(r.status)}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }

  // 20b. Pemantauan SLA & Laporan Tertunda (Pengawas Read-Only)
  function renderPengawasSLA(root) {
    const state = window.AppStore.getState();
    let filterMode = 'all';

    function renderView() {
      const active = state.reports.filter(r => !r.archived && !['Selesai', 'Ditutup', 'Ditolak'].includes(r.status));
      const list = filterMode === 'delayed'
        ? active.filter(r => window.AppStore.daysSince(r.submittedAt) > 14)
        : active;

      root.innerHTML = `
        <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
          <div>
            <span class="role-pill mb-2">Hanya Baca (Read-Only)</span>
            <h1 class="headline-md mb-1">Pemantauan SLA &amp; Laporan Tertunda</h1>
            <p class="body-md text-muted">Daftar seluruh laporan aktif beserta durasi waktu berjalan sejak dikirim.</p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn btn-sm ${filterMode === 'all' ? 'btn-primary' : 'btn-outline'}" id="sla-all">Semua Aktif (${active.length})</button>
            <button type="button" class="btn btn-sm ${filterMode === 'delayed' ? 'btn-danger' : 'btn-outline'}" id="sla-delayed">Tertunda &gt; 14 Hari</button>
          </div>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Nomor</th><th>Judul &amp; Kecamatan</th><th>Status</th><th>Petugas</th><th>Usia Laporan</th></tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `<tr><td colspan="5" class="text-muted">Tidak ada laporan pada filter ini.</td></tr>` : list.map(r => {
                  const days = window.AppStore.daysSince(r.submittedAt);
                  const off = r.assignedTo ? window.AppStore.getUser(r.assignedTo) : null;
                  return `
                    <tr>
                      <td class="mono">${escapeHTML(r.reportNumber)}</td>
                      <td>
                        <div class="label-lg">${escapeHTML(r.title)}</div>
                        <div class="body-sm text-muted">Kec. ${escapeHTML(window.AppStore.getDistrict(r.districtId).name)}</div>
                      </td>
                      <td>${renderStatusBadge(r.status)}</td>
                      <td class="body-sm">${off ? escapeHTML(off.fullName) : '<span class="text-muted">Belum ditugaskan</span>'}</td>
                      <td><span class="badge" style="background:${days > 14 ? '#FEE2E2' : '#FEF3C7'};color:${days > 14 ? '#991B1B' : '#92400E'};">${days} hari</span></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById('sla-all').onclick = () => { filterMode = 'all'; renderView(); };
      document.getElementById('sla-delayed').onclick = () => { filterMode = 'delayed'; renderView(); };
    }

    renderView();
  }

  // 20c. Pantau Audit Aktivitas (Pengawas Read-Only)
  function renderPengawasAudit(root) {
    const state = window.AppStore.getState();
    root.innerHTML = `
      <div class="mb-6">
        <span class="role-pill mb-2">Hanya Baca (Read-Only)</span>
        <h1 class="headline-md mb-1">Pantau Audit Aktivitas Sistem</h1>
        <p class="body-md text-muted">Jejak perubahan status, penugasan, dan verifikasi lapangan oleh admin dan petugas.</p>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Waktu</th><th>Aktor &amp; Peran</th><th>Aksi</th><th>Objek</th><th>Keterangan</th></tr></thead>
            <tbody>
              ${state.auditLogs.map(a => `
                <tr>
                  <td class="body-sm">${window.AppStore.formatDateTimeID(a.createdAt)}</td>
                  <td><div class="label-md">${escapeHTML(a.actorName)}</div><div class="label-sm text-muted">${escapeHTML(a.role)}</div></td>
                  <td class="mono">${escapeHTML(a.action)}</td>
                  <td class="mono">${escapeHTML(a.entityId)}</td>
                  <td class="body-sm text-muted">${escapeHTML(a.detail)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 20. Dashboard Pimpinan (Eksekutif Read-only)
  function renderPimpinanDashboard(root) {
    const state = window.AppStore.getState();
    const reports = state.reports.filter(r => !r.archived);
    const selesai = reports.filter(r => r.status === 'Selesai' || r.status === 'Ditutup').length;
    const delayed14 = reports.filter(r => !['Selesai', 'Ditutup', 'Ditolak'].includes(r.status) && window.AppStore.daysSince(r.submittedAt) > 14);

    const catStats = state.categories.map(c => ({
      ...c,
      count: reports.filter(r => r.categoryId === c.id).length
    }));
    const maxCat = Math.max(1, ...catStats.map(c => c.count));

    const distCounts = state.districts.map(d => ({
      ...d,
      count: reports.filter(r => r.districtId === d.id).length
    })).filter(d => d.count > 0).sort((a, b) => b.count - a.count);

    root.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <span class="role-pill mb-2">Mode Hanya Baca (Read-Only)</span>
          <h1 class="headline-md mb-1">Dashboard Pimpinan &amp; Pengawas</h1>
          <p class="body-md text-muted">Ringkasan kinerja penanganan infrastruktur Kabupaten Lampung Selatan.</p>
        </div>
        <a href="#/pimpinan/cetak-rekap" class="btn btn-primary">Cetak Rekap Resmi PDF</a>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-3 card metric-card">
          <div class="metric-label">Total Pengaduan</div>
          <div class="metric-value">${reports.length}</div>
          <div class="metric-context">Akumulasi data simulasi</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Tingkat Penyelesaian</div>
          <div class="metric-value" style="color:var(--status-done-fg);">${reports.length ? Math.round((selesai / reports.length) * 100) : 0}%</div>
          <div class="metric-context">${selesai} laporan selesai</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Tertunda &gt; 14 Hari</div>
          <div class="metric-value" style="color:var(--color-error);">${delayed14.length}</div>
          <div class="metric-context">Perlu perhatian pengawasan</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Kecamatan Terdampak</div>
          <div class="metric-value">${distCounts.length}</div>
          <div class="metric-context">Dari ${state.districts.length} kecamatan</div>
        </div>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-6 card">
          <h2 class="title-lg mb-4">Distribusi Kategori Infrastruktur</h2>
          <div class="flex flex-col gap-3">
            ${catStats.map(c => `
              <div>
                <div class="flex justify-between body-sm mb-1">
                  <span class="label-md">${escapeHTML(c.name)}</span>
                  <span class="mono">${c.count}</span>
                </div>
                <div style="height:10px;background:var(--color-surface-container);border-radius:999px;overflow:hidden;">
                  <div style="height:100%;width:${Math.round((c.count / maxCat) * 100)}%;background:${c.color};border-radius:999px;"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="col-6 card">
          <h2 class="title-lg mb-4">Kecamatan dengan Pengaduan Tertinggi</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Kecamatan</th><th>Jumlah Laporan</th></tr></thead>
              <tbody>
                ${distCounts.slice(0, 6).map(d => `
                  <tr>
                    <td class="label-lg">${escapeHTML(d.name)}</td>
                    <td class="mono">${d.count}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="title-lg mb-4">Laporan Tertunda Lebih dari 14 Hari</h2>
        ${delayed14.length === 0 ? `<p class="body-sm text-muted">Tidak ada laporan yang tertunda lebih dari 14 hari.</p>` : `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Nomor</th><th>Judul &amp; Kecamatan</th><th>Kategori</th><th>Status</th><th>Lama Tertunda</th></tr>
              </thead>
              <tbody>
                ${delayed14.map(r => `
                  <tr>
                    <td class="mono">${escapeHTML(r.reportNumber)}</td>
                    <td>
                      <div class="label-lg">${escapeHTML(r.title)}</div>
                      <div class="body-sm text-muted">Kec. ${escapeHTML(window.AppStore.getDistrict(r.districtId).name)}</div>
                    </td>
                    <td>${renderCategoryBadge(r.categoryId)}</td>
                    <td>${renderStatusBadge(r.status)}</td>
                    <td><span class="badge" style="background:#FEE2E2;color:#991B1B;">${window.AppStore.daysSince(r.submittedAt)} hari</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  // 21. Cetak Dokumen Rekap Resmi & Laporan PDF
  function renderCetakRekap(root) {
    const state = window.AppStore.getState();
    let selectedDist = '';
    let selectedPeriod = 'Desember 2026';

    function renderDoc() {
      const filtered = state.reports.filter(r => !r.archived && (!selectedDist || r.districtId === selectedDist));
      const distName = selectedDist ? window.AppStore.getDistrict(selectedDist).name : 'Seluruh Kecamatan';

      const byCat = state.categories.map(c => ({
        name: c.name,
        total: filtered.filter(r => r.categoryId === c.id).length,
        selesai: filtered.filter(r => r.categoryId === c.id && (r.status === 'Selesai' || r.status === 'Ditutup')).length
      }));

      const byDist = state.districts.filter(d => !selectedDist || d.id === selectedDist).map(d => ({
        name: d.name,
        total: filtered.filter(r => r.districtId === d.id).length,
        proses: filtered.filter(r => r.districtId === d.id && ['Menunggu verifikasi', 'Perlu informasi', 'Terverifikasi', 'Terjadwal', 'Dalam penanganan'].includes(r.status)).length,
        selesai: filtered.filter(r => r.districtId === d.id && (r.status === 'Selesai' || r.status === 'Ditutup')).length
      })).filter(d => d.total > 0);

      root.innerHTML = `
        <div class="no-print mb-6">
          <div class="flex justify-between items-center flex-wrap gap-4 mb-4">
            <div>
              <h1 class="headline-md mb-1">Cetak Dokumen Rekap Resmi &amp; PDF</h1>
              <p class="body-md text-muted">Atur periode dan wilayah, periksa pratinjau dokumen resmi, lalu cetak sebagai PDF.</p>
            </div>
            <button type="button" class="btn btn-primary" id="btn-print-pdf">Cetak / Simpan PDF</button>
          </div>

          <div class="card card-compact">
            <div class="grid-12">
              <div class="col-6">
                <label class="form-label" for="pdf-period">Periode Laporan</label>
                <select id="pdf-period" class="form-control">
                  <option value="Desember 2026" ${selectedPeriod === 'Desember 2026' ? 'selected' : ''}>Desember 2026</option>
                  <option value="Triwulan IV 2026" ${selectedPeriod === 'Triwulan IV 2026' ? 'selected' : ''}>Triwulan IV 2026</option>
                  <option value="Tahun 2026" ${selectedPeriod === 'Tahun 2026' ? 'selected' : ''}>Tahun 2026</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label" for="pdf-dist">Wilayah / Kecamatan</label>
                <select id="pdf-dist" class="form-control">
                  <option value="">Seluruh Kecamatan</option>
                  ${state.districts.map(d => `<option value="${d.id}" ${selectedDist === d.id ? 'selected' : ''}>${escapeHTML(d.name)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="official-doc">
          <div class="official-kop">
            <div class="flex items-center justify-center gap-4" style="justify-content:center;">
              <img src="assets/logo-lampung-selatan.webp" alt="Logo Kabupaten Lampung Selatan" style="width:60px;height:60px;object-fit:contain;" />
              <div style="text-align:center;">
                <div style="font-size:13px;font-weight:700;letter-spacing:0.06em;">PEMERINTAH KABUPATEN LAMPUNG SELATAN</div>
                <div style="font-size:18px;font-weight:800;font-family:var(--font-display);margin:4px 0;">DINAS PEKERJAAN UMUM DAN PENATAAN RUANG</div>
                <div class="body-sm text-muted">Jl. Indra Bangsawan No. 1, Kalianda, Kabupaten Lampung Selatan &bull; Dokumen Rekapitulasi Simulasi</div>
              </div>
            </div>
          </div>

          <div style="text-align:center;margin-bottom:24px;">
            <h2 class="title-lg">LAPORAN REKAPITULASI PENGADUAN KERUSAKAN INFRASTRUKTUR</h2>
            <div class="body-sm text-muted">Periode: ${escapeHTML(selectedPeriod)} &bull; Wilayah: ${escapeHTML(distName)} &bull; Tanggal Cetak: 13 Des 2026</div>
          </div>

          <h3 class="title-md mb-2">1. Ringkasan Eksekutif</h3>
          <p class="body-md mb-4">
            Selama periode <strong>${escapeHTML(selectedPeriod)}</strong> pada wilayah <strong>${escapeHTML(distName)}</strong>, tercatat sebanyak <strong>${filtered.length}</strong> laporan kerusakan infrastruktur. Sebanyak <strong>${filtered.filter(r => r.status === 'Selesai' || r.status === 'Ditutup').length}</strong> laporan telah selesai ditangani.
          </p>

          <h3 class="title-md mb-2">2. Rekapitulasi per Kecamatan</h3>
          <div class="table-wrap mb-6">
            <table class="data-table">
              <thead><tr><th>Kecamatan</th><th>Total Laporan</th><th>Dalam Proses</th><th>Selesai</th></tr></thead>
              <tbody>
                ${byDist.length === 0 ? `<tr><td colspan="4" class="text-muted">Tidak ada data pada filter ini.</td></tr>` : byDist.map(d => `
                  <tr>
                    <td>${escapeHTML(d.name)}</td>
                    <td class="mono">${d.total}</td>
                    <td class="mono">${d.proses}</td>
                    <td class="mono">${d.selesai}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <h3 class="title-md mb-2">3. Distribusi Kategori Infrastruktur</h3>
          <div class="table-wrap mb-6">
            <table class="data-table">
              <thead><tr><th>Kategori</th><th>Total Laporan</th><th>Selesai</th></tr></thead>
              <tbody>
                ${byCat.map(c => `
                  <tr>
                    <td>${escapeHTML(c.name)}</td>
                    <td class="mono">${c.total}</td>
                    <td class="mono">${c.selesai}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="flex justify-end mt-6">
            <div style="text-align:center;min-width:240px;">
              <div class="body-sm">Kalianda, 13 Des 2026</div>
              <div class="body-sm mb-6">Mengetahui, Pimpinan / Pengawas</div>
              <div style="height:48px;"></div>
              <div class="label-lg" style="text-decoration:underline;">Drs. Hendra Wijaya, M.M.</div>
              <div class="body-sm text-muted">NIP. 19750412 200003 1 002 (Simulasi)</div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('pdf-period').onchange = (e) => { selectedPeriod = e.target.value; renderDoc(); };
      document.getElementById('pdf-dist').onchange = (e) => { selectedDist = e.target.value; renderDoc(); };
      document.getElementById('btn-print-pdf').onclick = () => window.print();
    }

    renderDoc();
  }

  return {
    renderPetugasDashboard,
    renderFormVerifikasi,
    renderPengawasDashboard,
    renderPengawasSLA,
    renderPengawasAudit,
    renderPimpinanDashboard,
    renderCetakRekap
  };
})();
