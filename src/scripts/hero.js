// Hero-escenario: cambia de prenda con flechas, teclado, tira de colores o arrastrando.
import { $ } from './data.js';
import { reduced } from './ui.js';

export function initHero() {
  const hero = $('#hero');
  if (!hero) return;
  const stage = $('#heroStage');
  const picker = $('#heroPicker');
  const slides = [...hero.querySelectorAll('.hslide')];
  const tabs = [...hero.querySelectorAll('.hpick')];
  const root = document.documentElement;
  let i = 0;
  let outTimer;
  // Cambio automático: lo marca la barra de la miniatura activa y se detiene en cuanto la persona elige.
  const autoBtn = $('#heroAuto');
  let auto = false;
  const setAuto = (on) => {
    auto = on;
    hero.classList.toggle('is-auto', on);
    autoBtn?.setAttribute('aria-pressed', !on);
  };

  function go(n, dir, byAuto) {
    n = (n + slides.length) % slides.length;
    if (!byAuto && auto) setAuto(false);
    if (n === i) return;
    const next = slides[n];
    const prev = slides[i];
    // Dirección de entrada del recorte: se fija antes de mostrarlo.
    hero.style.setProperty('--dir', dir ?? (n > i ? 1 : -1));
    hero.classList.add('is-live');
    // La que sale se va por el lado contrario, la misma distancia para todas.
    slides.forEach((s) => s.classList.remove('is-out'));
    prev.classList.remove('is-on');
    prev.classList.add('is-out');
    clearTimeout(outTimer);
    outTimer = setTimeout(() => prev.classList.remove('is-out'), 480);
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

  if (autoBtn && !reduced()) {
    autoBtn.hidden = false;
    setAuto(true);
    // La barra de progreso es el reloj: cuando termina, pasa a la siguiente prenda.
    picker.addEventListener('animationend', (e) => e.animationName === 'hp' && auto && go(i + 1, 1, true));
    autoBtn.addEventListener('click', () => setAuto(!auto));
    hero.addEventListener('click', (e) => e.target.closest('[data-add]') && setAuto(false));
    if ('IntersectionObserver' in window)
      new IntersectionObserver(([en]) => hero.classList.toggle('is-away', !en.isIntersecting), { threshold: 0.4 }).observe(hero);
  }

  // Con mouse, la figura y el nombre se mueven apenas, en sentidos opuestos.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced()) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--px', 0);
      hero.style.setProperty('--py', 0);
    });
  }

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
    if (auto) setAuto(false);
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
    if (dragging) stage.style.setProperty('--drag', Math.max(-90, Math.min(90, dx * 0.5)) + 'px');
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
