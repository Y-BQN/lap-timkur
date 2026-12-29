/* ============================================================
   STATE
============================================================ */
let APP_CONFIG = null;
let CURRENT_USER = null;
let TASK_ROWS = [];
let ACTIVE_TAB = null;

const MAX_ROWS = 25;
const DEFAULT_ROWS = 5;
const MIN_TEXTAREA_HEIGHT = 44;

/* ============================================================
   INIT
============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('copyYear').textContent = new Date().getFullYear();

  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('togglePassword').addEventListener('click', togglePasswordVisibility);
  document.getElementById('loginUsername').addEventListener('input', hideLoginError);
  document.getElementById('loginPassword').addEventListener('input', hideLoginError);

  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (this.dataset.tab === 'sop') handleSopClick();
      else switchTab(this.dataset.tab);
    });
  });

  // Load config via API
  panggilAPI('getConfig', {})
    .then(function (res) {
      if (res && res.success && res.config) onConfigLoaded(res.config);
      else onConfigLoaded({ logoUrl: '', appName: 'Kurikulum',
        appDesc: 'Laporan Tim Kurikulum', sopUrl: '', lampiranUrl: '' });
    })
    .catch(function (err) {
      console.error('Config load error:', err);
      onConfigLoaded({ logoUrl: '', appName: 'Kurikulum',
        appDesc: 'Laporan Tim Kurikulum', sopUrl: '', lampiranUrl: '' });
    });
});

function onConfigLoaded(cfg) {
  APP_CONFIG = cfg;

  const loginLogo = document.getElementById('loginLogo');
  loginLogo.style.display = '';
  loginLogo.onerror = function () { this.style.display = 'none'; };
  if (cfg.logoUrl) loginLogo.src = cfg.logoUrl;
  else loginLogo.style.display = 'none';
  document.getElementById('loginAppName').textContent = cfg.appName;
  document.getElementById('loginAppDesc').textContent = cfg.appDesc;

  const appLogo = document.getElementById('appLogo');
  appLogo.style.display = '';
  appLogo.onerror = function () { this.style.display = 'none'; };
  if (cfg.logoUrl) appLogo.src = cfg.logoUrl;
  else appLogo.style.display = 'none';
  document.getElementById('appName').textContent = cfg.appName;

  const saved = localStorage.getItem('lapkurUser');
  if (saved) {
    try {
      CURRENT_USER = JSON.parse(saved);
      showApp();
    } catch (e) {
      localStorage.removeItem('lapkurUser');
    }
  }
}

/* ============================================================
   LOGIN
============================================================ */
function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!username || !password) {
    showLoginError('Username dan password wajib diisi.');
    return;
  }
  const btn = document.getElementById('loginSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Memproses...';

  panggilAPI('login', { username: username, password: password })
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = 'Login';
      if (res && res.success) {
        CURRENT_USER = res.user;
        localStorage.setItem('lapkurUser', JSON.stringify(res.user));
        showApp();
      } else {
        showLoginError((res && res.message) || 'Login gagal.');
      }
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = 'Login';
      showLoginError('Terjadi kesalahan: ' + (err.message || 'unknown'));
    });
}

function showLoginError(msg) {
  const el = document.getElementById('loginError');
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideLoginError() {
  document.getElementById('loginError').classList.add('hidden');
}

function togglePasswordVisibility() {
  const input = document.getElementById('loginPassword');
  const show = document.getElementById('eyeIconShow');
  const hide = document.getElementById('eyeIconHide');
  if (input.type === 'password') {
    input.type = 'text';
    show.classList.add('hidden');
    hide.classList.remove('hidden');
  } else {
    input.type = 'password';
    show.classList.remove('hidden');
    hide.classList.add('hidden');
  }
}

/* ============================================================
   APP SHELL
============================================================ */
function showApp() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('appView').classList.remove('hidden');
  document.getElementById('appUserInfo').textContent =
    CURRENT_USER.nama + ' • ' + CURRENT_USER.tugas;
  switchTab('create');
}

function switchTab(tab) {
  ACTIVE_TAB = tab;
  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    if (btn.dataset.tab === tab) {
      btn.classList.remove('text-slate-400');
      btn.classList.add('text-indigo-600');
    } else {
      btn.classList.add('text-slate-400');
      btn.classList.remove('text-indigo-600');
    }
  });

  const content = document.getElementById('pageContent');
  content.innerHTML = '';
  if (tab === 'profile') renderProfile();
  else if (tab === 'create') renderCreate();
}

