// Favoritos: corazón en tarjetas y fichas, y hoja lateral para pasar al carrito.
import { byId, $, $$, priceHTML, esc } from './data.js';
import { state, save, mySizeFor } from './store.js';
import { openQuick } from './cards.js';
import { addToCart } from './cart.js';

export function renderFavs() {
  $$('[data-fav-count]').forEach((b) => { b.textContent = state.favs.length || ''; b.classList.toggle('on', state.favs.length > 0); });
  $$('[data-fav]').forEach((b) => b.setAttribute('aria-pressed', state.favs.includes(+b.dataset.fav)));
  const body = $('#favBody');
  if (!body) return;
  if (!state.favs.length) {
    body.innerHTML = `<div class="empty"><p class="empty__t">Aún no guardas nada</p><p>Toca el corazón de una prenda para verla aquí después.</p><a class="btn btn--line" href="/tienda/">Ver la tienda</a></div>`;
    return;
  }
  body.innerHTML = state.favs.map((id) => {
    const p = byId(id);
    const mine = mySizeFor(p);
    const can = mine && !p.out.includes(mine);
    return `<div class="line">
      <a class="line__pic" href="${p.url}"><img src="${p.thumb}" alt="" loading="lazy" style="object-position:${p.pos}"></a>
      <div class="line__info">
        <a class="line__name" href="${p.url}">${esc(p.full)}</a>
        <span class="line__meta">${priceHTML(p)}</span>
        <button class="btn btn--line btn--sm" type="button" data-fav-add="${p.id}">${can ? (mine === 'Única' ? 'Agregar al carrito' : `Agregar en talla ${mine}`) : 'Elegir talla'}</button>
      </div>
      <button class="linkbtn line__rm" type="button" data-fav="${p.id}" aria-pressed="true" aria-label="Quitar ${esc(p.full)} de favoritos">Quitar</button>
    </div>`;
  }).join('');
}

export function initFavs() {
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-fav-add]');
    if (add) {
      const p = byId(add.dataset.favAdd);
      const mine = mySizeFor(p);
      if (mine && !p.out.includes(mine)) addToCart(p.id, mine);
      else openQuick(p.id);
      return;
    }
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault();
    const id = +b.dataset.fav;
    const i = state.favs.indexOf(id);
    if (i >= 0) state.favs.splice(i, 1);
    else {
      state.favs.unshift(id);
      b.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 280 });
    }
    save('favs');
  });
}
