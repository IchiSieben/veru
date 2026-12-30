// Catálogo: la grilla ya viene en el HTML. Aquí solo se oculta, muestra y reordena,
// y los filtros viven en la URL (/ropa/vestidos/?talla=S,M&orden=menor) para poder compartirlos.
import { $ } from './data.js';
import { matchProducts } from './search.js';
import { reduced } from './ui.js';

const LIST_KEYS = ['talla', 'color', 'ocasion'];
const S = { talla: [], color: [], ocasion: [], max: 0, oferta: false, orden: '', q: '' };
let grid, cards, form, priceInput, first = true;

function readURL() {
  const q = new URLSearchParams(location.search);
  LIST_KEYS.forEach((k) => (S[k] = (q.get(k) || '').split(',').filter(Boolean)));
  S.max = +q.get('max') || 0;
  S.oferta = q.get('oferta') === '1';
  S.orden = q.get('orden') || '';
  S.q = q.get('q') || '';
}

function writeURL() {
  const q = new URLSearchParams();
  LIST_KEYS.forEach((k) => S[k].length && q.set(k, S[k].join(',')));
  if (S.max) q.set('max', S.max);
  if (S.oferta) q.set('oferta', '1');
  if (S.orden) q.set('orden', S.orden);
  if (S.q) q.set('q', S.q);
  const qs = q.toString();
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
}

function matches({ dataset: d }, ids) {
  if (S.talla.length && !S.talla.some((t) => d.sizes.split(',').includes(t))) return false;
  if (S.color.length && !S.color.includes(d.color)) return false;
  if (S.ocasion.length && !S.ocasion.some((t) => d.tags.split(',').includes(t))) return false;
  if (S.max && +d.price > S.max) return false;
  if (S.oferta && d.badge !== 'sale') return false;
  return !ids || ids.has(+d.id);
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
  $('#resultCount').textContent = `${n} ${n === 1 ? 'prenda' : 'prendas'}`;
  $('#gridEmpty').hidden = n > 0;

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
    b.innerHTML = `<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
    b.firstChild.textContent = label;
    box.append(b);
  });
  if (chips.length > 1) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'linkbtn';
    b.dataset.filterClear = '';
    b.textContent = 'Quitar todo';
    box.append(b);
  }
}

function apply({ url = true } = {}) {
  if (url) writeURL();
  if (!first && document.startViewTransition && !reduced()) document.startViewTransition(paint);
  else paint();
  first = false;
}

export function initCatalog() {
  grid = $('#grid');
  form = $('#filterForm');
  if (!grid || !form) return;
  cards = [...grid.children];
  priceInput = $('#priceMax');
  const more = $('#moreFilters');
  const moreBtn = $('#moreBtn');
  const openMore = (on) => {
    more.hidden = !on;
    moreBtn.setAttribute('aria-expanded', on);
  };

  readURL();
  apply({ url: false });
  if (S.max || S.ocasion.length) openMore(true);

  // La categoría activa queda a la vista en la fila deslizable.
  const row = $('#cats');
  const cur = row.querySelector('[aria-current]');
  if (cur) row.scrollLeft = cur.offsetLeft - row.offsetLeft - (row.clientWidth - cur.offsetWidth) / 2;

  moreBtn.addEventListener('click', () => openMore(more.hidden));
  form.addEventListener('change', (e) => {
    const i = e.target;
    if (i.id === 'sort') S.orden = i.value;
    else if (i === priceInput) S.max = +i.value >= +i.dataset.default ? 0 : +i.value;
    else if (i.name === 'oferta') S.oferta = i.checked;
    else S[i.name] = [...form.querySelectorAll(`input[name=${i.name}]:checked`)].map((x) => x.value);
    apply();
  });
  priceInput.addEventListener('input', () => ($('#priceOut').textContent = 'S/' + priceInput.value));
  form.addEventListener('submit', (e) => e.preventDefault());

  // Fotos grandes o más prendas a la vista: se recuerda la elección.
  const sw = $('#viewSwitch');
  const setView = (v) => {
    grid.classList.toggle('grid--dense', v === 'chica');
    sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === v));
  };
  let saved = null;
  try { saved = localStorage.getItem('veru.vista'); } catch {}
  if (saved === 'chica') setView('chica');
  sw.addEventListener('click', (e) => {
    const v = e.target.closest('button')?.dataset.view;
    if (!v) return;
    setView(v);
    try { localStorage.setItem('veru.vista', v); } catch {}
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-filter-clear]')) {
      Object.assign(S, { talla: [], color: [], ocasion: [], max: 0, oferta: false, q: '' });
      return apply();
    }
    const rm = e.target.closest('#activeChips [data-rm]');
    if (!rm) return;
    const k = rm.dataset.rm;
    if (LIST_KEYS.includes(k)) S[k] = S[k].filter((v) => v !== rm.dataset.val);
    else S[k] = k === 'max' ? 0 : k === 'oferta' ? false : '';
    apply();
    $('#moreBtn').focus({ preventScroll: true });
  });
}