function handleSopClick() {
  if (!APP_CONFIG || !APP_CONFIG.sopUrl || String(APP_CONFIG.sopUrl).trim() === '') {
    Swal.fire({
      icon: 'warning',
      title: 'Link SOP tidak tersedia',
      text: 'Silakan atur link SOP di sheet "Config" cell B5.',
      confirmButtonColor: '#4f46e5'
    });
    return;
  }
  try {
    var a = document.createElement('a');
    a.href = APP_CONFIG.sopUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch (e) {
    window.open(APP_CONFIG.sopUrl, '_blank', 'noopener,noreferrer');
  }
}

/* ============================================================
   TAB: PROFILE
============================================================ */
function renderProfile() {
  const content = document.getElementById('pageContent');
  content.innerHTML =
    '<div class="max-w-md mx-auto fade-in">' +
      '<div class="bg-white rounded-2xl shadow-md ring-1 ring-slate-100 p-6 mb-4">' +
        '<div class="flex flex-col items-center">' +
          '<div class="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center mb-4 ring-4 ring-white shadow-md">' +
            '<svg class="w-14 h-14 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
              '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>' +
            '</svg>' +
          '</div>' +
          '<h2 class="text-lg font-bold text-slate-800">' + escapeHtml(CURRENT_USER.nama) + '</h2>' +
          '<p class="text-sm text-slate-500">' + escapeHtml(CURRENT_USER.tugas) + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="bg-white rounded-2xl shadow-md ring-1 ring-slate-100 p-6 mb-4 space-y-4">' +
        '<div>' +
          '<label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nama</label>' +
          '<input id="profileNama" type="text" value="' + escapeHtml(CURRENT_USER.nama) + '" ' +
            'class="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">' +
        '</div>' +
        '<div>' +
          '<label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">No HP</label>' +
          '<input id="profileNoHp" type="text" value="' + escapeHtml(CURRENT_USER.noHp) + '" ' +
            'class="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">' +
        '</div>' +
        '<div>' +
          '<label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Username</label>' +
          '<input type="text" value="' + escapeHtml(CURRENT_USER.username) + '" readonly ' +
            'class="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-600">' +
        '</div>' +
        '<div>' +
          '<label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Password</label>' +
          '<input type="text" value="' + escapeHtml(CURRENT_USER.password) + '" readonly ' +
            'class="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-600">' +
        '</div>' +
        '<div>' +
          '<label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Tugas</label>' +
          '<input type="text" value="' + escapeHtml(CURRENT_USER.tugas) + '" readonly ' +
            'class="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-600">' +
        '</div>' +
        '<button id="saveProfileBtn" ' +
          'class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-md transition-all active:scale-[.98]">' +
          'Simpan Perubahan' +
        '</button>' +
      '</div>' +

      '<button id="logoutBtn" ' +
        'class="w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold py-3 rounded-xl shadow-md transition-all active:scale-[.98] flex items-center justify-center gap-2">' +
        '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
          '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>' +
        '</svg>' +
        'Logout' +
      '</button>' +
    '</div>';

  document.getElementById('saveProfileBtn').addEventListener('click', saveProfile);
  document.getElementById('logoutBtn').addEventListener('click', handleLogout);
}

function saveProfile() {
  const nama = document.getElementById('profileNama').value.trim();
  const noHp = document.getElementById('profileNoHp').value.trim();
  if (!nama) {
    Swal.fire({ icon: 'warning', title: 'Nama tidak boleh kosong', timer: 1500, showConfirmButton: false });
    return;
  }
  const btn = document.getElementById('saveProfileBtn');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  panggilAPI('updateProfile', { username: CURRENT_USER.username, nama: nama, noHp: noHp })
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = 'Simpan Perubahan';
      if (res && res.success) {
        CURRENT_USER.nama = nama;
        CURRENT_USER.noHp = noHp;
        localStorage.setItem('lapkurUser', JSON.stringify(CURRENT_USER));
        document.getElementById('appUserInfo').textContent =
          CURRENT_USER.nama + ' • ' + CURRENT_USER.tugas;
        Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Profil diperbarui.', timer: 1500, showConfirmButton: false });
      } else {
        Swal.fire({ icon: 'error', title: 'Gagal', text: (res && res.message) || 'Terjadi kesalahan.' });
      }
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = 'Simpan Perubahan';
      Swal.fire({ icon: 'error', title: 'Error', text: err.message || 'Terjadi kesalahan.' });
    });
}

