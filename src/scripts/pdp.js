// Ficha de producto: ampliar fotos, talla obligatoria, agregar y barra fija en móvil.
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

  // Tocar una foto la abre en grande, con zoom.
  const shots = [...pdp.querySelectorAll('[data-zoom]')];
  shots.forEach((b, n) => b.addEventListener('click', () => openQuick(id, n)));

  // Con mouse, la foto se acerca hacia donde apunta el cursor.
  shots.forEach((b) =>
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--zx', ((e.clientX - r.left) / r.width) * 100 + '%');
      b.style.setProperty('--zy', ((e.clientY - r.top) / r.height) * 100 + '%');
    })
  );

  // Móvil: las fotos se deslizan y el contador dice en cuál estás.
  const strip = $('#pdpShots');
  const count = $('#pdpCount');
  strip.addEventListener('scroll', () => {
    count.textContent = `${Math.round(strip.scrollLeft / strip.clientWidth) + 1} / ${shots.length}`;
  }, { passive: true });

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
    addToCart(id, size, { from: pdp.querySelector('[data-fly]') });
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
