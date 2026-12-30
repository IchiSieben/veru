// Ficha de prenda: talla (con la guardada ya marcada), agregar, barra fija en celular, galería y ampliación.
import { byId, $, $$, money, PRODUCTS, priceHTML, esc } from './data.js';
import { state, save, mySizeFor } from './store.js';
import { addToCart } from './cart.js';
import { openDialog } from './ui.js';

let p, picked = '';

function paint() {
  $$('#pdpSizes [data-size]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === picked));
  $('[data-size-picked]').textContent = picked || 'elige una';
  $('#pdpAdd').textContent = picked ? `Agregar al carrito · ${money(p.price)}` : `Elige tu talla · ${money(p.price)}`;
  const bb = $('[data-buybar-size]');
  if (bb) bb.textContent = picked ? `${picked === 'Única' ? 'Talla única' : 'Talla ' + picked} · ${money(p.price)}` : money(p.price);
  $('#buybarAdd').textContent = picked ? 'Agregar' : 'Elegir talla';
}

/** Marca la talla guardada si hay stock y explica de dónde salió. */
export function renderPDP() {
  if (!p) return;
  const mine = mySizeFor(p);
  const hint = $('#sizeHint');
  if (p.sizeType === 'one') { picked = 'Única'; hint.textContent = ''; }
  else if (mine && !p.out.includes(mine)) {
    if (!picked) picked = mine;
    hint.innerHTML = `Marcamos tu talla guardada (<b>${mine}</b>).`;
  } else if (mine) {
    hint.innerHTML = `Tu talla (<b>${mine}</b>) está agotada en este color.`;
  } else {
    hint.innerHTML = `<button class="linkbtn" type="button" data-open="#sizeDialog">Guarda tu talla</button> y la próxima vez ya viene marcada.`;
  }
  paint();
}

function add(from) {
  if (!picked) {
    $('#pdpErr').textContent = 'Elige una talla para agregar la prenda.';
    const box = $('#pdpSizes');
    box.classList.remove('shake');
    void box.offsetWidth;
    box.classList.add('shake');
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
    box.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
    return;
  }
  $('#pdpErr').textContent = '';
  addToCart(p.id, picked, { from });
}

/** Fila de "vistos hace poco" (portada y ficha). */
export function renderRecent() {
  const sec = $('#recent');
  if (!sec) return;
  const list = state.recent.map(byId).filter((x) => x && x.id !== p?.id).slice(0, 8);
  sec.hidden = list.length < 2;
  $('#recentRail').innerHTML = list.map((x) => `<a class="mini" href="${x.url}">
      <img src="${x.card}" alt="" loading="lazy" style="object-position:${x.pos}">
      <b>${esc(x.full)}</b><span>${priceHTML(x)}</span></a>`).join('');
}

export function initPDP() {
  const root = $('[data-pdp]');
  if (root) {
    p = byId(root.dataset.pdp);
    state.recent = [p.id, ...state.recent.filter((id) => id !== p.id)].slice(0, 10);
    save('recent');

    $('#pdpSizes').addEventListener('click', (e) => {
      const b = e.target.closest('[data-size]');
      if (!b || b.disabled) return;
      picked = b.dataset.size;
      $('#pdpErr').textContent = '';
      paint();
    });
    const mainImg = () => $('#gal img');
    $('#pdpAdd').addEventListener('click', () => add(mainImg()));
    $('#buybarAdd').addEventListener('click', () => add(mainImg()));

    // Barra fija: aparece cuando el botón principal sale de pantalla.
    const bar = $('#buybar');
    new IntersectionObserver(([en]) => { bar.hidden = en.isIntersecting || en.boundingClientRect.top > 0; }, { threshold: 0 }).observe($('#pdpAdd'));

    // Galería: contador al deslizar (celular) y ampliación al tocar.
    const gal = $('#gal');
    const count = $('#galCount');
    if (count) {
      gal.addEventListener('scroll', () => {
        count.textContent = `${Math.round(gal.scrollLeft / gal.clientWidth) + 1} / ${gal.dataset.count}`;
      }, { passive: true });
    }
    gal.addEventListener('click', (e) => {
      const b = e.target.closest('[data-zoom]');
      if (!b) return;
      const im = $('#zoomImg');
      im.src = b.dataset.zoom;
      const d = openDialog('#zoomDialog');
      const sc = $('#zoomScroll');
      im.onload = () => sc.scrollTo({ left: (sc.scrollWidth - sc.clientWidth) / 2, top: (sc.scrollHeight - sc.clientHeight) / 3 });
      d.focus();
    });
  }
  // Ampliación: arrastrar con el mouse para recorrer la foto.
  const sc = $('#zoomScroll');
  if (sc) {
    let drag = null;
    sc.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { drag = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop }; sc.setPointerCapture(e.pointerId); } });
    sc.addEventListener('pointermove', (e) => { if (drag) { sc.scrollLeft = drag.l - (e.clientX - drag.x); sc.scrollTop = drag.t - (e.clientY - drag.y); } });
    sc.addEventListener('pointerup', () => (drag = null));
  }
  renderPDP();
  renderRecent();
}
