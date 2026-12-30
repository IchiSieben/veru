// Carrito: alta (con la prenda volando al ícono), hoja lateral, barra de envío gratis y subtotal.
import { byId, money, $ } from './data.js';
import { state, updateBadges, bump, persist } from './store.js';
import { openDialog, toast, reduced } from './ui.js';

/** Miniatura: recorte sobre su color de escenario. */
export const thumbHTML = (p, cls = 'citem__img') =>
  `<span class="${cls}" style="--stage:${p.stage}"><img class="${p.cutCls}" src="${p.cut}" alt="" loading="lazy" onerror="this.onerror=null;this.className='';this.src=fb(this,'',['${p.stage}'])"></span>`;

const subtotal = () => state.cart.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.q, 0);

/* ---------- La prenda vuela hasta el carrito ---------- */
function fly(from) {
  const target = $('#cartBtn');
  if (!from || !target || reduced() || document.querySelector('dialog[open]')) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !a.height) return;
  const el = new Image();
  el.src = from.currentSrc || from.src;
  el.alt = '';
  el.className = 'flyer';
  Object.assign(el.style, {
    left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px',
    objectPosition: getComputedStyle(from).objectPosition,
  });
  document.body.append(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  el.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 30}px) scale(.55) rotate(-6deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.05) rotate(8deg)`, opacity: 0.3 },
    ],
    { duration: 800, easing: 'cubic-bezier(.3,.6,.2,1)' }
  ).finished.then(() => {
    el.remove();
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 });
  });
}

/** Agrega una prenda. opts.from = imagen de origen para el vuelo; opts.silent = sin aviso. */
export function addToCart(id, size, opts = {}) {
  const p = byId(id);
  if (!p) return;
  const sz = size || p.sizes[1] || p.sizes[0];
  const key = id + '-' + sz;
  const ex = state.cart.find((i) => i.key === key);
  if (ex) ex.q++;
  else state.cart.push({ key, id, size: sz, q: 1 });
  persist();
  renderCart();
  bump('#cartBadge');
  if (opts.silent) return;
  fly(opts.from);
  const label = sz === 'Única' ? p.name : `${p.name}, talla ${sz}`;
  toast(`${label}: en tu carrito`, { label: 'Ver carrito', run: () => openDialog('#cartDrawer') });
}

function renderShipBar() {
  const bar = $('#shipBar');
  if (!bar) return;
  const free = +bar.dataset.free;
  const sub = subtotal();
  bar.hidden = sub === 0;
  const left = free - sub;
  bar.classList.toggle('is-free', left <= 0);
  $('#shipFill').style.setProperty('--p', Math.min(1, sub / free));
  $('#shipMsg').textContent = left > 0 ? `Te faltan ${money(left)} para el envío gratis.` : 'Tienes envío gratis.';
}

export function renderCart() {
  const body = $('#cartBody');
  if (!body) return;
  // Si el catálogo cambió, se descartan líneas de prendas que ya no existen.
  state.cart = state.cart.filter((i) => byId(i.id));
  if (!state.cart.length) {
    body.innerHTML = `<div class="cart-empty">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12.5H6z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>
      <p>Tu carrito está vacío.</p>
      <a class="btn btn--ghost" href="/#prendas" data-close>Ver las prendas</a></div>`;
    $('#cartFoot').style.display = 'none';
  } else {
    body.innerHTML = state.cart
      .map((i) => {
        const p = byId(i.id);
        return `<div class="citem">
        ${thumbHTML(p)}
        <div>
          <a class="citem__name" href="${p.url}">${p.name}</a>
          <div class="citem__meta">${i.size === 'Única' ? 'Talla única' : 'Talla ' + i.size} · ${p.colorName}</div>
          <div class="qty">
            <button type="button" data-dec="${i.key}" aria-label="Quitar una unidad de ${p.name}">−</button><span aria-label="Cantidad">${i.q}</span>
            <button type="button" data-inc="${i.key}" aria-label="Sumar una unidad de ${p.name}">+</button>
          </div>
        </div>
        <div class="citem__side">
          <div class="citem__price">${money(p.price * i.q)}</div>
          <button type="button" class="citem__rm" data-rm="${i.key}" aria-label="Quitar ${p.name} del carrito">Quitar</button>
        </div>
      </div>`;
      })
      .join('');
    $('#cartFoot').style.display = 'block';
    $('#subtotal').textContent = money(subtotal());
  }
  renderShipBar();
  updateBadges();
}

export function initCart() {
  // Cantidades y quitar (delegado en el cuerpo del carrito).
  $('#cartBody')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-inc],[data-dec],[data-rm]');
    if (!b) return;
    const key = b.dataset.inc || b.dataset.dec || b.dataset.rm;
    const it = state.cart.find((i) => i.key === key);
    if (!it) return;
    if (b.dataset.inc) it.q++;
    else if (b.dataset.dec) it.q--;
    if (b.dataset.rm || it.q <= 0) state.cart = state.cart.filter((x) => x !== it);
    persist();
    renderCart();
    // El foco no se pierde al redibujar.
    const again = document.querySelector(`#cartBody [data-${b.dataset.inc ? 'inc' : b.dataset.dec ? 'dec' : 'rm'}="${key}"]`);
    (again || $('#cartDrawer [data-close]'))?.focus();
  });

  // Cualquier botón de talla ([data-add]) agrega con un toque: tarjetas, hero, vista rápida, favoritos.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const from = b.closest('.card, .hslide')?.querySelector('[data-fly]');
    addToCart(+b.dataset.add, b.dataset.size, { from });
    b.classList.add('is-added');
    setTimeout(() => b.classList.remove('is-added'), 700);
  });
}
