import { K, read, write, drop, putUpload, clearUploads, uploads } from './store.js?v=6b938e0c';
import { SCHEMA, blank, problem, validate, slug, SRC } from './schema.js?v=6b938e0c';
import { HIDDEN } from './render.js?v=6b938e0c';
import { publish, checkTarget, PublishError } from './publish.js?v=6b938e0c';

const ROOT = '../', panel = document.getElementById('panel');
const KEYS = { door: 'zeleney.panel', target: 'zeleney.destino' };
const clone = x => JSON.parse(JSON.stringify(x));
const sess = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
let uid = 0;

// Small element builder: text always goes in as text, never as HTML.
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value' || k === 'checked') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false)); return e;
}
const PATHS = { up: 'M12 20V5M5 12l7-7 7 7', down: 'M12 4v15M5 12l7 7 7-7', del: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', add: 'M12 5v14M5 12h14', close: 'M5 5l14 14M19 5 5 19', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6' };
function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', PATHS[n]); s.append(p); return s; }
const tool = (n, label, fn, off) => h('button', { type: 'button', class: 'tool', 'aria-label': label, title: label, onclick: fn, disabled: off }, icon(n));
const btn = (text, fn, cls = '') => h('button', { type: 'button', class: 'btn ' + cls, onclick: fn }, text);

// ---------- state ----------
let live = null, C = null, base = 0, dirty = false, files = {}, urls = {}, section = 'inicio', device = 'movil', token = '', saveTimer, statusEl, previewEl;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('zeleney') : null;
const picUrl = s => urls[s] || ROOT + s;
const small = s => { const m = C.media[s]; return urls[s] || ROOT + (m?.s ? s.replace(/\.(\w+)$/, '-s.$1') : s); };
async function loadFiles() { files = await uploads(); Object.values(urls).forEach(u => URL.revokeObjectURL(u)); urls = Object.fromEntries(Object.entries(files).map(([k, b]) => [k, URL.createObjectURL(b)])); }
function status(text, kind = '') { if (statusEl) { statusEl.textContent = text; statusEl.className = 'estado ' + kind; } }
const showStatus = () => status(dirty ? 'Borrador guardado en este navegador' : 'Sin cambios pendientes', dirty ? 'si' : '');
function save() {
  clearTimeout(saveTimer); saveTimer = null;
  if (write(K.draft, { content: C, base, dirty, at: Date.now() })) { showStatus(); channel?.postMessage('borrador'); return true; }
  status('No se ha podido guardar: el navegador no tiene espacio. Exporta una copia en «Publicación».', 'mal'); return false;
}
function changed() { dirty = true; status('Guardando…'); clearTimeout(saveTimer); saveTimer = setTimeout(save, 250); }
addEventListener('pagehide', () => { if (saveTimer) save(); });
addEventListener('storage', e => {
  if (e.key === K.draft && C) { const d = read(K.draft); if (d?.content && !validate(d.content, true).length) { C = d.content; base = d.base; dirty = d.dirty; } else if (!d) { C = clone(live); base = live.version; dirty = false; } loadFiles().then(draw); toast('El borrador se ha actualizado desde otra pestaña.'); }
  if (e.key === K.requests && C) { count(); if (section === 'solicitudes') draw(); }
});

let toastTimer;
function toast(text, undo) {
  document.querySelector('.tostada')?.remove(); clearTimeout(toastTimer);
  const t = h('div', { class: 'tostada', role: 'status' }, h('span', {}, text), undo && h('button', { type: 'button', onclick: () => { t.remove(); undo(); } }, 'Deshacer'));
  document.body.append(t); toastTimer = setTimeout(() => t.remove(), undo ? 9000 : 5000);
}
function dialog(title, body, cls = '') {
  const back = document.activeElement, id = 'd' + ++uid;
  const d = h('dialog', { class: 'dialogo ' + cls, 'aria-labelledby': id }, h('header', {}, h('h2', { id }, title), tool('close', 'Cerrar', () => d.close())), body);
  d.addEventListener('close', () => { d.remove(); back?.isConnected && back.focus(); }); document.body.append(d); d.showModal(); return d;
}
function ask(title, text, yes, fn) { const d = dialog(title, [h('p', {}, text), h('div', { class: 'fila' }, btn(yes, () => { d.close(); fn(); }, 'peligro'), btn('Cancelar', () => d.close(), 'claro'))]); }

