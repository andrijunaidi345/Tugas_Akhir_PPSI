/* ==========================================================================
   State Store & Aturan Bisnis (RBAC + Persistensi LocalStorage)
   ========================================================================== */

window.AppStore = (() => {
  const { STORAGE_KEY, createSeedState, STATUSES } = window.AppData;

  let state = null;
  state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.reports) && Array.isArray(parsed.users)) {
          if (!Array.isArray(parsed.followUpActions)) parsed.followUpActions = [];
          // Pastikan seluruh akun bawaan (termasuk peran Pengawas dan instansi baru) tersedia meski localStorage lama
          const seed = createSeedState();
          let migrated = false;
          seed.users.forEach(su => {
            if (!parsed.users.some(u => u.id === su.id || u.email === su.email)) {
              parsed.users.push(su);
              migrated = true;
            }
          });
          // Migrasi nama akun petugas bawaan pada cache localStorage lama
          const officerMigrations = [
            { id: 'usr-petugas-1', oldName: 'Ahmad Fauzi' },
            { id: 'usr-petugas-2', oldName: 'Dedi Kurniawan' }
          ];
          const replaceNameInFields = (list, fields, oldName, newName) => {
            if (!Array.isArray(list)) return;
            const pattern = new RegExp(oldName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
            list.forEach(item => {
              fields.forEach(field => {
                if (typeof item[field] === 'string' && item[field].includes(oldName)) {
                  item[field] = item[field].replace(pattern, newName);
                  migrated = true;
                }
              });
            });
          };
          officerMigrations.forEach(({ id, oldName }) => {
            const seedOfficer = seed.users.find(su => su.id === id);
            if (!seedOfficer) return;
            const storedOfficer = parsed.users.find(u => u.id === id);
            if (storedOfficer && storedOfficer.fullName === oldName) {
              storedOfficer.fullName = seedOfficer.fullName;
              migrated = true;
            }
            replaceNameInFields(parsed.history, ['reason', 'actorName'], oldName, seedOfficer.fullName);
            replaceNameInFields(parsed.followUpActions, ['actorName'], oldName, seedOfficer.fullName);
            replaceNameInFields(parsed.auditLogs, ['actorName', 'detail'], oldName, seedOfficer.fullName);
          });
          if (migrated) saveState(parsed);
          return parsed;
        }
      }
    } catch (e) {
      // Abaikan error parse dan gunakan seed
    }
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function saveState(next = state) {
    state = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Kapasitas localStorage penuh
    }
  }

  function resetDemoData() {
    const seed = createSeedState();
    saveState(seed);
    return state;
  }

  function getState() {
    return state;
  }

  function getCurrentUser() {
    if (!state.currentUserId) return null;
    return state.users.find(u => u.id === state.currentUserId && u.active) || null;
  }

  function login(email, password) {
    const user = state.users.find(
      u => u.email.toLowerCase() === String(email).trim().toLowerCase()
    );
    if (!user) return { ok: false, error: 'Email tidak terdaftar dalam sistem.' };
    if (!user.active) return { ok: false, error: 'Akun Anda sedang dinonaktifkan. Hubungi admin.' };
    if (user.password !== password) return { ok: false, error: 'Kata sandi yang Anda masukkan salah.' };
    state.currentUserId = user.id;
    addAudit(user.fullName, user.role, 'LOGIN', 'user', user.id, 'Masuk ke aplikasi.');
    saveState();
    return { ok: true, user };
  }

  function loginByRole(role) {
    const user = state.users.find(u => u.role === role && u.active);
    if (!user) return null;
    state.currentUserId = user.id;
    addAudit(user.fullName, user.role, 'DEMO_LOGIN', 'user', user.id, `Masuk cepat sebagai ${role}.`);
    saveState();
    return user;
  }

  function logout() {
    const u = getCurrentUser();
    if (u) {
      addAudit(u.fullName, u.role, 'LOGOUT', 'user', u.id, 'Keluar dari aplikasi.');
    }
    state.currentUserId = null;
    saveState();
  }

  function register({ fullName, email, phone, password }) {
    const exists = state.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { ok: false, error: 'Email sudah terdaftar. Silakan gunakan email lain atau masuk.' };
    const newUser = {
      id: 'usr-' + Date.now(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: 'pelapor',
      active: true,
      password
    };
    state.users.push(newUser);
    state.currentUserId = newUser.id;
    addAudit(newUser.fullName, 'pelapor', 'REGISTER', 'user', newUser.id, 'Pendaftaran akun pelapor baru.');
    saveState();
    return { ok: true, user: newUser };
  }

  function addAudit(actorName, role, action, entityType, entityId, detail) {
    state.auditLogs.unshift({
      id: 'aud-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      actorName,
      role,
      action,
      entityType,
      entityId,
      detail,
      createdAt: new Date().toISOString()
    });
  }

  function addNotification(userId, title, message, reportId) {
    if (!userId) return;
    state.notifications.unshift({
      id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      userId,
      title,
      message,
      reportId,
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  function createReport({ title, categoryId, districtId, publicArea, privateAddress, description, lat, lng, photos }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Anda harus masuk untuk mengirim laporan.' };

    const seq = String(state.nextSeq++).padStart(6, '0');
    const reportNumber = `LS-2026-${seq}`;
    const now = new Date().toISOString();

    const newReport = {
      id: 'rep-' + Date.now(),
      reportNumber,
      reporterId: user.id,
      categoryId,
      districtId,
      title: title.trim(),
      description: description.trim(),
      publicArea: publicArea.trim(),
      privateAddress: (privateAddress || '').trim(),
      lat: lat ? Number(lat) : null,
      lng: lng ? Number(lng) : null,
      status: 'Menunggu verifikasi',
      submittedAt: now,
      updatedAt: now,
      assignedTo: null,
      dueDate: null,
      duplicateOf: null,
      archived: false,
      photos: photos || []
    };

    state.reports.unshift(newReport);
    state.history.unshift({
      id: 'h-' + Date.now(),
      reportId: newReport.id,
      oldStatus: null,
      newStatus: 'Menunggu verifikasi',
      reason: 'Laporan dikirim oleh pelapor.',
      actorName: user.fullName,
      createdAt: now
    });
    addAudit(user.fullName, user.role, 'CREATE_REPORT', 'report', reportNumber, `Membuat laporan baru: ${newReport.title}`);
    addNotification(user.id, 'Laporan Diterima', `Laporan ${reportNumber} telah tersimpan dan menunggu verifikasi admin.`, newReport.id);
    saveState();
    return { ok: true, report: newReport };
  }

  function updateReportStatus(reportId, newStatus, reason, extra = {}) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Sesi tidak valid.' };
    if (!STATUSES[newStatus]) return { ok: false, error: 'Status tidak dikenal.' };

    const rep = state.reports.find(r => r.id === reportId);
    if (!rep) return { ok: false, error: 'Laporan tidak ditemukan.' };

    if (newStatus === 'Ditolak' && (!reason || !reason.trim())) {
      return { ok: false, error: 'Penolakan laporan wajib menyertakan alasan yang jelas.' };
    }
    if (newStatus === 'Selesai' && (!reason || !reason.trim())) {
      return { ok: false, error: 'Menandai selesai wajib menyertakan catatan penyelesaian.' };
    }

    const oldStatus = rep.status;
    rep.status = newStatus;
    rep.updatedAt = new Date().toISOString();
    if (extra.dueDate !== undefined) rep.dueDate = extra.dueDate;
    if (extra.archived !== undefined) rep.archived = extra.archived;
    if (extra.duplicateOf !== undefined) rep.duplicateOf = extra.duplicateOf;

    state.history.unshift({
      id: 'h-' + Date.now() + Math.floor(Math.random() * 100),
      reportId: rep.id,
      oldStatus,
      newStatus,
      reason: reason ? reason.trim() : `Status diubah menjadi ${newStatus}.`,
      actorName: `${user.fullName} (${window.AppData.ROLE_LABELS[user.role]})`,
      createdAt: rep.updatedAt
    });

    addAudit(user.fullName, user.role, 'UPDATE_STATUS', 'report', rep.reportNumber, `Ubah status ${oldStatus} -> ${newStatus}. ${reason || ''}`);
    addNotification(rep.reporterId, `Status Laporan: ${newStatus}`, `Laporan ${rep.reportNumber} diperbarui menjadi "${newStatus}".`, rep.id);
    saveState();
    return { ok: true, report: rep };
  }

  function submitReporterInfo(reportId, additionalNote, newPhoto) {
    const user = getCurrentUser();
    const rep = state.reports.find(r => r.id === reportId);
    if (!user || !rep || rep.reporterId !== user.id) {
      return { ok: false, error: 'Anda tidak memiliki akses ke laporan ini.' };
    }
    if (newPhoto) rep.photos.push(newPhoto);
    if (additionalNote && additionalNote.trim()) {
      rep.description += `\n\n[Pembaruan Pelapor]: ${additionalNote.trim()}`;
    }
    return updateReportStatus(reportId, 'Menunggu verifikasi', `Pelapor melengkapi informasi: ${additionalNote || 'Tambahan foto.'}`);
  }

  function assignOfficer(reportIds, officerId, dueDate, notes) {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') return { ok: false, error: 'Hanya admin yang dapat menugaskan petugas.' };
    const officer = state.users.find(u => u.id === officerId && u.role === 'petugas');
    if (!officer) return { ok: false, error: 'Petugas lapangan tidak valid.' };

    const now = new Date().toISOString();
    reportIds.forEach(rid => {
      const rep = state.reports.find(r => r.id === rid);
      if (!rep) return;
      rep.assignedTo = officer.id;
      if (dueDate) rep.dueDate = dueDate;
      rep.updatedAt = now;
      if (rep.status === 'Menunggu verifikasi' || rep.status === 'Terverifikasi') {
        const oldStatus = rep.status;
        rep.status = 'Terjadwal';
        state.history.unshift({
          id: 'h-' + Date.now() + Math.floor(Math.random() * 1000),
          reportId: rep.id,
          oldStatus,
          newStatus: 'Terjadwal',
          reason: `Ditugaskan kepada ${officer.fullName}. ${notes || ''}`,
          actorName: `${user.fullName} (Admin)`,
          createdAt: now
        });
      }
      state.assignments.unshift({
        id: 'asg-' + Date.now() + Math.floor(Math.random() * 1000),
        reportId: rep.id,
        assignedTo: officer.id,
        assignedBy: user.id,
        assignedAt: now,
        notes: notes || 'Pemeriksaan dan verifikasi lapangan.'
      });
      addAudit(user.fullName, user.role, 'ASSIGN_OFFICER', 'report', rep.reportNumber, `Menugaskan ${officer.fullName}.`);
      addNotification(rep.reporterId, 'Petugas Ditugaskan', `Laporan ${rep.reportNumber} telah dijadwalkan untuk pemeriksaan lapangan.`, rep.id);
    });
    saveState();
    return { ok: true };
  }

  function submitFieldVerification({ reportId, inspectionDate, result, conditionNotes, recommendation, newStatus, photo, lat, lng }) {
    const user = getCurrentUser();
    if (!user || (user.role !== 'petugas' && user.role !== 'admin')) {
      return { ok: false, error: 'Akses ditolak.' };
    }
    const rep = state.reports.find(r => r.id === reportId);
    if (!rep) return { ok: false, error: 'Laporan tidak ditemukan.' };

    const now = new Date().toISOString();
    state.verifications.unshift({
      id: 'ver-' + Date.now(),
      reportId: rep.id,
      officerId: user.id,
      inspectionDate,
      result,
      conditionNotes,
      recommendation,
      createdAt: now
    });

    if (photo) rep.photos.push(photo);
    if (lat && lng) {
      rep.lat = Number(lat);
      rep.lng = Number(lng);
    }

    addAudit(user.fullName, user.role, 'FIELD_VERIFICATION', 'report', rep.reportNumber, `Verifikasi lapangan: ${result}`);
    if (newStatus && newStatus !== rep.status) {
      updateReportStatus(rep.id, newStatus, `Hasil verifikasi lapangan: ${result}. ${conditionNotes}`);
    } else {
      rep.updatedAt = now;
      saveState();
    }
    return { ok: true };
  }

  function addFollowUpAction({ reportId, actionDate, status, description, obstacle, photo }) {
    const user = getCurrentUser();
    if (!user || (user.role !== 'petugas' && user.role !== 'admin')) {
      return { ok: false, error: 'Akses ditolak.' };
    }
    const rep = state.reports.find(r => r.id === reportId);
    if (!rep) return { ok: false, error: 'Laporan tidak ditemukan.' };
    if (!description || !description.trim()) {
      return { ok: false, error: 'Uraian tindakan tindak lanjut wajib diisi.' };
    }

    const now = new Date().toISOString();
    if (!Array.isArray(state.followUpActions)) state.followUpActions = [];
    state.followUpActions.unshift({
      id: 'fup-' + Date.now(),
      reportId: rep.id,
      actorName: user.fullName,
      actionDate: actionDate || now.slice(0, 10),
      status: status || rep.status,
      description: description.trim(),
      obstacle: (obstacle || '').trim(),
      createdAt: now
    });

    if (photo) rep.photos.push(photo);
    addAudit(user.fullName, user.role, 'FOLLOW_UP_ACTION', 'report', rep.reportNumber, `Progres tindak lanjut: ${description.trim()}`);

    if (status && status !== rep.status) {
      updateReportStatus(rep.id, status, `Progres tindak lanjut: ${description.trim()}`);
    } else {
      rep.updatedAt = now;
      saveState();
    }
    return { ok: true };
  }

  function markAllNotificationsRead() {
    const user = getCurrentUser();
    if (!user) return;
    state.notifications.forEach(n => {
      if (n.userId === user.id) n.read = true;
    });
    saveState();
  }

  function updateProfile({ fullName, phone }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Sesi berakhir.' };
    user.fullName = fullName.trim();
    user.phone = phone.trim();
    addAudit(user.fullName, user.role, 'UPDATE_PROFILE', 'user', user.id, 'Memperbarui profil akun.');
    saveState();
    return { ok: true, user };
  }

  function changePassword(oldPass, newPass) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Sesi berakhir.' };
    if (user.password !== oldPass) return { ok: false, error: 'Kata sandi lama tidak sesuai.' };
    user.password = newPass;
    addAudit(user.fullName, user.role, 'CHANGE_PASSWORD', 'user', user.id, 'Mengubah kata sandi akun.');
    saveState();
    return { ok: true };
  }

  // Helper formatters
  function getCategory(id) {
    return state.categories.find(c => c.id === id) || { name: 'Lainnya', color: '#475569' };
  }

  function getDistrict(id) {
    return state.districts.find(d => d.id === id) || { name: '-' };
  }

  function getUser(id) {
    return state.users.find(u => u.id === id) || null;
  }

  function formatDateID(iso) {
    if (!iso) return '-';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatDateTimeID(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${formatDateID(iso)}, ${hh}:${mm}`;
  }

  function daysSince(iso) {
    const d = new Date(iso);
    const now = new Date('2026-12-13T20:42:00+07:00');
    return Math.max(0, Math.floor((now - d) / (1000 * 60 * 60 * 24)));
  }

  return {
    getState,
    saveState,
    resetDemoData,
    getCurrentUser,
    login,
    loginByRole,
    logout,
    register,
    addAudit,
    createReport,
    updateReportStatus,
    submitReporterInfo,
    assignOfficer,
    submitFieldVerification,
    addFollowUpAction,
    markAllNotificationsRead,
    updateProfile,
    changePassword,
    getCategory,
    getDistrict,
    getUser,
    formatDateID,
    formatDateTimeID,
    daysSince
  };
})();
