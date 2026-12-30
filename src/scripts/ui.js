// Piezas comunes: capas (<dialog>), aviso breve, cabecera y franja de avisos.
import { $, $$ } from './data.js';

const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => rm.matches;
export const isTouch = () => window.matchMedia('(hover: none)').matches;

/* ---------- Capas ---------- */
export function openDialog(target, { keep = false } = {}) {
  const d = typeof target === 'string' ? $(target) : target;
  if (!d || d.open) return d;
  if (!keep) $$('dialog[open]').forEach((o) => o.close());
  hideToast();
  d.classList.remove('closing');
  d.showModal();
  return d;
}
export function closeDialog(d) {
  if (!d || !d.open || d.classList.contains('closing')) return;
  if (reduced()) return d.close();
  d.classList.add('closing');
  setTimeout(() => { d.classList.remove('closing'); d.close(); }, 200);
}

/* ---------- Aviso breve con una acción (ver carrito, deshacer) ---------- */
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
    b.addEventListener('click', () => { hideToast(); action.run(); });
    t.append(b);
  }
  if (t.showPopover) {
    if (t.matches(':popover-open')) t.hidePopover();
    t.showPopover();
  }
  requestAnimationFrame(() => t.classList.add('show'));
  toastTimer = setTimeout(hideToast, 4200);
}
export function hideToast() {
  const t = $('#toast');
  if (!t) return;
  clearTimeout(toastTimer);
  t.classList.remove('show');
  toastTimer = setTimeout(() => { if (t.hidePopover && t.matches(':popover-open')) t.hidePopover(); }, 280);
}

export function initUI() {
  const t = $('#toast');
  if (t && 'popover' in HTMLElement.prototype) t.setAttribute('popover', 'manual');

  document.addEventListener('click', (e) => {
    // Clic en el fondo oscuro = cerrar.
    if (e.target instanceof HTMLDialogElement) {
      const r = e.target.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside || e.target.classList.contains('zoom')) closeDialog(e.target);
      return;
    }
    const el = e.target.closest('[data-open],[data-close]');
    if (!el) return;
    if (el.dataset.open) openDialog(el.dataset.open);
    else closeDialog(el.closest('dialog'));
  });
  $$('dialog').forEach((d) => d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); }));

  // Cabecera: se esconde al bajar y vuelve al subir, para dejar más espacio a las fotos.
  const head = $('#head');
  let last = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    head.classList.toggle('is-scrolled', y > 8);
    head.classList.toggle('is-hidden', y > 420 && y > last + 4 ? true : y < last - 4 ? false : head.classList.contains('is-hidden'));
    last = y;
  }, { passive: true });

  // Franja de avisos: rota cada 4 segundos.
  const msgs = $$('#ticker .ticker__msg');
  if (msgs.length > 1 && !reduced()) {
    let i = 0;
    setInterval(() => {
      msgs[i].classList.remove('is-on');
      msgs[i].setAttribute('aria-hidden', 'true');
      i = (i + 1) % msgs.length;
      msgs[i].classList.add('is-on');
      msgs[i].removeAttribute('aria-hidden');
    }, 4000);
  }

  // Segunda foto de la tarjeta: se descarga recién cuando el mouse pasa por encima.
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const alt = e.target.closest?.('[data-card]')?.querySelector('.card__img--alt');
    if (alt && !alt.src && alt.dataset.src) {
      if (alt.dataset.srcset) alt.srcset = alt.dataset.srcset;
      alt.src = alt.dataset.src;
    }
  });
}
