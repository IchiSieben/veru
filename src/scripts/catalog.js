// Tienda: filtros a la vista (talla, color, ofertas, novedades, "solo mi talla") y orden.
// Todo ocurre en el navegador y queda en la URL, así un filtro se puede compartir o recargar.
import { byId, $, $$ } from './data.js';
import { state } from './store.js';
import { setVariant } from './cards.js';
import { openDialog } from './ui.js';

const f = { sizes: new Set(), colors: new Set(), oferta: false, novedades: false, mine: false, sort: '', q: '' };
let root, cards;

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function readURL() {
  const u = new URLSearchParams(location.search);
  (u.get('talla') || '').split(',').filter(Boolean).forEach((s) => f.sizes.add(s));
  (u.get('color') || '').split(',').filter(Boolean).forEach((s) => f.colors.add(s));
  f.oferta = u.has('oferta');
  f.novedades = u.has('novedades');
  f.mine = u.has('mitalla');
  f.sort = u.get('orden') || '';
  f.q = u.get('q') || '';
}
function writeURL() {
  const u = new URLSearchParams();
  if (f.q) u.set('q', f.q);
  if (f.sizes.size) u.set('talla', [...f.sizes].join(','));
  if (f.colors.size) u.set('color', [...f.colors].join(','));
  if (f.oferta) u.set('oferta', '1');
  if (f.novedades) u.set('novedades', '1');
  if (f.mine) u.set('mitalla', '1');
  if (f.sort) u.set('orden', f.sort);
  const qs = u.toString().replace(/%3A/g, ':').replace(/%2C/g, ',');
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

/** ¿La prenda pasa los filtros? Las tallas se comparan dentro de su tipo (arriba, pantalón, calzado). */
function match(p) {
  if (f.oferta && !p.old) return false;
  if (f.novedades && p.badge !== 'new') return false;
  if (f.colors.size && !f.colors.has(p.fam)) return false;
  if (f.sizes.size) {
    const mineType = [...f.sizes].filter((s) => s.startsWith(p.sizeType + ':')).map((s) => s.split(':')[1]);
    if (!mineType.some((s) => !p.out.includes(s))) return false;
  }
  if (f.mine && p.sizeType !== 'one') {
    const s = state.size[p.sizeType];
    if (!s || p.out.includes(s)) return false;
  }
  if (f.q) {
    const hay = norm([p.full, p.catName, p.color.name, ...p.tags].join(' '));
    if (!norm(f.q).split(/\s+/).every((w) => hay.includes(w.replace(/s$/, '')))) return false;
  }
  return true;
}

function apply() {
  let shown = 0;
  cards.forEach((card) => {
    // Una tarjeta agrupa los colores de una prenda: se muestra el primero que pase el filtro.
    const ids = card.dataset.variants.split(',');
    const current = byId(card.dataset.id);
    const hit = match(current) ? current : ids.map(byId).find(match);
    card.hidden = !hit;
    if (hit) {
      shown++;
      if (hit !== current) setVariant(card, hit.id);
      card.style.order = f.sort === 'asc' ? hit.price : f.sort === 'desc' ? -hit.price : '';
    }
  });
  $('[data-count]', root).textContent = shown;
  $('[data-count-word]', root).textContent = shown === 1 ? 'prenda' : 'prendas';
  $('[data-empty]', root).hidden = shown > 0;

  $$('[data-f-size]', root).forEach((b) => b.setAttribute('aria-pressed', f.sizes.has(b.dataset.fSize)));
  $$('[data-f-color]', root).forEach((b) => b.setAttribute('aria-pressed', f.colors.has(b.dataset.fColor)));
  $$('[data-f-flag]', root).forEach((b) => b.setAttribute('aria-pressed', f[b.dataset.fFlag]));
  const mineBtn = $('[data-f-mine]', root);
  mineBtn.setAttribute('aria-pressed', f.mine);
  const parts = [state.size.top, state.size.pant, state.size.shoe].filter(Boolean);
  $('[data-mine-label]', mineBtn).textContent = parts.length ? `Solo mi talla (${parts.join(' · ')})` : 'Solo mi talla';
  $('[data-f-sort]', root).value = f.sort;

  const n = f.sizes.size + f.colors.size + f.oferta + f.novedades + f.mine + (f.q ? 1 : 0);
  const act = $('[data-active]', root);
  act.hidden = n === 0;
  act.innerHTML = n ? `${f.q ? `Buscando “<b>${f.q.replace(/[<>&]/g, '')}</b>” · ` : ''}${n} ${n === 1 ? 'filtro activo' : 'filtros activos'} · <button class="linkbtn" type="button" data-f-clear>Quitar todos</button>` : '';
  writeURL();
}

export function renderCatalog() {
  if (root) apply();
}

export function initCatalog() {
  root = $('[data-catalog]');
  if (!root) return;
  cards = $$('[data-grid] > [data-card]', root);
  readURL();

  root.addEventListener('click', (e) => {
    const t = (sel) => e.target.closest(sel);
    let b;
    if ((b = t('[data-f-size]'))) f.sizes.has(b.dataset.fSize) ? f.sizes.delete(b.dataset.fSize) : f.sizes.add(b.dataset.fSize);
    else if ((b = t('[data-f-color]'))) f.colors.has(b.dataset.fColor) ? f.colors.delete(b.dataset.fColor) : f.colors.add(b.dataset.fColor);
    else if ((b = t('[data-f-flag]'))) f[b.dataset.fFlag] = !f[b.dataset.fFlag];
    else if (t('[data-f-mine]')) {
      // Sin talla guardada, primero se pide: el filtro se activa al volver.
      if (!Object.keys(state.size).length) { f.mine = true; openDialog('#sizeDialog'); }
      else f.mine = !f.mine;
    } else if (t('[data-f-clear]')) {
      f.sizes.clear(); f.colors.clear(); f.oferta = f.novedades = f.mine = false; f.q = '';
    } else return;
    apply();
  });
  $('[data-f-sort]', root).addEventListener('change', (e) => { f.sort = e.target.value; apply(); });
  apply();
}
