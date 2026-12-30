// Estado de la tienda guardado en el navegador: carrito, favoritos, mi talla, distrito y vistos.
// Cada cambio avisa con el evento "hualca:change" para que las vistas se redibujen.
import { byId } from './data.js';

const K = { cart: 'hualca.cart', favs: 'hualca.favs', size: 'hualca.size', district: 'hualca.district', recent: 'hualca.recent' };
export const ORDERS_KEY = 'hualca.orders';
export const LAST_ORDER_KEY = 'hualca.lastOrder';

export const state = { cart: [], favs: [], size: {}, district: '', recent: [] };

const read = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; }
};

export function load() {
  state.cart = read(K.cart, []).filter((i) => byId(i.id));
  state.favs = read(K.favs, []).filter((id) => byId(id));
  state.size = read(K.size, {});
  state.district = read(K.district, '');
  state.recent = read(K.recent, []).filter((id) => byId(id));
}

export function save(what) {
  try {
    (what ? [what] : Object.keys(K)).forEach((k) => localStorage.setItem(K[k], JSON.stringify(state[k])));
  } catch (e) { /* sin almacenamiento (modo privado): se sigue en memoria */ }
  document.dispatchEvent(new CustomEvent('hualca:change', { detail: what }));
}

export const isStoreKey = (key) => Object.values(K).includes(key);
export const cartCount = () => state.cart.reduce((s, i) => s + i.q, 0);
export const subtotal = () => state.cart.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.q, 0);

/** Mi talla para una prenda, o '' si no hay o no aplica. */
export const mySizeFor = (p) => (p.sizeType === 'one' ? 'Única' : state.size[p.sizeType] || '');
