/* ============================================================
   KONFIGURASI APLIKASI — EDIT HANYA FILE INI
   ============================================================
   Setelah mengedit, commit & push ke GitHub. Selesai.
   ============================================================ */
window.APP_CONFIG = {
  // ---------- Identitas Aplikasi ----------
  appName: 'Laporan TimKur',        // Judul tab & nama lengkap di manifest
  shortName: 'TimKur',               // Nama di bawah ikon Home Screen (max ~12 char)
  description: 'Aplikasi Laporan Tim Kurikulum',

  // ---------- URL Deployment GAS (WAJIB) ----------
  gasUrl: 'https://script.google.com/macros/s/AKfycbzMHYaA5cWgOetoJ_XcQ78evQM2u-1-sywWXBOYnoSFWIi5EFhcXmrXvIHhJaBsUye-LQ/exec',

  // ---------- Ikon ----------
  // Cukup isi URL gambar asli. Akan otomatis dipakai untuk favicon,
  // apple-touch-icon, dan manifest (192 + 512).
  logoUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiDXJeJJ9DWykQVF58kDp_k3wEhCESgfgjq9XyRyik147AC3z2mTULQkwi0aVbl_N8fhzgzqo2TC5qkg2TGYwuL0UuGf9V0d06WE2vcwkYBoVR1kx-b9g5RGYq4BTuAbtKG3ZyL13chTY_lYQWGXHrtq8eVraaj38e9kICAXBqb9Jo88c3y6hyphenhyphen0NYxcNQ4/s1600/Dinamis.png',

  // ---------- Opsional: override ikon khusus ----------
  // Isi hanya jika ingin ikon berbeda untuk ukuran tertentu.
  // Jika kosong, akan fallback ke logoUrl.
  // icon192: '',
  // icon512: '',

  // ---------- Warna ----------
  themeColor: '#eeeeee',      // Warna status bar Android / theme-color
  backgroundColor: '#eeeeee', // Warna splash screen & background loader
};