// One description of the content: the admin draws its forms from it, build and import validate with it.
const t = (l, o) => ({ k: 'text', l, ...o }), a = (l, o) => ({ k: 'area', l, ...o }), im = (l = 'Imagen', o) => ({ k: 'img', l, ...o });
const list = (l, o) => ({ k: 'lines', l, ...o }), b = (l, o) => ({ k: 'bool', l, ...o }), h = l => ({ k: 'head', l });
const group = (l, f) => ({ k: 'group', l, f }), many = (l, f, o) => ({ k: 'many', l, f, ...o });
const req = { req: 1 };
// fields of a section that can be hidden (HIDDEN in render.js): the admin does not show them then
const only = (sec, f) => Object.fromEntries(Object.entries(f).map(([k, d]) => [k, { ...d, sec }]));
const seo = () => ({ titulo: t('Título en Google', { max: 70 }), descripcion: a('Descripción en Google', { max: 170 }) });
const terms = { _t: h('Envío y garantía'), envioTitulo: t('Envío: título'), envioTexto: t('Envío: texto'), garantiaTitulo: t('Garantía: título'), garantiaTexto: t('Garantía: texto') };
const dato = { prefijo: t('Antes del número'), valor: t('Número', req), texto: t('Qué significa', req) };

export const SCHEMA = {
  sitio: group('Textos generales', {
    cta: t('Botón principal', req), derechos: t('Texto de derechos'),
    menu: group('Menú', { jardin: t('Jardín vertical', req), cuadro: t('Cuadro vegetal', { ...req, sec: 'cuadro' }), maceteros: t('Maceteros', { ...req, sec: 'maceteros' }), proyectos: t('Proyectos', req), opiniones: t('Opiniones', req), contacto: t('Contacto', req) }),
  }),
  inicio: group('Inicio', {
    _1: h('Portada'), titulo: t('Título', req), texto: a('Texto'), enlace: t('Enlace junto al botón'), ventajas: list('Ventajas'), muro: im('Foto del muro de módulos'),
    _2: h('Sistema Block by Block™'), sistemaTitulo: t('Título'), sistemaTexto: a('Texto'), sistemaBoton: t('Enlace'),
    _3: h('Proyectos'), proyectosTitulo: t('Título'), proyectosTexto: a('Texto'), proyectosBoton: t('Enlace'),
    _4: h('Empresa'), empresaTitulo: t('Título'), empresaTexto: a('Texto'), empresa: list('Puntos'), empresaImagen: im(),
    ...only('cuadro', { _5: h('Cuadro vegetal'), cuadroTitulo: t('Título'), cuadroTexto: a('Texto'), cuadroImagen: im() }),
    ...only('maceteros', { _6: h('Maceteros'), maceterosTitulo: t('Título'), maceterosTexto: a('Texto'), maceterosImagen: im() }),
    _7: h('Opiniones'), opinionesTitulo: t('Título'), opinionesBoton: t('Enlace'), opinionesPortada: { k: 'refs', l: 'Opiniones que se muestran en la portada', from: 'opiniones' },
  }),
  jardin: group('Jardín vertical', {
    _1: h('Cabecera'), titulo: t('Título', req), texto: a('Texto'), boton: t('Botón'), lista: list('Características breves'), imagen: im(),
    _2: h('Un bosque en tu espacio'), bosqueTitulo: t('Título'), bosqueTexto: a('Texto'), bosqueImagen: im(),
    _3: h('Simple Care™'), careTitulo: t('Título'), careTexto: a('Texto'), careImagen: im(), autonomiaTitulo: t('Autonomía: título'), autonomiaTexto: a('Autonomía: texto'), autonomiaNota: a('Autonomía: nota'),
    _4: h('Datos técnicos'), datosTitulo: t('Título'), datos: many('Datos', dato, { name: 'texto' }),
    _5: h('Por qué elegirlo'), porqueTitulo: t('Título'), razones: many('Razones', { titulo: t('Título', req), subtitulo: t('Subtítulo'), texto: a('Texto'), imagen: im() }, { name: 'titulo' }),
    _6: h('Riego interactivo'), riegoTitulo: t('Título'), riegoTexto: a('Texto'),
    _7: h('Diseño y oxígeno'), disenoTitulo: t('Diseño: título'), disenoTexto: a('Diseño: texto'), disenoImagen: im(), oxigenoTitulo: t('Oxígeno: título'), oxigenoTexto: a('Oxígeno: texto'),
    ...terms,
  }),
  cuadro: group('Cuadro vegetal', {
    _1: h('Cabecera'), titulo: t('Título', req), modelo: t('Modelo'), texto: a('Texto'), boton: t('Botón'), lista: list('Características breves'), imagen: im(),
    _2: h('Una solución sencilla'), solucionTitulo: t('Título'), puntos: many('Puntos', { titulo: t('Título', req), texto: a('Texto'), imagen: im() }, { name: 'titulo' }),
    _3: h('Opciones de compra'), opciones: many('Opciones', { titulo: t('Título', req), texto: a('Texto'), imagen: im() }, { name: 'titulo' }),
    _4: h('Datos técnicos'), datosTitulo: t('Título'), datos: many('Datos', dato, { name: 'texto' }),
    _5: h('Galería'), galeriaTitulo: t('Título'), galeria: many('Fotos', { titulo: t('Pie de foto'), imagen: im('Foto', req) }, { name: 'titulo' }),
    _6: h('Aire y ecodiseño'), filtroTitulo: t('Aire: título'), filtroTexto: a('Aire: texto'), ecoTitulo: t('Ecodiseño: título'), ecoTexto: a('Ecodiseño: texto'),
    ...terms,
  }),
  maceteros: group('Maceteros', {
    _1: h('Cabecera'), titulo: t('Título', req), texto: a('Texto'), boton: t('Botón'), imagen: im(),
    _2: h('Colecciones'), coleccionesTitulo: t('Título'), coleccionBoton: t('Enlace de cada colección'),
    _3: h('Detalles y material'), detalleTitulo: t('Título'), lista: list('Características breves'), materialTitulo: t('Material: título'), materialTexto: a('Material: texto'), materialImagen: im(),
    _4: h('Tamaño y movimiento'), tamanoTitulo: t('Tamaño: título'), tamanoValor: t('Tamaño: valor'), tamanoTexto: a('Tamaño: texto'), tamanoNota: a('Tamaño: nota'), moverTitulo: t('Mover: título'), moverTexto: a('Mover: texto'), moverImagen: im(),
    _5: h('Galería'), galeriaTitulo: t('Título'), videoImagen: im('Portada del vídeo'), galeria: { k: 'imgs', l: 'Fotos' },
    _6: h('Formulario'), formTitulo: t('Título'), formTexto: a('Texto'),
  }),
  colecciones: many('Colecciones', {
    id: { k: 'id' }, nombre: t('Nombre', req), texto: a('Descripción'), portada: im('Foto en la página Maceteros'), imagen: im('Foto principal'), detalle: im('Foto de detalle'),
    tiposTitulo: t('Variantes: título'), tipos: many('Variantes', { nombre: t('Nombre', req), imagen: im() }, { name: 'nombre' }),
    extraTitulo: t('Bloque adicional: título'), extraTexto: a('Bloque adicional: texto'), extraImagen: im('Bloque adicional: imagen'),
    colores: many('Colores', { nombre: t('Nombre', req), tono: { k: 'color', l: 'Tono' }, imagen: im() }, { name: 'nombre' }),
    medidas: many('Dimensiones', { nombre: t('Nombre', req), dibujo: { k: 'pick', l: 'Dibujo técnico', of: { 'spacer-double': 'Jardinera doble', 'spacer-triple': 'Jardinera triple', 'petal-high': 'Alto con patas', 'petal-low': 'Bajo', laconic: 'Recto', '': 'Sin dibujo' } }, tabla: { k: 'table', l: 'Tabla de medidas, en mm', hint: 'Una fila por medida: la letra y después los valores, separados por espacios. Por ejemplo: H 300 350 400' } }, { name: 'nombre' }),
    usoTitulo: t('Usos: título'), usos: list('Usos'), usoNota: a('Usos: nota'),
    galeria: { k: 'imgs', l: 'Galería' }, seo: group('Google (SEO)', seo()),
  }, { name: 'nombre', pic: 'portada', one: 'colección' }),
  coleccionTextos: group('Textos comunes de las colecciones', { coloresTitulo: t('Colores: título'), coloresNota: a('Colores: nota'), medidasTitulo: t('Dimensiones: título'), medidasNota: a('Dimensiones: nota'), boton: t('Botón'), otras: t('Otras colecciones: título') }),
  proyectosPagina: group('Textos de la página', { titulo: t('Título', req), texto: a('Texto'), videoTitulo: t('Vídeo: título'), videoArchivo: t('Vídeo: archivo de la web', { hint: 'Por ejemplo, assets/zeleney-es.mp4. Déjalo vacío para usar el vídeo de YouTube.' }), videoId: t('Vídeo: código de YouTube', { hint: 'Lo que va después de «v=» en la dirección del vídeo.' }), videoImagen: im('Portada del vídeo') }),
  proyectos: many('Proyectos', { id: { k: 'id' }, titulo: t('Nombre', req), lugar: t('Lugar'), credito: t('Diseño de'), imagen: im('Foto', req), portada: b('Mostrar en la página de inicio (se muestran los 7 primeros)') }, { name: 'titulo', pic: 'imagen', one: 'proyecto' }),
  opinionesPagina: group('Textos de la página', { titulo: t('Título', req), texto: a('Texto'), fuente: t('Texto de la fuente') }),
  opiniones: many('Opiniones', { id: { k: 'id' }, autor: t('Autor', req), texto: a('Opinión', req), proyecto: t('Proyecto'), diseno: t('Diseño de'), facebook: b('Publicada en Facebook'), imagen: im('Foto del proyecto'), retrato: im('Retrato o logotipo') }, { name: 'autor', pic: 'imagen', one: 'opinión' }),
  contacto: group('Contacto', {
    _1: h('Datos'), telefonos: list('Teléfonos'), email: t('Correo electrónico', { mail: 1 }), direccion: a('Dirección'), horario: t('Horario'), facebook: t('Facebook', { url: 1 }), instagram: t('Instagram', { url: 1 }), paginaTitulo: t('Título de la página', req), imagen: im(),
    _2: h('Formulario'), titulo: t('Título'), texto: a('Texto'), pregunta: t('Pregunta del mensaje'), boton: t('Botón'), gracias: t('Mensaje tras el envío'),
  }),
  seo: group('Google (SEO)', Object.fromEntries([['inicio', 'Inicio'], ['jardin', 'Jardín vertical'], ['cuadro', 'Cuadro vegetal'], ['maceteros', 'Maceteros'], ['proyectos', 'Proyectos'], ['opiniones', 'Opiniones'], ['contacto', 'Contacto']].map(([k, l]) => [k, { ...group(l, seo()), sec: k }]))),
};

