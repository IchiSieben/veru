// Carrito: agregar (con deshacer), hoja lateral, barra de envío gratis, envío por distrito y total.
import { byId, money, $, $$, FREE_FROM, sizeLabel, esc } from './data.js';
import { state, save, subtotal, cartCount } from './store.js';
import { openDialog, toast, reduced } from './ui.js';
import { quote } from './ship.js';

const thumb = (p) => `<a class="line__pic" href="${p.url}"><img src="${p.thumb}" alt="" loading="lazy" style="object-position:${p.pos}"></a>`;

/* La prenda "vuela" al ícono del carrito: confirma a dónde fue sin abrir nada. */
function fly(from) {
  const target = [...$$('#cartTab, #cartBtn')].find((el) => el.offsetParent !== null);
  if (!from || !target || reduced() || document.querySelector('dialog[open]')) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width) return;
  const el = new Image();
  el.src = from.currentSrc || from.src;
  el.alt = '';
  el.className = 'flyer';
  Object.assign(el.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', objectPosition: getComputedStyle(from).objectPosition });
  document.body.append(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  el.animate(
    [{ transform: 'translate(0,0) scale(1)', opacity: 0.95 }, { transform: `translate(${dx}px, ${dy}px) scale(.06)`, opacity: 0.2 }],
    { duration: 620, easing: 'cubic-bezier(.4,.1,.3,1)' }
  ).finished.then(() => {
    el.remove();
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260 });
  });
}

/** Agrega una prenda. opts.from = foto de origen; opts.silent = sin aviso (looks completos). */
export function addToCart(id, size, opts = {}) {
  const p = byId(id);
  if (!p || !size || p.out.includes(size)) return false;
  const key = `${id}-${size}`;
  const ex = state.cart.find((i) => i.key === key);
  if (ex) ex.q++;
  else state.cart.push({ key, id: p.id, size, q: 1 });
  save('cart');
  if (opts.silent) return true;
  fly(opts.from);
  toast(`${p.full}, ${sizeLabel(size)}: en tu carrito`, { label: 'Ver carrito', run: () => openDialog('#cartDrawer') });
  return true;
}

function change(key, delta) {
  const it = state.cart.find((i) => i.key === key);
  if (!it) return;
  it.q += delta;
  if (it.q <= 0) {
    const idx = state.cart.indexOf(it);
    state.cart.splice(idx, 1);
    save('cart');
    const p = byId(it.id);
    // Quitar tiene vuelta atrás: es más rápido que una ventana de "¿seguro?".
    toast(`Quitaste ${p.full}`, { label: 'Deshacer', run: () => { state.cart.splice(idx, 0, { ...it, q: 1 }); save('cart'); openDialog('#cartDrawer'); } });
    return;
  }
  save('cart');
}

export function totals() {
  const sub = subtotal();
  const q = quote(sub);
  const ship = sub === 0 ? 0 : q ? q.price : sub >= FREE_FROM ? 0 : null; // null = falta elegir distrito
  return { sub, ship, total: sub + (ship || 0), q };
}

export function renderCart() {
  const n = cartCount();
  $$('[data-cart-count]').forEach((b) => { b.textContent = n || ''; b.classList.toggle('on', n > 0); });
  $$('[data-cart-count-text]').forEach((b) => (b.textContent = n ? `(${n})` : ''));

  const body = $('#cartBody');
  if (!body) return;
  const foot = $('#cartFoot');
  const bar = $('#shipBar');
  if (!state.cart.length) {
    body.innerHTML = `<div class="empty"><p class="empty__t">Tu carrito está vacío</p><p>Empieza por lo que más se lleva.</p><a class="btn btn--line" href="/tienda/">Ver la tienda</a></div>`;
    foot.hidden = true;
    bar.hidden = true;
    return;
  }
  body.innerHTML = state.cart.map((i) => {
    const p = byId(i.id);
    return `<div class="line">
      ${thumb(p)}
      <div class="line__info">
        <a class="line__name" href="${p.url}">${esc(p.full)}</a>
        <span class="line__meta">${i.size === 'Única' ? 'Talla única' : 'Talla ' + i.size}</span>
        <div class="qty"><button type="button" data-qty="-1" data-key="${i.key}" aria-label="${i.q === 1 ? 'Quitar' : 'Una menos'}">−</button><span aria-label="Cantidad">${i.q}</span><button type="button" data-qty="1" data-key="${i.key}" aria-label="Una más">+</button></div>
      </div>
      <b class="line__price">${money(p.price * i.q)}</b>
    </div>`;
  }).join('');

  const { sub, ship, total } = totals();
  foot.hidden = false;
  bar.hidden = false;
  const left = FREE_FROM - sub;
  bar.classList.toggle('is-free', left <= 0);
  $('#shipFill').style.setProperty('--p', Math.min(1, sub / FREE_FROM));
  $('#shipMsg').innerHTML = left > 0 ? `Te faltan <b>${money(left)}</b> para el envío gratis` : 'Tienes <b>envío gratis</b>';
  $('#cartSubtotal').textContent = money(sub);
  $('#cartShip').textContent = ship === null ? 'Elige tu distrito' : ship === 0 ? 'Gratis' : money(ship);
  $('#cartTotal').textContent = money(total);
}

export function initCart() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-qty]');
    if (b) change(b.dataset.key, +b.dataset.qty);
  });
}
