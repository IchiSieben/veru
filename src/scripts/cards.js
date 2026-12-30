// Tarjetas de prenda: cambio de color dentro de la tarjeta, tallas sobre la foto (computadora)
// y hoja de compra rápida (celular). Con "mi talla" guardada, el botón "+" agrega de un toque.
import { byId, $, $$, money, priceHTML, esc } from './data.js';
import { state, mySizeFor } from './store.js';
import { addToCart } from './cart.js';
import { openDialog, closeDialog } from './ui.js';

const sizeBtn = (p, s, attr) => {
  const out = p.out.includes(s);
  const mine = mySizeFor(p) === s && s !== 'Única';
  return `<button type="button" ${attr} data-size="${s}" ${out ? 'disabled' : ''} class="${mine ? 'is-mine' : ''}" aria-label="${out ? `Talla ${s} agotada` : `Agregar talla ${s}`}">${s === 'Única' ? 'Agregar al carrito' : s}</button>`;
};

const badgeHTML = (p) =>
  p.badge === 'sale' ? `<span class="tag tag--sale">−${Math.round((1 - p.price / p.old) * 100)}%</span>`
  : p.badge === 'new' ? '<span class="tag">Nuevo</span>'
  : p.badge === 'top' ? '<span class="tag tag--line">Más vendido</span>' : '';

/** Cambia la tarjeta a otro color de la misma prenda. */
export function setVariant(card, id) {
  const p = byId(id);
  if (!p || +card.dataset.id === p.id) return;
  card.dataset.id = p.id;
  const [main, alt] = $$('.card__img', card);
  main.removeAttribute('srcset');
  main.src = p.card;
  main.style.objectPosition = p.pos;
  if (alt) {
    alt.removeAttribute('srcset');
    alt.removeAttribute('src');
    delete alt.dataset.srcset;
    if (p.card2) alt.dataset.src = p.card2; else delete alt.dataset.src;
  }
  $$('a', card).forEach((a) => (a.href = p.url));
  $('[data-price]', card).innerHTML = priceHTML(p);
  $('[data-badge]', card).innerHTML = badgeHTML(p);
  $('[data-color]', card).textContent = p.color.name;
  const fav = $('[data-fav]', card);
  fav.dataset.fav = p.id;
  fav.setAttribute('aria-pressed', state.favs.includes(p.id));
  $$('[data-variant]', card).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.variant === p.id));
  paintCard(card);
}

/** Tallas y botón "+" según la prenda actual de la tarjeta y la talla guardada. */
function paintCard(card) {
  const p = byId(card.dataset.id);
  if (!p) return;
  $('[data-sizes]', card).innerHTML = p.sizes.map((s) => sizeBtn(p, s, 'data-add')).join('');
  const mine = mySizeFor(p);
  const ok = mine && !p.out.includes(mine);
  const plus = $('[data-quick]', card);
  plus.classList.toggle('has-size', !!ok && mine !== 'Única');
  $('[data-quick-label]', plus).textContent = ok && mine !== 'Única' ? mine : '';
  plus.setAttribute('aria-label', ok ? `Agregar ${p.full}${mine === 'Única' ? '' : ' en talla ' + mine}` : `Elegir talla de ${p.full}`);
}

export function renderCards() {
  $$('[data-card]').forEach(paintCard);
}

/* ---------- Hoja de compra rápida ---------- */
let quickFrom = null;
export function openQuick(id, from) {
  const p = byId(id);
  if (!p) return;
  quickFrom = from || null;
  const d = $('#quickSheet');
  d.dataset.id = p.id;
  $('#quickImg').src = p.card;
  $('#quickImg').style.objectPosition = p.pos;
  $('#quickName').textContent = p.name;
  $('#quickPrice').innerHTML = priceHTML(p);
  $('#quickColor').textContent = p.color.name;
  $('#quickLink').href = $('#quickMore').href = p.url;
  $('#quickColors').innerHTML = p.variants.length > 1
    ? p.variants.map((v) => { const x = byId(v); return `<button class="sw sw--lg" type="button" data-quick-variant="${x.id}" aria-pressed="${x.id === p.id}" aria-label="${esc(x.color.name)}" title="${esc(x.color.name)}" style="--c:${x.color.hex}"></button>`; }).join('')
    : '';
  $('#quickSizes').innerHTML = p.sizes.map((s) => sizeBtn(p, s, 'data-quick-add')).join('');
  openDialog(d);
}

export function initCards() {
  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-card]');

    const v = e.target.closest('[data-variant]');
    if (v && card) return setVariant(card, v.dataset.variant);

    const add = e.target.closest('[data-add]');
    if (add && card) return void addToCart(card.dataset.id, add.dataset.size, { from: $('.card__img', card) });

    const q = e.target.closest('[data-quick]');
    if (q && card) {
      const p = byId(card.dataset.id);
      const mine = mySizeFor(p);
      if (mine && !p.out.includes(mine)) addToCart(p.id, mine, { from: $('.card__img', card) });
      else openQuick(p.id, $('.card__img', card));
      return;
    }

    const qv = e.target.closest('[data-quick-variant]');
    if (qv) return openQuickSwap(qv.dataset.quickVariant);

    const qa = e.target.closest('[data-quick-add]');
    if (qa) {
      const d = $('#quickSheet');
      const id = d.dataset.id;
      d.close(); // se cierra ya, para que la prenda pueda "volar" al carrito
      addToCart(id, qa.dataset.size, { from: quickFrom });
    }
  });
}

function openQuickSwap(id) {
  const d = $('#quickSheet');
  d.close();
  openQuick(id, quickFrom);
}