function handleLogout() {
  Swal.fire({
    icon: 'question',
    title: 'Logout?',
    text: 'Anda akan keluar dari aplikasi.',
    showCancelButton: true,
    confirmButtonText: 'Ya, Logout',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#e11d48'
  }).then(function (result) {
    if (result.isConfirmed) {
      localStorage.removeItem('lapkurUser');
      CURRENT_USER = null;
      TASK_ROWS = [];
      document.getElementById('appView').classList.add('hidden');
      document.getElementById('loginView').classList.remove('hidden');
      document.getElementById('loginForm').reset();
      hideLoginError();
    }
  });
}

/* ============================================================
   TAB: CREATE (FORM LAPORAN)
============================================================ */
function renderCreate() {
  const content = document.getElementById('pageContent');
  content.innerHTML =
    '<div class="max-w-md mx-auto fade-in">' +
      '<div class="mb-4">' +
        '<h2 class="text-xl font-extrabold text-slate-800">Laporan ' + escapeHtml(CURRENT_USER.tugas) + '</h2>' +
        '<p class="text-sm text-slate-500 mt-0.5">Isi kegiatan kurikulum pada form di bawah.</p>' +
      '</div>' +

      '<div id="taskForm" class="space-y-1.5"></div>' +

      '<div class="mt-4 flex gap-2">' +
        '<button id="addRowBtn" ' +
          'class="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors active:scale-[.98]">' +
          '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>' +
          '</svg>' +
          'Tambah Baris' +
        '</button>' +
        '<button id="removeRowBtn" ' +
          'class="flex-1 bg-orange-50 hover:bg-orange-100 text-orange-600 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors active:scale-[.98]">' +
          '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/>' +
          '</svg>' +
          'Hapus Baris' +
        '</button>' +
      '</div>' +

      '<div class="mt-6 bg-white rounded-2xl shadow-md ring-1 ring-slate-100 p-5">' +
        '<div class="flex items-center gap-2 mb-2">' +
          '<svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>' +
          '</svg>' +
          '<h3 class="font-bold text-slate-700">Lampiran</h3>' +
        '</div>' +
        (APP_CONFIG && APP_CONFIG.lampiranUrl
          ? '<a href="' + escapeHtml(APP_CONFIG.lampiranUrl) + '" target="_blank" rel="noopener" ' +
              'class="text-indigo-600 hover:text-indigo-700 underline text-sm break-all">' +
              'Buka Spreadsheet Lampiran' +
            '</a>'
          : '<p class="text-sm text-slate-400">Tidak ada lampiran.</p>') +
      '</div>' +

      '<div class="mt-4 flex gap-3">' +
        '<button id="resetBtn" ' +
          'class="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-3 rounded-xl transition-colors active:scale-[.98]">' +
          'Reset' +
        '</button>' +
        '<button id="saveBtn" ' +
          'class="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[.98]">' +
          'Simpan' +
        '</button>' +
      '</div>' +
    '</div>';

  document.getElementById('addRowBtn').addEventListener('click', addRow);
  document.getElementById('removeRowBtn').addEventListener('click', removeRow);
  document.getElementById('resetBtn').addEventListener('click', resetForm);
  document.getElementById('saveBtn').addEventListener('click', saveTask);

  document.getElementById('taskForm').innerHTML =
    '<div class="text-center text-sm text-slate-400 py-6">Memuat data...</div>';
  loadTaskData();
}

function loadTaskData() {
  panggilAPI('getTaskData', { tugas: CURRENT_USER.tugas })
    .then(function (res) {
      if (ACTIVE_TAB !== 'create') return;
      const container = document.getElementById('taskForm');
      if (!container) return;
      TASK_ROWS = (res && res.success && res.data) ? res.data : [];
      ensureDefaultRows_();
      renderTaskRows();
    })
    .catch(function () {
      if (ACTIVE_TAB !== 'create') return;
      TASK_ROWS = [];
      ensureDefaultRows_();
      renderTaskRows();
    });
}

