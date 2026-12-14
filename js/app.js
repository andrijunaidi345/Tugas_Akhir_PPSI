/* ==========================================================================
   Router Utama, Layout Shell (Publik & Internal), dan Penjaga Hak Akses (RBAC)
   ========================================================================== */

(() => {
  const { escapeHTML, showToast, ICONS } = window.AppUI;

  const PUBLIC_ROUTES = ['beranda', 'panduan', 'peta', 'lacak', 'masuk', 'daftar', 'lupa-sandi', 'status'];

  function parseHash() {
    const raw = (window.location.hash || '#/beranda').slice(1);
    const [pathPart, queryPart] = raw.split('?');
    const segments = pathPart.split('/').filter(Boolean);
    const query = new URLSearchParams(queryPart || '');
    return { path: '/' + segments.join('/'), segments, query };
  }

  function renderGovTopBar() {
    return `
      <div class="gov-topbar no-print">
        <div class="container flex justify-between items-center flex-wrap gap-2">
          <div>Dinas Pekerjaan Umum dan Penataan Ruang &bull; Kabupaten Lampung Selatan</div>
          <div class="flex items-center gap-4">
            <span>Jl. Indra Bangsawan No. 1, Kalianda</span>
            <span>Senin–Jumat, 08.00–16.00 WIB</span>
          </div>
        </div>
      </div>
    `;
  }

  function getPublicNavbarItems(user) {
    if (!user || user.role === 'pelapor') {
      return [
        { slug: 'beranda', href: '#/beranda', label: 'Beranda' },
        { slug: 'buat', href: '#/pelapor/buat-laporan', label: 'Buat Laporan', match: '/pelapor/buat-laporan' },
        { slug: 'peta', href: '#/peta', label: 'Peta Laporan' },
        { slug: 'lacak', href: '#/lacak', label: 'Lacak Laporan' },
        { slug: 'panduan', href: '#/panduan', label: 'Panduan' }
      ];
    }
    if (user.role === 'admin') {
      return [
        { slug: 'beranda', href: '#/beranda', label: 'Beranda' },
        { slug: 'admin-dash', href: '#/admin/dashboard', label: 'Dashboard Admin', match: '/admin/dashboard' },
        { slug: 'admin-lap', href: '#/admin/laporan', label: 'Daftar Laporan', match: '/admin/laporan' },
        { slug: 'admin-asg', href: '#/admin/penugasan', label: 'Penugasan', match: '/admin/penugasan' },
        { slug: 'peta', href: '#/peta', label: 'Peta Laporan' }
      ];
    }
    if (user.role === 'petugas') {
      return [
        { slug: 'beranda', href: '#/beranda', label: 'Beranda' },
        { slug: 'petugas-dash', href: '#/petugas/dashboard', label: 'Tugas Lapangan', match: '/petugas/dashboard' },
        { slug: 'petugas-ver', href: '#/petugas/verifikasi', label: 'Form Verifikasi', match: '/petugas/verifikasi' },
        { slug: 'peta', href: '#/peta', label: 'Peta Laporan' }
      ];
    }
    if (user.role === 'pengawas') {
      return [
        { slug: 'beranda', href: '#/beranda', label: 'Beranda' },
        { slug: 'pengawas-dash', href: '#/pengawas/dashboard', label: 'Dashboard Pengawasan', match: '/pengawas/dashboard' },
        { slug: 'pengawas-sla', href: '#/pengawas/sla', label: 'Pemantauan SLA', match: '/pengawas/sla' },
        { slug: 'peta', href: '#/peta', label: 'Peta Laporan' }
      ];
    }
    return [
      { slug: 'beranda', href: '#/beranda', label: 'Beranda' },
      { slug: 'pimpinan-dash', href: '#/pimpinan/dashboard', label: 'Dashboard Eksekutif', match: '/pimpinan/dashboard' },
      { slug: 'pimpinan-pdf', href: '#/pimpinan/cetak-rekap', label: 'Cetak Rekap PDF', match: '/pimpinan/cetak-rekap' },
      { slug: 'peta', href: '#/peta', label: 'Peta Laporan' }
    ];
  }

  function getInitials(name) {
    return String(name || 'U').split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  }

  function confirmLogout(user) {
    window.AppUI.showConfirmModal({
      title: 'Keluar dari Sesi Akun',
      message: `Anda akan keluar dari akun ${user ? user.fullName : 'saat ini'}.`,
      consequences: 'Anda perlu masuk kembali untuk mengakses dashboard dan fitur sesuai peran Anda.',
      confirmLabel: 'Ya, Keluar',
      danger: true,
      onConfirm: () => {
        window.AppStore.logout();
        showToast('Anda telah berhasil keluar dari sistem.', 'info');
        window.location.hash = '#/masuk';
      }
    });
  }

  function renderTopNavbar(activeSlug, currentPath, user) {
    const navItems = getPublicNavbarItems(user);
    const dashboardHref = user
      ? (user.role === 'admin' ? '#/admin/dashboard' : user.role === 'petugas' ? '#/petugas/dashboard' : user.role === 'pengawas' ? '#/pengawas/dashboard' : user.role === 'pimpinan' ? '#/pimpinan/dashboard' : '#/pelapor/dashboard')
      : '#/masuk';

    const isItemActive = (n) => {
      if (activeSlug && activeSlug === n.slug) return true;
      if (currentPath && n.match && (currentPath === n.match || currentPath.startsWith(n.match + '/'))) return true;
      return false;
    };

    return `
      <header class="public-header no-print">
        <div class="container public-nav-inner">
          <a href="#/beranda" class="brand">
            <div class="brand-mark"><img src="assets/logo-lampung-selatan.webp" alt="Logo Kabupaten Lampung Selatan" class="brand-logo" /></div>
            <div class="brand-text">
              <span class="brand-title">Monitoring Infrastruktur</span>
              <span class="brand-subtitle">Kabupaten Lampung Selatan</span>
            </div>
          </a>

          <nav class="nav-links" aria-label="Navigasi Utama">
            ${navItems.map(n => `<a href="${n.href}" class="nav-link ${isItemActive(n) ? 'active' : ''}">${n.label}</a>`).join('')}
          </nav>

          <div class="nav-actions">
            ${user ? `
              <div class="user-menu-wrap">
                <button type="button" id="user-menu-trigger" class="user-menu-trigger" aria-haspopup="true" aria-expanded="false">
                  <span class="user-avatar">${escapeHTML(getInitials(user.fullName))}</span>
                  <span class="user-menu-meta">
                    <span class="user-menu-name">${escapeHTML(user.fullName)}</span>
                    <span class="user-menu-role">${escapeHTML(window.AppData.ROLE_LABELS[user.role])}</span>
                  </span>
                  <span style="font-size:10px;color:var(--color-text-secondary);">&#9662;</span>
                </button>
                <div id="user-dropdown" class="user-dropdown" role="menu">
                  <div class="user-dropdown-header">
                    <div class="label-lg">${escapeHTML(user.fullName)}</div>
                    <div class="body-sm text-muted">${escapeHTML(user.email)}</div>
                    <span class="role-pill mt-2">${escapeHTML(window.AppData.ROLE_LABELS[user.role])}</span>
                  </div>
                  <a href="${dashboardHref}" class="user-dropdown-item">Dashboard Saya</a>
                  ${user.role === 'pelapor' ? `<a href="#/pelapor/profil" class="user-dropdown-item">Profil &amp; Notifikasi</a>` : ''}
                  <div style="border-top:1px solid var(--color-outline);margin:4px 0;"></div>
                  <button type="button" id="pub-logout-btn" class="user-dropdown-item danger">Keluar dari Akun</button>
                </div>
              </div>
            ` : `
              <a href="#/masuk" class="btn btn-outline btn-sm btn-hide-mobile">Masuk</a>
              <a href="#/daftar" class="btn btn-primary btn-sm btn-hide-mobile">Daftar</a>
            `}
            <button type="button" id="pub-mobile-toggle" class="mobile-menu-btn" aria-label="Buka menu navigasi">${ICONS.menu}</button>
          </div>
        </div>
        <div id="pub-mobile-drawer" class="mobile-nav-drawer">
          ${navItems.map(n => `<a href="${n.href}" class="nav-link ${isItemActive(n) ? 'active' : ''}">${n.label}</a>`).join('')}
          <div class="flex gap-2 mt-2">
            ${user
              ? `<a href="${dashboardHref}" class="btn btn-primary w-full">Dashboard Saya</a><button type="button" id="mob-logout-btn" class="btn btn-outline w-full" style="color:var(--color-error);">Keluar</button>`
              : `<a href="#/masuk" class="btn btn-outline w-full">Masuk</a><a href="#/daftar" class="btn btn-primary w-full">Daftar</a>`}
          </div>
        </div>
      </header>
    `;
  }

  function bindNavbarEvents() {
    const toggleBtn = document.getElementById('pub-mobile-toggle');
    const drawer = document.getElementById('pub-mobile-drawer');
    if (toggleBtn && drawer) {
      toggleBtn.onclick = () => drawer.classList.toggle('open');
    }

    const userTrigger = document.getElementById('user-menu-trigger');
    const userDropdown = document.getElementById('user-dropdown');
    if (userTrigger && userDropdown) {
      userTrigger.onclick = (e) => {
        e.stopPropagation();
        const isOpen = userDropdown.classList.toggle('open');
        userTrigger.setAttribute('aria-expanded', String(isOpen));
      };
      document.addEventListener('click', (e) => {
        if (!userTrigger.contains(e.target) && !userDropdown.contains(e.target)) {
          userDropdown.classList.remove('open');
          userTrigger.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const user = window.AppStore.getCurrentUser();
    const outBtn = document.getElementById('pub-logout-btn');
    if (outBtn) {
      outBtn.onclick = () => confirmLogout(user);
    }
    const mobOutBtn = document.getElementById('mob-logout-btn');
    if (mobOutBtn) {
      mobOutBtn.onclick = () => confirmLogout(user);
    }
  }

  function renderPublicShell(activeSlug, user, contentRenderer) {
    const app = document.getElementById('app');

    app.innerHTML = `
      ${renderGovTopBar()}
      ${renderTopNavbar(activeSlug, '', user)}

      <main id="page-root"></main>

      <footer class="public-footer">
        <div class="container">
          <div class="grid-12">
            <div class="col-6">
              <div class="flex items-center gap-3 mb-3">
                <img src="assets/logo-lampung-selatan.webp" alt="Logo Kabupaten Lampung Selatan" style="width:44px;height:44px;object-fit:contain;background:#fff;border-radius:8px;padding:3px;" />
                <div class="title-lg" style="color:#FFFFFF;">Monitoring Infrastruktur Kabupaten Lampung Selatan</div>
              </div>
              <p class="body-sm" style="color:#94A3B8;max-width:460px;">
                Sistem layanan pengaduan kerusakan dan pemantauan tindak lanjut infrastruktur daerah secara transparan dan akuntabel.
              </p>
            </div>
            <div class="col-3">
              <div class="label-lg mb-2" style="color:#FFFFFF;">Layanan Publik</div>
              <div class="flex flex-col gap-2 body-sm">
                <a href="#/beranda">Beranda</a>
                <a href="#/peta">Peta Laporan Publik</a>
                <a href="#/lacak">Lacak Status Laporan</a>
                <a href="#/panduan">Panduan Pengaduan</a>
              </div>
            </div>
            <div class="col-3">
              <div class="label-lg mb-2" style="color:#FFFFFF;">Halaman Status</div>
              <div class="flex flex-col gap-2 body-sm">
                <a href="#/status/403">Akses Ditolak (403)</a>
                <a href="#/status/404">Tidak Ditemukan (404)</a>
                <a href="#/status/500">Gangguan Server (500)</a>
                <a href="#/status/sesi-berakhir">Sesi Berakhir</a>
              </div>
            </div>
          </div>
          <div class="body-sm mt-6" style="border-top:1px solid #1E293B;padding-top:16px;color:#64748B;">
            &copy; 2026 Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Lampung Selatan. Seluruh hak cipta dilindungi.
          </div>
        </div>
      </footer>
    `;

    bindNavbarEvents();
    bindSimBannerEvents();
    contentRenderer(document.getElementById('page-root'));
  }

  function getSidebarMenu(role) {
    if (role === 'pelapor') {
      return [
        { section: 'Layanan Pengaduan', items: [
          { href: '#/pelapor/dashboard', label: 'Dashboard Saya' },
          { href: '#/pelapor/buat-laporan', label: 'Buat Laporan Baru' },
          { href: '#/pelapor/laporan-saya', label: 'Laporan Saya' }
        ]},
        { section: 'Informasi & Akun', items: [
          { href: '#/lacak', label: 'Lacak Nomor Laporan' },
          { href: '#/panduan', label: 'Panduan Pengaduan' },
          { href: '#/pelapor/profil', label: 'Profil & Notifikasi' }
        ]}
      ];
    }
    if (role === 'admin') {
      return [
        { section: 'Manajemen Laporan', items: [
          { href: '#/admin/dashboard', label: 'Dashboard Operasional' },
          { href: '#/admin/laporan', label: 'Daftar & Verifikasi Laporan' },
          { href: '#/admin/penugasan', label: 'Penugasan Petugas' }
        ]},
        { section: 'Administrasi Sistem', items: [
          { href: '#/admin/master-data', label: 'Master Data' },
          { href: '#/admin/rekap-audit', label: 'Rekap & Audit Log' }
        ]}
      ];
    }
    if (role === 'petugas') {
      return [
        { section: 'Tugas Lapangan', items: [
          { href: '#/petugas/dashboard', label: 'Daftar Tugas Saya' },
          { href: '#/petugas/verifikasi', label: 'Form Verifikasi Mobile' }
        ]},
        { section: 'Referensi Wilayah', items: [
          { href: '#/peta', label: 'Peta Sebaran Laporan' }
        ]}
      ];
    }
    if (role === 'pengawas') {
      return [
        { section: 'Pengawasan (Hanya Baca)', items: [
          { href: '#/pengawas/dashboard', label: 'Dashboard Pengawasan' },
          { href: '#/pengawas/sla', label: 'Pemantauan SLA & Tertunda' },
          { href: '#/pengawas/audit', label: 'Pantau Audit Aktivitas' }
        ]},
        { section: 'Pemetaan Wilayah', items: [
          { href: '#/peta', label: 'Peta Sebaran Kerusakan' }
        ]}
      ];
    }
    return [
      { section: 'Eksekutif (Hanya Baca)', items: [
        { href: '#/pimpinan/dashboard', label: 'Dashboard Eksekutif' },
        { href: '#/pimpinan/cetak-rekap', label: 'Cetak Laporan Resmi PDF' }
      ]}
    ];
  }

  function renderInternalShell(currentPath, user, contentRenderer) {
    const app = document.getElementById('app');
    const sections = getSidebarMenu(user.role);

    app.innerHTML = `
      ${renderGovTopBar()}
      ${renderTopNavbar('', currentPath, user)}
      <div class="app-shell">
        <div id="sidebar-backdrop" class="sidebar-backdrop"></div>
        <aside id="app-sidebar" class="sidebar no-print">
          <nav class="sidebar-nav" aria-label="Navigasi Internal">
            ${sections.map(sec => `
              <div class="sidebar-section-label">${sec.section}</div>
              ${sec.items.map(it => {
                const itPath = it.href.slice(1);
                const isActive = currentPath === itPath || (itPath !== '/beranda' && currentPath.startsWith(itPath + '/'));
                return `<a href="${it.href}" class="sidebar-link ${isActive ? 'active' : ''}">${it.label}</a>`;
              }).join('')}
            `).join('')}
          </nav>
          <div class="sidebar-footer">
            <div class="label-lg">${escapeHTML(user.fullName)}</div>
            <div class="body-sm text-muted mb-3">${escapeHTML(window.AppData.ROLE_LABELS[user.role])}</div>
            <button type="button" id="int-logout-btn" class="btn btn-outline btn-sm w-full">Keluar</button>
          </div>
        </aside>

        <div class="app-main">
          <header class="app-topbar no-print">
            <div class="flex items-center gap-3">
              <button type="button" id="int-mobile-menu" class="mobile-menu-btn" aria-label="Buka menu samping">${ICONS.menu}</button>
              <span class="role-pill">${escapeHTML(window.AppData.ROLE_LABELS[user.role])}</span>
            </div>
          </header>
          <main id="page-root" class="app-content"></main>
        </div>
      </div>
    `;

    bindNavbarEvents();

    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    document.getElementById('int-mobile-menu').onclick = () => {
      sidebar.classList.add('open');
      backdrop.classList.add('open');
    };
    backdrop.onclick = () => {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    };
    document.getElementById('int-logout-btn').onclick = () => confirmLogout(user);

    bindSimBannerEvents();
    contentRenderer(document.getElementById('page-root'));
  }

  function bindSimBannerEvents() {
    // Dipertahankan untuk kompatibilitas pemanggilan internal
  }

  function route() {
    const { path, segments, query } = parseHash();
    const user = window.AppStore.getCurrentUser();
    const area = segments[0] || 'beranda';

    // Area Publik
    if (PUBLIC_ROUTES.includes(area)) {
      if (area === 'beranda') return renderPublicShell('beranda', user, r => window.PublicPages.renderBeranda(r));
      if (area === 'panduan') return renderPublicShell('panduan', user, r => window.PublicPages.renderPanduan(r));
      if (area === 'peta') return renderPublicShell('peta', user, r => window.PublicPages.renderPetaPublik(r, query));
      if (area === 'lacak') return renderPublicShell('lacak', user, r => window.PublicPages.renderLacak(r, query));
      if (area === 'masuk' || area === 'daftar' || area === 'lupa-sandi') {
        return renderPublicShell(area, user, r => window.PublicPages.renderAuth(r, area));
      }
      if (area === 'status') {
        return renderPublicShell('status', user, r => window.PublicPages.renderStatusSistem(r, segments[1] || '404'));
      }
    }

    // Penjaga Autentikasi untuk Area Internal
    if (!user) {
      showToast('Silakan masuk terlebih dahulu untuk mengakses halaman ini.', 'info');
      window.location.hash = '#/masuk';
      return;
    }

    // Area Pelapor
    if (area === 'pelapor') {
      if (user.role !== 'pelapor') {
        return renderPublicShell('', user, r => window.PublicPages.renderStatusSistem(r, '403'));
      }
      const sub = segments[1] || 'dashboard';
      if (sub === 'dashboard') return renderInternalShell(path, user, r => window.PelaporPages.renderDashboard(r));
      if (sub === 'buat-laporan') return renderInternalShell(path, user, r => window.PelaporPages.renderBuatLaporan(r));
      if (sub === 'laporan-saya') return renderInternalShell(path, user, r => window.PelaporPages.renderLaporanSaya(r));
      if (sub === 'laporan' && segments[2]) return renderInternalShell(path, user, r => window.PelaporPages.renderDetailLaporan(r, segments[2]));
      if (sub === 'profil') return renderInternalShell(path, user, r => window.PelaporPages.renderProfil(r));
    }

    // Area Admin
    if (area === 'admin') {
      if (user.role !== 'admin') {
        return renderPublicShell('', user, r => window.PublicPages.renderStatusSistem(r, '403'));
      }
      const sub = segments[1] || 'dashboard';
      if (sub === 'dashboard') return renderInternalShell(path, user, r => window.AdminPages.renderDashboard(r));
      if (sub === 'laporan' && segments[2]) return renderInternalShell(path, user, r => window.AdminPages.renderDetailPemeriksaan(r, segments[2]));
      if (sub === 'laporan') return renderInternalShell(path, user, r => window.AdminPages.renderDaftarLaporan(r));
      if (sub === 'penugasan') return renderInternalShell(path, user, r => window.AdminPages.renderPenugasan(r));
      if (sub === 'master-data') return renderInternalShell(path, user, r => window.AdminPages.renderMasterData(r));
      if (sub === 'rekap-audit') return renderInternalShell(path, user, r => window.AdminPages.renderRekapAudit(r));
    }

    // Area Petugas Lapangan
    if (area === 'petugas') {
      if (user.role !== 'petugas' && user.role !== 'admin') {
        return renderPublicShell('', user, r => window.PublicPages.renderStatusSistem(r, '403'));
      }
      const sub = segments[1] || 'dashboard';
      if (sub === 'dashboard') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderPetugasDashboard(r));
      if (sub === 'verifikasi') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderFormVerifikasi(r, segments[2] || null));
    }

    // Area Pengawas
    if (area === 'pengawas') {
      if (user.role !== 'pengawas' && user.role !== 'admin') {
        return renderPublicShell('', user, r => window.PublicPages.renderStatusSistem(r, '403'));
      }
      const sub = segments[1] || 'dashboard';
      if (sub === 'dashboard') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderPengawasDashboard(r));
      if (sub === 'sla') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderPengawasSLA(r));
      if (sub === 'audit') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderPengawasAudit(r));
    }

    // Area Pimpinan
    if (area === 'pimpinan') {
      if (user.role !== 'pimpinan' && user.role !== 'admin') {
        return renderPublicShell('', user, r => window.PublicPages.renderStatusSistem(r, '403'));
      }
      const sub = segments[1] || 'dashboard';
      if (sub === 'dashboard') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderPimpinanDashboard(r));
      if (sub === 'cetak-rekap') return renderInternalShell(path, user, r => window.PetugasPimpinanPages.renderCetakRekap(r));
    }

    return renderPublicShell('status', user, r => window.PublicPages.renderStatusSistem(r, '404'));
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', () => {
    if (!window.location.hash) window.location.hash = '#/beranda';
    route();
  });
})();
