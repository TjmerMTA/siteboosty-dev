// Shared templates: pure functions used by build.mjs, by the site (newer content / draft) and by the admin.
export const V = '7609da08';
const LOGO=`<svg class="logo" viewBox="0 0 34672 12672" aria-hidden="true" focusable="false"><path fill="currentColor" d="M14434 6531c-106-1085 309-2110 1537-2131 1147-20 1722 1118 1519 2137-212 42-2898 41-3056-6zm34 628c392-76 3208 64 3465-31 237-88 159-482 164-698 18-791-14-1421-630-2025-697-684-1787-802-2624-302-1025 612-1006 1445-1006 2504 0 1183-211 2196 581 2895 466 411 746 403 1341 404 588 0 1176-4 1764 0 261 2 580 65 576-302-4-356-321-299-576-298-588 2-1176-1-1764 0-516 2-975-98-1212-570-182-363-150-1461-79-1576z M6109 6531c-106-1085 309-2110 1537-2131 1147-20 1722 1118 1519 2137-212 42-2898 41-3056-6zm34 628c392-76 3208 64 3465-31 237-88 159-482 164-698 18-791-14-1421-630-2025-697-684-1787-802-2624-302-1025 612-1006 1445-1006 2504 0 540-31 1179 7 1706 36 504 196 854 575 1188 466 411 746 403 1341 404 588 0 1176-4 1764 0 261 2 580 65 576-302-4-356-321-299-576-298-588 2-1176-1-1764 0-1053 3-1333-456-1332-1323 0-186-44-687 41-823z M32540 8638c-442-1172-825-2459-1224-3656-103-309-214-616-304-929-121-419-661-314-560 162 103 486 449 1343 620 1857 206 617 412 1235 617 1852 719 2156 676 1241-132 3719-212 650-212 355-838 410-376 33-445 596 32 605 1263 24 1046 132 1423-996l1855-5554c194-582 469-1280 623-1856 127-473-409-631-557-230-303 822-1380 4300-1556 4615z M3356 4442c-15 143-1590 2421-1715 2616L332 9029c-165 247-393 466-288 773 188 173 638 102 898 102 536 0 2934 36 3120-8 277-65 274-551-22-591l-3152-1c253-582 3351-4878 3368-5207 21-394-477-296-738-296-844 0-2559-46-3208 0-398 28-380 529-124 591 280 68 2935-88 3170 50z M19975 4401c546 0 1456-54 1958 11 466 60 940 455 1073 911 130 446 46 3216 47 3893 0 280-95 716 325 686 353-25 248-480 248-756 1-659 0-1317 0-1976 0-1146 235-2357-872-3080-550-359-1041-281-1668-280-330 0-658-9-988-9-932 1-714-150-714 2275v2963c0 228-81 765 162 843 429 138 431-245 430-525V4400z M11177 1100c-185 109-129 290-128 496v4516c0 812-44 1757 6 2553 29 459 63 593 383 921 201 206 719 417 988 287 143-69 175-354 72-465-79-84-367-93-495-140-424-157-363-568-363-934l-10-7086c-46-202-291-243-453-148z"/><path class="logo-e" d="M25476 6531c-106-1085 309-2110 1537-2131 1147-20 1723 1118 1519 2138-212 42-2899 41-3056-6zm34 628c392-76 3209 64 3465-31 239-89 159-511 165-733 20-775-36-1431-649-2007-717-674-1787-787-2628-272-1020 625-984 1467-984 2526 0 1187-212 2175 600 2876 474 409 763 387 1358 388 588 0 1177-4 1764 0 254 2 544 53 541-302-3-356-323-299-576-298-588 2-1176-1-1764 0-1055 3-1333-469-1332-1323 0-186-44-687 41-823z M27179 3194c237 43 353-438 561-589 505-367 836-931 866-1572 44-924 67-510 159-1046-417 343-894 885-1142 1373-160 316-258 705-161 1057 75 272 149 156-39 436-84 125-255 230-245 341z"/></svg>`;
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, m => MAP[m]);
export const safeUrl = u => {
  const s = String(u ?? '').replace(/[\u0000-\u0020]/g, '');
  if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  return /^[a-z][a-z0-9+.-]*:/i.test(s) || /^[/\\]{2}/.test(s) || /[\\]/.test(s) ? '' : s;
};
const arr = x => Array.isArray(x) ? x : [];
const lines = s => esc(s).replace(/\n/g, '<br>');
// keep the trademark and the last two words together
const T = s => esc(s).replace(/ (Block by Block™|Simple Care™)/g, (_, m) => ' ' + m.replace(/ /g, '&nbsp;'));

// Sections the client no longer offers. Their texts stay in content.json; remove a name here to bring one back.
export const HIDDEN = ['cuadro', 'maceteros'];
const shown = id => !HIDDEN.includes(id.startsWith('coleccion') ? 'maceteros' : id);