// ---------- pictures ----------
async function toPicture(file) {
  if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) throw new Error('Elige una foto en formato JPG, PNG o WebP.');
  if (file.size > 40e6) throw new Error('La foto pesa demasiado. El máximo son 40 MB.');
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error('No se puede abrir esta foto. Prueba a guardarla como JPG.'); }
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), w = Math.max(1, Math.round(bmp.width * k)), hh = Math.max(1, Math.round(bmp.height * k));
  const cv = h('canvas', { width: w, height: hh }), x = cv.getContext('2d'), out = (t, q) => new Promise(r => cv.toBlob(r, t, q));
  x.drawImage(bmp, 0, 0, w, hh); let blob = await out('image/webp', .82), ext = 'webp';
  if (blob?.type !== 'image/webp') { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, hh); blob = await out('image/jpeg', .85); ext = 'jpg'; }
  bmp.close?.(); if (!blob) throw new Error('No se ha podido preparar la foto.');
  return { blob, w, h: hh, src: `img/subida-${Date.now().toString(36)}${(++uid).toString(36)}-${slug(file.name.replace(/\.\w+$/, '')).slice(0, 30) || 'foto'}.${ext}`.replace(/-\./, '.') };
}
async function addPicture(file) {
  const p = await toPicture(file);
  try { await putUpload(p.src, p.blob); } catch { throw new Error('El navegador no tiene espacio para guardar la foto.'); }
  C.media[p.src] = { w: p.w, h: p.h }; files[p.src] = p.blob; urls[p.src] = URL.createObjectURL(p.blob); changed(); return p.src;
}
function picker(done, now) {
  const err = h('p', { class: 'mal', role: 'alert' }), grid = h('div', { class: 'biblio' });
  const input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', class: 'oculto', id: 'subir-foto', onchange: async () => { const f = input.files[0]; if (!f) return; err.textContent = ''; try { const s = await addPicture(f); d.close(); done(s); } catch (e) { err.textContent = e.message; input.value = ''; } } });
  const fill = q => grid.replaceChildren(...Object.keys(C.media).reverse().filter(s => !/^img\/riego-/.test(s) && s.replace(/-/g, ' ').includes(q)).map(s => h('button', { type: 'button', 'aria-label': s.slice(4).replace(/\.\w+$/, '').replace(/-/g, ' '), 'aria-pressed': String(s === now), onclick: () => { d.close(); done(s); } }, h('img', { src: small(s), alt: '', loading: 'lazy' }))));
  const d = dialog('Elegir una foto', [h('div', { class: 'fila' }, h('label', { class: 'btn', for: 'subir-foto' }, 'Subir una foto'), input, h('input', { type: 'search', placeholder: 'Buscar: monstera, spacer, proyecto…', 'aria-label': 'Buscar en la biblioteca', oninput: e => fill(slug(e.target.value).replace(/-/g, ' ')) })), err, grid], 'ancho'); fill('');
}