function ensureDefaultRows_() {
  while (TASK_ROWS.length < DEFAULT_ROWS) {
    TASK_ROWS.push({ tanggal: '', kegiatan: '' });
  }
}

function renderTaskRows() {
  const container = document.getElementById('taskForm');
  if (!container) return;
  if (!TASK_ROWS.length) {
    container.innerHTML = '<div class="text-center text-sm text-slate-400 py-6">Belum ada data.</div>';
    return;
  }
  container.innerHTML = TASK_ROWS.map(function (row, idx) {
    return '' +
      '<div class="bg-white rounded-lg shadow-sm ring-1 ring-slate-100 px-2 py-1.5" data-row="' + idx + '">' +
        '<div class="flex items-center gap-1.5">' +
          '<span class="text-xs font-bold text-slate-400 w-5 text-center shrink-0">' + (idx + 1) + '</span>' +
          '<input type="date" ' +
            'class="row-tanggal w-28 px-1.5 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 shrink-0" ' +
            'value="' + escapeHtml(row.tanggal || '') + '">' +
          '<textarea rows="2" placeholder="Kegiatan..." ' +
            'class="row-kegiatan flex-1 min-w-0 px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none overflow-hidden">' +
            escapeHtml(row.kegiatan || '') +
          '</textarea>' +
        '</div>' +
      '</div>';
  }).join('');

  container.querySelectorAll('.row-kegiatan').forEach(function (ta) {
    autoResizeTextarea(ta);
    ta.addEventListener('input', function () { autoResizeTextarea(this); });
  });
}

function autoResizeTextarea(el) {
  el.style.height = 'auto';
  const newHeight = Math.max(el.scrollHeight, MIN_TEXTAREA_HEIGHT);
  el.style.height = newHeight + 'px';
}

function syncRowsFromDOM() {
  const rows = document.querySelectorAll('#taskForm [data-row]');
  if (!rows.length) return;
  TASK_ROWS = Array.from(rows).map(function (el) {
    return {
      tanggal: el.querySelector('.row-tanggal').value,
      kegiatan: el.querySelector('.row-kegiatan').value
    };
  });
}

function addRow() {
  if (TASK_ROWS.length >= MAX_ROWS) {
    Swal.fire({ icon: 'warning', title: 'Maksimal ' + MAX_ROWS + ' baris', timer: 1500, showConfirmButton: false });
    return;
  }
  syncRowsFromDOM();
  TASK_ROWS.push({ tanggal: '', kegiatan: '' });
  renderTaskRows();
}

function removeRow() {
  if (TASK_ROWS.length <= 1) {
    Swal.fire({ icon: 'warning', title: 'Minimal 1 baris', timer: 1500, showConfirmButton: false });
    return;
  }
  syncRowsFromDOM();
  TASK_ROWS.pop();
  renderTaskRows();
}

function resetForm() {
  Swal.fire({
    icon: 'warning',
    title: 'Reset Form?',
    text: 'Semua isian di form akan dihapus.',
    showCancelButton: true,
    confirmButtonText: 'Ya, Reset',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#e11d48'
  }).then(function (result) {
    if (result.isConfirmed) {
      TASK_ROWS = [];
      ensureDefaultRows_();
      renderTaskRows();
    }
  });
}

function saveTask() {
  syncRowsFromDOM();
  const dataToSave = TASK_ROWS.filter(function (r) {
    return (r.tanggal && r.tanggal.trim()) || (r.kegiatan && r.kegiatan.trim());
  });
  const btn = document.getElementById('saveBtn');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  panggilAPI('saveTaskData', {
    tugas: CURRENT_USER.tugas,
    nama: CURRENT_USER.nama,
    rows: dataToSave
  })
    .then(function (res) {
      btn.disabled = false;
      btn.textContent = 'Simpan';
      if (res && res.success) {
        Swal.fire({ icon: 'success', title: 'Berhasil', text: 'Data tersimpan.', timer: 1500, showConfirmButton: false });
      } else {
        Swal.fire({ icon: 'error', title: 'Gagal', text: (res && res.message) || 'Terjadi kesalahan.' });
      }
    })
    .catch(function (err) {
      btn.disabled = false;
      btn.textContent = 'Simpan';
      Swal.fire({ icon: 'error', title: 'Error', text: err.message || 'Terjadi kesalahan.' });
    });
}

/* ============================================================
   UTILS
============================================================ */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"'`]/g, function (m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[m];
  });
}