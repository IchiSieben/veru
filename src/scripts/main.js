// Punto de entrada del cliente: expone fb() global e inicializa cada módulo
// (los que no encuentran su marcado en la página no hacen nada).
import { fb } from './fallback.js';
import { initUI } from './ui.js';
import { initHero, initTeaser } from './hero.js';
import { initCatalog } from './catalog.js';
import { initSearch } from './search.js';
import { initQuickview } from './quickview.js';
import { initPDP } from './pdp.js';
import { initCheckout } from './checkout.js';
import { initConfirm } from './confirm.js';
import { initLook } from './look.js';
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

function boot() {
  load(); // carrito y favoritos desde localStorage
  initUI();
  initCart();
  initFavs();
  initHero();
  initTeaser();
  initCatalog();
  initSearch();
  initQuickview();
  initPDP();
  initCheckout();
  initConfirm();
  initLook();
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
