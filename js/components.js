/* ==========================================================================
   Komponen UI Bersama — Badge Status, Ikon, Modal, Toast, Pagination, Peta
   ========================================================================== */

window.AppUI = (() => {
  const { STATUSES } = window.AppData;

  const ICONS = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    'alert-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    'check-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    'x-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    'check-square': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
    mapPin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
  };

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStatusBadge(status) {
    const cfg = STATUSES[status] || STATUSES['Menunggu verifikasi'];
    const iconSvg = ICONS[cfg.icon] || ICONS.clock;
    return `<span class="badge" style="background:${cfg.bg};color:${cfg.fg};" title="${escapeHTML(cfg.desc)}">${iconSvg}<span>${escapeHTML(status)}</span></span>`;
  }

  function renderCategoryBadge(categoryId) {
    const cat = window.AppStore.getCategory(categoryId);
    return `<span class="badge badge-cat"><span class="cat-dot" style="background:${cat.color};"></span><span>${escapeHTML(cat.name)}</span></span>`;
  }

  function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<div style="flex:1;">${escapeHTML(message)}</div>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 150ms ease';
      setTimeout(() => toast.remove(), 160);
    }, 3600);
  }

  function closeModal() {
    const existing = document.getElementById('app-modal-root');
    if (existing) existing.remove();
  }

  function showConfirmModal({
    title,
    message,
    consequences = '',
    confirmLabel = 'Konfirmasi',
    cancelLabel = 'Batal',
    danger = false,
    requireReason = false,
    reasonLabel = 'Alasan / Catatan',
    reasonPlaceholder = 'Tuliskan alasan atau catatan resmi...',
    onConfirm
  }) {
    closeModal();
    const root = document.createElement('div');
    root.id = 'app-modal-root';
    root.className = 'modal-backdrop';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');

    root.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h3 class="title-lg">${escapeHTML(title)}</h3>
          <button type="button" class="btn btn-ghost btn-sm" id="modal-close-x" aria-label="Tutup dialog">&times;</button>
        </div>
        <div class="modal-body">
          <p class="body-md" style="margin-top:0;">${escapeHTML(message)}</p>
          ${consequences ? `<div class="alert ${danger ? 'alert-error' : 'alert-warning'} mb-4">${escapeHTML(consequences)}</div>` : ''}
          ${requireReason ? `
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="modal-reason-input">${escapeHTML(reasonLabel)} <span class="required">*</span></label>
              <textarea id="modal-reason-input" class="form-control" placeholder="${escapeHTML(reasonPlaceholder)}"></textarea>
              <div id="modal-reason-error" class="form-error" style="display:none;">Field ini wajib diisi sebelum melanjutkan.</div>
            </div>
          ` : ''}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" id="modal-cancel-btn">${escapeHTML(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="modal-confirm-btn">${escapeHTML(confirmLabel)}</button>
        </div>
      </div>
    `;

    document.body.appendChild(root);

    document.getElementById('modal-close-x').onclick = closeModal;
    document.getElementById('modal-cancel-btn').onclick = closeModal;
    root.addEventListener('click', (e) => {
      if (e.target === root) closeModal();
    });

    document.getElementById('modal-confirm-btn').onclick = () => {
      let reason = '';
      if (requireReason) {
        const inp = document.getElementById('modal-reason-input');
        reason = inp.value.trim();
        if (!reason) {
          inp.classList.add('is-invalid');
          document.getElementById('modal-reason-error').style.display = 'block';
          inp.focus();
          return;
        }
      }
      closeModal();
      if (typeof onConfirm === 'function') onConfirm(reason);
    };
  }

  function showPhotoModal(src, title = 'Pratinjau Foto Kerusakan') {
    closeModal();
    const root = document.createElement('div');
    root.id = 'app-modal-root';
    root.className = 'modal-backdrop';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = `
      <div class="modal-box" style="max-width:760px;">
        <div class="modal-header">
          <h3 class="title-lg">${escapeHTML(title)}</h3>
          <button type="button" class="btn btn-ghost btn-sm" id="modal-close-x" aria-label="Tutup pratinjau">&times;</button>
        </div>
        <div class="modal-body" style="padding:16px;text-align:center;background:#0F172A;">
          <img src="${src}" alt="${escapeHTML(title)}" style="max-width:100%;max-height:68vh;object-fit:contain;border-radius:8px;" />
        </div>
      </div>
    `;
    document.body.appendChild(root);
    document.getElementById('modal-close-x').onclick = closeModal;
    root.addEventListener('click', (e) => { if (e.target === root) closeModal(); });
  }

  function renderPagination(total, page, pageSize, actionName) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (total <= pageSize) return '';
    let btns = '';
    for (let i = 1; i <= totalPages; i++) {
      btns += `<button type="button" class="btn btn-sm ${i === page ? 'btn-primary' : 'btn-outline'}" data-page-action="${actionName}" data-page="${i}">${i}</button>`;
    }
    return `
      <div class="pagination">
        <span class="body-sm text-muted">Menampilkan ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} dari ${total} data</span>
        <div class="pagination-pages">
          <button type="button" class="btn btn-sm btn-outline" ${page <= 1 ? 'disabled' : ''} data-page-action="${actionName}" data-page="${page - 1}">Sebelumnya</button>
          ${btns}
          <button type="button" class="btn btn-sm btn-outline" ${page >= totalPages ? 'disabled' : ''} data-page-action="${actionName}" data-page="${page + 1}">Berikutnya</button>
        </div>
      </div>
    `;
  }

  // Konversi koordinat geografis Lampung Selatan (Lat: -5.92..-5.25, Lng: 105.12..105.85) ke koordinat SVG (800x480)
  function geoToSvg(lat, lng) {
    const minLat = -5.92, maxLat = -5.25;
    const minLng = 105.12, maxLng = 105.85;
    const x = ((lng - minLng) / (maxLng - minLng)) * 720 + 40;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 400 + 40;
    return { x: Math.max(24, Math.min(776, x)), y: Math.max(24, Math.min(456, y)) };
  }

  function svgToGeo(x, y) {
    const minLat = -5.92, maxLat = -5.25;
    const minLng = 105.12, maxLng = 105.85;
    const lng = ((x - 40) / 720) * (maxLng - minLng) + minLng;
    const lat = maxLat - ((y - 40) / 400) * (maxLat - minLat);
    return {
      lat: Number(lat.toFixed(5)),
      lng: Number(lng.toFixed(5))
    };
  }

  function mountInteractiveMap(containerEl, {
    reports = [],
    pickMode = false,
    pickedLat = null,
    pickedLng = null,
    onPick = null,
    onSelectReport = null,
    compact = false
  }) {
    if (!containerEl) return;

    // Jika Leaflet tersedia (online), tampilkan peta jalan asli OpenStreetMap Kab. Lampung Selatan
    if (typeof window.L !== 'undefined') {
      const mapId = 'leaflet-map-' + Math.random().toString(36).slice(2, 9);
      containerEl.innerHTML = `<div id="${mapId}" class="map-container ${compact ? 'map-container-sm' : ''}"></div>`;
      const mapEl = document.getElementById(mapId);

      const centerLat = (pickMode && pickedLat) ? pickedLat : -5.5850;
      const centerLng = (pickMode && pickedLng) ? pickedLng : 105.5150;
      const initialZoom = (pickMode && pickedLat) ? 12 : 10;

      const map = window.L.map(mapEl, { scrollWheelZoom: false }).setView([centerLat, centerLng], initialZoom);
      const googleStreets = window.L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&hl=id&x={x}&y={y}&z={z}', {
        attribution: '&copy; Google Maps',
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20
      });
      const googleHybrid = window.L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&hl=id&x={x}&y={y}&z={z}', {
        attribution: '&copy; Google Maps Satelit',
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20
      });

      googleStreets.addTo(map);
      window.L.control.layers(
        { 'Google Maps (Jalan)': googleStreets, 'Google Maps (Satelit)': googleHybrid },
        null,
        { position: 'topright' }
      ).addTo(map);

      let tileErrorCount = 0;
      googleStreets.on('tileerror', () => {
        tileErrorCount++;
        if (tileErrorCount >= 4) {
          map.remove();
          renderSvgFallback();
        }
      });

      reports.filter(r => r.lat && r.lng).forEach(r => {
        const cat = window.AppStore.getCategory(r.categoryId);
        const marker = window.L.circleMarker([r.lat, r.lng], {
          radius: 9,
          fillColor: cat.color,
          color: '#FFFFFF',
          weight: 2.5,
          opacity: 1,
          fillOpacity: 0.95
        }).addTo(map);

        const popupHtml = `
          <div style="min-width:210px;font-family:Inter,sans-serif;">
            <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#64748B;margin-bottom:4px;">${escapeHTML(r.reportNumber)}</div>
            <div style="font-weight:700;font-size:14px;color:#0F172A;margin-bottom:6px;">${escapeHTML(r.title)}</div>
            <div style="margin-bottom:6px;">${renderStatusBadge(r.status)}</div>
            <div style="font-size:12px;color:#64748B;margin-bottom:8px;">${escapeHTML(r.publicArea)}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${onSelectReport ? `<button type="button" class="btn btn-primary btn-sm leaflet-detail-btn" data-rid="${r.id}">Lihat Detail</button>` : ''}
              <a href="https://www.google.com/maps?q=${r.lat},${r.lng}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Buka Google Maps</a>
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml);
      });

      map.on('popupopen', (e) => {
        const node = e.popup.getElement();
        if (!node || !onSelectReport) return;
        const btn = node.querySelector('.leaflet-detail-btn');
        if (btn) {
          btn.onclick = () => {
            const rep = reports.find(r => r.id === btn.getAttribute('data-rid'));
            if (rep) onSelectReport(rep);
          };
        }
      });

      let pickedMarker = null;
      if (pickMode) {
        if (pickedLat && pickedLng) {
          pickedMarker = window.L.circleMarker([pickedLat, pickedLng], {
            radius: 10, fillColor: '#1E3A8A', color: '#FFFFFF', weight: 3, fillOpacity: 1
          }).addTo(map).bindTooltip('Titik Dipilih', { permanent: true, direction: 'top' });
        }
        map.getContainer().style.cursor = 'crosshair';
        map.on('click', (e) => {
          const lat = Number(e.latlng.lat.toFixed(5));
          const lng = Number(e.latlng.lng.toFixed(5));
          if (pickedMarker) map.removeLayer(pickedMarker);
          pickedMarker = window.L.circleMarker([lat, lng], {
            radius: 10, fillColor: '#1E3A8A', color: '#FFFFFF', weight: 3, fillOpacity: 1
          }).addTo(map).bindTooltip('Titik Dipilih', { permanent: true, direction: 'top' });
          if (typeof onPick === 'function') onPick(lat, lng);
        });
      }

      setTimeout(() => map.invalidateSize(), 80);
      return;
    }

    renderSvgFallback();

    function renderSvgFallback() {
    // Fallback SVG Topografis (jika offline atau tile terblokir)
    let zoom = 1;
    let selectedReport = null;

    function render() {
      const { districts } = window.AppStore.getState();
      const districtLabels = districts.map(d => {
        const pt = geoToSvg(d.lat, d.lng);
        return `
          <g transform="translate(${pt.x}, ${pt.y})" opacity="0.82">
            <circle r="3.5" fill="#475569" stroke="#FFFFFF" stroke-width="1"></circle>
            <text x="6" y="4" font-size="10" font-weight="600" font-family="Inter, sans-serif" fill="#334155">${escapeHTML(d.name)}</text>
          </g>
        `;
      }).join('');

      const markers = reports.filter(r => r.lat && r.lng).map(r => {
        const pt = geoToSvg(r.lat, r.lng);
        const cat = window.AppStore.getCategory(r.categoryId);
        const isSel = selectedReport && selectedReport.id === r.id;
        return `
          <g class="map-marker" data-report-id="${r.id}" transform="translate(${pt.x}, ${pt.y})" style="cursor:pointer;">
            <circle r="${isSel ? 18 : 13}" fill="${cat.color}" opacity="${isSel ? 0.25 : 0.14}"></circle>
            <circle r="${isSel ? 9 : 7}" fill="${cat.color}" stroke="#FFFFFF" stroke-width="2.5"></circle>
            <title>${escapeHTML(r.reportNumber)} — ${escapeHTML(r.title)}</title>
          </g>
        `;
      }).join('');

      let pickedMarker = '';
      if (pickMode && pickedLat && pickedLng) {
        const pt = geoToSvg(pickedLat, pickedLng);
        pickedMarker = `
          <g transform="translate(${pt.x}, ${pt.y})">
            <circle r="16" fill="#1E3A8A" opacity="0.2"></circle>
            <circle r="8" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="3"></circle>
            <text x="12" y="4" font-size="11" font-weight="700" fill="#1E3A8A">Titik Dipilih</text>
          </g>
        `;
      }

      const vbW = 800 / zoom;
      const vbH = 480 / zoom;
      const vbX = (800 - vbW) / 2;
      const vbY = (480 - vbH) / 2;

      containerEl.innerHTML = `
        <div class="map-container ${compact ? 'map-container-sm' : ''}">
          <svg class="map-svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="sea-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#BAE6FD"/>
                <stop offset="100%" stop-color="#7DD3FC"/>
              </linearGradient>
              <linearGradient id="land-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#F0FDF4"/>
                <stop offset="60%" stop-color="#F8FAFC"/>
                <stop offset="100%" stop-color="#ECFDF5"/>
              </linearGradient>
              <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#94A3B8" stroke-width="0.6" opacity="0.28"/>
              </pattern>
            </defs>
            <rect width="800" height="480" fill="url(#sea-grad)"/>
            <path d="M 60 35 L 360 25 L 620 75 L 745 215 L 735 375 L 620 445 L 480 430 L 385 335 L 265 250 L 115 180 Z" fill="url(#land-grad)" stroke="#64748B" stroke-width="2"/>
            <!-- Kontur Gunung Rajabasa & Area Hijau -->
            <ellipse cx="560" cy="360" rx="58" ry="38" fill="#BBF7D0" opacity="0.55"/>
            <ellipse cx="560" cy="360" rx="30" ry="20" fill="#86EFAC" opacity="0.6"/>
            <!-- Jalur Arteri Lintas Sumatera & Tol -->
            <path d="M 110 85 Q 300 180 490 320 T 680 420" fill="none" stroke="#F59E0B" stroke-width="3" stroke-dasharray="6 4" opacity="0.75"/>
            <path d="M 140 70 Q 330 160 520 295 T 690 405" fill="none" stroke="#1E3A8A" stroke-width="2" opacity="0.5"/>
            <rect width="800" height="480" fill="url(#map-grid)"/>
            <text x="595" y="460" font-size="11" font-weight="600" fill="#0369A1" opacity="0.8">Selat Sunda / Bakauheni</text>
            <text x="24" y="28" font-size="11" font-weight="700" fill="#1E3A8A">Peta Topografis Kab. Lampung Selatan</text>
            ${districtLabels}
            ${markers}
            ${pickedMarker}
          </svg>
          <div class="map-controls">
            <button type="button" class="btn btn-outline btn-sm" id="map-zoom-in" title="Perbesar">+</button>
            <button type="button" class="btn btn-outline btn-sm" id="map-zoom-out" title="Perkecil">−</button>
            <button type="button" class="btn btn-outline btn-sm" id="map-zoom-reset" title="Reset tampilan">Reset</button>
          </div>
          ${selectedReport ? `
            <div class="map-popup">
              <div class="flex justify-between items-center mb-2">
                <span class="mono">${escapeHTML(selectedReport.reportNumber)}</span>
                <button type="button" class="btn btn-ghost btn-sm" id="map-popup-close" aria-label="Tutup popup">&times;</button>
              </div>
              <div class="title-md mb-2">${escapeHTML(selectedReport.title)}</div>
              <div class="flex flex-wrap gap-2 mb-2">
                ${renderCategoryBadge(selectedReport.categoryId)}
                ${renderStatusBadge(selectedReport.status)}
              </div>
              <div class="body-sm text-muted mb-2">${escapeHTML(selectedReport.publicArea)}</div>
              ${onSelectReport ? `<button type="button" class="btn btn-primary btn-sm" id="map-popup-detail">Lihat Detail</button>` : ''}
            </div>
          ` : ''}
        </div>
      `;

      containerEl.querySelector('#map-zoom-in').onclick = () => { zoom = Math.min(2.2, zoom + 0.3); render(); };
      containerEl.querySelector('#map-zoom-out').onclick = () => { zoom = Math.max(1, zoom - 0.3); render(); };
      containerEl.querySelector('#map-zoom-reset').onclick = () => { zoom = 1; selectedReport = null; render(); };

      if (selectedReport) {
        containerEl.querySelector('#map-popup-close').onclick = () => { selectedReport = null; render(); };
        const detBtn = containerEl.querySelector('#map-popup-detail');
        if (detBtn && onSelectReport) {
          detBtn.onclick = () => onSelectReport(selectedReport);
        }
      }

      containerEl.querySelectorAll('.map-marker').forEach(el => {
        el.onclick = (e) => {
          e.stopPropagation();
          const rid = el.getAttribute('data-report-id');
          selectedReport = reports.find(r => r.id === rid) || null;
          render();
        };
      });

      if (pickMode) {
        const svgEl = containerEl.querySelector('.map-svg');
        svgEl.style.cursor = 'crosshair';
        svgEl.onclick = (e) => {
          const rect = svgEl.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * vbW + vbX;
          const relY = ((e.clientY - rect.top) / rect.height) * vbH + vbY;
          const geo = svgToGeo(relX, relY);
          pickedLat = geo.lat;
          pickedLng = geo.lng;
          if (typeof onPick === 'function') onPick(geo.lat, geo.lng);
          render();
        };
      }
    }

    render();
    }
  }

  return {
    ICONS,
    escapeHTML,
    renderStatusBadge,
    renderCategoryBadge,
    showToast,
    showConfirmModal,
    showPhotoModal,
    closeModal,
    renderPagination,
    mountInteractiveMap
  };
})();
