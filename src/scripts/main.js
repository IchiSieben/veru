// Punto de entrada del cliente: expone fb() global e inicializa cada módulo
// (los que no encuentran su marcado en la página no hacen nada).
import { fb } from './fallback.js';
import { initUI } from './ui.js';
import { initHero } from './hero.js';
import { initCatalog } from './catalog.js';
import { initSearch } from './search.js';
import { initQuickview } from './quickview.js';
import { initPDP } from './pdp.js';
import { initContacto } from './contacto.js';
import { initCheckout } from './checkout.js';
import { initConfirm } from './confirm.js';
import { initCart, renderCart } from './cart.js';
import { initFavs, renderFavs } from './favs.js';
import { load, updateBadges, CART_KEY, FAVS_KEY } from './store.js';

// Los onerror en línea (carrito, checkout) usan fb() en el ámbito global.
window.fb = fb;

function refresh() {
  renderCart();
  renderFavs();
  updateBadges();
}

// Estantes de la portada: solo filas completas, sin prendas sueltas al final.
// Con cuatro columnas o más basta una fila; con menos, dos.
function initShelves() {
  const shelves = [...document.querySelectorAll('[data-fill]')];
  if (!shelves.length) return;
  const fill = () => shelves.forEach((g) => {
    const cards = [...g.children];
    if (window.innerWidth < 700) return cards.forEach((c) => (c.hidden = false));
    const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
    const n = cols >= 4 ? cols : cols * 2;
    cards.forEach((c, i) => (c.hidden = i >= n));
  });
  fill();
  window.addEventListener('resize', fill);
}

function boot() {
  load(); // carrito y favoritos desde localStorage
  initUI();
  initCart();
  initFavs();
  initHero();
  initCatalog();
  initSearch();
  initQuickview();
  initPDP();
  initContacto();
  initShelves();
  initCheckout();
  initConfirm();
  refresh();

  // Sincronizar entre pestañas.
  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY || e.key === FAVS_KEY) {
      load();
      refresh();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