export function pages(c) {
  return [
    { id: 'inicio', path: '', name: 'Inicio' },
    { id: 'jardin', path: 'jardin-vertical/', name: 'Jardín vertical' },
    { id: 'cuadro', path: 'cuadro-vegetal/', name: 'Cuadro vegetal' },
    { id: 'maceteros', path: 'maceteros/', name: 'Maceteros' },
    ...arr(c.colecciones).map(k => ({ id: 'coleccion:' + k.id, path: `maceteros/${k.id}/`, name: 'Colección ' + k.nombre })),
    { id: 'proyectos', path: 'proyectos/', name: 'Proyectos' },
    { id: 'opiniones', path: 'opiniones/', name: 'Opiniones' },
    { id: 'contacto', path: 'contacto/', name: 'Contacto' },
  ].filter(p => shown(p.id));
}

const CASSETTE = '<svg class="cas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 24 50 66 100 24M50 66V100M0 24V100M100 24V100" vector-effect="non-scaling-stroke"/></svg>';

function make(c, o) {
  const root = o.root ?? './';
  const go = p => esc((root + p) || './');
  const resolve = o.resolve || (s => root + s);
  const colHref = k => !o.cols || o.cols.includes(k.id) ? go(`maceteros/${encodeURIComponent(k.id)}/`) : go(`maceteros/coleccion/?c=${encodeURIComponent(k.id)}`);
  const has = r => !!(r && r.src);
  // blob: is only accepted from the preview's own list of uploaded pictures, never from the content
  const src = s => { const u = resolve(String(s)); return esc(o.resolve && /^blob:/.test(u) && !/^\s*blob:/i.test(String(s)) ? u : safeUrl(u)); };
  function img(r, { sizes = '100vw', cls = '', eager = false } = {}) {
    if (!has(r)) return '';
    const m = (c.media || {})[r.src] || {};
    const small = m.s ? r.src.replace(/\.(\w+)$/, '-s.$1') : '';
    return `<img src="${src(r.src)}"${small ? ` srcset="${src(small)} 760w, ${src(r.src)} ${+m.w}w" sizes="${esc(sizes)}"` : ''}${m.w ? ` width="${+m.w}" height="${+m.h}"` : ''} alt="${esc(r.alt)}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  }
  const ar = r => { const m = (c.media || {})[r?.src]; return m && m.h ? m.w / m.h : 1.4; };
  const btn = (href, text, cls = '') => `<a class="btn ${cls}" href="${href}">${esc(text)}</a>`;
  const more = (href, text) => `<a class="mas" href="${href}">${esc(text)}</a>`;

  // ---------- figures ----------
  function wall(r) {
    const C = 7, R = 5, free = new Set(['0-0', '1-0', '0-1', '0-4']);
    let h = '';
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
      const k = x + '-' + y, off = free.has(k);
      h += `<i class="hueco${off ? ' libre' : ''}">${CASSETTE}${off ? '' : `<b style="--x:${x};--y:${y};background-image:url(&quot;${src(r.src)}&quot;);background-position:${(x / (C - 1) * 100).toFixed(2)}% ${(y / (R - 1) * 100).toFixed(2)}%"></b>`}</i>`;
    }
    return `<div class="muro" role="img" aria-label="${esc(r.alt)}">${h}</div>`;
  }
  const DOSES = [150, 25, 75, 75, 150, 25, 25, 75, 150];
  function watering(title, text) {
    return `<figure class="riego" data-riego>
      <div class="riego-muro">${DOSES.map((ml, i) => `<button type="button" class="dosis" data-ml="${ml}" aria-label="Módulo ${i + 1}: ${ml} ml. Cambiar la dosis" style="background-image:url(&quot;${src(`img/riego-${i + 1}.webp`)}&quot;)"><span class="agua"></span><span class="ml">${ml}<small> ml</small></span></button>`).join('')}</div>
      <figcaption><h3>${esc(title)}</h3><p>${esc(text)}</p><p class="suma">Suma de esta composición: <output>${DOSES.reduce((a, b) => a + b)} ml</output></p></figcaption></figure>`;
  }
  function data(title, list) {
    const n = Math.min(64, Math.max(1, parseInt(arr(list)[1]?.valor) || 30)), col = Math.ceil(Math.sqrt(n)), row = Math.ceil(n / col), u = 300 / col, v = 300 / row;
    let g = '';
    for (let i = 0; i < n; i++) { const x = 50 + (i % col) * u, y = 10 + Math.floor(i / col) * v; g += `<path style="--i:${i}" d="M${x} ${y}h${u}v${v}h-${u}zM${x} ${y + v * .24}l${u / 2} ${v * .42} ${u / 2}-${v * .42}M${x + u / 2} ${y + v * .66}v${v * .34}"/>`; }
    return `<section class="datos caja"><h2>${T(title)}</h2><div class="datos-red">
      <svg class="plano" viewBox="0 0 360 356" role="img" aria-label="Plano de un metro cuadrado con ${n} plantas"><g class="plano-mod">${g}</g>
      <g class="cota"><path d="M50 330H350M50 322v16M350 322v16M30 10V310M22 10h16M22 310h16"/></g><text x="200" y="350" text-anchor="middle">1 m</text><text transform="translate(20 160) rotate(-90)" text-anchor="middle">1 m</text></svg>
      <dl class="cifras">${arr(list).map(d => `<div><dt>${esc(d.texto)}</dt><dd>${d.prefijo ? `<small>${esc(d.prefijo)}</small>` : ''}${esc(d.valor)}</dd></div>`).join('')}</dl></div></section>`;
  }
  const facts = (l, cls = '') => `<ul class="rasgos ${cls}">${arr(l).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const terms = p => `<section class="garantia caja"><div><h2>${esc(p.envioTitulo)}</h2><p>${esc(p.envioTexto)}</p></div><div><h2>${esc(p.garantiaTitulo)}</h2><p>${esc(p.garantiaTexto)}</p></div></section>`;

  // ---------- projects, reviews ----------
  function project(p, sizes) {
    const cap = [p.lugar, p.credito && 'Diseño: ' + p.credito].filter(Boolean).join(' · ');
    return `<a class="obra" data-luz href="${src(p.imagen?.src || '')}" style="--ar:${ar(p.imagen).toFixed(3)}" data-titulo="${esc(p.titulo)}" data-pie="${esc(cap)}">${img(p.imagen, { sizes })}<span class="pie"><strong>${esc(p.titulo)}</strong>${cap ? `<span>${esc(cap)}</span>` : ''}</span></a>`;
  }
  function quote(r, big, photo = true) {
    return `<figure class="opinion${big ? ' grande' : ''}${photo && has(r.imagen) ? '' : ' sinfoto'}">${photo && has(r.imagen) ? `<div class="op-foto">${img(r.imagen, { sizes: '(min-width:900px) 45vw, 100vw' })}</div>` : ''}
      <div class="op-texto"><blockquote><p>${esc(r.texto)}</p></blockquote><figcaption>${has(r.retrato) ? img(r.retrato, { cls: 'retrato', sizes: '64px' }) : ''}<span><strong>${esc(r.autor)}</strong>${r.proyecto && r.proyecto !== r.autor ? `<span>${esc(r.proyecto)}</span>` : ''}${r.diseno ? `<span>Diseño: ${esc(r.diseno)}</span>` : ''}${r.facebook ? `<span>${esc(c.opinionesPagina.fuente)}</span>` : ''}</span></figcaption></div></figure>`;
  }
  const gallery = l => `<div class="mosaico">${arr(l).filter(g => has(g.imagen || g)).map(g => { const r = g.imagen || g; return `<a class="obra" data-luz href="${src(r.src)}" style="--ar:${ar(r).toFixed(3)}" data-titulo="${esc(g.titulo || r.alt)}">${img(r, { sizes: '(min-width:900px) 33vw, 100vw' })}${g.titulo ? `<span class="pie"><strong>${esc(g.titulo)}</strong></span>` : ''}</a>`; }).join('')}</div>`;

  // ---------- form, contact, shell ----------
  const k = c.contacto;
  function form(title = k.titulo, text = k.texto, origin = '') {
    const f = (n, label, type, ac, req = true) => `<div class="campo"><label for="f-${n}">${label}${req ? '' : ' <span>(opcional)</span>'}</label><input id="f-${n}" name="${n}" type="${type}" autocomplete="${ac}"${req ? ' required' : ''} maxlength="160" aria-describedby="e-${n}"><p class="error" id="e-${n}"></p></div>`;
    return `<section class="solicitud" id="solicitud"><div class="caja solicitud-red"><div class="sol-intro"><h2>${esc(title)}</h2><p>${esc(text)}</p>
      <address>${arr(k.telefonos).map(t => `<a href="tel:${esc(String(t).replace(/[^\d+]/g, ''))}">${esc(t)}</a>`).join('')}<a href="mailto:${esc(k.email)}">${esc(k.email)}</a></address></div>
      <form data-solicitud data-origen="${esc(origin)}" novalidate>${f('nombre', 'Nombre', 'text', 'name')}${f('correo', 'Correo electrónico', 'email', 'email')}${f('telefono', 'Teléfono', 'tel', 'tel')}
      <div class="campo"><label for="f-mensaje">${esc(k.pregunta)} <span>(opcional)</span></label><textarea id="f-mensaje" name="mensaje" rows="3" maxlength="2000"></textarea></div>
      <input name="_honey" hidden tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">${esc(k.boton)}</button><p class="aviso" role="status" aria-live="polite" data-gracias="${esc(k.gracias)}"></p></form></div></section>`;
  }
  const NAV = [['jardin', 'jardin-vertical/'], ['cuadro', 'cuadro-vegetal/'], ['maceteros', 'maceteros/'], ['proyectos', 'proyectos/'], ['opiniones', 'opiniones/'], ['contacto', 'contacto/']].filter(([id]) => shown(id));
  const nav = page => NAV.map(([id, p]) => `<a href="${go(p)}"${page === id || (id === 'maceteros' && page.startsWith('coleccion')) ? ' aria-current="page"' : ''}>${esc(c.sitio.menu[id])}</a>`).join('');
  const header = page => `<a class="saltar" href="#contenido">Saltar al contenido</a><header class="cabecera"><a class="marca" href="${go('')}" aria-label="Zeleney, inicio">${LOGO}</a><nav class="nav" aria-label="Principal">${nav(page)}</nav>${btn('#solicitud', c.sitio.cta, 'mini')}
    <details class="menu"><summary aria-label="Menú"><span></span><span></span></summary><nav aria-label="Menú móvil">${nav(page)}<address>${arr(k.telefonos).map(t => `<a href="tel:${esc(String(t).replace(/[^\d+]/g, ''))}">${esc(t)}</a>`).join('')}</address></nav></details></header>`;
  const social = () => [['Facebook', k.facebook], ['Instagram', k.instagram]].filter(x => safeUrl(x[1])).map(([n, u]) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('');
  const footer = page => `<footer class="pie-pagina"><div class="caja"><a class="marca" href="${go('')}" aria-label="Zeleney, inicio">${LOGO}</a><nav aria-label="Pie de página">${nav(page)}</nav><address><p>${lines(k.direccion)}</p><p>${esc(k.horario)}</p></address><address>${arr(k.telefonos).map(t => `<a href="tel:${esc(String(t).replace(/[^\d+]/g, ''))}">${esc(t)}</a>`).join('')}<a href="mailto:${esc(k.email)}">${esc(k.email)}</a></address><div class="redes">${social()}</div><p class="derechos">${esc(c.sitio.derechos)} Zeleney</p></div></footer>
    <div class="accion" data-accion><a href="tel:${esc(String(arr(k.telefonos)[0] || '').replace(/[^\d+]/g, ''))}">Llamar</a>${btn('#solicitud', c.sitio.cta)}</div>`;

  // One video for the home page and the projects page: texts and code live in proyectosPagina.
  const film = () => {
    const p = c.proyectosPagina, id = /^[\w-]{6,20}$/.test(p.videoId || '') ? p.videoId : '';
    // The site's own file wins over YouTube.
    const own = /^assets\/[\w-]+\.mp4$/.test(p.videoArchivo || '') ? go(p.videoArchivo) : '';
    if (own) return `<section class="pelicula caja"><h2>${esc(p.videoTitulo)}</h2><a class="yt" data-mp4="${esc(own)}" href="${esc(own)}">${img(p.videoImagen, { sizes: '100vw' })}<span class="play">Ver el vídeo</span></a></section>`;
    return id ? `<section class="pelicula caja"><h2>${esc(p.videoTitulo)}</h2><a class="yt" data-yt="${esc(id)}" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener noreferrer">${img(p.videoImagen, { sizes: '100vw' })}<span class="play">Ver el vídeo</span></a></section>` : '';
  };

  // ---------- pages ----------
  const P = {
    inicio() {
      const p = c.inicio, front = arr(c.proyectos).filter(x => x.portada).slice(0, 7), ops = arr(p.opinionesPortada).map(id => arr(c.opiniones).find(r => r.id === id)).filter(Boolean);
      const show = ops.length ? ops : arr(c.opiniones).slice(0, 3);
      const productos = [shown('cuadro') && `<a class="linea linea-cuadro" href="${go('cuadro-vegetal/')}"><div>${img(p.cuadroImagen, { sizes: '(min-width:900px) 40vw, 100vw' })}</div><h2>${esc(p.cuadroTitulo)}</h2><p>${esc(p.cuadroTexto)}</p></a>`, shown('maceteros') && `<a class="linea linea-mac" href="${go('maceteros/')}"><div>${img(p.maceterosImagen, { sizes: '(min-width:900px) 55vw, 100vw' })}</div><h2>${esc(p.maceterosTitulo)}</h2><p>${esc(p.maceterosTexto)}</p></a>`].filter(Boolean);
      return `<section class="portada"><div class="portada-texto"><h1>${T(p.titulo)}</h1><p class="entrada">${esc(p.texto)}</p><p class="acciones">${btn('#solicitud', c.sitio.cta)}${more(go('jardin-vertical/'), p.enlace)}</p></div>${wall(p.muro)}${facts(p.ventajas, 'ventajas')}</section>
      <section class="sistema caja"><div class="sistema-texto"><h2>${T(p.sistemaTitulo)}</h2><p class="entrada">${T(p.sistemaTexto)}</p>${more(go('jardin-vertical/'), p.sistemaBoton)}</div>${watering(c.jardin.riegoTitulo, c.jardin.riegoTexto)}</section>
      ${film()}
      <section class="obras"><div class="caja cab"><h2>${esc(p.proyectosTitulo)}</h2><p>${esc(p.proyectosTexto)}</p></div><div class="${front.length === 7 ? 'mosaico7' : 'mosaico'} caja">${front.map(x => project(x, '(min-width:900px) 50vw, 100vw')).join('')}</div><p class="caja obras-mas">${more(go('proyectos/'), p.proyectosBoton)}</p></section>
      <section class="empresa caja"><div class="empresa-foto">${img(p.empresaImagen, { sizes: '(min-width:900px) 55vw, 100vw' })}</div><div class="empresa-texto"><h2>${T(p.empresaTitulo)}</h2><p class="entrada">${esc(p.empresaTexto)}</p><ul>${arr(p.empresa).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
      ${productos.length ? `<section class="lineas caja">${productos.join('')}</section>` : ''}
      <section class="opiniones caja"><h2>${esc(p.opinionesTitulo)}</h2><div class="op-red">${show.map((r, i) => quote(r, i === 0, i === 0)).join('')}</div>${more(go('opiniones/'), p.opinionesBoton)}</section>${form(undefined, undefined, 'Inicio')}`;
    },
    jardin() {
      const p = c.jardin;
      return `<section class="cab-prod caja"><div class="cp-texto"><h1>${T(p.titulo)}</h1><p class="entrada">${esc(p.texto)}</p>${btn('#solicitud', p.boton)}</div><div class="cp-foto">${img(p.imagen, { sizes: '(min-width:900px) 60vw, 100vw', eager: true })}</div>${facts(p.lista)}</section>
      <section class="bosque"><div class="bosque-foto">${img(p.bosqueImagen, { sizes: '100vw' })}</div><div class="bosque-texto"><h2>${esc(p.bosqueTitulo)}</h2><p>${esc(p.bosqueTexto)}</p></div></section>
      <section class="care caja"><figure>${img(p.careImagen, { sizes: '(min-width:900px) 50vw, 100vw' })}</figure><div><h2>${T(p.careTitulo)}</h2><p class="entrada">${esc(p.careTexto)}</p><h3>${esc(p.autonomiaTitulo)}</h3><p>${esc(p.autonomiaTexto)}</p><p class="nota">${esc(p.autonomiaNota)}</p></div></section>
      ${data(p.datosTitulo, p.datos)}
      <section class="razones"><div class="caja"><h2>${T(p.porqueTitulo)}</h2><ol>${arr(p.razones).map((r, i) => `<li class="razon">${i === 1 ? '' : `<div class="razon-img">${img(r.imagen, { sizes: '(min-width:900px) 33vw, 100vw' })}</div>`}<div class="razon-texto"><h3>${esc(r.titulo)}</h3><p class="sub">${esc(r.subtitulo)}</p><p>${esc(r.texto)}</p></div>${i === 1 ? watering(p.riegoTitulo, p.riegoTexto) : ''}</li>`).join('')}</ol></div></section>
      <section class="dueto caja"><div class="dueto-foto">${img(p.disenoImagen, { sizes: '(min-width:900px) 50vw, 100vw' })}</div><div class="dueto-a"><h2>${esc(p.disenoTitulo)}</h2><p>${esc(p.disenoTexto)}</p></div><div class="dueto-b"><h2>${esc(p.oxigenoTitulo)}</h2><p>${esc(p.oxigenoTexto)}</p></div></section>
      ${terms(p)}
      <section class="obras"><div class="caja cab"><h2>${esc(c.proyectosPagina.titulo)}</h2></div><div class="mosaico caja">${arr(c.proyectos).filter(x => !x.portada).slice(0, 5).map(x => project(x, '(min-width:900px) 40vw, 100vw')).join('')}</div><p class="caja obras-mas">${more(go('proyectos/'), c.inicio.proyectosBoton)}</p></section>${form(undefined, undefined, 'Jardín vertical')}`;
    },
    cuadro() {
      const p = c.cuadro;
      return `<section class="cab-prod inversa caja"><div class="cp-texto"><h1>${esc(p.titulo)}</h1><p class="modelo">${esc(p.modelo)}</p><p class="entrada">${esc(p.texto)}</p>${btn('#solicitud', p.boton)}</div><div class="cp-foto">${img(p.imagen, { sizes: '(min-width:900px) 50vw, 100vw', eager: true })}</div>${facts(p.lista)}</section>
      <section class="solucion caja"><h2>${esc(p.solucionTitulo)}</h2>${arr(p.puntos).map(x => `<div class="punto"><div class="punto-img">${img(x.imagen, { sizes: '(min-width:900px) 45vw, 100vw' })}</div><div><h3>${esc(x.titulo)}</h3><p>${esc(x.texto)}</p></div></div>`).join('')}</section>
      <section class="opciones"><div class="caja">${arr(p.opciones).map(x => `<div class="opcion"><div class="opcion-img">${img(x.imagen, { sizes: '(min-width:700px) 40vw, 100vw' })}</div><h2>${esc(x.titulo)}</h2><p>${esc(x.texto)}</p></div>`).join('')}</div></section>
      ${data(p.datosTitulo, p.datos)}
      <section class="obras"><div class="caja cab"><h2>${esc(p.galeriaTitulo)}</h2></div><div class="caja">${gallery(p.galeria)}</div></section>
      <section class="frases caja"><div><h2>${esc(p.filtroTitulo)}</h2><p>${esc(p.filtroTexto)}</p></div><div><h2>${esc(p.ecoTitulo)}</h2><p>${esc(p.ecoTexto)}</p></div></section>${terms(p)}${form(undefined, undefined, 'Cuadro vegetal')}`;
    },
    maceteros() {
      const p = c.maceteros;
      return `<section class="mac-portada"><div class="caja mac-texto"><h1>${esc(p.titulo)}</h1><p class="entrada">${esc(p.texto)}</p>${btn('#solicitud', p.boton)}</div><div class="mac-foto">${img(p.imagen, { sizes: '(min-width:900px) 58vw, 100vw', eager: true })}</div></section>
      <section class="colecciones caja"><h2>${esc(p.coleccionesTitulo)}</h2><div class="col-red">${arr(c.colecciones).map(k => `<a class="col" href="${colHref(k)}"><div class="col-img">${img(k.portada, { sizes: '(min-width:900px) 45vw, 100vw' })}</div><h3>${esc(k.nombre)}</h3><p>${esc(k.texto)}</p><span class="mas">${esc(p.coleccionBoton)}</span></a>`).join('')}</div></section>
      <section class="detalle caja"><div class="detalle-foto">${img(p.materialImagen, { sizes: '(min-width:900px) 40vw, 100vw' })}</div><div class="detalle-texto"><h2>${esc(p.detalleTitulo)}</h2>${facts(p.lista)}<h3>${esc(p.materialTitulo)}</h3><p>${esc(p.materialTexto)}</p></div></section>
      <section class="grande-mac caja"><div><h2>${esc(p.tamanoTitulo)}</h2><p class="diametro">${esc(p.tamanoValor)}</p><p>${esc(p.tamanoTexto)}</p><p>${esc(p.tamanoNota)}</p></div><div class="mover">${img(p.moverImagen, { sizes: '(min-width:900px) 45vw, 100vw' })}<h3>${esc(p.moverTitulo)}</h3><p>${esc(p.moverTexto)}</p></div></section>
      <section class="espacio caja"><h2>${esc(p.galeriaTitulo)}</h2><div class="espacio-red"><video controls muted loop playsinline preload="none" width="720" height="900" poster="${src(p.videoImagen?.src)}" aria-label="${esc(p.videoImagen?.alt)}"><source src="${go('assets/maceteros.mp4')}" type="video/mp4"></video>${gallery(p.galeria)}</div></section>${form(p.formTitulo, p.formTexto, 'Maceteros')}`;
    },
    coleccion(k) {
      const t = c.coleccionTextos;
      const others = arr(c.colecciones).filter(x => x.id !== k.id);
      return `<section class="col-portada"><div class="col-portada-foto">${img(k.imagen, { sizes: '100vw', eager: true })}</div><div class="caja"><h1><small>Colección</small> ${esc(k.nombre)}</h1><p class="entrada">${esc(k.texto)}</p></div></section>
      ${arr(k.tipos).length || has(k.detalle) ? `<section class="tipos caja">${has(k.detalle) ? `<div class="tipos-det">${img(k.detalle, { sizes: '(min-width:900px) 40vw, 100vw' })}</div>` : ''}<div class="tipos-lista">${k.tiposTitulo ? `<h2>${esc(k.tiposTitulo)}</h2>` : ''}${arr(k.tipos).map(x => `<figure>${img(x.imagen, { sizes: '(min-width:900px) 30vw, 50vw' })}<figcaption>${esc(x.nombre)}</figcaption></figure>`).join('')}${!arr(k.tipos).length && k.extraTitulo ? extra(k) : ''}</div></section>` : ''}
      ${arr(k.tipos).length && k.extraTitulo ? `<section class="caja extra-sec">${extra(k)}</section>` : ''}
      ${arr(k.colores).length ? `<section class="colores caja"><h2>${esc(t.coloresTitulo)}</h2><div class="colores-red">${arr(k.colores).map(x => `<figure>${img(x.imagen, { sizes: '(min-width:900px) 30vw, 90vw', cls: c.media?.[x.imagen?.src]?.a ? 'recorte' : '' })}<figcaption><i style="background:${/^#[0-9a-f]{6}$/i.test(x.tono) ? x.tono : '#888'}"></i>${esc(x.nombre)}</figcaption></figure>`).join('')}</div><p class="nota">${esc(t.coloresNota)}</p></section>` : ''}
      ${arr(k.medidas).length ? `<section class="medidas"><div class="caja"><h2>${esc(t.medidasTitulo)}</h2>${arr(k.medidas).map(m => dims(m)).join('')}<p class="nota">${esc(t.medidasNota)}</p>${btn('#solicitud', t.boton)}</div></section>` : ''}
      ${k.usoTitulo && arr(k.usos).length ? `<section class="usos caja"><h2>${esc(k.usoTitulo)}</h2><div>${arr(k.usos).map(x => `<p>${esc(x)}</p>`).join('')}${k.usoNota ? `<p class="nota">${esc(k.usoNota)}</p>` : ''}</div></section>` : ''}
      ${arr(k.galeria).length ? `<section class="caja col-gal">${gallery(k.galeria)}</section>` : ''}
      ${others.length ? `<section class="otras caja"><h2>${esc(t.otras)}</h2><div>${others.map(x => `<a href="${colHref(x)}">${img(x.portada, { sizes: '30vw' })}<span>${esc(x.nombre)}</span></a>`).join('')}</div></section>` : ''}${form(c.maceteros.formTitulo, c.maceteros.formTexto, 'Colección ' + k.nombre)}`;
    },
    proyectos() {
      const p = c.proyectosPagina;
      return `<section class="cab-simple caja"><h1>${esc(p.titulo)}</h1><p class="entrada">${esc(p.texto)}</p></section><section class="caja todas"><div class="mosaico">${arr(c.proyectos).filter(x => has(x.imagen)).map(x => project(x, '(min-width:900px) 40vw, 100vw')).join('')}</div></section>
      ${film()}${form(undefined, undefined, 'Proyectos')}`;
    },
    opiniones() {
      const p = c.opinionesPagina;
      return `<section class="cab-simple caja"><h1>${esc(p.titulo)}</h1>${p.texto ? `<p class="entrada">${esc(p.texto)}</p>` : ''}</section><section class="op-lista caja">${arr(c.opiniones).map(r => quote(r, true)).join('')}</section>${form(undefined, undefined, 'Opiniones')}`;
    },
    contacto() {
      return `<section class="con-portada caja"><div><h1>${esc(k.paginaTitulo)}</h1><address><div>${arr(k.telefonos).map(t => `<a class="tel" href="tel:${esc(String(t).replace(/[^\d+]/g, ''))}">${esc(t)}</a>`).join('')}<a class="tel" href="mailto:${esc(k.email)}">${esc(k.email)}</a></div><p>${lines(k.direccion)}</p><p>${esc(k.horario)}</p><div class="redes">${social()}</div></address></div><div class="con-foto">${img(k.imagen, { sizes: '(min-width:900px) 50vw, 100vw', eager: true })}</div></section>${form(undefined, undefined, 'Contacto')}`;
    },
  };
  function extra(k) { return `<div class="extra">${has(k.extraImagen) ? `<div class="extra-img">${img(k.extraImagen, { sizes: '(min-width:900px) 45vw, 100vw' })}</div>` : ''}<div><h2>${esc(k.extraTitulo)}</h2><p>${esc(k.extraTexto)}</p></div></div>`; }
  function dims(m) {
    const t = parseTable(m.tabla); if (!t.length) return '';
    const n = t[0].v.length, at = Math.min(2, n - 1), d = t.find(r => r.k === 'd') || t[0];
    return `<div class="medida" data-medida data-dibujo="${esc(m.dibujo)}" data-tabla="${esc(m.tabla)}"><h3>${esc(m.nombre)}</h3><div class="medida-red"><div class="dibujo">${drawing(m.dibujo, t, at)}</div><div class="medida-datos"><div class="tallas" role="group" aria-label="Diámetro de la maceta, en mm">${d.v.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === at}">${d.k === 'd' ? 'Ø ' : ''}${esc(x)}</button>`).join('')}</div>
      <div class="tabla"><table><caption>Medidas en mm</caption><tbody>${t.map(r => `<tr><th scope="row">${esc(r.k)}</th>${r.v.map((x, i) => `<td${i === at ? ' class="sel"' : ''}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div></div>`;
  }
  return { header, footer, form, P };
}

export function parseTable(s) {
  const r = String(s || '').split('\n').map(l => l.trim().split(/[\s,;]+/)).filter(l => l.length > 1).map(([k, ...v]) => ({ k: k.slice(0, 4), v: v.map(x => x.slice(0, 8)) }));
  const n = Math.min(...r.map(x => x.v.length)); return r.map(x => ({ k: x.k, v: x.v.slice(0, n) }));
}

// Dimension drawing at one scale for every size, so a bigger planter really is drawn bigger.
export function drawing(kind, t, i) {
  const g = (k, j = i) => +(t.find(r => r.k === k)?.v[j]) || 0, last = t[0].v.length - 1;
  const lab = (k, n) => `${esc(k)} ${n}`;
  const hc = (x1, x2, y, s) => `<g class="cota"><path d="M${x1} ${y}H${x2}M${x1} ${y - 10}v20M${x2} ${y - 10}v20"/></g><text x="${(x1 + x2) / 2}" y="${y - 16}" text-anchor="middle">${s}</text>`;
  const vc = (y1, y2, x, s) => `<g class="cota"><path d="M${x} ${y1}V${y2}M${x - 10} ${y1}h20M${x - 10} ${y2}h20"/></g><text transform="translate(${x - 16} ${(y1 + y2) / 2}) rotate(-90)" text-anchor="middle">${s}</text>`;
  const svg = (w, h, b, a) => `<svg viewBox="0 0 ${w} ${h}" style="--w:${Math.round(w)}" role="img" aria-label="${esc(a)}">${b}</svg>`;
  const all = t.map(r => `${r.k} ${r.v[i]} mm`).join(', ');
  if (kind === 'spacer-double' || kind === 'spacer-triple') {
    const L = g('L'), W = g('W'), H = g('H'), h = g('h'), d = g('d'), mL = g('L', last), mH = g('H', last), mW = g('W', last), pots = kind === 'spacer-double' ? 2 : 3;
    const f = .036 * (mL * 2 + 600), x = f * 1.3 + 50, base = 40 + mH, body = Math.min(h * .74, H * .62), x2 = x + mL + f * 1.3 + 60, w = x2 + mL + 20, leg = L * .2;
    const front = (x0, H0, k) => `<rect x="${x0}" y="${base - H0 + 12}" width="${L}" height="${body}" rx="26"/><path class="pata" d="M${x0 + leg} ${base - H0}V${base}M${x0 + L - leg} ${base - H0}V${base}"/>` + vc(base - H0, base, x0 - 26, lab(k, H0));
    const y3 = base + f * 1.4 + 60, step = (L - 24) / pots;
    return svg(w, y3 + mW + 20, front(x, H, 'H') + front(x2, h, 'h') + hc(x, x + L, y3 - 28, lab('L', L)) + `<rect x="${x}" y="${y3}" width="${L}" height="${W}" rx="40"/>` + Array.from({ length: pots }, (_, j) => `<circle cx="${x + 12 + step * (j + .5)}" cy="${y3 + W / 2}" r="${Math.min(d, step - 6) / 2}"/>`).join('') + vc(y3, y3 + W, x - 26, lab('W', W)) + `<text x="${x + 12 + step / 2}" y="${y3 + W / 2 + 12}" text-anchor="middle">Ø ${d}</text>`, 'Alzado y planta: ' + all);
  }
  if (['petal-high', 'petal-low', 'laconic'].includes(kind)) {
    const ok = kind === 'laconic' ? 'W' : 'D', D = g(ok), H = g('H'), d = g('d'), mD = g(ok, last), mH = g('H', last), x = 110 + (mD - D) / 2, base = 150 + mH, y = base - H, c = x + D / 2, r = D * .34;
    let b;
    if (kind === 'laconic') b = `<rect x="${x}" y="${y}" width="${D}" height="${H}" rx="22"/><path d="M${c} ${y}V${base}"/>`;
    else {
      const e = kind === 'petal-high' ? base - H * .3 : base, i2 = D * .045;
      b = `<path d="M${x} ${e}V${y}H${c - 5 - r}Q${c - 5} ${y} ${c - 5} ${y + r}V${e}ZM${x + D} ${e}V${y}H${c + 5 + r}Q${c + 5} ${y} ${c + 5} ${y + r}V${e}Z"/>` + (e < base ? `<path d="M${x + i2} ${e}V${base}H${c - 5}V${e}M${x + D - i2} ${e}V${base}H${c + 5}V${e}"/>` : '');
    }
    return svg(mD + 160, base + 20, b + hc(x, x + D, y - 74, lab(ok, D)) + hc(c - d / 2, c + d / 2, y - 22, lab('d', d)) + vc(y, base, x - 30, lab('H', H)), 'Alzado: ' + all);
  }
  return '';
}

// The page that shows collections not yet published as pages of their own.
export const extraPages = shown('maceteros') ? [{ id: 'coleccion', path: 'maceteros/coleccion/' }] : [];
export function depthRoot(path) { return '../'.repeat(path.split('/').filter(Boolean).length) || './'; }

// -> { title, desc, cls, html } for one page id
export function render(c, page, o = {}) {
  const m = make(c, o); let body, seo;
  if (page.startsWith('coleccion')) {
    const id = o.collection || page.split(':')[1], k = arr(c.colecciones).find(x => x.id === id);
    if (k) { body = m.P.coleccion(k); seo = k.seo?.titulo ? k.seo : { titulo: `Colección ${k.nombre} | Zeleney`, descripcion: k.texto }; }
    else { body = `<section class="cab-simple caja"><h1>Esta colección no está disponible</h1><p class="entrada"><a href="${esc(o.root)}maceteros/">Ver todas las colecciones</a></p></section>${m.form(undefined, undefined, 'Maceteros')}`; seo = { titulo: 'Maceteros | Zeleney', descripcion: '' }; }
  } else { body = m.P[page](); seo = c.seo[page] || {}; }
  const wood = page === 'maceteros' || page.startsWith('coleccion');
  return { title: seo.titulo || 'Zeleney', desc: seo.descripcion || '', cls: wood ? 'madera' : '', html: `${m.header(page)}<main id="contenido">${body}</main>${m.footer(page)}` };
}

export function renderDocument(c, page, path) {
  const root = depthRoot(path), cols = arr(c.colecciones).map(k => k.id), r = render(c, page, { root, cols });
  const pre = page === 'inicio' && c.inicio.muro?.src ? `\n<link rel="preload" as="image" href="${esc(safeUrl(root + c.inicio.muro.src))}">` : '';
  return `<!doctype html>
<html lang="es" data-v="${+c.version || 0}" data-pagina="${esc(page)}" data-root="${root}" data-cols="${esc(cols.join(' '))}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self' https://formsubmit.co; img-src 'self' data: blob:; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${esc(r.title)}</title>
<meta name="description" content="${esc(r.desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#eef3f1">
<link rel="icon" href="${root}assets/icono.svg" type="image/svg+xml">
<link rel="preload" as="font" type="font/woff2" href="${root}assets/fonts/geologica.woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/site.css?v=${V}">${pre}
</head>
<body class="${r.cls}">
<div id="app">${r.html}</div>
<script type="module" src="${root}assets/site.js?v=${V}"></script>
</body>
</html>
`;
}
