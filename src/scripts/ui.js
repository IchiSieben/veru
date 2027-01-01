// Piezas comunes de interfaz: diálogos nativos, aviso (toast), cabecera, ayuda y fotos de tarjeta.
import { $ } from './data.js';

const rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
export const reduced = () => rm.matches;

/* ---------- Diálogos (<dialog>): el navegador atrapa el foco, cierra con Escape y devuelve el foco ---------- */
export function openDialog(target) {
  const d = typeof target === 'string' ? $(target) : target;
  if (!d || d.open) return d;
  document.querySelectorAll('dialog[open]').forEach((o) => o.close());
  hideToast(); // un aviso anterior quedaría debajo del fondo oscuro
  d.classList.remove('closing');
  d.showModal();
  return d;
}

export function closeDialog(d) {
  if (!d || !d.open || d.classList.contains('closing')) return;
  if (reduced()) return d.close();
  d.classList.add('closing'); // animación de salida y recién ahí se cierra
  setTimeout(() => {
    d.classList.remove('closing');
    d.close();
  }, 170);
}

/* ---------- Aviso breve (aria-live). Va en la capa superior para verse sobre los diálogos ---------- */
let toastTimer;
export function toast(text, action) {
  const t = $('#toast');
  if (!t) return;
  clearTimeout(toastTimer);
  t.textContent = '';
  const span = document.createElement('span');
  span.textContent = text;
  t.append(span);
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.addEventListener('click', () => {
      hideToast();
      action.run();
    });
    t.append(b);
  }
  if (t.showPopover) {
    if (t.matches(':popover-open')) t.hidePopover();
    t.showPopover();
  }
  requestAnimationFrame(() => t.classList.add('show'));
  toastTimer = setTimeout(hideToast, 4500);
}
function hideToast() {
  const t = $('#toast');
  if (!t) return;
  clearTimeout(toastTimer);
  t.classList.remove('show');
  toastTimer = setTimeout(() => {
    if (t.hidePopover && t.matches(':popover-open')) t.hidePopover();
  }, 300);
}

/* ---------- Ayuda: abre el diálogo en el bloque pedido ---------- */
function openInfo(key) {
  const d = openDialog('#infoDialog');
  if (!d) return;
  d.querySelectorAll('.is-target').forEach((b) => b.classList.remove('is-target'));
  const block = d.querySelector(`[data-info-block="${key}"]`);
  if (block) {
    block.classList.add('is-target');
    block.scrollIntoView({ block: 'start' });
  }
}

function closeSizes() {
  document.querySelectorAll('.card.is-sizes').forEach((c) => {
    c.classList.remove('is-sizes');
    c.querySelector('[data-sizes-toggle]').setAttribute('aria-expanded', 'false');
  });
}

/* ---------- Segunda foto de la tarjeta: se carga cuando se pide ---------- */
function loadPhoto(card) {
  const ph = card.querySelector('.card__photo');
  if (ph && !ph.src && ph.dataset.src) {
    ph.srcset = ph.dataset.srcset;
    ph.src = ph.dataset.src;
  }
}

export function initUI() {
  // Toast en la capa superior cuando el navegador lo permite.
  const t = $('#toast');
  if (t && 'popover' in HTMLElement.prototype) t.setAttribute('popover', 'manual');

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-open],[data-close],[data-info],[data-sizes-toggle]');

    // Clic en el fondo oscuro = cerrar.
    if (e.target instanceof HTMLDialogElement) {
      const r = e.target.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDialog(e.target);
      return;
    }
    if (!el) {
      // Al agregar una talla o tocar fuera, las tallas se guardan.
      if (!e.target.closest('.card__sizes') || e.target.closest('[data-add]')) closeSizes();
      return;
    }

    if (el.dataset.info !== undefined) {
      e.preventDefault();
      openInfo(el.dataset.info);
    } else if (el.dataset.open) {
      openDialog(el.dataset.open);
    } else if (el.dataset.close !== undefined) {
      closeDialog(el.closest('dialog'));
    } else if (el.dataset.sizesToggle !== undefined) {
      // Tallas sobre la foto (pantallas táctiles): solo una tarjeta abierta a la vez.
      const card = el.closest('.card');
      const on = !card.classList.contains('is-sizes');
      closeSizes();
      card.classList.toggle('is-sizes', on);
      el.setAttribute('aria-expanded', on);
    }
  });

  // Escape: mismo cierre animado.
  document.querySelectorAll('dialog').forEach((d) =>
    d.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDialog(d);
    })
  );

  // Con mouse, la segunda foto aparece al pasar por la tarjeta.
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.target.closest?.('.card');
    if (card) loadPhoto(card);
  });

  // En pantallas táctiles la segunda foto se desliza con el dedo: se baja al acercarse y los puntos siguen al dedo.
  if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) => es.forEach((en) => en.isIntersecting && (loadPhoto(en.target), io.unobserve(en.target))),
      { rootMargin: '400px' }
    );
    document.querySelectorAll('.card').forEach((c) => io.observe(c));
    document.addEventListener(
      'scroll',
      (e) => {
        const m = e.target;
        if (m.classList?.contains('card__media')) m.closest('.card').dataset.shot = Math.round(m.scrollLeft / m.clientWidth);
      },
      { capture: true, passive: true }
    );
  }

  // De la tarjeta a la ficha: la foto "viaja" (transición entre páginas, si el navegador la soporta).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="/producto/"]');
    if (!a) return;
    const box = a.closest('.card, .hslide');
    const cutImg = box?.querySelector('.card__stage') || box?.querySelector('[data-fly]');
    if (!cutImg) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach((x) => (x.style.viewTransitionName = ''));
    cutImg.style.viewTransitionName = 'prenda';
  });

  // Cabecera: toma el color del hero mientras está encima; después, papel.
  const header = $('#header');
  const hero = $('#hero');
  if (header) {
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => header.classList.toggle('is-stuck', !en.isIntersecting), {
        rootMargin: `-${header.offsetHeight}px 0px 0px 0px`,
      }).observe(hero);
    } else {
      header.classList.add('is-stuck');
    }
  }
}
