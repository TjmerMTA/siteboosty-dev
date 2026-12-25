(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // galleries
  $$('.zg').forEach(g => {
    const t = g.querySelector('.zg-track'), im = $$('img', t);
    const strip = g.classList.contains('zg-strip');
    let i = 0;
    if (strip && im.length > 2) { t.prepend(im[im.length - 1]); im.unshift(im.pop()); i = 1; }
    const go = n => {
      i = (n + im.length) % im.length;
      const e = im[i];
      for (const k of [i - 1, i, i + 1, i + 2]) if (im[k]) im[k].loading = 'eager';
      t.scrollTo({ left: strip ? e.offsetLeft - (t.clientWidth - e.offsetWidth) / 2 : e.offsetLeft, behavior: calm ? 'auto' : 'smooth' });
    };
    const step = d => {
      const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
      if (!strip && d > 0 && end) return go(0);
      go(i + d);
    };
    g.querySelector('.zg-p').onclick = () => step(-1);
    g.querySelector('.zg-n').onclick = () => step(1);
    if (strip) {
      const home = () => { const e = im[i]; t.style.scrollBehavior = 'auto'; t.scrollLeft = e.offsetLeft - (t.clientWidth - e.offsetWidth) / 2; t.style.scrollBehavior = ''; };
      im.slice(0, 3).forEach(e => { e.loading = 'eager'; e.addEventListener('load', home, { once: true }); }); home(); addEventListener('resize', home);
    }
    if (g.dataset.auto && !calm) {
      let hold = false;
      g.onpointerenter = () => hold = true; g.onpointerleave = () => hold = false;
      setInterval(() => { if (!hold && !document.hidden) step(1); }, +g.dataset.auto);
    }
  });
  addEventListener('click', e => {
    const z = e.target.closest('[data-zoom]');
    if (!z) return;
    const b = document.createElement('div'); b.className = 'zlb';
    const p = new Image(); p.src = z.src; p.alt = z.alt; b.append(p); b.onclick = () => b.remove(); document.body.append(b);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.zlb').forEach(x => x.remove()); const m = document.querySelector('.zmenu'); if (m) m.hidden = true; } });
  // reviews slideshow
  $$('.wixui-slideshow').forEach(s => {
    const sl = [...s.querySelector('[data-testid=slidesWrapper]').children].filter(e => e.id);
    const dots = $$('nav li', s);
    let i = 0;
    const show = n => {
      i = (n + sl.length) % sl.length;
      sl.forEach((e, k) => e.style.display = k === i ? '' : 'none');
      dots.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); const a = d.firstElementChild; a.classList.toggle('JPnvZO', k === i); });
      if (!calm) sl[i].animate([{ opacity: 0 }, { opacity: 1 }], 500);
    };
    if (sl.length < 2) { $$('button', s).forEach(b => b.style.display = 'none'); return; }
    show(0);
    s.querySelector('[data-testid=nextButton]')?.addEventListener('click', () => show(i + 1));
    s.querySelector('[data-testid=prevButton]')?.addEventListener('click', () => show(i - 1));
    dots.forEach((d, k) => d.onclick = e => { e.preventDefault(); show(k); });
  });
  // phone menu
  const menu = document.querySelector('.zmenu'), mb = document.querySelector('[data-testid=tinymenu-menubutton]');
  if (menu && mb) { mb.onclick = () => menu.hidden = false; menu.querySelector('.zmenu-x').onclick = () => menu.hidden = true; }
  // forms: demo, nothing is sent anywhere
  $$('form').forEach(f => {
    if (!f.querySelector('[required]')) { const t = f.querySelector('[inputmode=tel],[type=tel]'); if (t) t.required = true; }
    const msg = $$('.wixui-rich-text', f).find(e => /Mensaje enviado|pondrán en contacto/.test(e.textContent));
    if (msg) msg.style.visibility = 'hidden';
    const done = () => {
      if (!f.reportValidity()) return;
      f.reset();
      let d = f.querySelector('.zmsg');
      if (!d) { d = document.createElement('div'); d.className = 'zmsg'; d.setAttribute('role', 'status'); f.append(d); }
      d.textContent = msg ? msg.textContent.trim() : '¡Mensaje enviado! Muchas gracias.';
    };
    f.addEventListener('submit', e => { e.preventDefault(); done(); });
    $$('button', f).forEach(b => { if (b.type !== 'submit') b.addEventListener('click', e => { e.preventDefault(); done(); }); });
  });
  // popups the original opens from its main buttons
  const base = document.currentScript?.src || $$('script[src*="a/site.js"]')[0].src;
  const popup = kind => {
    const d = document.createElement('dialog'); d.className = 'zpop zpop-' + kind;
    d.innerHTML = kind === 'cat'
      ? `<button class="zpop-x" aria-label="Cerrar"></button><form><h2>Recibe el catálogo</h2><p>precios actuales y condiciones de colaboración</p><label>Introduce tu correo electrónico *<input type="email" name="email" autocomplete="email" placeholder="Correo electrónico" required></label><button>Recibir</button><p class="zmsg" role="status" hidden>¡Mensaje enviado! Muchas gracias.</p></form><img src="${new URL('img/catalogo.webp', base)}" alt="Maceteros de madera Spacer y Petal">`
      : `<button class="zpop-x" aria-label="Cerrar"></button><form><h2>Déjanos tus datos</h2><p>y recibe una consulta gratuita<br>sobre nuestros sistemas verdes</p><p class="zpop-tel">Tel.: <a href="tel:+380672568299">+380 67 256 82 99</a> | <a href="tel:+380955551432">+380 95 555 14 32</a> | <a href="mailto:info@zeleney.com">info@zeleney.com</a></p><div class="zpop-f"><input name="nombre" autocomplete="name" placeholder="Nombre" aria-label="Nombre"><input type="email" name="email" autocomplete="email" placeholder="Email *" aria-label="Correo electrónico" required><input type="tel" name="tel" autocomplete="tel" placeholder="Teléfono *" aria-label="Teléfono" required><textarea name="comentario" placeholder="Comentario" aria-label="Comentario"></textarea></div><button>Enviar solicitud</button><p class="zmsg" role="status" hidden>¡Mensaje enviado! Muchas gracias.</p></form>`;
    d.querySelector('.zpop-x').onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => d.remove());
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); d.querySelector('.zmsg').hidden = false; });
    document.body.append(d); d.showModal();
  };
  $$('a.wixui-button:not([href]), .wixui-button a:not([href])').forEach(b => {
    if (b.closest('form')) return;
    b.setAttribute('role', 'button'); b.tabIndex = 0; b.style.cursor = 'pointer';
    const open = () => popup(/CATÁLOGO/i.test(b.textContent) ? 'cat' : 'sol');
    b.addEventListener('click', open);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
})();
