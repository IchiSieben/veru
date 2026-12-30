// Catálogo: la grilla ya viene en el HTML. Aquí solo se oculta, muestra y reordena,
// y el estado de los filtros vive en la URL (?cat=Vestidos&talla=S,M&orden=menor) para poder compartirlo.
import { $ } from './data.js';
import { matchProducts } from './search.js';
import { closeDialog, reduced } from './ui.js';

const LIST_KEYS = ['talla', 'color', 'ocasion'];
const S = { cat: '', talla: [], color: [], ocasion: [], max: 0, oferta: false, orden: '', q: '' };
let grid, cards, form, priceInput, first = true;

/* ---------- URL <-> estado ---------- */
function readURL(search = location.search) {
  const q = new URLSearchParams(search);
  S.cat = q.get('cat') || '';
  LIST_KEYS.forEach((k) => (S[k] = (q.get(k) || '').split(',').filter(Boolean)));
  S.max = +q.get('max') || 0;
  S.oferta = q.get('oferta') === '1';
  S.orden = q.get('orden') || '';
  S.q = q.get('q') || '';
}

function toQuery() {
  const q = new URLSearchParams();
  if (S.cat) q.set('cat', S.cat);
  LIST_KEYS.forEach((k) => S[k].length && q.set(k, S[k].join(',')));
  if (S.max) q.set('max', S.max);
  if (S.oferta) q.set('oferta', '1');
  if (S.orden) q.set('orden', S.orden);
  if (S.q) q.set('q', S.q);
  return q.toString();
}

function writeURL() {
  const qs = toQuery();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (location.hash === '#prendas' ? '#prendas' : ''));
}

/* ---------- Filtro ---------- */
function matches(card, ids) {
  const d = card.dataset;
  if (S.cat && d.cat !== S.cat) return false;
  if (S.talla.length && !S.talla.some((t) => d.sizes.split(',').includes(t))) return false;
  if (S.color.length && !S.color.includes(d.color)) return false;
  if (S.ocasion.length && !S.ocasion.some((t) => d.tags.split(',').includes(t))) return false;
  if (S.max && +d.price > S.max) return false;
  if (S.oferta && d.badge !== 'sale') return false;
  if (ids && !ids.has(+d.id)) return false;
  return true;
}

const SORTS = {
  '': (a, b) => a.dataset.idx - b.dataset.idx,
  nuevo: (a, b) => (b.dataset.badge === 'new') - (a.dataset.badge === 'new') || a.dataset.idx - b.dataset.idx,
  menor: (a, b) => a.dataset.price - b.dataset.price,
  mayor: (a, b) => b.dataset.price - a.dataset.price,
};

