// Vista rápida: foto grande con zoom, precio y tallas para agregar sin salir de donde estás.
// La usan la ficha (ampliar foto) y el armador de looks.
import { byId, money, $ } from './data.js';
import { openDialog, closeDialog } from './ui.js';

let current = null;

function show(k) {
  const srcs = [current.zoom, current.zoomAlt];
  const img = $('#quickImg');
  img.src = srcs[k];
  img.alt = k === 0 ? current.name : `${current.name}, detalle`;
  $('#quickZoom').setAttribute('aria-pressed', 'false');
  $('#quickThumbs').querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === k));
}

export function openQuick(id, view = 0) {
  const p = byId(id);
  if (!p) return;
  current = p;
  const d = $('#quick');
  d.style.setProperty('--stage', p.stage);
  $('#quickCat').textContent = `${p.cat} · ${p.colorName}`;
  $('#quickName').textContent = p.name;
  $('#quickPrice').innerHTML = `<span>${money(p.price)}</span>${p.old ? `<s><span class="sr">Antes </span>${money(p.old)}</s>` : ''}`;
  $('#quickDesc').textContent = p.desc;
  $('#quickLink').href = p.url;
  $('#quickThumbs').innerHTML = [p.imgs[0], p.imgs[1]]
    .map((src, n) => `<button type="button" data-qv="${n}" aria-pressed="false" aria-label="${n ? 'Ver detalle' : 'Ver foto completa'}"><img src="${src}" alt=""></button>`)
    .join('');
  $('#quickAdd').innerHTML =
    `<span class="addrow__plus" aria-hidden="true">+</span>` +
    p.sizes
      .map((s) => `<button type="button" class="addrow__size" data-add="${p.id}" data-size="${s}" aria-label="Agregar talla ${s}">${s === 'Única' ? 'Agregar al carrito' : s}</button>`)
      .join('');
  show(view);
  openDialog(d);
}

export function closeQuick() {
  closeDialog($('#quick'));
}

export function initQuickview() {
  const zoom = $('#quickZoom');
  if (!zoom) return;
  // El zoom apunta a donde se hizo clic y sigue al puntero.
  const aim = (e) => {
    const r = zoom.getBoundingClientRect();
    zoom.style.setProperty('--zx', ((e.clientX - r.left) / r.width) * 100 + '%');
    zoom.style.setProperty('--zy', ((e.clientY - r.top) / r.height) * 100 + '%');
  };
  zoom.addEventListener('click', (e) => {
    if (e.detail) aim(e); // con teclado se acerca al centro
    zoom.setAttribute('aria-pressed', zoom.getAttribute('aria-pressed') !== 'true');
  });
  zoom.addEventListener('pointermove', (e) => zoom.getAttribute('aria-pressed') === 'true' && aim(e));
  $('#quickThumbs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-qv]');
    if (b) show(+b.dataset.qv);
  });
}