export const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/, SRC = /^img\/[A-Za-z0-9][A-Za-z0-9_-]*\.(webp|jpg|png)$/;
export const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50).replace(/-$/, '');
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export function blank(f) {
  if (f.k === 'group') return Object.fromEntries(Object.entries(f.f).filter(([, d]) => d.k !== 'head').map(([k, d]) => [k, blank(d)]));
  return { many: [], lines: [], imgs: [], refs: [], bool: false, color: '#8a4b2b', pick: '' }[f.k] ?? (f.k === 'img' ? { src: '', alt: '' } : '');
}

// Error for a single value ('' when fine). The admin shows it next to the field.
// `draft` lets through what an owner has simply not finished yet; publishing always checks everything.
export function problem(d, v, draft) {
  if (['text', 'area', 'table', 'pick', 'color', 'id'].includes(d.k)) {
    if (typeof v !== 'string') return 'debe ser texto';
    if (!draft && v.length > 6000) return 'es demasiado largo';
    if (!draft && d.req && !v.trim()) return 'es obligatorio';
    if (d.k === 'id' && (!ID.test(v) || v === 'coleccion')) return 'identificador no válido';
    if (d.k === 'color' && !/^#[0-9a-f]{6}$/i.test(v)) return 'debe ser un color como #8a4b2b';
    if (d.k === 'pick' && !Object.hasOwn(d.of, v)) return 'opción desconocida';
    if (draft) return '';
    if (d.k === 'table' && v.trim() && !v.trim().split('\n').every(r => /^[A-Za-z]{1,4}(\s+\d+([.,]\d+)?)+$/.test(r.trim()))) return 'cada fila necesita una letra y números separados por espacios';
    if (d.url && v && !/^https?:\/\/[^\s]+$/i.test(v)) return 'debe empezar por https://';
    if (d.mail && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'no parece un correo válido';
  } else if (d.k === 'bool') { if (typeof v !== 'boolean') return 'debe ser sí o no'; }
  else if (d.k === 'img') {
    if (!plain(v) || typeof v.src !== 'string' || typeof v.alt !== 'string') return 'imagen no válida';
    if (v.src && !SRC.test(v.src)) return 'dirección de imagen no válida';
    if (!draft && d.req && !v.src) return 'falta la foto';
  }
  return '';
}

export function validate(c, draft = false) {
  const bad = [];
  if (!plain(c)) return ['El archivo no contiene un objeto de contenido.'];
  if (c.format !== 'zeleney-content') return ['El archivo no es un contenido de Zeleney.'];
  if (!Number.isSafeInteger(c.version) || c.version < 1) bad.push('La versión no es válida.');
  const walk = (d, v, at) => {
    if (bad.length > 30 || d.k === 'head') return;
    if (d.k === 'group') { if (!plain(v)) bad.push(`${at}: falta el bloque`); else for (const [k, x] of Object.entries(d.f)) walk(x, v[k], `${at} › ${x.l || k}`); return; }
    if (['many', 'lines', 'imgs', 'refs'].includes(d.k)) {
      if (!Array.isArray(v)) return void bad.push(`${at}: debe ser una lista`);
      if (v.length > 300) return void bad.push(`${at}: demasiados elementos`);
      const each = d.k === 'many' ? group('', d.f) : d.k === 'imgs' ? { k: 'img', req: 1 } : { k: 'text' };
      v.forEach((x, i) => walk(each, x, `${at} ${i + 1}`));
      if (d.f?.id && new Set(v.map(x => x?.id)).size !== v.length) bad.push(`${at}: hay identificadores repetidos`);
      return;
    }
    const e = problem(d, v, draft); if (e) bad.push(`${at}: ${e}`);
  };
  for (const [k, d] of Object.entries(SCHEMA)) walk(d, c[k], d.l);
  if (!plain(c.media)) bad.push('Falta la biblioteca de imágenes.');
  else for (const [s, m] of Object.entries(c.media)) if (!SRC.test(s) || !plain(m) || !(m.w > 0) || !(m.h > 0)) { bad.push(`Biblioteca: imagen no válida (${s.slice(0, 60)})`); break; }
  return bad;
}