function paint() {
  const ids = S.q ? new Set(matchProducts(S.q).map((p) => p.id)) : null;
  let n = 0;
  cards.sort(SORTS[S.orden] || SORTS['']).forEach((c) => {
    const ok = matches(c, ids);
    c.hidden = !ok;
    n += ok;
    grid.append(c); // reordena sin recrear nodos
  });

  // Conteo (aria-live) y estado vacío.
  const what = `${n} ${n === 1 ? 'prenda' : 'prendas'}`;
  $('#resultCount').textContent = S.cat ? `${what} en ${S.cat}` : what;
  $('#gridEmpty').hidden = n > 0;
  const apply = $('#filterApply');
  if (apply) apply.textContent = n ? `Ver ${what}` : 'Sin resultados';

  // Categoría activa.
  document.querySelectorAll('#cats .cat').forEach((a) => {
    if (a.dataset.cat === S.cat) {
      a.setAttribute('aria-current', 'true');
      // La categoría activa queda a la vista en la fila deslizable (sin mover la página).
      const row = a.parentElement;
      row.scrollTo({ left: a.offsetLeft - row.offsetLeft - (row.clientWidth - a.offsetWidth) / 2 });
    } else a.removeAttribute('aria-current');
  });

  // Controles del panel y chips de filtros activos.
  form.querySelectorAll('input[type=checkbox]').forEach((i) => {
    i.checked = i.name === 'oferta' ? S.oferta : S[i.name].includes(i.value);
  });
  priceInput.value = S.max || priceInput.dataset.default;
  $('#priceOut').textContent = 'S/' + priceInput.value;
  $('#sort').value = S.orden;

  const chips = [];
  if (S.q) chips.push(['q', '', `“${S.q}”`]);
  S.talla.forEach((v) => chips.push(['talla', v, v === 'Única' ? 'Talla única' : 'Talla ' + v]));
  S.color.forEach((v) => chips.push(['color', v, v]));
  S.ocasion.forEach((v) => chips.push(['ocasion', v, v]));
  if (S.max) chips.push(['max', '', 'Hasta S/' + S.max]);
  if (S.oferta) chips.push(['oferta', '', 'Ofertas']);
  const box = $('#activeChips');
  box.textContent = '';
  chips.forEach(([k, v, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chipx';
    b.dataset.rm = k;
    b.dataset.val = v;
    b.setAttribute('aria-label', `Quitar filtro ${label}`);
    b.innerHTML = `<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
    b.firstChild.textContent = label;
    box.append(b);
  });
  const fc = $('#filterCount');
  const nf = chips.filter(([k]) => k !== 'q').length;
  fc.hidden = nf === 0;
  fc.textContent = nf;
}

function apply({ url = true } = {}) {
  if (url) writeURL();
  // Transición suave del reacomodo, donde el navegador la soporte.
  if (!first && document.startViewTransition && !reduced()) document.startViewTransition(paint);
  else paint();
  first = false;
}

function clearAll() {
  Object.assign(S, { cat: '', talla: [], color: [], ocasion: [], max: 0, oferta: false, q: '' });
  apply();
}

const toGrid = () => $('#prendas').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });

export function initCatalog() {
  grid = $('#grid');
  form = $('#filterForm');
  if (!grid || !form || !$('#cats')) return;
  cards = [...grid.children];
  priceInput = $('#priceMax');

  readURL();
  apply({ url: false });

  // Panel de filtros: casillas reales.
  form.addEventListener('change', (e) => {
    const i = e.target;
    if (i.name === 'oferta') S.oferta = i.checked;
    else if (LIST_KEYS.includes(i.name)) S[i.name] = [...form.querySelectorAll(`input[name=${i.name}]:checked`)].map((x) => x.value);
    else return;
    apply();
  });
  priceInput.addEventListener('input', () => ($('#priceOut').textContent = 'S/' + priceInput.value));
  priceInput.addEventListener('change', () => {
    S.max = +priceInput.value >= +priceInput.dataset.default ? 0 : +priceInput.value;
    apply();
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  $('#sort').addEventListener('change', (e) => {
    S.orden = e.target.value;
    apply();
  });

  document.addEventListener('click', (e) => {
    // Quitar un filtro o todos.
    if (e.target.closest('[data-filter-clear]')) return clearAll();
    const rm = e.target.closest('#activeChips [data-rm]');
    if (rm) {
      const k = rm.dataset.rm;
      if (LIST_KEYS.includes(k)) S[k] = S[k].filter((v) => v !== rm.dataset.val);
      else if (k === 'max') S.max = 0;
      else if (k === 'oferta') S.oferta = false;
      else if (k === 'q') S.q = '';
      apply();
      $('#filterBtn').focus();
      return;
    }
    // Enlaces a la propia home con filtros (categorías, menú, pie, buscador): se aplican sin recargar.
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash !== '#prendas') return;
    e.preventDefault();
    const orden = S.orden;
    readURL(u.search);
    if (!u.searchParams.has('orden')) S.orden = orden;
    const d = a.closest('dialog');
    if (d) closeDialog(d);
    history.replaceState(null, '', '#prendas');
    apply();
    if (!a.closest('#cats')) toGrid();
  });

  window.addEventListener('popstate', () => {
    readURL();
    apply({ url: false });
  });
}
