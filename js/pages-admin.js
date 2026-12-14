/* ==========================================================================
   Halaman Area Admin (6 Halaman sesuai SKILL.md Bagian 6C)
   12. Dashboard Admin
   13. Daftar Laporan Admin
   14. Detail Laporan & Pemeriksaan Admin
   15. Penugasan Petugas
   16. Master Data (Kategori, Kecamatan, Pengguna)
   17. Rekap Laporan & Audit Log
   ========================================================================== */

window.AdminPages = (() => {
  const { escapeHTML, renderStatusBadge, renderCategoryBadge, showToast, showConfirmModal, renderPagination } = window.AppUI;

  // 12. Dashboard Admin
  function renderDashboard(root) {
    const state = window.AppStore.getState();
    const reports = state.reports.filter(r => !r.archived);
    const pending = reports.filter(r => r.status === 'Menunggu verifikasi');
    const inProgress = reports.filter(r => ['Terverifikasi', 'Terjadwal', 'Dalam penanganan'].includes(r.status));
    const done = reports.filter(r => r.status === 'Selesai' || r.status === 'Ditutup');

    // SLA: Menunggu verifikasi terlama
    const oldestPending = [...pending].sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));

    // Distribusi kategori
    const catStats = state.categories.map(c => ({
      ...c,
      count: reports.filter(r => r.categoryId === c.id).length
    }));
    const maxCat = Math.max(1, ...catStats.map(c => c.count));

    // Tren bulanan (simulasi 4 bulan terakhir berdasarkan data + konteks)
    const months = [
      { label: 'Sep 2026', count: 6 },
      { label: 'Okt 2026', count: 9 },
      { label: 'Nov 2026', count: reports.filter(r => r.submittedAt.startsWith('2026-11')).length + 4 },
      { label: 'Des 2026', count: reports.filter(r => r.submittedAt.startsWith('2026-12')).length }
    ];
    const maxMonth = Math.max(1, ...months.map(m => m.count));

    root.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <h1 class="headline-md mb-1">Dashboard Operasional Admin</h1>
          <p class="body-md text-muted">Ringkasan pengaduan, pemantauan SLA verifikasi, dan distribusi kategori.</p>
        </div>
        <div class="flex gap-2">
          <a href="#/admin/penugasan" class="btn btn-outline">Penugasan Petugas</a>
          <a href="#/admin/laporan" class="btn btn-primary">Kelola Laporan</a>
        </div>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-3 card metric-card">
          <div class="metric-label">Total Laporan Aktif</div>
          <div class="metric-value">${reports.length}</div>
          <div class="metric-context">Data simulasi berjalan</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Menunggu Verifikasi</div>
          <div class="metric-value" style="color:var(--status-pending-fg);">${pending.length}</div>
          <div class="metric-context">Perlu pemeriksaan admin</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Dalam Proses / Jadwal</div>
          <div class="metric-value" style="color:var(--color-primary);">${inProgress.length}</div>
          <div class="metric-context">Sedang ditindaklanjuti</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Selesai / Ditutup</div>
          <div class="metric-value" style="color:var(--status-done-fg);">${done.length}</div>
          <div class="metric-context">Penanganan rampung</div>
        </div>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-6 card">
          <h2 class="title-lg mb-4">Laporan per Kategori</h2>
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
          <h2 class="title-lg mb-4">Tren Laporan Bulanan (Simulasi)</h2>
          <div class="flex items-end justify-between gap-4" style="height:190px;padding-top:16px;">
            ${months.map(m => `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end;">
                <span class="mono mb-1">${m.count}</span>
                <div style="width:100%;max-width:54px;height:${Math.max(12, Math.round((m.count / maxMonth) * 130))}px;background:var(--color-primary);border-radius:6px 6px 0 0;"></div>
                <span class="label-sm text-muted mt-2">${m.label}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="title-lg">Antrean Verifikasi Terlama (Pemantauan SLA)</h2>
            <p class="body-sm text-muted">Prioritaskan pemeriksaan laporan yang sudah menunggu lebih dari 3 hari.</p>
          </div>
          <a href="#/admin/laporan" class="btn btn-outline btn-sm">Lihat Semua</a>
        </div>
        ${oldestPending.length === 0 ? `<p class="body-sm text-muted">Semua laporan telah diperiksa.</p>` : `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nomor</th>
                  <th>Judul &amp; Wilayah</th>
                  <th>Kategori</th>
                  <th>Usia Antrean</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${oldestPending.map(r => {
      const days = window.AppStore.daysSince(r.submittedAt);
      const dist = window.AppStore.getDistrict(r.districtId);
      return `
                    <tr>
                      <td class="mono">${escapeHTML(r.reportNumber)}</td>
                      <td>
                        <div class="label-lg">${escapeHTML(r.title)}</div>
                        <div class="body-sm text-muted">Kec. ${escapeHTML(dist.name)}</div>
                      </td>
                      <td>${renderCategoryBadge(r.categoryId)}</td>
                      <td><span class="badge" style="background:${days > 7 ? '#FEE2E2' : '#FEF3C7'};color:${days > 7 ? '#991B1B' : '#92400E'};">${days} hari</span></td>
                      <td><a href="#/admin/laporan/${r.id}" class="btn btn-primary btn-sm">Periksa</a></td>
                    </tr>
                  `;
    }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  // 13. Daftar Laporan Admin
  function renderDaftarLaporan(root) {
    const state = window.AppStore.getState();
    let activeTab = 'Semua';
    let search = '';
    let filterCat = '';
    let page = 1;
    const pageSize = 6;

    const tabList = ['Semua', 'Menunggu verifikasi', 'Perlu informasi', 'Terverifikasi', 'Terjadwal', 'Dalam penanganan', 'Selesai', 'Ditolak'];

    function renderView() {
      const filtered = state.reports.filter(r => {
        if (activeTab !== 'Semua' && r.status !== activeTab) return false;
        if (filterCat && r.categoryId !== filterCat) return false;
        if (search) {
          const q = search.toLowerCase();
          if (!r.reportNumber.toLowerCase().includes(q) && !r.title.toLowerCase().includes(q) && !r.publicArea.toLowerCase().includes(q)) return false;
        }
        return true;
      });
      const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

      root.innerHTML = `
        <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
          <div>
            <h1 class="headline-md mb-1">Daftar Laporan Admin</h1>
            <p class="body-md text-muted">Kelola, filter, periksa, dan ekspor seluruh laporan pengaduan.</p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn btn-outline" id="admin-quick-export">Ekspor CSV</button>
            <a href="#/admin/penugasan" class="btn btn-primary">Penugasan Petugas</a>
          </div>
        </div>

        <div class="tabs">
          ${tabList.map(t => `<button type="button" class="tab-btn ${activeTab === t ? 'active' : ''}" data-tab="${t}">${t}</button>`).join('')}
        </div>

        <div class="card mb-4">
          <div class="grid-12">
            <div class="col-6">
              <label class="form-label" for="adm-search">Cari Nomor / Judul / Lokasi</label>
              <input id="adm-search" type="text" class="form-control" value="${escapeHTML(search)}" placeholder="Ketik kata kunci..." />
            </div>
            <div class="col-6">
              <label class="form-label" for="adm-cat">Filter Kategori</label>
              <select id="adm-cat" class="form-control">
                <option value="">Semua Kategori</option>
                ${state.categories.map(c => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${escapeHTML(c.name)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">
            <h2 class="title-lg mb-2">Tidak Ada Laporan</h2>
            <p class="body-sm text-muted">Tidak ditemukan laporan yang sesuai dengan tab atau filter saat ini.</p>
          </div>
        ` : `
          <div class="table-wrap table-cards-mobile">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nomor</th>
                  <th>Judul &amp; Kecamatan</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th>Petugas</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${paged.map(r => {
        const dist = window.AppStore.getDistrict(r.districtId);
        const officer = r.assignedTo ? window.AppStore.getUser(r.assignedTo) : null;
        return `
                    <tr>
                      <td data-label="Nomor" class="mono">${escapeHTML(r.reportNumber)}</td>
                      <td data-label="Laporan">
                        <div class="label-lg">${escapeHTML(r.title)}</div>
                        <div class="body-sm text-muted">Kec. ${escapeHTML(dist.name)} ${r.archived ? '(Diarsipkan)' : ''}</div>
                      </td>
                      <td data-label="Kategori">${renderCategoryBadge(r.categoryId)}</td>
                      <td data-label="Status">${renderStatusBadge(r.status)}</td>
                      <td data-label="Petugas" class="body-sm">${officer ? escapeHTML(officer.fullName) : '<span class="text-muted">Belum ditugaskan</span>'}</td>
                      <td data-label="Tanggal" class="body-sm">${window.AppStore.formatDateID(r.submittedAt)}</td>
                      <td><a href="#/admin/laporan/${r.id}" class="btn btn-primary btn-sm">Periksa</a></td>
                    </tr>
                  `;
      }).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination(filtered.length, page, pageSize, 'adm-reports')}
        `}
      `;

      root.querySelectorAll('[data-tab]').forEach(b => {
        b.onclick = () => { activeTab = b.getAttribute('data-tab'); page = 1; renderView(); };
      });
      document.getElementById('adm-search').oninput = (e) => { search = e.target.value; page = 1; renderView(); };
      document.getElementById('adm-cat').onchange = (e) => { filterCat = e.target.value; page = 1; renderView(); };
      root.querySelectorAll('[data-page-action="adm-reports"]').forEach(btn => {
        btn.onclick = () => { page = Number(btn.getAttribute('data-page')); renderView(); };
      });
      document.getElementById('admin-quick-export').onclick = () => {
        downloadCSV(filtered, 'rekap-laporan-lamsel.csv');
        showToast(`Berhasil mengunduh ${filtered.length} baris data CSV (simulasi).`, 'success');
      };
    }

    renderView();
  }

  // 14. Detail Laporan & Pemeriksaan Admin
  function renderDetailPemeriksaan(root, reportId) {
    const state = window.AppStore.getState();
    const rep = state.reports.find(r => r.id === reportId);
    if (!rep) {
      window.PublicPages.renderStatusSistem(root, '404');
      return;
    }

    const reporter = window.AppStore.getUser(rep.reporterId);
    const dist = window.AppStore.getDistrict(rep.districtId);
    const officer = rep.assignedTo ? window.AppStore.getUser(rep.assignedTo) : null;
    const officers = state.users.filter(u => u.role === 'petugas' && u.active);
    const history = state.history.filter(h => h.reportId === rep.id);
    const verifs = state.verifications.filter(v => v.reportId === rep.id);
    const followUps = (state.followUpActions || []).filter(f => f.reportId === rep.id);
    const otherReports = state.reports.filter(r => r.id !== rep.id);

    root.innerHTML = `
      <div class="mb-4 flex justify-between items-center flex-wrap gap-2">
        <a href="#/admin/laporan" class="btn btn-ghost btn-sm">&larr; Kembali ke Daftar Laporan</a>
        <span class="mono text-muted">ID Internal: ${escapeHTML(rep.id)}</span>
      </div>

      <div class="grid-12">
        <div class="col-8 flex flex-col gap-6">
          <div class="card">
            <div class="flex justify-between items-start flex-wrap gap-3 mb-4">
              <div>
                <div class="mono text-muted mb-1">${escapeHTML(rep.reportNumber)}</div>
                <h1 class="headline-sm">${escapeHTML(rep.title)}</h1>
              </div>
              ${renderStatusBadge(rep.status)}
            </div>
            <div class="flex flex-wrap gap-2 mb-4">
              ${renderCategoryBadge(rep.categoryId)}
              <span class="badge badge-cat">Kec. ${escapeHTML(dist.name)}</span>
              ${rep.archived ? `<span class="badge" style="background:#E2E8F0;color:#334155;">Diarsipkan</span>` : ''}
              ${rep.duplicateOf ? `<span class="badge" style="background:#FEF3C7;color:#92400E;">Duplikat dari ${escapeHTML(rep.duplicateOf)}</span>` : ''}
            </div>
            <p class="body-md" style="white-space:pre-line;">${escapeHTML(rep.description)}</p>
            <div class="card card-compact mt-4" style="background:var(--color-bg);">
              <div class="body-sm">
                <strong>Pelapor:</strong> ${reporter ? escapeHTML(reporter.fullName) : '-'} (${reporter ? escapeHTML(reporter.phone) : '-'})<br>
                <strong>Lokasi Publik:</strong> ${escapeHTML(rep.publicArea)}<br>
                <strong>Alamat Privat:</strong> ${escapeHTML(rep.privateAddress || '-')}<br>
                <strong>Koordinat:</strong> <span class="mono">${rep.lat ?? '-'}, ${rep.lng ?? '-'}</span><br>
                <strong>Petugas Ditugaskan:</strong> ${officer ? escapeHTML(officer.fullName) : 'Belum ada'}
              </div>
            </div>
          </div>

          <div class="card">
            <h2 class="title-lg mb-4">Galeri Foto Kerusakan (${rep.photos.length})</h2>
            ${rep.photos.length === 0 ? `<p class="body-sm text-muted">Tidak ada foto terlampir pada laporan ini.</p>` : `
              <div class="grid-12">
                ${rep.photos.map((p, idx) => `
                  <div class="col-6">
                    <button type="button" class="photo-thumb-btn adm-zoom-photo" data-idx="${idx}" title="Klik untuk memperbesar foto">
                      <img src="${p}" alt="Foto laporan ${idx + 1}" style="width:100%;height:190px;object-fit:cover;display:block;" />
                    </button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div class="card">
            <h2 class="title-lg mb-4">Hasil Verifikasi Lapangan (${verifs.length})</h2>
            ${verifs.length === 0 ? `<p class="body-sm text-muted">Belum ada catatan verifikasi dari petugas lapangan.</p>` : `
              <div class="flex flex-col gap-3">
                ${verifs.map(v => {
      const off = window.AppStore.getUser(v.officerId);
      return `
                    <div class="card card-compact" style="background:var(--color-bg);">
                      <div class="flex justify-between items-center mb-1">
                        <span class="label-lg">${escapeHTML(v.result)}</span>
                        <span class="body-sm text-muted">${window.AppStore.formatDateID(v.inspectionDate)}</span>
                      </div>
                      <p class="body-sm mb-1">${escapeHTML(v.conditionNotes)}</p>
                      <div class="body-sm text-muted"><strong>Rekomendasi:</strong> ${escapeHTML(v.recommendation)} &bull; Petugas: ${off ? escapeHTML(off.fullName) : '-'}</div>
                    </div>
                  `;
    }).join('')}
              </div>
            `}
          </div>

          <div class="card">
            <h2 class="title-lg mb-3">Progres &amp; Kendala Tindak Lanjut (${followUps.length})</h2>
            ${followUps.length === 0 ? `<p class="body-sm text-muted mb-4">Belum ada catatan progres tindak lanjut.</p>` : `
              <div class="flex flex-col gap-3 mb-4">
                ${followUps.map(f => `
                  <div class="card card-compact" style="background:var(--color-bg);">
                    <div class="flex justify-between items-center mb-1 gap-2">
                      ${renderStatusBadge(f.status)}
                      <span class="body-sm text-muted">${window.AppStore.formatDateID(f.actionDate)} &bull; ${escapeHTML(f.actorName)}</span>
                    </div>
                    <p class="body-sm mb-1">${escapeHTML(f.description)}</p>
                    ${f.obstacle ? `<div class="body-sm text-error"><strong>Kendala:</strong> ${escapeHTML(f.obstacle)}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            `}
            <form id="adm-followup-form" style="border-top:1px solid var(--color-outline);padding-top:16px;">
              <div class="title-md mb-3">Tambah Catatan Progres Tindak Lanjut</div>
              <div class="grid-12">
                <div class="col-6 form-group">
                  <label class="form-label" for="af-date">Tanggal Tindakan</label>
                  <input id="af-date" type="date" class="form-control" value="2026-12-13" required />
                </div>
                <div class="col-6 form-group">
                  <label class="form-label" for="af-status">Status Terkait</label>
                  <select id="af-status" class="form-control">
                    <option value="Dalam penanganan" ${rep.status === 'Dalam penanganan' ? 'selected' : ''}>Dalam penanganan</option>
                    <option value="Terjadwal" ${rep.status === 'Terjadwal' ? 'selected' : ''}>Terjadwal</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="af-desc">Uraian Tindakan <span class="required">*</span></label>
                <textarea id="af-desc" class="form-control" placeholder="Catat pekerjaan yang dilakukan..." required></textarea>
              </div>
              <div class="form-group">
                <label class="form-label" for="af-obstacle">Kendala Lapangan (Opsional)</label>
                <input id="af-obstacle" type="text" class="form-control" placeholder="Contoh: Cuaca hujan, menunggu material..." />
              </div>
              <button type="submit" class="btn btn-secondary">Simpan Progres Tindak Lanjut</button>
            </form>
          </div>

          <div class="card">
            <h2 class="title-lg mb-4">Riwayat Status</h2>
            <div class="timeline">
              ${history.map(h => `
                <div class="timeline-item">
                  <span class="timeline-dot"></span>
                  <div class="mb-1">${renderStatusBadge(h.newStatus)}</div>
                  <div class="body-sm mb-1">${escapeHTML(h.reason)}</div>
                  <div class="label-sm text-muted">${window.AppStore.formatDateTimeID(h.createdAt)} &bull; ${escapeHTML(h.actorName)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="col-4 flex flex-col gap-6">
          <div class="card">
            <h2 class="title-lg mb-3">Tindakan Pemeriksaan Admin</h2>
            <div class="flex flex-col gap-2">
              <button type="button" class="btn btn-primary w-full" id="act-verify">Terima &amp; Verifikasi</button>
              <button type="button" class="btn btn-outline w-full" id="act-need-info">Minta Informasi Tambahan</button>
              <button type="button" class="btn btn-secondary w-full" id="act-progress">Tandai Dalam Penanganan</button>
              <button type="button" class="btn btn-accent w-full" id="act-done">Tandai Selesai</button>
              <button type="button" class="btn btn-danger w-full" id="act-reject">Tolak Laporan</button>
              <button type="button" class="btn btn-outline w-full" id="act-close">Tutup / Arsipkan Laporan</button>
            </div>
          </div>

          <div class="card">
            <h2 class="title-lg mb-3">Laporkan ke instansi terkait</h2>
            <div class="form-group">
              <label class="form-label" for="quick-officer">Pilih Instansi yang terkait</label>
              <select id="quick-officer" class="form-control">
                <option value="">-- Pilih Instansi --</option>
                ${officers.map(o => `<option value="${o.id}" ${rep.assignedTo === o.id ? 'selected' : ''}>${escapeHTML(o.fullName)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="quick-due">Tenggat Pemeriksaan</label>
              <input id="quick-due" type="date" class="form-control" value="${rep.dueDate || '2026-12-20'}" />
            </div>
            <button type="button" class="btn btn-primary w-full" id="quick-assign-btn">Simpan Penugasan</button>
          </div>

          <div class="card">
            <h2 class="title-lg mb-3">Tautkan Laporan Duplikat</h2>
            <div class="form-group">
              <label class="form-label" for="dup-select">Pilih Laporan Induk</label>
              <select id="dup-select" class="form-control">
                <option value="">-- Tidak Ditautkan --</option>
                ${otherReports.map(o => `<option value="${o.reportNumber}" ${rep.duplicateOf === o.reportNumber ? 'selected' : ''}>${o.reportNumber} — ${escapeHTML(o.title.slice(0, 32))}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-outline w-full" id="dup-save-btn">Simpan Tautan Duplikat</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('act-verify').onclick = () => {
      window.AppStore.updateReportStatus(rep.id, 'Terverifikasi', 'Laporan telah diverifikasi kelengkapannya oleh admin.');
      showToast('Laporan berhasil diverifikasi.', 'success');
      renderDetailPemeriksaan(root, rep.id);
    };

    document.getElementById('act-need-info').onclick = () => {
      showConfirmModal({
        title: 'Minta Informasi Tambahan',
        message: `Kirim permintaan kelengkapan data kepada pelapor untuk laporan ${rep.reportNumber}.`,
        confirmLabel: 'Kirim Permintaan',
        requireReason: true,
        reasonLabel: 'Informasi yang Diminta',
        onConfirm: (reason) => {
          window.AppStore.updateReportStatus(rep.id, 'Perlu informasi', reason);
          showToast('Permintaan informasi dikirim ke pelapor.', 'info');
          renderDetailPemeriksaan(root, rep.id);
        }
      });
    };

    document.getElementById('act-progress').onclick = () => {
      window.AppStore.updateReportStatus(rep.id, 'Dalam penanganan', 'Pekerjaan perbaikan atau tindak lanjut sedang berlangsung.');
      showToast('Status diubah menjadi Dalam penanganan.', 'success');
      renderDetailPemeriksaan(root, rep.id);
    };

    document.getElementById('act-done').onclick = () => {
      showConfirmModal({
        title: 'Tandai Laporan Selesai',
        message: `Anda akan menandai laporan ${rep.reportNumber} sebagai Selesai.`,
        consequences: 'Pelapor akan menerima notifikasi bahwa tindak lanjut telah rampung. Pastikan dokumentasi penyelesaian sudah memadai.',
        confirmLabel: 'Tandai Selesai',
        requireReason: true,
        reasonLabel: 'Catatan Penyelesaian Resmi',
        onConfirm: (reason) => {
          window.AppStore.updateReportStatus(rep.id, 'Selesai', reason);
          showToast('Laporan ditandai Selesai.', 'success');
          renderDetailPemeriksaan(root, rep.id);
        }
      });
    };

    document.getElementById('act-reject').onclick = () => {
      showConfirmModal({
        title: 'Tolak Laporan',
        message: `Anda akan menolak laporan ${rep.reportNumber}.`,
        consequences: 'Laporan yang ditolak tidak akan dilanjutkan ke tahap penugasan. Alasan penolakan wajib diisi dan akan terlihat oleh pelapor.',
        confirmLabel: 'Tolak Laporan',
        danger: true,
        requireReason: true,
        reasonLabel: 'Alasan Penolakan',
        onConfirm: (reason) => {
          window.AppStore.updateReportStatus(rep.id, 'Ditolak', reason);
          showToast('Laporan telah ditolak.', 'info');
          renderDetailPemeriksaan(root, rep.id);
        }
      });
    };

    document.getElementById('act-close').onclick = () => {
      showConfirmModal({
        title: 'Tutup & Arsipkan Laporan',
        message: `Tutup secara administratif dan arsipkan laporan ${rep.reportNumber}?`,
        consequences: 'Laporan yang diarsipkan tidak lagi muncul pada daftar publik aktif.',
        confirmLabel: 'Tutup & Arsipkan',
        danger: true,
        requireReason: true,
        reasonLabel: 'Dasar Penutupan',
        onConfirm: (reason) => {
          window.AppStore.updateReportStatus(rep.id, 'Ditutup', reason, { archived: true });
          showToast('Laporan ditutup dan diarsipkan.', 'info');
          renderDetailPemeriksaan(root, rep.id);
        }
      });
    };

    document.getElementById('quick-assign-btn').onclick = () => {
      const offId = document.getElementById('quick-officer').value;
      const due = document.getElementById('quick-due').value;
      if (!offId) {
        showToast('Pilih Instansi lapangan terlebih dahulu.', 'error');
        return;
      }
      window.AppStore.assignOfficer([rep.id], offId, due, 'Penugasan dari halaman detail pemeriksaan.');
      showToast('Petugas berhasil ditugaskan.', 'success');
      renderDetailPemeriksaan(root, rep.id);
    };

    document.getElementById('dup-save-btn').onclick = () => {
      const dupVal = document.getElementById('dup-select').value || null;
      rep.duplicateOf = dupVal;
      window.AppStore.saveState();
      showToast(dupVal ? `Ditautkan sebagai duplikat dari ${dupVal}.` : 'Tautan duplikat dihapus.', 'success');
      renderDetailPemeriksaan(root, rep.id);
    };

    root.querySelectorAll('.adm-zoom-photo').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-idx'));
        window.AppUI.showPhotoModal(rep.photos[idx], `${rep.reportNumber} — Foto ${idx + 1}`);
      };
    });

    document.getElementById('adm-followup-form').onsubmit = (e) => {
      e.preventDefault();
      const res = window.AppStore.addFollowUpAction({
        reportId: rep.id,
        actionDate: document.getElementById('af-date').value,
        status: document.getElementById('af-status').value,
        description: document.getElementById('af-desc').value,
        obstacle: document.getElementById('af-obstacle').value
      });
      if (res.ok) {
        showToast('Catatan progres tindak lanjut tersimpan.', 'success');
        renderDetailPemeriksaan(root, rep.id);
      } else {
        showToast(res.error, 'error');
      }
    };
  }

  // 15. Penugasan Petugas
  function renderPenugasan(root) {
    const state = window.AppStore.getState();
    const assignable = state.reports.filter(r => !r.archived && r.status !== 'Ditolak' && r.status !== 'Selesai' && r.status !== 'Ditutup');
    const officers = state.users.filter(u => u.role === 'petugas' && u.active);

    root.innerHTML = `
      <div class="mb-6">
        <h1 class="headline-md mb-1">Penugasan Petugas Lapangan</h1>
        <p class="body-md text-muted">Pilih satu atau beberapa laporan untuk ditugaskan kepada petugas lapangan.</p>
      </div>

      <div class="grid-12 mb-6">
        <div class="col-7 card">
          <h2 class="title-lg mb-3">1. Pilih Laporan (${assignable.length} tersedia)</h2>
          <div class="table-wrap" style="max-height:360px;overflow-y:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:36px;">Pilih</th>
                  <th>Nomor &amp; Judul</th>
                  <th>Status</th>
                  <th>Petugas Saat Ini</th>
                </tr>
              </thead>
              <tbody>
                ${assignable.map(r => {
      const off = r.assignedTo ? window.AppStore.getUser(r.assignedTo) : null;
      return `
                    <tr>
                      <td><input type="checkbox" class="assign-chk" value="${r.id}" aria-label="Pilih ${escapeHTML(r.reportNumber)}" /></td>
                      <td>
                        <div class="mono">${escapeHTML(r.reportNumber)}</div>
                        <div class="body-sm">${escapeHTML(r.title)}</div>
                      </td>
                      <td>${renderStatusBadge(r.status)}</td>
                      <td class="body-sm">${off ? escapeHTML(off.fullName) : '<span class="text-muted">-</span>'}</td>
                    </tr>
                  `;
    }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="col-5 card">
          <h2 class="title-lg mb-3">2. Tetapkan Instansi yang terkait &amp; Tenggat</h2>
          <form id="assign-form">
            <div class="form-group">
              <label class="form-label" for="asg-officer">Pilih Instansi yang terkait <span class="required">*</span></label>
              <select id="asg-officer" class="form-control" required>
                <option value="">-- Pilih Instansi --</option>
                ${officers.map(o => `<option value="${o.id}">${escapeHTML(o.fullName)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="asg-due">Tenggat Pemeriksaan</label>
              <input id="asg-due" type="date" class="form-control" value="2026-12-20" />
            </div>
            <div class="form-group">
              <label class="form-label" for="asg-notes">Instruksi Penugasan</label>
              <textarea id="asg-notes" class="form-control" placeholder="Contoh: Cek kondisi drainase dan ambil foto ukuran..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary w-full">Simpan Penugasan</button>
          </form>
        </div>
      </div>

      <div class="card">
        <h2 class="title-lg mb-4">Riwayat Perubahan Penugasan</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Laporan</th>
                <th>Ditugaskan Kepada</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              ${state.assignments.slice(0, 10).map(a => {
      const rep = state.reports.find(r => r.id === a.reportId);
      const off = window.AppStore.getUser(a.assignedTo);
      return `
                  <tr>
                    <td class="body-sm">${window.AppStore.formatDateTimeID(a.assignedAt)}</td>
                    <td class="mono">${rep ? escapeHTML(rep.reportNumber) : '-'}</td>
                    <td>${off ? escapeHTML(off.fullName) : '-'}</td>
                    <td class="body-sm text-muted">${escapeHTML(a.notes)}</td>
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('assign-form').onsubmit = (e) => {
      e.preventDefault();
      const selectedIds = Array.from(root.querySelectorAll('.assign-chk:checked')).map(el => el.value);
      const offId = document.getElementById('asg-officer').value;
      const due = document.getElementById('asg-due').value;
      const notes = document.getElementById('asg-notes').value.trim();

      if (selectedIds.length === 0) {
        showToast('Pilih minimal satu laporan pada daftar di sebelah kiri.', 'error');
        return;
      }
      if (!offId) {
        showToast('Pilih Instansi lapangan yang akan ditugaskan.', 'error');
        return;
      }
      const res = window.AppStore.assignOfficer(selectedIds, offId, due, notes);
      if (res.ok) {
        showToast(`${selectedIds.length} laporan berhasil ditugaskan.`, 'success');
        renderPenugasan(root);
      }
    };
  }

  // 16. Master Data (Kategori, Kecamatan, Pengguna)
  function renderMasterData(root) {
    let tab = 'kategori';

    function renderView() {
      const state = window.AppStore.getState();
      root.innerHTML = `
        <div class="mb-6">
          <h1 class="headline-md mb-1">Master Data Sistem</h1>
          <p class="body-md text-muted">Kelola kategori infrastruktur, daftar kecamatan, dan akun pengguna internal maupun pelapor.</p>
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${tab === 'kategori' ? 'active' : ''}" data-md-tab="kategori">Kategori Infrastruktur (${state.categories.length})</button>
          <button type="button" class="tab-btn ${tab === 'kecamatan' ? 'active' : ''}" data-md-tab="kecamatan">Kecamatan (${state.districts.length})</button>
          <button type="button" class="tab-btn ${tab === 'pengguna' ? 'active' : ''}" data-md-tab="pengguna">Pengguna (${state.users.length})</button>
        </div>

        <div id="md-content"></div>
      `;

      root.querySelectorAll('[data-md-tab]').forEach(b => {
        b.onclick = () => { tab = b.getAttribute('data-md-tab'); renderView(); };
      });

      const content = document.getElementById('md-content');

      if (tab === 'kategori') {
        content.innerHTML = `
          <div class="grid-12">
            <div class="col-4 card">
              <h2 class="title-lg mb-3">Tambah Kategori</h2>
              <form id="add-cat-form">
                <div class="form-group">
                  <label class="form-label" for="cat-name">Nama Kategori</label>
                  <input id="cat-name" type="text" class="form-control" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="cat-desc">Deskripsi</label>
                  <textarea id="cat-desc" class="form-control" required></textarea>
                </div>
                <div class="form-group">
                  <label class="form-label" for="cat-color">Warna Penanda</label>
                  <input id="cat-color" type="color" class="form-control" value="#0284C7" style="padding:4px;" />
                </div>
                <button type="submit" class="btn btn-primary w-full">Simpan Kategori</button>
              </form>
            </div>
            <div class="col-8 card">
              <h2 class="title-lg mb-3">Daftar Kategori</h2>
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Kategori</th><th>Deskripsi</th><th>Status</th><th>Aksi</th></tr></thead>
                  <tbody>
                    ${state.categories.map(c => `
                      <tr>
                        <td><span class="badge badge-cat"><span class="cat-dot" style="background:${c.color};"></span>${escapeHTML(c.name)}</span></td>
                        <td class="body-sm text-muted">${escapeHTML(c.description)}</td>
                        <td>${c.active ? '<span class="badge" style="background:#DCFCE7;color:#166534;">Aktif</span>' : '<span class="badge" style="background:#F1F5F9;color:#334155;">Nonaktif</span>'}</td>
                        <td><button type="button" class="btn btn-outline btn-sm toggle-cat" data-id="${c.id}">${c.active ? 'Nonaktifkan' : 'Aktifkan'}</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `;
        document.getElementById('add-cat-form').onsubmit = (e) => {
          e.preventDefault();
          state.categories.push({
            id: 'cat-' + Date.now(),
            name: document.getElementById('cat-name').value.trim(),
            description: document.getElementById('cat-desc').value.trim(),
            color: document.getElementById('cat-color').value,
            active: true
          });
          window.AppStore.saveState();
          showToast('Kategori baru ditambahkan.', 'success');
          renderView();
        };
        content.querySelectorAll('.toggle-cat').forEach(btn => {
          btn.onclick = () => {
            const cat = state.categories.find(c => c.id === btn.getAttribute('data-id'));
            if (cat) {
              cat.active = !cat.active;
              window.AppStore.saveState();
              showToast(`Kategori ${cat.name} ${cat.active ? 'diaktifkan' : 'dinonaktifkan'}.`, 'info');
              renderView();
            }
          };
        });
      } else if (tab === 'kecamatan') {
        content.innerHTML = `
          <div class="grid-12">
            <div class="col-4 card">
              <h2 class="title-lg mb-3">Tambah Kecamatan</h2>
              <form id="add-dist-form">
                <div class="form-group">
                  <label class="form-label" for="dist-name">Nama Kecamatan</label>
                  <input id="dist-name" type="text" class="form-control" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="dist-lat">Latitude Pusat</label>
                  <input id="dist-lat" type="number" step="0.0001" class="form-control mono" value="-5.7000" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="dist-lng">Longitude Pusat</label>
                  <input id="dist-lng" type="number" step="0.0001" class="form-control mono" value="105.5800" required />
                </div>
                <button type="submit" class="btn btn-primary w-full">Simpan Kecamatan</button>
              </form>
            </div>
            <div class="col-8 card">
              <h2 class="title-lg mb-3">Daftar Kecamatan Kab. Lampung Selatan</h2>
              <div class="table-wrap" style="max-height:420px;overflow-y:auto;">
                <table class="data-table">
                  <thead><tr><th>Kecamatan</th><th>Koordinat</th><th>Status</th><th>Aksi</th></tr></thead>
                  <tbody>
                    ${state.districts.map(d => `
                      <tr>
                        <td class="label-lg">${escapeHTML(d.name)}</td>
                        <td class="mono">${d.lat}, ${d.lng}</td>
                        <td>${d.active ? '<span class="badge" style="background:#DCFCE7;color:#166534;">Aktif</span>' : '<span class="badge" style="background:#F1F5F9;color:#334155;">Nonaktif</span>'}</td>
                        <td><button type="button" class="btn btn-outline btn-sm toggle-dist" data-id="${d.id}">${d.active ? 'Nonaktifkan' : 'Aktifkan'}</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `;
        document.getElementById('add-dist-form').onsubmit = (e) => {
          e.preventDefault();
          state.districts.push({
            id: 'kec-' + Date.now(),
            name: document.getElementById('dist-name').value.trim(),
            lat: Number(document.getElementById('dist-lat').value),
            lng: Number(document.getElementById('dist-lng').value),
            active: true
          });
          window.AppStore.saveState();
          showToast('Kecamatan baru ditambahkan.', 'success');
          renderView();
        };
        content.querySelectorAll('.toggle-dist').forEach(btn => {
          btn.onclick = () => {
            const d = state.districts.find(x => x.id === btn.getAttribute('data-id'));
            if (d) {
              d.active = !d.active;
              window.AppStore.saveState();
              renderView();
            }
          };
        });
      } else {
        content.innerHTML = `
          <div class="card">
            <h2 class="title-lg mb-3">Daftar Akun Pengguna</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Nama Lengkap</th><th>Email</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead>
                <tbody>
                  ${state.users.map(u => `
                    <tr>
                      <td class="label-lg">${escapeHTML(u.fullName)}</td>
                      <td class="body-sm">${escapeHTML(u.email)}</td>
                      <td><span class="role-pill">${escapeHTML(window.AppData.ROLE_LABELS[u.role])}</span></td>
                      <td>${u.active ? '<span class="badge" style="background:#DCFCE7;color:#166534;">Aktif</span>' : '<span class="badge" style="background:#FEE2E2;color:#991B1B;">Nonaktif</span>'}</td>
                      <td class="flex gap-2">
                        <button type="button" class="btn btn-outline btn-sm reset-pass-usr" data-id="${u.id}">Reset Sandi</button>
                        <button type="button" class="btn btn-outline btn-sm toggle-usr" data-id="${u.id}">${u.active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        content.querySelectorAll('.reset-pass-usr').forEach(btn => {
          btn.onclick = () => {
            const u = state.users.find(x => x.id === btn.getAttribute('data-id'));
            showConfirmModal({
              title: 'Reset Kata Sandi Pengguna',
              message: `Atur ulang kata sandi untuk ${u.fullName} menjadi kata sandi simulasi standar?`,
              consequences: 'Pengguna harus menggunakan kata sandi baru saat masuk berikutnya.',
              confirmLabel: 'Reset Kata Sandi',
              onConfirm: () => {
                u.password = 'DemoPassword123';
                window.AppStore.saveState();
                showToast(`Kata sandi ${u.fullName} berhasil direset (simulasi).`, 'success');
              }
            });
          };
        });
        content.querySelectorAll('.toggle-usr').forEach(btn => {
          btn.onclick = () => {
            const u = state.users.find(x => x.id === btn.getAttribute('data-id'));
            if (u.id === window.AppStore.getCurrentUser().id) {
              showToast('Anda tidak dapat menonaktifkan akun Anda sendiri.', 'error');
              return;
            }
            showConfirmModal({
              title: `${u.active ? 'Nonaktifkan' : 'Aktifkan'} Akun`,
              message: `Ubah status aktif akun ${u.fullName}?`,
              confirmLabel: 'Ya, Ubah Status',
              danger: u.active,
              onConfirm: () => {
                u.active = !u.active;
                window.AppStore.saveState();
                showToast(`Akun ${u.fullName} diperbarui.`, 'success');
                renderView();
              }
            });
          };
        });
      }
    }

    renderView();
  }

  // 17. Rekap Laporan & Audit Log
  function renderRekapAudit(root) {
    let tab = 'rekap';

    function renderView() {
      const state = window.AppStore.getState();
      root.innerHTML = `
        <div class="mb-6">
          <h1 class="headline-md mb-1">Rekap Laporan &amp; Audit Log</h1>
          <p class="body-md text-muted">Ekspor data rekapitulasi terfilter serta pantau catatan aktivitas sistem.</p>
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${tab === 'rekap' ? 'active' : ''}" data-ra-tab="rekap">Rekap &amp; Ekspor</button>
          <button type="button" class="tab-btn ${tab === 'audit' ? 'active' : ''}" data-ra-tab="audit">Audit Log Sistem (${state.auditLogs.length})</button>
        </div>

        <div id="ra-content"></div>
      `;

      root.querySelectorAll('[data-ra-tab]').forEach(b => {
        b.onclick = () => { tab = b.getAttribute('data-ra-tab'); renderView(); };
      });

      const content = document.getElementById('ra-content');

      if (tab === 'rekap') {
        content.innerHTML = `
          <div class="card mb-6">
            <h2 class="title-lg mb-4">Filter Rekapitulasi</h2>
            <div class="grid-12 mb-4">
              <div class="col-4">
                <label class="form-label" for="exp-cat">Kategori</label>
                <select id="exp-cat" class="form-control">
                  <option value="">Semua Kategori</option>
                  ${state.categories.map(c => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="col-4">
                <label class="form-label" for="exp-dist">Kecamatan</label>
                <select id="exp-dist" class="form-control">
                  <option value="">Semua Kecamatan</option>
                  ${state.districts.map(d => `<option value="${d.id}">${escapeHTML(d.name)}</option>`).join('')}
                </select>
              </div>
              <div class="col-4">
                <label class="form-label" for="exp-status">Status</label>
                <select id="exp-status" class="form-control">
                  <option value="">Semua Status</option>
                  ${Object.keys(window.AppData.STATUSES).map(s => `<option value="${s}">${s}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-primary" id="btn-exp-csv">Ekspor CSV</button>
              <button type="button" class="btn btn-secondary" id="btn-exp-excel">Ekspor Excel (.xls Simulasi)</button>
              <a href="#/pimpinan/cetak-rekap" class="btn btn-outline">Buka Pratinjau Cetak PDF</a>
            </div>
            <div class="alert alert-info mt-4">
              Catatan Simulasi: Ekspor CSV mengunduh file langsung di peramban. Ekspor Excel menghasilkan format tabel simulasi karena backend belum terhubung.
            </div>
          </div>
        `;

        function getFiltered() {
          const c = document.getElementById('exp-cat').value;
          const d = document.getElementById('exp-dist').value;
          const s = document.getElementById('exp-status').value;
          return state.reports.filter(r => (!c || r.categoryId === c) && (!d || r.districtId === d) && (!s || r.status === s));
        }

        document.getElementById('btn-exp-csv').onclick = () => {
          const rows = getFiltered();
          downloadCSV(rows, 'rekap-monitoring-infrastruktur.csv');
          showToast(`Mengunduh ${rows.length} laporan dalam format CSV.`, 'success');
        };
        document.getElementById('btn-exp-excel').onclick = () => {
          const rows = getFiltered();
          downloadCSV(rows, 'rekap-monitoring-infrastruktur.xls');
          showToast(`Simulasi Excel: mengunduh ${rows.length} baris rekap.`, 'info');
        };
      } else {
        content.innerHTML = `
          <div class="card">
            <div class="alert alert-warning mb-4">
              Audit Log bersifat hanya-baca (immutable) dan tidak dapat diubah atau dihapus melalui antarmuka. Kata sandi dan token tidak pernah dicatat di sini.
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Aktor &amp; Peran</th>
                    <th>Aksi</th>
                    <th>Objek</th>
                    <th>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.auditLogs.map(a => `
                    <tr>
                      <td class="body-sm">${window.AppStore.formatDateTimeID(a.createdAt)}</td>
                      <td>
                        <div class="label-md">${escapeHTML(a.actorName)}</div>
                        <div class="label-sm text-muted">${escapeHTML(a.role)}</div>
                      </td>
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
    }

    renderView();
  }

  function downloadCSV(reports, filename) {
    const headers = ['Nomor Laporan', 'Judul', 'Kategori', 'Kecamatan', 'Lokasi Publik', 'Status', 'Tanggal Kirim'];
    const lines = [headers.join(',')];
    reports.forEach(r => {
      const cat = window.AppStore.getCategory(r.categoryId).name;
      const dist = window.AppStore.getDistrict(r.districtId).name;
      const row = [
        r.reportNumber,
        `"${String(r.title).replace(/"/g, '""')}"`,
        `"${cat}"`,
        `"${dist}"`,
        `"${String(r.publicArea).replace(/"/g, '""')}"`,
        `"${r.status}"`,
        `"${window.AppStore.formatDateID(r.submittedAt)}"`
      ];
      lines.push(row.join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return {
    renderDashboard,
    renderDaftarLaporan,
    renderDetailPemeriksaan,
    renderPenugasan,
    renderMasterData,
    renderRekapAudit
  };
})();
