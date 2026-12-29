// GANTI HANYA BARIS INI UNTUK APLIKASI GAS BARU
const URL_API_GAS = 'https://script.google.com/macros/s/AKfycbzMHYaA5cWgOetoJ_XcQ78evQM2u-1-sywWXBOYnoSFWIi5EFhcXmrXvIHhJaBsUye-LQ/exec';

/**
 * Panggil API GAS. Mengembalikan parsed JSON.
 * Header text/plain sengaja dipakai agar request dianggap "simple request"
 * sehingga browser tidak mengirim preflight OPTIONS (yang tidak didukung GAS).
 */
async function panggilAPI(action, payload) {
  const res = await fetch(URL_API_GAS, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: action, payload: payload || {} })
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}