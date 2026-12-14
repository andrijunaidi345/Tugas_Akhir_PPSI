/* ==========================================================================
   Halaman Area Pelapor (5 Halaman sesuai SKILL.md Bagian 6B)
   7. Dashboard Pelapor
   8. Buat Laporan Kerusakan 4 Langkah
   9. Laporan Saya
   10. Detail Laporan Pelapor
   11. Profil & Notifikasi Pelapor
   ========================================================================== */

window.PelaporPages = (() => {
  const { escapeHTML, renderStatusBadge, renderCategoryBadge, showToast, renderPagination, mountInteractiveMap } = window.AppUI;

  // 7. Dashboard Pelapor
  function renderDashboard(root) {
    const user = window.AppStore.getCurrentUser();
    const state = window.AppStore.getState();
    const myReports = state.reports.filter(r => r.reporterId === user.id);
    const myNotifs = state.notifications.filter(n => n.userId === user.id);
    const unreadCount = myNotifs.filter(n => !n.read).length;

    const perluInfo = myReports.filter(r => r.status === 'Perlu informasi').length;
    const diproses = myReports.filter(r => ['Terverifikasi', 'Terjadwal', 'Dalam penanganan'].includes(r.status)).length;
    const selesai = myReports.filter(r => r.status === 'Selesai' || r.status === 'Ditutup').length;

    root.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <h1 class="headline-md mb-1">Selamat Datang, ${escapeHTML(user.fullName)}</h1>
          <p class="body-md text-muted">Pantau perkembangan laporan kerusakan infrastruktur Anda di Kabupaten Lampung Selatan.</p>
        </div>
        <div class="flex gap-2">
          <a href="#/pelapor/laporan-saya" class="btn btn-outline">Lihat Semua Laporan</a>
          <a href="#/pelapor/buat-laporan" class="btn btn-primary">Buat Laporan</a>
        </div>
      </div>

      ${perluInfo > 0 ? `
        <div class="alert alert-warning mb-6">
          <div>
            <strong>Perlu Tanggapan Anda:</strong> Terdapat ${perluInfo} laporan berstatus <strong>Perlu informasi</strong>. Silakan buka detail laporan untuk melengkapi data yang diminta admin.
          </div>
        </div>
      ` : ''}

      <div class="grid-12 mb-6">
        <div class="col-3 card metric-card">
          <div class="metric-label">Total Laporan Saya</div>
          <div class="metric-value">${myReports.length}</div>
          <div class="metric-context">Semua waktu</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Perlu Informasi</div>
          <div class="metric-value" style="color:var(--status-info-fg);">${perluInfo}</div>
          <div class="metric-context">Menunggu kelengkapan Anda</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Dalam Proses</div>
          <div class="metric-value" style="color:var(--color-primary);">${diproses}</div>
          <div class="metric-context">Terverifikasi / Penanganan</div>
        </div>
        <div class="col-3 card metric-card">
          <div class="metric-label">Selesai / Ditutup</div>
          <div class="metric-value" style="color:var(--status-done-fg);">${selesai}</div>
          <div class="metric-context">Tindak lanjut rampung</div>
        </div>
      </div>

      <div class="grid-12">
        <div class="col-7 card">
          <div class="card-header">
            <h2 class="title-lg">Laporan Terbaru Saya</h2>
            <a href="#/pelapor/laporan-saya" class="btn btn-ghost btn-sm">Lihat Semua</a>
          </div>
          ${myReports.length === 0 ? `
            <div class="empty-state">
              <div class="title-md mb-2">Belum Ada Laporan</div>
              <p class="body-sm text-muted mb-4">Anda belum pernah mengirimkan laporan kerusakan infrastruktur.</p>
              <a href="#/pelapor/buat-laporan" class="btn btn-primary btn-sm">Buat Laporan Pertama</a>
            </div>
          ` : `
            <div class="flex flex-col gap-3">
              ${myReports.slice(0, 4).map(r => `
                <div class="card card-compact" style="background:var(--color-bg);">
                  <div class="flex justify-between items-center mb-1 gap-2">
                    <span class="mono">${escapeHTML(r.reportNumber)}</span>
                    ${renderStatusBadge(r.status)}
                  </div>
                  <div class="title-md mb-1">${escapeHTML(r.title)}</div>
                  <div class="flex justify-between items-center body-sm text-muted">
                    <span>${escapeHTML(r.publicArea)}</span>
                    <a href="#/pelapor/laporan/${r.id}" class="btn btn-outline btn-sm">Detail</a>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="col-5 card">
          <div class="card-header">
            <h2 class="title-lg">Notifikasi (${unreadCount} belum dibaca)</h2>
            <a href="#/pelapor/profil" class="btn btn-ghost btn-sm">Kelola</a>
          </div>
          ${myNotifs.length === 0 ? `
            <p class="body-sm text-muted">Belum ada notifikasi baru.</p>
          ` : `
            <div class="flex flex-col gap-3">
              ${myNotifs.slice(0, 5).map(n => `
                <div class="card card-compact" style="background:${n.read ? 'var(--color-bg)' : 'var(--color-primary-container)'};">
                  <div class="label-lg">${escapeHTML(n.title)}</div>
                  <div class="body-sm text-muted mb-1">${escapeHTML(n.message)}</div>
                  <div class="flex justify-between items-center">
                    <span class="label-sm text-muted">${window.AppStore.formatDateTimeID(n.createdAt)}</span>
                    ${n.reportId ? `<a href="#/pelapor/laporan/${n.reportId}" class="btn btn-ghost btn-sm">Buka</a>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }

  // 8. Buat Laporan Kerusakan 4 Langkah
  function renderBuatLaporan(root) {
    const state = window.AppStore.getState();
    let step = 1;
    const draft = {
      title: '',
      categoryId: state.categories[0]?.id || '',
      description: '',
      districtId: state.districts[0]?.id || '',
      publicArea: '',
      privateAddress: '',
      lat: -5.7365,
      lng: 105.5968,
      photos: []
    };

    function renderStep() {
      root.innerHTML = `
        <div style="max-width:860px;margin:0 auto;">
          <div class="mb-6">
            <h1 class="headline-md mb-1">Buat Laporan Kerusakan Infrastruktur</h1>
            <p class="body-md text-muted">Lengkapi 4 langkah berikut agar laporan dapat segera diverifikasi oleh admin.</p>
          </div>

          <div class="stepper">
            ${[
              { n: 1, label: 'Informasi Kerusakan' },
              { n: 2, label: 'Lokasi Kerusakan' },
              { n: 3, label: 'Unggah Foto' },
              { n: 4, label: 'Tinjau & Kirim' }
            ].map(s => `
              <div class="step-item ${step === s.n ? 'active' : step > s.n ? 'done' : ''}">
                <div class="step-num">${step > s.n ? '✓' : s.n}</div>
                <div class="label-md">${s.label}</div>
              </div>
            `).join('')}
          </div>

          <div class="card" id="wizard-body"></div>
        </div>
      `;

      const body = document.getElementById('wizard-body');

      if (step === 1) {
        body.innerHTML = `
          <h2 class="title-lg mb-4">Langkah 1: Informasi Kerusakan</h2>
          <div class="form-group">
            <label class="form-label" for="w-title">Judul Singkat Kerusakan <span class="required">*</span></label>
            <input id="w-title" type="text" class="form-control" value="${escapeHTML(draft.title)}" placeholder="Contoh: Jalan berlubang di depan Pasar Kalianda" />
            <div id="err-title" class="form-error" style="display:none;">Judul laporan wajib diisi minimal 8 karakter.</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="w-cat">Kategori Infrastruktur <span class="required">*</span></label>
            <select id="w-cat" class="form-control">
              ${state.categories.filter(c => c.active).map(c => `<option value="${c.id}" ${draft.categoryId === c.id ? 'selected' : ''}>${escapeHTML(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="w-desc">Uraian Kondisi Kerusakan <span class="required">*</span></label>
            <textarea id="w-desc" class="form-control" placeholder="Jelaskan perkiraan ukuran, dampak terhadap pengguna jalan/warga, dan lama kerusakan...">${escapeHTML(draft.description)}</textarea>
            <div id="err-desc" class="form-error" style="display:none;">Uraian kerusakan wajib diisi minimal 15 karakter.</div>
          </div>
          <div class="flex justify-end gap-2 mt-4">
            <a href="#/pelapor/dashboard" class="btn btn-outline">Batal</a>
            <button type="button" class="btn btn-primary" id="w-next-1">Lanjut ke Lokasi</button>
          </div>
        `;
        document.getElementById('w-next-1').onclick = () => {
          draft.title = document.getElementById('w-title').value.trim();
          draft.categoryId = document.getElementById('w-cat').value;
          draft.description = document.getElementById('w-desc').value.trim();
          let valid = true;
          if (draft.title.length < 8) {
            document.getElementById('err-title').style.display = 'block';
            valid = false;
          } else document.getElementById('err-title').style.display = 'none';
          if (draft.description.length < 15) {
            document.getElementById('err-desc').style.display = 'block';
            valid = false;
          } else document.getElementById('err-desc').style.display = 'none';
          if (valid) { step = 2; renderStep(); }
        };
      } else if (step === 2) {
        body.innerHTML = `
          <h2 class="title-lg mb-4">Langkah 2: Lokasi Kerusakan</h2>
          <div class="grid-12">
            <div class="col-6 form-group">
              <label class="form-label" for="w-dist">Kecamatan <span class="required">*</span></label>
              <select id="w-dist" class="form-control">
                ${state.districts.filter(d => d.active).map(d => `<option value="${d.id}" ${draft.districtId === d.id ? 'selected' : ''}>${escapeHTML(d.name)}</option>`).join('')}
              </select>
            </div>
            <div class="col-6 form-group">
              <label class="form-label" for="w-public-area">Lokasi / Patokan Umum <span class="required">*</span></label>
              <input id="w-public-area" type="text" class="form-control" value="${escapeHTML(draft.publicArea)}" placeholder="Contoh: Jl. Kesuma Bangsa dekat Simpang Pasar" />
              <div id="err-area" class="form-error" style="display:none;">Lokasi umum wajib diisi.</div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="w-private-addr">Detail Alamat Tambahan (Opsional &amp; Privat)</label>
            <input id="w-private-addr" type="text" class="form-control" value="${escapeHTML(draft.privateAddress)}" placeholder="Hanya terlihat oleh admin &amp; petugas, tidak ditampilkan di peta publik" />
          </div>

          <div class="card card-compact mb-4" style="background:var(--color-bg);">
            <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
              <div>
                <div class="label-lg">Koordinat Lokasi (Opsional)</div>
                <div class="body-sm text-muted">Gunakan GPS perangkat atau klik langsung pada peta Lampung Selatan di bawah.</div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="w-gps-btn">Gunakan Lokasi Perangkat (GPS)</button>
            </div>
            <div class="grid-12 mb-3">
              <div class="col-6">
                <label class="form-label" for="w-lat">Latitude</label>
                <input id="w-lat" type="number" step="0.00001" class="form-control mono" value="${draft.lat ?? ''}" />
              </div>
              <div class="col-6">
                <label class="form-label" for="w-lng">Longitude</label>
                <input id="w-lng" type="number" step="0.00001" class="form-control mono" value="${draft.lng ?? ''}" />
              </div>
            </div>
            <div id="wizard-map"></div>
          </div>

          <div class="flex justify-between gap-2 mt-4">
            <button type="button" class="btn btn-outline" id="w-back-2">Kembali</button>
            <button type="button" class="btn btn-primary" id="w-next-2">Lanjut ke Unggah Foto</button>
          </div>
        `;

        mountInteractiveMap(document.getElementById('wizard-map'), {
          compact: true,
          pickMode: true,
          pickedLat: draft.lat,
          pickedLng: draft.lng,
          onPick: (lat, lng) => {
            draft.lat = lat;
            draft.lng = lng;
            document.getElementById('w-lat').value = lat;
            document.getElementById('w-lng').value = lng;
            showToast(`Titik koordinat dipilih: ${lat}, ${lng}`, 'info');
          }
        });

        document.getElementById('w-gps-btn').onclick = () => {
          if (!navigator.geolocation) {
            showToast('Peramban tidak mendukung GPS. Silakan isi koordinat atau klik peta secara manual.', 'error');
            return;
          }
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              draft.lat = Number(pos.coords.latitude.toFixed(5));
              draft.lng = Number(pos.coords.longitude.toFixed(5));
              document.getElementById('w-lat').value = draft.lat;
              document.getElementById('w-lng').value = draft.lng;
              showToast('Koordinat GPS perangkat berhasil diambil.', 'success');
              renderStep();
            },
            () => {
              showToast('Izin GPS ditolak atau tidak tersedia. Gunakan input manual atau klik titik pada peta.', 'error');
            },
            { timeout: 6000 }
          );
        };

        document.getElementById('w-back-2').onclick = () => { step = 1; renderStep(); };
        document.getElementById('w-next-2').onclick = () => {
          draft.districtId = document.getElementById('w-dist').value;
          draft.publicArea = document.getElementById('w-public-area').value.trim();
          draft.privateAddress = document.getElementById('w-private-addr').value.trim();
          draft.lat = document.getElementById('w-lat').value ? Number(document.getElementById('w-lat').value) : null;
          draft.lng = document.getElementById('w-lng').value ? Number(document.getElementById('w-lng').value) : null;
          if (!draft.publicArea) {
            document.getElementById('err-area').style.display = 'block';
            return;
          }
          step = 3;
          renderStep();
        };
      } else if (step === 3) {
        body.innerHTML = `
          <h2 class="title-lg mb-2">Langkah 3: Unggah Foto Kerusakan</h2>
          <p class="body-sm text-muted mb-4">Format yang didukung: JPG atau PNG, maksimal 5 MB per file (maksimal 3 foto).</p>

          <div class="form-group">
            <label class="form-label" for="w-photo-input">Pilih Foto Kerusakan</label>
            <input id="w-photo-input" type="file" accept="image/jpeg,image/png" class="form-control" />
            <div id="err-photo" class="form-error" style="display:none;"></div>
          </div>

          <div class="mb-4">
            <button type="button" class="btn btn-outline btn-sm" id="w-add-sample-photo">Gunakan Contoh Foto Simulasi</button>
          </div>

          <div id="photo-preview-list" class="grid-12 mb-4">
            ${draft.photos.map((p, idx) => `
              <div class="col-4 card card-compact">
                <img src="${p}" alt="Pratinjau foto kerusakan ${idx + 1}" style="width:100%;height:140px;object-fit:cover;border-radius:6px;" />
                <button type="button" class="btn btn-outline btn-sm w-full mt-2 remove-photo-btn" data-idx="${idx}">Hapus Foto</button>
              </div>
            `).join('')}
          </div>

          <div class="flex justify-between gap-2 mt-4">
            <button type="button" class="btn btn-outline" id="w-back-3">Kembali</button>
            <button type="button" class="btn btn-primary" id="w-next-3">Tinjau Laporan</button>
          </div>
        `;

        document.getElementById('w-photo-input').onchange = (e) => {
          const file = e.target.files[0];
          const errEl = document.getElementById('err-photo');
          errEl.style.display = 'none';
          if (!file) return;
          if (!['image/jpeg', 'image/png'].includes(file.type)) {
            errEl.textContent = 'Tipe file tidak valid. Hanya JPG atau PNG yang diperbolehkan.';
            errEl.style.display = 'block';
            return;
          }
          if (file.size > 5 * 1024 * 1024) {
            errEl.textContent = 'Ukuran file melebihi 5 MB. Silakan kompres atau pilih foto lain.';
            errEl.style.display = 'block';
            return;
          }
          if (draft.photos.length >= 3) {
            errEl.textContent = 'Maksimal 3 foto per laporan.';
            errEl.style.display = 'block';
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            draft.photos.push(reader.result);
            renderStep();
          };
          reader.readAsDataURL(file);
        };

        document.getElementById('w-add-sample-photo').onclick = () => {
          if (draft.photos.length >= 3) {
            showToast('Maksimal 3 foto per laporan.', 'error');
            return;
          }
          const cat = window.AppStore.getCategory(draft.categoryId);
          draft.photos.push(window.AppData.makePlaceholderPhoto(draft.title || 'Foto Kerusakan', cat.color));
          renderStep();
        };

        body.querySelectorAll('.remove-photo-btn').forEach(btn => {
          btn.onclick = () => {
            draft.photos.splice(Number(btn.getAttribute('data-idx')), 1);
            renderStep();
          };
        });

        document.getElementById('w-back-3').onclick = () => { step = 2; renderStep(); };
        document.getElementById('w-next-3').onclick = () => { step = 4; renderStep(); };
      } else if (step === 4) {
        const cat = window.AppStore.getCategory(draft.categoryId);
        const dist = window.AppStore.getDistrict(draft.districtId);

        body.innerHTML = `
          <h2 class="title-lg mb-4">Langkah 4: Tinjau &amp; Kirim Laporan</h2>
          <div class="card card-compact mb-4" style="background:var(--color-bg);">
            <div class="mb-2">${renderCategoryBadge(draft.categoryId)}</div>
            <h3 class="title-lg mb-2">${escapeHTML(draft.title)}</h3>
            <p class="body-md mb-3">${escapeHTML(draft.description)}</p>
            <div class="body-sm text-muted">
              <strong>Kecamatan:</strong> ${escapeHTML(dist.name)}<br>
              <strong>Lokasi Publik:</strong> ${escapeHTML(draft.publicArea)}<br>
              <strong>Koordinat:</strong> <span class="mono">${draft.lat ?? '-'}, ${draft.lng ?? '-'}</span><br>
              <strong>Jumlah Foto:</strong> ${draft.photos.length} file
            </div>
          </div>

          <div class="alert alert-info mb-4">
            Setelah dikirim, laporan Anda akan memperoleh nomor unik dan berstatus <strong>Menunggu verifikasi</strong>.
          </div>

          <div class="flex justify-between gap-2">
            <button type="button" class="btn btn-outline" id="w-back-4">Kembali</button>
            <button type="button" class="btn btn-primary" id="w-submit-btn">Kirim Laporan Sekarang</button>
          </div>
        `;

        document.getElementById('w-back-4').onclick = () => { step = 3; renderStep(); };
        document.getElementById('w-submit-btn').onclick = () => {
          const res = window.AppStore.createReport(draft);
          if (!res.ok) {
            showToast(res.error, 'error');
            return;
          }
          body.innerHTML = `
            <div style="text-align:center;padding:24px 8px;">
              <div class="role-pill mb-3" style="background:var(--status-done-bg);color:var(--status-done-fg);">Laporan Berhasil Dikirim</div>
              <h2 class="headline-sm mb-2">Terima Kasih atas Laporan Anda</h2>
              <p class="body-md text-muted mb-4">Laporan Anda telah tercatat dengan nomor pelacakan resmi:</p>
              <div class="mono headline-md mb-4" style="color:var(--color-primary);">${escapeHTML(res.report.reportNumber)}</div>
              <div class="flex justify-center flex-wrap gap-3">
                <a href="#/pelapor/laporan/${res.report.id}" class="btn btn-primary">Lihat Detail Laporan</a>
                <a href="#/pelapor/laporan-saya" class="btn btn-outline">Daftar Laporan Saya</a>
              </div>
            </div>
          `;
          showToast(`Laporan ${res.report.reportNumber} berhasil disimpan.`, 'success');
        };
      }
    }

    renderStep();
  }

  // 9. Laporan Saya
  function renderLaporanSaya(root) {
    const user = window.AppStore.getCurrentUser();
    let page = 1;
    const pageSize = 5;
    let statusFilter = '';

    function renderList() {
      const allMine = window.AppStore.getState().reports.filter(r => r.reporterId === user.id);
      const filtered = statusFilter ? allMine.filter(r => r.status === statusFilter) : allMine;
      const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

      root.innerHTML = `
        <div class="flex justify-between items-center flex-wrap gap-4 mb-6">
          <div>
            <h1 class="headline-md mb-1">Laporan Saya</h1>
            <p class="body-md text-muted">Daftar seluruh pengaduan infrastruktur yang pernah Anda kirimkan.</p>
          </div>
          <a href="#/pelapor/buat-laporan" class="btn btn-primary">Buat Laporan</a>
        </div>

        <div class="card mb-4">
          <div class="flex items-center justify-between flex-wrap gap-3">
            <div class="flex items-center gap-2">
              <label class="form-label" for="my-status-filter" style="margin:0;">Filter Status:</label>
              <select id="my-status-filter" class="form-control" style="width:auto;min-width:200px;">
                <option value="">Semua Status (${allMine.length})</option>
                ${Object.keys(window.AppData.STATUSES).map(st => `<option value="${st}" ${statusFilter === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">
            <h2 class="title-lg mb-2">Belum Ada Laporan yang Sesuai</h2>
            <p class="body-md text-muted mb-4">Mulai laporkan kerusakan infrastruktur di sekitar Anda untuk membantu percepatan penanganan.</p>
            <a href="#/pelapor/buat-laporan" class="btn btn-primary">Buat Laporan Pertama</a>
          </div>
        ` : `
          <div class="table-wrap table-cards-mobile">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nomor Laporan</th>
                  <th>Judul &amp; Lokasi</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${paged.map(r => `
                  <tr>
                    <td data-label="Nomor" class="mono">${escapeHTML(r.reportNumber)}</td>
                    <td data-label="Laporan">
                      <div class="label-lg">${escapeHTML(r.title)}</div>
                      <div class="body-sm text-muted">${escapeHTML(r.publicArea)}</div>
                    </td>
                    <td data-label="Kategori">${renderCategoryBadge(r.categoryId)}</td>
                    <td data-label="Status">${renderStatusBadge(r.status)}</td>
                    <td data-label="Tanggal">${window.AppStore.formatDateID(r.submittedAt)}</td>
                    <td><a href="#/pelapor/laporan/${r.id}" class="btn btn-outline btn-sm">Detail</a></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${renderPagination(filtered.length, page, pageSize, 'my-reports')}
        `}
      `;

      const sel = document.getElementById('my-status-filter');
      if (sel) {
        sel.onchange = (e) => { statusFilter = e.target.value; page = 1; renderList(); };
      }
      root.querySelectorAll('[data-page-action="my-reports"]').forEach(btn => {
        btn.onclick = () => { page = Number(btn.getAttribute('data-page')); renderList(); };
      });
    }

    renderList();
  }

  // 10. Detail Laporan Pelapor
  function renderDetailLaporan(root, reportId) {
    const user = window.AppStore.getCurrentUser();
    const state = window.AppStore.getState();
    const rep = state.reports.find(r => r.id === reportId);

    if (!rep) {
      window.PublicPages.renderStatusSistem(root, '404');
      return;
    }
    if (rep.reporterId !== user.id) {
      window.PublicPages.renderStatusSistem(root, '403');
      return;
    }

    const history = state.history.filter(h => h.reportId === rep.id);
    const dist = window.AppStore.getDistrict(rep.districtId);

    root.innerHTML = `
      <div class="mb-4">
        <a href="#/pelapor/laporan-saya" class="btn btn-ghost btn-sm">&larr; Kembali ke Laporan Saya</a>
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
              <span class="badge badge-cat">Dikirim ${window.AppStore.formatDateID(rep.submittedAt)}</span>
            </div>
            <p class="body-md" style="white-space:pre-line;">${escapeHTML(rep.description)}</p>
            <div class="body-sm text-muted mt-4">
              <strong>Lokasi Umum:</strong> ${escapeHTML(rep.publicArea)}<br>
              ${rep.privateAddress ? `<strong>Alamat Tambahan (Privat):</strong> ${escapeHTML(rep.privateAddress)}<br>` : ''}
              <strong>Koordinat:</strong> <span class="mono">${rep.lat ?? '-'}, ${rep.lng ?? '-'}</span>
            </div>
          </div>

          ${rep.status === 'Perlu informasi' ? `
            <div class="card" style="border-color:var(--status-info-fg);">
              <h2 class="title-lg mb-2" style="color:var(--status-info-fg);">Lengkapi Informasi Tambahan</h2>
              <p class="body-sm text-muted mb-4">Admin meminta informasi tambahan agar laporan dapat diverifikasi lebih lanjut.</p>
              <form id="reply-info-form">
                <div class="form-group">
                  <label class="form-label" for="reply-note">Penjelasan / Informasi Tambahan <span class="required">*</span></label>
                  <textarea id="reply-note" class="form-control" placeholder="Tuliskan patokan lokasi, kondisi terbaru, atau keterangan yang diminta..." required></textarea>
                </div>
                <button type="submit" class="btn btn-primary">Kirim Pembaruan Informasi</button>
              </form>
            </div>
          ` : ''}

          <div class="card">
            <h2 class="title-lg mb-4">Galeri Foto (${rep.photos.length})</h2>
            ${rep.photos.length === 0 ? `<p class="body-sm text-muted">Tidak ada foto terlampir.</p>` : `
              <div class="grid-12">
                ${rep.photos.map((p, idx) => `
                  <div class="col-6">
                    <button type="button" class="photo-thumb-btn pelapor-zoom-photo" data-idx="${idx}" title="Klik untuk memperbesar foto">
                      <img src="${p}" alt="Foto laporan ${idx + 1}" style="width:100%;height:190px;object-fit:cover;display:block;" />
                    </button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <div class="col-4">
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
      </div>
    `;

    root.querySelectorAll('.pelapor-zoom-photo').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-idx'));
        window.AppUI.showPhotoModal(rep.photos[idx], `${rep.reportNumber} — Foto ${idx + 1}`);
      };
    });

    const replyForm = document.getElementById('reply-info-form');
    if (replyForm) {
      replyForm.onsubmit = (e) => {
        e.preventDefault();
        const note = document.getElementById('reply-note').value.trim();
        if (!note) {
          showToast('Tuliskan informasi tambahan sebelum mengirim.', 'error');
          return;
        }
        const res = window.AppStore.submitReporterInfo(rep.id, note, null);
        if (res.ok) {
          showToast('Informasi tambahan berhasil dikirim ke admin.', 'success');
          renderDetailLaporan(root, rep.id);
        }
      };
    }
  }

  // 11. Profil & Notifikasi Pelapor
  function renderProfil(root) {
    const user = window.AppStore.getCurrentUser();
    const myNotifs = window.AppStore.getState().notifications.filter(n => n.userId === user.id);

    root.innerHTML = `
      <div class="mb-6">
        <h1 class="headline-md mb-1">Profil &amp; Notifikasi</h1>
        <p class="body-md text-muted">Kelola informasi akun dan pantau pemberitahuan perubahan status laporan.</p>
      </div>

      <div class="grid-12">
        <div class="col-6 flex flex-col gap-6">
          <div class="card">
            <h2 class="title-lg mb-4">Informasi Profil</h2>
            <form id="profile-form">
              <div class="form-group">
                <label class="form-label" for="prof-name">Nama Lengkap <span class="required">*</span></label>
                <input id="prof-name" type="text" class="form-control" value="${escapeHTML(user.fullName)}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-email">Email</label>
                <input id="prof-email" type="email" class="form-control" value="${escapeHTML(user.email)}" disabled />
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-phone">Nomor Telepon <span class="required">*</span></label>
                <input id="prof-phone" type="tel" class="form-control" value="${escapeHTML(user.phone)}" required />
              </div>
              <button type="submit" class="btn btn-primary">Simpan Perubahan Profil</button>
            </form>
          </div>

          <div class="card">
            <h2 class="title-lg mb-4">Ubah Kata Sandi</h2>
            <form id="pass-form">
              <div class="form-group">
                <label class="form-label" for="old-pass">Kata Sandi Lama</label>
                <input id="old-pass" type="password" class="form-control" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="new-pass">Kata Sandi Baru</label>
                <input id="new-pass" type="password" class="form-control" minlength="8" required />
              </div>
              <button type="submit" class="btn btn-outline">Perbarui Kata Sandi</button>
            </form>
          </div>
        </div>

        <div class="col-6">
          <div class="card">
            <div class="card-header">
              <h2 class="title-lg">Notifikasi (${myNotifs.filter(n => !n.read).length} belum dibaca)</h2>
              <button type="button" class="btn btn-outline btn-sm" id="mark-all-read-btn">Tandai Semua Dibaca</button>
            </div>
            ${myNotifs.length === 0 ? `<p class="body-sm text-muted">Belum ada notifikasi.</p>` : `
              <div class="flex flex-col gap-3">
                ${myNotifs.map(n => `
                  <div class="card card-compact" style="background:${n.read ? 'var(--color-bg)' : 'var(--color-primary-container)'};">
                    <div class="flex justify-between items-center mb-1">
                      <span class="label-lg">${escapeHTML(n.title)}</span>
                      <span class="label-sm text-muted">${n.read ? 'Dibaca' : 'Baru'}</span>
                    </div>
                    <p class="body-sm text-muted mb-2" style="margin-top:0;">${escapeHTML(n.message)}</p>
                    <div class="flex justify-between items-center">
                      <span class="label-sm text-muted">${window.AppStore.formatDateTimeID(n.createdAt)}</span>
                      ${n.reportId ? `<a href="#/pelapor/laporan/${n.reportId}" class="btn btn-ghost btn-sm">Lihat Laporan</a>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    document.getElementById('profile-form').onsubmit = (e) => {
      e.preventDefault();
      const res = window.AppStore.updateProfile({
        fullName: document.getElementById('prof-name').value,
        phone: document.getElementById('prof-phone').value
      });
      if (res.ok) showToast('Profil berhasil diperbarui.', 'success');
    };

    document.getElementById('pass-form').onsubmit = (e) => {
      e.preventDefault();
      const res = window.AppStore.changePassword(
        document.getElementById('old-pass').value,
        document.getElementById('new-pass').value
      );
      if (!res.ok) showToast(res.error, 'error');
      else {
        showToast('Kata sandi berhasil diperbarui.', 'success');
        e.target.reset();
      }
    };

    document.getElementById('mark-all-read-btn').onclick = () => {
      window.AppStore.markAllNotificationsRead();
      showToast('Semua notifikasi ditandai telah dibaca.', 'success');
      renderProfil(root);
    };
  }

  return {
    renderDashboard,
    renderBuatLaporan,
    renderLaporanSaya,
    renderDetailLaporan,
    renderProfil
  };
})();
