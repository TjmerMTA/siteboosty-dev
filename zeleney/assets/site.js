import { K, read, write, uploads } from './store.js?v=7609da08';
const html = document.documentElement, root = html.dataset.root, app = document.getElementById('app');
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const R = () => import('./render.js?v=7609da08');

// ---------- interactions (delegated, so they survive a re-render) ----------
document.addEventListener('click', async e => {
  const t = e.target;
  const dose = t.closest('.dosis');
  if (dose) {
    const next = { 150: 75, 75: 25, 25: 150 }[dose.dataset.ml], box = dose.closest('[data-riego]');
    dose.dataset.ml = next; $('.ml', dose).firstChild.data = next;
    dose.setAttribute('aria-label', dose.getAttribute('aria-label').replace(/: \d+ ml/, `: ${next} ml`));
    $('output', box).textContent = $$('.dosis', box).reduce((a, b) => a + +b.dataset.ml, 0) + ' ml';
    return;
  }
  const size = t.closest('.tallas button');
  if (size) {
    const box = size.closest('[data-medida]'), i = +size.dataset.i, { drawing, parseTable } = await R();
    $$('.tallas button', box).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    $$('tr', box).forEach(r => $$('td', r).forEach((d, j) => d.classList.toggle('sel', j === i)));
    $('.dibujo', box).innerHTML = drawing(box.dataset.dibujo, parseTable(box.dataset.tabla), i);
    return;
  }
  const film = t.closest('[data-mp4]');
  if (film && !e.metaKey && !e.ctrlKey) {
    e.preventDefault(); const v = document.createElement('video');
    v.src = film.dataset.mp4; v.controls = v.autoplay = v.playsInline = true; v.setAttribute('aria-label', 'Vídeo de Zeleney');
    const d = document.createElement('div'); d.className = 'yt'; d.append(v); film.replaceWith(d); v.focus(); v.play().catch(() => {}); return;
  }
  const yt = t.closest('[data-yt]');
  if (yt && !e.metaKey && !e.ctrlKey) {
    e.preventDefault(); const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt.dataset.yt)}?autoplay=1`; f.title = 'Vídeo de Zeleney'; f.allow = 'autoplay; fullscreen; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    const d = document.createElement('div'); d.className = 'yt'; d.append(f); yt.replaceWith(d); f.focus(); return;
  }
  const pic = t.closest('[data-luz]');
  if (pic && !e.metaKey && !e.ctrlKey) { e.preventDefault(); lightbox(pic); return; }
  if (t.closest('.menu nav a')) $('.menu').open = false;
});
addEventListener('keydown', e => { const m = $('.menu'); if (e.key === 'Escape' && m?.open) { m.open = false; $('summary', m).focus(); } });

function lightbox(from) {
  const list = $$('[data-luz]', from.parentElement); let i = list.indexOf(from), x0 = null;
  const d = document.createElement('dialog'); d.className = 'luz'; d.setAttribute('aria-label', 'Galería de fotos');
  const ico = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  d.innerHTML = `<figure><img alt=""></figure><div class="barra"><p aria-live="polite"><strong></strong><span></span></p><button type="button" data-p aria-label="Foto anterior">${ico('M15 4 7 12l8 8')}</button><button type="button" data-n aria-label="Foto siguiente">${ico('M9 4l8 8-8 8')}</button><button type="button" data-c aria-label="Cerrar">${ico('M5 5l14 14M19 5 5 19')}</button></div>`;
  const show = n => { i = (n + list.length) % list.length; const a = list[i], im = $('img', d); im.src = a.href; im.alt = $('img', a)?.alt || ''; $('strong', d).textContent = a.dataset.titulo || ''; $('span', d).textContent = a.dataset.pie || ''; };
  d.addEventListener('click', e => { if (e.target.closest('[data-p]')) show(i - 1); else if (e.target.closest('[data-n]')) show(i + 1); else if (e.target.closest('[data-c]') || e.target.tagName === 'FIGURE') d.close(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  d.addEventListener('pointerdown', e => { x0 = e.clientX; }); d.addEventListener('pointerup', e => { const dx = e.clientX - x0; if (x0 !== null && Math.abs(dx) > 60) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  d.addEventListener('close', () => { d.remove(); list[i].focus({ preventScroll: true }); list[i].scrollIntoView({ block: 'nearest' }); });
  document.body.append(d); show(i); d.showModal(); $('[data-c]', d).focus();
}

// ---------- request form ----------
const RULES = {
  nombre: v => v.trim().length > 1 || 'Escribe tu nombre.',
  correo: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Escribe un correo electrónico válido, por ejemplo nombre@correo.es.',
  telefono: v => (/^[+\d\s().-]+$/.test(v.trim()) && v.replace(/\D/g, '').length >= 7) || 'Escribe un teléfono válido, con al menos 7 cifras.',
};
const check = f => { const r = RULES[f.name]; if (!r) return true; const ok = r(f.value), e = $('#e-' + f.name); f.setAttribute('aria-invalid', ok !== true); e.textContent = ok === true ? '' : ok; return ok === true; };
// The address must be confirmed once with FormSubmit (letter "Activate Form"); until then it answers success "false".
// FormSubmit alias of info@zeleney.es (activated 2026-12-29).
const DESTINO = 'https://formsubmit.co/ajax/b5a52be5b9e6dfedda6ab74c1cfcb156';
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-solicitud]'); if (!f) return; e.preventDefault();
  const b = $('button[type=submit]', f), out = $('.aviso', f); if (b.disabled) return;
  const bad = $$('input', f).filter(x => !check(x)); out.textContent = '';
  if (bad.length) { bad[0].focus(); return; }
  const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, String(x).trim()]));
  if (v._honey) { out.textContent = out.dataset.gracias; f.reset(); return; } // a bot filled the hidden field
  b.disabled = true; out.textContent = 'Enviando… Puede tardar hasta un minuto.'; // the service was measured at 17–29 s
  try {
    const r = await fetch(DESTINO, { method: 'POST', credentials: 'omit', keepalive: true, signal: AbortSignal.timeout(60000), headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ Nombre: v.nombre, email: v.correo, 'Teléfono': v.telefono, Mensaje: v.mensaje || '—', 'Página': f.dataset.origen || document.title, _subject: 'Nueva solicitud desde la web de Zeleney', _template: 'table' }) });
    if (!r.ok || String((await r.json()).success) !== 'true') throw new Error('rejected');
    const list = read(K.requests, []);
    write(K.requests, [{ id: crypto.randomUUID?.() || String(Date.now()), fecha: new Date().toISOString(), origen: f.dataset.origen, atendida: false, nombre: v.nombre, correo: v.correo, telefono: v.telefono, mensaje: v.mensaje }, ...(Array.isArray(list) ? list : [])].slice(0, 500));
    out.textContent = out.dataset.gracias; f.reset();
  } catch { out.textContent = 'No se ha podido enviar la solicitud. Tus datos siguen aquí: inténtalo de nuevo, llámanos o escríbenos por correo.'; }
  b.disabled = false;
});
// On typing, not on leaving the field: an error vanishing under a click moved the button away and lost the click.
document.addEventListener('input', e => { if (e.target.getAttribute?.('aria-invalid') === 'true') check(e.target); });

// ---------- mobile action bar steps aside while the form is on screen ----------
let eye;
function watch() { eye?.disconnect(); const s = $('.solicitud'), a = $('[data-accion]'); if (!s || !a || !('IntersectionObserver' in window)) return; eye = new IntersectionObserver(([x]) => a.classList.toggle('fuera', x.isIntersecting || x.boundingClientRect.top < 0)); eye.observe(s); }
watch();

// ---------- newer published content, or the draft preview ----------
const q = new URLSearchParams(location.search), sess = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
if (q.has('borrador')) sess(K.preview, '1');
let urls = {};
async function paint(content, draft) {
  const { render } = await R(); let up = {};
  if (draft) { up = await uploads(); for (const u of Object.values(urls)) URL.revokeObjectURL(u); urls = Object.fromEntries(Object.entries(up).map(([k, b]) => [k, URL.createObjectURL(b)])); }
  const r = render(content, html.dataset.pagina, { root, collection: q.get('c'), cols: html.dataset.cols.split(' '), resolve: s => urls[s] || root + s });
  const y = scrollY; app.innerHTML = r.html; document.title = r.title; document.body.className = r.cls;
  $('meta[name=description]').content = r.desc; scrollTo({ top: y, behavior: 'instant' }); watch();
}
function bar() {
  if ($('.barra-borrador')) return;
  const b = document.createElement('div'); b.className = 'barra-borrador'; b.setAttribute('role', 'status');
  b.innerHTML = `<span>Vista previa del borrador</span><a href="${root}admin/">Volver al panel</a><button type="button">Salir de la vista previa</button>`;
  $('button', b).onclick = () => { sess(K.preview, null); location.replace(location.pathname + (q.get('c') ? '?c=' + encodeURIComponent(q.get('c')) : '')); };
  document.body.prepend(b);
}
(async () => {
  const show = async () => { const d = read(K.draft); try { if (d?.content) await paint(d.content, true); else await paint(await (await fetch(`${root}content.json?t=${Date.now()}`, { cache: 'no-store' })).json(), false); } catch (e) { console.warn('Vista previa no disponible', e); } };
  if (sess(K.preview) === '1') {
    if (self === top && read(K.draft)?.content) bar();
    if ('BroadcastChannel' in window) new BroadcastChannel('zeleney').onmessage = show; // also before the first change is made
    await show(); return;
  }
  try {
    const r = await fetch(`${root}content.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return;
    const c = await r.json(); if (+c.version > +html.dataset.v || html.dataset.pagina === 'coleccion') await paint(c, false);
  } catch { /* the prerendered page stays */ }
})();
