// Punto de entrada: carga el estado guardado, enciende cada módulo y redibuja cuando algo cambia.
import { initUI } from './ui.js';
import { load, isStoreKey } from './store.js';
import { initShip, renderShip } from './ship.js';
import { initCart, renderCart } from './cart.js';
import { initFavs, renderFavs } from './favs.js';
import { initSizes, renderSizes } from './sizes.js';
import { initCards, renderCards } from './cards.js';
import { initLooks, renderLooks } from './looks.js';
import { initCatalog, renderCatalog } from './catalog.js';
import { initSearch } from './search.js';
import { initPDP, renderPDP, renderRecent } from './pdp.js';
import { initCheckout } from './checkout.js';
import { initConfirm } from './confirm.js';
import { initPWA } from './pwa.js';

function render(what) {
  if (!what || what === 'cart' || what === 'district') { renderCart(); renderShip(); }
  if (!what || what === 'favs' || what === 'size') renderFavs();
  if (!what || what === 'size') { renderSizes(); renderCards(); renderLooks(); renderPDP(); renderCatalog(); }
  if (!what || what === 'recent') renderRecent();
}

function boot() {
  load();
  initUI();
  initShip();
  initCart();
  initFavs();
  initSizes();
  initCards();
  initLooks();
  initSearch();
  initPDP();
  initCheckout();
  initConfirm();
  initPWA();
  render();
  initCatalog(); // al final: puede cambiar tarjetas de color según la URL

  document.addEventListener('hualca:change', (e) => render(e.detail));
  // Otra pestaña cambió el carrito o los favoritos.
  window.addEventListener('storage', (e) => { if (isStoreKey(e.key)) { load(); render(); } });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
