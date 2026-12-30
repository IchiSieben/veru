// Datos que Base.astro deja en la página (#hualca-data): prendas, zonas de envío y tallas.
let DATA = { products: [], zones: {}, districts: {}, sizeTypes: {}, free: 0 };
try {
  DATA = JSON.parse(document.getElementById('hualca-data').textContent);
} catch (e) {
  console.error('[hualca] No se pudo leer #hualca-data', e);
}
export const PRODUCTS = DATA.products;
export const { zones: ZONES, districts: DISTRICTS, sizeTypes: SIZE_TYPES, free: FREE_FROM } = DATA;
export const byId = (id) => PRODUCTS.find((p) => p.id === +id);
export const money = (n) => 'S/' + n;
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const sizeLabel = (s) => (s === 'Única' ? 'talla única' : `talla ${s}`);
export const priceHTML = (p) =>
  p.old ? `<span class="price--sale">${money(p.price)}</span> <s><span class="sr">Antes </span>${money(p.old)}</s>` : `<span>${money(p.price)}</span>`;
