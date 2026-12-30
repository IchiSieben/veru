// Hero-escenario: cambia de prenda con flechas, teclado, tira de colores o arrastrando.
// También maneja el adelanto de "Arma tu look" de la home.
import { $ } from './data.js';

export function initHero() {
  const hero = $('#hero');
  if (!hero) return;
  const stage = $('#heroStage');
  const picker = $('#heroPicker');
  const slides = [...hero.querySelectorAll('.hslide')];
  const tabs = [...hero.querySelectorAll('.hpick')];
  const root = document.documentElement;
  let i = 0;

  function go(n, dir) {
    n = (n + slides.length) % slides.length;
    if (n === i) return;
    const next = slides[n];
    const prev = slides[i];
    // Dirección de entrada del recorte: se fija antes de mostrarlo.
    hero.style.setProperty('--dir', dir ?? (n > i ? 1 : -1));
    hero.classList.add('is-live');
    prev.classList.remove('is-on');
    prev.inert = true;
    next.inert = false;
    next.classList.add('is-on');
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', k === n);
      t.tabIndex = k === n ? 0 : -1;
    });
    // Fondo y tinta de todo el hero (y de la cabecera) siguen a la prenda.
    root.style.setProperty('--hero-stage', next.dataset.stage);
    root.style.setProperty('--hero-ink', next.dataset.ink);
    // La tira se desplaza sola, sin mover la página.
    const t = tabs[n];
    picker.scrollTo({ left: t.offsetLeft - picker.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' });
    i = n;
    preload(i + 1);
    preload(i - 1);
  }

  // Baja por adelantado la imagen de una prenda vecina (misma URL que elegirá el navegador).
  const done = new Set([0]);
  function preload(n) {
    n = (n + slides.length) % slides.length;
    if (done.has(n)) return;
    done.add(n);
    const src = slides[n].querySelector('.hslide__fig img');
    const im = new Image();
    im.sizes = src.sizes;
    im.srcset = src.srcset;
  }
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => {
    preload(1);
    preload(-1);
  });

  $('#heroPrev').addEventListener('click', () => go(i - 1, -1));
  $('#heroNext').addEventListener('click', () => go(i + 1, 1));
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));

  // Teclado en la tira (patrón de pestañas).
  picker.addEventListener('keydown', (e) => {
    const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: slides.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key], e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : undefined);
    tabs[i].focus({ preventScroll: true });
  });

  // Arrastre / swipe horizontal sobre el escenario.
  let startX = 0, startY = 0, dx = 0, tracking = false, dragging = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    tracking = true;
    dragging = false;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!tracking) return;
    dx = e.clientX - startX;
    if (!dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
      dragging = true;
      stage.classList.add('is-drag');
      stage.setPointerCapture?.(e.pointerId);
    }
    if (dragging) stage.style.setProperty('--drag', dx * 0.6 + 'px');
  });
  const end = () => {
    if (!tracking) return;
    tracking = false;
    stage.classList.remove('is-drag');
    stage.style.removeProperty('--drag');
    if (dragging && Math.abs(dx) > 56) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    dragging = false;
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
}

export function initTeaser() {
  const btn = $('#teaserNext');
  if (!btn) return;
  const looks = [...document.querySelectorAll('.teaser__look')];
  const lists = [...document.querySelectorAll('.teaser__list')];
  let i = 0;
  btn.addEventListener('click', () => {
    i = (i + 1) % looks.length;
    looks.forEach((l, k) => {
      l.classList.toggle('is-on', k === i);
      l.inert = k !== i;
    });
    lists.forEach((l, k) => (l.hidden = k !== i));
  });
}
