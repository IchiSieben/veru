// Ficha de producto: vistas de la galería, talla obligatoria, agregar y barra fija en móvil.
import { $ } from './data.js';
import { addToCart } from './cart.js';
import { openQuick } from './quickview.js';

export function initPDP() {
  const pdp = document.querySelector('.pdp');
  if (!pdp) return;
  const id = +pdp.dataset.id;
  const form = $('#pdpForm');
  const sizesBox = $('#pdpSizes');
  const err = $('#pdpSizeErr');

  // Galería: recorte / foto / detalle.
  const views = [...pdp.querySelectorAll('.pdp__view')];
  const thumbs = [...pdp.querySelectorAll('.pdp__thumb')];
  thumbs.forEach((t) =>
    t.addEventListener('click', () => {
      views.forEach((v) => (v.hidden = v.dataset.view !== t.dataset.view));
      thumbs.forEach((x) => x.setAttribute('aria-pressed', x === t));
    })
  );
  // Tocar la foto la abre en grande, con zoom.
  pdp.querySelectorAll('[data-zoom]').forEach((b) =>
    b.addEventListener('click', () => openQuick(id, b.dataset.view === 'detalle' ? 1 : 0))
  );

  const chosen = () => form.querySelector('input[name=size]:checked')?.value;

  // La talla se elige a propósito: sin talla no se agrega nada.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const size = chosen();
    if (!size) {
      err.hidden = false;
      sizesBox.classList.remove('is-shake');
      void sizesBox.offsetWidth;
      sizesBox.classList.add('is-shake');
      sizesBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
      form.querySelector('input[name=size]').focus({ preventScroll: true });
      return;
    }
    const cutView = pdp.querySelector('.pdp__view[data-view="recorte"]');
    addToCart(id, size, { from: cutView.hidden ? null : cutView.querySelector('[data-fly]') });
  });

  const bar = $('#buyBar');
  form.addEventListener('change', () => {
    err.hidden = true;
    const size = chosen();
    if (size && bar) $('#buyBarSize').textContent = size === 'Única' ? 'Talla única' : 'Talla ' + size;
  });

  // Barra fija (móvil): aparece cuando el botón principal ya no se ve.
  if (bar && 'IntersectionObserver' in window) {
    $('#buyBarAdd').addEventListener('click', () => form.requestSubmit());
    new IntersectionObserver(([en]) => {
      bar.hidden = en.isIntersecting;
      const on = !bar.hidden && getComputedStyle(bar).display !== 'none';
      document.body.classList.toggle('has-bar', on);
      document.documentElement.style.setProperty('--bar-h', on ? bar.offsetHeight + 'px' : '0px');
    }).observe($('#pdpAdd'));
  }
}
