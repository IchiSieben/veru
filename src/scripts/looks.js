// Looks: puntos numerados sobre la foto y panel para llevar el conjunto completo.
import { byId, $, $$, money, sizeLabel } from './data.js';
import { mySizeFor } from './store.js';
import { addToCart } from './cart.js';
import { openDialog, toast } from './ui.js';
import { openQuick } from './cards.js';

/** Marca en cada fila la talla guardada (si existe y hay stock). */
export function renderLooks() {
  $$('[data-look]').forEach((look) => {
    $$('[data-lrow]', look).forEach((row) => {
      const p = byId(row.dataset.lrow);
      const picked = $('[data-lsize][aria-pressed="true"]', row);
      if (picked) return;
      const mine = mySizeFor(p);
      const b = mine && $(`[data-lsize="${mine}"]:not(:disabled)`, row);
      if (b) b.setAttribute('aria-pressed', 'true');
    });
    paintTotal(look);
  });
}

function paintTotal(look) {
  const rows = $$('[data-lrow]', look);
  const ready = rows.filter((r) => $('[data-lsize][aria-pressed="true"]', r));
  const btn = $('[data-look-add]', look);
  const sum = ready.reduce((s, r) => s + byId(r.dataset.lrow).price, 0);
  btn.textContent = ready.length === rows.length ? `Agregar el look · ${money(sum)}`
    : ready.length ? `Agregar ${ready.length} de ${rows.length} prendas · ${money(sum)}`
    : `Elige tus tallas · ${money(+btn.dataset.total)}`;
}

export function initLooks() {
  document.addEventListener('click', (e) => {
    const look = e.target.closest('[data-look]');
    if (!look) return;

    // Punto sobre la foto: resalta su fila; en celular abre la hoja de tallas de esa prenda.
    const spot = e.target.closest('[data-spot]');
    if (spot) {
      const row = $(`[data-lrow="${spot.dataset.spot}"]`, look);
      $$('.is-on', look).forEach((x) => x.classList.remove('is-on'));
      spot.classList.add('is-on');
      row.classList.add('is-on');
      look.classList.add('is-used');
      const panel = $('.look__panel', look);
      const visible = panel.offsetParent !== null && panel.getBoundingClientRect().top < window.innerHeight - 120 && getComputedStyle(panel).position !== 'absolute';
      if (!visible || look.classList.contains('look--compact')) openQuick(spot.dataset.spot, $('.look__photo img', look));
      return;
    }

    const sz = e.target.closest('[data-lsize]');
    if (sz) {
      const row = sz.closest('[data-lrow]');
      const was = sz.getAttribute('aria-pressed') === 'true';
      $$('[data-lsize]', row).forEach((b) => b.setAttribute('aria-pressed', 'false'));
      sz.setAttribute('aria-pressed', !was);
      $('[data-look-note]', look).textContent = '';
      return paintTotal(look);
    }

    if (e.target.closest('[data-look-add]')) {
      const picks = $$('[data-lrow]', look).map((r) => ({ p: byId(r.dataset.lrow), b: $('[data-lsize][aria-pressed="true"]', r), r }));
      const ready = picks.filter((x) => x.b);
      if (!ready.length) {
        $('[data-look-note]', look).textContent = 'Marca la talla de cada prenda que quieras llevar.';
        picks[0].r.querySelector('button:not(:disabled)')?.focus();
        return;
      }
      ready.forEach((x) => addToCart(x.p.id, x.b.dataset.lsize, { silent: true }));
      const sum = ready.reduce((s, x) => s + x.p.price, 0);
      toast(ready.length === 1 ? `${ready[0].p.full}, ${sizeLabel(ready[0].b.dataset.lsize)}: en tu carrito` : `${ready.length} prendas en tu carrito · ${money(sum)}`,
        { label: 'Ver carrito', run: () => openDialog('#cartDrawer') });
    }
  });

  // Carrusel de looks de la portada: pestañas con foto, flechas y deslizar con el dedo.
  const track = $('#looksTrack');
  if (!track) return;
  const tabs = $$('[data-look-tab]');
  const slides = $$('.looks__slide', track);
  const go = (i) => {
    const n = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[n].offsetLeft, behavior: 'smooth' });
  };
  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  tabs.forEach((t, i) => t.addEventListener('click', () => go(i)));
  $('[data-looks-prev]')?.addEventListener('click', () => go(current() - 1));
  $('[data-looks-next]')?.addEventListener('click', () => go(current() + 1));
  let raf;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const c = current();
      tabs.forEach((t, i) => {
        t.setAttribute('aria-selected', i === c);
        if (i === c) t.parentElement.scrollTo({ left: t.offsetLeft - t.parentElement.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
      });
    });
  }, { passive: true });
}