// ---------- fields ----------
function field(d, o, k) {
  const id = 'c' + ++uid, v = o[k];
  if (d.k === 'head') return h('h2', { class: 'tramo' }, d.l);
  if (d.k === 'id') return null;
  if (d.k === 'group') return h('fieldset', {}, h('legend', {}, d.l), fields(d.f, o[k]));
  if (d.k === 'many') return h('div', { class: 'campo' }, h('h3', {}, d.l), collection(d, o[k]));
  if (d.k === 'bool') return h('label', { class: 'casilla' }, h('input', { type: 'checkbox', checked: v, onchange: e => { o[k] = e.target.checked; changed(); } }), h('span', {}, d.l));
  if (d.k === 'img') return h('div', { class: 'campo' }, h('span', { class: 'rotulo' }, d.l), picture(o, k, d));
  if (d.k === 'imgs') return pictures(d, o[k]);
  if (d.k === 'refs') return h('fieldset', {}, h('legend', {}, d.l), C[d.from].map(r => h('label', { class: 'casilla' }, h('input', { type: 'checkbox', checked: v.includes(r.id), onchange: e => { o[k] = e.target.checked ? [...o[k], r.id] : o[k].filter(x => x !== r.id); changed(); } }), h('span', {}, r.autor))));
  const err = h('p', { class: 'mal', id: 'e' + id }), help = d.hint || (d.k === 'lines' ? 'Una por línea.' : '');
  const test = x => { const e = d.k === 'lines' ? '' : problem(d, x); err.textContent = e ? 'Este campo ' + e + '.' : ''; input.setAttribute('aria-invalid', !!e); };
  const put = e => { const x = e.target.value; o[k] = d.k === 'lines' ? x.split('\n').map(s => s.trim()).filter(Boolean) : x; test(x); if (cnt) cnt.textContent = `${x.length} de ${d.max} recomendados`; changed(); };
  const cnt = d.max && h('p', { class: 'ayuda' }, `${v.length} de ${d.max} recomendados`);
  const p = { id, 'aria-describedby': 'e' + id + (help ? ' h' + id : ''), oninput: put };
  let input;
  if (d.k === 'pick') input = h('select', { ...p, onchange: put }, Object.entries(d.of).map(([x, l]) => h('option', { value: x, selected: x === v }, l)));
  else if (d.k === 'text' || d.k === 'color') input = h('input', { ...p, type: d.k === 'color' ? 'color' : 'text', value: v, autocomplete: 'off' });
  else { const s = d.k === 'lines' ? v.join('\n') : v; input = h('textarea', { ...p, class: d.k === 'table' ? 'cifras' : '', rows: Math.min(12, Math.max(d.k === 'area' ? 3 : 2, s.split('\n').length + 1, Math.ceil(s.length / 70))), value: s }); }
  const box = h('div', { class: 'campo' }, h('label', { for: id }, d.l), input, help && h('p', { class: 'ayuda', id: 'h' + id }, help), cnt, err); test(v); return box;
}
const fields = (f, o) => Object.entries(f).filter(([, d]) => !HIDDEN.includes(d.sec)).map(([k, d]) => field(d, o, k));
function picture(o, k, d, onDrop) {
  const box = h('div', { class: 'foto' }), id = 'c' + ++uid;
  const paint = () => {
    const r = o[k];
    box.replaceChildren(r.src ? h('img', { src: small(r.src), alt: '' }) : h('div', { class: 'sin' + (d.req ? ' falta' : '') }, d.req ? 'Falta la foto' : 'Sin foto'), h('div', {},
      h('div', { class: 'fila' }, btn(r.src ? 'Cambiar foto' : 'Elegir foto', () => picker(s => { o[k] = { src: s, alt: r.src === s ? r.alt : '' }; changed(); paint(); box.querySelector('input')?.focus(); }, r.src), 'claro'), !d.req && r.src && btn('Quitar', () => { o[k] = { src: '', alt: '' }; changed(); paint(); }, 'texto'), onDrop),
      r.src && h('label', { for: id }, 'Qué se ve en la foto'), r.src && h('input', { id, type: 'text', value: r.alt, oninput: e => { o[k].alt = e.target.value; changed(); } }), r.src && h('p', { class: 'ayuda' }, 'Lo leen Google y las personas que no ven la imagen.')));
  }; paint(); return box;
}
function move(l, i, j) { const [x] = l.splice(i, 1); l.splice(j, 0, x); changed(); }
function pictures(d, l) {
  const box = h('div', { class: 'campo' });
  const paint = () => box.replaceChildren(h('h3', {}, d.l), ...l.map((_, i) => picture(l, i, { req: 1 }, h('span', { class: 'tools' }, tool('up', 'Subir', () => { move(l, i, i - 1); paint(); }, !i), tool('down', 'Bajar', () => { move(l, i, i + 1); paint(); }, i === l.length - 1), tool('del', 'Eliminar la foto', () => { const [x] = l.splice(i, 1); changed(); paint(); toast('Foto eliminada.', () => { l.splice(i, 0, x); changed(); paint(); }); })))), btn('Añadir foto', () => picker(s => { l.push({ src: s, alt: '' }); changed(); paint(); }), 'claro'));
  paint(); return box;
}
function collection(d, l) {
  const box = h('div', { class: 'lista' }), one = d.one || 'elemento'; let open = null;
  const paint = focus => {
    box.replaceChildren(...l.map((x, i) => {
      const name = x[d.name] || 'Sin nombre', id = 'l' + ++uid, is = open === x, pic = d.pic || (d.f.imagen && 'imagen');
      const at = (n, label, fn, off) => { const b = tool(n, `${label}: ${name}`, fn, off); b.dataset.a = n + i; return b; };
      return h('article', { class: 'item' + (is ? ' abierto' : '') }, h('div', { class: 'item-cab' },
        h('button', { type: 'button', class: 'item-n', 'aria-expanded': String(is), 'aria-controls': id, 'data-a': 'open' + i, onclick: () => { open = is ? null : x; paint('open' + i); } }, pic && (x[pic]?.src ? h('img', { src: small(x[pic].src), alt: '', loading: 'lazy' }) : h('i', {})), h('span', {}, h('strong', {}, (x.valor ? x.valor + ' ' : '') + name), (x.lugar || (x.id && x.proyecto)) && h('small', {}, x.lugar || x.proyecto))),
        h('div', { class: 'tools' }, at('up', 'Subir', () => { move(l, i, i - 1); paint(i - 1 ? 'up' + (i - 1) : 'down0'); }, !i), at('down', 'Bajar', () => { move(l, i, i + 1); paint(i + 1 < l.length - 1 ? 'down' + (i + 1) : 'up' + (i + 1)); }, i === l.length - 1), at('del', 'Eliminar', () => { l.splice(i, 1); changed(); paint(l.length ? 'open' + Math.min(i, l.length - 1) : 'add'); toast(`«${name}» se ha eliminado.`, () => { l.splice(i, 0, x); changed(); paint('open' + i); }); }))),
        is && h('div', { class: 'item-c', id }, fields(d.f, x), h('div', { class: 'fila' }, btn('Listo', () => { open = null; paint('open' + i); }, 'claro'))));
    }), h('button', { type: 'button', class: 'btn claro', 'data-a': 'add', onclick: () => {
      const x = blank({ k: 'group', f: d.f });
      if (d.f.id) { let n = 1; do x.id = `${slug(one)}-${Date.now().toString(36)}${n++}`; while (l.some(y => y.id === x.id)); }
      l.push(x); open = x; changed(); paint(); box.querySelector('.item.abierto .item-c input, .item.abierto .item-c textarea')?.focus();
    } }, icon('add'), `Añadir ${one}`));
    if (focus) box.querySelector(`[data-a="${focus}"]:not(:disabled)`)?.focus();
  }; paint(); return box;
}

