// Browser storage shared by the site and the admin (draft, requests, uploaded pictures).
export const K = { draft: 'zeleney.borrador', requests: 'zeleney.solicitudes', preview: 'zeleney.vista' };
export const read = (k, def = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
export const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const drop = k => { try { localStorage.removeItem(k); } catch { /* storage is off */ } };

const open = () => new Promise((ok, no) => { const r = indexedDB.open('zeleney', 1); r.onupgradeneeded = () => r.result.createObjectStore('subidas'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function tx(mode, fn) {
  const db = await open();
  try { return await new Promise((ok, no) => { const t = db.transaction('subidas', mode), r = fn(t.objectStore('subidas')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); }
}
export const putUpload = (src, blob) => tx('readwrite', s => s.put(blob, src));
export const delUpload = src => tx('readwrite', s => s.delete(src));
export const clearUploads = () => tx('readwrite', s => s.clear());
export async function uploads() {
  try { const [k, v] = await Promise.all([tx('readonly', s => s.getAllKeys()), tx('readonly', s => s.getAll())]); return Object.fromEntries(k.map((x, i) => [x, v[i]])); } catch { return {}; }
}
