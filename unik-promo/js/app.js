/* Unik Promo — демо-магазин «Святкова пропозиція». Vanilla JS, без залежностей. */
(() => {
  'use strict';

  const DATA_URL = 'data/products.json';
  const CART_KEY = 'unikpromo-cart-v1';
  const CAT_ORDER = ['Шоколад і солодощі', 'Набори та коробки', 'Листівки', 'Чай, кава, мед', 'Свічки та мило', 'Чашки', 'Пакування'];
  const HERO_PICKS = ['609251773', '610201447', '654363206', '609607065', '159567198'];
  const PHONES = [['+380631893355', '+38 (063) 189-33-55'], ['+380676865558', '+38 (067) 686-55-58']];
  const EMAIL = 'u-pr@ukr.net';
  const BASE_TITLE = document.title;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const el = {
    grid: $('[data-grid]'),
    chips: $('[data-chips]'),
    search: $('[data-search]'),
    sort: $('[data-sort]'),
    result: $('[data-result-line]'),
    empty: $('[data-empty]'),
    count: $('[data-cart-count]'),
    productDlg: $('[data-product-dlg]'),
    productBody: $('[data-product-body]'),
    cartDlg: $('[data-cart-dlg]'),
    cartList: $('[data-cart-list]'),
    cartFoot: $('[data-cart-foot]'),
    cartTotal: $('[data-cart-total]'),
    cartHeadCount: $('[data-cart-head-count]'),
    checkoutDlg: $('[data-checkout-dlg]'),
    checkoutBody: $('[data-checkout-body]'),
    toast: $('[data-toast]'),
  };

  const state = { products: [], byId: new Map(), cat: '', q: '', sort: 'popular', cart: loadCart(), pvQty: 1, pvId: '' };

  /* ---------- helpers ---------- */
  const nf0 = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (n) => { const v = Math.round(n * 100) / 100; return (Number.isInteger(v) ? nf0 : nf2).format(v) + ' ₴'; };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = (s) => String(s || '').toLowerCase().replace(/[’ʼ`']/g, '').replace(/ё/g, 'е');
  const icon = (id) => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  function plural(n, one, few, many) {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  }
  const stepOf = (p) => (p.min >= 50 ? 10 : 1);
  const minOf = (p) => p.min || 1;

  function normalize(raw, i, trustMin) {
    const name = String(raw.name || '').trim().replace(/\s*\.+$/, '');
    const dataMin = parseInt(raw.min_qty, 10);
    const fromName = name.match(/(?:від|от)\s*(\d{2,5})/i);
    const images = (Array.isArray(raw.images) ? raw.images : [])
      .filter((x) => typeof x === 'string' && x.trim())
      .map((x) => (/^\/(?!\/)/.test(x) ? x.replace(/^\/+/, '') : x.trim())); // keep URLs relative for sub-path hosting
    const p = {
      id: String(raw.id),
      sku: raw.sku ? String(raw.sku) : '',
      name,
      price: Number(raw.price) || 0,
      min: dataMin > 0 ? dataMin : !trustMin && fromName ? Number(fromName[1]) : 0,
      unit: String(raw.unit || '').trim() || 'шт',
      category: String(raw.category || '').trim(),
      short: String(raw.short || '').trim(),
      html: String(raw.description_html || '').trim(),
      specs: (Array.isArray(raw.specs) ? raw.specs : []).filter((s) => Array.isArray(s) && String(s[0] ?? '').trim() && String(s[1] ?? '').trim()),
      images,
      inStock: raw.in_stock !== false,
      order: i,
    };
    p.hay = fold([p.name, p.sku, p.short].join(' '));
    return p;
  }

  function cleanHTML(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const allowed = new Set(['P', 'UL', 'OL', 'LI', 'BR', 'B', 'STRONG', 'I', 'EM']);
    const drop = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'IMG', 'SVG', 'VIDEO', 'AUDIO', 'FORM', 'INPUT', 'BUTTON', 'NOSCRIPT', 'TEMPLATE']);
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 1) {
          const tag = ch.tagName.toUpperCase();
          if (drop.has(tag)) { ch.remove(); return; }
          walk(ch);
          if (!allowed.has(tag)) { ch.replaceWith(...ch.childNodes); return; }
          Array.from(ch.attributes).forEach((a) => ch.removeAttribute(a.name));
        } else if (ch.nodeType !== 3) {
          ch.remove();
        }
      });
    };
    walk(tpl.content);
    return tpl.innerHTML.trim();
  }

  function imgHTML(src, alt, { eager = false, sizes = '' } = {}) {
    if (!src) return '';
    return `<img src="${esc(src)}" alt="${esc(alt)}" width="640" height="640" ${eager ? '' : 'loading="lazy"'} decoding="async"${sizes ? ` sizes="${sizes}"` : ''}>`;
  }

  /* ---------- cart storage ---------- */
  function loadCart() {
    try {
      const v = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(v) ? v.filter((x) => x && x.id && Number(x.qty) > 0).map((x) => ({ id: String(x.id), qty: Math.floor(Number(x.qty)) })) : [];
    } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch (e) { /* private mode: cart lives in memory */ }
  }
  const cartLines = () => state.cart.map((l) => ({ ...l, p: state.byId.get(l.id) })).filter((l) => l.p);
  const cartTotal = () => cartLines().reduce((s, l) => s + l.p.price * l.qty, 0);
  const clampQty = (p, q) => Math.min(99999, Math.max(minOf(p), Math.round(Number(q)) || minOf(p)));

  function addToCart(id, qty) {
    const p = state.byId.get(id);
    if (!p) return;
    const line = state.cart.find((l) => l.id === id);
    if (line) line.qty = clampQty(p, line.qty + qty);
    else state.cart.push({ id, qty: clampQty(p, qty) });
    saveCart();
    renderCart();
    const btn = $('.cart-btn');
    btn.classList.remove('is-bump'); void btn.offsetWidth; btn.classList.add('is-bump');
    toast(`Додано в кошик: ${qty} ${p.unit}`, true);
  }
  function setQty(id, qty) {
    const p = state.byId.get(id);
    const line = state.cart.find((l) => l.id === id);
    if (!p || !line) return;
    line.qty = clampQty(p, qty);
    saveCart();
    renderCart();
  }
  function removeLine(id) {
    state.cart = state.cart.filter((l) => l.id !== id);
    saveCart();
    renderCart();
  }

  /* ---------- catalog ---------- */
  function categories() {
    const counts = new Map();
    state.products.forEach((p) => { if (p.category) counts.set(p.category, (counts.get(p.category) || 0) + 1); });
    const known = CAT_ORDER.filter((c) => counts.has(c));
    const other = [...counts.keys()].filter((c) => !CAT_ORDER.includes(c)).sort((a, b) => a.localeCompare(b, 'uk'));
    return [...known, ...other].map((c) => [c, counts.get(c)]);
  }

  function renderChips() {
    const cats = categories();
    el.chips.hidden = cats.length === 0;
    if (!cats.length) { state.cat = ''; return; }
    if (state.cat && !cats.some(([c]) => c === state.cat)) state.cat = '';
    el.chips.innerHTML = [['', 'Усі подарунки', state.products.length], ...cats.map(([c, n]) => [c, c, n])]
      .map(([val, label, n]) => `<button class="chip" type="button" data-cat="${esc(val)}" aria-pressed="${val === state.cat}">${esc(label)} <small>${n}</small></button>`)
      .join('');
  }

  function visible() {
    const tokens = fold(state.q).split(/\s+/).filter(Boolean);
    const list = state.products.filter((p) => (!state.cat || p.category === state.cat) && tokens.every((t) => p.hay.includes(t)));
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price || a.order - b.order);
    else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price || a.order - b.order);
    else list.sort((a, b) => a.order - b.order);
    return list;
  }

  function cardHTML(p) {
    const img = p.images[0];
    return `<article class="card">
      <a class="card__media media${img ? '' : ' is-empty'}" href="#/p/${esc(p.id)}" tabindex="-1" aria-hidden="true">
        ${p.min ? `<span class="badge">від ${p.min} ${esc(p.unit)}</span>` : ''}
        ${p.inStock ? '' : '<span class="badge badge--muted">Під замовлення</span>'}
        ${imgHTML(img, p.name, { sizes: '(min-width: 1100px) 300px, (min-width: 720px) 33vw, 50vw' })}
      </a>
      <div class="card__body">
        ${p.category ? `<p class="card__cat">${esc(p.category)}</p>` : ''}
        <h3 class="card__title"><a href="#/p/${esc(p.id)}">${esc(p.name)}</a></h3>
        ${p.short ? `<p class="card__short">${esc(p.short)}</p>` : ''}
        <div class="card__foot">
          <p class="price"><span>від</span> <b>${money(p.price)}</b><span>/${esc(p.unit)}</span></p>
          <button class="btn btn--add" type="button" data-add="${esc(p.id)}">У кошик</button>
        </div>
      </div>
    </article>`;
  }

  function renderGrid() {
    const list = visible();
    el.grid.innerHTML = list.map(cardHTML).join('');
    el.empty.hidden = list.length > 0;
    const total = state.products.length;
    el.result.textContent = list.length === total
      ? `${total} ${plural(total, 'подарунок', 'подарунки', 'подарунків')} у святковій пропозиції`
      : `Знайдено ${list.length} з ${total}`;
    $$('[data-cat]', el.chips).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  }

  function renderHero() {
    const withImg = state.products.filter((p) => p.images.length);
    const picks = HERO_PICKS.map((id) => state.byId.get(id)).filter((p) => p && p.images.length);
    withImg.forEach((p) => { if (picks.length < 3 && !picks.includes(p)) picks.push(p); });
    $$('[data-hero]').forEach((img) => {
      const p = picks[Number(img.dataset.hero)];
      const fig = img.closest('.media');
      if (!p) { fig.classList.add('is-empty'); return; }
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      img.alt = p.name;
      img.src = p.images[0];
      if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
    });
  }

  /* ---------- stepper ---------- */
  function stepperHTML(id, qty, p, small) {
    return `<div class="stepper${small ? ' stepper--sm' : ''}" data-stepper="${esc(id)}">
      <button type="button" data-step="-1" aria-label="Менше"${qty <= minOf(p) ? ' disabled' : ''}>${icon('minus')}</button>
      <input type="number" inputmode="numeric" min="${minOf(p)}" max="99999" step="1" value="${qty}" aria-label="Кількість, ${esc(p.unit)}">
      <span class="stepper__unit" aria-hidden="true">${esc(p.unit)}</span>
      <button type="button" data-step="1" aria-label="Більше">${icon('plus')}</button>
    </div>`;
  }

  /* ---------- product view ---------- */
  function relatedFor(p) {
    const others = state.products.filter((x) => x.id !== p.id);
    let list = p.category ? others.filter((x) => x.category === p.category) : [];
    if (list.length < 4) {
      const rest = others.filter((x) => !list.includes(x)).sort((a, b) => Math.abs(a.order - p.order) - Math.abs(b.order - p.order));
      list = list.concat(rest.slice(0, 4 - list.length));
    }
    return list.slice(0, 4);
  }

  function productHTML(p) {
    const imgs = p.images;
    const desc = p.html ? cleanHTML(p.html) : '';
    const sameCat = p.category && state.products.some((x) => x.id !== p.id && x.category === p.category);
    const related = relatedFor(p);
    const qty = state.pvQty;
    return `<article class="pv">
      <div class="pv__gallery">
        <figure class="pv__main media${imgs.length ? '' : ' is-empty'}">${imgHTML(imgs[0], p.name, { eager: true })}</figure>
        ${imgs.length > 1 ? `<div class="pv__thumbs" role="group" aria-label="Фото товару">${imgs.map((src, i) => `
          <button class="pv__thumb media" type="button" data-thumb="${i}" aria-label="Фото ${i + 1}" aria-current="${i === 0}">${imgHTML(src, '')}</button>`).join('')}</div>` : ''}
      </div>
      <div class="pv__info">
        ${p.category ? `<p class="eyebrow">${esc(p.category)}</p>` : '<p class="eyebrow">Святкова пропозиція</p>'}
        <h2 class="pv__title" id="pv-title">${esc(p.name)}</h2>
        <div class="pv__meta">
          ${p.sku ? `<span>Артикул: ${esc(p.sku)}</span>` : ''}
          <span class="${p.inStock ? 'ok' : ''}">${p.inStock ? 'В наявності' : 'Під замовлення'}</span>
        </div>
        ${p.short ? `<p class="pv__short">${esc(p.short)}</p>` : ''}
        <p class="pv__price"><span>від</span> <b>${money(p.price)}</b> <span>/${esc(p.unit)}</span></p>
        ${p.min
          ? `<p class="pv__min">Мінімальне замовлення — ${p.min} ${esc(p.unit)}</p>`
          : '<p class="pv__min pv__min--soft">Мінімальний тираж уточнить менеджер</p>'}
        <div class="pv__buy">
          <div class="pv__buyrow">
            ${stepperHTML(p.id, qty, p, false)}
            <p class="pv__sum">Разом: <b data-pv-sum>${money(p.price * qty)}</b></p>
          </div>
          <button class="btn btn--primary btn--lg btn--block" type="button" data-pv-add="${esc(p.id)}">${icon('bag')} Додати в кошик</button>
          <p class="fine">Ціна «від» — остаточну вартість з нанесенням вашого логотипу підтвердить менеджер.</p>
        </div>
      </div>
      ${desc || p.specs.length ? `<div class="pv__details">
        ${desc ? `<section class="pv__section"><h3>Опис</h3><div class="pv__desc">${desc}</div></section>` : ''}
        ${p.specs.length ? `<section class="pv__section"><h3>Характеристики</h3><table class="specs"><tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></section>` : ''}
      </div>` : ''}
    </article>
    ${related.length ? `<section class="related" aria-label="Схожі товари">
      <h3>${sameCat ? `Ще з категорії «${esc(p.category)}»` : 'Вам також може сподобатися'}</h3>
      <div class="grid">${related.map(cardHTML).join('')}</div>
    </section>` : ''}`;
  }

  function openProduct(id) {
    const p = state.byId.get(id);
    if (!p) return;
    if (state.pvId !== id || !el.productDlg.open) state.pvQty = minOf(p);
    state.pvId = id;
    el.productBody.innerHTML = productHTML(p);
    el.productDlg.setAttribute('aria-labelledby', 'pv-title');
    openDlg(el.productDlg);
    $('.sheet__box', el.productDlg).scrollTop = 0;
    document.title = `${p.name} — Unik Promo`;
  }

  function updatePvQty(qty) {
    const p = state.byId.get(state.pvId);
    if (!p) return;
    state.pvQty = clampQty(p, qty);
    const st = $('[data-stepper]', el.productBody);
    $('input', st).value = state.pvQty;
    $('[data-step="-1"]', st).disabled = state.pvQty <= minOf(p);
    $('[data-pv-sum]', el.productBody).textContent = money(p.price * state.pvQty);
  }

  /* ---------- cart drawer ---------- */
  function renderCart() {
    const lines = cartLines();
    const n = lines.length;
    el.count.hidden = n === 0;
    el.count.textContent = String(n);
    el.cartHeadCount.textContent = n ? `· ${n} ${plural(n, 'позиція', 'позиції', 'позицій')}` : '';
    el.cartFoot.hidden = n === 0;
    el.cartTotal.textContent = money(cartTotal());
    el.cartList.innerHTML = n ? lines.map(({ p, qty }) => `
      <div class="line">
        <a class="line__img media${p.images[0] ? '' : ' is-empty'}" href="#/p/${esc(p.id)}" tabindex="-1" aria-hidden="true">${imgHTML(p.images[0], '')}</a>
        <div>
          <a class="line__name" href="#/p/${esc(p.id)}">${esc(p.name)}</a>
          <p class="line__unit">${money(p.price)}/${esc(p.unit)}${p.min ? ` · мін. ${p.min} ${esc(p.unit)}` : ''}</p>
          <div class="line__row">
            ${stepperHTML(p.id, qty, p, true)}
            <b class="line__sum">${money(p.price * qty)}</b>
          </div>
          <button class="line__rm" type="button" data-remove="${esc(p.id)}">${icon('trash')} Видалити</button>
        </div>
      </div>`).join('')
      : `<div class="cart-empty">
          <p class="cart-empty__title">Кошик порожній</p>
          <p>Оберіть подарунки в каталозі — ми нанесемо на них ваш логотип.</p>
          <button class="btn btn--primary" type="button" data-to-catalog>До каталогу</button>
        </div>`;
  }

  /* ---------- checkout ---------- */
  function contactsHTML() {
    return `<div class="contacts">
      ${PHONES.map(([tel, label]) => `<a class="contact" href="tel:${tel}">${icon('phone')} ${label} <small>Подзвонити</small></a>`).join('')}
      <a class="contact" href="mailto:${EMAIL}">${icon('mail')} ${EMAIL} <small>Написати</small></a>
    </div>`;
  }

  function renderCheckout() {
    const lines = cartLines();
    if (!lines.length) {
      el.checkoutBody.innerHTML = `<div class="done">
        <h2 class="done__title">Кошик порожній</h2>
        <p>Додайте подарунки з каталогу, а потім поверніться до оформлення. Або зателефонуйте — підберемо все разом.</p>
        <button class="btn btn--primary" type="button" data-to-catalog>До каталогу</button>
        ${contactsHTML()}
      </div>`;
      return;
    }
    el.checkoutBody.innerHTML = `<div class="co">
      <div>
        <p class="eyebrow">Оформлення заявки</p>
        <h2 class="co__title" id="co-title">Залиште контакти — <em>ми передзвонимо</em></h2>
        <form class="form" data-checkout-form novalidate style="margin-top:22px">
          <div class="field" data-field="name">
            <label for="co-name">Ваше ім’я</label>
            <input id="co-name" name="name" type="text" autocomplete="name" required maxlength="80">
            <p class="field__err" hidden></p>
          </div>
          <div class="field" data-field="phone">
            <label for="co-phone">Телефон</label>
            <input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required maxlength="22">
            <p class="field__err" hidden></p>
          </div>
          <div class="field">
            <label for="co-company">Компанія <small>(необов’язково)</small></label>
            <input id="co-company" name="company" type="text" autocomplete="organization" maxlength="120">
          </div>
          <div class="field">
            <label for="co-comment">Коментар <small>(необов’язково)</small></label>
            <textarea id="co-comment" name="comment" maxlength="1000" placeholder="Терміни, тираж, побажання до пакування…"></textarea>
          </div>
          <div class="note"><span class="note__star" aria-hidden="true">✦</span><p><b>Логотип зараз не потрібен.</b> Файл логотипу менеджер попросить після дзвінка — найкраще у векторі (PDF, AI, SVG, CDR) або PNG у високій якості.</p></div>
          <button class="btn btn--primary btn--lg btn--block" type="submit">Надіслати заявку ${icon('arrow')}</button>
          <p class="fine">Оплата на сайті не потрібна: рахунок виставляємо після погодження макета. Це демо-версія — дані форми нікуди не надсилаються.</p>
        </form>
      </div>
      <aside class="summary" aria-label="Ваше замовлення">
        <h3>Ваше замовлення</h3>
        ${lines.map(({ p, qty }) => `<div class="summary__row"><span>${esc(p.name)} × ${qty} ${esc(p.unit)}</span><span>${money(p.price * qty)}</span></div>`).join('')}
        <div class="total"><span>Разом від</span><b>${money(cartTotal())}</b></div>
        <p class="fine">Остаточну вартість з нанесенням логотипу та доставкою підтвердить менеджер.</p>
      </aside>
    </div>`;
  }

  function submitCheckout(form) {
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const digits = phone.replace(/\D/g, '');
    const errors = {};
    if (name.length < 2) errors.name = 'Вкажіть, як до вас звертатися';
    if (digits.length < 10 || digits.length > 12) errors.phone = 'Вкажіть номер телефону, наприклад +38 063 123 45 67';
    $$('[data-field]', form).forEach((f) => {
      const msg = errors[f.dataset.field];
      f.classList.toggle('is-invalid', !!msg);
      const err = $('.field__err', f);
      err.hidden = !msg;
      err.textContent = msg || '';
      $('input', f).setAttribute('aria-invalid', String(!!msg));
    });
    const firstBad = Object.keys(errors)[0];
    if (firstBad) { form.elements[firstBad].focus(); return; }

    const n = cartLines().length;
    const total = cartTotal();
    state.cart = [];
    saveCart();
    renderCart();
    el.checkoutBody.innerHTML = `<div class="done" role="status">
      <div class="done__seal" aria-hidden="true">✓</div>
      <p class="eyebrow">Заявку прийнято</p>
      <h2 class="done__title">Дякуємо! Менеджер зв'яжеться з вами</h2>
      <p>${esc(name)}, у вашій заявці ${n} ${plural(n, 'позиція', 'позиції', 'позицій')} на суму від ${money(total)}. Менеджер уточнить тираж і терміни та попросить файл логотипу.</p>
      <p class="fine">Це демо-версія сайту: заявка нікуди не надіслана. Щоб замовити просто зараз — зателефонуйте або напишіть:</p>
      ${contactsHTML()}
      <button class="btn btn--ghost" type="button" data-to-catalog>Повернутися до каталогу</button>
    </div>`;
    $('.sheet__box', el.checkoutDlg).scrollTop = 0;
  }

  /* ---------- dialogs & routing ---------- */
  const dlgStack = []; // open modal dialogs, topmost last
  function syncLock() { document.documentElement.classList.toggle('is-locked', !!$('dialog[open]')); }
  function openDlg(d) {
    if (!d.open) {
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
      dlgStack.push(d);
    }
    syncLock();
  }
  function closeDlg(d) { if (d.open) d.close(); syncLock(); }
  function clearHash() { history.replaceState(null, '', location.pathname + location.search); }

  function route() {
    const h = location.hash;
    const m = h.match(/^#\/p\/([\w-]+)/);
    if (m && state.byId.has(m[1])) {
      closeDlg(el.checkoutDlg);
      closeDlg(el.cartDlg);
      openProduct(m[1]);
    } else if (h === '#/checkout') {
      closeDlg(el.productDlg);
      closeDlg(el.cartDlg);
      renderCheckout();
      openDlg(el.checkoutDlg);
      $('.sheet__box', el.checkoutDlg).scrollTop = 0;
    } else {
      closeDlg(el.productDlg);
      closeDlg(el.checkoutDlg);
      if (h.startsWith('#/')) clearHash();
    }
  }

  [el.productDlg, el.checkoutDlg, el.cartDlg].forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // backdrop
    d.addEventListener('close', () => {
      const i = dlgStack.indexOf(d);
      if (i > -1) dlgStack.splice(i, 1);
      if (d.contains(el.toast)) { hideToast(); document.body.appendChild(el.toast); }
      syncLock();
      if (d === el.productDlg) { document.title = BASE_TITLE; if (/^#\/p\//.test(location.hash)) clearHash(); }
      if (d === el.checkoutDlg && location.hash === '#/checkout') clearHash();
    });
  });

  /* ---------- toast ---------- */
  let toastTimer = 0;
  const hasPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
  if (!hasPopover) el.toast.removeAttribute('popover');
  el.toast.hidden = !hasPopover;
  function hideToast() {
    if (hasPopover) { try { el.toast.hidePopover(); } catch (e) { /* not open */ } } else el.toast.hidden = true;
  }
  function toast(msg, withCart) {
    el.toast.innerHTML = `<span>${esc(msg)}</span>${withCart ? '<button type="button" data-open-cart>Відкрити кошик</button>' : ''}`;
    hideToast();
    // a modal dialog makes everything outside it inert: host the toast inside the topmost dialog
    const host = dlgStack[dlgStack.length - 1] || document.body;
    if (el.toast.parentElement !== host) host.appendChild(el.toast);
    if (hasPopover) el.toast.showPopover(); else el.toast.hidden = false; // re-show puts it above open dialogs
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 3400);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    if (!t) return;

    if (t.matches('[data-add]')) {
      const p = state.byId.get(t.dataset.add);
      if (!p) return;
      addToCart(p.id, minOf(p));
      t.classList.add('is-done');
      t.textContent = 'Додано ✓';
      setTimeout(() => { t.classList.remove('is-done'); t.textContent = 'У кошик'; }, 1400);
      return;
    }
    if (t.matches('[data-pv-add]')) { addToCart(t.dataset.pvAdd, state.pvQty); return; }
    if (t.matches('[data-open-cart]')) { hideToast(); renderCart(); openDlg(el.cartDlg); return; }
    if (t.matches('[data-close]')) { t.closest('dialog').close(); return; }
    if (t.matches('[data-to-checkout]')) { closeDlg(el.cartDlg); location.hash = '#/checkout'; return; }
    if (t.matches('[data-to-catalog]')) {
      closeDlg(el.cartDlg); closeDlg(el.checkoutDlg); closeDlg(el.productDlg);
      $('#catalog').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (t.matches('[data-remove]')) { removeLine(t.dataset.remove); return; }
    if (t.matches('[data-cat]')) { state.cat = t.dataset.cat; renderGrid(); return; }
    if (t.matches('[data-reset]')) {
      state.cat = ''; state.q = ''; el.search.value = ''; state.sort = 'popular'; el.sort.value = 'popular';
      renderGrid();
      return;
    }
    if (t.matches('[data-thumb]')) {
      const p = state.byId.get(state.pvId);
      const i = Number(t.dataset.thumb);
      const main = $('.pv__main', el.productBody);
      main.classList.remove('is-broken');
      main.innerHTML = imgHTML(p.images[i], p.name, { eager: true });
      $$('[data-thumb]', el.productBody).forEach((b) => b.setAttribute('aria-current', String(b === t)));
      return;
    }
    if (t.matches('[data-step]')) {
      const st = t.closest('[data-stepper]');
      const p = state.byId.get(st.dataset.stepper);
      const input = $('input', st);
      const dir = Number(t.dataset.step);
      const next = Number(input.value) + dir * stepOf(p);
      if (el.productBody.contains(st)) updatePvQty(next);
      else setQty(p.id, next);
      return;
    }
    // links into the product from inside the cart drawer: close the drawer first
    if (t.matches('a[href^="#/p/"]') && el.cartDlg.contains(t)) closeDlg(el.cartDlg);
  });

  document.addEventListener('change', (e) => {
    const st = e.target.closest && e.target.closest('[data-stepper]');
    if (!st) return;
    if (el.productBody.contains(st)) updatePvQty(e.target.value);
    else setQty(st.dataset.stepper, e.target.value);
  });

  document.addEventListener('submit', (e) => {
    if (e.target.matches('[data-checkout-form]')) { e.preventDefault(); submitCheckout(e.target); }
  });

  let searchTimer = 0;
  el.search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = el.search.value; renderGrid(); }, 120);
  });
  el.sort.addEventListener('change', () => { state.sort = el.sort.value; renderGrid(); });

  // broken image → elegant placeholder
  document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') { const m = e.target.closest('.media'); if (m) m.classList.add('is-broken'); }
  }, true);

  window.addEventListener('hashchange', route);
  window.addEventListener('storage', (e) => { if (e.key === CART_KEY) { state.cart = loadCart(); renderCart(); } });

  /* ---------- boot ---------- */
  fetch(DATA_URL, { credentials: 'same-origin' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      const rows = (Array.isArray(data) ? data : []).filter((x) => x && x.id != null);
      const trustMin = rows.some((x) => x.min_qty != null); // full data: null means «no minimum»; stub: parse «від N» from the name
      state.products = rows.map((x, i) => normalize(x, i, trustMin));
      state.byId = new Map(state.products.map((p) => [p.id, p]));
      renderHero();
      renderChips();
      renderGrid();
      renderCart();
      route();
    })
    .catch(() => {
      el.grid.innerHTML = '';
      el.result.textContent = '';
      el.empty.hidden = false;
      el.empty.innerHTML = `<p class="empty__title">Каталог тимчасово недоступний</p>
        <p>Зателефонуйте нам — підберемо подарунки з логотипом під ваш бюджет.</p>${contactsHTML()}`;
    });
})();