// ---------- sections ----------
const page = (label, path, ...keys) => ({ label, path, draw: () => keys.map(k => [keys.length > 1 && SCHEMA[k].k === 'group' && h('h2', { class: 'tramo' }, SCHEMA[k].l), SCHEMA[k].k === 'many' ? collection(SCHEMA[k], C[k]) : fields(SCHEMA[k].f, C[k])]) });
const S = {
  inicio: page('Inicio', '', 'inicio'), jardin: page('Jardín vertical', 'jardin-vertical/', 'jardin'), cuadro: page('Cuadro vegetal', 'cuadro-vegetal/', 'cuadro'), maceteros: page('Maceteros', 'maceteros/', 'maceteros'),
  colecciones: page('Colecciones', 'maceteros/coleccion/', 'colecciones', 'coleccionTextos'), proyectos: page('Proyectos', 'proyectos/', 'proyectos', 'proyectosPagina'), opiniones: page('Opiniones', 'opiniones/', 'opiniones', 'opinionesPagina'),
  contacto: page('Contacto', 'contacto/', 'contacto'), sitio: page('Menú y botones', '', 'sitio'), seo: page('Google (SEO)', '', 'seo'),
  solicitudes: { label: 'Solicitudes', wide: 1, draw: requests }, publicacion: { label: 'Publicación', wide: 1, draw: publishing },
};
const list = () => { const l = read(K.requests, []); return Array.isArray(l) ? l.filter(x => x && typeof x === 'object') : []; };
const count = () => { const n = list().filter(x => !x.atendida).length, e = document.querySelector('.cuenta'); if (e) { e.textContent = n || ''; e.setAttribute('aria-label', n ? `${n} sin atender` : ''); } };
function download(name, text, type) { const u = URL.createObjectURL(new Blob([text], { type })), a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
const today = () => new Date().toISOString().slice(0, 10);
const cell = v => { let s = String(v ?? '').replace(/\r\n?/g, '\n'); if (/^[\s]*[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
function requests() {
  const l = list(), put = n => { if (!write(K.requests, n)) toast('No se ha podido guardar el cambio.'); count(); draw(); };
  const when = f => { const d = new Date(f); return isNaN(d) ? '' : d.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }); };
  return [h('p', { class: 'aclara' }, 'Las solicitudes de los clientes llegan por correo a info@zeleney.es. Aquí aparecen solo las enviadas desde este mismo navegador.'),
    l.length ? h('div', { class: 'fila' }, btn('Descargar para Excel (CSV)', () => download(`solicitudes-${today()}.csv`, '\ufeff' + [['Fecha', 'Nombre', 'Correo', 'Teléfono', 'Mensaje', 'Página', 'Atendida'], ...l.map(x => [when(x.fecha), x.nombre, x.correo, x.telefono, x.mensaje, x.origen, x.atendida ? 'Sí' : 'No'])].map(r => r.map(cell).join(';')).join('\r\n'), 'text/csv;charset=utf-8'), 'claro')) : h('div', { class: 'vacio' }, h('p', {}, 'Aún no hay solicitudes.'), h('a', { class: 'btn claro', href: ROOT + 'contacto/#solicitud', target: '_blank', rel: 'noopener' }, 'Probar el formulario')),
    l.map(x => h('article', { class: 'solicitud' + (x.atendida ? ' hecha' : '') }, h('div', {}, h('strong', {}, String(x.nombre || '')), h('p', {}, h('a', { href: 'mailto:' + encodeURIComponent(x.correo || '') }, String(x.correo || '')), ' · ', h('a', { href: 'tel:' + String(x.telefono || '').replace(/[^\d+]/g, '') }, String(x.telefono || ''))), x.mensaje && h('p', { class: 'mensaje' }, String(x.mensaje)), h('small', {}, [when(x.fecha), x.origen].filter(Boolean).join(' · '))),
      h('div', { class: 'fila' }, btn(x.atendida ? 'Marcar como pendiente' : 'Marcar como atendida', () => put(list().map(y => y.id === x.id ? { ...y, atendida: !y.atendida } : y)), 'claro'), tool('del', `Eliminar la solicitud de ${x.nombre}`, () => { const before = list(); put(before.filter(y => y.id !== x.id)); toast('Solicitud eliminada.', () => put([x, ...list()].sort((p, q) => String(q.fecha).localeCompare(String(p.fecha))))); }))))];
}
const toData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function exportAll() {
  const used = JSON.stringify(C), images = {};
  for (const [s, b] of Object.entries(files)) if (used.includes(JSON.stringify(s))) images[s] = await toData(b);
  download(`zeleney-copia-${today()}.json`, JSON.stringify({ format: 'zeleney-copia', content: C, images }), 'application/json');
}
async function importAll(file) {
  let j; try { j = JSON.parse(await file.text()); } catch { throw new Error('El archivo no es una copia válida.'); }
  const next = j?.format === 'zeleney-copia' ? j.content : j, bad = validate(next, true); if (bad.length) throw new Error('No se ha importado nada. ' + bad.slice(0, 4).join(' · '));
  const pics = [];
  for (const [s, u] of Object.entries(j.images || {})) {
    if (!SRC.test(s) || typeof u !== 'string' || !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u)) throw new Error('No se ha importado nada. La copia contiene una foto no válida.');
    const [t, d] = u.split(','); pics.push([s, new Blob([Uint8Array.from(atob(d), x => x.charCodeAt(0))], { type: t.slice(5, -7) })]);
  }
  for (const [s, b] of pics) await putUpload(s, b);
  C = clone(next); base = Math.max(base, live.version); dirty = true; await loadFiles(); return save();
}
async function revert() { drop(K.draft); await clearUploads().catch(() => {}); C = clone(live); base = live.version; dirty = false; await loadFiles(); channel?.postMessage('borrador'); showStatus(); draw(); toast('Has vuelto a la versión publicada.'); }
function publishing() {
  const t = { repo: 'TjmerMTA/siteboosty-dev', branch: 'main', folder: 'zeleney', ...read(KEYS.target, {}) }, out = h('div', { class: 'resultado', role: 'status', 'aria-live': 'polite' });
  const inp = (k, l) => { const id = 'p-' + k; return h('div', { class: 'campo' }, h('label', { for: id }, l), h('input', { id, type: 'text', value: t[k], autocomplete: 'off', spellcheck: 'false', oninput: e => { t[k] = e.target.value.trim(); write(KEYS.target, t); } })); };
  const key = h('input', { id: 'p-clave', type: 'password', autocomplete: 'off', spellcheck: 'false', value: token, oninput: e => { token = e.target.value.trim(); } });
  const say = (cls, ...x) => { out.className = 'resultado ' + cls; out.replaceChildren(...x); };
  const go = btn('Publicar los cambios', () => run(false));
  async function run(force) {
    const bad = validate(C); if (bad.length) return say('mal', h('strong', {}, 'Antes de publicar, corrige esto:'), h('ul', {}, bad.slice(0, 8).map(x => h('li', {}, x))));
    const wrong = checkTarget(t); if (wrong) return say('mal', wrong);
    if (!token) { say('mal', 'Pega primero la clave de acceso.'); key.focus(); return; }
    if (/[^\x21-\x7e]/.test(token)) { say('mal', 'La clave contiene caracteres extraños. Cópiala de nuevo.'); return; }
    go.disabled = true; const sent = JSON.stringify(C);
    try {
      const r = await publish({ key: token, target: { repo: t.repo, branch: t.branch, folder: t.folder }, content: clone(C), base, uploads: files, force, step: x => say('', x) });
      base = r.content.version; if (JSON.stringify(C) === sent) { C = r.content; dirty = false; } else C.version = base;
      save(); say('bien', h('strong', {}, `Publicado: versión ${r.content.version}.`), ' La web se actualiza en uno o dos minutos.');
    } catch (e) {
      if (!(e instanceof PublishError)) console.error('Error al publicar'); say('mal', e instanceof PublishError ? e.message : 'Ha ocurrido un error inesperado. Tu borrador sigue guardado.', e.code === 'version' ? h('div', { class: 'fila' }, btn('Publicar igualmente', () => run(true), 'peligro')) : '');
    } finally { go.disabled = false; }
  }
  const file = h('input', { type: 'file', id: 'importar', accept: '.json,application/json', class: 'oculto', onchange: async () => { const f = file.files[0]; if (!f) return; try { const ok = await importAll(f); draw(); toast(ok ? 'Copia importada como borrador.' : 'La copia se ha abierto, pero no cabe en el navegador.'); } catch (e) { say('mal', e.message); file.value = ''; } } });
  return [h('section', { class: 'bloque' }, h('h2', {}, 'Publicar en la web'), h('p', {}, 'Mientras no publiques, los cambios son un borrador que solo se ve en este navegador.'),
    h('div', { class: 'campo' }, h('label', { for: 'p-clave' }, 'Clave de acceso de GitHub'), key, h('p', { class: 'ayuda' }, 'Se olvida al cerrar o recargar esta página: no se guarda ni se incluye en las copias. Solo se envía a GitHub. Necesita el permiso «Contents: Read and write» en el repositorio de la web.')),
    h('details', {}, h('summary', {}, 'Dónde se publica'), inp('repo', 'Repositorio'), inp('branch', 'Rama'), inp('folder', 'Carpeta')), h('div', { class: 'fila' }, go), out),
  h('section', { class: 'bloque' }, h('h2', {}, 'Copia de seguridad'), h('p', {}, 'Descarga todo el contenido, con las fotos que hayas subido, o recupera una copia anterior.'), h('div', { class: 'fila' }, btn('Descargar copia', exportAll, 'claro'), h('label', { class: 'btn claro', for: 'importar' }, 'Importar copia'), file)),
  h('section', { class: 'bloque' }, h('h2', {}, 'Descartar el borrador'), h('p', {}, 'Vuelve a la versión que está publicada en la web.'), h('div', { class: 'fila' }, btn('Descartar los cambios', () => ask('¿Descartar el borrador?', 'Se perderán todos los cambios y las fotos subidas que no hayas publicado. Si quieres conservarlos, descarga antes una copia.', 'Descartar', revert), 'peligro')))];
}

// ---------- shell ----------
for (const id of HIDDEN) { delete S[id]; if (id === 'maceteros') delete S.colecciones; }
const previewUrl = () => { const p = S[section].path ?? ''; return `${ROOT}${p}?${section === 'colecciones' && C.colecciones[0] ? `c=${encodeURIComponent(C.colecciones[0].id)}&` : ''}borrador=1`; };
function fit() { if (!previewEl) return; const f = previewEl.querySelector('iframe'), b = f?.parentElement; if (!b?.clientWidth) return; const w = device === 'movil' ? 390 : 1280, k = Math.min(1, b.clientWidth / w); f.style.width = w + 'px'; f.style.height = b.clientHeight / k + 'px'; f.style.transform = `scale(${k})`; }
addEventListener('resize', fit);
function draw() {
  const s = S[section], main = document.getElementById('editor'); if (!main) return;
  main.replaceChildren(h('h1', { tabindex: '-1' }, s.label), ...[s.draw()].flat(9).filter(Boolean));
  document.querySelectorAll('.lado [data-s]').forEach(b => b.dataset.s === section ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  document.querySelector('.marco').classList.toggle('sin-vista', !!s.wide);
  document.querySelector('.ver').href = previewUrl(); document.querySelector('.saltos').value = section;
  const f = previewEl.querySelector('iframe'), u = new URL(previewUrl(), location.href).href;
  if (s.wide) { f.removeAttribute('src'); f.dataset.u = ''; } else if (f.dataset.u !== u && getComputedStyle(previewEl).display !== 'none') { f.dataset.u = u; f.src = u; }
  fit();
}
function go(id, focus = true) { if (!Object.hasOwn(S, id)) id = 'inicio'; section = id; history.replaceState(null, '', '#' + id); if (saveTimer) save(); draw(); scrollTo(0, 0); if (focus) document.querySelector('#editor h1').focus({ preventScroll: true }); }
function shell() {
  const item = id => h('button', { type: 'button', 'data-s': id, onclick: () => go(id) }, S[id].label, id === 'solicitudes' && h('b', { class: 'cuenta' }));
  const groups = [['Páginas', ['inicio', 'jardin', 'cuadro', 'maceteros', 'colecciones', 'proyectos', 'opiniones', 'contacto'].filter(id => Object.hasOwn(S, id))], ['General', ['sitio', 'seo']], ['Gestión', ['solicitudes', 'publicacion']]];
  statusEl = h('p', { class: 'estado', role: 'status' });
  const dev = (id, l) => h('button', { type: 'button', 'aria-pressed': String(device === id), onclick: e => { device = id; e.target.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); previewEl.dataset.d = id; fit(); } }, l);
  previewEl = h('aside', { class: 'vista', 'data-d': device, 'aria-label': 'Vista previa' }, h('div', { class: 'vista-cab' }, h('span', {}, 'Vista previa'), h('div', { role: 'group', 'aria-label': 'Tamaño' }, dev('movil', 'Móvil'), dev('escritorio', 'Ordenador'))), h('div', { class: 'vista-f' }, h('iframe', { title: 'Vista previa de la página' })));
  panel.replaceChildren(h('div', { class: 'marco' },
    h('nav', { class: 'lado', 'aria-label': 'Secciones' }, h('p', { class: 'marca' }, 'zelen', h('em', {}, 'é'), 'y'), groups.map(([l, ids]) => h('div', {}, h('p', {}, l), ids.map(item)))),
    h('header', { class: 'barra' }, h('select', { class: 'saltos', 'aria-label': 'Sección', onchange: e => go(e.target.value) }, groups.map(([l, ids]) => h('optgroup', { label: l }, ids.map(i => h('option', { value: i }, S[i].label))))), statusEl, h('a', { class: 'btn claro ver', target: '_blank', href: ROOT }, 'Ver borrador', icon('open')), btn('Publicar', () => go('publicacion'))),
    h('main', { id: 'editor' }), previewEl));
  showStatus(); count(); go(location.hash.slice(1), false); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(previewEl);
}
async function start() {
  panel.replaceChildren(h('p', { class: 'espera', role: 'status' }, 'Abriendo el panel…'));
  try { const r = await fetch(`${ROOT}content.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) throw 0; live = await r.json(); if (validate(live).length) throw 0; }
  catch { panel.replaceChildren(h('div', { class: 'puerta' }, h('h1', {}, 'No se puede abrir el contenido'), h('p', {}, 'Comprueba la conexión y vuelve a intentarlo. Tu borrador no se ha tocado.'), btn('Reintentar', start))); return; }
  const d = read(K.draft);
  if (d?.content && !validate(d.content, true).length && (d.dirty || d.base > live.version)) { C = d.content; base = d.base; dirty = !!d.dirty; } else { if (d && !d.dirty) drop(K.draft); C = clone(live); base = live.version; dirty = false; }
  await loadFiles(); shell(); if (d?.dirty && d.content && C !== d.content) toast('El borrador guardado estaba dañado y no se ha abierto.');
}
function door() {
  const u = h('input', { id: 'usuario', type: 'text', autocomplete: 'off', autocapitalize: 'none', required: true }), p = h('input', { id: 'clave', type: 'password', autocomplete: 'off', required: true }), err = h('p', { class: 'mal', role: 'alert' });
  panel.replaceChildren(h('form', { class: 'puerta', novalidate: true, onsubmit: e => { e.preventDefault(); if (u.value.trim().toLowerCase() === 'demo' && p.value === 'demo') { sess(KEYS.door, '1'); start(); } else { err.textContent = 'Usuario o contraseña incorrectos. En esta demostración son «demo» y «demo».'; u.focus(); } } },
    h('p', { class: 'marca' }, 'zelen', h('em', {}, 'é'), 'y'), h('h1', {}, 'Panel de la web'), h('div', { class: 'campo' }, h('label', { for: 'usuario' }, 'Usuario'), u), h('div', { class: 'campo' }, h('label', { for: 'clave' }, 'Contraseña'), p), err, h('button', { class: 'btn', type: 'submit' }, 'Entrar'),
    h('p', { class: 'aclara' }, h('strong', {}, 'Acceso de demostración: demo / demo. '), 'No protege nada: cualquiera puede entrar y probar. Los cambios quedan en su propio navegador; para cambiar la web hace falta la clave de publicación.'))); u.focus();
}
sess(KEYS.door) === '1' ? start() : door();
