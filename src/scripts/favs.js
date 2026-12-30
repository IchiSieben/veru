// Favoritos: corazón en tarjetas y ficha + hoja lateral.
import { byId, money, $ } from './data.js';
import { state, updateBadges, bump, persist } from './store.js';
import { thumbHTML } from './cart.js';

function syncButtons() {
  document.querySelectorAll('[data-fav]').forEach((b) => {
    const on = state.favs.includes(+b.dataset.fav);
    b.setAttribute('aria-pressed', on);
    const p = byId(+b.dataset.fav);
    if (p) b.setAttribute('aria-label', on ? `Quitar ${p.name} de favoritos` : `Guardar ${p.name} en favoritos`);
  });
}

export function toggleFav(id) {
  if (state.favs.includes(id)) state.favs = state.favs.filter((f) => f !== id);
  else {
    state.favs.push(id);
    bump('#favBadge');
  }
  persist();
  renderFavs();
  updateBadges();
}

export function renderFavs() {
  syncButtons();
  const body = $('#favBody');
  if (!body) return;
  state.favs = state.favs.filter((id) => byId(id));
  if (!state.favs.length) {
    body.innerHTML = `<div class="cart-empty">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.2-4.4-9.4-9C1 8 2.6 4.6 6 4.6c2.2 0 3.7 1.3 6 3.9 2.3-2.6 3.8-3.9 6-3.9 3.4 0 5 3.4 3.4 6.9-2.2 4.6-9.4 9-9.4 9z"/></svg>
      <p>Toca el corazón de una prenda y la guardas aquí.</p></div>`;
    return;
  }
  body.innerHTML = state.favs
    .map((id) => {
      const p = byId(id);
      const sizes = p.sizes
        .map((s) => `<button type="button" class="pill pill--sm" data-add="${id}" data-size="${s}" aria-label="Agregar ${p.name} talla ${s} al carrito">${s === 'Única' ? 'Agregar' : '+ ' + s}</button>`)
        .join('');
      return `<div class="citem">
      ${thumbHTML(p)}
      <div>
        <a class="citem__name" href="${p.url}">${p.name}</a>
        <div class="citem__meta">${p.cat} · ${p.colorName}</div>
        <div class="chips" style="gap:6px">${sizes}</div>
      </div>
      <div class="citem__side">
        <div class="citem__price">${money(p.price)}</div>
        <button type="button" class="citem__rm" data-frm="${id}" aria-label="Quitar ${p.name} de favoritos">Quitar</button>
      </div>
    </div>`;
    })
    .join('');
}

export function initFavs() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav],[data-frm]');
    if (!b) return;
    toggleFav(+(b.dataset.fav || b.dataset.frm));
    if (b.dataset.frm) $('#favDrawer [data-close]')?.focus();
    else if (b.animate) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300 });
  });
}
